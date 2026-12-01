// Penjaga permanen aturan GERBANG USIA (dipasang 2026-12-01).
//
// Kenapa ada: owner melapor "sebagian film tidak bisa di play di layarindo tapi
// di playly bisa". Ternyata Playly MENAHAN alamat berkas film bertanda dewasa
// sampai peminta menyatakan usianya. Rumus di lib/gerbang-usia.ts adalah CERMIN
// rumus milik Playly (legacy/gerbang-usia.min.js) — kalau cerminnya melenceng,
// film mati lagi tanpa satu pun error di layar.
import { describe, it, expect } from "vitest";
import {
  USIA_SAH,
  bacaUsiaDinyatakan,
  cukupUmur,
  teksGerbang,
  usiaDiperlukanDari,
} from "../lib/gerbang-usia";

describe("usiaDiperlukanDari — cermin rumus Playly", () => {
  it("film tanpa tanda dewasa bebas tonton", () => {
    expect(usiaDiperlukanDari({ dewasa: false, ratingUsia: 18 })).toBe(0);
    expect(usiaDiperlukanDari({})).toBe(0);
  });

  it("film dewasa 18+ dan 21+ dibedakan", () => {
    expect(usiaDiperlukanDari({ dewasa: true, ratingUsia: 18 })).toBe(18);
    expect(usiaDiperlukanDari({ dewasa: true, ratingUsia: 21 })).toBe(21);
  });

  it("dewasa tanpa rating yang jelas jatuh ke 18, bukan ke 0", () => {
    // Kalau jatuh ke 0, film dewasa lolos tanpa gerbang sama sekali.
    expect(usiaDiperlukanDari({ dewasa: true })).toBe(18);
    expect(usiaDiperlukanDari({ dewasa: true, ratingUsia: null })).toBe(18);
    expect(usiaDiperlukanDari({ dewasa: true, ratingUsia: "tidak-jelas" })).toBe(18);
  });

  it("hanya `dewasa === true` yang menghidupkan gerbang, bukan nilai mirip-true", () => {
    // Balasan mitra bisa berubah bentuk; "true"/1 tidak boleh diam-diam
    // dianggap sama — tapi juga tidak boleh dianggap "bebas tonton" tanpa
    // sengaja. Yang dipaku di sini: cerminnya persis milik Playly (=== true).
    expect(usiaDiperlukanDari({ dewasa: "true" })).toBe(0);
    expect(usiaDiperlukanDari({ dewasa: 1 })).toBe(0);
  });

  it("masukan yang bukan objek tidak membuatnya meledak", () => {
    expect(usiaDiperlukanDari(null)).toBe(0);
    expect(usiaDiperlukanDari("bukan objek")).toBe(0);
    expect(usiaDiperlukanDari([{ dewasa: true }])).toBe(0);
  });

  it("memakai `dewasa`, BUKAN `perluUsia`", () => {
    // perluUsia adalah jawaban untuk permintaan INI — ia berubah jadi false
    // begitu header usianya dikirim (diukur 2026-12-01). Kalau rumusnya
    // bersandar ke sana, gerbang hilang sendiri di permintaan kedua.
    expect(usiaDiperlukanDari({ dewasa: true, ratingUsia: 18, perluUsia: false })).toBe(18);
  });
});

describe("bacaUsiaDinyatakan — gagal-mengunci (rak owasp A10)", () => {
  it("menerima persis daftar tertutupnya", () => {
    expect(bacaUsiaDinyatakan("18")).toBe(18);
    expect(bacaUsiaDinyatakan("21")).toBe(21);
    expect(USIA_SAH).toEqual([18, 21]);
  });

  it("menolak angka di luar daftar", () => {
    for (const buruk of ["17", "19", "20", "22", "0", "-18", "999"]) {
      expect(bacaUsiaDinyatakan(buruk), `"${buruk}" harus ditolak`).toBeNull();
    }
  });

  it("menolak bentuk yang Number() diam-diam terima", () => {
    // Inilah jebakannya: Number("18.0") dan Number(" 18 ") sama-sama 18, jadi
    // validasi yang cuma memakai Number membuat daftar tertutup di atas bocor.
    for (const buruk of ["18.0", " 18 ", "18 ", "+18", "0x12", "1e1", "018 "]) {
      expect(bacaUsiaDinyatakan(buruk), `"${buruk}" harus ditolak`).toBeNull();
    }
  });

  it("menolak yang bukan teks sama sekali", () => {
    expect(bacaUsiaDinyatakan(null)).toBeNull();
    expect(bacaUsiaDinyatakan(undefined)).toBeNull();
    expect(bacaUsiaDinyatakan("")).toBeNull();
  });

  it("'018' tetap 18 — nol di depan bukan alasan menolak penonton yang sah", () => {
    // Dipisah dari daftar di atas supaya niatnya terbaca: yang ditolak adalah
    // bentuk yang BUKAN digit polos, bukan angka yang kebetulan berawalan nol.
    expect(bacaUsiaDinyatakan("018")).toBe(18);
  });
});

describe("cukupUmur", () => {
  it("film bebas tonton tidak pernah menahan siapa pun", () => {
    expect(cukupUmur(null, 0)).toBe(true);
    expect(cukupUmur(18, 0)).toBe(true);
  });

  it("belum menyatakan = ditahan", () => {
    expect(cukupUmur(null, 18)).toBe(false);
  });

  it("pernyataan 21 membuka film 18+, pernyataan 18 TIDAK membuka film 21+", () => {
    expect(cukupUmur(21, 18)).toBe(true);
    expect(cukupUmur(18, 18)).toBe(true);
    expect(cukupUmur(18, 21)).toBe(false);
  });
});

describe("teksGerbang", () => {
  it("menyebut angka usianya dan tidak pernah mengaku memverifikasi", () => {
    const t = teksGerbang(21);
    expect(t.isi).toContain("21");
    expect(t.tombol).toContain("21");
    // Gerbang ini PERNYATAAN, bukan pembuktian. Kalimat yang mengaku
    // memverifikasi usia adalah klaim palsu ke penonton DAN ke owner.
    for (const bohong of ["verifikasi", "terverifikasi", "diverifikasi"]) {
      expect(`${t.judul} ${t.isi} ${t.tombol}`.toLowerCase()).not.toContain(bohong);
    }
  });
});
