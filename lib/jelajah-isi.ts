import type { KindKey } from "./discover";

/**
 * Aturan "apa yang boleh tampil di /discover" (owner 2026-12-26: *"di menu
 * Discover yang kamu tampilkan cukup film saja ga usah kamu tampilkan film
 * drama episode"*).
 *
 * Dipisah dari komponen supaya bisa diuji tanpa DOM — pola yang sama dengan
 * lib/muat-bertahap.ts.
 */

/**
 * Apakah drama berepisode ikut digambar di /discover?
 *
 * HANYA saat penonton memilih Series. Pengecualian itu WAJIB, bukan selera:
 * seluruh menu atas situs bermuara ke /discover (`TUJUAN`, lib/nav-katalog.ts),
 * jadi menolak drama tanpa syarat membuat menu "Series" menggambar halaman
 * KOSONG — rusak tanpa satu pun error, dan katalog drama jadi tak bisa
 * ditemukan lewat menu mana pun.
 *
 * Pasangan di sisi film sudah ada: `saringFilm` memulangkan daftar kosong saat
 * `kind === "series"` (lib/film-jelajah.ts). Keduanya bersama menjamin kedua
 * jenis TAK PERNAH tercampur — Series = drama saja, selain itu = film saja.
 */
export function dramaIkutDiJelajah(kind: KindKey): boolean {
  return kind === "series";
}

/**
 * Judul halaman /discover, mengikuti isi grid yang sebenarnya.
 *
 * KENAPA ikut berubah: judul tetap "Jelajah Drama & Film" akan BERBOHONG —
 * penonton membaca kata "Drama" lalu menggulir ratusan film tanpa menemukan
 * satu pun drama. Judul yang tidak cocok dengan isinya terbaca sebagai
 * katalog yang rusak, bukan sebagai pilihan.
 */
export function judulJelajah(kind: KindKey): string {
  return dramaIkutDiJelajah(kind) ? "Jelajah Series" : "Jelajah Film";
}
