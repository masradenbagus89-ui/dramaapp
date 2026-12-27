// Geser waktu subtitle pemutar film (owner 2026-12-27: *"di layarindo kita
// belum ada Sinkronisasi subtitle film bisa kamu tambahkan"*).
//
// APA MASALAHNYA: berkas subtitle kadang dibuat untuk salinan film yang
// panjangnya sedikit berbeda (ada/tidaknya logo pembuka, potongan sensor),
// sehingga kalimatnya muncul terlalu cepat atau terlambat beberapa detik.
// Videonya benar, subtitlenya benar — yang meleset cuma waktunya.
//
// Dipisah dari komponen supaya bisa diuji tanpa DOM — pola yang sama dengan
// lib/muat-bertahap.ts dan lib/jelajah-isi.ts.

/** Batas geser, dalam detik. Di luar ini hampir pasti berkas subtitle yang salah, bukan sekadar meleset. */
export const GESER_MAKS_DETIK = 5;

/**
 * Pilihan yang disodorkan ke penonton, dalam detik.
 *
 * KENAPA daftar tetap, bukan tombol +/- bebas: menu pemutar ini sudah punya
 * satu pola yang dipakai semua submenu (`DaftarOpsi`), dan memakai ulang pola
 * itu berarti nol komponen baru yang harus dirawat. Langkahnya 0,5 detik di
 * sekitar nol (tempat meleset paling sering terjadi) lalu melebar ke 1 detik
 * supaya daftarnya tidak kepanjangan.
 */
export const PILIHAN_GESER_DETIK: readonly number[] = [
  -5, -4, -3, -2, -1.5, -1, -0.5, 0, 0.5, 1, 1.5, 2, 3, 4, 5,
];

/**
 * Teks pilihan dalam bahasa penonton, BUKAN angka telanjang.
 *
 * "+1,5 dtk" tidak memberi tahu apa pun tentang arahnya bagi orang awam —
 * maju atau mundur? Label ini menyebut akibatnya langsung.
 */
export function labelGeser(detik: number): string {
  if (detik === 0) return "Pas (bawaan)";
  const angka = Math.abs(detik).toLocaleString("id-ID");
  return detik > 0
    ? `Subtitle lebih cepat ${angka} dtk`
    : `Subtitle lebih lambat ${angka} dtk`;
}

/** Jaga nilai tetap di dalam batas + buang nilai tak masuk akal (NaN dari localStorage yang rusak). */
export function batasiGeser(detik: number): number {
  if (!Number.isFinite(detik)) return 0;
  return Math.max(-GESER_MAKS_DETIK, Math.min(GESER_MAKS_DETIK, detik));
}

/**
 * Waktu tayang satu kalimat sesudah digeser.
 *
 * SELALU dihitung dari waktu ASLI, tak pernah dari waktu yang sudah tergeser —
 * kalau tidak, penonton yang menggeser dua kali akan menumpuk kesalahannya dan
 * subtitle justru makin kacau tiap kali disetel.
 *
 * Tak pernah negatif: `currentTime` video tidak bisa di bawah 0, jadi kalimat
 * berwaktu negatif TIDAK AKAN PERNAH tampil — hilang diam-diam, bukan error.
 * Kalimat pembuka film justru yang paling sering kena.
 */
export function waktuCueTergeser(waktuAsli: number, geserDetik: number): number {
  return Math.max(0, waktuAsli - geserDetik);
}

const KUNCI = "dramaku:subtitle-geser";

/** Kunci penyimpanan PER FILM: geseran film A tidak boleh ikut terbawa ke film B. */
const kunciFilm = (videoId: string) => `${KUNCI}:${videoId}`;

/**
 * Geseran tersimpan untuk film ini. Nol kalau belum pernah disetel, browsernya
 * menolak penyimpanan (mode penyamaran), atau isinya rusak.
 */
export function bacaGeserSubtitle(videoId: string): number {
  if (typeof window === "undefined") return 0;
  try {
    const isi = window.localStorage.getItem(kunciFilm(videoId));
    return isi === null ? 0 : batasiGeser(Number(isi));
  } catch {
    return 0;
  }
}

/** Simpan geseran film ini. Nilai 0 DIHAPUS, bukan ditulis — tidak menumpuk sampah di browser penonton. */
export function tulisGeserSubtitle(videoId: string, detik: number): void {
  if (typeof window === "undefined") return;
  try {
    const aman = batasiGeser(detik);
    if (aman === 0) window.localStorage.removeItem(kunciFilm(videoId));
    else window.localStorage.setItem(kunciFilm(videoId), String(aman));
  } catch {
    /* penyimpanan ditolak browser — fiturnya tetap jalan, cuma tidak diingat */
  }
}
