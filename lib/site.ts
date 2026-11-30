/**
 * Identitas situs untuk SEO — SATU sumber, jangan hardcode URL di tempat lain.
 * Dipakai metadataBase, canonical, sitemap, robots, dan preview share (OG).
 *
 * Pindah domain cukup set NEXT_PUBLIC_SITE_URL di panel hosting — tanpa ubah kode.
 * Prosedur + urutan yang tak boleh dibalik: docs/migrasi-railway-tahap6-pindah-domain.md
 */

/**
 * Alamat cadangan kalau NEXT_PUBLIC_SITE_URL tidak diisi.
 *
 * Diubah 2026-10-15 dari `https://dramaapp.vercel.app` ke alamat Railway.
 * KENAPA: Vercel sejak 2026-10-15 hanya mengalihkan (308) ke Railway, dan akan
 * DITUTUP. Alamat cadangan yang menunjuk situs mati = canonical, sitemap, dan
 * robots.txt mengarahkan Google ke ketiadaan — tanpa satu pun gejala di layar.
 *
 * Diubah 2026-11-26 ke domain sendiri `https://layarindo.com`. Selama
 * NEXT_PUBLIC_SITE_URL di Railway masih berisi alamat Railway, nilai ini TIDAK
 * terpakai — jadi rollback = isi ulang variabel itu, BUKAN menghapusnya.
 *
 * ⚠️ Ini SATU dari beberapa tempat yang menyimpan alamat situs sebagai nilai
 * cadangan. Saat domain berganti lagi, ubah SEMUANYA sekaligus — daftar
 * lengkapnya ada di docs/migrasi-railway-tahap6-pindah-domain.md
 * ("Daftar nilai cadangan").
 *
 * Diubah 2026-11-30 ke `https://layarindo.online` — keputusan owner, menyusul
 * permintaan atasannya memakai `layarindo.com` untuk layanan SHORTLINK.
 *
 * 🚨 KENAPA INI TIDAK BOLEH TERTINGGAL DI `.com`: begitu `.com` diserahkan ke
 * shortlink, nilai cadangan berhenti menunjuk "alamat lama kita sendiri" dan
 * mulai menunjuk SITUS MILIK ORANG LAIN. Kalau saat itu `NEXT_PUBLIC_SITE_URL`
 * hilang atau salah ketik, canonical + sitemap + robots.txt + preview share
 * menyerahkan seluruh situs ini ke shortlink — tanpa satu pun gejala di layar.
 *
 * ⚠️ URUTAN YANG TIDAK BOLEH DIBALIK: `NEXT_PUBLIC_SITE_URL` di panel hosting
 * HARUS sudah berisi `https://layarindo.online` SEBELUM commit ini tayang.
 * Alasannya bukan nilai cadangan ini, melainkan `lib/pengalihan-domain.ts`:
 * selama env masih `.com`, `layarindo.online` dianggap alamat non-resmi dan
 * dialihkan 308 ke `.com` — artinya situs yang per 2026-11-30 sudah tampil di
 * `.online` justru berhenti tampil. Diukur hari itu: `.online` membalas 200
 * dengan `x-railway-edge: sin1`, bukan lagi 410 dari server parkir.
 *
 * Langkah lengkap + verifikasinya:
 * docs/lintasai/rencana/2026-11-30-pindah-domain-ke-layarindo-online.md
 */
const DEFAULT_SITE_URL = "https://layarindo.online";

/**
 * Pagar untuk nilai NEXT_PUBLIC_SITE_URL. Mengembalikan pesan masalah, atau null
 * kalau tak ada masalah. Pola ini meniru periksaSetelanSupabase (lib/supabase.ts:50)
 * supaya cara kerja pagar di project ini seragam.
 *
 * KENAPA ADA: alamat situs yang salah merusak SEO secara SENYAP. Kalau nilainya
 * rusak, `new URL(SITE_URL)` di app/layout.tsx:23 memang sudah melempar — tapi
 * pesannya cuma "Invalid URL" tanpa menyebut variabel mana yang salah. Pagar ini
 * tidak menambah kegagalan baru; ia menukar pesan buntu itu dengan pesan yang
 * menyebut nama variabel + cara memperbaikinya.
 *
 * KENAPA DIAM saat nilainya KOSONG (ini keputusan, bukan kelalaian): kosong =
 * jatuh ke DEFAULT_SITE_URL, dan selama Tahap 2-5 migrasi Railway itu memang yang
 * BENAR (situs uji sengaja memberi tahu Google "aku bukan yang asli"). Pagar yang
 * berbunyi di tiap build hari ini akan berhenti dibaca orang jauh sebelum migrasi
 * sungguhan terjadi — persis penyakit yang sudah tercatat soal KEEPALIVE_SITES.
 * Kasus "lupa mengisi saat migrasi" ditangkap verifikasi curl di prosedur, bukan
 * di sini.
 *
 * KENAPA tidak bergantung NODE_ENV: Railway sengaja TIDAK menyetelnya
 * (docs/migrasi-railway-daftar-env.md, "Keputusan teknis saat eksekusi"), dan
 * aturan di bawah memang berlaku sama di komputer maupun di hosting.
 *
 * Batasnya jujur: yang diperiksa cuma BENTUKNYA. Alamat yang bentuknya sah tapi
 * SALAH SITUS (mis. masih menunjuk host lama sesudah domain pindah) TIDAK bisa
 * ketahuan dari dalam kode — hanya dari mengukur situs yang hidup.
 */
export function periksaAlamatSitus(nilai: string): string | null {
  // Belum diisi — sah, lihat "KENAPA DIAM" di atas. Variabel yang dibuat di panel
  // hosting tapi dibiarkan blank ikut ke sini: tak bisa dibedakan dari tak ada,
  // dan menggagalkan build karenanya lebih merugikan daripada jatuh ke default.
  if (!nilai.trim()) return null;

  let alamat: URL;
  try {
    alamat = new URL(nilai.trim());
  } catch {
    return `NEXT_PUBLIC_SITE_URL bukan alamat yang sah: "${nilai}". Contoh yang benar: https://dramaku.com`;
  }

  // Google menganggap http:// dan https:// sebagai dua situs berbeda, jadi skema
  // yang salah memecah peringkat pencarian. localhost dikecualikan untuk
  // `next dev` di komputer sendiri.
  const lokal = alamat.hostname === "localhost" || alamat.hostname === "127.0.0.1";
  if (alamat.protocol !== "https:" && !lokal) {
    return `NEXT_PUBLIC_SITE_URL harus https:// — dapat "${alamat.protocol}//". Google menghitung http dan https sebagai dua situs berbeda`;
  }

  return null;
}

const masalahAlamat = periksaAlamatSitus(process.env.NEXT_PUBLIC_SITE_URL ?? "");
if (masalahAlamat) {
  throw new Error(
    `[site] Alamat situs belum benar: ${masalahAlamat}. ` +
      "Perbaiki di .env.local (lokal) atau panel hosting -> Variables (produksi). " +
      "Kosongkan sama sekali kalau belum pindah domain — itu sah.",
  );
}

/** Alamat resmi situs, tanpa garis miring di ujung supaya penggabungan URL konsisten. */
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL?.trim() || DEFAULT_SITE_URL
).replace(/\/+$/, "");

/**
 * Nama situs yang dilihat penonton DAN dibaca mesin pencari.
 *
 * Diganti "DramaKu" → "Layarindo" atas keputusan owner 2026-11-24, menutup
 * keadaan dua-nama yang sengaja dibiarkan sejak 2026-11-22 (logo sudah
 * "Layarindo" sementara metadata masih "DramaKu").
 *
 * ⚠️ Ini SATU-SATUNYA tempat nama situs ditulis. Kalau nanti berganti lagi,
 * ubah di sini saja — jangan menyalin teksnya ke halaman lain, sebab salinan
 * pasti tertinggal saat yang satu ini berubah.
 */
export const SITE_NAME = "Layarindo";

/** Batas meta description yang dipakai mesin pencari; lebih dari ini dipotong "...". */
const MAX_DESCRIPTION = 160;

/**
 * Rapikan sinopsis jadi meta description: satu baris, dipotong di batas kata
 * supaya tidak terputus di tengah kata.
 */
export function toMetaDescription(text: string, fallback: string): string {
  const clean = text?.replace(/\s+/g, " ").trim();
  if (!clean) return fallback;
  if (clean.length <= MAX_DESCRIPTION) return clean;
  const cut = clean.slice(0, MAX_DESCRIPTION);
  const lastSpace = cut.lastIndexOf(" ");
  return `${cut.slice(0, lastSpace > 0 ? lastSpace : cut.length).trimEnd()}…`;
}

/** Ubah path relatif jadi URL absolut — OG image wajib absolut, relatif diabaikan pemindai. */
export function absoluteUrl(path: string): string {
  return path.startsWith("http") ? path : `${SITE_URL}${path.startsWith("/") ? "" : "/"}${path}`;
}
