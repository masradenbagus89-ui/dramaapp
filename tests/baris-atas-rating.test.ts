import { describe, it, expect } from "vitest";
import { siapkanTampilanDepan } from "../lib/baris-atas";

type FilmUji = {
  id: string;
  thumbnail?: string | null;
  rating?: string | null;
};

/** Film bersampul dengan rating yang ditentukan. Urutan array = urutan tahun. */
const film = (id: string, rating: string | null): FilmUji => ({
  id,
  thumbnail: `https://contoh.test/${id}.jpg`,
  rating,
});

const siapkan = (daftar: FilmUji[]) =>
  siapkanTampilanDepan<FilmUji, { id: string; thumbnail?: string | null }, { id: string }>({
    film: daftar,
    series: [],
    drama: [],
    jumlahFilm: 20,
  });

describe("carousel film dengan rating 7.8 sampai 10", () => {
  it("memuat semua film yang lolos dan mengurutkannya dari rating tertinggi", () => {
    const pilihanLama = film("1794973967245", "6.2");
    const filmLolos = [
      film("rating-tertinggi", "10"),
      ...Array.from({ length: 15 }, (_, i) => film(`film-${i}`, "8.5")),
      { id: "tanpa-sampul", thumbnail: null, rating: "8,0" },
      film("tepat-di-ambang", "7.8"),
    ];
    const filmLain = [pilihanLama, film("di-bawah-ambang", "7.7"), film("di-atas-maksimum", "10.1"), film("tanpa-rating", null)];

    const hasil = siapkan([...filmLain, ...filmLolos.slice(1), filmLolos[0]]);

    expect(hasil.barisAtas.map(({ item }) => item)).toEqual(filmLolos);
    expect(hasil.filmDiDepan).toEqual(filmLain);
    expect(hasil.filmSeksi).toEqual(filmLain);
  });

  it("membiarkan carousel kosong saat tidak ada film yang memenuhi ambang", () => {
    const hasil = siapkan([film("di-bawah-ambang", "7.7"), film("tanpa-rating", null)]);

    expect(hasil.barisAtas).toEqual([]);
  });
});
