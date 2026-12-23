import { parseRating } from "./format";

export const AMBANG_RATING_BARIS_ATAS = 7.8;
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

/* Rating yang sama mengikuti urutan katalog agar kartu tetap konsisten. */
export function siapkanTampilanDepan<
  F extends { id: string; thumbnail?: string | null; rating?: string | null },
  S extends { id: string; thumbnail?: string | null },
  D extends { id: string },
>(sumber: {
  film: F[];
  series: S[];
  drama: D[];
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
  const barisAtas = sumber.film
    .map((item) => ({ item, rating: parseRating(item.rating ?? undefined) }))
    .filter(({ rating }) => rating >= AMBANG_RATING_BARIS_ATAS && rating <= MAKS_RATING_BARIS_ATAS)
    .sort((a, b) => b.rating - a.rating)
    .map(({ item }) => ({ jenis: "film" as const, item }));

  const filmBergambar = sumber.film.filter((film) => adaTeks(film.thumbnail));
  return {
    barisAtas,
    filmDiDepan: filmDiLuarBarisAtas(filmBergambar, barisAtas, sumber.jumlahFilm),
    filmSeksi: filmLuarBarisAtasLengkap(filmBergambar, barisAtas),
    seriesSisa: sumber.series.filter((v) => adaTeks(v.thumbnail)),
    dramaSisa: sumber.drama,
  };
}
