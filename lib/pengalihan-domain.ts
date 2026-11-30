// Pengalihan permanen dari alamat LAMA ke alamat resmi situs.
//
// KENAPA BERKAS SENDIRI (dipisah dari next.config.ts 2026-11-30): fungsi ini
// menentukan ke mana SELURUH pengunjung dialihkan, dan selama ia hidup di dalam
// next.config.ts ia tidak bisa diuji sama sekali — nol penjaga untuk logika
// yang bisa mematikan seluruh situs. Sekarang ia fungsi MURNI (alamat dioper,
// bukan dibaca dari env di dalam), jadi bisa dikunci tes tanpa memalsukan env
// maupun menjalankan build. Pola yang sama dengan `tandaTanganiUrlVideo`
// (lib/video-signature.ts) yang menerima `sekarangDetik` dari pemanggil.
//
// Rencana domain: docs/lintasai/rencana/2026-11-30-pindah-domain-ke-layarindo-online.md

/**
 * Bentuk satu aturan pengalihan — sengaja ditulis sendiri, bukan diimpor dari
 * dalaman Next (`next/dist/lib/load-custom-routes`), supaya upgrade Next tidak
 * memutus berkas ini karena jalur internal yang berpindah.
 */
export type PengalihanDomain = {
  source: string;
  has: { type: "host"; value: string }[];
  destination: string;
  permanent: boolean;
};

/**
 * SEMUA host yang pernah/bisa mengantar ke situs ini. Yang sedang menjadi
 * alamat resmi akan disaring keluar otomatis di `pengalihanDomainLama()`, jadi
 * daftar ini aman memuat alamat yang SEKARANG resmi — ia baru aktif kalau
 * alamat resminya berpindah.
 *
 * Itulah yang membuat perpindahan domain cukup dengan mengubah satu variabel
 * `NEXT_PUBLIC_SITE_URL` di panel hosting: daftar di bawah tidak perlu disentuh
 * lagi, dan host mana pun yang bukan alamat resmi langsung menunjuk ke yang resmi.
 *
 * ⚠️ BATAS YANG DIKETAHUI: Next mencocokkan `value` sebagai regex ber-anchor
 * penuh — `new RegExp("^" + value + "$")`, diperiksa langsung di
 * node_modules/next/dist/shared/lib/router/utils/prepare-destination.js:101.
 * Titik di sini TIDAK di-escape, jadi `layarindo.com` secara teknis juga cocok
 * dengan `layarindoXcom`. Dibiarkan DENGAN SENGAJA: host seperti itu baru bisa
 * mencapai server ini kalau seseorang mendaftarkannya sebagai custom domain di
 * panel hosting, jadi menambah escaping hanya menukar risiko nol dengan risiko
 * salah-ketik regex yang mematikan SEMUA pengalihan.
 */
export const ALAMAT_LAMA = [
  "dramaapp-production-9e88.up.railway.app",
  "layarindo.com",
  "www.layarindo.com",
  "layarindo.online",
  "www.layarindo.online",
];

/**
 * Aturan pengalihan 308 dari tiap alamat non-resmi ke alamat resmi.
 *
 * `/api/*` SENGAJA tak dialihkan: webhook Playly, robot keep-db-awake, dan agent
 * PC memanggil alamat hosting langsung, dan klien mesin belum tentu mengikuti
 * pengalihan. Healthcheck memakai host lain, jadi tak ikut kena.
 *
 * 308 (`permanent: true`), bukan 307: 308 memberi tahu Google "halaman ini
 * PINDAH" sehingga nilai pencarian yang sudah terkumpul ikut berpindah ke alamat
 * baru. Dengan 307, Google menahan nilainya di alamat lama.
 *
 * ⚠️ 308 DISIMPAN BROWSER. Mencabut aturan ini menghentikan pengalihan di sisi
 * server, tapi pengunjung yang terlanjur dialihkan tetap dialihkan sampai cache
 * browsernya habis. Jadi menambah host ke `ALAMAT_LAMA` adalah keputusan yang
 * sulit ditarik — pastikan host itu memang tidak akan dipakai sendiri.
 *
 * @param situsUrl isi `NEXT_PUBLIC_SITE_URL`. Kosong = belum pindah domain =
 *   nol pengalihan (sah, dan itu keadaan selama migrasi).
 */
export function pengalihanDomainLama(
  situsUrl: string | undefined,
): PengalihanDomain[] {
  const situs = situsUrl?.trim().replace(/\/+$/, "");
  if (!situs) return [];

  let hostResmi: string;
  try {
    hostResmi = new URL(situs).host;
  } catch {
    // Alamat rusak → nol pengalihan, JANGAN melempar di sini. lib/site.ts:80
    // sudah melempar untuk nilai yang sama dengan pesan yang menyebut nama
    // variabelnya; melempar duluan dari next.config hanya menukar pesan itu
    // dengan "Invalid URL" buntu yang tidak menolong siapa pun.
    return [];
  }

  return ALAMAT_LAMA.filter((host) => host !== hostResmi).map((host) => ({
    source: "/:path((?!api/).*)",
    has: [{ type: "host" as const, value: host }],
    destination: `${situs}/:path`,
    permanent: true,
  }));
}
