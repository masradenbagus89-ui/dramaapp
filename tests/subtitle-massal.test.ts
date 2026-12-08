// Penjaga ISI SUBTITLE MASSAL (lib/subtitle-massal.ts).
//
// Fitur ini menyentuh RATUSAN film dalam satu klik, jadi kesalahannya berlipat
// ganda sebelum ada yang sempat melihat. Tiga aturan dikunci di sini:
//
// 1) HANYA film ber-nomor-IMDb yang ikut. Diukur 2026-12-08 ke penyedia
//    sungguhan: pencarian judul "The Runner" memulangkan 29 film berbeda
//    dengan film yang benar di urutan ketiga, sedangkan pencarian lewat IMDb
//    tidak pernah menunjuk film lain. Melonggarkan ini = memasang subtitle
//    film salah ke puluhan judul sekaligus, tanpa satu pun error.
// 2) Film yang bahasanya SUDAH terisi dilewati — menimpanya membuang pekerjaan
//    tangan admin, dan itu tidak bisa dibatalkan.
// 3) Pemilihan berkas tidak pernah memulangkan "yang penting ada".
import { describe, it, expect } from "vitest";
import {
  ambilBatch,
  pilihTerbaikDariImdb,
  rapikanImdbId,
  saringCalonMassal,
  UKURAN_BATCH,
} from "../lib/subtitle-massal";

const FILM = [
  { videoId: "v1", judul: "Fast X (2023)", imdbId: "5433140" },
  { videoId: "v2", judul: "The Runner (2026)", imdbId: "" }, // tanpa IMDb
  { videoId: "v3", judul: "Dune: Part Two", imdbId: "tt15239678" }, // berawalan tt
  { videoId: "v4", judul: "Sudah terisi", imdbId: "6263850" },
];

describe("saringCalonMassal — siapa yang boleh ikut", () => {
  it("melewati film TANPA nomor IMDb, dan menyebut alasannya", () => {
    const { layak, dilewati } = saringCalonMassal(FILM, () => false);
    expect(layak.map((l) => l.videoId)).toEqual(["v1", "v3", "v4"]);
    expect(dilewati).toContainEqual({
      videoId: "v2",
      judul: "The Runner (2026)",
      alasan: "tanpa-imdb",
    });
  });

  it("melewati film yang bahasanya SUDAH terisi", () => {
    const { layak, dilewati } = saringCalonMassal(FILM, (id) => id === "v4");
    expect(layak.map((l) => l.videoId)).toEqual(["v1", "v3"]);
    expect(dilewati.find((d) => d.videoId === "v4")?.alasan).toBe("sudah-ada");
  });

  it("membuang awalan tt dari nomor IMDb", () => {
    const { layak } = saringCalonMassal(FILM, () => false);
    expect(layak.find((l) => l.videoId === "v3")?.imdbId).toBe("15239678");
  });

  it("nol film layak kalau semuanya tanpa IMDb — bukan diproses apa adanya", () => {
    const { layak } = saringCalonMassal(
      [{ videoId: "x", judul: "x", imdbId: "" }],
      () => false,
    );
    expect(layak).toEqual([]);
  });
});

describe("rapikanImdbId", () => {
  it("menerima bentuk yang wajar", () => {
    expect(rapikanImdbId("tt5433140")).toBe("5433140");
    expect(rapikanImdbId("5433140")).toBe("5433140");
    expect(rapikanImdbId(" tt15239678 ")).toBe("15239678");
  });

  it("menolak yang ngawur — nomor salah = film salah", () => {
    for (const buruk of ["", "abc", "tt", "12", "1234567890123", null, undefined, {}]) {
      expect(rapikanImdbId(buruk)).toBe("");
    }
  });
});

describe("ambilBatch — kerja dipotong jadi giliran", () => {
  const sepuluh = Array.from({ length: 10 }, (_, i) => i);

  it("memotong sesuai ukuran batch", () => {
    expect(ambilBatch(sepuluh, 0, 3)).toEqual([0, 1, 2]);
    expect(ambilBatch(sepuluh, 3, 3)).toEqual([3, 4, 5]);
  });

  it("giliran terakhir boleh lebih pendek", () => {
    expect(ambilBatch(sepuluh, 9, 3)).toEqual([9]);
  });

  it("di luar rentang memulangkan kosong, bukan error", () => {
    expect(ambilBatch(sepuluh, 99, 3)).toEqual([]);
  });

  it("ukuran batch bawaan masuk akal (kecil, supaya permintaan tak menggantung)", () => {
    expect(UKURAN_BATCH).toBeGreaterThan(0);
    expect(UKURAN_BATCH).toBeLessThanOrEqual(20);
  });
});

describe("pilihTerbaikDariImdb — pilih SATU berkas terbaik", () => {
  const baris = (o: Record<string, unknown>) => ({
    IDSubtitleFile: "100",
    SubFileName: "a.srt",
    SubFormat: "srt",
    SubSize: "90000",
    SubDownloadsCnt: "10",
    ...o,
  });

  it("mendahulukan unggahan akun TEPERCAYA walau unduhannya lebih sedikit", () => {
    const h = pilihTerbaikDariImdb([
      baris({ IDSubtitleFile: "1", SubDownloadsCnt: "9999" }),
      baris({ IDSubtitleFile: "2", SubDownloadsCnt: "5", SubFromTrusted: "1" }),
    ]);
    expect(h?.id).toBe("2");
  });

  it("kalau sama-sama tak tepercaya, pilih yang paling banyak diunduh", () => {
    const h = pilihTerbaikDariImdb([
      baris({ IDSubtitleFile: "1", SubDownloadsCnt: "10" }),
      baris({ IDSubtitleFile: "2", SubDownloadsCnt: "500" }),
    ]);
    expect(h?.id).toBe("2");
  });

  it("membuang format yang pemutar tak bisa pakai", () => {
    expect(pilihTerbaikDariImdb([baris({ SubFormat: "ass" })])).toBeNull();
  });

  it("menolak id yang bukan angka — itu yang dipakai merakit alamat unduh", () => {
    expect(pilihTerbaikDariImdb([baris({ IDSubtitleFile: "../rahasia" })])).toBeNull();
  });

  it("pulang null kalau tak ada yang layak, BUKAN asal pilih", () => {
    expect(pilihTerbaikDariImdb([])).toBeNull();
    expect(pilihTerbaikDariImdb(null)).toBeNull();
    expect(pilihTerbaikDariImdb([null, "x", {}])).toBeNull();
  });
});
