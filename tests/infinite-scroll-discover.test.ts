// Penjaga INFINITE SCROLL di /discover (2026-12-26), menggantikan pagination
// 2026-11-28. Permintaannya: muat otomatis 50 berikutnya saat mendekati ujung,
// tempel di bawah, jangan lompat ke atas, jangan hilangkan film lama, terus
// sampai habis.
//
// Kerusakannya SENYAP (halaman tetap 200, build hijau), jadi dikunci di sini.
// Bagian komponen dibaca dari SUMBER: DramaBrowser memakai `useSearchParams()`
// yang butuh router Next — tidak ada di vitest.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import {
  JEDA_MUAT_MS,
  LANGKAH_MUAT,
  jumlahSesudahMuat,
} from "../lib/muat-bertahap";

const KODE = readFileSync("app/components/DramaBrowser.tsx", "utf-8")
  .replace(/\/\*[\s\S]*?\*\//g, "")
  .replace(/\/\/.*$/gm, "");

describe("aturan hitung muat bertahap", () => {
  it("bertambah 50 tiap kali", () => {
    expect(LANGKAH_MUAT).toBe(50);
    expect(jumlahSesudahMuat(50, 237)).toBe(100);
    expect(jumlahSesudahMuat(100, 237)).toBe(150);
  });

  it("berhenti tepat di jumlah film, tidak melewatinya", () => {
    expect(jumlahSesudahMuat(200, 237)).toBe(237);
    expect(jumlahSesudahMuat(237, 237)).toBe(237);
  });

  it("tidak pernah berkurang — film yang sudah tampil tidak hilang", () => {
    // Daftar menyusut (mis. data diperbarui) tidak boleh memotong yang tampil.
    expect(jumlahSesudahMuat(100, 40)).toBe(100);
  });

  it("dimulai dari 50, ditambah terus akhirnya menampilkan SEMUA film", () => {
    let n = LANGKAH_MUAT;
    for (let i = 0; i < 10; i++) n = jumlahSesudahMuat(n, 237);
    expect(n).toBe(237);
  });

  it("ada jeda supaya penanda 'Memuat film lainnya…' sempat terlihat", () => {
    // Tanpa jeda, tambahan muncul seketika dan penandanya tak pernah tampak.
    expect(JEDA_MUAT_MS).toBeGreaterThan(0);
  });
});

describe("/discover memakai infinite scroll, bukan pagination", () => {
  it("grid menggambar AWAL daftar yang terus memanjang", () => {
    // slice(0, n): film lama tetap di tempat, yang baru menempel di bawah.
    expect(KODE).toMatch(/hasil\.slice\(0, jumlahTampil\)/);
    expect(KODE).toMatch(/\{hasilTampil\.map\(/);
    expect(KODE, "grid menggambar seluruh hasil sekaligus").not.toMatch(
      /\{hasil\.map\(/,
    );
  });

  it("pemicunya IntersectionObserver pada penanda di bawah grid", () => {
    expect(KODE).toContain("new IntersectionObserver(");
    expect(KODE).toContain("ref={penandaRef}");
    expect(KODE).toContain("jumlahSesudahMuat(");
    // Tanpa jarak picu: dipicu saat penanda benar-benar terlihat.
    expect(KODE).not.toContain("rootMargin");
    expect(KODE).toContain("JEDA_MUAT_MS");
  });

  it("tidak ada lagi lompatan ke atas maupun kontrol halaman", () => {
    expect(KODE, "posisi gulir dikembalikan ke atas").not.toContain(
      "window.scrollTo",
    );
    expect(KODE).not.toContain("<PaginasiDaftar");
  });

  it("penanda hilang saat film habis — pemuatan berhenti", () => {
    expect(KODE).toMatch(/masihAda && \(/);
  });

  it("ganti penyaring mulai lagi dari 50 pertama", () => {
    expect(KODE).toMatch(/setJumlahTampil\(LANGKAH_MUAT\)/);
  });
});
