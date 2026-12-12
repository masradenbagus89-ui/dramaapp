// -------------------------------------------------------------------------
// SAKLAR GERBANG QC — satu-satunya tempat yang memutuskan "gerbangnya menyala
// atau tidak".
//
// KENAPA LEWAT ENV, bukan konstanta `true`/`false` seperti lib/saklar-fitur.ts:
// menyalakan gerbang ini membuat SELURUH film yang belum di-QC hilang dari
// situs seketika. Kalau saklarnya ada di dalam kode, mematikannya kembali
// menuntut satu siklus rilis penuh (`rm -rf .next` -> build -> tsc -> test ->
// push -> tunggu deploy) — belasan menit dengan situs kosong selama itu. Lewat
// env, owner mematikannya sendiri dari panel hosting dalam hitungan menit,
// tanpa saya dan tanpa rilis. Pagar untuk keadaan darurat, bukan kerapian.
//
// DEFAULT MENYALA — ini keputusan owner 2026-12-12, dipilih sadar dari tiga
// pilihan yang disertai akibatnya ("tahan SEMUA, termasuk yang sudah tayang").
// Jadi tidak diisi = gerbang aktif. Yang perlu tindakan justru MEMATIKANNYA.
//
// ⚠️ BERKAS SERVER. Jangan diimpor dari komponen "use client": `process.env`
// yang tidak berawalan NEXT_PUBLIC_ bernilai undefined di browser, sehingga
// fungsi di bawah akan menjawab "menyala" di server dan "menyala" di browser
// karena alasan yang sepenuhnya berbeda — dan saat suatu saat defaultnya
// diubah, keduanya menyimpang tanpa satu pun error. Aturan QC yang murni ada
// di lib/qc-video.ts dan memang aman dipakai kedua sisi.
// -------------------------------------------------------------------------

/** Nama env yang dibaca. Satu tempat, supaya dokumentasi & kode tak berbeda eja. */
export const ENV_GERBANG_QC = "QC_GERBANG";

/**
 * Nilai yang berarti "matikan gerbang".
 *
 * Daftar-putih yang LEBAR dengan sengaja: yang mengetiknya adalah owner, dari
 * panel hosting, kemungkinan besar sedang panik karena situsnya kosong. Menolak
 * `false` hanya karena yang diterima cuma `0` adalah kekakuan yang harganya
 * dibayar penonton. Sebaliknya, nilai yang TIDAK dikenal tetap jatuh ke
 * "menyala" — gagal-aman: salah ketik tidak boleh diam-diam membuka gerbang.
 */
const NILAI_MATI = ["0", "false", "off", "no", "mati", "nonaktif"];

/**
 * Gerbang QC aktif atau tidak.
 *
 * Dibaca sebagai FUNGSI, bukan konstanta modul, supaya tes bisa menyetel
 * `process.env` lalu memanggilnya ulang tanpa memuat ulang modul. Ongkosnya
 * satu pembacaan string per panggilan — nol pada skala mana pun.
 */
export function gerbangQcAktif(): boolean {
  const nilai = (process.env[ENV_GERBANG_QC] ?? "").trim().toLowerCase();
  return !NILAI_MATI.includes(nilai);
}

/**
 * Kalimat untuk log server saat gerbang menahan film.
 *
 * Ada supaya "kenapa filmnya tidak muncul?" bisa dijawab dari log tanpa
 * menebak-nebak — pertanyaan yang pasti muncul, karena film yang ditahan
 * gerbang hilang TANPA pesan apa pun di halaman penonton (memang begitu
 * seharusnya: penonton tak perlu tahu ada film yang sedang diperiksa).
 */
export function pesanGerbangQc(ditahan: number, total: number): string {
  return `[qc] gerbang AKTIF — ${ditahan} dari ${total} film ditahan karena belum lolos QC. Matikan sementara dengan env ${ENV_GERBANG_QC}=0.`;
}
