// -------------------------------------------------------------------------
// Daftar video Playly SIAP TAMPIL untuk halaman penonton (/playly, /discover).
//
// Berkas ini menjawab satu pertanyaan saja: "video Playly apa yang boleh dilihat
// pengunjung sekarang, dan apa label tiap videonya?" Perakitannya dipisah dari
// lib/playly.ts (yang mengurus kunci + bicara ke API Playly) supaya halaman
// tidak perlu tahu soal kunci, cache, atau bentuk JSON Playly sama sekali.
//
// Aturan tampil (keputusan owner 2026-08-26):
//   - Hanya video milik AKUN MITRA kita. Katalog publik Playly berisi video
//     kreator lain dan sengaja TIDAK dipakai di halaman penonton.
//   - Semua video mitra tampil OTOMATIS; yang disembunyikan admin dibuang.
//   - Video yang BERKASNYA belum ada di Playly (upload putus di tengah, atau
//     filenya dihapus) ikut dibuang. Catatannya tetap terdaftar di Playly, tapi
//     pemutarnya cuma membalas "Video belum tersedia" -- lebih baik tidak
//     ditampilkan sama sekali daripada mengantar penonton ke layar rusak.
//   - Video TIDAK wajib dikaitkan ke drama. Kaitan lama (playly:embeds) tetap
//     dipakai, tapi hanya sebagai LABEL tambahan ("bagian dari drama X").
//
// SERVER-ONLY. Jangan di-import dari komponen "use client".
// -------------------------------------------------------------------------
import {
  fetchPlaylyVideosKita,
  type PlaylyDetailPublik,
  type PlaylyVideo,
} from "./playly";
import { getAllDramasCached } from "./dramas";
import type { LinkUnduhanPublik } from "./playly-unduhan";
import { ratingTampil } from "./rating-video";
import {
  getPlaylyEmbedsCached,
  getPlaylyGenresCached,
  getPlaylyHiddenIdsCached,
  getPlaylyImdbCached,
  getPlaylyKualitasCached,
  getPlaylyRatingCached,
} from "./store";
import type { PlaylyImdbMap } from "./playly-imdb";
import type { JenisVideo } from "./jenis-video";

/** Satu video Playly + label drama, kalau admin memang mengaitkannya. */
export type PlaylyVideoPublik = PlaylyVideo & {
  /** Judul drama yang dikaitkan; null kalau video ini berdiri sendiri. */
  dramaTitle: string | null;
  /** Alamat halaman drama terkait; null kalau tidak dikaitkan. */
  dramaHref: string | null;
  episode: number | null;
  /**
   * Tahun rilis, genre, dan rating untuk kartu video.
   *
   * Ketiganya TIDAK dikirim Playly (lihat `PlaylyVideo` di lib/playly.ts —
   * isinya cuma judul, durasi, kreator, embed, sampul). Satu-satunya sumbernya
   * adalah katalog drama kita sendiri, lewat kaitan video->drama yang dibuat
   * admin. Jadi nilainya null untuk video yang belum dikaitkan, dan kartu
   * menyembunyikan barisnya — bukan menampilkan kotak kosong.
   */
  year: string | null;
  genre: string | null;
  /**
   * Kategori katalog DramaKu (Action, Romance, …) yang DIPILIH ADMIN untuk
   * video ini — dipakai beranda untuk menaruhnya di baris genre yang tepat.
   *
   * SENGAJA terpisah dari `genre` di atas walau namanya bersaudara, dan
   * perbedaannya penting: `genre` adalah teks bebas dari OMDb yang bisa
   * berisi DAFTAR ("Action, Sci-Fi") dan datang lewat kaitan video->drama,
   * sedangkan yang dibutuhkan baris beranda adalah SATU nilai yang cocok
   * persis dengan `Drama.category`. Menumpuk keduanya di satu field berarti
   * kotak keterangan di bawah pemutar ikut berubah arti tiap kali admin
   * memilih kategori.
   *
   * null = admin belum memilih, dan itu keadaan NORMAL (per 2026-09-26 seluruh
   * 46 video begitu). Videonya tetap tampil di beranda — di baris "Film
   * Terbaru" — cuma belum ikut ke baris genre mana pun.
   */
  kategori: string | null;
  rating: string | null;
  /**
   * Rating usia ("PG-13", "TV-MA", ...) dari OMDb, lewat drama yang dikaitkan.
   * Boleh null dan itu wajar — video yang belum dikaitkan admin ke drama tidak
   * punya sumbernya. Tampilan WAJIB diam saat null: menebak "13+" sendiri sama
   * dengan menjanjikan kelayakan tonton yang tidak pernah dinilai siapa pun.
   */
  contentRating: string | null;
  /**
   * Negara produksi dari OMDb ("United States, China"), lewat metadata IMDb
   * video ini atau drama yang dikaitkan.
   *
   * DITERUSKAN ke kartu sejak 2026-10-31 (owner: "negara kamu perbaiki karena
   * ada indonesia juga, asia dll"). Sebelum itu datanya sudah tersimpan tapi
   * berhenti di halaman tonton — akibatnya menu Negara hanya dibangun dari
   * katalog drama, dan di sana HANYA 1 dari 40 judul punya negara. Menu itu
   * praktis mendaftar negara produksi SATU film saja.
   *
   * Boleh null dan itu wajar: baris metadata yang disimpan sebelum 2026-10-08
   * belum punya field ini. Tampilan & menu WAJIB diam saat null.
   */
  country: string | null;
  /**
   * Mutu sumber video ("HD", "WEB-DL", "CAM", ...) dari katalog kita.
   * Aturannya sama dengan lencana poster (lib/types.ts:214-221): null = jangan
   * digambar, JANGAN diisi tebakan "HD".
   */
  quality: string | null;
  /**
   * Link unduhan video INI per provider × kualitas (lib/playly-unduhan.ts).
   * Diisi belakangan di titik gabung kedua sumber video (lib/playly-gabungan.ts),
   * BUKAN di sini: video dari webhook juga berhak punya link, dan menempelkannya
   * di dua tempat = dua aturan yang bisa berbeda diam-diam.
   *
   * OPSIONAL dengan sengaja: tidak ada field = belum ada link, dan popup
   * DOWNLOAD menampilkan "Link unduhan belum tersedia".
   */
  linkUnduhan?: LinkUnduhanPublik[];
  /**
   * Film layar lebar atau episode SERIAL (owner 2026-11-05) — inilah yang
   * memutuskan judul ini masuk seksi "Film Terbaru" atau "Series Terbaru".
   *
   * Ditempel belakangan di titik gabung (lib/playly-gabungan.ts) dengan alasan
   * yang sama persis seperti `linkUnduhan` di atas: video dari webhook juga
   * berhak punya jenis, dan menempelkannya di dua tempat = dua aturan yang bisa
   * berbeda diam-diam.
   *
   * OPSIONAL dengan sengaja: tidak ada field = belum ditandai admin = FILM
   * (lib/jenis-video.ts `JENIS_BAWAAN`). Itu yang membuat fitur ini nol efek
   * sampai owner menandai video pertamanya.
   */
  jenis?: JenisVideo;
};

export type PlaylyPublikResult = {
  videos: PlaylyVideoPublik[];
  /** Jumlah video yang disembunyikan admin — dipakai halaman admin, bukan penonton. */
  hiddenCount: number;
  /**
   * null = pengambilan berhasil (daftar kosong berarti memang belum ada video).
   * Terisi = Playly bermasalah. Membedakan keduanya penting: "belum ada video"
   * dan "gagal menghubungi Playly" butuh kalimat yang berbeda di layar.
   */
  error: string | null;
};

/** Kaitan video->drama, sebatas yang dibutuhkan perakit di bawah. */
type KaitanRingkas = { videoId: string; dramaId: string; episode: number | null };

/**
 * Drama sebatas kolom yang dipakai label kartu. Sengaja BUKAN `Drama` utuh:
 * perakit di bawah tak perlu tahu soal poster, sinopsis, atau harga koin, dan
 * bentuk sempit begini membuat tesnya bisa memakai data contoh seadanya.
 */
type DramaRingkas = {
  id: string;
  title: string;
  year?: string;
  genre?: string;
  imdbRating?: string;
  category?: string;
  contentRating?: string;
  quality?: string;
  country?: string;
};

/**
 * Saring + beri label. Fungsi MURNI (tanpa jaringan/database) supaya aturan
 * "video mana yang boleh tampil" bisa diuji langsung — inilah aturan yang paling
 * mahal kalau salah: video yang sudah disembunyikan admin bocor ke penonton.
 */
export function rakitVideoPublik(
  videosMitra: PlaylyVideo[],
  hiddenIds: string[],
  embeds: KaitanRingkas[],
  dramas: DramaRingkas[],
  /**
   * Kategori pilihan admin (videoId -> nama kategori). OPSIONAL dan bawaannya
   * kosong: fitur ini baru ada 2026-09-26, dan bentuk opsional membuat seluruh
   * pemanggil serta tes lama tetap berlaku apa adanya.
   */
  genres: Record<string, string> = {},
  /**
   * Metadata IMDb per video (videoId -> data). OPSIONAL dengan alasan yang
   * sama seperti `genres`: fitur ini baru ada 2026-10-08, dan seluruh pemanggil
   * serta tes lama harus tetap berlaku tanpa diubah.
   */
  imdb: PlaylyImdbMap = {},
  /**
   * Kualitas pilihan admin (videoId -> "HD"/"CAM"/...). OPSIONAL dengan alasan
   * yang sama seperti dua di atas: fitur ini baru ada 2026-10-31. Nilainya
   * MENANG atas kualitas drama yang dikaitkan maupun turunan otomatis dari link
   * unduhan (lib/kualitas-video.ts) — itu yang membuat koreksi admin bertahan.
   */
  kualitas: Record<string, string> = {},
  /**
   * Rating yang DIKETIK admin (videoId -> "7.4"). OPSIONAL dengan alasan yang
   * sama seperti tiga di atas: fitur ini baru ada 2026-11-06. Nilainya MENANG
   * atas angka IMDb — lihat `ratingTampil` di lib/rating-video.ts.
   */
  ratingManual: Record<string, string> = {},
): { tampil: PlaylyVideo[]; labelUntuk: (videoId: string) => Omit<PlaylyVideoPublik, keyof PlaylyVideo> } {
  const disembunyikan = new Set(hiddenIds);
  const dramaById = new Map(dramas.map((d) => [d.id, d] as const));
  // Kaitan yang dramanya sudah dihapus diabaikan, supaya tidak ada label yang
  // menunjuk halaman drama yang tidak ada lagi.
  const kaitan = new Map(
    embeds.filter((e) => dramaById.has(e.dramaId)).map((e) => [e.videoId, e] as const),
  );

  return {
    tampil: videosMitra.filter((v) => !disembunyikan.has(v.id)),
    labelUntuk: (videoId: string) => {
      const e = kaitan.get(videoId);
      const drama = e ? dramaById.get(e.dramaId) : undefined;
      // Metadata IMDb video ini MENANG atas data drama yang dikaitkan: ia
      // dipilih admin untuk video INI, sedangkan data drama cuma warisan dari
      // kaitan yang dibuat untuk keperluan lain. Kaitan tetap jadi cadangan,
      // jadi video yang sudah dikaitkan sebelum fitur ini ada tidak kehilangan
      // label apa pun. `|| undefined` dipakai, bukan `??`: field OMDb yang
      // kosong bernilai string kosong (bukan null), dan string kosong harus
      // ikut jatuh ke cadangan — kalau tidak, barisnya tergambar hampa.
      const m = imdb[videoId];
      return {
        dramaTitle: drama?.title ?? null,
        dramaHref: e ? `/drama/${e.dramaId}` : null,
        episode: e?.episode ?? null,
        year: m?.year || drama?.year || null,
        // `genre` berasal dari OMDb dan sering kosong; `category` katalog kita
        // selalu terisi, jadi dipakai sebagai cadangan supaya baris tahun-genre
        // tidak sering separuh hampa.
        genre: m?.genre || drama?.genre || drama?.category || null,
        // Pilihan admin MENANG atas kategori drama yang dikaitkan: admin
        // memilihnya dengan sadar untuk video ini, sedangkan kategori drama
        // cuma warisan dari kaitan yang dibuat untuk keperluan lain. Kalau
        // admin belum memilih, kategori drama dipakai sebagai cadangan supaya
        // video yang sudah dikaitkan tidak perlu diisi ulang dengan tangan.
        kategori: genres[videoId] ?? drama?.category ?? null,
        // Ketikan admin MENANG atas angka IMDb maupun rating drama yang
        // dikaitkan: ia koreksi yang dibuat dengan sadar untuk video ini.
        // Kalau dibalik, angka yang baru diketik tertutup lagi tanpa ada yang
        // memberi tahu, dan admin akan mengetiknya berkali-kali mengira gagal.
        rating: ratingTampil(
          ratingManual[videoId],
          m?.rating || drama?.imdbRating,
        ),
        contentRating: m?.contentRating || drama?.contentRating || null,
        // Metadata video MENANG atas drama yang dikaitkan — aturan yang sama
        // dengan `rating` di atas.
        country: m?.country || drama?.country || null,
        // SENGAJA tidak diambil dari IMDb: `quality` adalah mutu SUMBER VIDEO
        // (HD/WEB-DL/CAM) milik katalog kita, bukan sifat filmnya. OMDb tidak
        // tahu berkas mana yang kita simpan, jadi mengisinya dari sana sama
        // dengan menjanjikan mutu yang tak pernah diperiksa siapa pun.
        // Koreksi admin MENANG, lalu kualitas drama yang dikaitkan. Keduanya
        // kosong -> null di sini, dan turunan otomatis dari link unduhan baru
        // mengisinya belakangan di lib/playly-gabungan.ts (urutan itu yang
        // membuat nilai pilihan manusia tak pernah tertimpa tebakan).
        quality: kualitas[videoId] ?? drama?.quality ?? null,
      };
    },
  };
}

/**
 * Playly MENJAWAB bahwa berkas video ini tidak ada? — dipakai PANEL ADMIN, bukan penonton.
 *
 * Satu-satunya pemakainya: `lib/playly-berkas-siap.ts` →
 * `POST /api/admin/playly/belum-siap`, yaitu penanda "Perlu dicek" + penghitung
 * "N tampil" di `/admin/videos/playly`. Daftar penonton TIDAK memakai fungsi ini.
 *
 * Perhatikan tandanya: HANYA `false` (Playly menjawab, dan jawabannya "tidak ada
 * berkas") yang membuat video ditandai belum siap. `null` berarti pertanyaannya
 * TIDAK TERJAWAB -- Playly mati, timeout, atau bentuk balasannya berubah. Di
 * keadaan itu video dianggap aman: satu gangguan jaringan sesaat tidak boleh
 * membanjiri panel admin dengan tuduhan palsu. Itu sebabnya namanya
 * "TERBUKTI hilang", bukan "tidak punya berkas": ketidaktahuan bukan tuduhan.
 *
 * ❗ SEJARAH NAMA — jangan diulang. Fungsi ini dulu bernama
 * `bolehTampilKePenonton`, dan sampai 2026-10-06 nama itu memang benar: ia
 * penyaring daftar penonton. Lalu `676ad0d` mencabutnya dari jalur publik ATAS
 * PILIHAN OWNER — halaman penonton memanggil `/api/public-video` 172 kali
 * serentak hanya demi status ini, dan justru panggilan itu yang mengosongkan
 * seluruh poster. Namanya tertinggal basi ~2 bulan, lalu MENIPU dua pembaca
 * berturut-turut (rekan, lalu sesi 2026-12-02) sampai menulis klaim dampak yang
 * salah ke catatan rilis — nol error, nol tes merah. Diganti 2026-12-03 beserta
 * arah jawabannya, supaya pemanggil tak perlu lagi menulis `!`.
 * Menjadikannya penyaring penonton lagi = mengembalikan masalah 172 panggilan,
 * jadi itu keputusan owner, bukan perapian komentar.
 *
 * Sengaja dipisah jadi fungsi bernama walau isinya satu baris: aturan sepenting
 * ini butuh tempat yang bisa diuji langsung.
 */
export function berkasTerbuktiHilang(detail: PlaylyDetailPublik | undefined): boolean {
  return detail?.punyaFile === false;
}

/**
 * Rakit daftar video Playly untuk halaman penonton.
 *
 * Tidak pernah melempar: kegagalan apa pun berubah jadi daftar kosong + alasan,
 * supaya satu gangguan di Playly tidak merusak halaman DramaKu.
 */
export async function getPlaylyVideosPublik(): Promise<PlaylyPublikResult> {
  const [mitra, hiddenIds, embeds, dramas, genres, imdb, kualitas, ratingManual] =
    await Promise.all([
    fetchPlaylyVideosKita(),
    getPlaylyHiddenIdsCached().catch(() => [] as string[]),
    getPlaylyEmbedsCached().catch(() => []),
    getAllDramasCached().catch(() => []),
    // Gagal baca = peta kosong, BUKAN halaman gagal: kategori cuma menentukan
    // video ini ikut baris genre atau tidak. Videonya sendiri tetap tampil.
    getPlaylyGenresCached().catch(() => ({}) as Record<string, string>),
    // Alasan sama: metadata IMDb hanya MENAMBAH label pada kartu. Kalau tak
    // terbaca, kartunya tampil seperti sebelum fitur ini ada — bukan gagal.
    getPlaylyImdbCached().catch(() => ({}) as PlaylyImdbMap),
    // Alasan sama lagi: koreksi kualitas cuma MENGUBAH label di pojok poster.
    // Tak terbaca = kartu memakai turunan otomatis, bukan halaman gagal.
    getPlaylyKualitasCached().catch(() => ({}) as Record<string, string>),
    // Alasan sama lagi: rating ketikan admin cuma MENGUBAH angka di kartu.
    // Tak terbaca = kartu memakai angka IMDb, bukan halaman gagal.
    getPlaylyRatingCached().catch(() => ({}) as Record<string, string>),
  ]);

  if (mitra.error) {
    return { videos: [], hiddenCount: 0, error: mitra.error };
  }

  const { tampil, labelUntuk } = rakitVideoPublik(
    mitra.videos,
    hiddenIds,
    embeds,
    dramas,
    genres,
    imdb,
    kualitas,
    ratingManual,
  );

  // Sampul sudah IKUT di balasan /api/videos (`seo.thumbnailUrl`, dibaca di
  // normalizePlaylyVideos), jadi halaman ini tidak lagi menanyakannya satu per
  // satu ke /api/public-video. Dulu di sini ada 172 panggilan SERENTAK tiap
  // halaman dibangun ulang; itu membanjiri Playly sampai balasannya lewat batas
  // tunggu 8 detik, dan hasilnya SEMUA poster kosong — persis kebalikan dari
  // tujuan panggilan itu sendiri.
  //
  // KONSEKUENSI YANG DISENGAJA (keputusan owner 2026-10-06): penyaring "berkas
  // videonya belum ada di Playly" ikut hilang dari daftar penonton. Status itu
  // HANYA ada di /api/public-video — /api/videos tidak membawanya (diperiksa 15
  // kemungkinan nama field 2026-10-06; yang terisi penuh cuma `duration`, dan
  // video yang upload-nya putus pun tetap punya durasi, jadi itu bukan penanda).
  //
  // Yang menahan penonton dari layar diam sekarang gerbang pemutar: route
  // app/api/playly/video menanyakan alamat video ke Playly SAAT DIKLIK dan
  // membalas pesan kalau tak ada. Jadi yang hilang perlindungan di DAFTAR, bukan
  // di pemutarnya. Kalau kelak video rusak jadi sering, pasang lagi
  // pemeriksaannya lewat petaBerbatasPlayly + simpan hasilnya di database —
  // JANGAN kembali ke Promise.all atas seluruh daftar.
  const videos = tampil.map<PlaylyVideoPublik>((v) => ({
    ...v,
    // POSTER IMDb MENANG atas sampul Playly (keputusan owner 2026-10-08, sesudah
    // melihat hasilnya di produksi). Sampul Playly adalah cuplikan acak dari isi
    // video — sering gelap, kadang cuma logo studio — sedangkan poster film
    // memang dibuat untuk mengundang orang menonton.
    //
    // Video yang BELUM dicocokkan tidak berubah sama sekali: tanpa entri di peta
    // imdb, cabang pertama kosong dan sampul Playly tetap dipakai. Jadi aturan
    // ini hanya berlaku pada video yang admin pilih sendiri, dan bisa dibatalkan
    // per video lewat tombol Lepas.
    //
    // Rantainya memakai `||`, bukan `??`: poster yang host-nya tak lolos pagar
    // tersimpan sebagai string KOSONG, dan string kosong harus ikut jatuh ke
    // cadangan — bukan diteruskan sebagai alamat gambar yang pasti gagal dimuat.
    thumbnail: imdb[v.id]?.poster || v.thumbnail || null,
    ...labelUntuk(v.id),
  }));

  return {
    videos,
    hiddenCount: mitra.videos.length - tampil.length,
    error: null,
  };
}
