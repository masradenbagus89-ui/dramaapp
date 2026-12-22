// FILM CONTOH KHUSUS LOCALHOST (rekan, 2026-12-22).
//
// KENAPA ADA: film Playly tak bisa tampil & diputar di localhost komputer
// rekan (kunci kedaluwarsa + Playly hanya mengizinkan domain situs asli —
// docs/panduan-lokal-rekan.md §3). Tanpa film, beranda, pemilih film, dan
// Nonton Bareng mustahil dicoba sebelum rilis.
//
// ⚠️ DUA PAGAR, keduanya wajib terpenuhi:
//   1. NODE_ENV bukan "production" — `next build`/`next start` (situs asli)
//      selalu "production", jadi film contoh MUSTAHIL muncul di sana walau
//      env-nya ikut terpasang tak sengaja.
//   2. FILM_CONTOH_LOKAL=1 — mode ini dinyalakan dengan sadar, bukan otomatis
//      di setiap `next dev`.
//
// ⚠️ Localhost memakai database Supabase PRODUKSI. Film contoh hanya disisipkan
// ke daftar TAMPILAN (`videos`), TIDAK PERNAH ke `semua` — daftar itulah yang
// disalin ke DB sebagai cadangan katalog (app/api/playly/video/route.ts).
// Menyisipkan ke sana = film palsu bocor ke situs asli.
//
// Berkasnya dibuat `node scripts/buat-film-contoh-lokal.mjs` ke
// public/film-contoh/ (di-.gitignore).
import DAFTAR from "./film-contoh-lokal.json";
import type { PlaylyVideoPublik } from "./playly-publik";

type BarisContoh = (typeof DAFTAR)[number];

const DURASI_DETIK = 180;

/** Pagar ganda — lihat kepala berkas. Fungsi (bukan konstanta) supaya env terbaca saat dipanggil. */
export function filmContohAktif(env: NodeJS.ProcessEnv = process.env): boolean {
  return env.NODE_ENV !== "production" && env.FILM_CONTOH_LOKAL === "1";
}

function keKartu(f: BarisContoh): PlaylyVideoPublik {
  return {
    id: f.id,
    title: f.judul,
    durationSeconds: DURASI_DETIK,
    durationLabel: "3:00",
    creator: "Film contoh lokal",
    embedUrl: `/film-contoh/${f.id}.mp4`,
    thumbnail: `/film-contoh/${f.id}.jpg`,
    poster: `/film-contoh/${f.id}.jpg`,
    dramaTitle: null,
    dramaHref: null,
    episode: null,
    year: f.tahun,
    genre: f.genre,
    kategori: f.genre,
    rating: f.rating,
    contentRating: null,
    country: null,
    quality: "HD",
  };
}

const FILM_CONTOH: readonly PlaylyVideoPublik[] = DAFTAR.map(keKartu);

/** Film contoh dengan id ini — null kalau mode mati atau id bukan film contoh. */
export function cariFilmContoh(id: string): PlaylyVideoPublik | null {
  if (!filmContohAktif()) return null;
  return FILM_CONTOH.find((f) => f.id === id) ?? null;
}

/**
 * Daftar TAMPILAN + film contoh di DEPAN (supaya langsung terlihat di beranda).
 * Mode mati = daftar dikembalikan apa adanya (objek yang sama).
 */
export function denganFilmContoh(videos: PlaylyVideoPublik[]): PlaylyVideoPublik[] {
  if (!filmContohAktif()) return videos;
  const ada = new Set(videos.map((v) => v.id));
  return [...FILM_CONTOH.filter((f) => !ada.has(f.id)), ...videos];
}
