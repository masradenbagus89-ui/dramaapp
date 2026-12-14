// Penjaga JUDUL ketikan admin di jalur penonton (lib/judul-video.ts).
//
// Owner 2026-12-14: "terkadang saya hanya perlu mengedit judul film yang
// diupload dari mitra playly".
//
// Yang dijaga semuanya kerusakan SENYAP:
//   • judul manual tidak terpasang sama sekali — owner mengetik, tersimpan,
//     tapi penonton tetap melihat judul lama dan tak ada error apa pun;
//   • judul manual terpasang ke objek yang SALAH (tertukar antar video);
//   • field lain ikut hilang saat judul diganti, karena objeknya disalin
//     setengah.
import { describe, it, expect } from "vitest";
import { judulEfektif, terapkanJudulManual } from "../lib/judul-video";

type Kartu = {
  id: string;
  title: string;
  year: string | null;
  durationLabel: string;
};

const kartu = (id: string, title: string): Kartu => ({
  id,
  title,
  year: "2025",
  durationLabel: "1:47:00",
});

describe("judulEfektif — aturan tunggal 'judul mana yang berlaku'", () => {
  it("ketikan admin menang atas judul kiriman Playly", () => {
    expect(
      judulEfektif("v1", "Stolen Girl (2025)", { v1: { judul: "The Stolen Girl" } }),
    ).toBe("The Stolen Girl");
  });

  it("tanpa ketikan admin, judul Playly yang dipakai", () => {
    expect(judulEfektif("v1", "Mercy", {})).toBe("Mercy");
    expect(judulEfektif("v1", "Mercy")).toBe("Mercy");
    expect(judulEfektif("v1", "Mercy", { v2: { judul: "Lain" } })).toBe("Mercy");
  });

  it("entri meta tanpa field judul tidak mengosongkan judulnya", () => {
    // 🪤 Satu dokumen dipakai bertiga (judul, tahun, durasi). Video yang cuma
    // punya tahun manual TIDAK boleh kehilangan judulnya — kalau `judul`
    // dipulangkan apa adanya, kartunya tergambar tanpa nama sama sekali.
    const metaTahunSaja = { v1: { tahun: "2026" } } as Record<
      string,
      { judul?: string }
    >;
    expect(judulEfektif("v1", "Mercy", metaTahunSaja)).toBe("Mercy");
    expect(judulEfektif("v1", "Mercy", { v1: { judul: "" } })).toBe("Mercy");
  });
});

describe("terapkanJudulManual", () => {
  it("mengganti judul video yang sudah dibetulkan admin", () => {
    const hasil = terapkanJudulManual([kartu("v1", "Stolen Girl (2025)")], {
      v1: { judul: "The Stolen Girl" },
    });
    expect(hasil[0].title).toBe("The Stolen Girl");
  });

  it("video tanpa judul manual TIDAK tersentuh", () => {
    // Objek yang sama persis, bukan salinan: inilah yang membuat pemasangannya
    // murah walau dijalankan atas seluruh katalog tiap halaman dibangun.
    const asli = kartu("v1", "Mercy");
    const hasil = terapkanJudulManual([asli], { v2: { judul: "Lain" } });
    expect(hasil[0]).toBe(asli);
  });

  it("peta kosong = seluruh daftar lewat apa adanya", () => {
    // Gagal-aman: `getPlaylyMetaManualCached` yang gagal dibaca memulangkan
    // peta kosong (lib/playly-gabungan.ts), dan halaman HARUS tetap tampil
    // dengan judul kiriman Playly — bukan kosong, bukan error.
    const daftar = [kartu("v1", "Mercy"), kartu("v2", "Qodrat")];
    expect(terapkanJudulManual(daftar)).toEqual(daftar);
    expect(terapkanJudulManual(daftar, {})).toEqual(daftar);
  });

  it("field lain ikut utuh — judul diganti, sisanya tidak", () => {
    // 🪤 Kalau objeknya dirakit ulang alih-alih disalin, tahun & durasi yang
    // sudah benar hilang diam-diam dan posternya jadi separuh hampa.
    const hasil = terapkanJudulManual([kartu("v1", "Mercy")], {
      v1: { judul: "Mercy (2026)" },
    });
    expect(hasil[0]).toEqual({
      id: "v1",
      title: "Mercy (2026)",
      year: "2025",
      durationLabel: "1:47:00",
    });
  });

  it("hanya video pemilik entrinya yang berubah", () => {
    const hasil = terapkanJudulManual(
      [kartu("v1", "Mercy"), kartu("v2", "Qodrat"), kartu("v3", "65")],
      { v2: { judul: "Qodrat: Sang Penakluk" } },
    );
    expect(hasil.map((v) => v.title)).toEqual([
      "Mercy",
      "Qodrat: Sang Penakluk",
      "65",
    ]);
  });

  it("entri meta yang hanya berisi tahun tidak mengubah judul", () => {
    // Satu dokumen dipakai bertiga (judul, tahun, durasi). Video yang cuma
    // punya tahun manual TIDAK boleh kehilangan judulnya.
    const hasil = terapkanJudulManual([kartu("v1", "Mercy")], {
      v1: { tahun: "2026" } as { judul?: string },
    });
    expect(hasil[0].title).toBe("Mercy");
  });

  it("judul manual yang sama persis dengan judul Playly tidak membuat objek baru", () => {
    const asli = kartu("v1", "Mercy");
    const hasil = terapkanJudulManual([asli], { v1: { judul: "Mercy" } });
    expect(hasil[0]).toBe(asli);
  });
});
