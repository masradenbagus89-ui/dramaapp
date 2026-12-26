// Aturan hitung infinite scroll /discover (2026-12-26): film tampil 50 dulu,
// lalu bertambah 50 tiap kali penonton menggulir mendekati ujung daftar.
// Dipisah dari komponen supaya bisa diuji tanpa DOM.

/** Jumlah film per tambahan — sama dengan ukuran halaman lama (50). */
export const LANGKAH_MUAT = 50;

/**
 * Jeda (ms) antara penanda "Memuat film lainnya…" terlihat dan 50 film
 * berikutnya ditempel. Datanya sudah ada di browser, jadi tanpa jeda tambahan
 * muncul seketika dan penanda tak pernah sempat terlihat — penonton mengira
 * semua film tampil sekaligus (umpan balik 2026-12-26).
 */
export const JEDA_MUAT_MS = 600;

/**
 * Jumlah yang tampil sesudah satu tambahan. Tak pernah melewati `total`
 * (tidak ada kartu kosong) dan tak pernah berkurang (film yang sudah tampil
 * tidak hilang).
 */
export function jumlahSesudahMuat(
  tampil: number,
  total: number,
  langkah: number = LANGKAH_MUAT,
): number {
  return Math.max(tampil, Math.min(tampil + langkah, total));
}
