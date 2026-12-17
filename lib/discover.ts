import type { Category, Drama } from "./types";
import { CATEGORIES, isMovie } from "./types";
import { parseViews } from "./format";
import { diawaliKetikan } from "./pencarian";
import { namaKanonik } from "./negara";

export const SORT_OPTIONS = [
  { value: "relevance", label: "Paling sesuai" },
  { value: "terbaru", label: "Terbaru Ditambah" },
  { value: "populer", label: "Paling Banyak Ditonton" },
  { value: "rating", label: "Rating Tertinggi" },
  { value: "year", label: "Tahun Terbaru" },
  { value: "episodes", label: "Episode Terbanyak" },
  { value: "title", label: "A-Z" },
] as const;

export type SortBy = (typeof SORT_OPTIONS)[number]["value"];

export function parseSort(value: string | null): SortBy {
  const found = SORT_OPTIONS.find((o) => o.value === value);
  return found ? found.value : "relevance";
}

export type RatingKey = "all" | "7" | "8" | "9";

export const RATING_OPTIONS: { value: RatingKey; label: string }[] = [
  { value: "all", label: "Semua rating" },
  { value: "7", label: "IMDb ≥ 7.0" },
  { value: "8", label: "IMDb ≥ 8.0" },
  { value: "9", label: "IMDb ≥ 9.0" },
];

// --- Penyaring tambahan (dipakai menu navigasi gaya situs katalog) ---------
// Semuanya memakai field yang BENAR-BENAR ada di `Drama`. Yang TIDAK ada di
// sini: kualitas video (BLURAY/HD/CAM) — DramaKu memang tidak menyimpannya,
// jadi menyediakan penyaringnya cuma akan berbohong ke penonton.

/** Jenis tayangan. "all" = tidak menyaring (perilaku lama). */
export type KindKey = "all" | "series" | "movie";
/** Status penayangan, huruf kecil supaya aman jadi isi alamat URL. */
export type StatusKey = "all" | "ongoing" | "completed";
/** Cara membuka episode: gratis, atau perlu koin (`premium`). */
export type AksesKey = "all" | "gratis" | "koin";
/** Ketersediaan subtitle. Nilainya = kode bahasa di `Drama.subtitles`. */
export type SubKey = "all" | "id";

/**
 * Kolom `country` datang dari OMDb sebagai DAFTAR GABUNGAN dipisah koma
 * ("United States, Canada, United Kingdom"), bukan satu negara. Satu-satunya
 * tempat yang memecahnya — dipakai penyaring DAN penyusun menu, supaya
 * keduanya tak pernah memecah dengan aturan berbeda.
 */
/**
 * Pecah nilai gabungan OMDb ("Action, Drama, History") jadi daftar bersih.
 *
 * Di-export sejak 2026-10-31: penyaring FILM (lib/film-jelajah.ts) butuh aturan
 * yang SAMA PERSIS. Menyalinnya ke sana berarti dua aturan pemecah yang bisa
 * menyimpang diam-diam — dan kalau menyimpang, gejalanya cuma "klik genre tidak
 * memunculkan apa-apa", tanpa satu pun error.
 */
export function pecahDaftar(nilai: string | null | undefined): string[] {
  return (nilai ?? "")
    .split(",")
    .map((x) => x.trim())
    .filter(Boolean);
}

export function negaraDari(drama: Drama): string[] {
  return pecahDaftar(drama.country);
}

/**
 * Kolom `genre` juga datang dari OMDb sebagai DAFTAR GABUNGAN dipisah koma
 * ("Action, Adventure, Comedy") — aturannya persis sama dengan `country` di
 * atas, jadi bentuk fungsinya sengaja dibuat kembar.
 *
 * KENAPA ini terpisah dari `category`: `category` adalah kategori kurasi
 * DramaKu (Romance · Tycoon · Harem · …) yang dipilih admin, sedangkan `genre`
 * adalah genre sinema dari OMDb (Horror · Sci-Fi · Thriller · …). Keduanya
 * SENGAJA tidak disatukan — menimpa salah satunya akan menghapus arti yang
 * satunya lagi (lib/types.ts:79).
 */
export function genreDari(drama: Drama): string[] {
  return pecahDaftar(drama.genre);
}

export function parseKind(value?: string | null): KindKey {
  return value === "series" || value === "movie" ? value : "all";
}

export function parseStatusKey(value?: string | null): StatusKey {
  return value === "ongoing" || value === "completed" ? value : "all";
}

export function parseAkses(value?: string | null): AksesKey {
  return value === "gratis" || value === "koin" ? value : "all";
}

export function parseSub(value?: string | null): SubKey {
  return value === "id" ? value : "all";
}

/** Negara tidak punya daftar tetap (datanya teks bebas dari OMDb). */
export function parseNegara(value?: string | null): string {
  const bersih = value?.trim();
  return bersih ? bersih : "all";
}

/** Genre sinema tidak punya daftar tetap (datanya teks bebas dari OMDb). */
export function parseGenre(value?: string | null): string {
  const bersih = value?.trim();
  return bersih ? bersih : "all";
}

export function parseImdb(value?: string | null): number {
  if (!value) return 0;
  const n = Number(value);
  return Number.isFinite(n) && n >= 0 ? n : 0;
}

// --- Penyaring TAHUN: satu angka, atau RENTANG -----------------------------
// Owner 2026-11-29 meminta chip "Kualitas Terbaik" membatasi hasilnya ke
// *"tahun 2026 sampai 2025"*. Sampai hari itu penyaring tahun cuma
// cocok-PERSIS (`d.year === year`), jadi rentang mustahil ditulis di alamat.
//
// Yang dipilih: perluas kunci alamat `year` yang SUDAH ADA supaya menerima
// "2025-2026" — bukan menambah kunci baru. Alasannya satu kunci = satu arti:
// kunci kedua ("tahunDari"/"tahunSampai") berarti dua tempat yang bisa saling
// bertentangan, dan menu, bar filter, serta chip harus tahu kapan memakai yang
// mana. Satu angka tetap berlaku apa adanya, jadi seluruh tautan lama utuh.

/**
 * Tahun sebagai angka dari teks bebas. Mengambil kelompok 4 angka PERTAMA,
 * bukan menuntut teksnya persis 4 angka.
 *
 * Terukur di kolam film produksi 2026-11-29: sembilan judul menyimpan RENTANG
 * ("2025–", "2024–2027", "2014–2026"). Pembacaan yang menuntut 4 angka persis
 * membuang kesembilannya diam-diam — dan yang tahun awalnya 2025 justru yang
 * paling berhak lolos penyaring "dua tahun terbaru".
 */
export function tahunAngka(nilai: string | null | undefined): number | null {
  const cocok = /\d{4}/.exec(nilai ?? "");
  return cocok ? Number(cocok[0]) : null;
}

/**
 * Apakah sebuah tahun data lolos nilai penyaring `year`.
 *
 * Nilai penyaring yang dikenal:
 *   - "all" / kosong → semua lolos;
 *   - "2026"         → cocok-persis, perilaku lama, tak berubah sedikit pun;
 *   - "2025-2026"    → RENTANG, kedua ujungnya IKUT (urutan ujung bebas).
 *
 * SATU fungsi dipakai katalog drama DAN daftar film (lib/film-jelajah.ts).
 * Kalau masing-masing menulis aturannya sendiri, keduanya bisa menyimpang dan
 * gejalanya cuma "satu daftar ikut tersaring, satunya tidak" — tanpa error.
 */
export function cocokTahun(
  nilaiFilter: string | null | undefined,
  tahunData: string | null | undefined,
): boolean {
  const f = (nilaiFilter ?? "").trim();
  if (!f || f === "all") return true;

  const ujung = f.match(/\d{4}/g);
  const th = tahunAngka(tahunData);
  // Data tanpa tahun TIDAK lolos saat penyaringnya aktif: menganggapnya lolos
  // berarti seksi "tahun 2026-2025" ikut memuat judul yang tahunnya tak pernah
  // diketahui siapa pun (§2.2).
  if (th === null) return false;
  if (!ujung || ujung.length === 0) return false;
  if (ujung.length === 1) return th === Number(ujung[0]);

  const a = Number(ujung[0]);
  const b = Number(ujung[1]);
  return th >= Math.min(a, b) && th <= Math.max(a, b);
}

/**
 * Nilai penyaring `year` untuk "`berapa` tahun rilis TERBARU yang ada di
 * daftar" — mis. "2025-2026". `null` = daftarnya tak punya tahun sama sekali.
 *
 * ⚠️ DIHITUNG, bukan diketik tetap. Chip "Kualitas Terbaik" yang membawa
 * `year=2025-2026` mati-matian akan jadi bohong sendiri begitu katalog berisi
 * judul 2027, dan tak ada satu pun error yang memberi tahu — peringatan yang
 * sama sudah tertulis di `tahunTerbaru` (lib/tab-katalog.ts).
 *
 * ⚠️ Mengambil tahun-tahun TERATAS yang BENAR-BENAR ADA ISINYA, bukan "tahun
 * tertinggi dikurangi satu". Bedanya terasa saat ada satu judul yang tahunnya
 * salah ketik: dengan pengurangan, satu film bertahun 2030 menggeser jendela ke
 * 2029-2030 dan chipnya memulangkan 1 judul; dengan cara ini jendelanya jadi
 * 2026 & 2030 dan isinya tetap ratusan judul.
 */
export function rentangTahunTerbaru(
  daftar: readonly { year?: string | null }[],
  berapa: number,
): string | null {
  const batas = Number.isFinite(berapa) ? Math.max(0, Math.floor(berapa)) : 0;
  if (batas === 0) return null;
  const ada = new Set<number>();
  for (const d of daftar) {
    const th = tahunAngka(d.year);
    if (th !== null) ada.add(th);
  }
  const dipakai = [...ada].sort((a, b) => b - a).slice(0, batas);
  if (dipakai.length === 0) return null;
  // Satu tahun saja → tulis satu angka, bukan "2026-2026": alamatnya lebih
  // mudah dibaca dan artinya persis sama.
  const min = Math.min(...dipakai);
  const max = Math.max(...dipakai);
  return min === max ? String(max) : `${min}-${max}`;
}

export function getYearOptions(dramas: Drama[]): string[] {
  const set = new Set<string>();
  for (const d of dramas) {
    if (d.year) set.add(d.year);
  }
  return Array.from(set).sort((a, b) => Number(b) - Number(a));
}

/**
 * Negara yang BENAR-BENAR punya isi di katalog, urut dari yang terbanyak.
 * Sejajar dengan `availableGenres` di lib/beranda-catalog.ts.
 */
// ⚠️ TIDAK LAGI DIPAKAI menu Negara sejak 2026-10-31 — penggantinya
// `opsiNegaraGabungan` (lib/film-jelajah.ts), yang ikut menghitung katalog FILM.
// Dipertahankan karena bentuknya sejajar dengan `getGenreOptions` di bawah dan
// masih dipakai tes; JANGAN dipakai lagi untuk membangun menu — hasilnya cuma
// negara dari katalog drama, dan di sana hanya 1 dari 40 judul punya negara.
export function getCountryOptions(dramas: Drama[]): string[] {
  const jumlah = new Map<string, number>();
  for (const d of dramas) {
    for (const n of negaraDari(d)) jumlah.set(n, (jumlah.get(n) ?? 0) + 1);
  }
  return [...jumlah.entries()]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], "id"))
    .map(([negara]) => negara);
}

/**
 * Genre sinema yang BENAR-BENAR punya isi di katalog, urut dari yang terbanyak.
 * Sejajar dengan `getCountryOptions` di atas & `availableGenres` di
 * lib/beranda-catalog.ts — satu aturan yang sama di tiga tempat.
 */
export function getGenreOptions(dramas: Drama[]): string[] {
  const jumlah = new Map<string, number>();
  for (const d of dramas) {
    for (const g of genreDari(d)) jumlah.set(g, (jumlah.get(g) ?? 0) + 1);
  }
  return [...jumlah.entries()]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], "id"))
    .map(([genre]) => genre);
}

export type FilterDramaOptions = {
  query?: string;
  category?: Category;
  year?: string;
  minRating?: RatingKey;
  sortBy?: SortBy;
  /** Penyaring tambahan; semuanya default "all" = tidak menyaring apa pun. */
  kind?: KindKey;
  status?: StatusKey;
  akses?: AksesKey;
  sub?: SubKey;
  /** Nama SATU negara; dicocokkan ke daftar gabungan lewat `negaraDari`. */
  negara?: string;
  /** SATU genre sinema OMDb; dicocokkan lewat `genreDari`. Bukan `category`. */
  genre?: string;
};

// --- Pencocok satu-satu, dipisah supaya `filterAndSortDramas` tetap terbaca
// sebagai daftar syarat, bukan tumpukan operator ternary. -------------------

function cocokKind(d: Drama, kind: KindKey): boolean {
  if (kind === "all") return true;
  // Judul lama tanpa `kind` = serial (lihat catatan di lib/types.ts), jadi
  // "series" ikut menangkapnya — kalau tidak, filter Serial akan memulangkan
  // nol judul di katalog lama.
  return kind === "movie" ? isMovie(d) : !isMovie(d);
}

function cocokStatus(d: Drama, status: StatusKey): boolean {
  if (status === "all") return true;
  return status === "completed"
    ? d.status === "Completed"
    : d.status === "Ongoing";
}

function cocokAkses(d: Drama, akses: AksesKey): boolean {
  if (akses === "all") return true;
  return akses === "koin" ? Boolean(d.premium) : !d.premium;
}

function cocokSub(d: Drama, sub: SubKey): boolean {
  if (sub === "all") return true;
  return Boolean(d.subtitles?.includes(sub));
}

function cocokNegara(d: Drama, negara: string): boolean {
  if (negara === "all") return true;
  // Dibandingkan lewat `namaKanonik`, BUKAN apa adanya: katalog memuat "USA"
  // dan "United States" untuk negara yang sama (owner 2026-11-25). Tanpa ini,
  // mengklik "Amerika" menyembunyikan separuh judulnya — tanpa satu pun error,
  // cuma daftar yang diam-diam tidak lengkap.
  const dicari = namaKanonik(negara);
  return negaraDari(d).some((n) => namaKanonik(n) === dicari);
}

function cocokGenre(d: Drama, genre: string): boolean {
  if (genre === "all") return true;
  const daftar = genreDari(d);
  const dicari = genre.toLowerCase();
  return (daftar.length ? daftar : [d.category]).some((g) => g.toLowerCase() === dicari);
}

export function filterAndSortDramas(
  dramas: Drama[],
  options: FilterDramaOptions = {},
): Drama[] {
  const {
    query = "",
    category = "Semua",
    year = "all",
    minRating = "all",
    sortBy = "relevance",
    kind = "all",
    status = "all",
    akses = "all",
    sub = "all",
    negara = "all",
    genre = "all",
  } = options;

  // Ketikan tak lagi dipecah jadi kata-kata di sini: sejak pencarian
  // diseragamkan jadi "judul harus DIAWALI ketikan" (owner 2026-11-13),
  // yang dibandingkan adalah ketikan UTUH dengan awal judul — memecahnya
  // justru menghapus informasi urutan yang kini menentukan.
  const ketikan = query ?? "";
  const ratingThreshold = minRating === "all" ? 0 : Number(minRating);

  let result = dramas.filter((d) => {
    const matchCat = category === "Semua" ? true : d.category === category;
    // `cocokTahun` menerima satu angka MAUPUN rentang ("2025-2026"); satu
    // angka berperilaku persis seperti sebelumnya.
    const matchYear = cocokTahun(year, d.year);
    const matchRating =
      ratingThreshold === 0
        ? true
        : parseImdb(d.imdbRating) >= ratingThreshold;
    // ⚠️ DIPERSEMPIT JADI JUDUL SAJA — owner 2026-11-13: "begitu ketik ro,
    // yang muncul pun harus ro dan berlaku di semua search".
    //
    // Sebelumnya ikut mencari di `category`, `labelGenre(category)`, dan
    // `synopsis`. Niatnya baik, akibatnya tidak: ketiganya TIDAK TAMPIL di
    // kartu hasil, jadi penonton melihat deretan judul yang sama sekali tak
    // terlihat nyambung dengan ketikannya. Diukur pada katalog produksi
    // 2026-11-13 — mengetik "ro" memulangkan 12 judul dan NOL di antaranya
    // punya "ro" di judulnya; semuanya ikut lewat sinopsis.
    //
    // Sekaligus menutup ketidakcocokan yang sudah lama ada: daftar saran
    // saat mengetik (lib/saran-cari.ts) SELAMA INI cuma mencari judul. Jadi
    // penonton melihat 3 saran, menekan Enter, lalu mendapat 12 hasil yang
    // berbeda — tanpa cara menebak mana yang benar. Sekarang keduanya
    // memakai dasar yang sama.
    //
    // Yang HILANG, dan ini disengaja: mengetik "Aksi" tak lagi memulangkan
    // seluruh film berkategori Action. Penyaring genre tidak ikut hilang —
    // ia pindah ke tempat yang memang untuk itu: dropdown Genre di bar
    // penyaring dan menu katalog, yang hasilnya bisa dilihat penonton
    // sebagai pilihan aktif, bukan tebak-tebakan di kotak cari.
    const matchQ = diawaliKetikan(ketikan, d.title);
    return (
      matchCat &&
      matchYear &&
      matchRating &&
      matchQ &&
      cocokKind(d, kind) &&
      cocokStatus(d, status) &&
      cocokAkses(d, akses) &&
      cocokSub(d, sub) &&
      cocokNegara(d, negara) &&
      cocokGenre(d, genre)
    );
  });

  switch (sortBy) {
    // Katalog datang urut `sort_index` naik dan judul BARU ditaruh di ujung
    // (lib/dramas.ts `upsertDrama`), jadi yang paling belakang = paling baru.
    // Nama & artinya sengaja sama dengan `sortCatalog` di lib/beranda-catalog.ts.
    case "terbaru":
      result = result.slice().reverse();
      break;
    case "populer":
      result = result.slice().sort((a, b) => {
        const va = parseViews(a.views);
        const vb = parseViews(b.views);
        if (vb !== va) return vb - va;
        return a.title.localeCompare(b.title);
      });
      break;
    case "rating":
      result = result.slice().sort((a, b) => {
        const ra = parseImdb(a.imdbRating);
        const rb = parseImdb(b.imdbRating);
        if (rb !== ra) return rb - ra;
        return b.views.localeCompare(a.views);
      });
      break;
    case "year":
      result = result.slice().sort((a, b) => {
        const ya = Number(a.year) || 0;
        const yb = Number(b.year) || 0;
        if (yb !== ya) return yb - ya;
        return a.title.localeCompare(b.title);
      });
      break;
    case "episodes":
      result = result.slice().sort((a, b) => {
        if (b.episodes !== a.episodes) return b.episodes - a.episodes;
        return a.title.localeCompare(b.title);
      });
      break;
    case "title":
      result = result.slice().sort((a, b) => a.title.localeCompare(b.title));
      break;
    default:
      // relevance = urutan asli dari server
      break;
  }

  return result;
}

// =====================  PENYARING <-> ALAMAT URL  ========================
// SATU tempat yang memutuskan nama parameter alamat ("?kind=movie") dan
// artinya. Dipakai bersama oleh halaman /discover DAN penyusun menu
// (lib/nav-katalog.ts) — kalau dua pihak menuliskannya sendiri-sendiri, menu
// bisa mengirim "?negara=" sementara halaman membaca "?country=", dan tautannya
// mati TANPA pesan error.

/** Penyaring katalog memakai nama KUNCI ALAMAT, bukan nama field internal. */
export type CatalogFilter = {
  q: string;
  cat: Category;
  year: string;
  rating: RatingKey;
  sort: SortBy;
  kind: KindKey;
  status: StatusKey;
  akses: AksesKey;
  sub: SubKey;
  negara: string;
  genre: string;
};

/** Nilai "tidak menyaring apa-apa" — nilai inilah yang DIHAPUS dari alamat. */
export const FILTER_KOSONG: CatalogFilter = {
  q: "",
  cat: "Semua",
  year: "all",
  rating: "all",
  sort: "relevance",
  kind: "all",
  status: "all",
  akses: "all",
  sub: "all",
  negara: "all",
  genre: "all",
};

function parseCategory(value?: string | null): Category {
  if (!value) return "Semua";
  return CATEGORIES.includes(value as Category) ? (value as Category) : "Semua";
}

function parseRatingKey(value?: string | null): RatingKey {
  return value === "7" || value === "8" || value === "9" ? value : "all";
}

/**
 * Alamat URL -> penyaring. Nilai asing (mis. `?kind=abcd` yang diketik sendiri)
 * jatuh ke "all", bukan menghasilkan grid kosong tanpa penjelasan.
 */
export function bacaFilter(sp: URLSearchParams | null): CatalogFilter {
  return {
    q: sp?.get("q") ?? "",
    cat: parseCategory(sp?.get("cat")),
    year: sp?.get("year") ?? "all",
    rating: parseRatingKey(sp?.get("rating")),
    sort: parseSort(sp?.get("sort") ?? null),
    kind: parseKind(sp?.get("kind")),
    status: parseStatusKey(sp?.get("status")),
    akses: parseAkses(sp?.get("akses")),
    sub: parseSub(sp?.get("sub")),
    negara: parseNegara(sp?.get("negara")),
    genre: parseGenre(sp?.get("genre")),
  };
}

/**
 * Penyaring -> potongan alamat. Nilai yang sama dengan FILTER_KOSONG dibuang
 * supaya alamat yang dibagikan tetap pendek dan terbaca.
 */
export function tulisFilter(f: CatalogFilter): string {
  const params = new URLSearchParams();
  for (const kunci of Object.keys(FILTER_KOSONG) as (keyof CatalogFilter)[]) {
    const nilai = f[kunci];
    if (nilai && nilai !== FILTER_KOSONG[kunci]) params.set(kunci, nilai);
  }
  return params.toString();
}

/** Penyaring -> argumen `filterAndSortDramas`. Sekadar ganti nama, tanpa logika. */
export function filterOptions(f: CatalogFilter): FilterDramaOptions {
  return {
    query: f.q,
    category: f.cat,
    year: f.year,
    minRating: f.rating,
    sortBy: f.sort,
    kind: f.kind,
    status: f.status,
    akses: f.akses,
    sub: f.sub,
    negara: f.negara,
    genre: f.genre,
  };
}

/** Jalan pintas: alamat -> daftar drama tersaring. Dipakai tes & pemanggil sederhana. */
export function filterDariUrl(dramas: Drama[], sp: URLSearchParams | null): Drama[] {
  return filterAndSortDramas(dramas, filterOptions(bacaFilter(sp)));
}
