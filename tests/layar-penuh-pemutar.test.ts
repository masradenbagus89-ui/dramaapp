// Penjaga TAMPILAN LAYAR PENUH pemutar film di HP (owner 2026-11-28).
//
// Ukuran film diambil dari tests/kualitas-pemutar.test.ts (diukur dari film
// yang tayang di produksi). Ukuran layar = HP Android umum 20:9 (412x915
// tegak / 915x412 miring) dan tablet 3:2 (1080x720).
//
// Yang dijaga rusak SENYAP: salah syarat di sini tidak memunculkan error,
// hanya membuat gambar kembali jadi pita kecil di tengah, ATAU memotong
// kepala pemain di video 4:3 / video yang tak searah layar.
import { describe, it, expect } from "vitest";
import { isiPenuhLayak, orientasiKunci } from "../lib/layar-penuh-pemutar";

const HP_TEGAK = { lebar: 412, tinggi: 915 };
const HP_MIRING = { lebar: 915, tinggi: 412 };
const FILM_LEBAR = { lebar: 1916, tinggi: 1036 }; // Sentimental Value
const FILM_16_9 = { lebar: 1280, tinggi: 720 };
const VIDEO_VERTIKAL = { lebar: 720, tinggi: 1280 };
const VIDEO_4_3 = { lebar: 640, tinggi: 480 };
const BELUM_DIMUAT = { lebar: 0, tinggi: 0 };

describe("orientasiKunci — arah layar saat masuk layar penuh", () => {
  it("film lebar memaksa layar miring", () => {
    expect(orientasiKunci(FILM_LEBAR)).toBe("landscape");
  });
  it("video vertikal memaksa layar tegak", () => {
    expect(orientasiKunci(VIDEO_VERTIKAL)).toBe("portrait");
  });
  it("ukuran belum diketahui → tidak mengunci apa pun", () => {
    expect(orientasiKunci(BELUM_DIMUAT)).toBeNull();
  });
});

describe("isiPenuhLayak — gambar memenuhi layar atau tetap utuh", () => {
  it("film lebar di HP miring → memenuhi layar (permintaan owner)", () => {
    expect(isiPenuhLayak(FILM_LEBAR, HP_MIRING)).toBe(true);
    expect(isiPenuhLayak(FILM_16_9, HP_MIRING)).toBe(true);
  });

  it("video vertikal di HP tegak → memenuhi layar (permintaan owner)", () => {
    expect(isiPenuhLayak(VIDEO_VERTIKAL, HP_TEGAK)).toBe(true);
  });

  it("film lebar di HP TEGAK tetap utuh — kalau dipenuhkan, 75% gambar hilang", () => {
    expect(isiPenuhLayak(FILM_LEBAR, HP_TEGAK)).toBe(false);
  });

  it("video 4:3 di HP 20:9 tetap utuh — potongannya 40%, kepala pemain bisa hilang", () => {
    expect(isiPenuhLayak(VIDEO_4_3, HP_MIRING)).toBe(false);
  });

  it("video 4:3 di tablet 3:2 boleh memenuhi — potongannya hanya ±11%", () => {
    expect(isiPenuhLayak(VIDEO_4_3, { lebar: 1080, tinggi: 720 })).toBe(true);
  });

  it("ukuran video/layar belum diketahui → tetap utuh, tidak menebak", () => {
    expect(isiPenuhLayak(BELUM_DIMUAT, HP_MIRING)).toBe(false);
    expect(isiPenuhLayak(FILM_LEBAR, BELUM_DIMUAT)).toBe(false);
  });
});
