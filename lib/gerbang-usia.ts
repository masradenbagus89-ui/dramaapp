// -------------------------------------------------------------------------
// GERBANG USIA film Playly — aturan murninya (tanpa jaringan, tanpa DOM).
//
// KENAPA ADA (2026-12-01): owner melapor sebagian film "tidak bisa diplay di
// layarindo tapi di Playly bisa", contohnya Mission Impossible. Sebabnya BUKAN
// berkasnya hilang (dugaan lama di antrean-deploy.md:64, keliru): Playly
// sengaja MENAHAN alamat berkas video yang ditandai dewasa sampai si peminta
// menyatakan usianya lewat header `X-Playly-Usia`.
//
// Diukur hari itu, bukan ditebak:
//   tanpa header  -> videoUrl: null, variants: [], perluUsia: true
//   X-Playly-Usia: 18 -> videoUrl terisi; diuji unduh 206 video/mp4 1 MB masuk
// Sampel 95 film: 5 mati, KELIMANYA perluUsia:true; nol pengecualian dua arah.
//
// ⚠️ BATAS YANG HARUS TETAP JUJUR: ini PERNYATAAN usia, bukan PEMBUKTIAN.
// Penonton tinggal mengklik, dan siapa pun bisa memanggil endpoint kita dengan
// `?usia=18` langsung. Sama kuatnya dengan gerbang Playly sendiri (header yang
// juga diisi browser) — kita mengikuti pengaman mitra, bukan melemahkannya.
// Jangan pernah menulis di UI/komentar bahwa usia "diverifikasi".
//
// Berkas ini bebas DOM & bebas modul server supaya SATU aturan yang sama
// dipakai route API (server) dan pemutar (browser) — kalau dua sisi memakai
// rumus sendiri-sendiri, bedanya baru terasa saat penonton mengklik.
// -------------------------------------------------------------------------

/**
 * Usia yang dikenal Playly. Daftar TERTUTUP, dan itu disengaja.
 *
 * Nilainya disalin dari skrip Playly sendiri (`legacy/gerbang-usia.min.js`),
 * bukan dikarang: di sana `ratingUsia` hanya pernah bercabang ke 21 atau 18.
 * Menerima angka bebas berarti meneruskan nilai yang belum tentu mereka
 * kenali, dan kegagalannya baru terasa penonton saat mengklik.
 */
export const USIA_SAH = [18, 21] as const;

/** Nilai yang dipakai kalau video ditandai dewasa tapi ratingnya tidak jelas. */
const USIA_BAWAAN_DEWASA = 18;

/** Kunci penyimpan konfirmasi di browser. Sengaja bernama situs kita sendiri. */
export const KUNCI_KONFIRMASI_USIA = "layarindo-konfirmasi-usia";

/**
 * Usia minimum yang Playly syaratkan untuk satu video. 0 = bebas, tanpa gerbang.
 *
 * Rumusnya CERMIN dari milik Playly supaya kedua sisi tak pernah berbeda
 * pendapat soal film mana yang digerbang:
 *   usiaDari(meta) = meta.dewasa === true
 *       ? (Number(meta.ratingUsia) === 21 ? 21 : 18)
 *       : 0
 *
 * Sengaja bersandar pada `dewasa`, BUKAN pada `perluUsia`: `perluUsia` adalah
 * jawaban Playly untuk permintaan INI (ia berubah jadi false begitu header
 * usianya dikirim), sedangkan `dewasa` adalah sifat tetap videonya. Memakai
 * `perluUsia` membuat gerbang hilang sendiri pada permintaan kedua.
 */
export function usiaDiperlukanDari(meta: unknown): number {
  if (meta === null || typeof meta !== "object" || Array.isArray(meta)) return 0;
  const rec = meta as Record<string, unknown>;
  if (rec.dewasa !== true) return 0;
  return Number(rec.ratingUsia) === 21 ? 21 : USIA_BAWAAN_DEWASA;
}

/**
 * Usia yang DINYATAKAN pemanggil, sesudah divalidasi di boundary.
 *
 * `null` = tidak ada pernyataan yang sah. GAGAL-MENGUNCI (rak owasp A10):
 * angka aneh, teks, "18.5", "018", atau nilai di luar daftar tertutup
 * diperlakukan sama dengan "tidak menyatakan apa-apa" — tidak pernah
 * dibulatkan ke atas menjadi izin.
 */
export function bacaUsiaDinyatakan(raw: string | null | undefined): number | null {
  if (typeof raw !== "string") return null;
  // Hanya digit polos, dan SENGAJA tanpa trim() lebih dulu: Number(" 18 "),
  // Number("18.0"), Number("+18"), Number("1e1") semuanya memulangkan 18 atau
  // 10 tanpa mengeluh, sehingga validasi yang bersandar pada Number membuat
  // daftar tertutup di bawah tidak lagi tertutup. Satu-satunya penghasil
  // parameter ini adalah pemutar kita sendiri, yang selalu mengirim angka
  // bersih — jadi tak ada penonton sah yang dirugikan ketatnya aturan ini.
  if (!/^\d{1,3}$/.test(raw)) return null;
  const angka = Number(raw);
  return (USIA_SAH as readonly number[]).includes(angka) ? angka : null;
}

/** Apakah pernyataan usia sudah memenuhi syarat video ini? */
export function cukupUmur(dinyatakan: number | null, diperlukan: number): boolean {
  if (diperlukan <= 0) return true;
  if (dinyatakan === null) return false;
  return dinyatakan >= diperlukan;
}

/** Kalimat yang dibaca penonton di layar gerbang. */
export function teksGerbang(usia: number): {
  judul: string;
  isi: string;
  tombol: string;
} {
  return {
    judul: "Khusus penonton dewasa",
    isi: `Film ini ditandai untuk usia ${usia} tahun ke atas. Dengan memutarnya, kamu menyatakan sudah berusia ${usia} tahun atau lebih.`,
    tombol: `Saya ${usia}+, putar film`,
  };
}
