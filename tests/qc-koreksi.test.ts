import { describe, expect, it } from "vitest";
import { terapkanKoreksiQc, urutUnggahanQc } from "../lib/qc-video";

describe("koreksi dan antrean QC", () => {
  it("mengganti data yang dikoreksi dan menjaga data film lain", () => {
    const films = [
      { id: "a", title: "Judul awal", poster: "https://example.test/a.jpg" },
      { id: "b", title: "Film lain", poster: null },
    ];
    expect(terapkanKoreksiQc(films, {
      a: { centang: {}, koreksi: { poster: "https://example.test/baru.jpg" } },
    })).toEqual([{ ...films[0], poster: "https://example.test/baru.jpg" }, films[1]]);
    expect(films[0].poster).toBe("https://example.test/a.jpg");
  });

  it("memakai waktu unggahan, menempatkan tanggal kosong di belakang dan menjaga sumber", () => {
    const films = [
      { id: "lama", uploadedAt: "2026-11-01T10:00:00Z" },
      { id: "tanpa-tanggal", uploadedAt: null },
      { id: "baru", uploadedAt: "2026-12-14T10:00:00+07:00" },
    ];
    expect(urutUnggahanQc(films).map((v) => v.id)).toEqual(["baru", "lama", "tanpa-tanggal"]);
    expect(films[0].id).toBe("lama");
  });
});
