/**
 * Gambar KARTU KATALOG tegak: poster IMDb pilihan admin → poster Playly → null.
 *
 * Satu-satunya tempat aturan ini ditulis — jalur katalog (lib/playly-publik.ts)
 * dan jalur webhook (lib/playly-gabungan.ts) WAJIB sepakat, kalau tidak video
 * yang sama berganti gambar tergantung pintu mana yang membawanya hari itu.
 *
 * Thumb Playly SENGAJA tidak ada di rantai ini: Playly melarang thumb dipakai
 * atau dipotong jadi poster (pemberitahuan 2026-12-16). null → kartu menulis
 * "No poster". IMDb tetap didahulukan (keputusan owner 2026-10-08, ditegaskan
 * ulang 2026-12-16) karena itu pilihan admin per video dan bisa dilepas.
 *
 * `||`, bukan `??`: poster IMDb yang host-nya tak lolos pagar tersimpan sebagai
 * string KOSONG dan harus ikut jatuh ke pilihan berikutnya.
 */
export function pilihPosterKartu(
  posterImdb: string | null | undefined,
  posterPlayly: string | null | undefined,
): string | null {
  return posterImdb || posterPlayly || null;
}
