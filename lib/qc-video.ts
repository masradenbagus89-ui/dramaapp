// -------------------------------------------------------------------------
// ATURAN QC FILM — "film ini sudah diperiksa manusia atau belum".
//
// KENAPA ADA (owner 2026-12-12): "aku perlu fitur QC film ... berisikan
// checklist yang harus di penuhi sebelum film tayang setelah di upload melalui
// dashboard playly ... tujuannya adalah memastikan judul, poster, film,
// subtitle sesuai dengan yang sebenar-benarnya".
//
// Sebelum hari ini TIDAK ADA gerbang apa pun: tiap video yang masuk ke akun
// Playly langsung tampil ke penonton tanpa seorang pun menyetujuinya
// (PlaylyVisibilityManager.tsx:4-7 menyatakannya terus terang). Satu-satunya
// rem yang ada adalah daftar `playly:hidden` — dan itu rem MANUAL yang baru
// ditarik SESUDAH ada yang sadar filmnya salah.
//
// ⚠️ BEDANYA DENGAN "LENGKAP", dan ini inti seluruh fitur: mesin hanya bisa
// tahu sebuah data ADA, tidak bisa tahu data itu BENAR. Poster film lain yang
// terpasang di film ini tetap lolos tiap pemeriksaan otomatis — ia memang
// sebuah poster, alamatnya sah, gambarnya termuat. Yang bisa menilai "ini
// poster film yang BENAR" cuma mata manusia. Karena itu keempat centang di
// bawah DICENTANG ORANG, dan mesin cuma dipakai untuk MENOLAK centang yang
// jelas-jelas mustahil benar (mencentang "poster sudah benar" pada film yang
// posternya belum ada sama sekali).
//
// Berkas ini MURNI — nol import Node, nol jaringan, nol baca env. Dua sebab:
//   1. ia diimpor komponen "use client" (panel QC di browser) MAUPUN kode
//      server (gerbang penayangan). Satu import modul server ke sini membuat
//      `npm run build` gagal, dan tsc maupun vitest TIDAK menangkapnya —
//      jebakan yang sudah tercatat di lib/format.ts;
//   2. aturannya bisa diuji langsung di tests/qc-video.test.ts tanpa database.
//      Kalau aturan ini salah, akibatnya SENYAP: film yang belum diperiksa
//      bocor ke penonton, atau film yang sudah lolos tetap tertahan — dua-
//      duanya tanpa satu pun pesan error.
//
// Saklar gerbangnya TIDAK di sini melainkan di lib/qc-gerbang.ts (baca env =
// kode server). Pemisahan itu disengaja: fungsi murni yang diam-diam membaca
// env akan menjawab BERBEDA di server dan di browser, dan itu kerusakan senyap
// paling sulit dilacak.
// -------------------------------------------------------------------------

/**
 * Empat hal yang wajib diperiksa sebelum sebuah film boleh tayang.
 *
 * Persis yang owner sebut, tidak lebih: judul, poster, film, subtitle.
 * Menambah item di sini = menambah pekerjaan untuk SELURUH katalog, jadi
 * tambahkan hanya atas permintaan owner.
 */
export type ItemQc = "judul" | "poster" | "film" | "subtitle";

/**
 * Daftar item yang SAH. Ditulis sekali di sini dan dipakai ulang oleh penilai,
 * penyaring, dan panelnya — menduplikasinya di komponen berarti dua daftar
 * yang bisa menyimpang, dan yang menyimpang membuat film dinyatakan "lolos"
 * dengan jumlah centang yang berbeda-beda tergantung layar mana yang menilai.
 */
export const ITEM_QC: readonly ItemQc[] = [
  "judul",
  "poster",
  "film",
  "subtitle",
] as const;

/** Nama pendek tiap item — dipakai sebagai label centang di panel. */
export const LABEL_ITEM_QC: Record<ItemQc, string> = {
  judul: "Judul",
  poster: "Poster",
  film: "Film",
  subtitle: "Subtitle",
};

/**
 * Kalimat yang benar-benar dibaca admin saat mencentang.
 *
 * Sengaja berbentuk PERNYATAAN yang ia tanda tangani ("saya sudah melihat
 * sendiri..."), bukan nama field. Centang yang berbunyi "Poster" saja gampang
 * diklik tanpa dilihat; centang yang berbunyi "poster ini memang poster film
 * ini" memaksa orangnya menengok layar sebentar — dan itulah seluruh guna
 * fitur ini.
 */
export const PERNYATAAN_ITEM_QC: Record<ItemQc, string> = {
  judul: "Judulnya memang judul film ini, ejaan & tahunnya benar",
  poster: "Posternya memang poster film ini, bukan film lain",
  // ⚠️ Menyebut IKLAN/WATERMARK sejak 2026-12-14, dan itu bukan sekadar
  // tambahan kata. Owner menemukan film "Under Paris" membawa iklan situs lain
  // ("Support MELONGMOVIE...") yang TERBAKAR di gambar videonya — hardsub, jadi
  // tidak ada kode di sisi kita yang bisa membuangnya. Kalimat lamanya cuma
  // menanyakan "benar film ini atau bukan", dan menurut pertanyaan itu film
  // tersebut LOLOS: filmnya memang benar. Centang yang pertanyaannya kurang
  // lengkap akan meloloskan hal yang justru paling ingin dicegah.
  film: "Filmnya sudah saya putar — benar film ini (bukan trailer/salah film), dan tidak ada iklan/watermark situs lain yang menempel di gambarnya",
  subtitle: "Subtitle-nya jalan, bahasanya cocok, dan tidak meleset dari suaranya",
};

/** Siapa yang mencentang dan kapan — audit-trail (rak admin-panel §2 butir 2). */
export type CentangQc = {
  /** Email admin dari sesi server. JANGAN pernah diisi dari kiriman browser. */
  oleh: string;
  /** Waktu centang, ISO UTC. */
  pada: string;
};

/** Catatan QC satu film. Tanpa entri di peta = film itu belum disentuh sama sekali. */
export type KoreksiQc = Partial<Record<"judul" | "poster", string>>;

export function terapkanKoreksiQc<T extends { id: string; title: string; poster?: string | null }>(
  videos: T[],
  qc: PlaylyQcMap,
): T[] {
  return videos.map((video) => {
    const koreksi = qc[video.id]?.koreksi;
    return koreksi
      ? { ...video, title: koreksi.judul ?? video.title, poster: koreksi.poster ?? video.poster }
      : video;
  });
}

export function urutUnggahanQc<T extends { uploadedAt?: string | null }>(videos: T[]): T[] {
  const waktu = (v: T) => Date.parse(v.uploadedAt ?? "") || 0;
  return [...videos].sort((a, b) => waktu(b) - waktu(a));
}

export type QcVideo = {
  koreksi?: KoreksiQc;
  /** Item yang sudah dicentang. Item yang dibatalkan DIHAPUS, bukan diisi false. */
  centang: Partial<Record<ItemQc, CentangQc>>;
  /**
   * Kapan film ini GENAP keempat centangnya untuk pertama kali, dan oleh siapa
   * centang terakhir itu ditekan.
   *
   * Disimpan walau bisa diturunkan dari `centang`: begitu satu centang
   * dibatalkan, turunannya hilang — padahal pertanyaan "kapan film ini
   * sebenarnya diloloskan?" justru paling sering ditanyakan setelah ada yang
   * salah. Ini jejak, bukan cache.
   */
  lolosPada?: string;
  lolosOleh?: string;
  /**
   * Siapa yang TERAKHIR menyentuh film ini dan kapan — termasuk saat ia
   * MEMBATALKAN centang.
   *
   * KENAPA TERPISAH dari `centang` (owner 2026-12-12: "agar tidak terjadi
   * saling menyalahkan"): membatalkan centang berarti MENGHAPUS entrinya,
   * jadi orang yang menarik sebuah film dari situs tidak meninggalkan jejak
   * apa pun di `centang`. Padahal justru itu pertanyaan yang paling mungkin
   * ditanyakan dengan nada menuduh — "kok film ini hilang lagi, siapa yang
   * mencabutnya?" — dan tanpa baris ini jawabannya cuma tebakan.
   *
   * Opsional: baris yang tersimpan sebelum field ini ada memang tidak
   * punya, dan itu keadaan sah, bukan data rusak.
   */
  diubahOleh?: string;
  diubahPada?: string;
};

/** Peta videoId -> catatan QC. Video tanpa entri = BELUM di-QC. */
export type PlaylyQcMap = Record<string, QcVideo>;

/**
 * Keadaan QC sebuah film, sebagaimana ditampilkan ke admin.
 *
 * "sebagian" sengaja dibedakan dari "belum": film yang sudah dicentang 3 dari 4
 * adalah pekerjaan yang TINGGAL SEDIKIT, dan menyamakannya dengan film yang
 * belum disentuh membuat admin kehilangan urutan kerja yang paling murah.
 */
export type StatusQc = "belum" | "sebagian" | "lolos";

/**
 * Label status yang dibaca admin.
 *
 * "Sudah tayang" — bukan "Lolos QC" — karena itu nama yang owner pakai sendiri
 * dan karena itulah AKIBAT yang dia pedulikan: film ini sudah bisa dilihat
 * penonton. Nama yang menyebut akibat selalu lebih mudah dipercaya daripada
 * nama yang menyebut prosesnya.
 */
export const LABEL_STATUS_QC: Record<StatusQc, string> = {
  belum: "Belum di-QC",
  sebagian: "QC belum selesai",
  lolos: "Sudah tayang",
};

/** Berapa item yang sudah dicentang untuk sebuah film, dari catatan PENUH. */
export function jumlahCentang(videoId: string, qc: PlaylyQcMap = {}): number {
  const entri = qc[videoId];
  if (!entri?.centang) return 0;
  // Menghitung dari ITEM_QC, BUKAN dari Object.keys(centang): dokumen yang
  // tersimpan bisa membawa kunci asing (bentuk lama, salah ketik, kiriman yang
  // lolos validasi versi sebelumnya). Menghitung kunci apa adanya membuat film
  // dengan 4 kunci sampah terbaca "lolos" tanpa satu pun item sungguhan.
  return ITEM_QC.filter((item) => Boolean(entri.centang[item])).length;
}

/**
 * Keadaan QC seluruh katalog dalam bentuk sekecil mungkin: videoId -> berapa
 * item yang sudah dicentang. Film tanpa entri = nol centang = belum di-QC.
 *
 * KENAPA ADA, dan kenapa SEMUA penilai di bawah memakai bentuk ini:
 *   1. HEMAT. Catatan penuh membawa audit-trail (siapa + kapan) untuk tiap
 *      centang — ±300 byte per film, jadi ±229 KB kalau 763 film sudah
 *      di-QC. Panel admin mengirimnya ULANG tiap kali dibuka. Itu masalah yang
 *      sama persis dengan dokumen `playly:imdb` 479 KB yang sudah ditangani
 *      lewat `ringkasImdbUntukAdmin` (owner 2026-11-14: "panel admin loading
 *      lama"), jadi polanya ditiru, bukan ditemukan ulang.
 *   2. SATU BENTUK PENILAIAN. Gerbang di server dan panel di browser menilai
 *      dari struktur yang sama — mustahil menyimpang. Kalau server menilai
 *      dari catatan penuh sementara browser menilai dari ringkasan, suatu saat
 *      keduanya menjawab berbeda untuk film yang sama, dan tak ada error yang
 *      memberi tahu: layar bilang "Sudah tayang", situs tetap menahannya.
 *
 * Audit-trail PENUH (kapan tiap item dicentang) TIDAK ikut ke sini — ia tetap
 * tersimpan dan dibaca per film lewat GET /api/admin/playly/qc saat filmnya
 * dibuka. Yang ikut cuma NAMA pemeriksanya, lihat `oleh` di bawah.
 */
export type RingkasQcVideo = {
  /** Berapa item sudah dicentang (1..4). */
  n: number;
  /**
   * Email admin yang centangnya MASIH menyala di film ini, unik & urut item.
   *
   * KENAPA IKUT DISEBERANGKAN padahal audit-trail lain tidak (owner
   * 2026-12-12: "agar tidak terjadi saling menyalahkan"): tanpa ini, mencari
   * tahu siapa yang memeriksa sebuah film menuntut membuka filmnya satu per
   * satu — dan pertanyaan itu biasanya muncul saat ada yang sudah terlanjur
   * salah, persis ketika orang paling tidak sabar membuka 668 kartu.
   * Ongkosnya ±25 byte per film (±19 KB untuk katalog penuh), jauh di bawah
   * ±229 KB kalau audit-trail penuh ikut diseberangkan.
   *
   * "MASIH menyala" dengan sengaja: centang yang sudah dibatalkan tidak lagi
   * menjadi tanggung jawab orang yang dulu menekannya. Siapa yang MEMBATALKAN
   * tercatat terpisah di `QcVideo.diubahOleh`.
   *
   * Biasanya berisi satu nama. Lebih dari satu berarti film itu dikerjakan
   * beberapa orang — keadaan normal, bukan kelainan.
   */
  oleh: string[];
};

/** Peta videoId -> ringkasan. Tanpa entri = belum disentuh siapa pun. */
export type RingkasQc = Record<string, RingkasQcVideo>;

/** Turunkan ringkasan dari catatan penuh. Dipanggil di server, sekali jalan. */
export function ringkasQc(qc: PlaylyQcMap = {}): RingkasQc {
  const hasil: RingkasQc = {};
  for (const videoId of Object.keys(qc)) {
    const n = jumlahCentang(videoId, qc);
    // Nol adalah BAWAAN — mengirimnya cuma menggemukkan payload tanpa menambah
    // informasi apa pun.
    if (n === 0) continue;
    hasil[videoId] = { n, oleh: pemeriksaVideo(videoId, qc) };
  }
  return hasil;
}

/**
 * Email admin yang centangnya masih menyala di sebuah film, tanpa duplikat.
 *
 * Dibaca dari ITEM_QC (bukan Object.keys) dengan alasan yang sama seperti
 * `jumlahCentang`: kunci asing di dokumen tidak boleh ikut menyumbang nama.
 */
export function pemeriksaVideo(
  videoId: string,
  qc: PlaylyQcMap = {},
): string[] {
  const centang = qc[videoId]?.centang;
  if (!centang) return [];
  const unik: string[] = [];
  for (const item of ITEM_QC) {
    const oleh = centang[item]?.oleh;
    if (oleh && !unik.includes(oleh)) unik.push(oleh);
  }
  return unik;
}

/** Satu baris "siapa sudah memeriksa berapa film". */
export type RekapPemeriksa = {
  email: string;
  /** Film yang keempat centangnya sudah genap. */
  lolos: number;
  /** Film yang masih dikerjakan (1-3 centang). */
  sebagian: number;
};

/**
 * Rekap per admin: siapa sudah memeriksa berapa film.
 *
 * KENAPA ADA (owner 2026-12-12): owner bertanya *"agar kita bisa tahu film ini
 * di QC oleh siapa dimana kita bisa ceknya karena di QC film belum ada"* —
 * datanya sudah tersimpan lengkap, tapi ia tak pernah terlihat karena saringan
 * BAWAAN panel ("Belum di-QC") justru menyembunyikan tiap film yang sudah
 * punya catatan. Menjelaskannya dengan kalimat "ganti saringannya" sudah
 * dicoba dua kali dan tidak terpakai; yang menjawab adalah angkanya tampil
 * TANPA perlu dicari.
 *
 * Film yang dikerjakan BERDUA dihitung untuk KEDUA orangnya — ini rekap
 * keterlibatan ("siapa menyentuh apa"), bukan pembagian jatah. Karena itu
 * jumlah seluruh baris bisa melebihi jumlah film, dan itu benar.
 *
 * Diurut dari yang terbanyak, lalu abjad supaya urutannya tidak berubah-ubah
 * sendiri saat dua orang berimbang — daftar yang berpindah tiap muat ulang
 * membuat orang mengira angkanya ikut berubah.
 */
export function rekapPemeriksa<T extends { id: string }>(
  videos: readonly T[],
  ringkas: RingkasQc = {},
): RekapPemeriksa[] {
  const per = new Map<string, RekapPemeriksa>();
  for (const v of videos) {
    const entri = ringkas[v.id];
    if (!entri?.oleh?.length) continue;
    const lolos = entri.n === ITEM_QC.length;
    for (const email of entri.oleh) {
      const baris = per.get(email) ?? { email, lolos: 0, sebagian: 0 };
      if (lolos) baris.lolos += 1;
      else baris.sebagian += 1;
      per.set(email, baris);
    }
  }
  return [...per.values()].sort(
    (a, b) =>
      b.lolos + b.sebagian - (a.lolos + a.sebagian) ||
      a.email.localeCompare(b.email),
  );
}

/**
 * Nama pendek admin dari emailnya, untuk dipajang di daftar yang sempit.
 *
 * Email penuh tetap dipasang sebagai tooltip oleh pemanggilnya — yang
 * dipendekkan cuma yang TERLIHAT. Memotong tanpa menyediakan versi penuhnya
 * akan membuat dua admin berawalan sama mustahil dibedakan, dan itu persis
 * kebalikan dari tujuan "biar tahu siapa yang mengerjakan".
 */
export function namaSingkatAdmin(email: string): string {
  const depan = email.split("@")[0]?.trim();
  return depan ? depan : email;
}

/**
 * Apakah film ini SUDAH lolos QC — keempat item tercentang.
 *
 * INI aturan yang menentukan film tayang atau tidak, jadi ia ditulis sebagai
 * "harus genap empat" (bukan "tidak kurang dari empat"): bentuk positif membuat
 * nilai yang tidak dikenal — undefined, NaN, angka dari dokumen rusak — jatuh
 * ke BELUM lolos, bukan sebaliknya. Gagal-aman (rak owasp A10): kalau datanya
 * aneh, film ditahan, tidak diloloskan.
 */
export function sudahLolosQc(videoId: string, ringkas: RingkasQc = {}): boolean {
  return ringkas[videoId]?.n === ITEM_QC.length;
}

/**
 * Keadaan QC dari JUMLAH centangnya saja.
 *
 * Dipisah supaya pemanggil yang sudah memegang angkanya (route API, yang baru
 * saja menyimpan satu centang) tidak perlu merakit peta tiruan hanya untuk
 * bertanya. Nilai di luar 0..4 jatuh ke "sebagian", bukan "lolos" — gagal-aman.
 */
export function statusDariJumlah(n: number): StatusQc {
  if (n === ITEM_QC.length) return "lolos";
  return n > 0 ? "sebagian" : "belum";
}

/** Keadaan QC sebuah film: belum disentuh / sedang dikerjakan / lolos. */
export function statusQcVideo(
  videoId: string,
  ringkas: RingkasQc = {},
): StatusQc {
  return statusDariJumlah(ringkas[videoId]?.n ?? 0);
}

/**
 * Pisahkan film yang BOLEH tayang dari yang ditahan QC.
 *
 * INI gerbangnya. Dipakai jalur penonton; jalur admin sengaja memakai daftar
 * sebelum fungsi ini dipanggil — kalau tidak, panel QC ikut kehilangan film
 * yang justru harus dikerjakan di sana, dan admin terkunci di luar pekerjaannya
 * sendiri tanpa satu pun pesan yang menjelaskan kenapa.
 *
 * SELALU memulangkan array baru (alasan sama dengan `saringVideoImdb` di
 * lib/saring-video-admin.ts): daftar yang sama juga dipakai menghitung angka
 * di panel, dan menyaring di tempat membuat angkanya ikut salah.
 */
export function pisahkanLolosQc<T extends { id: string }>(
  videos: readonly T[],
  ringkas: RingkasQc = {},
): { tampil: T[]; ditahan: T[] } {
  const tampil: T[] = [];
  const ditahan: T[] = [];
  for (const v of videos) {
    (sudahLolosQc(v.id, ringkas) ? tampil : ditahan).push(v);
  }
  return { tampil, ditahan };
}

/** Pilihan saringan di atas daftar panel QC. */
export type SaringQc = "semua" | StatusQc;

/** Pilihan yang berlaku saat panel QC baru dibuka. */
export const SARING_QC_BAWAAN: SaringQc = "belum";

/**
 * Label tombol saringan. Satu tempat supaya tombol dan keterangan di layar
 * mustahil menyebut nama berbeda — pola yang sama dengan LABEL_SARING.
 */
export const LABEL_SARING_QC: Record<SaringQc, string> = {
  semua: "Semua",
  belum: LABEL_STATUS_QC.belum,
  sebagian: LABEL_STATUS_QC.sebagian,
  lolos: LABEL_STATUS_QC.lolos,
};

/** Saring daftar film menurut keadaan QC-nya. Selalu array baru. */
export function saringVideoQc<T extends { id: string }>(
  videos: readonly T[],
  ringkas: RingkasQc = {},
  saring: SaringQc = SARING_QC_BAWAAN,
): T[] {
  if (saring === "semua") return [...videos];
  return videos.filter((v) => statusQcVideo(v.id, ringkas) === saring);
}

/**
 * Jumlah film per pilihan — angka di tiap tombol saringan.
 *
 * Dihitung dari daftar yang DISARING, bukan dari ukuran peta QC: peta bisa
 * memuat catatan milik film yang sudah tidak ada lagi di Playly, dan angka yang
 * lebih besar dari isi daftar terbaca seperti ada film tersembunyi yang tak
 * bisa ditemukan. Alasan yang sama persis dengan `hitungImdb`.
 */
export function hitungQc<T extends { id: string }>(
  videos: readonly T[],
  ringkas: RingkasQc = {},
): Record<SaringQc, number> {
  const hasil: Record<SaringQc, number> = {
    semua: videos.length,
    belum: 0,
    sebagian: 0,
    lolos: 0,
  };
  for (const v of videos) hasil[statusQcVideo(v.id, ringkas)] += 1;
  return hasil;
}

/**
 * Fakta yang mesin TAHU tentang sebuah film — dipakai hanya untuk menolak
 * centang yang mustahil benar, BUKAN untuk meloloskan film.
 *
 * Bedanya penting: fakta lengkap tidak pernah otomatis jadi centang. Yang
 * dikerjakan fungsi di bawah cuma menutup pintu, tidak pernah membukanya.
 */
export type FaktaVideoQc = {
  /** Judul yang akan dibaca penonton. Kosong = belum ada yang bisa diperiksa. */
  judul: string;
  /** Alamat poster yang akan tampil. Kosong = belum ada. */
  poster: string;
  /**
   * true = Playly menyatakan BERKAS videonya tidak ada (upload putus di
   * tengah). Bawaannya false: "belum diperiksa" diperlakukan sebagai boleh
   * dicentang, karena yang mencentang memang sedang menonton filmnya sendiri —
   * matanya bukti yang lebih kuat daripada pemeriksaan otomatis mana pun.
   */
  berkasBelumSiap?: boolean;
  /** Kode bahasa subtitle yang sudah terpasang. Kosong = belum ada satu pun. */
  bahasaSubtitle?: readonly string[];
};

/**
 * Boleh tidaknya satu item dicentang, beserta ALASAN kalau tidak boleh.
 *
 * Alasannya ikut dipulangkan (bukan sekadar boolean) supaya panel bisa
 * menjelaskan sendiri kenapa sebuah centang mati — admin yang melihat centang
 * abu-abu tanpa keterangan akan menyangka halamannya rusak, lalu mengklik
 * berkali-kali. Kalimatnya menyebut LANGKAH berikutnya, bukan nama field.
 */
export function bolehDicentang(
  item: ItemQc,
  fakta: FaktaVideoQc,
): { boleh: boolean; alasan: string } {
  const ok = { boleh: true, alasan: "" };
  switch (item) {
    case "judul":
      return fakta.judul.trim()
        ? ok
        : {
            boleh: false,
            alasan:
              "Judulnya masih kosong — isi dulu lewat menu IMDb atau Isi manual.",
          };
    case "poster":
      return fakta.poster.trim()
        ? ok
        : {
            boleh: false,
            alasan:
              "Posternya belum ada — cocokkan dulu ke IMDb lewat menu IMDb.",
          };
    case "film":
      return fakta.berkasBelumSiap
        ? {
            boleh: false,
            alasan:
              "Playly bilang berkas filmnya tidak ada (upload putus). Perbaikannya di dashboard Playly, bukan di sini.",
          }
        : ok;
    case "subtitle":
      return (fakta.bahasaSubtitle?.length ?? 0) > 0
        ? ok
        : {
            boleh: false,
            alasan:
              "Belum ada satu pun subtitle terpasang — pasang dulu lewat menu Subtitle.",
          };
    default:
      // Item tak dikenal TIDAK pernah boleh dicentang. Gagal-aman: kunci asing
      // yang diloloskan di sini akan ikut dihitung sebagai "lolos QC".
      return { boleh: false, alasan: "Item QC tidak dikenal." };
  }
}

/**
 * Apakah teks ini nama item QC yang sah — penjaga di boundary API.
 *
 * ALLOWLIST, bukan pembersihan teks: isi permintaan datang dari browser dan
 * langsung jadi KUNCI di dokumen yang menentukan film tayang atau tidak. Nilai
 * asing yang lolos akan menggemukkan `centang` dengan kunci sampah — dan
 * `jumlahCentang` di atas sengaja mengabaikannya, jadi akibatnya "film tidak
 * pernah bisa lolos" tanpa penjelasan apa pun di layar.
 */
export function adalahItemQc(nilai: unknown): nilai is ItemQc {
  return typeof nilai === "string" && (ITEM_QC as readonly string[]).includes(nilai);
}

// ===========  SARINGAN TAHUN (owner 2026-12-14)  =========================
//
// KENAPA ADA: "bisa kamu tambahkan filter tahun". Dengan 507 film yang belum
// di-QC, mengerjakannya berurutan dari atas tidak punya ujung yang terasa.
// Memilih satu tahun memecahnya jadi tumpukan yang bisa diselesaikan — dan
// film setahun biasanya berasal dari gelombang unggahan yang sama, jadi
// masalahnya pun cenderung mirip.

/**
 * Ambil tahun 4 digit dari nilai IMDb.
 *
 * ⚠️ IMDb memulangkan RENTANG untuk serial: "2024–2027", "2026–" (dengan tanda
 * pisah panjang, bukan hubung biasa). Diukur di katalog produksi 2026-12-14:
 * 14 film memakai bentuk itu. Tanpa penormalan, "2026" dan "2026–" jadi DUA
 * pilihan terpisah di dropdown — dan admin yang memilih salah satunya diam-diam
 * kehilangan film yang sebenarnya setahun.
 *
 * Yang diambil tahun MULAI: itu yang dipakai orang menyebut sebuah judul.
 */
export function normalkanTahun(mentah: string): string {
  return (String(mentah ?? "").match(/\d{4}/) ?? [""])[0];
}

/**
 * Tahun dari judul berformat "Judul Film (2023)".
 *
 * Cadangan untuk film yang belum dicocokkan ke IMDb — 24 film per 2026-12-14.
 *
 * ⚠️ HANYA angka dalam KURUNG di UJUNG judul. Aturan selonggar "empat angka di
 * mana saja" akan membaca "Blade Runner 2049" sebagai tahun 2049 dan "2012"
 * sebagai tahun 2012 — keduanya judul, bukan tahun rilis, dan salahnya senyap:
 * filmnya cuma pindah ke kelompok tahun yang keliru.
 */
export function tahunDariJudul(judul: string): string {
  return (String(judul ?? "").match(/\((\d{4})\)\s*$/) ?? ["", ""])[1];
}

/** Nilai dropdown yang berarti "jangan saring menurut tahun". */
export const TAHUN_SEMUA = "";

/**
 * Daftar tahun yang ada di katalog + berapa filmnya, TERBARU DULU.
 *
 * Film tanpa tahun sengaja TIDAK dibuatkan baris sendiri: ia tetap terjangkau
 * lewat "Semua tahun", dan baris "(tanpa tahun)" di dropdown lebih sering
 * menimbulkan pertanyaan daripada menyelesaikan pekerjaan.
 */
export function hitungTahun<T extends { id: string }>(
  videos: readonly T[],
  tahun: Record<string, string> = {},
): { tahun: string; jumlah: number }[] {
  const per = new Map<string, number>();
  for (const v of videos) {
    const t = tahun[v.id];
    if (t) per.set(t, (per.get(t) ?? 0) + 1);
  }
  return [...per.entries()]
    .map(([t, jumlah]) => ({ tahun: t, jumlah }))
    .sort((a, b) => b.tahun.localeCompare(a.tahun));
}

/** Saring daftar menurut tahun. Selalu array baru, alasan sama dengan saringan lain. */
export function saringVideoTahun<T extends { id: string }>(
  videos: readonly T[],
  tahun: Record<string, string> = {},
  pilihan: string = TAHUN_SEMUA,
): T[] {
  if (!pilihan) return [...videos];
  return videos.filter((v) => tahun[v.id] === pilihan);
}
