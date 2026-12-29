// -------------------------------------------------------------------------
// Satu daftar video Playly dari DUA sumber yang berbeda asal-usulnya.
//
// Sumber 1 — KATALOG (getPlaylyVideosPublik di lib/playly-publik.ts):
//   kita yang MENJEMPUT ke API Playly tiap 300 detik. Isinya video milik akun
//   mitra kita, dan sudah lolos dua saringan penting: video yang disembunyikan
//   admin dibuang, dan video yang berkasnya belum ada di Playly juga dibuang.
//
// Sumber 2 — WEBHOOK (getPublishedPlaylyWebhookVideos* di lib/store.ts):
//   Playly yang MENDORONG ke kita lewat POST /api/webhooks/playly begitu ada
//   video baru. Datanya sampai seketika (tak menunggu siklus jemput), tapi ia
//   cuma potret saat notifikasi tiba — tidak lewat saringan apa pun.
//
// Berkas ini SENGAJA terpisah dari lib/playly-publik.ts. Berkas itu menjawab
// satu pertanyaan saja ("apa isi katalog mitra yang boleh tampil?") dan tetap
// berdiri sendiri supaya aturan katalog bisa diuji tanpa ikut menyeret sumber
// kedua.
//
// DUA PINTU KELUAR, sengaja (lihat keduanya di dasar berkas):
//   getPlaylyVideosGabungan()       — segar, untuk GERBANG IZIN pemutar
//   getPlaylyVideosGabunganCached() — ber-cache, untuk HALAMAN PENONTON
// Sejak 2026-09-18 /playly, /beranda, dan /discover memakai yang Cached. Halaman
// yang memakai pintu segar akan berubah jadi dinamis tanpa peringatan apa pun —
// itu bukan bug Next.js, melainkan akibat langsung dari `no-store`
// (lib/supabase.ts:204).
//
// SERVER-ONLY. Jangan di-import dari komponen "use client".
// -------------------------------------------------------------------------
import { cache } from "react";
import { formatDuration } from "./playly";
import { getPlaylyVideosPublik, type PlaylyVideoPublik } from "./playly-publik";
import { pilihPosterKartu } from "./poster-kartu";
import { ratingTampil } from "./rating-video";
import {
  getPlaylyCadanganCached,
  getPlaylyGenresCached,
  getPlaylyHiddenIdsCached,
  getPlaylyImdbCached,
  getPlaylyJenisCached,
  getPlaylyKualitasCached,
  getPlaylyLinkUnduhanCached,
  getPlaylyMetaManualCached,
  getPlaylyQcCached,
  getPlaylyRatingCached,
  getPublishedPlaylyWebhookVideos,
  getPublishedPlaylyWebhookVideosCached,
  type PlaylyMetaManualMap,
  type PlaylyWebhookVideo,
} from "./store";
import { pisahkanLolosQc, ringkasQc, terapkanKoreksiQc, type PlaylyQcMap } from "./qc-video";
import { gerbangQcAktif, pesanGerbangQc } from "./qc-gerbang";
import type { PlaylyImdbMap } from "./playly-imdb";
import { lengkapiKualitasVideo } from "./kualitas-video";
import { lengkapiDurasiVideo } from "./durasi-video-publik";
import { terapkanJudulManual } from "./judul-video";
import { tempelUnduhanPlayly } from "./playly-unduhan";
import { tempelJenisVideo } from "./jenis-video";
import { urutMenurutTahunRilis } from "./tahun-film";
import { denganFilmContoh } from "./film-contoh-lokal";

export type PlaylyGabunganResult = {
  /**
   * Film yang BOLEH dilihat penonton — sudah lewat daftar sembunyi DAN gerbang
   * QC. Ini yang dipakai setiap halaman penonton dan gerbang izin pemutar.
   */
  videos: PlaylyVideoPublik[];
  /**
   * Film yang sudah lewat daftar sembunyi tapi BELUM lewat gerbang QC.
   *
   * ⚠️ JANGAN pakai ini untuk apa pun yang dilihat penonton — isinya termasuk
   * film yang belum diperiksa, dan itu persis yang gerbang QC tahan. Dua
   * pemakaian sah, keduanya di sisi admin:
   *   1. panel QC — daftar pekerjaannya justru film yang DITAHAN; memakai
   *      `videos` di sana membuat panelnya kosong tepat saat paling dibutuhkan;
   *   2. penyimpan salinan (app/api/playly/video/route.ts) — salinan harus
   *      mewakili katalog apa adanya, bukan katalog yang sudah tersaring QC.
   *      Kalau tidak, salinan menyusut tiap kali gerbang menahan film, dan
   *      jaring pengaman untuk gangguan Playly ikut menyusut bersamanya.
   *
   * Saat gerbang QC dimatikan (`QC_GERBANG=0`), isinya sama persis dengan
   * `videos` — jadi pemakai yang keliru tidak akan ketahuan selama saklarnya
   * mati. Itu sebabnya bedanya ditulis panjang di sini.
   */
  semua: PlaylyVideoPublik[];
  /**
   * true = daftarnya datang dari SALINAN terakhir, bukan dari pengambilan
   * barusan. Halaman boleh memakainya untuk menyebut kesegarannya; yang
   * penting daftarnya tidak kosong saat Playly sedang menolak.
   */
  dariCadangan?: boolean;
  /**
   * null = kedua sumber terbaca. Terisi = ADA sumber yang bermasalah.
   *
   * Perhatikan: terisi TIDAK berarti daftarnya kosong. Halaman hanya memakai
   * nilai ini untuk memilih kalimat saat `videos` kosong — kalau sumber yang
   * satu lagi masih membawa video, yang tampil tetap videonya, bukan pesannya.
   */
  error: string | null;
};

/**
 * Ubah satu baris webhook jadi bentuk kartu yang SUDAH dikenal PlaylyVideoGrid.
 *
 * Arahnya sengaja begini (webhook menyesuaikan diri ke bentuk kartu, bukan
 * bentuk kartu yang dilebarkan): `PlaylyVideoPublik` dipakai 5 berkas tampilan
 * lain (DramaBrowser, CatalogBrowser, HasilPlayly, PlaylyVideoGrid, dan tesnya).
 * Menambah field di sana berarti kelimanya harus ikut dipikirkan ulang, padahal
 * yang berubah cuma asal datanya.
 *
 * Yang sengaja null, bukan dikarang:
 * - dramaTitle/dramaHref/episode — kaitan video->drama dibuat admin dari daftar
 *   katalog mitra, jadi video yang HANYA masuk lewat webhook memang belum punya
 *   kaitan yang bisa dibaca.
 * - quality — mutu SUMBER VIDEO (HD/WEB-DL/CAM) milik katalog kita, bukan sifat
 *   filmnya. Tak ada sumbernya di jalur ini, dan menebak "HD" sama dengan
 *   menjanjikan mutu yang tak pernah diperiksa siapa pun.
 *
 * Sejak 2026-10-08 rating & contentRating PUNYA sumber: peta `playly:imdb`
 * (metadata yang dicocokkan admin per video). Dulu keduanya hanya bisa datang
 * lewat kaitan video->drama — yang tak pernah dibuat untuk satu video pun —
 * sehingga selalu null. Kalau video ini belum dicocokkan, nilainya tetap null
 * dan kotak keterangan tetap DIAM; itu perilaku lama yang sengaja dipertahankan.
 */
export function webhookKeKartu(
  v: PlaylyWebhookVideo,
  /**
   * Kategori pilihan admin (videoId -> nama kategori). Opsional supaya
   * pemanggil & tes lama tetap berlaku; kosong berarti video ini belum
   * dipilihkan kategori dan hanya tampil di baris "Film Terbaru".
   */
  genres: Record<string, string> = {},
  /** Metadata IMDb per video. Opsional dengan alasan yang sama seperti `genres`. */
  imdb: PlaylyImdbMap = {},
  /**
   * Kualitas pilihan admin. Opsional dengan alasan yang sama; nilainya MENANG
   * atas turunan otomatis dari link unduhan (lib/kualitas-video.ts).
   */
  kualitas: Record<string, string> = {},
  /**
   * Rating ketikan admin. Opsional dengan alasan yang sama; nilainya MENANG
   * atas angka IMDb (lib/rating-video.ts).
   */
  ratingManual: Record<string, string> = {},
): PlaylyVideoPublik {
  const m = imdb[v.videoId];
  return {
    id: v.videoId,
    title: v.title,
    durationSeconds: v.durationSeconds,
    // Dihitung ulang di sini, bukan disimpan saat webhook tiba: "12:34" adalah
    // urusan tampilan, dan menyimpannya di database berarti satu data yang sama
    // tersimpan dalam dua bentuk lalu bisa saling berbeda.
    durationLabel: formatDuration(v.durationSeconds),
    // Kartu memakai string kosong sebagai "tidak ada kreator"; null akan
    // tergambar sebagai tulisan "null" di bawah judul pemutar.
    creator: v.creator ?? "",
    embedUrl: v.embedUrl,
    // Sampul PEMUTAR (16:9) dan poster KARTU (2:3) dipisah — lihat
    // pilihPosterKartu. Aturan poster sengaja dipanggil, bukan disalin.
    thumbnail: v.thumbnailUrl,
    poster: pilihPosterKartu(m?.poster, v.posterUrl),
    dramaTitle: null,
    dramaHref: null,
    episode: null,
    // Webhook mengirim tahun sebagai ANGKA (2026), kartu memakai TEKS ("2026").
    // Dibandingkan dengan null secara eksplisit, bukan dengan !v.year, supaya
    // tahun 0 tidak ikut terbuang — kecil kemungkinannya, tapi salahnya senyap.
    year: v.year === null ? m?.year || null : String(v.year),
    genre: v.genre ?? (m?.genre || null),
    // SENGAJA hanya dari pilihan admin, BUKAN dari `v.genre` di atas. Genre
    // kiriman Playly adalah teks bebas ("Action, Sci-Fi" / "horror") yang
    // belum tentu sama dengan nama kategori katalog kita, dan memaksakannya
    // jadi kategori akan membuat baris beranda yang isinya tak pernah cocok —
    // rusak yang senyap, sebab tak ada error, cuma baris yang selalu kosong.
    kategori: genres[v.videoId] ?? null,
    // Ketikan admin MENANG atas angka IMDb — aturan yang sama dengan jalur
    // katalog (lib/playly-publik.ts). Dibuat sama di KEDUA jalur dengan
    // sengaja: kalau hanya satu yang tahu rating ketikan, video yang sama bisa
    // menampilkan angka berbeda tergantung dari mana ia datang, dan nol error
    // memberi tahu.
    rating: ratingTampil(ratingManual[v.videoId], m?.rating),
    contentRating: m?.contentRating || null,
    // Jalur webhook tak punya drama yang dikaitkan, jadi hanya metadata IMDb
    // video ini yang bisa mengisinya.
    country: m?.country || null,
    // Hanya koreksi admin yang bisa mengisinya di sini — jalur webhook tak
    // punya drama yang dikaitkan. Kosong = diisi turunan link unduhan nanti.
    quality: kualitas[v.videoId] ?? null,
  };
}

/**
 * Gabungkan kedua sumber jadi satu daftar siap tampil.
 *
 * Fungsi MURNI (tanpa jaringan/database) supaya tiga aturan di bawah bisa diuji
 * langsung — ketiganya menentukan video muncul atau hilang dari situs, dan
 * itulah yang paling mahal kalau salah.
 *
 * 1. KATALOG MENANG saat videoId-nya sama. Bukan karena datanya lebih baru,
 *    tapi karena baris katalog SUDAH lolos dua saringan yang tidak dilewati
 *    baris webhook: (a) video yang disembunyikan admin, (b) video yang
 *    berkasnya tak pernah sampai di Playly (upload putus -> penonton dapat
 *    layar hitam). Kalau baris webhook yang menang, video yang sengaja
 *    disembunyikan admin bisa muncul lagi lewat pintu webhook — persis bug yang
 *    sudah pernah lolos ke produksi dan dijaga tests/playly-publik.test.ts.
 *    Kesegaran datanya sendiri hampir tidak jadi soal: katalog ditarik ulang
 *    tiap 300 detik dari sumber yang hidup, sedangkan baris webhook baru
 *    berubah kalau Playly mengirim notifikasi lagi.
 *
 * 2. DAFTAR SEMBUNYI ADMIN BERLAKU UNTUK KEDUA SUMBER. Tanpa aturan ini, admin
 *    menyembunyikan sebuah video -> hilang dari katalog -> lalu muncul lagi
 *    dari webhook. Ruang id-nya sama (dua-duanya id video Playly), jadi satu
 *    daftar sembunyi cukup untuk keduanya.
 *
 * 3. URUTAN: webhook di ATAS, katalog di bawah. Video webhook diurutkan
 *    terbaru-dulu antar sesamanya memakai receivedAt; video katalog
 *    MEMPERTAHANKAN urutan asli dari Playly.
 *
 *    Kenapa dua blok, bukan satu daftar yang diurutkan bersama: PlaylyVideo
 *    (lib/playly.ts) tidak punya field tanggal sama sekali — tidak dikirim
 *    Playly, tidak dibaca parser. Jadi tidak ada angka waktu di sisi katalog
 *    untuk dibandingkan. Memakai receivedAt sebagai pembanding lintas-sumber
 *    pun keliru: artinya "kapan kita menerima notifikasi", bukan "kapan
 *    videonya dibuat", jadi video katalog yang diunggah kemarin akan kalah dari
 *    video webhook yang notifikasinya baru tiba padahal videonya lebih tua.
 *    Dua blok ini jujur: yang punya data waktu diurutkan, yang tidak punya
 *    tidak dikarang-karang.
 */
export function gabungVideoPlayly(
  katalog: PlaylyVideoPublik[],
  webhook: PlaylyWebhookVideo[],
  hiddenIds: string[] = [],
  /** Kategori pilihan admin; hanya dipakai sisi webhook — sisi katalog sudah membawanya sendiri. */
  genres: Record<string, string> = {},
  /** Metadata IMDb; sama seperti `genres`, hanya dipakai sisi webhook. */
  imdb: PlaylyImdbMap = {},
  /** Kualitas pilihan admin; sama seperti `genres`, hanya dipakai sisi webhook. */
  kualitas: Record<string, string> = {},
  /** Rating ketikan admin; sama seperti `genres`, hanya dipakai sisi webhook. */
  ratingManual: Record<string, string> = {},
): PlaylyVideoPublik[] {
  const sudahDiKatalog = new Set(katalog.map((v) => v.id));
  const disembunyikan = new Set(hiddenIds);

  const dariWebhook = webhook
    // Saringan status diulang di sini walau pemanggil sudah memakai
    // getPublishedPlaylyWebhookVideos: fungsi ini publik dan murni, jadi cepat
    // atau lambat ada yang mengopernya daftar mentah. Ulangannya satu baris,
    // sedangkan kelalaiannya berarti video yang sudah ditarik Playly tayang.
    .filter((v) => v.status === "published")
    .filter((v) => !disembunyikan.has(v.videoId))
    .filter((v) => !sudahDiKatalog.has(v.videoId))
    // receivedAt selalu ISO UTC (new Date().toISOString() di route webhook),
    // dan pada bentuk itu urutan abjad SAMA dengan urutan waktu. Sengaja tidak
    // memakai Date.parse: nilai rusak akan jadi NaN dan membuat hasil sort tak
    // menentu, sedangkan perbandingan teks selalu memberi urutan yang tetap.
    .sort((a, b) => b.receivedAt.localeCompare(a.receivedAt))
    .map((v) => webhookKeKartu(v, genres, imdb, kualitas, ratingManual));

  return [...dariWebhook, ...katalog];
}

/**
 * Ambil kedua sumber lalu gabungkan. Tidak pernah melempar.
 *
 * Kedua pengambilan berjalan BERBARENGAN dan masing-masing punya jaring
 * sendiri: satu sumber mati tidak boleh mengosongkan halaman, karena sumber
 * yang lain masih punya video yang sah untuk ditonton.
 *
 * Cara mengambil daftar webhook DIOPER dari luar, bukan dipilih di sini: dua
 * pemanggilnya butuh jaminan yang berbeda (gerbang izin butuh keadaan MUTAKHIR,
 * halaman penonton butuh pembacaan ber-cache supaya halamannya tetap static),
 * sedangkan aturan penggabungannya persis sama. Satu perakit, dua pintu di
 * bawah — bukan dua salinan yang bisa berbeda diam-diam.
 */
async function rakitGabungan(
  ambilWebhook: () => Promise<PlaylyWebhookVideo[]>,
): Promise<PlaylyGabunganResult> {
  const [
    katalog,
    webhook,
    hiddenIds,
    genres,
    imdb,
    linkUnduhan,
    kualitas,
    jenis,
    ratingManual,
    metaManual,
    qc,
  ] = await Promise.all([
    // Sudah menangkap kegagalannya sendiri: mengembalikan daftar kosong +
    // alasan, bukan melempar.
    getPlaylyVideosPublik(),
    ambilWebhook().then(
      (videos) => ({ videos, error: null as string | null }),
      (err: unknown) => {
        // Rinciannya ke log server saja. Halaman penonton tidak menampilkan isi
        // pesan ini, dan keterangan kondisi dalam server bukan urusan pengunjung.
        console.warn(
          `[playly] daftar video webhook tidak terbaca: ${
            err instanceof Error ? err.message : String(err)
          }`,
        );
        return {
          videos: [] as PlaylyWebhookVideo[],
          error: "Daftar video dari notifikasi Playly tidak bisa dibaca.",
        };
      },
    ),
    // Diambil lagi di sini walau getPlaylyVideosPublik juga mengambilnya:
    // daftar sembunyi harus ikut berlaku untuk sisi webhook (aturan 2 di atas),
    // dan sumbernya ber-cache sehingga panggilan kedua tidak menambah beban.
    getPlaylyHiddenIdsCached().then(
      (ids) => ({ ids, terbaca: true }),
      () => ({ ids: [] as string[], terbaca: false }),
    ),
    // Kategori pilihan admin untuk sisi WEBHOOK (sisi katalog sudah membawanya
    // dari getPlaylyVideosPublik). Gagal baca = peta kosong, bukan halaman
    // gagal: taruhannya cuma "video ini ikut baris genre atau tidak".
    getPlaylyGenresCached().catch(() => ({}) as Record<string, string>),
    // Metadata IMDb untuk sisi WEBHOOK (sisi katalog sudah membawanya dari
    // getPlaylyVideosPublik). Diambil lagi di sini karena sumbernya ber-cache,
    // jadi panggilan kedua tidak menambah beban — pola yang sama dengan
    // hiddenIds di atas. Gagal baca = peta kosong: kartunya tampil seperti
    // sebelum fitur ini ada, bukan halaman yang gagal.
    getPlaylyImdbCached().catch(() => ({}) as PlaylyImdbMap),
    // Link unduhan per video. Kegagalannya SENGAJA tidak menular ke mana
    // pun: daftar kosong = popup DOWNLOAD menyebut "belum tersedia", dan itu
    // jauh lebih baik daripada halaman video yang ikut kosong gara-gara daftar
    // unduhan tak terbaca. Ini bukan pagar keamanan (tak ada yang bocor kalau
    // daftar hilang), jadi aturan gagal-aman di bawah tidak berlaku di sini.
    getPlaylyLinkUnduhanCached().catch(() => []),
    // Gagal baca = peta kosong, BUKAN halaman gagal: koreksi kualitas hanya
    // mengubah label di pojok poster, dan tanpanya turunan otomatis tetap
    // jalan — persis perilaku sebelum fitur koreksi ini ada.
    getPlaylyKualitasCached().catch(() => ({}) as Record<string, string>),
    // Jenis tayangan (film / serial) pilihan admin. Gagal baca = peta kosong,
    // dan itu GAGAL-AMAN: tanpa peta semua video dihitung film, persis perilaku
    // sebelum fitur ini ada — video kembali ke baris lamanya, bukan terlempar
    // ke baris yang belum pernah diminta siapa pun.
    getPlaylyJenisCached().catch(() => ({}) as Record<string, string>),
    // Gagal baca = peta kosong, BUKAN halaman gagal: rating ketikan admin cuma
    // MENGUBAH angka di kartu. Tak terbaca = kartu memakai angka IMDb.
    getPlaylyRatingCached().catch(() => ({}) as Record<string, string>),
    // Judul, tahun & durasi KETIKAN admin. Gagal baca = peta kosong, dan itu
    // gagal-aman: kartu kembali memakai sumber otomatis (Playly / IMDb),
    // persis perilaku sebelum fitur isian manual ini ada.
    getPlaylyMetaManualCached().catch(() => ({}) as PlaylyMetaManualMap),
    // Catatan QC per film — menentukan film boleh tayang atau ditahan.
    //
    // ⚠️ GAGAL BACA = PETA KOSONG, dan dengan gerbang menyala itu berarti
    // SELURUH film ditahan. Itu DISENGAJA dan merupakan sisi yang benar untuk
    // gagal: peta kosong artinya "kita tidak tahu film mana yang sudah
    // diperiksa", dan meloloskan film dalam ketidaktahuan persis kebalikan dari
    // tujuan fitur ini (rak owasp A10 — jangan fail-open di gerbang).
    //
    // Yang membuat ini aman untuk dipilih: saklar `QC_GERBANG=0` mematikan
    // gerbangnya dalam hitungan menit tanpa rilis (lib/qc-gerbang.ts), dan
    // kegagalan membaca dokumen ini praktis selalu berarti Supabase sedang
    // bermasalah — keadaan yang sudah membuat `hidden`, `imdb`, dan `jenis`
    // ikut kosong, jadi halaman memang sedang tidak sehat dan lebih baik
    // terlihat kosong daripada diam-diam menayangkan yang belum diperiksa.
    getPlaylyQcCached().catch((err: unknown) => {
      console.error(
        `[qc] catatan QC tidak terbaca — SEMUA film ditahan selama gerbang menyala: ${
          err instanceof Error ? err.message : String(err)
        }`,
      );
      return {} as PlaylyQcMap;
    }),
  ]);

  // GAGAL-AMAN (skills/owasp/SKILL.md §1 A10 "jangan fail-open"): kalau daftar
  // sembunyi TIDAK terbaca, kita tidak tahu video mana yang sengaja disembunyikan
  // admin — maka jalur webhook ditahan seluruhnya, bukan diloloskan. Yang ditahan
  // hanya SUMBER BARU ini; katalog tetap berperilaku seperti sebelumnya
  // (lib/playly-publik.ts sudah memutuskan sendiri untuk lanjut dengan daftar
  // kosong, dan mengubahnya di sini berarti mengubah /beranda + /discover juga).
  //
  // Biayanya nyaris nol dalam praktik: daftar sembunyi dan daftar webhook sama-
  // sama datang dari Supabase, jadi kalau yang satu tak terbaca, yang lain
  // umumnya juga sudah kosong.
  const webhookAman = hiddenIds.terbaca ? webhook.videos : [];

  // Provider ditempel SESUDAH penggabungan, di satu tempat saja: dengan begitu
  // video dari katalog MAUPUN dari webhook memakai aturan yang sama persis, dan
  // tak ada sumber yang diam-diam tertinggal tanpa tombol.
  // Kualitas lencana poster diturunkan SESUDAH link unduhan menempel — itu
  // sumbernya (lib/kualitas-video.ts). Hanya mengisi yang masih kosong, jadi
  // nilai pilihan manusia tidak pernah tertimpa.
  // Jenis ditempel di lapisan yang sama dengan provider & kualitas, dan dengan
  // alasan yang sama: satu tempat untuk KEDUA sumber, jadi tak ada video yang
  // diam-diam tertinggal tanpa jenis dan mendarat di baris yang salah.
  // Durasi dilengkapi di lapisan yang SAMA dengan kualitas & jenis, dan dengan
  // alasan yang sama: satu tempat untuk KEDUA sumber video (katalog + webhook),
  // jadi tak ada yang diam-diam tertinggal tanpa durasi. Hanya mengisi yang
  // kosong — durasi kiriman Playly adalah panjang berkas kita sendiri dan tidak
  // pernah ditimpa runtime IMDb (lib/durasi-video-publik.ts).
  //
  // URUTAN AKHIR = TAHUN RILIS, terbaru lebih dulu (owner 2026-11-14: "seragam
  // ikut tahun rilis"). Menggantikan urutan lama "terbaru di-upload", yang
  // menaruh film 2021 yang baru diunggah kemarin di atas film 2026.
  //
  // ⚠️ DIPASANG DI SINI, PALING LUAR — bukan di dalam `gabungVideoPlayly`.
  // Alasannya mengikat: `lengkapiDurasiVideo` di bawah inilah yang menempelkan
  // TAHUN KETIKAN ADMIN ke `year` (lib/durasi-video-publik.ts). Mengurut lebih
  // dalam berarti mengurut SEBELUM koreksi admin masuk — tiap tahun yang
  // dibetulkan admin dengan tangan akan diabaikan oleh urutannya, dan tak ada
  // satu pun error yang memberi tahu.
  //
  // Satu-satunya pemanggil aturan ini, dengan sengaja: seluruh halaman (/film,
  // /discover, beranda, baris genre, hasil cari) membaca daftar dari sini, jadi
  // urutannya mustahil menyimpang antar halaman.
  //
  // JUDUL ketikan admin dipasang PALING LUAR, sesudah `tempelUnduhanPlayly`
  // (owner 2026-12-14). Urutannya mengikat, bukan selera: pencocokan berkas
  // unduhan membangun indeksnya dari judul video
  // (lib/playly-unduhan-cocok.ts:71), jadi mengganti judul lebih dalam berarti
  // berkas `Mercy.2026.1080p.mp4` berhenti cocok dengan videonya — nol error,
  // cuma hasil pencocokan yang mendadak kosong.
  const semuaVideo = urutMenurutTahunRilis(terapkanKoreksiQc(
    terapkanJudulManual(
      tempelJenisVideo(
        lengkapiDurasiVideo(
          lengkapiKualitasVideo(
            tempelUnduhanPlayly(
              gabungVideoPlayly(
                katalog.videos,
                webhookAman,
                hiddenIds.ids,
                genres,
                imdb,
                kualitas,
                ratingManual,
              ),
              linkUnduhan,
            ),
          ),
          imdb,
          metaManual,
        ),
        jenis,
      ),
      metaManual,
    ),
    qc,
  ));

  // GERBANG QC (owner 2026-12-12) — film yang belum diperiksa manusia TIDAK
  // tampil ke penonton.
  //
  // DIPASANG DI SINI, paling luar dan paling akhir, dengan dua alasan:
  //   1. di titik ini kedua sumber (katalog mitra + webhook) sudah menyatu,
  //      jadi satu saringan menutup keduanya. Memasangnya di dalam
  //      `gabungVideoPlayly` berarti sisi webhook harus diingat terpisah, dan
  //      yang terlupa akan bocor tanpa satu pun error;
  //   2. `semuaVideo` di atas tetap utuh, dan itu WAJIB: panel QC admin
  //      membaca daftar dari sana. Kalau gerbang dipasang lebih dalam, panel
  //      QC ikut kehilangan film yang justru harus dikerjakan di sana — admin
  //      terkunci di luar pekerjaannya sendiri, dan layarnya cuma menampilkan
  //      daftar kosong tanpa menjelaskan apa pun.
  const gerbangAktif = gerbangQcAktif();
  // Diringkas SEKALI di sini lalu dipakai ulang jalur normal MAUPUN jalur
  // cadangan di bawah: dua pemanggilan atas peta yang sama cuma membuang
  // waktu, dan dua salinan yang bisa berbeda tidak ada gunanya.
  const ringkas = ringkasQc(qc);
  const { tampil, ditahan } = pisahkanLolosQc(semuaVideo, ringkas);
  const videos = gerbangAktif ? tampil : semuaVideo;
  if (gerbangAktif && ditahan.length > 0) {
    // Dicatat supaya "kenapa filmnya tidak muncul?" bisa dijawab dari log,
    // bukan ditebak. Halaman penonton sengaja TIDAK menyebut apa pun — tak ada
    // gunanya memberi tahu pengunjung bahwa ada film yang sedang diperiksa.
    console.warn(pesanGerbangQc(ditahan.length, semuaVideo.length));
  }

  // Katalog didahulukan karena ia sumber utama halaman ini; kalau dua-duanya
  // bermasalah, satu kalimat sudah cukup untuk pengunjung.
  const error = katalog.error ?? webhook.error;

  // JARING TERAKHIR (insiden 2026-09-26, Playly membalas HTTP 402): kalau
  // pengambilan BERMASALAH dan hasilnya kosong, sajikan salinan terakhir yang
  // pernah berhasil. Tanpa ini, satu gangguan di pihak Playly menghapus
  // SELURUH video dari /beranda, /film, /discover sekaligus, dan tiap halaman
  // tonton membalas 404 — terukur hari itu.
  //
  // Dua syarat, dan keduanya wajib:
  //   - `error` terisi → jangan pakai salinan saat pengambilannya BERHASIL
  //     tapi memang belum ada video (mis. akun baru). Salinan yang menimpa
  //     keadaan sah "belum ada video" akan menghidupkan kembali video yang
  //     sudah sengaja ditarik.
  //   - daftarnya kosong → kalau satu sumber masih membawa video, itu yang
  //     dipakai; salinan tidak boleh menggeser data yang lebih baru.
  // ⚠️ Syaratnya `semuaVideo`, BUKAN `videos` — dan bedanya mengikat sejak
  // gerbang QC ada. Kalau diuji dengan `videos`, katalog segar berisi ratusan
  // film yang kebetulan semuanya masih ditahan QC akan terbaca "kosong", lalu
  // salinan LAMA dipakai menggantikannya. Itu melanggar aturan yang sudah
  // ditulis di komentar atas ("salinan tidak boleh menggeser data yang lebih
  // baru") DAN membocorkan film yang belum di-QC lewat pintu cadangan.
  if (error && semuaVideo.length === 0) {
    const cadangan = await getPlaylyCadanganCached<PlaylyVideoPublik>().catch(
      () => null,
    );
    if (cadangan && cadangan.videos.length > 0) {
      // Daftar sembunyi admin TETAP berlaku atas salinan — kalau tidak, video
      // yang sengaja disembunyikan bisa muncul lagi lewat pintu ini. Aturan
      // yang sama dengan jalur webhook di `gabungVideoPlayly`.
      const disembunyikan = new Set(hiddenIds.ids);
      const aman = hiddenIds.terbaca
        ? cadangan.videos.filter((v) => !disembunyikan.has(v.id))
        : [];
      if (aman.length > 0) {
        console.warn(
          `[playly] memakai salinan ${aman.length} video (disimpan ${cadangan.disimpanPada}) — pengambilan gagal: ${error}`,
        );
        // Provider ditempel ke salinan juga: petanya datang dari `app_data`,
        // sumber yang TIDAK ikut mati saat Playly bermasalah. Tanpa baris ini
        // tombol DOWNLOAD justru hilang di saat halaman sedang bertahan hidup.
        //
        // Jenis ditempel ke salinan juga, alasan yang sama dengan provider di
        // atas. Tanpa baris itu seluruh serial yang sudah ditandai owner akan
        // diam-diam kembali ke baris film justru saat halaman sedang bertahan
        // hidup.
        // Diurut tahun rilis juga — kalau tidak, urutan situs DIAM-DIAM
        // berubah jadi urutan lama tepat saat halaman sedang bertahan hidup,
        // dan gejalanya ("kok film lama naik ke depan?") akan terbaca sebagai
        // bug baru, bukan sebagai tanda sumber videonya sedang bermasalah.
        const semuaCadangan = urutMenurutTahunRilis(terapkanKoreksiQc(
          tempelJenisVideo(
            lengkapiKualitasVideo(tempelUnduhanPlayly(aman, linkUnduhan)),
            jenis,
          ),
          qc,
        ));
        // GERBANG QC BERLAKU ATAS SALINAN JUGA. Kalau dilewatkan di sini, film
        // yang belum diperiksa justru bocor ke penonton tepat pada saat sumber
        // utamanya sedang bermasalah — pintu belakang yang hanya terbuka saat
        // tak ada yang mengawasi. Alasannya sama persis dengan daftar sembunyi
        // yang sudah diberlakukan beberapa baris di atas.
        return {
          videos: gerbangAktif
            ? pisahkanLolosQc(semuaCadangan, ringkas).tampil
            : semuaCadangan,
          semua: semuaCadangan,
          error,
          dariCadangan: true,
        };
      }
    }
  }

  return { videos, semua: semuaVideo, error };
}

/**
 * Untuk jalur yang butuh keadaan MUTAKHIR — gerbang izin pemutar
 * (app/api/playly/video/route.ts). Sengaja TANPA cache: gerbang itu memutuskan
 * sebuah video boleh diputar atau tidak, dan daftar izin yang boleh basi berarti
 * video yang baru disembunyikan admin masih bisa ditonton sampai cache habis.
 */
export async function getPlaylyVideosGabungan(): Promise<PlaylyGabunganResult> {
  return rakitGabungan(getPublishedPlaylyWebhookVideos);
}

/**
 * Untuk HALAMAN PENONTON (/playly, /beranda, /discover).
 *
 * WAJIB versi ini, bukan yang di atas: satu pembacaan tanpa cache membuat
 * SELURUH halaman pemanggilnya jadi dinamis (lib/supabase.ts:204) — dibangun
 * ulang untuk tiap pengunjung, dan ikut mati begitu Supabase tidak menjawab.
 * Itu yang menimpa /playly sampai 2026-09-18; /beranda & /discover selamat di
 * insiden 2026-09-16 justru karena seluruh pembacaannya ber-cache.
 *
 * Ongkosnya, dan ini disetujui owner: video baru dari webhook muncul paling
 * lambat 60 detik sesudah notifikasinya tiba, tidak lagi seketika.
 *
 * DISATUKAN PER-PERMINTAAN dengan `cache()` React (2026-12-29).
 *
 * KENAPA, dan ini diukur bukan dikira: SATU kali membuka /tonton memanggil
 * fungsi ini EMPAT kali — menu atas (KepalaFilm), generateMetadata, isi
 * halaman, dan panel Film Terkait, masing-masing meminta katalog sendiri.
 * Tiap panggilan = satu perjalanan ke Playly. Dihitung dari log `next start`
 * lokal 2026-12-29: 1 permintaan HTTP -> 4 panggilan ke /api/videos.
 *
 * AKIBATNYA BUKAN SEKADAR BOROS: Playly membatasi 120 permintaan/menit per
 * IP (angka dari tim mereka, lihat PLAYLY_MAKS_BERSAMAAN di lib/playly.ts).
 * Dengan 4 panggilan per halaman, 30 pengunjung semenit sudah menabrak batas
 * itu. Di produksi 29 Des 2026 akibatnya terukur: halaman yang belum tersimpan
 * butuh 48-92 detik (sebagian tak terjawab sama sekali), sementara kode yang
 * SAMA di komputer lokal — IP sepi, Playly menjawab 0,3-0,7 detik — selesai
 * dalam 1,6 detik. 4 x batas-tunggu-10-detik = 40 detik, cocok dengan angkanya.
 *
 * `cache()` React, BUKAN mekanisme sendiri: ia alat baku React 19 untuk
 * memoisasi SELAMA SATU permintaan saja. Jadi yang hilang cuma panggilan
 * kembar di dalam satu render — kesegaran antar-pengunjung TIDAK berubah
 * sedikit pun, dan tak ada keadaan yang hidup lebih lama dari permintaannya.
 *
 * ⚠️ SENGAJA TIDAK dipasang di getPlaylyVideosGabungan() di atas. Fungsi itu
 * gerbang izin pemutar, dan tiap permintaan ke sana memang cuma memanggilnya
 * sekali — tak ada kembar untuk disatukan, jadi memasangnya hanya menambah
 * lapisan tanpa manfaat pada jalur yang memutuskan boleh-tidaknya menonton.
 */
export const getPlaylyVideosGabunganCached = cache(async (): Promise<PlaylyGabunganResult> => {
  const hasil = await rakitGabungan(getPublishedPlaylyWebhookVideosCached);
  // Film contoh localhost (lib/film-contoh-lokal.ts) — HANYA ke `videos`.
  // `semua` sengaja tak disentuh: daftar itu yang disalin ke DB produksi.
  // Versi tanpa cache di atas juga tak disentuh: ia dipakai gerbang pemutar +
  // penyalin cadangan; film contoh dilayani lebih dulu di route pemutarnya.
  return { ...hasil, videos: denganFilmContoh(hasil.videos) };
});
