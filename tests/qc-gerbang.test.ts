// Penjaga GERBANG PENAYANGAN QC (owner 2026-12-12: "checklist yang harus di
// penuhi sebelum film tayang").
//
// Berkas ini menjawab satu pertanyaan saja: apakah film yang belum diperiksa
// BENAR-BENAR tidak sampai ke penonton — lewat SEMUA pintu, bukan cuma yang
// gampang diingat. Pintunya ada tiga, dan yang ketiga paling mudah terlupa:
//   1. daftar normal (katalog + webhook);
//   2. daftar SALINAN, yang cuma dipakai saat Playly bermasalah — pintu
//      belakang yang hanya terbuka ketika tak ada yang mengawasi;
//   3. daftar `semua`, yang SENGAJA tidak tersaring karena dipakai panel QC
//      admin. Kalau sampai ia yang bocor ke halaman penonton, gerbangnya ada
//      tapi tak berarti apa-apa.
//
// Keadaan QC-nya ditiru lewat dokumen, bukan lewat gerbangnya sendiri — jadi
// yang diuji di sini memang rantai lengkapnya: dokumen -> ringkasan -> gerbang
// -> daftar yang keluar.
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import type { PlaylyVideoPublik } from "../lib/playly-publik";
import type { PlaylyQcMap } from "../lib/qc-video";

const state = {
  katalog: {
    videos: [] as PlaylyVideoPublik[],
    hiddenCount: 0,
    error: null as string | null,
  },
  qc: {} as PlaylyQcMap,
  qcGagal: false,
  cadangan: { videos: [] as PlaylyVideoPublik[], disimpanPada: "" },
};

vi.mock("../lib/playly-publik", () => ({
  getPlaylyVideosPublik: async () => state.katalog,
}));

vi.mock("../lib/store", () => ({
  // Sumber webhook sengaja selalu kosong: yang diuji di sini gerbang QC, dan
  // video webhook cuma menambah baris yang harus ikut dipikirkan tanpa
  // membuktikan apa pun yang belum dibuktikan jalur katalog.
  getPublishedPlaylyWebhookVideos: async () => [],
  getPublishedPlaylyWebhookVideosCached: async () => [],
  getPlaylyHiddenIdsCached: async () => [],
  getPlaylyGenresCached: async () => ({}),
  getPlaylyImdbCached: async () => ({}),
  getPlaylyKualitasCached: async () => ({}),
  getPlaylyRatingCached: async () => ({}),
  getPlaylyMetaManualCached: async () => ({}),
  getPlaylyJenisCached: async () => ({}),
  getPlaylyLinkUnduhanCached: async () => [],
  getPlaylyCadanganCached: async () => state.cadangan,
  getPlaylyQcCached: async () => {
    if (state.qcGagal) throw new Error("supabase tidak bisa dihubungi");
    return state.qc;
  },
}));

const { getPlaylyVideosGabunganCached } = await import("../lib/playly-gabungan");
const { gerbangQcAktif, ENV_GERBANG_QC } = await import("../lib/qc-gerbang");

const cap = { oleh: "owner@contoh.id", pada: "2026-12-12T00:00:00.000Z" };

/** Catatan QC film yang SUDAH lolos keempat itemnya. */
const LOLOS = {
  centang: { judul: cap, poster: cap, film: cap, subtitle: cap },
};

function kartu(id: string): PlaylyVideoPublik {
  return {
    id,
    title: `Film ${id}`,
    durationSeconds: 120,
    durationLabel: "2:00",
    creator: "dramaku",
    embedUrl: `https://contoh.invalid/${id}`,
    thumbnail: null,
    poster: null,
    dramaTitle: null,
    dramaHref: null,
    episode: null,
    year: "2026",
    genre: null,
    kategori: null,
    rating: null,
    contentRating: null,
    country: null,
    quality: null,
  };
}

beforeEach(() => {
  state.katalog = { videos: [], hiddenCount: 0, error: null };
  state.qc = {};
  state.qcGagal = false;
  state.cadangan = { videos: [], disimpanPada: "" };
  // Gerbang MENYALA kecuali tes yang bersangkutan mematikannya sendiri.
  vi.stubEnv(ENV_GERBANG_QC, "");
});

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("saklar gerbang", () => {
  it("MENYALA saat env tidak diisi — keputusan owner 2026-12-12", () => {
    vi.stubEnv(ENV_GERBANG_QC, "");
    expect(gerbangQcAktif()).toBe(true);
  });

  it("mati untuk nilai mematikan yang wajar, apa pun hurufnya", () => {
    for (const mati of ["0", "false", "FALSE", "off", "no", "mati", " 0 "]) {
      vi.stubEnv(ENV_GERBANG_QC, mati);
      expect(gerbangQcAktif(), mati).toBe(false);
    }
  });

  it("nilai yang TIDAK dikenal tetap menyala — salah ketik jangan membuka gerbang", () => {
    // Gagal-aman. "fals", "nol", atau "mati total" tidak boleh diam-diam
    // menerbitkan seluruh katalog yang belum diperiksa.
    for (const asing of ["fals", "nol", "1", "ya", "aktif", "mati total"]) {
      vi.stubEnv(ENV_GERBANG_QC, asing);
      expect(gerbangQcAktif(), asing).toBe(true);
    }
  });
});

describe("gerbang menyala: film yang belum di-QC tidak sampai ke penonton", () => {
  it("hanya film yang lolos yang keluar di `videos`", async () => {
    state.katalog.videos = [kartu("a"), kartu("b")];
    state.qc = { b: LOLOS };

    const { videos } = await getPlaylyVideosGabunganCached();
    expect(videos.map((v) => v.id)).toEqual(["b"]);
  });

  it("film yang dicentang SEBAGIAN tetap ditahan", async () => {
    state.katalog.videos = [kartu("a")];
    state.qc = { a: { centang: { judul: cap, poster: cap, film: cap } } };

    const { videos } = await getPlaylyVideosGabunganCached();
    expect(videos).toEqual([]);
  });

  it("nol film di-QC = halaman penonton kosong, dan itu memang yang diminta", async () => {
    // Keadaan HARI PERTAMA gerbang menyala. Diuji supaya tidak ada yang kaget
    // lalu menyangka ini kerusakan: 763 film memang hilang sampai dicentang.
    state.katalog.videos = [kartu("a"), kartu("b"), kartu("c")];
    state.qc = {};

    const { videos } = await getPlaylyVideosGabunganCached();
    expect(videos).toEqual([]);
  });

  it("`semua` TETAP membawa film yang ditahan — panel QC bergantung padanya", async () => {
    // Kalau ini ikut tersaring, admin tidak bisa membuka film yang perlu
    // di-QC, dan fiturnya mengunci dirinya sendiri: film tak bisa diloloskan
    // tanpa diperiksa, dan tak bisa diperiksa sebelum diloloskan.
    state.katalog.videos = [kartu("a"), kartu("b")];
    state.qc = { b: LOLOS };

    const { semua } = await getPlaylyVideosGabunganCached();
    expect(semua.map((v) => v.id).sort()).toEqual(["a", "b"]);
  });

  it("catatan QC tak terbaca = SEMUA ditahan, bukan semua diloloskan", async () => {
    // Gagal-aman (rak owasp A10). Peta kosong berarti "kita tidak tahu film
    // mana yang sudah diperiksa"; meloloskan dalam ketidaktahuan persis
    // kebalikan dari tujuan fitur ini.
    state.katalog.videos = [kartu("a"), kartu("b")];
    state.qc = { a: LOLOS, b: LOLOS };
    state.qcGagal = true;

    const { videos } = await getPlaylyVideosGabunganCached();
    expect(videos).toEqual([]);
  });
});

describe("pintu belakang: salinan cadangan ikut dijaga", () => {
  it("film belum di-QC TIDAK bocor lewat salinan saat Playly bermasalah", async () => {
    // 🪤 Pintu yang hanya terbuka saat sumber utama mati — jadi kebocoran di
    // sini justru terjadi tepat ketika tak ada yang sedang memperhatikan.
    state.katalog = { videos: [], hiddenCount: 0, error: "Playly menolak" };
    state.cadangan = {
      videos: [kartu("a"), kartu("b")],
      disimpanPada: "2026-12-12T00:00:00.000Z",
    };
    state.qc = { b: LOLOS };

    const hasil = await getPlaylyVideosGabunganCached();
    expect(hasil.dariCadangan).toBe(true);
    expect(hasil.videos.map((v) => v.id)).toEqual(["b"]);
    // Dan daftar mentahnya tetap utuh, supaya panel QC tetap bisa bekerja
    // justru di saat katalog sedang bermasalah.
    expect(hasil.semua.map((v) => v.id).sort()).toEqual(["a", "b"]);
  });

  it("salinan TIDAK dipakai hanya karena gerbang mengosongkan daftar segar", async () => {
    // 🪤 Jebakan paling halus di seluruh fitur ini. Kalau syarat pemakaian
    // salinan diuji dengan `videos` (sudah tersaring QC) alih-alih `semua`,
    // katalog SEGAR berisi ratusan film yang kebetulan semuanya masih ditahan
    // akan terbaca "kosong" — lalu salinan LAMA menggantikannya, melanggar
    // aturan "salinan tidak boleh menggeser data yang lebih baru" DAN
    // membocorkan film yang belum di-QC lewat pintu cadangan.
    state.katalog = { videos: [kartu("baru")], hiddenCount: 0, error: "webhook bermasalah" };
    state.cadangan = {
      videos: [kartu("lama")],
      disimpanPada: "2026-01-01T00:00:00.000Z",
    };
    state.qc = {}; // tak satu pun lolos -> `videos` kosong

    const hasil = await getPlaylyVideosGabunganCached();
    expect(hasil.dariCadangan).toBeUndefined();
    expect(hasil.semua.map((v) => v.id)).toEqual(["baru"]);
    expect(hasil.videos).toEqual([]);
  });
});

describe("gerbang dimatikan: situs kembali seperti sebelum fitur ini ada", () => {
  beforeEach(() => {
    vi.stubEnv(ENV_GERBANG_QC, "0");
  });

  it("semua film tampil walau belum satu pun di-QC", async () => {
    state.katalog.videos = [kartu("a"), kartu("b")];
    state.qc = {};

    const { videos, semua } = await getPlaylyVideosGabunganCached();
    expect(videos.map((v) => v.id).sort()).toEqual(["a", "b"]);
    // Saat saklarnya mati keduanya memang identik — dan justru karena itu
    // pemakaian `semua` yang keliru tidak akan ketahuan selama gerbang mati.
    expect(semua.map((v) => v.id).sort()).toEqual(["a", "b"]);
  });

  it("salinan pun tidak disaring saat saklarnya mati", async () => {
    state.katalog = { videos: [], hiddenCount: 0, error: "Playly menolak" };
    state.cadangan = {
      videos: [kartu("a")],
      disimpanPada: "2026-12-12T00:00:00.000Z",
    };
    state.qc = {};

    const hasil = await getPlaylyVideosGabunganCached();
    expect(hasil.videos.map((v) => v.id)).toEqual(["a"]);
  });
});
