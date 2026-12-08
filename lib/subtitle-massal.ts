// -------------------------------------------------------------------------
// ISI SUBTITLE MASSAL — bagian yang MURNI (tanpa jaringan/database).
//
// KENAPA ADA (owner 2026-12-08): "saya harus isi satu persatu dan itu take
// time, bisa kamu buat jadi otomatis bro". Katalognya 775 film; mengisi satu
// per satu memang tidak realistis.
//
// ⚠️ ATURAN PALING PENTING DI BERKAS INI: MASSAL HANYA LEWAT NOMOR IMDb,
// TIDAK PERNAH LEWAT JUDUL. Diukur 2026-12-08 dengan memanggil penyedia
// sungguhan:
//
//   film                 lewat IMDb              lewat judul
//   Fast X               1 film  (tepat)         2 film (ada "2 Fast 2 Furious")
//   Deadpool & Wolverine 1 film  (tepat)         1 film
//   Dune: Part Two       1 film  (tepat)         1 film
//   Ballerina            0 hasil (aman)          10 film berbeda
//   The Runner           0 hasil (aman)          29 film berbeda, benar di urutan 3
//
// Lewat IMDb tidak pernah menunjuk film lain, dan saat tidak ketemu ia
// memulangkan NOL — bukan tebakan. Lewat judul, satu klik massal akan memasang
// subtitle film yang salah ke puluhan judul sekaligus, tanpa satu pun error.
// Itu sebabnya film tanpa nomor IMDb SENGAJA dilewati, bukan "dicoba saja".
// -------------------------------------------------------------------------

/** Satu film yang dipertimbangkan untuk diisi otomatis. */
export type CalonMassal = {
  videoId: string;
  judul: string;
  /** Nomor IMDb tanpa awalan "tt". Kosong = tidak layak massal. */
  imdbId: string;
};

/** Kenapa sebuah film tidak ikut diproses. Dipakai apa adanya di layar admin. */
export type AlasanLewat = "tanpa-imdb" | "sudah-ada";

export type HasilSaring = {
  /** Film yang akan diproses, urut seperti daftar aslinya. */
  layak: CalonMassal[];
  /** Film yang dilewati + alasannya, untuk dilaporkan ke admin. */
  dilewati: { videoId: string; judul: string; alasan: AlasanLewat }[];
};

/** Nomor IMDb yang bentuknya masuk akal (5-10 digit, boleh berawalan "tt"). */
export function rapikanImdbId(mentah: unknown): string {
  const s = String(mentah ?? "").trim().replace(/^tt/i, "");
  return /^\d{5,10}$/.test(s) ? s : "";
}

/**
 * Pilih film mana yang ikut diisi otomatis.
 *
 * Dua yang dilewati, keduanya disengaja:
 *   - "tanpa-imdb"  : tidak punya nomor IMDb. Mencarinya lewat judul berarti
 *                     mempertaruhkan subtitle film lain terpasang diam-diam
 *                     (lihat tabel di kepala berkas).
 *   - "sudah-ada"   : bahasa itu sudah terisi. Menimpanya akan membuang
 *                     pekerjaan yang sudah dikerjakan admin dengan tangan, dan
 *                     itu kehilangan yang tidak bisa dibatalkan.
 */
export function saringCalonMassal(
  semua: readonly CalonMassal[],
  sudahPunya: (videoId: string) => boolean,
): HasilSaring {
  const layak: CalonMassal[] = [];
  const dilewati: HasilSaring["dilewati"] = [];

  for (const c of semua) {
    const imdbId = rapikanImdbId(c.imdbId);
    if (sudahPunya(c.videoId)) {
      dilewati.push({ videoId: c.videoId, judul: c.judul, alasan: "sudah-ada" });
    } else if (!imdbId) {
      dilewati.push({ videoId: c.videoId, judul: c.judul, alasan: "tanpa-imdb" });
    } else {
      layak.push({ ...c, imdbId });
    }
  }

  return { layak, dilewati };
}

/**
 * Berapa film diproses dalam SATU permintaan.
 *
 * Kecil dengan sengaja: tiap film menuntut dua panggilan ke layanan luar
 * (cari + unduh), dan satu permintaan HTTP yang menggantung terlalu lama akan
 * diputus hosting di tengah jalan — menyisakan sebagian film terisi tanpa ada
 * yang tahu sampai mana. Panel memanggilnya berulang sampai habis, jadi batas
 * ini TIDAK membatasi berapa film yang bisa diisi, hanya berapa per giliran.
 */
export const UKURAN_BATCH = 8;

/** Potong daftar jadi satu giliran kerja. */
export function ambilBatch<T>(daftar: readonly T[], mulai: number, ukuran = UKURAN_BATCH): T[] {
  return daftar.slice(mulai, mulai + ukuran);
}

/** Satu baris balasan penyedia yang dinilai untuk dipilih. */
export type BarisPenyedia = {
  IDSubtitleFile?: unknown;
  SubFileName?: unknown;
  SubFormat?: unknown;
  SubSize?: unknown;
  SubDownloadsCnt?: unknown;
  SubFromTrusted?: unknown;
  MovieName?: unknown;
  MovieYear?: unknown;
};

export type PilihanMassal = {
  id: string;
  namaBerkas: string;
  bytes: number;
  unduhan: number;
  judulFilm: string;
};

/** Format yang pemutar bisa pakai. */
const FORMAT_DIPAKAI = new Set(["srt", "vtt"]);

/**
 * Pilih SATU subtitle terbaik dari hasil pencarian lewat nomor IMDb.
 *
 * Tidak perlu menilai kecocokan judul di sini — seluruh hasil pencarian IMDb
 * sudah menunjuk film yang sama (dibuktikan di tabel kepala berkas). Yang
 * dinilai tinggal MUTU berkasnya: diunggah akun tepercaya lebih dulu, lalu
 * yang paling banyak diunduh orang.
 *
 * Mengembalikan null kalau tidak ada yang layak — dan null berarti film itu
 * DILEWATI, bukan diisi dengan tebakan.
 */
export function pilihTerbaikDariImdb(mentah: unknown): PilihanMassal | null {
  if (!Array.isArray(mentah)) return null;

  const layak: PilihanMassal[] = [];
  const tepercaya = new Set<string>();

  for (const baris of mentah) {
    if (!baris || typeof baris !== "object") continue;
    const r = baris as BarisPenyedia;
    if (!FORMAT_DIPAKAI.has(String(r.SubFormat ?? "").toLowerCase())) continue;

    const id = String(r.IDSubtitleFile ?? "").trim();
    if (!/^\d{1,20}$/.test(id)) continue;

    const pilihan: PilihanMassal = {
      id,
      namaBerkas: String(r.SubFileName ?? "").trim() || "(tanpa nama)",
      bytes: Number(r.SubSize ?? 0) || 0,
      unduhan: Number(r.SubDownloadsCnt ?? 0) || 0,
      judulFilm: String(r.MovieName ?? "").trim(),
    };
    layak.push(pilihan);
    if (String(r.SubFromTrusted ?? "").toLowerCase() === "1") tepercaya.add(id);
  }

  if (!layak.length) return null;

  layak.sort((a, b) => {
    const ta = tepercaya.has(a.id) ? 1 : 0;
    const tb = tepercaya.has(b.id) ? 1 : 0;
    if (ta !== tb) return tb - ta;
    return b.unduhan - a.unduhan;
  });

  return layak[0];
}
