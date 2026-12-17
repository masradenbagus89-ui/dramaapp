// Penjaga permanen untuk penggabungan DUA sumber video Playly (2026-09-15).
//
// Halaman /playly dulu cuma menampilkan katalog yang kita JEMPUT dari API
// Playly. Video yang didorong Playly lewat webhook tersimpan rapi di database
// tapi tidak pernah muncul di halaman mana pun. Sejak lib/playly-gabungan.ts
// keduanya jadi satu daftar, dan empat hal di bawah harus TETAP benar:
//
// 1) SATU VIDEO = SATU KARTU. videoId yang sama ada di kedua sumber adalah
//    keadaan NORMAL (video mitra yang juga dikabarkan lewat webhook), bukan
//    kelainan. Kalau dedup-nya jebol, penonton melihat video kembar.
// 2) SATU SUMBER MATI, YANG LAIN TETAP TAMPIL. Halaman kosong karena satu
//    sumber bermasalah = kerusakan yang jauh lebih besar dari masalah aslinya.
// 3) VIDEO YANG DISEMBUNYIKAN ADMIN TIDAK BOLEH MUNCUL LEWAT PINTU WEBHOOK.
//    Bug "video sembunyi tetap tayang" sudah pernah lolos ke produksi sekali
//    (tests/playly-publik.test.ts); sumber kedua membuka jalan yang sama lagi.
// 4) GAGAL-AMAN. Kalau daftar sembunyi tak terbaca, jalur webhook ditahan —
//    bukan diloloskan (skills/owasp/SKILL.md §1 A10, jangan fail-open).
import { describe, it, expect, beforeEach, vi } from "vitest";
import type { PlaylyVideoPublik } from "../lib/playly-publik";
import type { PlaylyWebhookVideo } from "../lib/store";
import type { LinkUnduhan } from "../lib/playly-unduhan";
import type { PlaylyImdbMap } from "../lib/playly-imdb";

/** Keadaan palsu kedua sumber, diatur per-tes tanpa menyentuh jaringan/Supabase. */
const state = {
  katalog: { videos: [] as PlaylyVideoPublik[], hiddenCount: 0, error: null as string | null },
  webhook: [] as PlaylyWebhookVideo[],
  hidden: [] as string[],
  /** Kategori pilihan admin per video (videoId -> nama kategori). */
  genre: {} as Record<string, string>,
  /** Metadata IMDb per video (dokumen playly:imdb, owner 2026-10-08). */
  imdb: {} as PlaylyImdbMap,
  /** Baris link unduhan (dokumen playly:link-unduhan). */
  unduhan: [] as LinkUnduhan[],
  /**
   * Tahun & durasi KETIKAN ADMIN (dokumen playly:meta-manual, owner
   * 2026-11-09). Dibuat bisa diatur per-tes karena urutan tahun rilis WAJIB
   * memakai koreksi admin ini — tiruan yang selalu kosong akan membuat
   * penjaganya lulus tanpa membuktikan apa pun.
   */
  metaManual: {} as Record<
    string,
    { judul?: string; tahun?: string; durasiDetik?: number }
  >,
  /** Dinyalakan untuk meniru Supabase yang tidak bisa dihubungi. */
  webhookGagal: false,
  hiddenGagal: false,
  genreGagal: false,
  imdbGagal: false,
  unduhanGagal: false,
  /**
   * Berapa kali tiap JALUR baca webhook dipakai. Inilah yang membedakan kedua
   * pintu keluar: keduanya menghasilkan daftar yang sama, jadi isi daftar saja
   * tidak bisa membuktikan halaman memakai jalur ber-cache.
   */
  dibaca: { segar: 0, cached: 0 },
};

vi.mock("../lib/playly-publik", () => ({
  // Sumber ini memang TIDAK PERNAH melempar — kegagalannya dilaporkan lewat
  // field `error`, jadi tiruannya pun begitu.
  getPlaylyVideosPublik: async () => state.katalog,
}));

vi.mock("../lib/store", () => ({
  getPublishedPlaylyWebhookVideos: async () => {
    state.dibaca.segar += 1;
    if (state.webhookGagal) throw new Error("supabase tidak bisa dihubungi");
    return state.webhook;
  },
  // Jalur ber-cache. Di produksi bedanya cuma opsi `revalidate` yang dioper ke
  // Supabase — yang tak bisa dilihat dari hasilnya, makanya dihitung di sini.
  getPublishedPlaylyWebhookVideosCached: async () => {
    state.dibaca.cached += 1;
    if (state.webhookGagal) throw new Error("supabase tidak bisa dihubungi");
    return state.webhook;
  },
  getPlaylyHiddenIdsCached: async () => {
    if (state.hiddenGagal) throw new Error("supabase tidak bisa dihubungi");
    return state.hidden;
  },
  // Kategori pilihan admin per video (owner 2026-09-26). Tiruan ini SENGAJA
  // memulangkan isi `state.genre` alih-alih peta kosong tetap: aturan "pilihan
  // admin ikut menempel ke video jalur webhook" diuji di berkas ini, dan tiruan
  // yang selalu kosong akan membuat tes itu lulus tanpa membuktikan apa pun.
  getPlaylyGenresCached: async () => {
    if (state.genreGagal) throw new Error("supabase tidak bisa dihubungi");
    return state.genre;
  },
  // Metadata IMDb per video (owner 2026-10-08). Alasan tiruan ini memulangkan
  // isi `state.imdb` sama dengan genre di atas: aturan "metadata menempel ke
  // video jalur webhook" diuji di berkas ini.
  getPlaylyImdbCached: async () => {
    if (state.imdbGagal) throw new Error("supabase tidak bisa dihubungi");
    return state.imdb;
  },
  // Salinan daftar terakhir (insiden HTTP 402, 2026-09-26). Tiruan ini SENGAJA
  // memulangkan daftar KOSONG: berkas ini menguji aturan PENGGABUNGAN, dan
  // salinan yang berisi akan menutupi hasil gabungan yang justru sedang diuji.
  // Perilaku salinannya sendiri diuji terpisah di tests/playly-cadangan.test.ts.
  // Koreksi kualitas admin (owner 2026-10-31). Peta KOSONG: berkas ini menguji
  // aturan PENGGABUNGAN, dan aturan kualitasnya sendiri sudah punya penjaga
  // terpisah di tests/kualitas-video.test.ts.
  getPlaylyKualitasCached: async () => ({}),
  // Ditambahkan 2026-11-06 bersama rating ketikan admin: mock WAJIB
  // selengkap modul aslinya, kalau tidak seluruh berkas tes ini gagal
  // memuat — bukan karena perilakunya salah.
  getPlaylyRatingCached: async () => ({}),
  getPlaylyMetaManualCached: async () => state.metaManual,
  // Jenis tayangan (owner 2026-11-05). Peta KOSONG: berkas ini menguji aturan
  // PENGGABUNGAN, dan aturan jenisnya sendiri sudah punya penjaga terpisah di
  // tests/jenis-video.test.ts.
  getPlaylyJenisCached: async () => ({}),
  getPlaylyCadanganCached: async () => ({ videos: [], disimpanPada: "" }),
  // Catatan QC (owner 2026-12-12). Peta KOSONG tetap: berkas ini menguji
  // aturan PENGGABUNGAN, dan gerbang QC sengaja DIMATIKAN di beforeEach di
  // bawah supaya yang dibuktikan di sini tetap murni aturan gabungnya.
  // Gerbangnya sendiri punya penjaga terpisah di tests/qc-gerbang.test.ts.
  getPlaylyQcCached: async () => ({}),
  getPlaylyLinkUnduhanCached: async () => {
    if (state.unduhanGagal) throw new Error("supabase tidak bisa dihubungi");
    return state.unduhan;
  },
}));

const {
  gabungVideoPlayly,
  getPlaylyVideosGabungan,
  getPlaylyVideosGabunganCached,
  webhookKeKartu,
} = await import("../lib/playly-gabungan");

/** Satu baris katalog, sudah berbentuk kartu siap tampil. */
function kartuKatalog(id: string, ubah: Partial<PlaylyVideoPublik> = {}): PlaylyVideoPublik {
  return {
    id,
    title: `Katalog ${id}`,
    durationSeconds: 140,
    durationLabel: "2:20",
    creator: "coklat",
    embedUrl: `https://playly-dashboard.vercel.app/id/${id}/embed`,
    thumbnail: null,
    poster: null,
    dramaTitle: null,
    dramaHref: null,
    episode: null,
    year: null,
    genre: null,
    kategori: null,
    rating: null,
    contentRating: null,
    country: null,
    quality: null,
    ...ubah,
  };
}

/** Satu baris webhook, bentuk mentah seperti yang tersimpan di database. */
function barisWebhook(
  videoId: string,
  ubah: Partial<PlaylyWebhookVideo> = {},
): PlaylyWebhookVideo {
  return {
    videoId,
    title: `Webhook ${videoId}`,
    description: null,
    year: null,
    genre: null,
    creator: "coklat",
    durationSeconds: 140,
    embedUrl: `https://playly-dashboard.vercel.app/id/${videoId}/embed`,
    thumbnailUrl: null,
    status: "published",
    receivedAt: "2026-09-15T10:00:00.000Z",
    ...ubah,
  };
}

beforeEach(() => {
  // GERBANG QC DIMATIKAN untuk seluruh berkas ini (owner 2026-12-12).
  // Tanpa baris ini tiap tes di sini merah bukan karena aturan gabungnya
  // salah, melainkan karena film tiruannya memang belum pernah di-QC — dan
  // merah yang salah sebab jauh lebih berbahaya daripada merah yang jujur:
  // ia melatih orang mengabaikan berkas tes ini.
  vi.stubEnv("QC_GERBANG", "0");
  state.katalog = { videos: [], hiddenCount: 0, error: null };
  state.webhook = [];
  state.hidden = [];
  state.genre = {};
  state.imdb = {};
  state.unduhan = [];
  state.metaManual = {};
  state.webhookGagal = false;
  state.hiddenGagal = false;
  state.genreGagal = false;
  state.imdbGagal = false;
  state.unduhanGagal = false;
  state.dibaca = { segar: 0, cached: 0 };
});

// =====================  (a) KEDUA SUMBER ADA ISINYA  ======================

describe("(a) kedua sumber ada video, tidak ada yang duplikat", () => {
  it("semua video dari KEDUA sumber ikut tampil", async () => {
    state.katalog.videos = [kartuKatalog("k1"), kartuKatalog("k2")];
    state.webhook = [barisWebhook("w1"), barisWebhook("w2")];

    const { videos, error } = await getPlaylyVideosGabungan();

    expect(videos).toHaveLength(4);
    expect(videos.map((v) => v.id).sort()).toEqual(["k1", "k2", "w1", "w2"]);
    expect(error).toBeNull();
  });

  it("video webhook di ATAS, katalog di bawah dengan urutan aslinya utuh", async () => {
    // Urutan katalog TIDAK boleh diacak: itu urutan yang dikirim Playly, dan
    // satu-satunya urutan yang kita punya untuk sisi katalog (tipe PlaylyVideo
    // tidak membawa tanggal sama sekali).
    state.katalog.videos = [kartuKatalog("k1"), kartuKatalog("k2"), kartuKatalog("k3")];
    state.webhook = [barisWebhook("w1")];

    const { videos } = await getPlaylyVideosGabungan();

    expect(videos.map((v) => v.id)).toEqual(["w1", "k1", "k2", "k3"]);
  });

  it("antar sesama video webhook: yang notifikasinya PALING BARU di paling atas", () => {
    const videos = gabungVideoPlayly(
      [kartuKatalog("k1")],
      [
        barisWebhook("lama", { receivedAt: "2026-09-13T08:00:00.000Z" }),
        barisWebhook("paling-baru", { receivedAt: "2026-09-15T21:30:00.000Z" }),
        barisWebhook("tengah", { receivedAt: "2026-09-14T09:00:00.000Z" }),
      ],
    );

    expect(videos.map((v) => v.id)).toEqual(["paling-baru", "tengah", "lama", "k1"]);
  });

  it("menggabungkan TIDAK mengubah daftar milik pemanggil", () => {
    // Pengurutan yang memutasi masukan adalah kerusakan senyap: pemanggil
    // memakai daftar yang sama untuk hal lain dan urutannya diam-diam berubah.
    const katalog = [kartuKatalog("k1")];
    const webhook = [
      barisWebhook("w1", { receivedAt: "2026-09-13T08:00:00.000Z" }),
      barisWebhook("w2", { receivedAt: "2026-09-15T08:00:00.000Z" }),
    ];

    gabungVideoPlayly(katalog, webhook);

    expect(katalog.map((v) => v.id)).toEqual(["k1"]);
    expect(webhook.map((v) => v.videoId)).toEqual(["w1", "w2"]);
  });
});

// =====================  (b) videoId SAMA DI DUA SUMBER  ===================

describe("(b) videoId yang sama muncul di kedua sumber — tidak boleh dobel", () => {
  it("hanya SATU kartu yang tampil untuk videoId yang sama", async () => {
    state.katalog.videos = [kartuKatalog("sama"), kartuKatalog("k2")];
    state.webhook = [barisWebhook("sama"), barisWebhook("w1")];

    const { videos } = await getPlaylyVideosGabungan();

    expect(videos).toHaveLength(3);
    expect(videos.filter((v) => v.id === "sama")).toHaveLength(1);
  });

  it("yang MENANG adalah versi katalog, bukan versi webhook", async () => {
    // Alasannya ada di komentar gabungVideoPlayli: baris katalog sudah lolos
    // saringan "disembunyikan admin" + "berkasnya ada di Playly", baris webhook
    // belum. Kalau suatu saat ini dibalik, video yang sengaja disembunyikan
    // admin bisa muncul lagi lewat pintu webhook.
    state.katalog.videos = [kartuKatalog("sama", { title: "Judul dari katalog" })];
    state.webhook = [barisWebhook("sama", { title: "Judul dari webhook" })];

    const { videos } = await getPlaylyVideosGabungan();

    expect(videos).toHaveLength(1);
    expect(videos[0].title).toBe("Judul dari katalog");
  });

  it("video yang HANYA ada di webhook tetap masuk (bukan ikut terbuang)", async () => {
    // Pagar arah sebaliknya: dedup yang kebablasan membuang seluruh sumber
    // kedua, dan gejalanya persis sama dengan "webhook tidak jalan".
    state.katalog.videos = [kartuKatalog("sama")];
    state.webhook = [barisWebhook("sama"), barisWebhook("khusus-webhook")];

    const { videos } = await getPlaylyVideosGabungan();

    expect(videos.map((v) => v.id)).toEqual(["khusus-webhook", "sama"]);
  });
});

// =====================  (c) SATU SUMBER GAGAL  ============================

describe("(c) satu sumber gagal — sumber yang lain TETAP tampil", () => {
  it("katalog Playly bermasalah -> video webhook tetap tampil", async () => {
    state.katalog = { videos: [], hiddenCount: 0, error: "Playly tidak bisa dihubungi." };
    state.webhook = [barisWebhook("w1"), barisWebhook("w2")];

    const { videos, error } = await getPlaylyVideosGabungan();

    expect(videos.map((v) => v.id)).toEqual(["w1", "w2"]);
    // error tetap dilaporkan apa adanya, TAPI halaman hanya memakainya saat
    // daftarnya kosong — jadi yang dilihat pengunjung tetap videonya.
    expect(error).toBe("Playly tidak bisa dihubungi.");
  });

  it("daftar webhook tak terbaca (Supabase mati) -> video katalog tetap tampil", async () => {
    state.katalog.videos = [kartuKatalog("k1"), kartuKatalog("k2")];
    state.webhookGagal = true;

    const { videos, error } = await getPlaylyVideosGabungan();

    expect(videos.map((v) => v.id)).toEqual(["k1", "k2"]);
    expect(error).toBe("Daftar video dari notifikasi Playly tidak bisa dibaca.");
  });

  it("KEDUANYA bermasalah -> daftar kosong + alasan, BUKAN melempar", async () => {
    state.katalog = { videos: [], hiddenCount: 0, error: "Playly tidak bisa dihubungi." };
    state.webhookGagal = true;

    const { videos, error } = await getPlaylyVideosGabungan();

    // Melempar di sini berarti seluruh halaman /playly berubah jadi layar error
    // Next.js, bukan kotak "video sedang tidak bisa dimuat" yang sudah ada.
    expect(videos).toEqual([]);
    expect(error).toBe("Playly tidak bisa dihubungi.");
  });
});

// =====================  (d) KEDUA SUMBER KOSONG  ==========================

describe("(d) kedua sumber kosong", () => {
  it("daftar kosong TANPA error — 'belum ada video', bukan 'sedang rusak'", async () => {
    const { videos, error } = await getPlaylyVideosGabungan();

    expect(videos).toEqual([]);
    // Bedanya menentukan kalimat di layar: error null -> "Belum ada video dari
    // Playly."; error terisi -> "Video Playly sedang tidak bisa dimuat."
    // (app/playly/page.tsx). Menyamakan keduanya membuat fitur rusak tak bisa
    // dibedakan dari fitur yang memang belum ada isinya.
    expect(error).toBeNull();
  });
});

// ==========  VIDEO YANG TIDAK BOLEH TAMPIL LEWAT PINTU WEBHOOK  ===========

describe("saringan yang harus ikut berlaku untuk sumber webhook", () => {
  it("video yang sudah ditarik Playly (unpublished) tidak tampil", () => {
    const videos = gabungVideoPlayly(
      [],
      [barisWebhook("w1"), barisWebhook("w2", { status: "unpublished" })],
    );

    expect(videos.map((v) => v.id)).toEqual(["w1"]);
  });

  it("video yang DISEMBUNYIKAN ADMIN tidak muncul lagi lewat webhook", async () => {
    // Inti aturan 2: daftar sembunyi dibuat admin memakai id video Playly, dan
    // videoId webhook memakai ruang id yang sama. Tanpa ini, admin menyembunyikan
    // video -> hilang dari katalog -> muncul lagi dari webhook.
    state.katalog.videos = [kartuKatalog("k1")];
    state.webhook = [barisWebhook("disembunyikan"), barisWebhook("boleh")];
    state.hidden = ["disembunyikan"];

    const { videos } = await getPlaylyVideosGabungan();

    expect(videos.map((v) => v.id)).toEqual(["boleh", "k1"]);
  });

  it("GAGAL-AMAN: daftar sembunyi tak terbaca -> jalur webhook DITAHAN", async () => {
    // Kalau daftar sembunyi tidak terbaca, kita tidak tahu video mana yang
    // sengaja disembunyikan — meloloskan seluruh webhook di keadaan itu persis
    // pola fail-open yang dilarang skills/owasp/SKILL.md §1 (A10:2025).
    // Katalog sengaja TIDAK ikut ditahan: perilakunya sudah diputuskan di
    // lib/playly-publik.ts dan dipakai /beranda + /discover juga.
    state.katalog.videos = [kartuKatalog("k1")];
    state.webhook = [barisWebhook("w1")];
    state.hiddenGagal = true;

    const { videos } = await getPlaylyVideosGabungan();

    expect(videos.map((v) => v.id)).toEqual(["k1"]);
  });
});

// ==============  JUDUL KETIKAN ADMIN DI JALUR PENONTON  ===================
//
// Penjaga terhadap kerusakan yang paling mungkin dari fitur ini, dan ia SENYAP:
// judul tersimpan dengan benar di database, tapi tidak pernah terpasang ke
// daftar yang menuju penonton. Nol error — owner mengetik, menekan Simpan,
// melihat "tersimpan", lalu situsnya tetap menampilkan judul lama.
//
// Aturan `terapkanJudulManual` sendiri diuji di tests/judul-video-publik.test.ts.
// Yang dibuktikan DI SINI cuma satu hal yang tak bisa dibuktikan di sana:
// fungsinya benar-benar DIPASANG di perakit, untuk KEDUA sumber video.

describe("judul ketikan admin (owner 2026-12-14)", () => {
  it("terpasang ke video dari KEDUA sumber — katalog maupun webhook", async () => {
    state.katalog.videos = [kartuKatalog("k1")];
    state.webhook = [barisWebhook("w1")];
    state.metaManual = {
      k1: { judul: "Judul Betulan Katalog" },
      w1: { judul: "Judul Betulan Webhook" },
    };

    const { videos } = await getPlaylyVideosGabungan();
    const judul = new Map(videos.map((v) => [v.id, v.title]));

    expect(judul.get("k1")).toBe("Judul Betulan Katalog");
    expect(judul.get("w1")).toBe("Judul Betulan Webhook");
  });

  it("video tanpa judul ketikan tetap memakai judul kiriman Playly", async () => {
    state.katalog.videos = [kartuKatalog("k1")];
    state.webhook = [barisWebhook("w1")];
    state.metaManual = { k1: { judul: "Hanya Katalog" } };

    const { videos } = await getPlaylyVideosGabungan();
    const judul = new Map(videos.map((v) => [v.id, v.title]));

    expect(judul.get("k1")).toBe("Hanya Katalog");
    expect(judul.get("w1")).toBe("Webhook w1");
  });
});

// =====================  BENTUK DATA UNTUK KARTU  ==========================

describe("webhookKeKartu — baris webhook dipaskan ke bentuk yang dikenal kartu", () => {
  it("field inti dipetakan ke nama yang dipakai PlaylyVideoGrid", () => {
    const kartu = webhookKeKartu(
      barisWebhook("w1", {
        title: "Film Baru",
        thumbnailUrl: "https://contoh.test/sampul.jpg",
        year: 2026,
        genre: "Action",
      }),
    );

    expect(kartu.id).toBe("w1"); // videoId -> id, dipakai sebagai key + oleh pemutar
    expect(kartu.title).toBe("Film Baru");
    expect(kartu.thumbnail).toBe("https://contoh.test/sampul.jpg"); // thumbnailUrl -> thumbnail
    expect(kartu.year).toBe("2026"); // angka -> teks, seperti sisi katalog
    expect(kartu.genre).toBe("Action");
  });

  // ====================================================================
  // KATEGORI untuk baris beranda (owner 2026-09-26) — jalur webhook.
  // ====================================================================
  it("kategori HANYA dari pilihan admin, bukan dari genre kiriman Playly", () => {
    // Jebakan yang dijaga: `genre` kiriman Playly adalah teks bebas yang belum
    // tentu sama dengan nama kategori katalog kita. Memakainya sebagai
    // kategori akan menghasilkan baris beranda yang isinya tak pernah cocok —
    // rusak SENYAP: tak ada error, cuma baris yang selalu kosong.
    const kartu = webhookKeKartu(barisWebhook("w1", { genre: "sci-fi thriller" }));
    expect(kartu.genre).toBe("sci-fi thriller");
    expect(kartu.kategori).toBeNull();
  });

  it("kategori pilihan admin menempel ke video jalur webhook", () => {
    // Pembanding untuk tes di atas — tanpa ini, "kategori null" tak bisa
    // dibedakan dari "kategorinya tak pernah bisa terisi sama sekali".
    const kartu = webhookKeKartu(barisWebhook("w1", { genre: "sci-fi thriller" }), {
      w1: "Action",
    });
    expect(kartu.kategori).toBe("Action");
  });

  // ====================================================================
  // SAMPUL KARTU (owner 2026-10-08, sesudah melihat hasilnya di produksi).
  //
  // Urutan ini SUDAH PERNAH SALAH dan lolos ke produksi: versi pertama
  // mendahulukan sampul Playly, karena `playly:cadangan` memperlihatkan
  // thumbnail null — padahal salinan itu BASI dan data hidup punya sampul.
  // Akibatnya poster IMDb yang sudah dipasang owner tidak pernah terpakai,
  // dan tak ada error apa pun yang memberitahu. Tes ini yang menahannya
  // kembali terbalik.
  // ====================================================================
  const metaImdb = {
    imdbId: "tt15314262",
    title: "The Beekeeper",
    year: "2024",
    poster: "https://m.media-amazon.com/images/M/poster.jpg",
    genre: "Action, Crime, Thriller",
    rating: "6.3",
    contentRating: "R",
    runtime: "105 min",
    synopsis: "…",
    sumber: "manual" as const,
    dicocokkanPada: "2026-10-08T00:00:00.000Z",
  };

  // Sejak 2026-12-16 kartu memakai `poster` (2:3), BUKAN `thumbnail` (16:9):
  // rantainya IMDb pilihan admin → poster Playly → null ("No poster"). Thumb
  // Playly dilarang jadi poster, jadi tak ada di rantai ini sama sekali.
  const PLAYLY_THUMB = "https://playly.test/cuplikan.jpg";
  const PLAYLY_POSTER = "https://playly.test/poster-2x3.jpg";

  it("poster IMDb MENANG atas poster kiriman Playly", () => {
    const kartu = webhookKeKartu(
      barisWebhook("w1", { thumbnailUrl: PLAYLY_THUMB, posterUrl: PLAYLY_POSTER }),
      {},
      { w1: metaImdb },
    );
    expect(kartu.poster).toBe(metaImdb.poster);
  });

  it("video yang BELUM dicocokkan memakai poster Playly", () => {
    const kartu = webhookKeKartu(
      barisWebhook("w1", { thumbnailUrl: PLAYLY_THUMB, posterUrl: PLAYLY_POSTER }),
      {},
      {},
    );
    expect(kartu.poster).toBe(PLAYLY_POSTER);
  });

  it("poster IMDb yang KOSONG jatuh ke poster Playly", () => {
    // Poster IMDb tersimpan kosong kalau host-nya tak lolos pagar `posterAman`.
    const kartu = webhookKeKartu(
      barisWebhook("w1", { thumbnailUrl: PLAYLY_THUMB, posterUrl: PLAYLY_POSTER }),
      {},
      { w1: { ...metaImdb, poster: "" } },
    );
    expect(kartu.poster).toBe(PLAYLY_POSTER);
  });

  it("tanpa poster apa pun → null, THUMB TIDAK dipakai jadi poster", () => {
    // Pagar inti permintaan Playly. Baris lama (sebelum ada posterUrl) juga
    // harus jatuh ke null, bukan ke thumb.
    for (const baris of [
      barisWebhook("w1", { thumbnailUrl: PLAYLY_THUMB, posterUrl: null }),
      barisWebhook("w1", { thumbnailUrl: PLAYLY_THUMB }),
    ]) {
      const kartu = webhookKeKartu(baris, {}, {});
      expect(kartu.poster).toBeNull();
      // Thumb tetap ada — untuk sampul PEMUTAR, bukan kartu.
      expect(kartu.thumbnail).toBe(PLAYLY_THUMB);
    }
  });

  it("rating & rating usia ikut dari metadata IMDb", () => {
    // Keduanya dulu SELALU null di jalur webhook karena satu-satunya sumbernya
    // adalah kaitan video->drama, yang tak pernah dibuat untuk satu video pun.
    const kartu = webhookKeKartu(barisWebhook("w1"), {}, { w1: metaImdb });
    expect(kartu.rating).toBe("6.3");
    expect(kartu.contentRating).toBe("R");
  });

  it("pilihan admin ikut terbawa lewat pintu gabungan, bukan cuma di perakitnya", () => {
    // Penjaga SAMBUNGAN: `webhookKeKartu` bisa benar sendirian sementara
    // `gabungVideoPlayly` lupa mengoper petanya — dan hasilnya video webhook
    // tak pernah punya kategori walau admin sudah mengisinya.
    const hasil = gabungVideoPlayly([], [barisWebhook("w1")], [], { w1: "Comedy" });
    expect(hasil.map((v) => v.kategori)).toEqual(["Comedy"]);
  });

  it("durasi dihitung jadi label siap tampil", () => {
    expect(webhookKeKartu(barisWebhook("w1", { durationSeconds: 1088 })).durationLabel).toBe(
      "18:08",
    );
    // Durasi tak dikirim Playly -> "-", dan kartu memakai nilai itu sebagai
    // tanda "jangan gambar badge durasinya".
    expect(webhookKeKartu(barisWebhook("w1", { durationSeconds: null })).durationLabel).toBe(
      "-",
    );
  });

  it("kreator kosong jadi string kosong, BUKAN null", () => {
    // Pemutar menggambar `{aktif.creator && ...}`; null lolos begitu saja, tapi
    // tipe kartu menjanjikan string — menyamakannya di sini mencegah "null"
    // tertulis di layar kalau kelak ada yang menggambarnya tanpa penjaga.
    expect(webhookKeKartu(barisWebhook("w1", { creator: null })).creator).toBe("");
  });

  it("label drama & rating null — tidak dikarang", () => {
    // Kaitan video->drama dibuat admin dari daftar katalog, jadi video yang
    // hanya masuk lewat webhook memang belum punya kaitan. Rating tidak pernah
    // dikirim Playly di jalur mana pun.
    const kartu = webhookKeKartu(barisWebhook("w1"));
    expect(kartu).toMatchObject({
      dramaTitle: null,
      dramaHref: null,
      episode: null,
      rating: null,
    });
  });
});

// ============  DUA PINTU KELUAR: SEGAR vs BER-CACHE (2026-09-18)  ==========
//
// KENAPA PENJAGA INI ADA. Halaman /playly diam-diam berubah dari static jadi
// dynamic antara 2026-09-15 dan 2026-09-18: satu pembacaan Supabase tanpa
// `revalidate` jatuh ke `cache: "no-store"`, dan satu saja pembacaan seperti itu
// membuat SELURUH halaman dibangun ulang untuk tiap pengunjung
// (lib/supabase.ts:204). Akibat nyatanya terbukti mahal — saat Supabase tidak
// menjawab (insiden 522, 2026-09-16), halaman static /beranda & /discover tetap
// melayani penonton sedangkan halaman dynamic ikut mati.
//
// Yang membuatnya lolos waktu itu: tak ada satu pun tes yang MERAH, karena
// kedua jalur menghasilkan DAFTAR YANG SAMA PERSIS. Bedanya cuma opsi yang
// dioper ke Supabase — tak terlihat dari hasilnya. Maka yang diperiksa di sini
// adalah JALUR MANA yang dibaca, bukan isi daftarnya.
describe("(e) dua pintu keluar — halaman wajib lewat jalur ber-cache", () => {
  it("getPlaylyVideosGabungan (gerbang izin) membaca jalur SEGAR, bukan cache", async () => {
    state.katalog.videos = [kartuKatalog("k1")];
    state.webhook = [barisWebhook("w1")];

    await getPlaylyVideosGabungan();

    expect(state.dibaca).toEqual({ segar: 1, cached: 0 });
  });

  it("getPlaylyVideosGabunganCached (halaman penonton) membaca jalur BER-CACHE", async () => {
    state.katalog.videos = [kartuKatalog("k1")];
    state.webhook = [barisWebhook("w1")];

    await getPlaylyVideosGabunganCached();

    expect(state.dibaca).toEqual({ segar: 0, cached: 1 });
  });

  it("kedua pintu menghasilkan daftar yang SAMA — aturan gabung tidak bercabang", async () => {
    // Kalau suatu saat keduanya berbeda, berarti perakitnya sudah tersalin jadi
    // dua dan salah satunya akan tertinggal saat aturannya diperbaiki.
    state.katalog.videos = [kartuKatalog("k1"), kartuKatalog("k2")];
    state.webhook = [barisWebhook("w1"), barisWebhook("w2", { status: "unpublished" })];
    state.hidden = ["k2"];

    const segar = await getPlaylyVideosGabungan();
    const cached = await getPlaylyVideosGabunganCached();

    expect(cached.videos.map((v) => v.id)).toEqual(segar.videos.map((v) => v.id));
    expect(cached.error).toBe(segar.error);
  });

  it("versi ber-cache ikut GAGAL-AMAN: daftar sembunyi tak terbaca -> webhook ditahan", async () => {
    // Aturan 4 harus berlaku di KEDUA pintu. Pintu ber-cache justru yang dipakai
    // halaman penonton, jadi kalau jaring ini cuma terpasang di pintu segar,
    // yang terlindungi malah bukan yang menghadap publik.
    state.katalog.videos = [kartuKatalog("k1")];
    state.webhook = [barisWebhook("w1")];
    state.hiddenGagal = true;

    const { videos } = await getPlaylyVideosGabunganCached();

    expect(videos.map((v) => v.id)).toEqual(["k1"]);
  });

  it("versi ber-cache tetap menampilkan katalog walau sumber webhook mati", async () => {
    state.katalog.videos = [kartuKatalog("k1")];
    state.webhookGagal = true;

    const { videos, error } = await getPlaylyVideosGabunganCached();

    expect(videos.map((v) => v.id)).toEqual(["k1"]);
    expect(error).toBeTruthy(); // dilaporkan, TIDAK dilempar
  });
});

// ---------------------------------------------------------------------------
// (f) Provider unduhan menempel di titik gabung — bukan di salah satu sumber.
//
// KENAPA diuji di sini, bukan cuma di tests/playly-unduhan.test.ts: yang
// diuji di sana aturan MURNI-nya (peta -> video). Yang diuji di sini
// PEMASANGANNYA. Kalau penempelan dilakukan di dalam lib/playly-publik.ts saja,
// video dari webhook diam-diam tidak pernah punya tombol DOWNLOAD — dan itu
// tidak menghasilkan error apa pun, cuma tombol yang tidak pernah aktif.
// ---------------------------------------------------------------------------
describe("(f) provider unduhan menempel ke KEDUA sumber video", () => {
  const telegram = (videoId: string): LinkUnduhan => ({
    videoId,
    provider: "telegram",
    quality: "1080p",
    url: "https://t.me/a/1",
    createdAt: "",
    updatedAt: "",
  });

  it("video dari KATALOG dapat daftar providernya", async () => {
    state.katalog.videos = [kartuKatalog("k1")];
    state.unduhan = [telegram("k1")];

    const { videos } = await getPlaylyVideosGabunganCached();

    expect(videos[0].linkUnduhan?.[0].url).toBe("https://t.me/a/1");
  });

  it("video dari WEBHOOK juga dapat — inilah yang gampang tertinggal", async () => {
    state.webhook = [barisWebhook("w1")];
    state.unduhan = [telegram("w1")];

    const { videos } = await getPlaylyVideosGabunganCached();

    expect(videos.map((v) => v.id)).toEqual(["w1"]);
    expect(videos[0].linkUnduhan?.[0].provider).toBe("telegram");
  });

  it("video yang tanpa link tetap tanpa field (bukan array kosong)", async () => {
    state.katalog.videos = [kartuKatalog("k1"), kartuKatalog("k2")];
    state.unduhan = [telegram("k2")];

    const { videos } = await getPlaylyVideosGabunganCached();

    expect(videos.find((v) => v.id === "k1")?.linkUnduhan).toBeUndefined();
    expect(videos.find((v) => v.id === "k2")?.linkUnduhan).toHaveLength(1);
  });

  it("daftar link unduhan gagal dibaca TIDAK mengosongkan halaman", async () => {
    // Beda dari daftar sembunyi (aturan gagal-aman di atas): peta yang hilang
    // tidak membocorkan apa pun — paling buruk tombol DOWNLOAD kembali ke
    // perilaku lamanya. Mengosongkan halaman video karenanya jauh lebih rugi.
    state.katalog.videos = [kartuKatalog("k1")];
    state.unduhanGagal = true;

    const { videos, error } = await getPlaylyVideosGabunganCached();

    expect(videos.map((v) => v.id)).toEqual(["k1"]);
    expect(videos[0].linkUnduhan).toBeUndefined();
    expect(error).toBeNull();
  });

  it("jalur SEGAR (gerbang izin pemutar) juga ikut menempel", async () => {
    state.katalog.videos = [kartuKatalog("k1")];
    state.unduhan = [telegram("k1")];

    const { videos } = await getPlaylyVideosGabungan();

    expect(videos[0].linkUnduhan?.[0].provider).toBe("telegram");
  });
});

// ====  (g) KATEGORI PILIHAN ADMIN — SAMPAI PINTU YANG DIPAKAI HALAMAN  ====

describe("(g) kategori pilihan admin menempel lewat KEDUA pintu", () => {
  // KENAPA ADA (celah ketahuan 2026-10-02 saat menggabungkan branch rekan):
  // tiga tes genre di atas sudah menguji `webhookKeKartu` dan `gabungVideoPlayly`,
  // tapi ketiganya mengoper peta genre sebagai ARGUMEN. Tak satu pun menguji
  // apakah `rakitGabungan` — pintu yang sebenarnya dipakai halaman — benar-benar
  // MENGAMBIL peta itu dari store lalu mengopernya ke bawah.
  //
  // Dibuktikan dengan merusak sengaja: argumen `genres` dilepas dari panggilan
  // di dalam rakitGabungan -> 1276 tes tetap HIJAU, `tsc` exit 0, `build` exit 0.
  // Jadi hilangnya kategori jalur webhook rusak SENYAP, dan penggabungan branch
  // nyaris menghapusnya tanpa ada satu pun yang melapor.

  it("jalur BER-CACHE (halaman penonton) mengambil peta genre dari store", async () => {
    state.webhook = [barisWebhook("w1")];
    state.genre = { w1: "Drama Action" };

    const { videos } = await getPlaylyVideosGabunganCached();

    expect(videos.map((v) => v.kategori)).toEqual(["Drama Action"]);
  });

  it("jalur SEGAR (gerbang izin pemutar) juga mengambilnya", async () => {
    state.webhook = [barisWebhook("w1")];
    state.genre = { w1: "Komedi" };

    const { videos } = await getPlaylyVideosGabungan();

    expect(videos[0].kategori).toBe("Komedi");
  });

  it("peta genre tak terbaca -> kategori null, BUKAN daftar video ikut kosong", async () => {
    // Taruhannya cuma "video ini ikut baris genre di beranda atau tidak", jadi
    // gagal membacanya tidak boleh menular ke daftar videonya.
    state.webhook = [barisWebhook("w1")];
    state.genreGagal = true;

    const { videos, error } = await getPlaylyVideosGabunganCached();

    expect(videos).toHaveLength(1);
    expect(videos[0].kategori).toBeNull();
    expect(error).toBeNull();
  });
});

// ================  URUTAN AKHIR: TAHUN RILIS, TERBARU DULU  ===============
//
// Owner 2026-11-14, dua permintaan berurutan: (1) "film terbaru kamu rubah
// daftarnya lihat dari tahunnya bukan dari yang baru di upload", lalu (2)
// "seragam ikut tahun rilis" — yaitu berlaku untuk SELURUH halaman.
//
// Diuji DI SINI, bukan cuma di tests/tahun-film.test.ts, dan bedanya penting:
// berkas itu membuktikan fungsi pengurutnya benar; berkas ini membuktikan
// daftar yang benar-benar sampai ke halaman memang sudah lewat pengurut itu —
// SESUDAH seluruh penempelan metadata selesai.
describe("urutan akhir daftar = tahun rilis, terbaru lebih dulu", () => {
  it("film tahun terbaru naik ke depan walau diunggah paling lama", () => {
    // Persis keluhan owner: yang notifikasinya PALING BARU adalah film 2021.
    state.webhook = [
      barisWebhook("baru-upload", {
        title: "Hitman's Wife's Bodyguard (2021)",
        receivedAt: "2026-11-13T22:00:00.000Z",
      }),
      barisWebhook("lama-upload", {
        title: "The Mongoose (2026)",
        receivedAt: "2026-11-01T08:00:00.000Z",
      }),
    ];

    return getPlaylyVideosGabungan().then(({ videos }) => {
      expect(videos.map((v) => v.id)).toEqual(["lama-upload", "baru-upload"]);
    });
  });

  it("KETIKAN ADMIN ikut menentukan urutan, bukan cuma tahun IMDb", async () => {
    // ⚠️ Inilah yang memaksa pengurut dipasang di lapisan PALING LUAR. Tahun
    // ketikan admin baru ditempel oleh lengkapiDurasiVideo; mengurut lebih
    // dalam akan mengabaikan koreksi admin tanpa satu pun error.
    //
    // Urutan masuknya SENGAJA sudah "salah": tanpa pengurut, `imdb-2024` ada
    // di depan karena notifikasinya lebih baru. Kalau daftar masuknya kebetulan
    // sudah benar, tes ini akan lulus walau pengurutnya dicabut — hijau palsu.
    state.webhook = [
      barisWebhook("imdb-2024", {
        title: "Film IMDb (2024)",
        receivedAt: "2026-11-13T22:00:00.000Z",
      }),
      barisWebhook("dikoreksi", {
        title: "Film Tanpa Tahun",
        receivedAt: "2026-11-01T08:00:00.000Z",
      }),
    ];
    state.metaManual = { dikoreksi: { tahun: "2026" } };

    const { videos } = await getPlaylyVideosGabungan();

    expect(videos.map((v) => v.id)).toEqual(["dikoreksi", "imdb-2024"]);
  });

  it("video tanpa tahun turun ke belakang tapi TIDAK hilang", async () => {
    state.webhook = [
      barisWebhook("tanpa-tahun", { title: "Novocaine" }),
      barisWebhook("ada-tahun", { title: "The Mongoose (2026)" }),
    ];

    const { videos } = await getPlaylyVideosGabungan();

    expect(videos).toHaveLength(2);
    expect(videos.map((v) => v.id)).toEqual(["ada-tahun", "tanpa-tahun"]);
  });

  it("video KATALOG ikut terurut bersama webhook, tidak lagi selalu di bawah", async () => {
    // Aturan lama "webhook di atas, katalog di bawah" ada karena sisi katalog
    // tak punya data waktu sama sekali. Tahun rilis MEMANG dipunyai keduanya,
    // jadi memisahkannya jadi dua blok tidak lagi jujur — film katalog 2026
    // berhak di depan video webhook 2019.
    state.katalog.videos = [
      kartuKatalog("katalog-2026", { title: "Katalog Baru", year: "2026" }),
    ];
    state.webhook = [
      barisWebhook("webhook-2019", { title: "Webhook Lawas (2019)" }),
    ];

    const { videos } = await getPlaylyVideosGabungan();

    expect(videos.map((v) => v.id)).toEqual(["katalog-2026", "webhook-2019"]);
  });

  it("tahun SAMA: urutan lama (terbaru di-upload dulu) tetap berlaku", async () => {
    state.webhook = [
      barisWebhook("upload-lama", {
        title: "Film A (2026)",
        receivedAt: "2026-11-01T08:00:00.000Z",
      }),
      barisWebhook("upload-baru", {
        title: "Film B (2026)",
        receivedAt: "2026-11-13T22:00:00.000Z",
      }),
    ];

    const { videos } = await getPlaylyVideosGabungan();

    expect(videos.map((v) => v.id)).toEqual(["upload-baru", "upload-lama"]);
  });
});
