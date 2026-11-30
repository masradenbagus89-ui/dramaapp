// Penjaga POSISI tombol "Nonton Bareng" di halaman film (owner 2026-11-30:
// *"pilih film dan langsung ada tulisan nonton bareng tidak perlu klik/scroll
// lagi"*).
//
// KENAPA mesin yang menjaga, bukan cukup dipindah sekali. Posisi tombol tidak
// punya gejala apa pun kalau salah: halaman tetap 200, build tetap hijau,
// tesnya tetap lolos, tombolnya pun tetap BERFUNGSI — ia cuma tidak terlihat
// tanpa menggulir layar. Persis jenis kemunduran yang baru ketahuan kalau ada
// orang membuka halamannya di layar sungguhan dan mengeluh lagi.
//
// Yang DIUKUR di situs sungguhan sebelum perbaikan ini (bukan perkiraan):
//   • layar 1570x730 → tombol jatuh di ±924px, di luar layar;
//   • HP 393px       → lebih parah, terdorong ke bawah SELURUH daftar
//                      "Film Terkait" yang di layar sempit turun ke bawah
//                      pemutar.
//
// Dibaca sebagai TEKS, bukan dirender: halaman itu komponen server yang
// menarik data Playly + Supabase, dan tak satu pun dari itu berhubungan
// dengan pertanyaan "tombolnya ada di sebelah mana". Pola baca-berkas ini
// sudah dipakai tests/komentar-lengkap.test.ts.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";

const HALAMAN = "app/tonton/[id]/page.tsx";
const halaman = () => readFileSync(HALAMAN, "utf-8");

describe("tombol Nonton Bareng terlihat tanpa menggulir", () => {
  it("digambar TEPAT SEKALI — bukan dua tombol bernama sama", () => {
    // Pemindahan yang lupa menghapus yang lama menghasilkan dua tombol
    // identik di satu halaman; penonton jadi ragu mana yang benar.
    const dipakai = halaman().match(/<TombolNobar\b/g) ?? [];

    expect(dipakai).toHaveLength(1);
  });

  it("berada di dalam blok pemutar, BUKAN di kotak keterangan bawah", () => {
    const isi = halaman();

    const iPemutar = isi.indexOf("<PlaylyPlayer");
    const iTombol = isi.indexOf("<TombolNobar");
    const iKotakBawah = isi.indexOf("Kembali ke beranda");

    expect(iPemutar, "<PlaylyPlayer> hilang dari halaman").toBeGreaterThan(-1);
    expect(iTombol, "<TombolNobar> hilang dari halaman").toBeGreaterThan(-1);
    expect(iKotakBawah, "tautan 'Kembali ke beranda' hilang").toBeGreaterThan(-1);

    // Sesudah pemutar — ia memang menempel di bawah video, bukan di atasnya.
    expect(iTombol).toBeGreaterThan(iPemutar);
    // Dan SEBELUM kotak keterangan di bawah. Inilah inti permintaan owner:
    // begitu tombol ini turun ke bawah "Kembali ke beranda", ia kembali
    // terkubur — di HP bahkan di bawah seluruh daftar Film Terkait.
    expect(
      iTombol,
      "TombolNobar turun lagi ke kotak keterangan bawah — ia akan butuh scroll",
    ).toBeLessThan(iKotakBawah);
  });

  it("tetap digerbangi nobarAktif() — fitur mati = tombol tak digambar", () => {
    // Pagar arah sebaliknya. Tanpa env NOBAR_*, Room tidak bisa dibuat sama
    // sekali; menampilkan tombolnya cuma memberi penonton jalan buntu.
    // Gerbang ini sudah ada sejak 2026-11-23 dan TIDAK boleh ikut hilang saat
    // tombolnya dipindah-pindah.
    const isi = halaman();
    const iGerbang = isi.indexOf("nobarAktif()");
    const iTombol = isi.indexOf("<TombolNobar");

    expect(iGerbang).toBeGreaterThan(-1);
    expect(iGerbang).toBeLessThan(iTombol);
  });

  it("gaya tombolnya untuk latar GELAP, sebab kini duduk di bingkai hitam", () => {
    // Bukan soal selera warna: gaya lama (`text-rose-700`, panel `bg-zinc-50`)
    // dirancang untuk kotak PUTIH. Dibiarkan di atas bingkai hitam, tulisannya
    // nyaris tak terbaca — tombol yang sengaja dipindah agar terlihat justru
    // kembali tak terlihat, dengan cara yang berbeda.
    const tombol = readFileSync("app/components/nobar/TombolNobar.tsx", "utf-8");

    expect(tombol).not.toContain("text-rose-700");
    expect(tombol).not.toContain("bg-zinc-50");
  });
});
