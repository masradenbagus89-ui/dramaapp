// Penjaga permanen: DramaKu wajib mengambil SELURUH video Playly, bukan cuma
// halaman pertama.
//
// Kenapa tes ini ada (bug nyata, 2026-09-14): Playly memotong daftar video per
// halaman dan memberi tahu lewat `hasMore`. Kode lama memanggil alamatnya polos
// dan tidak pernah meminta halaman berikutnya — jadi dari 42 video milik akun
// mitra, hanya 20 yang pernah sampai ke DramaKu.
//
// Yang membuatnya mahal untuk ditemukan: daftar Playly urut TERLAMA DULU, jadi
// yang tidak terambil justru video yang BARU diunggah. Owner melaporkannya
// sebagai "9 video baru hilang", padahal video itu tidak pernah sekali pun
// terlihat — dan tidak ada error, log merah, atau halaman rusak yang muncul.
// Kerusakan sepenuhnya SENYAP.
//
// Kalau suatu saat paginasi ini hilang lagi (mis. seseorang menyederhanakan
// fetch-nya jadi satu panggilan), tes di bawah langsung MERAH.
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";

// Kunci Playly TIDAK diambil dari database di tes ini — store dipalsukan supaya
// tes tidak menyentuh Supabase maupun berkas apa pun. Dengan record null,
// getPlaylyKeyCached() jatuh ke process.env, yang kita atur per-tes di bawah.
vi.mock("@/lib/store", () => ({
  getPlaylyKeyRecord: async () => null,
  getPlaylyKeyRecordCached: async () => null,
  setPlaylyKeyRecord: async () => {},
  clearPlaylyKeyRecord: async () => {},
}));

const { fetchPlaylyVideosKita, fetchPlaylyVideosHalaman, readPlaylyConfig } = await import(
  "../lib/playly"
);

/** Config dari env KOSONG — hasilnya sama di laptop siapa pun dan di CI. */
const CONFIG = readPlaylyConfig({});
const KUNCI_TES = "plyk_kunci_untuk_tes_1234";

/** Satu video berbentuk seperti yang benar-benar dikirim Playly. */
function videoPalsu(nomor: number, creator = "coklat") {
  const id = String(1789000000000 + nomor);
  return {
    id,
    title: `Video ke-${nomor}`,
    creator,
    // Bentuk relatif — persis yang dipakai Playly (terverifikasi 2026-09-14).
    embedUrl: `/id/${id}/embed`,
    duration: "2:20",
  };
}

/**
 * Playly palsu yang MEMOTONG daftar per halaman, seperti aslinya.
 *
 * `batasServer` meniru hal penting: Playly memaksakan batasnya sendiri. Katalog
 * publik mereka mematok 100 walau kita meminta 500. Jadi kode kita tidak boleh
 * memajukan offset sebanyak yang DIMINTA — harus sebanyak yang benar-benar
 * DIKIRIM. Kalau keliru, ada video yang terlompati diam-diam.
 */
function pasangPlaylyPalsu(
  semua: ReturnType<typeof videoPalsu>[],
  opsi: { batasServer?: number; hasMorePalsu?: boolean; tanpaHasMore?: boolean } = {},
) {
  const { batasServer = 20, hasMorePalsu = false, tanpaHasMore = false } = opsi;
  const diminta: string[] = [];

  vi.stubGlobal("fetch", async (url: string | URL) => {
    const alamat = String(url);
    diminta.push(alamat);
    const u = new URL(alamat);
    const offset = Number(u.searchParams.get("offset") ?? 0);
    const limitDiminta = Number(u.searchParams.get("limit") ?? batasServer);
    const dikirim = semua.slice(offset, offset + Math.min(limitDiminta, batasServer));

    const badan: Record<string, unknown> = {
      ok: true,
      count: dikirim.length,
      total: semua.length,
      offset,
      videos: dikirim,
    };
    if (!tanpaHasMore) {
      badan.hasMore = hasMorePalsu ? true : offset + dikirim.length < semua.length;
    }

    return new Response(JSON.stringify(badan), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  });

  return diminta;
}

/** Nyalakan jalur MITRA (kunci ada) atau jalur KATALOG PUBLIK (kunci tidak ada). */
function pakaiKunci(ada: boolean) {
  if (ada) {
    process.env.PLAYLY_API_KEY = KUNCI_TES;
  } else {
    delete process.env.PLAYLY_API_KEY;
    delete process.env.DASHBOARD_API_KEY;
  }
}

const envAsli = { ...process.env };

beforeEach(() => {
  delete process.env.PLAYLY_API_KEY;
  delete process.env.DASHBOARD_API_KEY;
});

afterEach(() => {
  vi.unstubAllGlobals();
  process.env = { ...envAsli };
});

describe("jalur MITRA — seluruh video akun kita wajib terambil", () => {
  it("mengikuti hasMore sampai habis: 42 video dari 3 halaman, bukan 20", async () => {
    // Angka ini bukan karangan: inilah keadaan nyata akun `coklat` pada
    // 2026-09-14 — total 42, Playly melayani 20 per panggilan.
    const semua = Array.from({ length: 42 }, (_, i) => videoPalsu(i + 1));
    const diminta = pasangPlaylyPalsu(semua, { batasServer: 20 });
    pakaiKunci(true);

    const hasil = await fetchPlaylyVideosKita(CONFIG);

    expect(hasil.error).toBeNull();
    expect(hasil.source).toBe("mitra");
    // INTI PENJAGANYA: yang terkumpul harus sebanyak yang Playly akui punya.
    // Kalau paginasi dihapus, angka ini turun jadi 20 dan tes merah.
    expect(hasil.videos).toHaveLength(42);
    expect(diminta).toHaveLength(3);
  });

  it("video yang PALING BARU (ada di halaman terakhir) ikut terambil", async () => {
    // Ini keluhan owner yang sebenarnya. Daftar Playly urut terlama dulu, jadi
    // video baru selalu duduk di halaman paling belakang.
    const semua = Array.from({ length: 42 }, (_, i) => videoPalsu(i + 1));
    pasangPlaylyPalsu(semua, { batasServer: 20 });
    pakaiKunci(true);

    const hasil = await fetchPlaylyVideosKita(CONFIG);
    const idTerbaru = semua[semua.length - 1].id;

    expect(hasil.videos.map((v) => v.id)).toContain(idTerbaru);
  });

  it("meminta limit, dan memajukan offset sesuai halaman", async () => {
    const semua = Array.from({ length: 42 }, (_, i) => videoPalsu(i + 1));
    const diminta = pasangPlaylyPalsu(semua, { batasServer: 20 });
    pakaiKunci(true);

    await fetchPlaylyVideosKita(CONFIG);

    const offsets = diminta.map((u) => new URL(u).searchParams.get("offset"));
    expect(offsets).toEqual([null, "20", "40"]);
    // limit ikut dikirim di semua panggilan — tanpa ini Playly memakai jatah
    // kecilnya sendiri dan jumlah panggilan membengkak.
    expect(diminta.every((u) => new URL(u).searchParams.get("limit") === "100")).toBe(true);
  });

  it("offset maju sebanyak yang DIKIRIM, bukan sebanyak yang diminta", async () => {
    // Playly mematok batasnya sendiri (katalog publik: minta 500, dilayani 100).
    // Kalau offset maju 100 padahal cuma 40 yang dikirim, 60 video terlompati
    // diam-diam — persis kelas bug yang sedang dijaga tes ini.
    const semua = Array.from({ length: 95 }, (_, i) => videoPalsu(i + 1));
    const diminta = pasangPlaylyPalsu(semua, { batasServer: 40 });
    pakaiKunci(true);

    const hasil = await fetchPlaylyVideosKita(CONFIG);

    expect(hasil.videos).toHaveLength(95);
    expect(diminta.map((u) => new URL(u).searchParams.get("offset"))).toEqual([
      null,
      "40",
      "80",
    ]);
  });
});

describe("jalur KATALOG PUBLIK — paginasi juga wajib jalan di sini", () => {
  it("menelusuri semua halaman katalog, lalu menyaring video milik kita saja", async () => {
    // Katalog publik berisi video SEMUA kreator (nyatanya 291 video, milik kita
    // cuma sebagian). Kalau hanya halaman pertama yang diambil, video kita yang
    // duduk di halaman belakang ikut hilang.
    const semua = [
      ...Array.from({ length: 30 }, (_, i) => videoPalsu(i + 1, "bombom")),
      ...Array.from({ length: 12 }, (_, i) => videoPalsu(i + 100, "coklat")),
      ...Array.from({ length: 30 }, (_, i) => videoPalsu(i + 200, "viozahra")),
    ];
    const diminta = pasangPlaylyPalsu(semua, { batasServer: 20 });
    pakaiKunci(false); // tanpa kunci -> turun ke katalog publik

    const hasil = await fetchPlaylyVideosKita(CONFIG);

    expect(hasil.source).toBe("katalog-publik");
    expect(diminta.length).toBeGreaterThan(1); // benar-benar berpindah halaman
    // 12 video milik `coklat` harus terkumpul semua, walau tersebar di
    // halaman 2 dan 3 di antara video kreator lain.
    expect(hasil.videos).toHaveLength(12);
    expect(hasil.videos.every((v) => v.creator === "coklat")).toBe(true);
  });

  it("penyaring kreator TIDAK ikut longgar — video kreator lain tetap dibuang", async () => {
    // Menarik lebih banyak halaman tidak boleh diam-diam berubah jadi
    // "tampilkan punya semua orang" di situs kita.
    const semua = Array.from({ length: 50 }, (_, i) => videoPalsu(i + 1, "bombom"));
    pasangPlaylyPalsu(semua, { batasServer: 20 });
    pakaiKunci(false);

    const hasil = await fetchPlaylyVideosKita(CONFIG);
    expect(hasil.videos).toEqual([]);
  });
});

describe("pengaman paginasi", () => {
  it("balasan TANPA hasMore berhenti di halaman pertama (Playly versi lain tetap jalan)", async () => {
    const semua = Array.from({ length: 42 }, (_, i) => videoPalsu(i + 1));
    const diminta = pasangPlaylyPalsu(semua, { batasServer: 20, tanpaHasMore: true });
    pakaiKunci(true);

    const hasil = await fetchPlaylyVideosKita(CONFIG);

    expect(diminta).toHaveLength(1);
    expect(hasil.videos).toHaveLength(20);
  });

  it("hasMore keliru true padahal video sudah habis: berhenti begitu halaman kosong", async () => {
    // Pengaman pertama: halaman yang tidak memajukan apa pun tapi mengaku masih
    // ada lagi = balasan tak masuk akal. Berhenti, jangan berputar di tempat.
    const semua = Array.from({ length: 42 }, (_, i) => videoPalsu(i + 1));
    const diminta = pasangPlaylyPalsu(semua, { batasServer: 20, hasMorePalsu: true });
    pakaiKunci(true);

    const hasil = await fetchPlaylyVideosKita(CONFIG);

    // 20 + 20 + 2 + (halaman kosong -> berhenti) = 4 panggilan, bukan tak hingga.
    expect(diminta).toHaveLength(4);
    expect(hasil.videos).toHaveLength(42);
    expect(hasil.error).toBeNull();
  });

  /** Playly yang tak pernah mengaku habis, dengan ukuran halaman yang diatur. */
  function pasangPlaylyTakHabis(perHalaman: number) {
    const diminta: string[] = [];
    vi.stubGlobal("fetch", async (url: string | URL) => {
      diminta.push(String(url));
      const offset = Number(new URL(String(url)).searchParams.get("offset") ?? 0);
      return new Response(
        JSON.stringify({
          ok: true,
          count: perHalaman,
          total: 999999,
          offset,
          hasMore: true, // selamanya
          videos: Array.from({ length: perHalaman }, (_, i) => videoPalsu(offset + i + 1)),
        }),
        { status: 200, headers: { "Content-Type": "application/json" } },
      );
    });
    return diminta;
  }

  it("Playly yang TAK PERNAH habis dihentikan di plafon 20.000 video", async () => {
    // Pengaman utama: kalau tiap halaman terus memberi video baru sambil bilang
    // masih ada lagi, tanpa batas ini server kita berputar tanpa henti dan
    // halaman penonton menggantung. Halaman 100-an: plafon VIDEO yang menggigit
    // duluan (200 panggilan x 100), bukan plafon panggilan.
    const diminta = pasangPlaylyTakHabis(100);
    pakaiKunci(true);

    const hasil = await fetchPlaylyVideosKita(CONFIG);

    expect(hasil.videos).toHaveLength(20_000);
    expect(diminta).toHaveLength(200);
    expect(hasil.error).toBeNull();
  });

  it("halaman kelewat kecil dihentikan di plafon 400 panggilan, bukan menggantung", async () => {
    // Pengaman kedua. Plafon video tidak cukup sendirian: 1 video per halaman
    // berarti 20.000 panggilan HTTP sebelum plafon itu tersentuh.
    //
    // 400 bukan angka lepas — ia PLAYLY_MAKS_VIDEO (20.000) dibagi halaman
    // terkecil yang pernah Playly layani (50). Lihat penjaga turunannya di
    // describe "PENJAGA 2026-12-23" di bawah.
    const diminta = pasangPlaylyTakHabis(1);
    pakaiKunci(true);

    const hasil = await fetchPlaylyVideosKita(CONFIG);

    expect(diminta).toHaveLength(400);
    expect(hasil.videos).toHaveLength(400);
    expect(hasil.error).toBeNull();
  });

  // ---- PENJAGA BUG 500 (owner melaporkannya 2026-12-01) -------------------
  //
  // Panel admin IMDb berhenti di "Total video 500" walau video terus diunggah.
  // Sebabnya pengaman dulu dihitung per-HALAMAN (10), sementara /api/videos
  // melayani 50 per panggilan — 10 x 50 = tembok 500 yang tak pernah bergerak.
  // Angka di tes ini bukan karangan: diukur langsung ke Playly hari itu dengan
  // kunci mitra sungguhan (mereka punya 697, melayani 50 walau diminta 100).
  //
  // Tes ini MERAH kalau ada yang mengembalikan pengaman ke satuan halaman.
  it("697 video yang dilayani 50-per-halaman terambil SEMUA, bukan berhenti di 500", async () => {
    const semua = Array.from({ length: 697 }, (_, i) => videoPalsu(i + 1));
    const diminta = pasangPlaylyPalsu(semua, { batasServer: 50 });
    pakaiKunci(true);

    const hasil = await fetchPlaylyVideosKita(CONFIG);

    expect(hasil.videos).toHaveLength(697);
    expect(diminta).toHaveLength(14); // 13 x 50 + 47
    // Yang PALING BARU duduk di halaman terakhir — persis yang dulu hilang.
    expect(hasil.videos.at(-1)?.title).toBe("Video ke-697");
    // Dan video ke-501 (anak pertama di balik tembok lama) juga ikut.
    expect(hasil.videos.some((v) => v.title === "Video ke-501")).toBe(true);
  });

  it("plafonnya tidak lagi bergantung ukuran halaman Playly", async () => {
    // Inti perbaikannya: 600 video yang sama harus utuh baik saat Playly
    // melayani 50 per panggilan maupun 100. Dengan pengaman per-halaman, yang
    // 50 berhenti di 500 dan yang 100 lolos — beda hasil untuk data yang sama.
    const semua = Array.from({ length: 600 }, (_, i) => videoPalsu(i + 1));

    pasangPlaylyPalsu(semua, { batasServer: 50 });
    pakaiKunci(true);
    const kecil = await fetchPlaylyVideosKita(CONFIG);

    vi.unstubAllGlobals();
    pasangPlaylyPalsu(semua, { batasServer: 100 });
    pakaiKunci(true);
    const besar = await fetchPlaylyVideosKita(CONFIG);

    expect(kecil.videos).toHaveLength(600);
    expect(besar.videos).toHaveLength(600);
  });

  it("video yang sama muncul di dua halaman TIDAK digandakan", async () => {
    const semua = Array.from({ length: 10 }, (_, i) => videoPalsu(i + 1));
    const diminta: string[] = [];
    // Playly palsu yang "macet": tiap halaman mengirim 5 video yang SAMA,
    // sambil terus bilang masih ada lagi.
    vi.stubGlobal("fetch", async (url: string | URL) => {
      diminta.push(String(url));
      return new Response(
        JSON.stringify({
          ok: true,
          count: 5,
          total: 10,
          offset: 0,
          hasMore: true,
          videos: semua.slice(0, 5),
        }),
        { status: 200, headers: { "Content-Type": "application/json" } },
      );
    });
    pakaiKunci(true);

    const hasil = await fetchPlaylyVideosKita(CONFIG);

    // 10 halaman x 5 video yang sama = tetap 5 baris, bukan 50.
    expect(hasil.videos).toHaveLength(5);
  });
});

describe("satu halaman admin — jangan menunggu seluruh daftar", () => {
  it("halaman pertama berhenti di situ dan memberi offset berikutnya", async () => {
    const semua = Array.from({ length: 42 }, (_, i) => videoPalsu(i + 1));
    const diminta = pasangPlaylyPalsu(semua, { batasServer: 20 });
    pakaiKunci(true);

    const hasil = await fetchPlaylyVideosHalaman(0, null, CONFIG);

    expect(hasil.source).toBe("mitra");
    expect(hasil.videos).toHaveLength(20);
    expect(hasil.videos[0].title).toBe("Video ke-1");
    expect(hasil.offsetBerikutnya).toBe(20);
    // Satu panggilan. Kalau fungsi ini diam-diam mengambil semua halaman,
    // angkanya jadi 3 dan layar admin kembali menunggu seluruh daftar.
    expect(diminta).toHaveLength(1);
  });

  it("halaman berikutnya memakai offset yang diminta, bukan mengulang dari nol", async () => {
    const semua = Array.from({ length: 42 }, (_, i) => videoPalsu(i + 1));
    pasangPlaylyPalsu(semua, { batasServer: 20 });
    pakaiKunci(true);

    const hasil = await fetchPlaylyVideosHalaman(20, "mitra", CONFIG);

    expect(hasil.videos.map((v) => v.title)).toContain("Video ke-21");
    expect(hasil.videos.map((v) => v.title)).not.toContain("Video ke-1");
    expect(hasil.offsetBerikutnya).toBe(40);
  });
});

// ===========================================================================
// PENJAGA 2026-12-23 — katalog Playly tembus 8.000 video
//
// Playly memperbaiki bug #1230 di sisi mereka (dulu katalog cuma mengirim 2.000
// video terbaru). Begitu perbaikan itu tayang, katalog mereka terukur 8.608
// video — lewat plafon 5.000 milik kita. Angka-angka di bawah bukan karangan:
// semuanya diukur langsung ke Playly hari itu dengan kunci mitra produksi.
//
// Yang bikin mahal: jalur NORMAL (kunci sehat, /api/videos, 1.082 video) tidak
// terdampak sama sekali, jadi gejalanya tak terlihat sehari-hari. Kerusakannya
// cuma muncul saat kunci ditolak dan situs turun ke jalur katalog — dan di sana
// 824 dari 1.079 video kita duduk di atas posisi 5.000.
// ===========================================================================
describe("PENJAGA 2026-12-23 — katalog besar wajib terambil utuh", () => {
  it("8.608 video katalog terambil SEMUA, bukan berhenti di 5.000", async () => {
    // Ukuran katalog Playly yang sebenarnya pada 23 Des 2026, dilayani 100 per
    // panggilan persis seperti aslinya.
    const semua = Array.from({ length: 8_608 }, (_, i) => videoPalsu(i + 1, "coklat"));
    const diminta = pasangPlaylyPalsu(semua, { batasServer: 100 });
    pakaiKunci(false); // tanpa kunci mitra -> jalur katalog publik

    const hasil = await fetchPlaylyVideosKita(CONFIG);

    expect(hasil.source).toBe("katalog-publik");
    expect(hasil.videos).toHaveLength(8_608);
    expect(diminta).toHaveLength(87); // 86 x 100 + 8
    // Video di posisi 8.363 = tempat video kita yang PALING BELAKANG duduk di
    // katalog nyata. Inilah yang dulu tak pernah terambil.
    expect(hasil.videos.some((v) => v.title === "Video ke-8363")).toBe(true);
  });

  it("plafon PANGGILAN tidak boleh jadi plafon isi yang lebih ketat dari plafon VIDEO", async () => {
    // Inti pelajaran 2026-12-01, diterapkan lagi di lapis yang berbeda: plafon
    // panggilan yang ditulis lepas (dulu 150) diam-diam berarti 7.500 video di
    // jalur mitra yang dilayani 50 per panggilan — lebih ketat dari plafon video
    // 20.000, dan tak ada satu pun yang menuliskannya.
    //
    // 10.000 video dilayani 50-per-panggilan = 200 panggilan. Dengan plafon lama
    // tes ini berhenti di 7.500 dan MERAH.
    const semua = Array.from({ length: 10_000 }, (_, i) => videoPalsu(i + 1));
    const diminta = pasangPlaylyPalsu(semua, { batasServer: 50 });
    pakaiKunci(true);

    const hasil = await fetchPlaylyVideosKita(CONFIG);

    expect(hasil.videos).toHaveLength(10_000);
    expect(diminta).toHaveLength(200);
  });

  it("plafon di browser SAMA dengan plafon di server", async () => {
    // PlaylyVideoPicker.tsx tidak bisa mengimpor lib/playly.ts (berkas itu jalan
    // di server dan membawa kunci Playly), jadi angkanya disalin tangan. Dua
    // angka yang bisa menyimpang tanpa ada yang tahu = persis cara perbaikan ini
    // gagal diam-diam: server sudah 20.000 tapi panel admin tetap mentok 5.000,
    // dan owner menyimpulkan perbaikannya tidak jalan.
    const { readFileSync } = await import("node:fs");
    const bacaAngka = (berkas: string, nama: string): number => {
      const isi = readFileSync(new URL(berkas, import.meta.url), "utf8");
      const cocok = isi.match(new RegExp(`const ${nama} = ([0-9_]+);`));
      if (!cocok) throw new Error(`${nama} tidak ketemu di ${berkas}`);
      return Number(cocok[1].replace(/_/g, ""));
    };

    const server = bacaAngka("../lib/playly.ts", "PLAYLY_MAKS_VIDEO");
    const browser = bacaAngka(
      "../app/components/admin/PlaylyVideoPicker.tsx",
      "MAKS_VIDEO_DAFTAR",
    );
    const browserPanggilan = bacaAngka(
      "../app/components/admin/PlaylyVideoPicker.tsx",
      "MAKS_PANGGILAN_DAFTAR",
    );

    expect(browser).toBe(server);
    // Plafon panggilan browser juga turunan: plafon video : halaman terkecil (50).
    expect(browserPanggilan).toBe(Math.ceil(server / 50));
  });
});

describe("PENJAGA 2026-12-23 — anggaran waktu", () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it("telusur yang kelamaan dihentikan oleh WAKTU, bukan dibiarkan menggantung", async () => {
    // Plafon panggilan kini turunan (400), jadi yang menjaga server tidak
    // menelusuri berlarut adalah anggaran waktu. Playly palsu di bawah selalu
    // punya lebih banyak video DAN memakan 10 detik tiap panggilan — jadi
    // plafon video (20.000) maupun plafon panggilan (400) tidak akan tersentuh.
    //
    // Hanya Date yang dipalsukan: kalau setTimeout ikut dipalsukan,
    // AbortSignal.timeout di dalam lib/playly.ts tak pernah jalan dan tesnya
    // mengukur hal yang berbeda dari yang dipakai produksi.
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(0);

    let panggilan = 0;
    vi.stubGlobal("fetch", async () => {
      panggilan += 1;
      vi.setSystemTime(Date.now() + 10_000); // tiap panggilan = 10 detik
      return new Response(
        JSON.stringify({
          ok: true,
          count: 100,
          total: 999_999,
          offset: 0,
          hasMore: true,
          videos: Array.from({ length: 100 }, (_, i) =>
            videoPalsu(panggilan * 100 + i + 1),
          ),
        }),
        { status: 200, headers: { "Content-Type": "application/json" } },
      );
    });
    pakaiKunci(true);

    const hasil = await fetchPlaylyVideosKita(CONFIG);

    // 180 detik anggaran : 10 detik per panggilan = berhenti di panggilan ke-18.
    expect(panggilan).toBe(18);
    expect(hasil.videos).toHaveLength(1_800);
    // Berhenti karena waktu TIDAK boleh berubah jadi "gagal" — yang sudah
    // terambil tetap dipakai, halaman penonton tetap terisi.
    expect(hasil.error).toBeNull();
  });
});
