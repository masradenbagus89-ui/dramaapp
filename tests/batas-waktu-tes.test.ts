// Penjaga BATAS WAKTU TES — 2026-12-01.
//
// ⚠️ KENAPA PENJAGA INI ADA. Gerbang pra-rilis dua kali berhenti merah pada
// tes yang sama (`jeda-koin-iklan › 6 route koin + 3 route iklan membalas
// 404`), lalu HIJAU saat diulang tanpa satu baris pun diubah. Dua kali itu
// memakan waktu diagnosa, dan bahayanya dua arah: sesi berikutnya bisa memburu
// kerusakan yang tidak ada, ATAU — lebih buruk — mulai terbiasa mengabaikan
// gerbang merah, yang menghapus seluruh gunanya gerbang.
//
// Sebabnya DIUKUR, bukan ditebak: tes-tes terberat berjalan terlalu dekat
// dengan ambang bawaan Vitest 5.000 ms (terberat 4.712 ms — sisa 288 ms), dan
// mesin kerja ini server sewaan yang dipakai bersama puluhan penyewa.
// Dibuktikan dengan uji-balik: ambang diturunkan ke 2.000 ms → suite penuh
// gagal TEPAT di tes yang sama, dengan pesan "Test timed out in 2000ms."
//
// Penjaga ini mengunci dua hal: ambangnya tidak boleh turun lagi, dan flaky
// tidak boleh "diperbaiki" dengan cara yang menyembunyikan kegagalan.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";

const SUMBER = readFileSync("vitest.config.ts", "utf-8");

/**
 * Ambang terendah yang masih sehat. Tes terberat terukur 4.712 ms di bawah
 * beban suite penuh, jadi 15.000 ms memberi ruang lebih dari 3× — cukup
 * menyerap tersendatnya mesin bersama tanpa membuat tes yang benar-benar
 * menggantung jadi lama ketahuan.
 */
const LANTAI_MS = 15_000;

/** Baca angka sebuah opsi dari berkas konfigurasi, mendukung `20_000`. */
function angkaOpsi(nama: string): number | null {
  const cocok = new RegExp(`^\\s*${nama}:\\s*([0-9_]+)`, "m").exec(SUMBER);
  return cocok ? Number(cocok[1].replace(/_/g, "")) : null;
}

describe("batas waktu tes tidak boleh turun ke bawaan lagi", () => {
  for (const opsi of ["testTimeout", "hookTimeout"] as const) {
    it(`${opsi} disetel dan minimal ${LANTAI_MS} ms`, () => {
      const nilai = angkaOpsi(opsi);
      expect(
        nilai,
        `${opsi} tidak disetel di vitest.config.ts — kembali ke bawaan 5.000 ms, ` +
          `dan tes terberat (terukur 4.712 ms) akan kembali tumbang sewaktu-waktu`,
      ).not.toBeNull();
      expect(
        nilai,
        `${opsi} = ${nilai} ms terlalu rendah; tes terberat terukur 4.712 ms di ` +
          `bawah beban suite penuh`,
      ).toBeGreaterThanOrEqual(LANTAI_MS);
    });
  }

  it("TIDAK memakai `retry` — itu menyembunyikan kegagalan nyata", () => {
    // `retry` membuat gerbang HIJAU di atas tes yang sebenarnya gagal. Itu
    // bukan memperbaiki flaky, itu membutakan gerbang — dan gerbang yang buta
    // lebih berbahaya daripada gerbang yang kadang merah.
    expect(
      /^\s*retry:/m.test(SUMBER),
      "vitest.config.ts memakai `retry`: gerbang jadi hijau walau ada tes yang gagal",
    ).toBe(false);
  });

  it("alasan angkanya ikut tertulis, bukan angka telanjang", () => {
    // Angka tanpa alasan pasti diutak-atik sesi berikutnya. Yang dijaga: jejak
    // pengukurannya tetap ada di sebelah angkanya.
    expect(
      SUMBER,
      "alasan di balik batas waktu hilang dari vitest.config.ts — angka telanjang akan diubah tanpa dasar",
    ).toMatch(/4\.?712|DIUKUR/);
  });
});
