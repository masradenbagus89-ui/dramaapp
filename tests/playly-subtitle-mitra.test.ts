// Penjaga pembacaan subtitle KIRIMAN MITRA (lib/playly.ts).
//
// Bagian ini yang paling rawan: saat ditulis (2026-12-07) seluruh field
// subtitle di balasan Playly masih KOSONG, jadi bentuk isinya belum pernah
// terlihat. Aturan yang dikunci di sini adalah sikapnya terhadap bentuk yang
// TIDAK dikenali — harus pulang kosong (gagal-AMAN), bukan menawarkan bahasa
// yang ternyata tak ada isinya saat penonton mengkliknya.
import { describe, it, expect } from "vitest";
import { bahasaSubtitleMitra, pilihSubtitleMitra } from "../lib/playly";

describe("bahasaSubtitleMitra — bahasa apa yang ditawarkan mitra", () => {
  it("pulang KOSONG untuk balasan yang field subtitlenya kosong (keadaan nyata 2026-12-07)", () => {
    expect(
      bahasaSubtitleMitra({
        subtitleVtt: null,
        subtitleLang: null,
        subtitles: [],
        subtitleVersi: [],
        terimaKirimanSubtitle: false,
      }),
    ).toEqual([]);
  });

  it("pulang KOSONG untuk bentuk yang tidak dikenali, bukan menebak", () => {
    expect(bahasaSubtitleMitra({ subtitles: [{ aneh: "sesuatu" }] })).toEqual([]);
    expect(bahasaSubtitleMitra({ subtitles: "bukan-array" })).toEqual([]);
    expect(bahasaSubtitleMitra({})).toEqual([]);
  });

  it("membaca subtitleVtt + subtitleLang", () => {
    expect(bahasaSubtitleMitra({ subtitleVtt: "WEBVTT...", subtitleLang: "EN" })).toEqual(["en"]);
  });

  it("menganggap isi tunggal tanpa keterangan bahasa sebagai Indonesia", () => {
    expect(bahasaSubtitleMitra({ subtitleVtt: "WEBVTT..." })).toEqual(["id"]);
  });

  it("membaca daftar subtitles berisi objek per bahasa", () => {
    expect(
      bahasaSubtitleMitra({ subtitles: [{ lang: "id" }, { language: "EN" }] }),
    ).toEqual(["id", "en"]);
  });

  it("membaca daftar subtitles berisi kode bahasa polos", () => {
    expect(bahasaSubtitleMitra({ subtitles: ["id", "zh"] })).toEqual(["id", "zh"]);
  });

  it("tidak memulangkan bahasa kembar", () => {
    expect(
      bahasaSubtitleMitra({ subtitleVtt: "x", subtitleLang: "id", subtitles: ["id"] }),
    ).toEqual(["id"]);
  });
});

describe("pilihSubtitleMitra — ambil isi atau alamatnya", () => {
  it("mengenali isi VTT langsung", () => {
    expect(pilihSubtitleMitra({ subtitleVtt: "WEBVTT\n\nhalo", subtitleLang: "id" }, "id")).toEqual({
      jenis: "isi",
      nilai: "WEBVTT\n\nhalo",
    });
  });

  it("mengenali alamat, bukan isi, kalau nilainya berupa tautan", () => {
    expect(
      pilihSubtitleMitra({ subtitleVtt: "https://playly.test/a.vtt", subtitleLang: "id" }, "id"),
    ).toEqual({ jenis: "alamat", nilai: "https://playly.test/a.vtt" });
  });

  it("melewati bahasa yang tidak diminta", () => {
    expect(pilihSubtitleMitra({ subtitleVtt: "WEBVTT", subtitleLang: "en" }, "id")).toBeNull();
  });

  it("mencari di dalam daftar subtitles", () => {
    const rec = { subtitles: [{ lang: "en", vtt: "A" }, { lang: "id", vtt: "B" }] };
    expect(pilihSubtitleMitra(rec, "id")).toEqual({ jenis: "isi", nilai: "B" });
  });

  it("pulang null kalau tak ada yang cocok", () => {
    expect(pilihSubtitleMitra({ subtitles: [] }, "id")).toBeNull();
  });
});
