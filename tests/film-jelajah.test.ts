import { describe, expect, it } from "vitest";
import {
  BATAS_MENU_NEGARA,
  genreFilm,
  opsiNegaraGabungan,
  saringFilm,
} from "@/lib/film-jelajah";
import type { PlaylyVideoPublik } from "@/lib/playly-publik";
import type { Drama } from "@/lib/types";
import { buildNavMenus } from "@/lib/nav-katalog";
import { bacaFilter, filterOptions } from "@/lib/discover";

function film(ubah: Partial<PlaylyVideoPublik> = {}): PlaylyVideoPublik {
  return {
    id: "v1",
    title: "Film Uji",
    durationSeconds: 5400,
    durationLabel: "1:30:00",
    creator: "uji",
    embedUrl: "https://playly-dashboard.vercel.app/id/v1/embed",
    thumbnail: null,
    poster: null,
    dramaTitle: null,
    dramaHref: null,
    episode: null,
    year: "2024",
    genre: null,
    kategori: null,
    rating: null,
    contentRating: null,
    country: null,
    quality: null,
    ...ubah,
  };
}

const drama = (ubah: Partial<Drama> = {}) =>
  ({ id: "d1", title: "Drama Uji", ...ubah }) as Drama;

describe("genreFilm", () => {
  it("memecah daftar OMDb yang dipisah koma", () => {
    expect(genreFilm(film({ genre: "Action, Drama, History" }))).toEqual([
      "Action",
      "Drama",
      "History",
    ]);
  });

  it("kategori pilihan admin ikut terhitung sebagai genre", () => {
    expect(genreFilm(film({ kategori: "Romance", genre: "Comedy" }))).toEqual([
      "Romance",
      "Comedy",
    ]);
  });
});

describe("saringFilm", () => {
  it("menu Kriminal menyaring menurut genre film saat kategori admin berbeda", () => {
    const daftar = [
      film({ id: "kriminal", genre: "Action, crime", kategori: "Action" }),
      film({ id: "komedi", genre: "Comedy", kategori: "Crime" }),
      film({ id: "kerajaan", genre: "History, Action", kategori: "Historical" }),
      film({ id: "kategori-saja", kategori: "Crime" }),
    ];
    const menu = buildNavMenus([drama({ category: "Action" })], daftar)
      .find((m) => m.key === "genre");
    const item = menu?.items.find((i) => i.label === "Kriminal");
    expect(item).toBeDefined();
    const filter = bacaFilter(new URL(item!.href, "https://example.test").searchParams);

    expect(saringFilm(daftar, filterOptions(filter)).map((v) => v.id)).toEqual([
      "kriminal",
      "kategori-saja",
    ]);
  });

  // INI jebakan yang membuat seluruh perbaikan bisa nol guna. Tombol "Komedi"
  // mengirim `cat=Comedy`, sedangkan film tidak punya kategori kurasi sama
  // sekali — nilainya hanya ada di `genre` OMDb. Kalau tes ini merah, mengklik
  // genre akan memulangkan halaman kosong persis seperti sebelum diperbaiki,
  // TANPA satu pun error.
  it("cat=Comedy menemukan film yang Comedy-nya ada di genre OMDb", () => {
    const hasil = saringFilm([film({ genre: "Comedy, Family" })], {
      category: "Comedy",
    });
    expect(hasil).toHaveLength(1);
  });

  it("genre=Animation menemukan film beranimasi", () => {
    const daftar = [
      film({ id: "a", genre: "Animation, Adventure" }),
      film({ id: "b", genre: "Horror" }),
    ];
    expect(saringFilm(daftar, { genre: "Animation" }).map((v) => v.id)).toEqual(["a"]);
  });

  // OMDb tidak konsisten huruf besar-kecilnya; pencocokan yang kaku akan
  // menjatuhkan judul yang sebenarnya cocok.
  it("tidak peduli huruf besar-kecil", () => {
    expect(saringFilm([film({ genre: "action" })], { category: "Action" })).toHaveLength(1);
  });

  it("menyaring negara dari daftar gabungan", () => {
    const daftar = [
      film({ id: "a", country: "United States, China" }),
      film({ id: "b", country: "Japan" }),
    ];
    expect(saringFilm(daftar, { negara: "China" }).map((v) => v.id)).toEqual(["a"]);
  });

  it("menyaring tahun", () => {
    const daftar = [film({ id: "a", year: "2024" }), film({ id: "b", year: "2019" })];
    expect(saringFilm(daftar, { year: "2019" }).map((v) => v.id)).toEqual(["b"]);
  });

  it("tanpa penyaring, semua film lolos", () => {
    const daftar = [film({ id: "a" }), film({ id: "b" })];
    expect(saringFilm(daftar, {})).toHaveLength(2);
    expect(saringFilm(daftar, { category: "Semua", genre: "all" })).toHaveLength(2);
  });

  it("film tanpa genre tidak ikut saat genre disaring", () => {
    expect(saringFilm([film({ genre: null })], { genre: "Horror" })).toHaveLength(0);
  });
});

describe("opsiNegaraGabungan", () => {
  it("menggabungkan negara dari drama DAN film", () => {
    const hasil = opsiNegaraGabungan(
      [drama({ country: "China" })],
      [film({ country: "Japan" })],
    );
    expect(hasil).toContain("China");
    expect(hasil).toContain("Japan");
  });

  // Inti keluhan owner: satu film ko-produksi enam negara tidak boleh membuat
  // keenamnya terlihat sepenting negara yang benar-benar punya banyak judul.
  it("mengurutkan dari jumlah JUDUL terbanyak, bukan kemunculan", () => {
    const videos = [
      film({ id: "1", country: "United States, China, Thailand, Germany" }),
      film({ id: "2", country: "Japan" }),
      film({ id: "3", country: "Japan" }),
      film({ id: "4", country: "Japan" }),
    ];
    expect(opsiNegaraGabungan([], videos)[0]).toBe("Japan");
  });

  it("negara yang sama di dua sumber dihitung sekali per judul", () => {
    const hasil = opsiNegaraGabungan(
      [drama({ country: "Japan, Japan" })],
      [],
    );
    expect(hasil).toEqual(["Japan"]);
  });

  it("dibatasi supaya menu tidak jadi daftar raksasa", () => {
    const videos = Array.from({ length: 30 }, (_, i) =>
      film({ id: `v${i}`, country: `Negara${i}` }),
    );
    expect(opsiNegaraGabungan([], videos)).toHaveLength(BATAS_MENU_NEGARA);
  });

  it("katalog tanpa negara sama sekali menghasilkan daftar kosong", () => {
    expect(opsiNegaraGabungan([drama()], [film()])).toEqual([]);
  });
});

// ---------------------------------------------------------------------------
// Penjaga CHIP BERANDA — owner 2026-11-29. Ia menunjuk baris chip di atas
// beranda (*"bagian ini yang dirubah"*) dan meminta seksi di bawahnya
// dikembalikan apa adanya. Yang berubah: HASIL KLIK tiap chip.
//
// ⚠️ KENAPA WAJIB JADI TES: dua cacat yang diperbaiki di sini keduanya SENYAP —
// penyaringnya tetap tergambar, tetap bisa diklik, dan tetap memulangkan
// halaman penuh. Yang salah cuma ISINYA, dan itu hanya ketahuan kalau ada
// manusia yang menghitung hasilnya satu per satu.
// ---------------------------------------------------------------------------
describe("penyaring RATING kini berlaku untuk film (owner 2026-11-29)", () => {
  // 🪤 Sampai hari itu `saringFilm` sengaja MELEWATI `minRating`, dengan alasan
  // tertulis "datanya memang tidak ada". Alasan itu basi: diukur di kolam
  // produksi 2026-11-29, 552 dari 634 film PUNYA rating. Akibatnya bar filter
  // bertuliskan "IMDb >= 7.0" membohongi penonton — 34 drama tersaring, 554
  // film lewat begitu saja, dan filmlah yang memenuhi layar.
  const daftar = [
    film({ id: "tinggi", rating: "8.2" }),
    film({ id: "pas", rating: "7.0" }),
    film({ id: "rendah", rating: "5.9" }),
    film({ id: "kosong", rating: null }),
  ];

  it("ambang 7 membuang film di bawahnya", () => {
    expect(saringFilm(daftar, { minRating: "7" }).map((v) => v.id)).toEqual([
      "tinggi",
      "pas",
    ]);
  });

  it("film TANPA rating tidak lolos saat ambangnya aktif", () => {
    // Tanpa angka, tak ada dasar apa pun untuk menyebutnya memenuhi "IMDb >= 7".
    expect(
      saringFilm(daftar, { minRating: "8" }).map((v) => v.id),
      "film tanpa rating ikut lolos — chip mengaku menyaring padahal tidak",
    ).toEqual(["tinggi"]);
  });

  it('tanpa ambang ("all"), nol film terbuang — perilaku lama utuh', () => {
    expect(saringFilm(daftar, {})).toHaveLength(4);
    expect(saringFilm(daftar, { minRating: "all" })).toHaveLength(4);
  });
});

describe("penyaring TAHUN menerima rentang, bukan cuma satu angka", () => {
  const daftar = [
    film({ id: "th2026", year: "2026" }),
    film({ id: "th2025", year: "2025" }),
    film({ id: "th2019", year: "2019" }),
    film({ id: "rentang", year: "2025–2027" }),
    film({ id: "tanpa", year: null }),
  ];

  it('"2025-2026" memuat kedua ujungnya dan membuang yang lain', () => {
    expect(saringFilm(daftar, { year: "2025-2026" }).map((v) => v.id)).toEqual([
      "th2026",
      "th2025",
      // Tahun yang tersimpan sebagai RENTANG dibaca dari angka pertamanya
      // (2025) — sembilan film produksi menyimpannya begitu.
      "rentang",
    ]);
  });

  it("satu angka tetap cocok-persis — tautan lama tidak berubah artinya", () => {
    expect(saringFilm(daftar, { year: "2019" }).map((v) => v.id)).toEqual([
      "th2019",
    ]);
  });

  it("film tanpa tahun tidak lolos saat penyaring tahun aktif", () => {
    // Meloloskannya berarti daftar "tahun 2026-2025" ikut memuat judul yang
    // tahunnya tak pernah diketahui siapa pun.
    expect(saringFilm(daftar, { year: "2025-2026" }).map((v) => v.id)).not.toContain(
      "tanpa",
    );
  });
});
