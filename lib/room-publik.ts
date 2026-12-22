// ROOM PUBLIK NONTON BARENG — aturan tampilan murni (tanpa React, tanpa env).
// Aman diimpor komponen "use client"; lib/nobar.ts TIDAK (ia membaca rahasia).
import type { KartuRoomPublik } from "@/nobar-server/src/kontrak";

/**
 * Jeda halaman Room Publik memuat ulang dirinya. Jumlah penonton berubah
 * terus; lebih rapat dari ini cuma menambah beban server tanpa beda berarti
 * di mata penonton.
 */
export const JEDA_SEGARKAN_MS = 30_000;

/**
 * Tujuan tombol "Jelajahi judul" di kepala halaman = BERANDA (pemilik akun
 * 2026-12-22: "kenapa tidak ke beranda masuknya"), alamat yang sama dengan logo
 * situs (`LogoSitus`). Dari film mana pun di sana, tombol Nonton Bareng di
 * halaman /tonton membuat Room.
 *
 * Konstanta di sini (bukan di komponen klien) karena dipakai halaman server
 * juga: ekspor dari berkas "use client" sampai di server sebagai referensi
 * klien, bukan teks — tautannya rusak tanpa error.
 */
export const HREF_JELAJAHI = "/beranda";

/**
 * Tujuan tombol "Buat room" di kotak "belum ada room" = pemilih film yang
 * LANGSUNG membuat Room. Dipisah dari HREF_JELAJAHI supaya halaman itu tetap
 * bisa dicapai — tanpanya membuat Room kembali butuh empat langkah
 * (beranda → film → /tonton → tombol), keluhan pemilik 2026-12-05.
 */
export const HREF_BUAT_ROOM = "/nonton-bareng/pilih";

const MENIT_MS = 60_000;
const JAM_MS = 60 * MENIT_MS;

/** "baru saja" · "8 menit yang lalu" · "2 jam yang lalu". */
export function waktuBerlalu(dibuat: number, sekarang: number): string {
  const selisih = Math.max(0, sekarang - dibuat);
  if (selisih < MENIT_MS) return "baru saja";
  if (selisih < JAM_MS) return `${Math.floor(selisih / MENIT_MS)} menit yang lalu`;
  return `${Math.floor(selisih / JAM_MS)} jam yang lalu`;
}

/**
 * Penuh = peserta TERDAFTAR sudah mencapai kapasitas — aturan yang sama yang
 * dipakai server saat menolak gabung (409). Memakai jumlah ONLINE di sini akan
 * menampilkan tombol Gabung yang pasti ditolak.
 */
export function roomPenuh(k: Pick<KartuRoomPublik, "peserta" | "kapasitas">): boolean {
  return k.peserta >= k.kapasitas;
}

/** Saring kartu menurut judul, tanpa peduli huruf besar/kecil & spasi tepi. */
export function saringRoom<T extends Pick<KartuRoomPublik, "judul">>(ruang: T[], kata: string): T[] {
  const q = kata.trim().toLowerCase();
  return q ? ruang.filter((k) => k.judul.toLowerCase().includes(q)) : ruang;
}

/**
 * Jadwal SELALU ditulis dalam WIB, ditentukan di sini — bukan zona waktu mesin.
 * Server produksi berjalan dalam UTC: tanpa zona eksplisit, "20.00" pilihan
 * Host tergambar "13.00" di kartu, dan HTML server berbeda dari browser.
 */
const FORMAT_JADWAL = new Intl.DateTimeFormat("id-ID", {
  timeZone: "Asia/Jakarta",
  weekday: "short",
  day: "numeric",
  month: "short",
  hour: "2-digit",
  minute: "2-digit",
});

/** "Min, 27 Des, 20.00 WIB". */
export function formatJadwal(ms: number): string {
  return `${FORMAT_JADWAL.format(ms)} WIB`;
}

/** "dalam 25 menit" · "dalam 3 jam" · "dalam 2 hari" · "segera" (jamnya sudah lewat). */
export function waktuMenuju(jadwal: number, sekarang: number): string {
  const selisih = jadwal - sekarang;
  if (selisih < MENIT_MS) return "segera";
  if (selisih < JAM_MS) return `dalam ${Math.floor(selisih / MENIT_MS)} menit`;
  if (selisih < 24 * JAM_MS) return `dalam ${Math.floor(selisih / JAM_MS)} jam`;
  return `dalam ${Math.floor(selisih / (24 * JAM_MS))} hari`;
}
