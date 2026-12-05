import type { Metadata } from "next";
import Link from "next/link";
import { Film, Users } from "lucide-react";
import { getPlaylyVideosGabunganCached } from "@/lib/playly-gabungan";
import { nobarAktif } from "@/lib/nobar";
import { cn } from "@/lib/utils";
import { BADAN_SITUS, IKON_KOSONG, TEKS_SEKUNDER } from "@/app/components/beranda/shell";
import KepalaFilm from "@/app/components/beranda/KepalaFilm";
import PilihFilmNobar from "@/app/components/nobar/PilihFilmNobar";
import { SITE_NAME } from "@/lib/site";

// HALAMAN PILIH FILM UNTUK NONTON BARENG (owner 2026-12-05).
//
// KENAPA ADA: tombol "NONTON BARENG" di beranda dulu mendarat di /film, dan di
// sana klik film cuma memasang pemutar di tempat — tanpa satu pun jalan ke
// fitur Nonton Bareng. Penonton harus menemukan "Detail film ›" lebih dulu,
// pindah ke /tonton/<id>, baru melihat tombolnya: empat langkah dengan jalan
// buntu di tengah. Owner: *"terlalu panjang untuk sampai ke nonton bareng"*.
//
// Di sini klik kartu LANGSUNG menanyakan nama lalu membuat Room — tidak ada
// tahap menonton-sendiri-dulu. /film sengaja TIDAK disentuh: yang cuma mau
// menonton sendiri tetap memakai halaman itu seperti biasa.
//
// Sumber filmnya SAMA PERSIS dengan /film (getPlaylyVideosGabunganCached), jadi
// dua halaman ini tak pernah memperlihatkan daftar yang berbeda.

// DINAMIS, bukan statis seperti /film — dan ini keputusan sadar, bukan kelalaian.
//
// 🪤 DIUKUR 2026-12-05, bukan dikhawatirkan di atas kertas. Versi pertama
// halaman ini memakai `revalidate = 60` seperti /film, jadi Next
// MEM-PRERENDER-nya saat build. Akibatnya jawaban `nobarAktif()` ikut dibekukan
// dari waktu build: build tanpa env NOBAR menghasilkan halaman yang menempel
// di "Nonton Bareng sedang tidak tersedia" — padahal servernya hidup dan
// env-nya ada saat halaman itu dibuka. Terbukti di preview lokal: HTML-nya
// memuat kalimat itu walau `next start` dijalankan DENGAN env lengkap.
//
// Kenapa itu tak boleh dibiarkan: halaman ini tujuan tombol BESAR di beranda.
// Satu build yang kebetulan tak membaca env membuat pintu utama fitur ini
// buntu untuk semua pengunjung, dan gejalanya menipu — situs sehat, server
// nobar sehat, cuma satu halaman yang berbohong.
//
// Biayanya kecil: daftar filmnya sendiri TETAP ber-cache
// (`getPlaylyVideosGabunganCached`), jadi yang dikerjakan ulang tiap permintaan
// cuma merakit HTML-nya — bukan menembak Playly lagi.
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Nonton Bareng — Pilih Film lalu Ajak Teman",
  description: `Pilih satu film di ${SITE_NAME}, bagikan link-nya, lalu tonton bersama-sama dengan video yang tersinkron.`,
  alternates: { canonical: "/nonton-bareng" },
};

/**
 * Kotak pesan saat halaman tak punya yang bisa ditawarkan.
 *
 * SENGAJA bukan `notFound()`. Halaman ini adalah tujuan tombol besar di
 * beranda; membalasnya dengan 404 membuat tombol itu jadi jalan buntu dan
 * terbaca sebagai situs rusak. Lebih jujur: katakan apa adanya, lalu antarkan
 * ke /film yang pasti berguna.
 */
function Kosong({ judul, teks }: { judul: string; teks: string }) {
  return (
    <div className="mx-auto mt-10 max-w-md rounded-2xl border border-zinc-800 bg-zinc-900/60 p-8 text-center">
      <Film className={`mx-auto h-10 w-10 ${IKON_KOSONG}`} aria-hidden="true" />
      <h2 className="mt-4 text-lg font-bold text-white terang:text-zinc-900">{judul}</h2>
      <p className={`mt-2 text-sm ${TEKS_SEKUNDER}`}>{teks}</p>
      <Link
        href="/film"
        className="mt-5 inline-block rounded-full bg-rose-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-rose-500"
      >
        Lihat semua film
      </Link>
    </div>
  );
}

export default async function NontonBarengPage() {
  const aktif = nobarAktif();
  const { videos } = aktif
    ? await getPlaylyVideosGabunganCached()
    : { videos: [] as Awaited<ReturnType<typeof getPlaylyVideosGabunganCached>>["videos"] };

  return (
    <main className={cn("min-h-screen pb-16", BADAN_SITUS)}>
      {/* Kepala situs yang SAMA dengan /film dan Home — halaman ini dibuka dari
          beranda, jadi kepalanya tidak boleh tiba-tiba berganti rupa. */}
      <KepalaFilm />
      <div className="mx-auto max-w-7xl px-4 pt-8 md:px-6">
        <header>
          <p className={`flex items-center gap-1.5 text-xs uppercase tracking-wider ${TEKS_SEKUNDER}`}>
            <Users className="size-3.5" aria-hidden="true" />
            Nonton Bareng
          </p>
          <h1 className="mt-1 text-2xl font-bold text-white terang:text-zinc-900 md:text-3xl">
            Pilih film untuk nonton bareng
          </h1>
          <p className={`mt-2 max-w-2xl text-sm ${TEKS_SEKUNDER}`}>
            Klik satu film, isi namamu, lalu bagikan link-nya. Kamu jadi Host — video
            teman-temanmu mengikuti play, jeda, dan geser yang kamu lakukan.
          </p>
        </header>

        <div className="mt-8">
          {!aktif ? (
            <Kosong
              judul="Nonton Bareng sedang tidak tersedia"
              teks="Fiturnya belum menyala di server. Kamu tetap bisa menonton filmnya sendiri sekarang."
            />
          ) : videos.length === 0 ? (
            <Kosong
              judul="Daftar film belum bisa dimuat"
              teks="Sumber filmnya sedang tidak bisa dihubungi. Coba muat ulang sebentar lagi."
            />
          ) : (
            <PilihFilmNobar videos={videos} />
          )}
        </div>
      </div>
    </main>
  );
}
