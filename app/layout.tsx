import type { Metadata } from "next";
import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
import "./globals.css";
import { SITE_NAME, SITE_URL } from "@/lib/site";
import BottomNav from "./components/BottomNav";
import TopNav from "./components/TopNav";

/**
 * Huruf Geist datang dari paket `geist` (resmi Vercel) yang MEMBUNDEL berkas
 * .woff2-nya, bukan `next/font/google` yang mengunduhnya tiap kali build.
 *
 * Terbukti 2026-12-26: jalur internet mesin build tidak selalu sampai ke
 * fonts.googleapis.com, dan `next build` GAGAL TOTAL begitu satu unduhan
 * meleset (4 percobaan beruntun gagal, jumlah huruf yang gagal berubah-ubah
 * tiap kali) — rilis jadi tersandera jaringan, bukan kode.
 *
 * Nama CSS variable-nya SENGAJA dipertahankan persis sama, jadi globals.css
 * dan seluruh komponen nol berubah.
 */

/**
 * Judul & deskripsi SELURUH situs — yang dibaca Google untuk halaman depan dan
 * yang muncul sebagai teks preview saat link di-share ke WhatsApp/Facebook.
 *
 * SATU sumber, dipakai dua kali (metadata biasa + openGraph). Sebelum
 * 2026-11-30 kalimatnya ditulis ulang di kedua tempat — dua salinan untuk satu
 * kalimat pasti melenceng begitu salah satunya disunting, dan yang melenceng
 * itu tidak menimbulkan error apa pun: halaman tetap tayang, cuma Google dan
 * WhatsApp membaca dua pesan berbeda tentang situs yang sama.
 *
 * Diubah 2026-11-30 atas permintaan owner, dari "Nonton Drama China Sub Indo"
 * ke FILM: isi situs sudah condong ke film, sementara teks inilah yang
 * menentukan Layarindo muncul di pencarian sebagai situs apa.
 *
 * Serial & drama sengaja TETAP disebut di deskripsi — katalognya memang masih
 * memuat keduanya, dan deskripsi yang menjanjikan "cuma film" akan membuat
 * pengunjung dari Google merasa tertipu begitu membuka tab Series.
 */
const JUDUL_SITUS = `${SITE_NAME} — Nonton Film Online Subtitle Indonesia Gratis`;
const DESKRIPSI_SITUS =
  "Nonton film online subtitle Indonesia gratis di HP maupun web. Film layar lebar, film pendek, sampai serial yang masih berjalan — langsung diputar, tanpa perlu aplikasi tambahan.";

// Cetakan metadata untuk SELURUH halaman. Tiap halaman cukup set `title` sendiri —
// `template` di bawah otomatis menambahkan "| DramaKu" di belakangnya.
export const metadata: Metadata = {
  // metadataBase wajib: tanpa ini URL gambar preview share tetap relatif dan
  // diabaikan WhatsApp/Facebook, jadi preview-nya kosong.
  metadataBase: new URL(SITE_URL),
  title: {
    default: JUDUL_SITUS,
    template: `%s | ${SITE_NAME}`,
  },
  description: DESKRIPSI_SITUS,
  applicationName: SITE_NAME,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    siteName: SITE_NAME,
    locale: "id_ID",
    url: SITE_URL,
    title: JUDUL_SITUS,
    description: DESKRIPSI_SITUS,
  },
  // Gambar preview diambil otomatis dari app/opengraph-image.tsx (konvensi Next.js).
  twitter: { card: "summary_large_image" },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="id"
      className={`${GeistSans.variable} ${GeistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full bg-black flex flex-col">
        <TopNav />
        <main className="flex-1 pb-16 md:pb-0">{children}</main>
        <BottomNav />
      </body>
    </html>
  );
}
