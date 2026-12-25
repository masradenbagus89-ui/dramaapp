// Penjaga KETAHANAN saat Playly bermasalah — lahir dari insiden 2026-09-26.
//
// APA YANG TERJADI: Playly membalas **HTTP 402** (Payment Required — urusan
// pembayaran/kuota di akun kita, BUKAN kesalahan kode), dan seketika SELURUH
// video hilang dari /beranda, /film, dan /discover, sementara tiap halaman
// tonton membalas 404. Tak satu pun baris kode bisa memperbaiki 402; yang bisa
// dikendalikan adalah AKIBATNYA.
//
// Pola yang dipasang: `stale-if-error` (skills/tahan-gagal/SKILL.md §2 lapis
// 2) — "jangan hapus cache hanya karena sumbernya gagal; data basi yang jujur
// jauh lebih berguna daripada layar kosong".
import { describe, it, expect, beforeEach, vi } from "vitest";
import type { PlaylyVideoPublik } from "../lib/playly-publik";
import type { PlaylyWebhookVideo } from "../lib/store";

const state = {
  katalog: {
    videos: [] as PlaylyVideoPublik[],
    hiddenCount: 0,
    error: null as string | null,
  },
  webhook: [] as PlaylyWebhookVideo[],
  hidden: [] as string[],
  hiddenGagal: false,
  cadangan: { videos: [] as PlaylyVideoPublik[], disimpanPada: "" },
  cadanganGagal: false,
  /** Apa yang DITULIS ke salinan — untuk membuktikan penulisnya bukan pembaca. */
  ditulis: [] as PlaylyVideoPublik[][],
};

vi.mock("../lib/playly-publik", () => ({
  getPlaylyVideosPublik: async () => state.katalog,
}));

vi.mock("../lib/store", () => ({
  getPublishedPlaylyWebhookVideos: async () => state.webhook,
  getPublishedPlaylyWebhookVideosCached: async () => state.webhook,
  getPlaylyHiddenIdsCached: async () => {
    if (state.hiddenGagal) throw new Error("supabase tidak bisa dihubungi");
    return state.hidden;
  },
  getPlaylyGenresCached: async () => ({}),
  // Metadata IMDb (owner 2026-10-08). Peta KOSONG tetap, alasannya sama dengan
  // getPlaylyGenresCached di atas: berkas ini menguji aturan SALINAN, dan data
  // tambahan apa pun cuma mengaburkan apa yang sebenarnya sedang dibuktikan.
  getPlaylyImdbCached: async () => ({}),
  // Koreksi kualitas admin (owner 2026-10-31). Peta KOSONG tetap, alasan sama:
  // berkas ini menguji aturan SALINAN, dan kualitas yang terisi hanya akan
  // mengaburkan apa yang sedang dibuktikan. Turunan otomatisnya sendiri diuji
  // di tests/kualitas-video.test.ts.
  getPlaylyKualitasCached: async () => ({}),
  // Ditambahkan 2026-11-06 bersama rating ketikan admin: mock WAJIB
  // selengkap modul aslinya, kalau tidak seluruh berkas tes ini gagal
  // memuat — bukan karena perilakunya salah.
  getPlaylyRatingCached: async () => ({}),
  getPlaylyMetaManualCached: async () => ({}),
  // Jenis tayangan (owner 2026-11-05). Peta KOSONG tetap, alasan sama dengan
  // dua di atas: berkas ini menguji aturan SALINAN, bukan aturan jenis — dan
  // peta kosong berarti semua video dihitung film, jadi tempelJenisVideo tidak
  // mengubah apa pun yang sedang dibuktikan di sini. Aturan jenisnya sendiri
  // punya penjaga terpisah di tests/jenis-video.test.ts.
  getPlaylyJenisCached: async () => ({}),
  // Peta KOSONG tetap, alasannya sama dengan getPlaylyGenresCached di atas:
  // berkas ini menguji perilaku SALINAN, dan daftar link unduhan kosong membuat
  // tempelUnduhanPlayly tidak mengubah apa pun — jadi yang diuji tetap murni
  // aturan salinannya. Perilaku provider-nya diuji di tests/playly-unduhan.test.ts.
  getPlaylyLinkUnduhanCached: async () => [],
  getPlaylyCadanganCached: async () => {
    if (state.cadanganGagal) throw new Error("supabase tidak bisa dihubungi");
    return state.cadangan;
  },
  // Catatan QC (owner 2026-12-12). Peta KOSONG tetap, alasan sama dengan
  // yang lain di atas: berkas ini menguji aturan SALINAN, dan gerbang QC
  // sengaja dimatikan di beforeEach supaya tidak ikut menyaring hasilnya.
  getPlaylyQcCached: async () => ({}),
  setPlaylyCadangan: async (videos: PlaylyVideoPublik[]) => {
    state.ditulis.push(videos);
  },
}));

const { getPlaylyVideosGabunganCached } = await import(
  "../lib/playly-gabungan"
);

function kartu(id: string): PlaylyVideoPublik {
  return {
    id,
    title: `Video ${id}`,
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
  };
}

beforeEach(() => {
  // GERBANG QC DIMATIKAN untuk seluruh berkas ini — alasannya sama dengan
  // tests/playly-gabungan.test.ts: yang diuji di sini aturan SALINAN, bukan
  // gerbang. Penjaga gerbangnya ada di tests/qc-gerbang.test.ts.
  vi.stubEnv("QC_GERBANG", "0");
  state.katalog = { videos: [], hiddenCount: 0, error: null };
  state.webhook = [];
  state.hidden = [];
  state.hiddenGagal = false;
  state.cadangan = { videos: [], disimpanPada: "" };
  state.cadanganGagal = false;
  state.ditulis = [];
});

describe("Playly bermasalah → salinan terakhir dipakai", () => {
  it("daftar kosong + error → sajikan salinan, bukan halaman kosong", async () => {
    // Ini reproduksi insidennya: sebelum perbaikan, hasilnya nol video.
    state.katalog = {
      videos: [],
      hiddenCount: 0,
      error: "Playly menolak karena urusan pembayaran/kuota akun (HTTP 402).",
    };
    state.cadangan = {
      videos: [kartu("v1"), kartu("v2")],
      disimpanPada: "2026-09-26T07:00:00.000Z",
    };

    const hasil = await getPlaylyVideosGabunganCached();
    expect(hasil.videos.map((v) => v.id)).toEqual(["v1", "v2"]);
    expect(hasil.dariCadangan).toBe(true);
    // Alasannya TIDAK disembunyikan — admin tetap bisa tahu ada yang salah.
    expect(hasil.error).toContain("402");
  });

  it("daftar kosong TANPA error → JANGAN pakai salinan", async () => {
    // Pembanding wajib. "Pengambilan berhasil, memang belum ada video" adalah
    // keadaan SAH (akun baru, atau semua video sengaja ditarik). Menimpanya
    // dengan salinan akan menghidupkan kembali video yang sudah dibuang.
    state.katalog = { videos: [], hiddenCount: 0, error: null };
    state.cadangan = {
      videos: [kartu("v1")],
      disimpanPada: "2026-09-26T07:00:00.000Z",
    };

    const hasil = await getPlaylyVideosGabunganCached();
    expect(hasil.videos).toEqual([]);
    expect(hasil.dariCadangan).toBeUndefined();
  });

  it("masih ada video dari sumber lain → salinan TIDAK menggeser data baru", async () => {
    // Salinan hanya jaring terakhir. Data yang lebih baru selalu menang.
    state.katalog = { videos: [kartu("baru")], hiddenCount: 0, error: "gangguan sebagian" };
    state.cadangan = {
      videos: [kartu("lama")],
      disimpanPada: "2026-09-26T07:00:00.000Z",
    };

    const hasil = await getPlaylyVideosGabunganCached();
    expect(hasil.videos.map((v) => v.id)).toEqual(["baru"]);
    expect(hasil.dariCadangan).toBeUndefined();
  });

  it("salinan tak terbaca → daftar kosong, BUKAN halaman error", async () => {
    state.katalog = { videos: [], hiddenCount: 0, error: "HTTP 402" };
    state.cadanganGagal = true;

    const hasil = await getPlaylyVideosGabunganCached();
    expect(hasil.videos).toEqual([]);
    expect(hasil.error).toBeTruthy();
  });

  it("belum pernah ada salinan → tidak pura-pura punya isi", async () => {
    state.katalog = { videos: [], hiddenCount: 0, error: "HTTP 402" };
    state.cadangan = { videos: [], disimpanPada: "" };

    const hasil = await getPlaylyVideosGabunganCached();
    expect(hasil.videos).toEqual([]);
    expect(hasil.dariCadangan).toBeUndefined();
  });
});

describe("salinan TIDAK boleh menembus pengaman admin", () => {
  it("video yang disembunyikan admin tetap tidak muncul lewat salinan", async () => {
    // Bug "video sembunyi tetap tayang" sudah pernah lolos ke produksi lewat
    // pintu webhook (tests/playly-publik.test.ts). Salinan adalah pintu ketiga;
    // aturannya wajib sama.
    state.katalog = { videos: [], hiddenCount: 0, error: "HTTP 402" };
    state.hidden = ["v2"];
    state.cadangan = {
      videos: [kartu("v1"), kartu("v2")],
      disimpanPada: "2026-09-26T07:00:00.000Z",
    };

    const hasil = await getPlaylyVideosGabunganCached();
    expect(hasil.videos.map((v) => v.id)).toEqual(["v1"]);
  });

  it("GAGAL-AMAN: daftar sembunyi tak terbaca → salinan DITAHAN seluruhnya", async () => {
    // Kalau kita tidak tahu video mana yang sengaja disembunyikan, menyajikan
    // salinan apa adanya bisa menayangkan yang seharusnya tertutup. Lebih baik
    // kosong (skills/owasp/SKILL.md §1 A10: jangan fail-open).
    state.katalog = { videos: [], hiddenCount: 0, error: "HTTP 402" };
    state.hiddenGagal = true;
    state.cadangan = {
      videos: [kartu("v1")],
      disimpanPada: "2026-09-26T07:00:00.000Z",
    };

    const hasil = await getPlaylyVideosGabunganCached();
    expect(hasil.videos).toEqual([]);
  });
});

describe("yang MEMBACA tidak ikut MENULIS", () => {
  it("membaca daftar tidak pernah menyimpan salinan", async () => {
    // §3.7: fungsi yang mengubah data jangan sekaligus jadi sumber jawaban.
    // Kalau pembacaan ikut menulis, tiap halaman yang digambar diam-diam
    // menulis ke database — termasuk saat dibangun ulang tiap 60 detik.
    state.katalog = { videos: [kartu("v1")], hiddenCount: 0, error: null };
    await getPlaylyVideosGabunganCached();
    expect(
      state.ditulis,
      "pembacaan daftar ikut menulis salinan — penulisnya harus endpoint " +
        "yang memang dinamis (app/api/playly/video/route.ts), bukan jalur baca",
    ).toEqual([]);
  });
});

// ===========================================================================
// PENGHEMATAN KUOTA + PESAN YANG BERGUNA.
//
// Insiden yang sama memperlihatkan dua hal lain: pemakaian kita ke Playly
// boros (47 panggilan tiap kali daftar diambil), dan pesan errornya tidak
// memberi tahu apa pun yang bisa dilakukan ("Playly membalas error (HTTP
// 402)").
// ===========================================================================
const { readFileSync } = await import("node:fs");
const {
  PLAYLY_ALAMAT_VIDEO_TTL_SECONDS,
  PLAYLY_DETAIL_TTL_SECONDS,
  PLAYLY_PUBLIK_TTL_SECONDS,
} = await import(
  "../lib/playly"
);

describe("beban panggilan ke Playly ditekan", () => {
  it("detail per-video disimpan JAUH lebih lama daripada daftarnya", () => {
    // Sekali mengambil daftar = 1 panggilan daftar + 1 panggilan detail per
    // video (46). Sisi detail itulah pemakai kuota terbesar; TTL yang sama
    // dengan daftar berarti 46 panggilan tiap 5 menit (~400.000 sebulan) —
    // dan panggilan itu membebani jatah Vercel Playly, yang pada 2026-09-26
    // habis sampai project mereka dinonaktifkan.
    expect(PLAYLY_DETAIL_TTL_SECONDS).toBeGreaterThan(PLAYLY_PUBLIK_TTL_SECONDS);
    // Keputusan owner 2026-09-26: 2 jam (~23 panggilan/jam, ~17.000 sebulan).
    expect(PLAYLY_DETAIL_TTL_SECONDS).toBeGreaterThanOrEqual(7200);
  });

  it("TTL detail menyisakan JARAK AMAN dari umur tanda tangan sampul", () => {
    // Sampul dari Playly bertanda tangan dan mati setelah 21600 detik (6 jam,
    // diukur di produksi 2026-09-26). Menyimpannya sampai mepet batas itu
    // berarti sebagian penonton menerima alamat yang sudah mati — jadi yang
    // dijaga bukan sekadar "< 21600", melainkan ada jarak amannya.
    const UMUR_TANDA_TANGAN = 21600;
    expect(
      PLAYLY_DETAIL_TTL_SECONDS,
      "TTL detail melewati umur tanda tangan sampul — sampulnya akan mati " +
        "sebelum disegarkan",
    ).toBeLessThan(UMUR_TANDA_TANGAN);
    expect(
      UMUR_TANDA_TANGAN - PLAYLY_DETAIL_TTL_SECONDS,
      "jarak amannya menipis di bawah 2 jam — sampul yang diambil di awal " +
        "periode berisiko mati sebelum periodenya habis",
    ).toBeGreaterThanOrEqual(7200);
  });

  it("fungsi detail memakai TTL-nya sendiri, bukan TTL daftar", () => {
    const sumber = readFileSync("lib/playly.ts", "utf-8");
    expect(sumber).toMatch(
      /fetchPlaylyDetailPublik\([\s\S]{0,200}revalidateSeconds: number = PLAYLY_DETAIL_TTL_SECONDS/,
    );
  });

  // --- Alamat berkas video: TTL sendiri (gangguan mitra 25 Des 2026) -------

  it("alamat video disimpan lebih lama daripada daftarnya", () => {
    // Lahir dari gangguan mitra 25 Des 2026: /api/public-video membalas 500
    // `galat_database` pada 9 dari 10 video, dan bergelombang (pada id yang
    // SAMA 5 panggilan gagal lalu 5 berhasil). Dengan TTL daftar (300 detik)
    // satu keberhasilan cuma bertahan 5 menit, lalu penonton berikutnya
    // berjudi lagi ke mitra yang sedang sakit. Kalau seseorang kelak
    // mengembalikannya ke TTL daftar, perlindungan itu hilang TANPA error.
    expect(PLAYLY_ALAMAT_VIDEO_TTL_SECONDS).toBeGreaterThan(PLAYLY_PUBLIK_TTL_SECONDS);
  });

  it("TTL alamat video menyisakan ruang untuk MENONTON, bukan cuma lebih pendek dari tanda tangan", () => {
    // `videoUrl` adalah alamat R2 bertanda tangan yang mati setelah 21600
    // detik -- diukur 25 Des 2026 pada id 1797910836411: `X-Amz-Expires=21600`.
    //
    // Yang dijaga BUKAN sekadar "TTL < 21600". Penonton yang menerima alamat
    // di detik TERAKHIR periode masih harus bisa menonton sampai filmnya
    // habis, jadi sisa umur tanda tangan harus memuat film terpanjang plus
    // kelonggaran untuk jeda dan seek. Film terpanjang di katalog saat diukur
    // (halaman /film, 25 Des 2026): 2:42:31 = 9751 detik.
    //
    // Tanpa tes ini, menaikkan TTL ke 14400 ("4 jam, kan masih di bawah 6")
    // lolos tanpa gejala -- sisa 7200 detik lebih pendek dari filmnya sendiri,
    // dan videonya mati DI TENGAH tontonan hanya bagi sebagian penonton.
    const UMUR_TANDA_TANGAN = 21600;
    const FILM_TERPANJANG = 9751;

    expect(
      PLAYLY_ALAMAT_VIDEO_TTL_SECONDS,
      "TTL alamat video melewati umur tanda tangan -- penonton menerima alamat mati",
    ).toBeLessThan(UMUR_TANDA_TANGAN);

    expect(
      UMUR_TANDA_TANGAN - PLAYLY_ALAMAT_VIDEO_TTL_SECONDS,
      "sisa umur tanda tangan tidak lagi memuat film terpanjang -- film panjang " +
        "akan mati di tengah tontonan, dan hanya sebagian penonton yang kena",
    ).toBeGreaterThan(FILM_TERPANJANG);
  });

  it("fungsi alamat video memakai TTL-nya sendiri, bukan TTL daftar", () => {
    const sumber = readFileSync("lib/playly.ts", "utf-8");
    expect(sumber).toMatch(
      /ambilBerkasVideoPlayly\([\s\S]{0,400}revalidateSeconds: number = PLAYLY_ALAMAT_VIDEO_TTL_SECONDS/,
    );
  });
});

describe("pesan HTTP 402 memberi tahu LANGKAHNYA, bukan cuma kodenya", () => {
  const sumber = readFileSync("lib/playly.ts", "utf-8");

  it("402 ditangani terpisah dari error umum", () => {
    // Sebelum perbaikan, 402 jatuh ke cabang umum dan panel admin cuma
    // menulis "Playly membalas error (HTTP 402)" — owner tak tahu harus apa.
    expect(sumber).toMatch(/res\.status === 402/);
  });

  it("pesannya menyebut pembayaran/kuota dan ke mana harus melihat", () => {
    // ⚠️ Potongan string yang dipecah antar-baris disambung DULU. Tanpa ini,
    // frasa seperti "dashboard Playly" terbelah jadi `"... dashboard " +` dan
    // `"Playly dan ..."` sehingga pencocokan gagal walau pesannya benar —
    // kerapuhan cocok-teks yang sudah dua kali menipu di repo ini.
    const blok = sumber.slice(sumber.indexOf("res.status === 402"), undefined);
    const pesan = blok.slice(0, 700).replace(/"\s*\+\s*\n?\s*"/g, "");

    expect(pesan).toMatch(/pembayaran|kuota/i);
    // SEBAB sesungguhnya, diukur 2026-09-26: balasan datang dari Vercel dengan
    // `X-Vercel-Error: DEPLOYMENT_DISABLED` — seluruh project Playly
    // dinonaktifkan, bukan aplikasinya yang rusak. Menyebutnya menghemat
    // berjam-jam penyelidikan yang salah arah.
    expect(pesan).toMatch(/DEPLOYMENT_DISABLED/);
    expect(pesan).toMatch(/Vercel/);
    // Menyatakan terus terang bahwa ini di luar kendali kode — supaya sesi
    // berikutnya tidak membuang waktu memburu bug yang tidak ada.
    expect(pesan).toMatch(/tidak ada yang bisa diperbaiki dari sisi/i);
  });

  it("jaring pengaman penyambung potongan string", () => {
    // Kalau penyambung di atas terlalu rakus dan merusak sumbernya, tes di
    // atas bisa lulus karena alasan yang salah.
    const contoh = '"buka dashboard " +\n        "Playly dan cek"';
    expect(contoh.replace(/"\s*\+\s*\n?\s*"/g, "")).toBe(
      '"buka dashboard Playly dan cek"',
    );
  });
});

describe("penulis salinan: endpoint dinamis, dengan pagarnya", () => {
  const rute = readFileSync("app/api/playly/video/route.ts", "utf-8");
  const kode = rute
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/^\s*\/\/.*$/gm, "");

  it("jaring pengaman penyaring komentarnya sendiri", () => {
    expect(kode).toContain("export async function GET");
  });

  it("menyimpan salinan sesudah pengambilan berhasil", () => {
    expect(kode).toContain("setPlaylyCadangan(semua)");
  });

  it("yang disimpan daftar MENTAH, bukan yang sudah tersaring gerbang QC", () => {
    // Diubah 2026-12-12 dari "videos" menjadi "semua", dan bedanya MENGIKAT.
    // "videos" kini sudah lewat gerbang QC, jadi menyimpannya berarti salinan
    // MENGECIL mengikuti berapa film yang kebetulan sedang ditahan — dan pada
    // hari pertama gerbang menyala (nol film lolos) salinan 763 film tertimpa
    // daftar KOSONG. Jaring pengaman untuk gangguan Playly lenyap justru
    // sebelum sempat dipakai, tanpa satu pun error yang memberi tahu.
    expect(kode).not.toMatch(/setPlaylyCadangan\(videos\)/);
  });

  it("TIDAK menyimpan saat pengambilan bermasalah atau saat isinya dari salinan", () => {
    // Menyimpan hasil gangguan = menimpa salinan bagus dengan yang rusak.
    // Menyimpan ulang isi salinan = tanggalnya terus diperbarui sehingga
    // terlihat segar padahal basi.
    expect(kode).toMatch(/if \(!error && !dariCadangan\)/);
  });

  it("kegagalan menyimpan TIDAK menggagalkan pemutaran video", () => {
    // Penonton tidak boleh gagal menonton hanya karena pencatatan salinan
    // bermasalah.
    expect(kode).toMatch(/void setPlaylyCadangan\(semua\)\.catch\(/);
  });

  it("gerbang izin TETAP memakai daftar SEGAR, bukan salinan", () => {
    // Salinan boleh menggambar daftar, TIDAK boleh memberi izin menonton —
    // video yang baru disembunyikan admin harus langsung tertutup di sini.
    expect(kode).toContain("getPlaylyVideosGabungan()");
    expect(kode).not.toContain("getPlaylyVideosGabunganCached");
  });
});
