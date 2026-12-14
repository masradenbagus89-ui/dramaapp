// -------------------------------------------------------------------------
// JUDUL MANA yang berlaku untuk sebuah video Playly.
//
// MASALAHNYA (owner 2026-12-14: "terkadang saya hanya perlu mengedit judul
// film yang diupload dari mitra playly"): judul video datang utuh dari Playly
// (lib/playly.ts:819) dan dipakai apa adanya ke penonton lewat KEDUA jalur —
// katalog mitra (lib/playly-publik.ts) maupun webhook (lib/playly-gabungan.ts
// `webhookKeKartu`). Judul berantakan dari mitra — nama berkas rilis, embel
// promosi, salah tulis — tayang apa adanya, dan tak ada satu pun tempat untuk
// membetulkannya.
//
// SATU ATURAN, BEBERAPA PEMAKAI. Jawaban "judul mana yang berlaku" dipakai di
// tiga tempat yang berjauhan: daftar penonton, pencarian IMDb satuan, dan
// pencocokan IMDb massal. Ditulis sekali di sini, bukan tiga kali di tempat
// pemakaiannya — tiga salinan aturan yang sama PASTI menyimpang, dan yang
// menyimpang tidak melempar error, ia cuma memakai judul yang salah.
//
// ⚠️ LAPISAN TAMPILAN & PENCARIAN, BUKAN PENGGANTI DATA. Judul asli mitra
// TETAP utuh dan TETAP dipakai di dua tempat:
//   • daftar panel admin (`videoPanel`, app/admin/videos/playly/
//     IsiPanelPlayly.tsx) yang dibaca langsung dari Playly — termasuk kotak
//     carinya;
//   • pencocokan berkas unduhan (lib/playly-unduhan-cocok.ts:71 membangun
//     indeksnya dari `v.title`).
// Kalau judul manual ikut menimpa di sana, berkas `Mercy.2026.1080p.mp4`
// berhenti cocok dengan videonya — nol error, cuma hasil pencocokan yang
// mendadak kosong. Pemisahan inilah syarat yang membuat fitur ini aman.
//
// Fungsi MURNI (tanpa jaringan/DOM) supaya aturannya bisa diuji di
// tests/judul-video.test.ts.
// -------------------------------------------------------------------------

/** Bentuk minimum peta isian manual yang dibutuhkan di sini — sengaja bukan
 *  `PlaylyMetaManualMap` utuh, supaya komponen "use client" tak perlu
 *  mengimpor lib/store.ts (server-only) cuma demi satu tipe. */
export type PetaJudulManual = Readonly<
  Record<string, { judul?: string } | undefined>
>;

/**
 * Judul yang BERLAKU untuk satu video: ketikan admin kalau ada, kalau tidak
 * judul kiriman Playly.
 *
 * `judulAsli` dioper, bukan dicari sendiri dari peta video: pemanggilnya sudah
 * memegang videonya, dan fungsi yang ikut membawa daftar video akan memaksa
 * tiap pemanggil merakit daftar hanya untuk bertanya soal satu baris.
 */
export function judulEfektif(
  videoId: string,
  judulAsli: string,
  metaManual: PetaJudulManual = {},
): string {
  const manual = metaManual[videoId]?.judul;
  return manual || judulAsli;
}

/**
 * Pasang judul ketikan admin ke daftar video yang menuju penonton.
 *
 * Dipasang di lapisan yang SAMA dengan `lengkapiDurasiVideo` &
 * `tempelJenisVideo` (lib/playly-gabungan.ts), dan dengan alasan yang sama:
 * satu tempat untuk KEDUA sumber video, jadi tak ada sumber yang diam-diam
 * tertinggal memakai judul lama. Judul yang berbeda antara beranda dan halaman
 * tonton adalah kerusakan yang tak memunculkan error apa pun.
 *
 * Video yang tidak punya judul manual dipulangkan APA ADANYA — objek yang sama
 * persis, bukan salinan. Ini yang membuat pemasangannya murah walau dijalankan
 * atas seluruh katalog tiap halaman dibangun.
 */
export function terapkanJudulManual<T extends { id: string; title: string }>(
  videos: T[],
  metaManual: PetaJudulManual = {},
): T[] {
  return videos.map((v) => {
    const judul = judulEfektif(v.id, v.title, metaManual);
    // Judul yang sama persis tidak membuat objek baru: perbandingan ini murah,
    // sedangkan salinan yang tak perlu memaksa React menggambar ulang kartu
    // yang isinya tidak berubah.
    if (judul === v.title) return v;
    return { ...v, title: judul };
  });
}
