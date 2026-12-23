// Baris poster paling atas halaman depan (carousel).
//
// Owner 2026-11-17: baris ini CUMA film. Drama dan series tinggal di seksi di
// bawah. Daftar film yang masuk ke sini SUDAH terurut tahun di
// lib/playly-gabungan.ts — urutan itu masih dipakai sebagai pemecah seri
// (lihat `siapkanTampilanDepan`), tapi urutan tampilnya sendiri ditentukan
// RATING sejak owner 2026-12-23.

import { parseRating } from "./format";

/**
 * Ambang rating IMDb untuk masuk BARIS POSTER PALING ATAS.
 *
 * Riwayat angkanya, supaya tak diputar balik tanpa sadar:
 * - Owner 2026-11-28 memilih 6.0, DIUKUR di beranda produksi: dari 60 kartu
 *   film yang ratingnya terbaca, mediannya 6.4 dan 41 lolos ambang 6.0 —
 *   menyaring tanpa membuat barisnya bolong. Sebelum ambang ini ada, baris
 *   atas memuat rating 3.7 · 4.5 · 4.7 · 4.8 · 4.9, dan itulah yang dikeluhkan.
 * - Owner 2026-12-23 menaikkannya ke 7.8 (usul rekan di commit 1898091, dipilih
 *   owner sesudah diberi tahu angka pengukuran 6.0 di atas). Alasannya masuk
 *   akal sesudah barisnya diurut rating: yang tampil duluan sudah pasti yang
 *   terbaik, jadi ambang tinggi dipakai untuk memangkas ekornya juga.
 *
 * ⚠️ Film TANPA rating ikut tersaring keluar (`parseRating` memulangkan 0).
 * Itu disengaja: tanpa rating kita tidak punya dasar apa pun untuk menyebutnya
 * layak tampil paling atas. Mereka tidak hilang dari situs — tetap muncul di
 * seksi "Film Terbaru" di bawahnya.
 */
export const AMBANG_RATING_BARIS_ATAS = 7.8;

/**
 * Batas ATAS rating yang masih dianggap waras (owner 2026-12-23, ikut usul
 * rekan). Rating IMDb maksimum 10, jadi angka di atasnya = data rusak dari
 * penyedia, bukan film luar biasa. Penting justru SETELAH barisnya diurut
 * rating: satu baris rusak ber-rating 99 akan menduduki kartu pertama halaman
 * depan selamanya, dan itu tidak memunculkan error apa pun.
 */
const MAKS_RATING_BARIS_ATAS = 10;

export type ButirBarisAtas<F, S, D> =
  | { jenis: "film"; item: F }
  | { jenis: "series"; item: S }
  | { jenis: "drama"; item: D };

/**
 * Film untuk seksi "Film Terbaru" di bawah baris hitam.
 *
 * Melewati film yang SUDAH duduk di baris atas. Tanpa saringan ini seksi
 * putih menampilkan judul yang sama dengan deretan hitam (keluhan owner
 * 2026-11-17). Urutan daftar film tidak diubah — pemanggil yang sudah
 * mengurut tahun tidak boleh diurut ulang di sini.
 */
export function filmDiLuarBarisAtas<F extends { id: string }>(
  film: F[],
  barisAtas: ButirBarisAtas<F, { id: string }, { id: string }>[],
  jumlah: number,
): F[] {
  const batas = Number.isFinite(jumlah) ? Math.max(0, Math.floor(jumlah)) : 0;
  if (batas === 0) return [];
  return filmLuarBarisAtasLengkap(film, barisAtas).slice(0, batas);
}

/**
 * Sama dengan di atas, TANPA dipotong — kolam bersama untuk seluruh seksi film
 * beranda (lib/film-seksi.ts).
 *
 * Perlu versi tak-terpotong sejak owner 2026-11-24 meminta seksi tab-bawaan dan
 * "Rekomendasi" diisi film juga: tiga seksi butuh potongan yang BERBEDA dari
 * satu daftar, jadi yang membagi potongannya harus melihat daftar utuhnya.
 * Memakai `filmDiLuarBarisAtas` dengan jumlah besar bukan pengganti — ia
 * mengembalikan [] untuk `Infinity` (`Number.isFinite`), kesalahan yang tak
 * memunculkan error, cuma seksi yang hilang.
 *
 * Saringan "sudah di baris atas" tetap SATU-SATUNYA di sini supaya seksi baru
 * tak bisa lupa memakainya.
 */
export function filmLuarBarisAtasLengkap<F extends { id: string }>(
  film: F[],
  barisAtas: ButirBarisAtas<F, { id: string }, { id: string }>[],
): F[] {
  const sudahDiAtas = new Set(
    barisAtas.filter((b) => b.jenis === "film").map((b) => b.item.id),
  );
  return film.filter((v) => !sudahDiAtas.has(v.id));
}

const adaTeks = (nilai: string | null | undefined) => Boolean(nilai?.trim());

/**
 * Susunan halaman depan: baris hitam film saja, lalu sisa untuk seksi bawah.
 *
 * Baris hitam hanya film yang punya POSTER katalog (bukan thumb, aturan Playly
 * 2026-12-16 — lihat THUMB_KEYS/POSTER_KEYS di lib/playly.ts). Film tanpa
 * sampul jadi kotak hitam dan tidak dimasukkan. Judul yang sudah di atas tidak
 * diulang di Film Terbaru. Drama tidak dipotong: semuanya tetap untuk seksi
 * Series.
 *
 * Isi baris atas diurut RATING tertinggi lebih dulu (owner 2026-12-23).
 */
export function siapkanTampilanDepan<
  F extends { id: string; poster?: string | null; rating?: string | null },
  S extends { id: string; poster?: string | null },
  D extends { id: string },
>(sumber: {
  film: F[];
  series: S[];
  drama: D[];
  jumlahBaris: number;
  jumlahFilm: number;
}): {
  barisAtas: { jenis: "film"; item: F }[];
  filmDiDepan: F[];
  /**
   * Kolam film untuk SEMUA seksi film beranda: bersampul, bukan judul baris
   * atas, urutan tahun terbaru di depan, TIDAK dipotong. Pembagi potongannya
   * di lib/film-seksi.ts.
   */
  filmSeksi: F[];
  seriesSisa: S[];
  dramaSisa: D[];
} {
  const jumlahBaris = Number.isFinite(sumber.jumlahBaris)
    ? Math.max(0, Math.floor(sumber.jumlahBaris))
    : 0;
  const filmBergambar = sumber.film.filter((v) => adaTeks(v.poster));

  // Rating dibaca SEKALI per film, bukan di dalam pembanding `sort`: pembanding
  // dipanggil O(n log n) kali, sedangkan katalognya sudah berplafon 20.000
  // judul (commit 97fe551).
  const berRating = filmBergambar.map((item) => ({
    item,
    rating: parseRating(item.rating ?? undefined),
  }));

  // Hanya film ber-rating layak yang boleh berdiri paling atas (owner
  // 2026-11-28, angkanya dinaikkan 2026-12-23) — lihat AMBANG_RATING_BARIS_ATAS
  // dan MAKS_RATING_BARIS_ATAS.
  const layakAtas = berRating.filter(
    ({ rating }) =>
      rating >= AMBANG_RATING_BARIS_ATAS && rating <= MAKS_RATING_BARIS_ATAS,
  );

  // JARING PENGAMAN: kalau ambangnya menyapu habis (penyedia sedang sepi, atau
  // kolom rating belum terisi sama sekali), baris atas jatuh ke perilaku lama
  // alih-alih menghilang. Baris paling atas yang kosong membuat halaman depan
  // terbaca RUSAK, dan itu jauh lebih buruk daripada satu-dua judul ber-rating
  // rendah. Sengaja dipicu hanya saat hasilnya NOL, bukan saat kurang dari
  // `jumlahBaris`: barisnya memang boleh lebih pendek, owner sudah diberi tahu.
  // Makin penting sejak ambangnya 7.8 — makin tinggi ambang, makin mudah tersapu.
  const sumberBarisAtas = layakAtas.length > 0 ? layakAtas : berRating;

  // Diurut DULU, baru dipotong — urutan dua langkah ini tidak boleh dibalik.
  // Memotong lebih dulu berarti yang tampil adalah `jumlahBaris` film teratas
  // menurut TAHUN, lalu diurut rating di antara mereka sendiri: hasilnya
  // TERLIHAT benar (rating menurun rapi) padahal film ber-rating tertinggi di
  // katalog tidak pernah ikut. Nol error, cuma barisnya salah isi.
  //
  // Disalin dulu (`[...]`) karena `sort` mengubah array di tempat; tanpa salinan
  // ia ikut mengacak `berRating` yang dipakai pemanggil lain di berkas ini.
  // `sort` JavaScript stabil sejak ES2019, jadi rating yang SAMA tetap memakai
  // urutan katalog (tahun terbaru lebih dulu).
  const barisAtas = [...sumberBarisAtas]
    .sort((a, b) => b.rating - a.rating)
    .slice(0, jumlahBaris)
    .map(({ item }) => ({ jenis: "film" as const, item }));

  return {
    barisAtas,
    filmDiDepan: filmDiLuarBarisAtas(filmBergambar, barisAtas, sumber.jumlahFilm),
    filmSeksi: filmLuarBarisAtasLengkap(filmBergambar, barisAtas),
    seriesSisa: sumber.series.filter((v) => adaTeks(v.poster)),
    dramaSisa: sumber.drama,
  };
}
