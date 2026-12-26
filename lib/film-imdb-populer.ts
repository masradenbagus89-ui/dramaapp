import { bersihkanJudulRilis } from "./playly-imdb";
import type { PlaylyVideoPublik } from "./playly-publik";
import { alamatTonton, slugJudul } from "./tonton";
import { isMovie, type Drama } from "./types";

export const URL_FILM_POPULER_IMDB = "https://www.imdb.com/chart/moviemeter/";
const MAKS_FILM_TERPOPULER = 20;

type PeringkatImdb = readonly [peringkat: number, judul: string, tahun: string];

// Posisi yang terverifikasi dari daftar publik IMDb pada 26 Desember 2026.
// Nama alternatif Dune: Bagian Tiga cocok dengan judul video Layarindo yang diperiksa.
const PERINGKAT_IMDB: readonly PeringkatImdb[] = [
  [1, "Avengers: Doomsday", "2026"],
  [2, "Dune: Part Three", "2026"],
  [2, "Dune: Bagian Tiga", "2026"],
  [3, "Ray Gunn", "2026"],
  [4, "Dune", "2021"],
  [5, "Proxies", "2026"],
  [6, "Avengers: Secret Wars", "2027"],
  [7, "Dune: Part Two", "2024"],
  [8, "Bad Day", "2026"],
  [9, "You Can See Everything", "2026"],
  [10, "The Man with the Bag", "2026"],
  [11, "I Play Rocky", "2026"],
  [12, "The Lord of the Rings: The Hunt for Gollum", "2027"],
  [13, "The Odyssey", "2026"],
  [14, "Avengers: Endgame", "2019"],
  [15, "Home Alone", "1990"],
  [16, "The Hunger Games: Sunrise on the Reaping", "2026"],
  [17, "Spider-Man: Brand New Day", "2026"],
  [28, "Wildwood", "2026"],
  [29, "Avengers: Infinity War", "2018"],
  [30, "The Fantastic Four: First Steps", "2025"],
  [31, "The Only Living Pickpocket in New York", "2026"],
  [32, "Die Hard", "1988"],
  [33, "How the Grinch Stole Christmas", "2000"],
  [34, "Jumanji: Open World", "2026"],
  [35, "The Holiday", "2006"],
  [36, "Obsession", "2025"],
  [37, "Project Hail Mary", "2026"],
  [38, "The Further Mis-Adventures of Cliff Booth", "2026"],
  [39, "Zero A.D.: The Birth of Christ", "2026"],
  [40, "Guarding Stars", "2026"],
];

const kunciJudul = (judul: string, tahun: string) => `${tahun}/${slugJudul(judul)}`;
const peringkatPerJudul = new Map(PERINGKAT_IMDB.map(([peringkat, judul, tahun]) => [
  kunciJudul(judul, tahun), peringkat,
]));

export type FilmPopulerImdb = Pick<
  PlaylyVideoPublik, "id" | "title" | "year" | "poster" | "genre" | "rating" | "quality"
> & {
  durationLabel?: string;
  peringkat?: number;
  href: string;
};

function peringkatFilm(title: string, year: string | null): number | undefined {
  const { judul, tahun } = bersihkanJudulRilis(title);
  return peringkatPerJudul.get(kunciJudul(judul, year || tahun));
}

function kartuDariVideo(video: PlaylyVideoPublik): FilmPopulerImdb {
  return {
    id: `video-${video.id}`,
    title: video.title,
    year: video.year,
    poster: video.poster,
    genre: video.kategori ?? video.genre,
    rating: video.rating,
    quality: video.quality,
    durationLabel: video.durationLabel,
    peringkat: peringkatFilm(video.title, video.year),
    href: alamatTonton(video),
  };
}

function kartuDariDrama(film: Drama): FilmPopulerImdb {
  return {
    id: `drama-${film.id}`,
    title: film.title,
    year: film.year ?? null,
    poster: film.posterImage ?? null,
    genre: film.category,
    rating: film.imdbRating ?? null,
    quality: film.quality ?? null,
    peringkat: peringkatFilm(film.title, film.year ?? null),
    href: `/drama/${film.id}`,
  };
}

export function susunFilmPopulerImdb(
  film: readonly PlaylyVideoPublik[],
  drama: readonly Drama[] = [],
): FilmPopulerImdb[] {
  const TANPA_PERINGKAT = Number.MAX_SAFE_INTEGER;
  return [
    ...film.filter((video) => video.jenis !== "series").map(kartuDariVideo),
    ...drama.filter(isMovie).map(kartuDariDrama),
  ]
    .sort((a, b) => (a.peringkat ?? TANPA_PERINGKAT) - (b.peringkat ?? TANPA_PERINGKAT))
    .slice(0, MAKS_FILM_TERPOPULER);
}
