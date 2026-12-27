// Gaya tampilan subtitle pemutar film: ukuran teks + latar belakangnya.
//
// KENAPA BERKAS INI ADA (owner 2026-12-27: *"Submenu Gaya subtitle kamu
// hidupkan"*). Submenunya SUDAH tampil di pemutar sejak lama, tapi aksinya
// kosong (`onPilih: () => undefined`) — penonton memilih "Besar" lalu tidak
// terjadi apa-apa. Tombol yang diklik tanpa akibat lebih buruk daripada tombol
// yang tidak ada: penonton menyimpulkan pemutarnya rusak, bukan fiturnya belum
// jadi.
//
// BEDA PENYIMPANAN dengan lib/subtitle-geser.ts, dan ini disengaja:
//   - GESER disimpan PER FILM — yang meleset adalah berkas subtitle film itu.
//   - GAYA disimpan SATU untuk semua film — yang menentukan adalah mata
//     penonton dan ukuran layarnya, bukan filmnya. Penonton yang butuh teks
//     besar membutuhkannya di SEMUA film.

export type UkuranSubtitle = "kecil" | "sedang" | "besar";
export type LatarSubtitle = "tanpa" | "tipis" | "pekat";

export const UKURAN_BAWAAN: UkuranSubtitle = "sedang";
export const LATAR_BAWAAN: LatarSubtitle = "tipis";

/** Label dipakai menu DAN tes — satu sumber, jadi menu tak bisa menyimpang dari aturannya. */
export const OPSI_UKURAN: readonly { nilai: UkuranSubtitle; label: string }[] = [
  { nilai: "kecil", label: "Kecil" },
  { nilai: "sedang", label: "Sedang" },
  { nilai: "besar", label: "Besar" },
];

export const OPSI_LATAR: readonly { nilai: LatarSubtitle; label: string }[] = [
  { nilai: "tanpa", label: "Tanpa latar" },
  { nilai: "tipis", label: "Transparan" },
  { nilai: "pekat", label: "Hitam pekat" },
];

/**
 * Kelas ukuran, bertingkat mengikuti lebar layar (hp → tablet → desktop).
 * "sedang" sengaja SAMA PERSIS dengan tampilan sebelum fitur ini hidup, supaya
 * penonton yang tidak pernah menyetel apa pun tidak melihat perubahan.
 */
const KELAS_UKURAN: Record<UkuranSubtitle, string> = {
  kecil: "text-xs sm:text-sm md:text-base",
  sedang: "text-sm sm:text-base md:text-lg",
  besar: "text-base sm:text-lg md:text-2xl",
};

/**
 * Kelas latar. "tanpa" membuang kotak hitamnya, jadi bayangan teks DIPERKUAT —
 * tanpa itu teks putih di atas adegan terang (salju, langit siang) hilang sama
 * sekali, dan penonton mengira subtitlenya mati.
 */
const KELAS_LATAR: Record<LatarSubtitle, string> = {
  tanpa: "drop-shadow-[0_2px_4px_rgba(0,0,0,1)] [text-shadow:0_0_6px_rgba(0,0,0,0.95)]",
  tipis: "bg-black/55 drop-shadow-[0_1px_2px_rgba(0,0,0,0.9)]",
  pekat: "bg-black/90 drop-shadow-[0_1px_2px_rgba(0,0,0,0.9)]",
};

export const kelasUkuranSubtitle = (n: UkuranSubtitle): string => KELAS_UKURAN[n] ?? KELAS_UKURAN[UKURAN_BAWAAN];
export const kelasLatarSubtitle = (n: LatarSubtitle): string => KELAS_LATAR[n] ?? KELAS_LATAR[LATAR_BAWAAN];

const KUNCI_UKURAN = "dramaku:subtitle-ukuran";
const KUNCI_LATAR = "dramaku:subtitle-latar";

const sah = <T extends string>(nilai: unknown, daftar: readonly { nilai: T }[], bawaan: T): T =>
  daftar.some((o) => o.nilai === nilai) ? (nilai as T) : bawaan;

/** Nilai tersimpan, atau bawaan kalau belum pernah disetel / penyimpanan ditolak / isinya rusak. */
export function bacaUkuranSubtitle(): UkuranSubtitle {
  if (typeof window === "undefined") return UKURAN_BAWAAN;
  try {
    return sah(window.localStorage.getItem(KUNCI_UKURAN), OPSI_UKURAN, UKURAN_BAWAAN);
  } catch {
    return UKURAN_BAWAAN;
  }
}

export function bacaLatarSubtitle(): LatarSubtitle {
  if (typeof window === "undefined") return LATAR_BAWAAN;
  try {
    return sah(window.localStorage.getItem(KUNCI_LATAR), OPSI_LATAR, LATAR_BAWAAN);
  } catch {
    return LATAR_BAWAAN;
  }
}

export function tulisUkuranSubtitle(nilai: UkuranSubtitle): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(KUNCI_UKURAN, sah(nilai, OPSI_UKURAN, UKURAN_BAWAAN));
  } catch {
    /* penyimpanan ditolak browser — pilihannya tetap berlaku, cuma tidak diingat */
  }
}

export function tulisLatarSubtitle(nilai: LatarSubtitle): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(KUNCI_LATAR, sah(nilai, OPSI_LATAR, LATAR_BAWAAN));
  } catch {
    /* sama dengan di atas */
  }
}
