"use client";

import Link from "next/link";
import { Film, Play, Star } from "lucide-react";
import type { PlaylyVideoPublik } from "@/lib/playly-publik";
import type { FilmPopulerImdb } from "@/lib/film-imdb-populer";
import { alamatTonton } from "@/lib/tonton";
import { labelGenreGabungan } from "@/lib/genre";
import { cn } from "@/lib/utils";
import { CHIP, CHIP_GELAP, warnaKualitas } from "@/app/components/lencana-gaya";
import { IKON_KOSONG, TEKS_SEKUNDER } from "./shell";

/** Teks pengganti poster — kalimatnya ditetapkan Playly (2026-12-16). */
export const TEKS_TANPA_POSTER = "No poster";

/**
 * Kartu poster untuk satu VIDEO, sebaris dengan kartu drama di beranda.
 *
 * KENAPA ADA (owner 2026-09-26): "viewer tidak perlu tahu darimana asal video
 * di upload — intinya dramaku ini isinya film/video yang bisa ditonton". Sampai
 * hari ini video hanya digambar `PlaylyVideoGrid` dalam bentuk kartu MELINTANG
 * 16:9 di blok terpisah berjudul "Video dari Playly". Kartu ini membuatnya
 * tampil seperti film biasa: bingkai TEGAK 2:3 yang sama dengan poster drama.
 *
 * Gambarnya `video.poster` (tegak 2:3), BUKAN `video.thumbnail`. Sampai
 * 2026-12-16 kartu ini memotong thumb 16:9 jadi tegak; Playly lalu mengirim
 * poster katalog tersendiri dan MELARANG thumb dipakai/dipotong jadi poster.
 * Poster kosong → tulisan "No poster" (keputusan owner 2026-12-16), bukan thumb.
 *
 * ⚠️ Memakai `<img>` biasa, BUKAN `next/image`, dan itu bukan kelalaian: host
 * sampul Playly tidak terdaftar di `next.config.ts` `images.remotePatterns`,
 * dan host di luar daftar itu DITOLAK — gambarnya hilang tanpa error. Mendaftar
 * host Playly berarti tiap kali mereka pindah CDN semua sampul mati diam-diam.
 * Pola yang sama sudah dipakai `app/components/PlaylyVideoGrid.tsx:112`.
 *
 * Berbeda dari `PlaylyVideoGrid`, kartu ini adalah TAUTAN ke halaman tonton —
 * bukan tombol yang memasang pemutar di tempat. Itu yang membuat tiap video
 * punya alamat sendiri untuk dibagikan.
 */
export default function KartuVideo({ video, genreTampil }: {
  video: PlaylyVideoPublik;
  genreTampil?: string;
}) {
  // Baris kecil di bawah judul. Kategori pilihan admin didahulukan karena
  // itulah yang menempatkan video ini di baris genre; `genre` teks bebas dari
  // katalog jadi cadangan. Keduanya kosong = barisnya tidak digambar sama
  // sekali, bukan diisi tanda hubung (lihat aturan lencana di lib/types.ts).
  const label = labelGenreGabungan(genreTampil ?? video.kategori ?? video.genre);

  return <KartuPosterFilm video={video} href={alamatTonton(video)} label={label} />;
}

export function KartuFilmImdb({ film }: { film: FilmPopulerImdb }) {
  return (
    <KartuPosterFilm
      video={film}
      href={film.href}
      label={labelGenreGabungan(film.genre)}
      peringkat={film.peringkat}
    />
  );
}

function KartuPosterFilm({ video, href, label, peringkat }: {
  video: { title: string } & Partial<
    Pick<PlaylyVideoPublik, "poster" | "rating" | "quality" | "year" | "durationLabel">
  >;
  href: string;
  label: string;
  peringkat?: number;
}) {
  return (
    <Link
      href={href}
      className="group/kartu block focus-visible:outline-none"
    >
      <div className="relative overflow-hidden rounded-xl ring-1 ring-emas-700/30 transition duration-200 group-hover/kartu:ring-2 group-hover/kartu:ring-emas-400 group-focus-visible/kartu:ring-2 group-focus-visible/kartu:ring-emas-400">
        <div className="relative flex aspect-[2/3] w-full items-center justify-center overflow-hidden bg-zinc-900 terang:bg-zinc-200">
          {video.poster ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={video.poster}
              alt=""
              loading="lazy"
              className="h-full w-full object-cover transition-transform duration-300 group-hover/kartu:scale-105"
            />
          ) : (
            // Poster belum ada: tulisan sesuai aturan Playly, BUKAN thumb.
            // Judulnya tetap terbaca di bawah kartu.
            <span className="flex flex-col items-center gap-2">
              <Film className={`size-8 ${IKON_KOSONG}`} aria-hidden="true" />
              <span className={`text-xs font-medium ${TEKS_SEKUNDER}`}>
                {TEKS_TANPA_POSTER}
              </span>
            </span>
          )}

          {/* Lencana atas: RATING di kiri, KUALITAS di kanan — posisi dan rupa
              yang SAMA dengan poster drama (app/components/Poster.tsx), lewat
              kelas bersama di app/components/lencana-gaya.ts.

              KENAPA BARU ADA SEKARANG (owner 2026-10-31: "di poster film tidak
              ada keterangan HD/cam lalu rating berapa"): kartu ini sejak lahir
              hanya menggambar durasi, padahal `rating` dan `quality` SUDAH ada
              di datanya (lib/playly-publik.ts). Diukur di produksi hari itu,
              21 dari 24 film di halaman pertama /film punya rating — jadi
              datanya memang ada, cuma tidak pernah dipajang di beranda.

              Keduanya hilang sendiri saat kosong, TIDAK diganti "—" atau
              ditebak "HD". Memajang mutu yang tak pernah diperiksa siapa pun
              sama dengan berbohong ke penonton, dan kerusakannya senyap —
              aturan yang sama sudah berlaku untuk poster drama
              (lib/lencana-kartu.ts). */}
          <div className="pointer-events-none absolute inset-x-0 top-0 z-10 flex items-start gap-1 p-1 md:p-1.5">
            {video.rating && (
              <span className={cn(CHIP, CHIP_GELAP)}>
                <Star className="size-2.5 fill-emas-400 text-emas-400 md:size-3" />
                {video.rating}
              </span>
            )}
            {video.quality && (
              /* `ml-auto` supaya chip kualitas tetap menempel ke kanan walau
                 lencana rating di kiri tidak digambar. */
              <span className={cn(CHIP, warnaKualitas(video.quality), "ml-auto")}>
                {video.quality}
              </span>
            )}
            {peringkat !== undefined && (
              <span className={cn(CHIP, CHIP_GELAP, !video.quality && "ml-auto")}>
                <span className="sr-only">Peringkat IMDb </span>#{peringkat}
              </span>
            )}
          </div>

          {/* Baris bawah: TAHUN di kiri, DURASI di kanan — susunan yang sama
              dengan poster drama (app/components/Poster.tsx), jadi penonton
              membaca pojok yang sama untuk informasi yang sama di seluruh
              situs.

              TAHUN baru ditambahkan 2026-11-09 (owner: "tambahkan di kiri
              bawah buat tahun tayang otomatis karena di film belum ada tahun").
              Seperti rating & kualitas sebelumnya, datanya SUDAH ada di
              `lib/playly-publik.ts` (`year`, diisi dari data IMDb yang
              dicocokkan admin) — cuma tidak pernah dipajang. Diukur di
              produksi hari itu: 408 dari 489 video punya tahun.

              Keduanya hilang sendiri saat kosong, tidak diganti "—": 81 video
              yang tahunnya belum ada adalah yang belum dicocokkan ke IMDb, dan
              memajang tanda hubung di situ cuma menambah coretan tanpa
              memberi tahu apa pun. "-" pada durasi berarti Playly tidak
              mengirim panjang videonya. */}
          <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 flex items-end justify-between gap-1 p-1">
            {video.year ? (
              <span className="rounded-sm bg-black/75 px-1.5 py-0.5 text-[10px] font-bold text-white shadow md:text-[11px]">
                {video.year}
              </span>
            ) : (
              // Pengisi kosong supaya durasi tetap menempel ke KANAN walau
              // tahunnya tidak digambar — tanpa ini `justify-between` akan
              // menarik durasi ke kiri.
              <span aria-hidden="true" />
            )}
            {video.durationLabel && video.durationLabel !== "-" && (
              <span className="rounded-sm bg-black/75 px-1.5 py-0.5 text-[10px] font-bold text-white shadow md:text-[11px]">
                {video.durationLabel}
              </span>
            )}
          </div>
        </div>

        <span className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center bg-black/0 transition-colors duration-200 group-hover/kartu:bg-black/40">
          <Play className="size-9 fill-white text-white opacity-0 drop-shadow-lg transition-opacity duration-200 group-hover/kartu:opacity-100 md:size-12" />
        </span>
      </div>

      <h3
        title={video.title}
        className="mt-1 line-clamp-1 text-xs font-bold leading-snug text-white terang:text-zinc-900 transition-colors group-hover/kartu:text-emas-400 terang:group-hover/kartu:text-emas-700 md:text-[13px]"
      >
        {video.title}
      </h3>
      {label && (
        <p className={cn("mt-0.5 line-clamp-1 text-[11px] md:text-xs", TEKS_SEKUNDER)}>
          {label}
        </p>
      )}
    </Link>
  );
}
