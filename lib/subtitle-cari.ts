// -------------------------------------------------------------------------
// CARI SUBTITLE OTOMATIS — bagian yang MURNI (tanpa jaringan).
//
// KENAPA ADA (owner 2026-12-07, lanjutan dari panel Subtitle): mengisi subtitle
// satu per satu menuntut owner mencari berkasnya sendiri di internet. Fitur ini
// mencarikannya, tapi KEPUTUSANNYA tetap di tangan owner — lihat peringatan di
// bawah.
//
// ⚠️ KENAPA HASILNYA TIDAK PERNAH DIPASANG OTOMATIS. Diukur 2026-12-07 dengan
// memanggil rest.opensubtitles.org sungguhan: pencarian judul "The Runner"
// memulangkan 97 hasil, dan tiga teratas adalah "Maze Runner The Scorch Trials
// (2015)", "Blade Runner 2099 S01E08", baru kemudian "The Runner 2026" yang
// benar. Memasang hasil teratas otomatis berarti memasang subtitle FILM LAIN,
// dan kerusakan itu tidak memunculkan error apa pun — penonton cuma melihat
// dialog yang tidak nyambung. Karena itu fungsi di sini hanya MENGURUTKAN dan
// MENILAI; yang memilih tetap manusia yang melihat judulnya.
//
// Sengaja tanpa jaringan supaya aturan penilaiannya bisa diuji tanpa menyentuh
// layanan luar. Pemanggilan jaringan ada di
// app/api/admin/playly/subtitle/cari/route.ts.
// -------------------------------------------------------------------------

/** Satu pilihan subtitle yang ditawarkan ke admin. */
export type KandidatSubtitle = {
  /** Id berkas di penyedia — dipakai saat admin menekan "Pakai ini". */
  id: string;
  /** Nama berkas aslinya; inilah yang dibaca admin untuk menilai cocok/tidak. */
  namaBerkas: string;
  /** Judul film menurut penyedia. */
  judulFilm: string;
  tahun: string;
  /** Besar berkas dalam byte. */
  bytes: number;
  /** Berapa kali diunduh orang — penanda kasar bahwa berkasnya waras. */
  unduhan: number;
  /** Alamat unduh; divalidasi host-nya di route sebelum disentuh. */
  alamat: string;
  /** Nilai kecocokan 0-100, dipakai mengurutkan DAN ditampilkan ke admin. */
  skor: number;
  /** true = penyedia menandainya episode serial, bukan film utuh. */
  episode: boolean;
};

/** Format yang pemutar kita bisa pakai. Selain ini tidak ditawarkan sama sekali. */
const FORMAT_DIPAKAI = new Set(["srt", "vtt"]);

/** Kata yang tidak membedakan apa pun saat mencocokkan judul. */
const KATA_UMUM = new Set(["the", "a", "an", "of", "and", "dan", "di", "yang"]);

/** Pecah judul jadi kata-kata penting, huruf kecil, tanpa tanda baca. */
function kataPenting(teks: string): string[] {
  return teks
    .toLowerCase()
    .replace(/[^a-z0-9\s]+/g, " ")
    .split(/\s+/)
    .filter((k) => k.length > 1 && !KATA_UMUM.has(k));
}

/**
 * Nilai seberapa mungkin sebuah hasil benar-benar milik film yang dicari.
 *
 * Bukan ilmu pasti — ini alat bantu URUTAN, bukan penentu. Angkanya ikut
 * ditampilkan ke admin supaya ia tahu seberapa yakin mesin, bukan disembunyikan
 * lalu dipakai diam-diam untuk memilih.
 */
export function nilaiKecocokan(
  kandidat: { namaBerkas: string; judulFilm: string; tahun: string; unduhan: number },
  dicari: { judul: string; tahun?: string },
): number {
  const mau = kataPenting(dicari.judul);
  if (!mau.length) return 0;

  const punya = new Set([
    ...kataPenting(kandidat.judulFilm),
    ...kataPenting(kandidat.namaBerkas),
  ]);

  const cocok = mau.filter((k) => punya.has(k)).length;
  // Bobot terbesar di kecocokan kata judul: itu satu-satunya petunjuk yang
  // benar-benar membedakan "The Runner" dari "Maze Runner".
  let skor = Math.round((cocok / mau.length) * 70);

  // Tahun yang sama menambah keyakinan besar — judul kembar antar-tahun adalah
  // cara paling umum salah ambil (film remake, serial sejudul).
  if (dicari.tahun && kandidat.tahun && dicari.tahun === kandidat.tahun) skor += 25;
  else if (dicari.tahun && kandidat.tahun && dicari.tahun !== kandidat.tahun) skor -= 15;

  // Populer = sedikit lebih mungkin waras, tapi sengaja kecil bobotnya: subtitle
  // film terkenal yang SALAH tetap lebih banyak diunduh daripada yang benar.
  if (kandidat.unduhan > 1000) skor += 5;
  else if (kandidat.unduhan > 100) skor += 3;

  return Math.max(0, Math.min(100, skor));
}

/**
 * Ubah balasan mentah penyedia jadi daftar kandidat yang sudah disaring,
 * dinilai, dan diurutkan — yang paling mungkin benar di atas.
 *
 * Menerima `unknown` karena isinya datang dari layanan LUAR: bentuknya bisa
 * berubah kapan saja tanpa memberi tahu siapa pun. Baris yang tidak dikenali
 * dilewati, bukan membuat seluruh pencarian gagal.
 */
export function susunKandidat(
  mentah: unknown,
  dicari: { judul: string; tahun?: string },
  batas = 12,
): KandidatSubtitle[] {
  if (!Array.isArray(mentah)) return [];

  const out: KandidatSubtitle[] = [];
  for (const baris of mentah) {
    if (!baris || typeof baris !== "object") continue;
    const r = baris as Record<string, unknown>;

    const format = String(r.SubFormat ?? "").toLowerCase();
    if (!FORMAT_DIPAKAI.has(format)) continue;

    const alamat = String(r.SubDownloadLink ?? "").trim();
    const id = String(r.IDSubtitleFile ?? "").trim();
    if (!alamat || !id) continue;

    const namaBerkas = String(r.SubFileName ?? "").trim() || "(tanpa nama)";
    const judulFilm = String(r.MovieName ?? "").trim();
    const tahun = String(r.MovieYear ?? "").trim();
    const unduhan = Number(r.SubDownloadsCnt ?? 0) || 0;

    out.push({
      id,
      namaBerkas,
      judulFilm,
      tahun,
      bytes: Number(r.SubSize ?? 0) || 0,
      unduhan,
      alamat,
      skor: nilaiKecocokan({ namaBerkas, judulFilm, tahun, unduhan }, dicari),
      episode: String(r.MovieKind ?? "").toLowerCase() === "episode",
    });
  }

  // Skor menurun; seri diseimbangkan oleh jumlah unduhan supaya urutannya tetap
  // sama tiap kali dibuka (daftar yang berubah urutan sendiri membingungkan).
  out.sort((a, b) => b.skor - a.skor || b.unduhan - a.unduhan);
  return out.slice(0, batas);
}

/**
 * Bahasa yang panel ini bisa pasang, dipetakan dari kode OpenSubtitles.
 *
 * Sengaja HANYA bahasa yang benar-benar ada di pilihan panel: menawarkan bahasa
 * yang tidak bisa dipilih berarti memberi tahu admin ada jalan, lalu
 * menutupnya — lebih menyebalkan daripada diam.
 */
const KODE_BAHASA: Record<string, { kode: string; label: string }> = {
  ind: { kode: "id", label: "Indonesia" },
  eng: { kode: "en", label: "English" },
  chi: { kode: "zh", label: "Mandarin" },
  zht: { kode: "zh", label: "Mandarin" },
  zhe: { kode: "zh", label: "Mandarin" },
};

/** Satu bahasa yang punya subtitle untuk film ini, beserta berapa banyak. */
export type BahasaTersedia = { kode: string; label: string; jumlah: number };

/**
 * Bahasa apa saja yang PUNYA subtitle untuk film ini.
 *
 * KENAPA ADA (owner 2026-12-07, saat menguji "Dead Howling 2026"): pencarian
 * bahasa Indonesia memulangkan NOL, dan panel cuma berkata "tidak ketemu" —
 * padahal film yang sama punya 9 subtitle bahasa lain, 3 di antaranya Inggris.
 * Pesan buntu itu menyembunyikan jalan yang sebenarnya terbuka. Dengan ini
 * admin diberi tahu: "Indonesia tidak ada, tapi English ada 3".
 *
 * Fungsi MURNI; yang memanggil jaringan tetap route-nya.
 */
export function ringkasBahasaTersedia(mentah: unknown): BahasaTersedia[] {
  if (!Array.isArray(mentah)) return [];

  const hitung = new Map<string, BahasaTersedia>();
  for (const baris of mentah) {
    if (!baris || typeof baris !== "object") continue;
    const r = baris as Record<string, unknown>;
    if (!FORMAT_DIPAKAI.has(String(r.SubFormat ?? "").toLowerCase())) continue;

    const peta = KODE_BAHASA[String(r.SubLanguageID ?? "").toLowerCase()];
    if (!peta) continue;

    const ada = hitung.get(peta.kode);
    if (ada) ada.jumlah++;
    else hitung.set(peta.kode, { ...peta, jumlah: 1 });
  }

  return [...hitung.values()].sort((a, b) => b.jumlah - a.jumlah);
}

/**
 * Judul film yang dipakai sebagai kata kunci pencarian.
 *
 * Judul di katalog Playly sering membawa embel-embel yang justru MENJAUHKAN
 * hasil — tahun dalam kurung, penanda mutu, nama grup rilis. Dibersihkan di
 * sini, dan tahunnya dikeluarkan terpisah supaya bisa dipakai menilai
 * kecocokan, bukan ikut jadi kata kunci.
 */
export function pecahJudul(judulMentah: string): { judul: string; tahun?: string } {
  const asli = judulMentah.trim();
  // Tahun 19xx/20xx di mana pun, dalam kurung atau tidak.
  const tahun = asli.match(/\b(19|20)\d{2}\b/)?.[0];

  const judul = asli
    .replace(/\((19|20)\d{2}\)/g, " ")
    .replace(/\b(19|20)\d{2}\b/g, " ")
    .replace(
      /\b(1080p|720p|480p|2160p|4k|web-?dl|webrip|bluray|brrip|hdrip|hdcam|cam|hdts|x264|x265|hevc|aac|dts|subtitle indonesia|sub indo|full movie|dubbing)\b/gi,
      " ",
    )
    // Sisa tanda pemisah di ujung setelah potongan di atas dibuang.
    .replace(/[\-_.]+/g, " ")
    .replace(/\s{2,}/g, " ")
    .trim();

  return { judul: judul || asli, tahun };
}
