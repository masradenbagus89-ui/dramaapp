// -------------------------------------------------------------------------
// TAMPILAN LAYAR PENUH pemutar film di HP (owner 2026-11-28).
//
// PERMINTAAN OWNER: saat layar penuh, gambar harus MEMENUHI layar HP —
// video vertikal penuh saat HP tegak, film lebar penuh saat HP dimiringkan —
// bukan pita kecil di tengah dengan bingkai hitam besar.
//
// Dua bagian jawabannya:
//   1. orientasiKunci → arah layar yang dipaksakan saat masuk layar penuh,
//      supaya film lebar langsung tampil miring tanpa menunggu penonton
//      memutar HP (dan tetap jalan walau rotasi otomatis HP-nya dimatikan).
//   2. isiPenuhLayak → boleh tidaknya gambar diperbesar sampai penuh
//      (object-cover). Memperbesar = memotong tepi gambar, jadi hanya
//      dilakukan kalau potongannya kecil. Film 1,85:1 di HP 20:9 terpotong
//      ±17% — masih wajar; video 4:3 di HP yang sama akan kehilangan 40%
//      (kepala pemain bisa hilang), jadi tetap ditampilkan utuh.
//
// Semua fungsi MURNI (tanpa DOM) supaya bisa diuji di
// tests/layar-penuh-pemutar.test.ts.
// -------------------------------------------------------------------------

export type Ukuran = { lebar: number; tinggi: number };

/**
 * Bagian gambar maksimal yang boleh terpotong saat diperbesar memenuhi layar.
 * 0,25 = seperempat. Di atas ini gambar dibiarkan utuh dengan bingkai hitam.
 */
export const MAKS_POTONG = 0.25;

/** Ukuran belum diketahui (metadata video belum dimuat) dihitung tidak sah. */
function sah({ lebar, tinggi }: Ukuran): boolean {
  return lebar > 0 && tinggi > 0;
}

/** Arah layar yang cocok untuk video ini, atau null kalau ukurannya belum diketahui. */
export function orientasiKunci(video: Ukuran): "landscape" | "portrait" | null {
  if (!sah(video)) return null;
  return video.lebar >= video.tinggi ? "landscape" : "portrait";
}

/**
 * true = gambar boleh diperbesar memenuhi layar (object-cover).
 * Syaratnya video & layar searah (sama-sama tegak / sama-sama miring) DAN
 * bagian yang terpotong tidak lebih dari MAKS_POTONG.
 */
export function isiPenuhLayak(video: Ukuran, layar: Ukuran): boolean {
  if (!sah(video) || !sah(layar)) return false;
  if (orientasiKunci(video) !== orientasiKunci(layar)) return false;
  const rasioVideo = video.lebar / video.tinggi;
  const rasioLayar = layar.lebar / layar.tinggi;
  // Bagian yang tetap terlihat = rasio yang lebih kecil dibagi yang lebih besar.
  const terlihat = Math.min(rasioVideo, rasioLayar) / Math.max(rasioVideo, rasioLayar);
  return 1 - terlihat <= MAKS_POTONG;
}
