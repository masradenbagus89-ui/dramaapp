// Penjaga /discover = FILM SAJA (owner 2026-12-26: *"di menu Discover yang
// kamu tampilkan cukup film saja ga usah kamu tampilkan film drama episode"*).
//
// KENAPA dikunci mesin, bukan cukup diubah sekali. Dua arah kerusakannya
// sama-sama SENYAP — halaman tetap 200, build tetap hijau, tak ada yang
// melapor:
//
//   1. Drama diam-diam kembali ke /discover. Grid cuma "terlihat ramai";
//      tidak ada gejala, dan permintaan owner batal tanpa ada yang sadar.
//   2. Drama dibuang TANPA pengecualian Series. Menu "Series" di navbar
//      menggambar halaman KOSONG — seluruh menu atas situs bermuara ke
//      /discover (`TUJUAN`, lib/nav-katalog.ts), jadi 40 drama lenyap dari
//      semua jalur menu sekaligus.
//
// Bagian komponen dibaca dari SUMBER: DramaBrowser memakai `useSearchParams()`
// yang butuh router Next — tidak ada di vitest. Pola yang sama dipakai
// tests/infinite-scroll-discover.test.ts.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { dramaIkutDiJelajah, judulJelajah } from "../lib/jelajah-isi";
import { saringFilm } from "../lib/film-jelajah";

// Komentar DIBUANG dulu: tanpa ini penjaga di bawah bisa lolos hanya karena
// istilah yang dicari kebetulan disebut di dalam penjelasan kode.
const KODE = readFileSync("app/components/DramaBrowser.tsx", "utf-8")
  .replace(/\/\*[\s\S]*?\*\//g, "")
  .replace(/\/\/.*$/gm, "");

describe("siapa yang boleh tampil di /discover", () => {
  it("halaman dibuka biasa -> drama TIDAK ikut", () => {
    expect(dramaIkutDiJelajah("all")).toBe(false);
  });

  it("penyaring Film dipilih -> drama TIDAK ikut", () => {
    expect(dramaIkutDiJelajah("movie")).toBe(false);
  });

  it("Series dipilih -> drama ikut, supaya menu Series tidak jadi halaman kosong", () => {
    expect(dramaIkutDiJelajah("series")).toBe(true);
  });
});

describe("kedua jenis tak pernah tercampur", () => {
  // Aturan ini butuh DUA sisi yang sepakat. Kalau salah satu berubah sendiri,
  // Series akan menampilkan film (atau /discover menampilkan drama) — justru
  // kebalikan dari yang diminta.
  const FILM_CONTOH = [
    { id: "v1" },
    { id: "v2" },
  ] as unknown as Parameters<typeof saringFilm>[0];

  it("Series memulangkan NOL film", () => {
    expect(saringFilm(FILM_CONTOH, { kind: "series" })).toEqual([]);
  });

  it("sisi drama dan sisi film adalah kebalikan persis satu sama lain", () => {
    for (const kind of ["all", "movie", "series"] as const) {
      const adaDrama = dramaIkutDiJelajah(kind);
      const adaFilm = saringFilm(FILM_CONTOH, { kind }).length > 0;
      expect(adaDrama).toBe(!adaFilm);
    }
  });
});

describe("judul mengikuti isi grid, tidak berbohong", () => {
  it("film saja -> 'Jelajah Film'", () => {
    expect(judulJelajah("all")).toBe("Jelajah Film");
    expect(judulJelajah("movie")).toBe("Jelajah Film");
  });

  it("Series -> 'Jelajah Series'", () => {
    expect(judulJelajah("series")).toBe("Jelajah Series");
  });

  it("tidak ada lagi judul yang menjanjikan drama di halaman film", () => {
    expect(judulJelajah("all")).not.toContain("Drama");
    expect(KODE).not.toContain("Jelajah Drama");
  });
});

describe("komponennya benar-benar memakai aturan itu", () => {
  it("drama dirakit lewat dramaIkutDiJelajah, bukan dimasukkan tanpa syarat", () => {
    expect(KODE).toContain("dramaIkutDiJelajah(filter.kind)");
  });

  it("bentuk LAMA (drama selalu ikut) tidak boleh kembali", () => {
    // `...filtered.map(` tanpa syarat = persis kode sebelum 2026-12-26.
    expect(KODE).not.toMatch(/\.\.\.filtered\.map\(/);
  });

  it("judul diambil dari judulJelajah, bukan ditulis ulang di komponen", () => {
    expect(KODE).toContain("judulJelajah(filter.kind)");
  });
});
