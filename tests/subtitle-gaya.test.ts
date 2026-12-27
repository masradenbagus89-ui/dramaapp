// @vitest-environment jsdom
//
// Penjaga GAYA SUBTITLE (ukuran teks + latar) di pemutar film — owner
// 2026-12-27: *"Submenu Gaya subtitle kamu hidupkan"*.
//
// KENAPA dikunci mesin. Submenu ini sudah TAMPIL sejak lama dengan aksi kosong
// (`onPilih: () => undefined`): penonton memilih "Besar", tidak terjadi apa-apa,
// dan menyimpulkan pemutarnya rusak. Kerusakan semacam itu tidak memunculkan
// error apa pun — halaman tetap 200, build tetap hijau. Dua arah yang dijaga:
//
//   1. Aksinya kembali jadi kosong (fitur mati lagi tanpa ada yang sadar).
//   2. Nilai BAWAAN bergeser, sehingga penonton yang TIDAK PERNAH menyetel
//      apa pun tiba-tiba melihat subtitlenya berubah sendiri.
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import {
  LATAR_BAWAAN,
  OPSI_LATAR,
  OPSI_UKURAN,
  UKURAN_BAWAAN,
  bacaLatarSubtitle,
  bacaUkuranSubtitle,
  kelasLatarSubtitle,
  kelasUkuranSubtitle,
  tulisLatarSubtitle,
  tulisUkuranSubtitle,
} from "../lib/subtitle-gaya";

const PEMUTAR = readFileSync("app/components/player/PlaylyPlayer.tsx", "utf-8")
  .replace(/\/\*[\s\S]*?\*\//g, "")
  .replace(/\/\/.*$/gm, "");

describe("bawaan tidak boleh bergeser", () => {
  it("bawaannya sedang + transparan", () => {
    expect(UKURAN_BAWAAN).toBe("sedang");
    expect(LATAR_BAWAAN).toBe("tipis");
  });

  it("kelas bawaan SAMA PERSIS dengan tampilan sebelum fitur ini hidup", () => {
    // Angka-angka ini disalin dari kelas yang dipakai pemutar sebelum
    // 2026-12-27. Kalau berubah, penonton yang tak pernah menyetel apa pun
    // akan melihat subtitlenya berubah sendiri — perubahan yang tak seorang
    // pun minta.
    expect(kelasUkuranSubtitle(UKURAN_BAWAAN)).toBe("text-sm sm:text-base md:text-lg");
    expect(kelasLatarSubtitle(LATAR_BAWAAN)).toContain("bg-black/55");
  });
});

describe("tiap pilihan benar-benar mengubah tampilan", () => {
  it("tiga ukuran menghasilkan tiga kelas BERBEDA", () => {
    const kelas = OPSI_UKURAN.map((o) => kelasUkuranSubtitle(o.nilai));
    expect(new Set(kelas).size).toBe(3);
  });

  it("tiga latar menghasilkan tiga kelas BERBEDA", () => {
    const kelas = OPSI_LATAR.map((o) => kelasLatarSubtitle(o.nilai));
    expect(new Set(kelas).size).toBe(3);
  });

  it("besar benar-benar lebih besar dari kecil (bukan cuma beda nama)", () => {
    expect(kelasUkuranSubtitle("kecil")).toContain("text-xs");
    expect(kelasUkuranSubtitle("besar")).toContain("text-2xl");
  });

  it("'tanpa latar' MEMBUANG kotak hitamnya tapi memperkuat bayangan", () => {
    const tanpa = kelasLatarSubtitle("tanpa");
    // Tanpa kotak DAN tanpa bayangan kuat, teks putih hilang total di adegan
    // terang (salju, langit siang) — penonton mengira subtitlenya mati.
    expect(tanpa).not.toContain("bg-black");
    expect(tanpa).toContain("text-shadow");
  });

  it("'pekat' lebih gelap daripada 'tipis'", () => {
    expect(kelasLatarSubtitle("pekat")).toContain("bg-black/90");
    expect(kelasLatarSubtitle("tipis")).toContain("bg-black/55");
  });
});

describe("diingat untuk SEMUA film (bukan per film)", () => {
  beforeEach(() => window.localStorage.clear());

  it("belum pernah disetel = bawaan", () => {
    expect(bacaUkuranSubtitle()).toBe(UKURAN_BAWAAN);
    expect(bacaLatarSubtitle()).toBe(LATAR_BAWAAN);
  });

  it("tersimpan lalu terbaca lagi", () => {
    tulisUkuranSubtitle("besar");
    tulisLatarSubtitle("pekat");
    expect(bacaUkuranSubtitle()).toBe("besar");
    expect(bacaLatarSubtitle()).toBe("pekat");
  });

  it("nilai asing di penyimpanan dipulangkan ke bawaan, bukan dipakai mentah", () => {
    window.localStorage.setItem("dramaku:subtitle-ukuran", "raksasa");
    window.localStorage.setItem("dramaku:subtitle-latar", "pelangi");
    expect(bacaUkuranSubtitle()).toBe(UKURAN_BAWAAN);
    expect(bacaLatarSubtitle()).toBe(LATAR_BAWAAN);
  });

  it("kuncinya TIDAK memuat id film — gaya berlaku di semua film", () => {
    tulisUkuranSubtitle("besar");
    const kunci = Object.keys(window.localStorage);
    expect(kunci).toContain("dramaku:subtitle-ukuran");
    for (const k of kunci) expect(k).not.toMatch(/dramaku:subtitle-(ukuran|latar):/);
  });
});

describe("pemutar benar-benar memakainya", () => {
  it("tombolnya HIDUP — bukan lagi aksi kosong", () => {
    expect(PEMUTAR).toContain("onPilih: pilihUkuranSub");
    expect(PEMUTAR).toContain("onPilih: pilihLatarSub");
  });

  it("kelas dipasang ke teks subtitle yang digambar", () => {
    expect(PEMUTAR).toContain("kelasUkuranSubtitle(ukuranSub)");
    expect(PEMUTAR).toContain("kelasLatarSubtitle(latarSub)");
  });

  it("nilai di menu mengikuti pilihan penonton, bukan dipatok", () => {
    expect(PEMUTAR).toContain("nilai: ukuranSub");
    expect(PEMUTAR).toContain("nilai: latarSub");
    // Bentuk LAMA yang dipatok mati tidak boleh kembali.
    expect(PEMUTAR).not.toContain('nilai: "sedang", opsi: UKURAN_SUBTITLE');
    expect(PEMUTAR).not.toContain('nilai: "tipis", opsi: LATAR_SUBTITLE');
  });

  it("kelas latar tidak ditulis-tangan lagi DI ELEMEN SUBTITLE (satu sumber)", () => {
    // Sengaja dipersempit ke blok yang menggambar `{cueTeks}` saja: `bg-black/55`
    // juga dipakai tombol Putar di tengah layar, dan itu tidak ada hubungannya
    // dengan subtitle. Memeriksa seluruh berkas akan menuduh elemen yang tidak
    // bersalah — penjaga yang berbunyi palsu cepat dimatikan orang.
    const i = PEMUTAR.indexOf("{cueTeks}");
    expect(i).toBeGreaterThan(0);
    const blokSubtitle = PEMUTAR.slice(Math.max(0, i - 700), i);
    expect(blokSubtitle).not.toContain("bg-black/");
    expect(blokSubtitle).toContain("kelasLatarSubtitle(latarSub)");
  });
});
