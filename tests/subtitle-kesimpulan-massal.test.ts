// Penjaga KESIMPULAN isi massal subtitle (owner 2026-12-14).
//
// KENAPA ADA: owner menjalankan isi massal, melihat
//   `30 / 30 film (English) · 0 terisi · 30 tidak ada · 0 gagal · selesai`
// lalu melapor "gagal terus baik indonesia maupun inggris" — padahal barisnya
// sendiri menulis **0 gagal**, dan pemeriksaan langsung ke penyedia hari itu
// membuktikan film-film itu memang belum punya subtitle (200 dengan 0 sumber).
//
// ⭐ Yang dijaga di sini bukan hitungannya — hitungannya sudah benar sejak
// awal. Yang dijaga: layar harus MENYIMPULKAN, bukan menyerahkan penafsiran ke
// pembacanya. Nol yang berdiri sendiri selalu terbaca sebagai kegagalan, dan
// pembaca yang sedang menunggu hasil akan memilih tafsiran paling buruk.
import { describe, it, expect } from "vitest";
import { simpulkanIsiMassal } from "../lib/subtitle-massal";

const OPSI = { tanpaImdb: 0, labelBahasa: "English" };

describe("nol terisi + nol gagal = BUKAN kerusakan", () => {
  // Keadaan persis yang dilaporkan owner.
  const k = simpulkanIsiMassal({ terisi: 0, nihil: 30, gagal: 0 }, OPSI);

  it("judulnya menyatakan tidak ada yang gagal, bukan sekadar 'selesai'", () => {
    expect(k.judul).toMatch(/tidak ada yang gagal/i);
    expect(k.nada).toBe("nihil");
  });

  it("penjelasannya menyebut 'bukan kerusakan' dengan kata-kata itu", () => {
    // Tanpa kalimat setegas ini, admin tetap harus menafsirkan sendiri — dan
    // itulah yang sudah terbukti gagal.
    expect(k.penjelasan).toMatch(/bukan kerusakan/i);
  });

  it("menyebut JUMLAH film dan BAHASANYA, bukan kalimat umum", () => {
    expect(k.penjelasan).toContain("30");
    expect(k.penjelasan).toContain("English");
  });

  it("nadanya BUKAN peringatan — keadaan ini sehat", () => {
    // Warna peringatan pada keadaan yang sehat adalah cara tercepat membuat
    // orang berhenti mempercayai warna di panel ini.
    expect(k.nada).not.toBe("perhatian");
  });

  it("tetap memberi langkah walau tak ada film yang terhalang IMDb", () => {
    // Buntu yang jujur tetap harus menyebut jalan keluarnya (pasang manual),
    // bukan berhenti di "tidak ada apa-apa lagi".
    expect(k.langkah).not.toBe("");
    expect(k.langkah).toMatch(/sendiri|manual|ditunggu/i);
  });
});

describe("film yang terhalang nomor IMDb selalu disebut", () => {
  it("langkahnya menunjuk menu IMDb beserta angkanya", () => {
    const k = simpulkanIsiMassal({ terisi: 0, nihil: 30, gagal: 0 }, { ...OPSI, tanpaImdb: 57 });
    expect(k.langkah).toContain("57");
    expect(k.langkah).toMatch(/IMDb/);
  });

  it("disebut juga saat pekerjaannya BERHASIL — bukan cuma saat nihil", () => {
    // Kalau hanya muncul saat gagal, film yang terhalang tak pernah disebut
    // selama masih ada film lain yang bisa dikerjakan: admin menjalankan isi
    // massal berulang kali tanpa tahu sebagian katalognya tidak pernah ikut.
    const k = simpulkanIsiMassal({ terisi: 12, nihil: 3, gagal: 0 }, { ...OPSI, tanpaImdb: 57 });
    expect(k.nada).toBe("berhasil");
    expect(k.langkah).toContain("57");
  });

  it("tidak mengarang langkah saat memang tidak ada yang terhalang", () => {
    const k = simpulkanIsiMassal({ terisi: 12, nihil: 0, gagal: 0 }, OPSI);
    expect(k.langkah).toBe("");
  });
});

describe("kegagalan NYATA tidak boleh tenggelam", () => {
  it("satu kegagalan di tengah keberhasilan tetap muncul sebagai perhatian", () => {
    // Urutan penilaian: gagal diperiksa DULU. Kalau tidak, kerusakan nyata
    // tersembunyi di balik kabar baik.
    const k = simpulkanIsiMassal({ terisi: 99, nihil: 0, gagal: 1 }, OPSI);
    expect(k.nada).toBe("perhatian");
    expect(k.judul).toContain("1");
  });

  it("membedakan 'gagal' dari 'tidak ada' dengan kata-kata", () => {
    const k = simpulkanIsiMassal({ terisi: 0, nihil: 5, gagal: 3 }, OPSI);
    expect(k.penjelasan).toMatch(/berbeda dari/i);
    // Harus menunjuk ke tempat sebabnya bisa dibaca, bukan menggantung.
    expect(k.penjelasan).toMatch(/Sebab paling sering/i);
  });
});

describe("hasil yang berhasil", () => {
  it("menyebut berapa yang terisi + bahasanya", () => {
    const k = simpulkanIsiMassal({ terisi: 120, nihil: 0, gagal: 0 }, { ...OPSI, labelBahasa: "Indonesia" });
    expect(k.nada).toBe("berhasil");
    expect(k.judul).toContain("120");
    expect(k.judul).toContain("Indonesia");
  });

  it("sisa yang nihil ikut dijelaskan supaya tidak terbaca sebagai kegagalan", () => {
    const k = simpulkanIsiMassal({ terisi: 120, nihil: 8, gagal: 0 }, OPSI);
    expect(k.penjelasan).toContain("8");
    expect(k.penjelasan).toMatch(/bukan kerusakan/i);
  });
});

describe("tombol ditekan saat tak ada yang perlu dikerjakan", () => {
  it("mengatakannya apa adanya, bukan 'selesai' yang membingungkan", () => {
    const k = simpulkanIsiMassal({ terisi: 0, nihil: 0, gagal: 0 }, OPSI);
    expect(k.nada).toBe("berhasil");
    expect(k.judul).toMatch(/tidak ada film yang perlu diisi/i);
  });
});
