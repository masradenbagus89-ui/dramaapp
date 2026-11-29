// -------------------------------------------------------------------------
// TAB KATALOG halaman depan — deret tab gaya situs streaming katalog
// (TERBARU · SERIES UNGGULAN · SERIES UPDATE · TERPOPULER · REKOMENDASI · <tahun>).
//
// Semua fungsi MURNI (tanpa DOM, tanpa jaringan) supaya bisa diuji tanpa browser
// — tests/tab-katalog.test.ts.
//
// ATURAN YANG MENENTUKAN BENTUK BERKAS INI (pelajaran 2026-09-21 yang sudah
// tercatat di project): TIAP TAB WAJIB BENAR-BENAR MENYARING. Tab yang isinya
// sama persis dengan tab sebelah terbaca seperti tombol rusak — lebih
// menyesatkan daripada tab yang tidak ada. Karena itu tiap definisi di bawah
// dipilih dari data yang MEMANG ADA di katalog, bukan dari nama tabnya saja.
//
// PENANDA OWNER MENANG ATAS TEBAKAN OTOMATIS (keputusan owner 2026-09-22):
// dua tab memakai pola "pakai penanda owner kalau ada, kalau belum ada jatuh ke
// hitungan otomatis". Jadi tabnya berisi sejak hari pertama, DAN makin akurat
// begitu owner mulai menandai drama di panel admin — tanpa perlu ganti kode.
// -------------------------------------------------------------------------
import type { Drama } from "./types";
import { isMovie } from "./types";
import { sortCatalog } from "./beranda-catalog";
import { parseRating, parseViews } from "./format";

export type TabKey =
  | "terbaru"
  | "unggulan"
  | "update"
  | "terpopuler"
  | "rekomendasi"
  | "tahun";

/** Berapa poster yang tampil di baris geser sebuah tab (sebelum "SEMUA" ditekan). */
export const TAB_ROW_ITEMS = 14;

/**
 * Berapa poster yang tampil di SATU SEKSI GRID halaman depan (owner 2026-10-09,
 * menyamakan dengan situs katalog pembanding).
 *
 * 20 dipilih supaya seksinya mengisi DUA baris penuh di layar desktop umum —
 * pada 1920px grid memuat ~10 kolom (lihat GRID_CLASS di components/beranda/
 * shell.ts). Satu baris terasa seperti baris geser yang lama; tiga baris
 * mendorong seksi berikutnya keluar layar sebelum penonton tahu ada seksi lain.
 *
 * Lebih besar dari TAB_ROW_ITEMS di atas dengan sengaja: baris geser dibatasi
 * oleh lebar layar, grid tidak.
 */
export const TAB_GRID_ITEMS = 20;

export type TabKatalog = {
  key: TabKey;
  /** Tulisan di tombol tab. */
  label: string;
  /** Judul bagian di bawah deret tab (mis. "Terbaru Ditambahkan"). */
  judul: string;
  /** Kalimat sebaris yang menjelaskan isi tab ini ke penonton awam. */
  keterangan: string;
};

/**
 * Tahun paling baru yang BENAR-BENAR ada di katalog — dipakai sebagai label tab
 * terakhir. Dihitung, bukan ditulis tetap: tab bertuliskan "2026" akan menjadi
 * bohong sendiri begitu katalog berisi judul 2027, dan tak ada error yang
 * memberi tahu. `null` = katalog belum punya tahun sama sekali → tab tahun tidak
 * digambar (lebih baik tak ada tab daripada tab kosong).
 */
export function tahunTerbaru(dramas: Drama[]): string | null {
  const tahun = dramas
    .map((d) => d.year?.trim())
    .filter((t): t is string => Boolean(t && /^\d{4}$/.test(t)));
  return tahun.length ? tahun.sort().at(-1)! : null;
}

/**
 * Susunan tab. Tab tahun hanya ikut kalau katalog punya tahun — lihat alasannya
 * di `tahunTerbaru`.
 */
/**
 * Judul bagian = NAMA TAB-nya, cuma diubah dari huruf besar semua jadi kapital
 * di awal kata. "SERIES UNGGULAN" → "Series Unggulan".
 *
 * ⚠️ DIHITUNG, bukan diketik ulang (owner 2026-09-26: "nama seperti series
 * unggulan harus sama dengan yang dibawah juga"). Sebelumnya keduanya ditulis
 * terpisah dan sudah menyimpang di EMPAT dari enam tab — tab "TERBARU"
 * berjudul "Terbaru Ditambahkan", "TERPOPULER" berjudul "Paling Banyak
 * Ditonton", dan seterusnya. Penonton mengklik satu nama lalu mendarat di
 * nama lain, dan mengira tabnya salah. Dengan diturunkan seperti ini, dua
 * nama itu MUSTAHIL berbeda lagi.
 *
 * Angka lewat apa adanya: "2024" tidak punya huruf untuk dikapitalkan.
 */
export function judulDariLabel(label: string): string {
  return label
    .toLowerCase()
    .split(" ")
    .map((kata) => (kata ? kata[0].toUpperCase() + kata.slice(1) : kata))
    .join(" ");
}

export function daftarTab(dramas: Drama[]): TabKatalog[] {
  /** Keterangan tetap menjelaskan isinya — yang WAJIB sama cuma judulnya. */
  const buat = (
    key: TabKey,
    label: string,
    keterangan: string,
  ): TabKatalog => ({ key, label, judul: judulDariLabel(label), keterangan });

  const tab: TabKatalog[] = [
    // "SERIES" di depan sejak 2026-10-10 (owner): di halaman depan tab ini
    // bersebelahan dengan seksi "Film Terbaru", dan dua judul bernama "Terbaru"
    // berurutan terbaca seperti daftar yang sama tercetak dua kali. Yang diubah
    // LABEL-nya, bukan judul seksinya — judul diturunkan dari label (lihat
    // judulDariLabel di atas), jadi keduanya tetap mustahil menyimpang.
    buat(
      "terbaru",
      // ⚠️ NAMA INI SUDAH TIGA KALI BERGANTI, SELALU ATAS PERMINTAAN OWNER:
      // "SERIES TERBARU" → "NONTON BARENG" (2026-11-24) → "TOP BULAN INI"
      // (2026-11-28, owner menyebut susunan lengkap kelima seksi beranda).
      // Yang berganti SELALU cuma namanya — isinya tetap "judul terbaru masuk
      // katalog", disaring jadi film di beranda (lihat SEKSI_BERISI_FILM).
      //
      // ❓ BATAS JUJUR yang sudah disampaikan ke owner: "TOP BULAN INI"
      // menyiratkan PERINGKAT bulan berjalan, sementara isinya sebenarnya
      // jendela kedua kolam film terbaru — tidak ada data "ditonton bulan
      // ini" di penyedia luar maupun katalog. Nama pilihan owner tetap
      // dipakai; kalau kelak diminta isinya benar-benar peringkat, yang perlu
      // ditambah lebih dulu adalah sumber datanya, bukan urutannya.
      //
      // `key` TIDAK ikut berganti: ia kunci alamat `/katalog?tab=terbaru`
      // yang sudah dipakai tautan menu "Series" di bar atas.
      "TOP BULAN INI",
      // Keterangan sengaja TETAP "judul", bukan "serial": isi tab ini belum
      // disaring serial-saja, jadi 1 drama ber-kind "movie" di katalog masih
      // ikut. Menulis "serial" di sini = janji yang tidak ditepati datanya.
      "Judul yang paling baru masuk katalog Layarindo.",
    ),
    buat("unggulan", "SERIES UNGGULAN", "Serial pilihan — ditandai sendiri oleh admin."),
    // ⚠️ DIGANTI dari "SERIES UPDATE" (owner 2026-11-24), nama saja. Isinya
    // tetap serial yang episodenya masih bertambah — bukan disaring per
    // negara Asia. Kalau suatu hari diminta benar-benar menyaring Asia,
    // syaratnya kolom `country` terisi, dan per 2026-11-24 itu NOL serial.
    buat("update", "DRAMA ASIA", "Serial yang episodenya masih bertambah."),
    buat("terpopuler", "TERPOPULER", "Diurutkan dari jumlah penonton terbanyak."),
    buat("rekomendasi", "REKOMENDASI", "Diurutkan dari rating tertinggi."),
  ];

  const th = tahunTerbaru(dramas);
  if (th) {
    tab.push(buat("tahun", th, `Judul yang tahun tayangnya ${th}.`));
  }
  return tab;
}

/** Tab yang dipakai kalau alamat belum menyebut apa-apa. */
export const TAB_BAWAAN: TabKey = "terbaru";

/**
 * Penanda baris FILM di urutan seksi halaman depan. Bukan sebuah tab — isinya
 * datang dari penyedia video luar, bukan dari katalog drama — tapi ia ikut
 * diurutkan bersama, jadi ia butuh tempat di daftar yang sama.
 */
export const SEKSI_FILM = "__film__" as const;

/**
 * Penanda baris "KUALITAS TERBAIK" di urutan seksi halaman depan (owner
 * 2026-11-29, seksi nomor 1 dari empat yang ia daftar).
 *
 * KENAPA PENANDA SENDIRI, BUKAN `TabKey` BARU — dan ini keputusan yang mencegah
 * halaman rusak, bukan selera: tiap `TabKey` otomatis ikut `daftarTab()`, jadi
 * ia akan melahirkan tombol tab baru DAN alamat `/katalog?tab=kualitas` yang
 * isinya DRAMA. Terukur di katalog produksi 2026-11-29: dari 40 drama hanya
 * **4** yang bertahun 2025/2026 — halaman katalog itu akan menampilkan 4 kartu
 * dan terbaca seperti daftar yang rusak. Sebagai penanda seksi (pola yang sama
 * dengan `SEKSI_FILM` di atas), isinya datang dari kolam FILM dan `/katalog`
 * nol tersentuh.
 */
export const SEKSI_KUALITAS = "__kualitas__" as const;

/**
 * Judul seksi "Kualitas Terbaik" di layar.
 *
 * Ditulis sekali di sini — sebelah urutan seksinya — supaya judul yang dilihat
 * penonton dan daftar yang menentukan posisinya tinggal di satu berkas, sama
 * seperti judul tab yang diturunkan dari labelnya (`judulDariLabel`).
 */
export const JUDUL_SEKSI_KUALITAS = "Kualitas Terbaik";

/**
 * URUTAN SEKSI HALAMAN DEPAN — owner 2026-11-29, empat seksi yang ia daftar
 * bernomor: **1. Kualitas Terbaik · 2. Update Terbaru · 3. Terpopuler ·
 * 4. Rekomendasi**.
 *
 * Susunan yang digantikan (owner 2026-11-28): Film Terbaru · Drama Asia ·
 * Terpopuler · Rekomendasi. Jadi yang berubah: satu seksi BARU di puncak,
 * "Film Terbaru" berganti nama jadi "Update Terbaru" (lib/beranda-video.ts),
 * dan "Drama Asia" keluar.
 *
 * ⚠️ "DRAMA ASIA" KELUAR, DAN AKIBATNYA PERLU DIKETAHUI SESI BERIKUTNYA.
 * Daftar owner tepat empat seksi dan nama itu tak ada di sana. Akibatnya dari
 * 40 drama katalog, yang tampil di beranda hanya lewat "Terpopuler" (20 kartu).
 * Dramanya TIDAK hilang dari situs — `/katalog` tetap memuat semuanya, dan tab
 * "update" tetap hidup di `daftarTab`. Yang dicabut cuma seksinya dari beranda.
 *
 * ⚠️ Serial Playly PINDAH RUMAH ikut keputusan ini. Dulu ia numpang di seksi
 * "Drama Asia" (`KUNCI_SEKSI_DRAMA`); sekarang di "Update Terbaru". Tanpa
 * pemindahan itu ia tak punya tempat sama sekali — nol efek hari ini (terukur
 * 2026-11-29: nol dari 623 video ditandai serial), tapi begitu owner menandai
 * video pertamanya, judulnya akan hilang tanpa satu pun error.
 *
 * ⚠️ `filmSeksiTopBulanIni` tetap tak punya seksi yang memanggilnya, dan tetap
 * sengaja TIDAK dihapus — alasannya sama seperti dicatat 2026-11-28: aturan
 * "jendela KEDUA kolam" di dalamnya yang mencegah dua baris film menampilkan
 * judul yang sama, dan nama seksi beranda sudah berganti empat kali dalam enam
 * hari. Menghapusnya berarti menulis ulang aturan itu dari nol kalau diminta
 * kembali.
 *
 * ⚠️ DAFTAR INI JUGA MENENTUKAN APA YANG TIDAK DIGAMBAR. "Series Unggulan",
 * tab tahun ("2026"), tab bawaan "terbaru", dan sekarang "update" sengaja TIDAK
 * ada di sini.
 *
 * ⚠️ YANG DISEMBUNYIKAN HANYA SEKSINYA, bukan tabnya. `daftarTab` tetap utuh
 * dan `parseTab` tetap mengenali "unggulan", "update" & "tahun", sebab tautan
 * menu "Series" di bar atas menunjuk `/katalog?tab=unggulan`. Kalau tabnya ikut
 * dibuang, tautan itu mendarat di daftar yang SALAH tanpa satu pun error —
 * `tabAktif` jatuh diam-diam ke tab pertama.
 *
 * KENAPA DI SINI, bukan di komponennya: judul, keterangan, dan urutan seksi
 * jadi satu berkas. Urutan yang ditulis di komponen akan menyimpang dari
 * daftar tab cepat atau lambat, dan menyimpangnya nol error — cuma beranda
 * yang isinya tak sesuai permintaan owner.
 */
export const URUTAN_SEKSI_BERANDA: readonly (
  | TabKey
  | typeof SEKSI_FILM
  | typeof SEKSI_KUALITAS
)[] = [
  SEKSI_KUALITAS,
  // "Update Terbaru" — judulnya di `JUDUL_BARIS_VIDEO` (lib/beranda-video.ts).
  SEKSI_FILM,
  "terpopuler",
  "rekomendasi",
];

/**
 * Seksi beranda yang isinya FILM, bukan drama (owner 2026-11-24: *"nonton
 * bareng, rekomendasi kamu isi dengan film saja jangan drama lagi"*).
 *
 * ⚠️ Filmnya WAJIB dari penyedia luar, BUKAN hasil menyaring katalog.
 * Terukur di katalog produksi 2026-11-24: dari 41 judul hanya SATU yang
 * ber-`kind: "movie"` ("Meg 2 The Trench"). Menyaring katalog akan
 * menghasilkan dua seksi berisi satu kartu — tampak seperti halaman rusak.
 *
 * Urutannya tetap mengikuti ARTI tiap seksi: "terbaru" memakai urutan bawaan
 * (tahun rilis terbaru lebih dulu), "rekomendasi" diurutkan dari rating.
 */
export const SEKSI_BERISI_FILM: ReadonlySet<TabKey> = new Set<TabKey>([
  "terbaru",
  "rekomendasi",
]);

// 🪦 `KUNCI_SEKSI_DRAMA` ("update" — seksi "Drama Asia") DIHAPUS 2026-11-29.
// Owner mendaftar empat seksi beranda dan nama itu tak ada di sana, jadi tak ada
// lagi "seksi tempat drama bermuara" di halaman depan: drama katalog tampil
// lewat "Terpopuler", dan serial Playly pindah numpang ke "Update Terbaru"
// (lihat peringatan di `URUTAN_SEKSI_BERANDA`). Tab "update" sendiri TETAP hidup
// di `daftarTab` & `parseTab` — `/katalog?tab=update` masih mendarat benar.

export function parseTab(value: string | null | undefined): TabKey {
  const sah: TabKey[] = [
    "terbaru",
    "unggulan",
    "update",
    "terpopuler",
    "rekomendasi",
    "tahun",
  ];
  return sah.find((t) => t === value) ?? TAB_BAWAAN;
}

// ---------------------------------------------------------------- isi tab ---
const serialSaja = (dramas: Drama[]) => dramas.filter((d) => !isMovie(d));

/**
 * Isi satu tab. SELALU memulangkan array baru — mengurutkan array milik
 * pemanggil akan diam-diam mengubah urutan katalog halaman lain.
 *
 * Tiap cabang menyebut penandanya sendiri supaya sesi berikutnya tahu dari mana
 * angkanya datang, bukan menebak dari nama tab.
 */
export function isiTab(dramas: Drama[], tab: TabKey): Drama[] {
  switch (tab) {
    case "unggulan":
      return isiUnggulan(dramas);
    case "update":
      return isiUpdate(dramas);
    case "terpopuler":
      // `views` teks bebas ("1.2M", "780k") — parseViews yang menerjemahkannya.
      return [...dramas].sort((a, b) => parseViews(b.views) - parseViews(a.views));
    case "rekomendasi":
      // Rating dulu, jumlah penonton sebagai pemecah seri. Tanpa pemecah seri,
      // katalog yang ratingnya seragam akan tampil dalam urutan acak yang
      // berubah-ubah tiap render — terlihat seperti daftar yang tak stabil.
      return [...dramas].sort(
        (a, b) =>
          parseRating(b.imdbRating) - parseRating(a.imdbRating) ||
          parseViews(b.views) - parseViews(a.views),
      );
    default:
      return sortCatalog(dramas, "terbaru");
  }
}

/**
 * SERIES UNGGULAN — serial yang DITANDAI unggulan oleh admin (`exclusive`).
 *
 * Kalau admin belum menandai satu pun, jatuh ke serial berbayar koin
 * (`premium`): itu judul yang memang sudah dipilih owner untuk disorot, jadi
 * paling dekat maknanya dengan "unggulan". Kalau itu pun nol, jatuh lagi ke
 * serial terbaru — supaya tabnya TIDAK PERNAH kosong (tab kosong = tombol yang
 * terbaca rusak).
 */
function isiUnggulan(dramas: Drama[]): Drama[] {
  const serial = serialSaja(dramas);
  const ditandai = serial.filter((d) => d.exclusive);
  if (ditandai.length) return sortCatalog(ditandai, "terbaru");
  const berbayar = serial.filter((d) => d.premium);
  return sortCatalog(berbayar.length ? berbayar : serial, "terbaru");
}

/**
 * SERIES UPDATE — serial yang episodenya masih bertambah (`status === "Ongoing"`).
 *
 * Belum ada yang diberi status → jatuh ke serial yang paling baru masuk katalog.
 * Alasannya sama dengan di atas: lebih baik daftar yang masuk akal daripada tab
 * kosong yang terbaca seperti fitur rusak.
 */
function isiUpdate(dramas: Drama[]): Drama[] {
  const serial = serialSaja(dramas);
  const ongoing = serial.filter((d) => d.status === "Ongoing");
  return sortCatalog(ongoing.length ? ongoing : serial, "terbaru");
}

/**
 * Isi tab tahun. Dipisah dari `isiTab` karena butuh tahunnya sebagai masukan —
 * memasukkannya ke `isiTab` berarti fungsi itu menerima dua hal yang tak selalu
 * terpakai (§3.6).
 */
export function isiTahun(dramas: Drama[], tahun: string | null): Drama[] {
  if (!tahun) return [];
  return sortCatalog(
    dramas.filter((d) => d.year?.trim() === tahun),
    "terbaru",
  );
}

/** Isi tab apa pun, termasuk tab tahun — satu pintu untuk pemanggil tampilan. */
export function isiTabLengkap(dramas: Drama[], tab: TabKey): Drama[] {
  return tab === "tahun" ? isiTahun(dramas, tahunTerbaru(dramas)) : isiTab(dramas, tab);
}
