// -------------------------------------------------------------------------
// PENYEDIA SUBTITLE BERKUNCI (Wyzie) — bagian yang MURNI.
//
// KENAPA ADA (owner 2026-12-08): isi massal lewat OpenSubtitles tanpa kunci
// berhenti di 31 film. Rantai unduhannya diikuti sampai ujung dan ternyata
// `dl.opensubtitles.org` → `/captcha2/` → `/.within.website/` → 401
// "Making sure you're not a bot!" — batas harian tercapai, dan itu TIDAK bisa
// (dan tidak boleh) diakali dari kode.
//
// Wyzie menyediakan kunci GRATIS dengan 1.000 permintaan per hari UTC.
//
// ✅ KONTRAK RESMINYA SUDAH DIBACA 2026-12-09 (docs.wyzie.io/subs/usage/direct
// dan /subs/usage/api-keys) — catatan lama di sini mengaku "bentuk balasan
// belum pernah dilihat utuh", dan itu TIDAK BERLAKU LAGI. Yang terkonfirmasi:
//
//   GET /search?id=tt3659388&key=KUNCI&language=en
//   [ { "id": "1955024019",
//       "url": "https://sub.wyzie.io/c/<..>?format=srt&encoding=UTF-8&tok=..",
//       "format": "srt", "encoding": "UTF-8",
//       "display": "English", "language": "en", ... } ]
//
// Jadi nama field alamatnya `url` — entri PERTAMA di FIELD_ALAMAT di bawah,
// sehingga pembacanya memang cocok. Daftar nama lain tetap ditahan sebagai
// gagal-aman kalau penyedia menambah bentuk baru; ia tidak merugikan apa pun.
//
// 💰 ONGKOS tiap panggilan (dari /subs/usage/api-keys, tabel "Hitting the
// Limit") — angka ini yang menentukan berapa film bisa dikerjakan per hari:
//   • pencarian = 1 permintaan per SUMBER yang dijalankan (bawaan: 1 sumber,
//     namanya `charlie`; `source=all` memakai semua sumber = jauh lebih mahal.
//     Paket gratis cuma boleh charlie, oscar, quebec, xray)
//   • unduhan   = 1 permintaan
//   • 404 "No subtitles found" TETAP menghabiskan 1 permintaan; 400 (permintaan
//     kita yang salah bentuk) tidak ditagih sama sekali
// Jadi satu film = 1 permintaan kalau subtitle-nya tak ada, 2 kalau ada.
//
// ⚠️ 404 BUKAN KEGAGALAN — ini sudah pernah salah dibaca. Tabel galat resmi
// (/subs/usage/direct §Errors) menyebut 404 = "No subtitles found", yaitu
// jawaban SAH "film ini memang tidak punya subtitle". Sampai 2026-12-09 kode
// memperlakukannya sebagai kerusakan, sehingga panel owner menampilkan
// "28 gagal · 0 tidak ada" — hitungan "tidak ada" tak pernah terisi, dan jalur
// cadangan tanpa kunci tak pernah sempat dicoba untuk film-film itu.
// -------------------------------------------------------------------------

import { periksaAlamatSubtitle } from "./playly-subtitle";

/**
 * Alamat dasar API. Dipisah supaya bisa diganti tanpa menyentuh logika.
 *
 * ⚠️ WAJIB `.io`, JANGAN dikembalikan ke `.ru`. Diukur 2026-12-09:
 * `https://sub.wyzie.ru/search?...` membalas `301 Moved Permanently` ke
 * `https://sub.wyzie.io/search?...` — seluruh query ikut terbawa (kunci
 * termasuk), jadi jawabannya tetap BENAR, tapi tiap pencarian menempuh dua
 * perjalanan jaringan: satu cuma untuk diberi tahu "pindah ke sana".
 * Untuk 786 film itu 786 perjalanan sia-sia plus satu titik gagal tambahan
 * yang tidak membeli apa pun.
 */
export const WYZIE_BASE = "https://sub.wyzie.io";

/** Nama field yang mungkin memuat alamat berkas subtitle. */
const FIELD_ALAMAT = ["url", "link", "download", "file", "src", "subtitle", "href"];

/** Satu subtitle yang ditawarkan Wyzie. */
export type SubtitleWyzie = {
  lang: string;
  format: string;
  /** Alamat berkas; SUDAH lolos pagar `periksaAlamatSubtitle`. */
  alamat: string;
  /** Nama sumber aslinya (opensubtitles, podnapisi, dll) — ditampilkan ke admin. */
  sumber: string;
};

/** Format yang pemutar kita bisa pakai. */
const FORMAT_DIPAKAI = new Set(["srt", "vtt"]);

/**
 * Rakit alamat pencarian. Kunci masuk sebagai query param sesuai contoh resmi.
 *
 * `lang` boleh SATU bahasa atau BEBERAPA sekaligus. Dokumentasi resminya
 * menerima daftar dipisah koma (`/search?id=..&language=en,es`), dan ongkosnya
 * tetap **1 permintaan** — jadi mencari tiga bahasa dalam satu panggilan
 * menghemat dua permintaan per film dibanding memanggilnya tiga kali.
 * Urutan yang dikirim DIPERTAHANKAN: pemanggil menaruh bahasa yang paling
 * dibutuhkan paling depan, supaya kalau penyedia suatu saat cuma menghormati
 * bahasa pertama, yang didapat tetap yang diminta.
 *
 * Kunci TIDAK pernah ikut dicatat ke log mana pun — pemanggilnya hanya
 * memegang hasilnya, dan pesan galat di route sengaja tidak menyertakan URL.
 */
export function urlCariWyzie(
  imdbId: string,
  lang: string | readonly string[],
  kunci: string,
): string {
  const mentah = typeof lang === "string" ? [lang] : lang;
  // Set menjaga urutan kemunculan pertama, sekaligus membuang kembar — daftar
  // ber-kembar membuat penyedia menghitung sumber dua kali tanpa manfaat.
  const daftar = [
    ...new Set(mentah.map((l) => l.trim().toLowerCase()).filter(Boolean)),
  ];
  const q = new URLSearchParams({
    id: imdbId.startsWith("tt") ? imdbId : `tt${imdbId}`,
    language: daftar.join(","),
    key: kunci,
  });
  return `${WYZIE_BASE}/search?${q.toString()}`;
}

/**
 * Header yang menyertai TIAP permintaan ke Wyzie.
 *
 * KENAPA PERLU — bukan hiasan. Dokumentasi resminya ("Rate Limits and Avoiding
 * Flags", docs.wyzie.io/subs/usage/rate-limits, dibaca 2026-12-09) menyebut
 * kunci bisa DITAHAN OTOMATIS kalau lalu lintasnya bervolume tinggi dan datang
 * dari IP datacenter/hosting — dan server kita memang di hosting (Railway),
 * persis profil yang disebut itu. Dari daftar saran resminya, dua hal bisa
 * dipenuhi dari kode: kirim `User-Agent` yang menjelaskan diri, dan `Referer`
 * situs yang sungguhan memakai kunci itu. Sisanya (verifikasi domain) hanya
 * bisa dikerjakan pemilik akun.
 *
 * Fungsi MURNI: alamat situs dikirim pemanggil, bukan dibaca dari env di sini,
 * supaya bisa diuji tanpa merakit env palsu.
 */
export function headerWyzie(situs: string): Record<string, string> {
  const bersih = situs.trim().replace(/\/+$/, "");
  return {
    Accept: "application/json",
    "User-Agent": `Layarindo/1.0 (+${bersih})`,
    Referer: `${bersih}/`,
  };
}

/** Sebab penolakan Wyzie; tiap sebab punya LANGKAH PERBAIKAN yang berbeda. */
export type SebabPenolakan =
  | "jatah-harian"
  | "terlalu-sering"
  | "kunci-ditahan"
  | "kunci-salah"
  | "kunci-dibatasi"
  | "kunci-hilang"
  | "sumber-berbayar"
  | "saldo-habis";

/** Penolakan Wyzie yang sudah diterjemahkan jadi sebab + langkah perbaikan. */
export type PenolakanWyzie = {
  sebab: SebabPenolakan;
  /** Penjelasan + langkah perbaikan; tampil APA ADANYA ke admin. */
  pesan: string;
  /** Kapan penyedia bilang boleh kembali (ISO), kalau ia menyebutkannya. */
  kembaliPada?: string;
};

/**
 * Terjemahkan penolakan Wyzie jadi sebab yang bisa ditindaklanjuti.
 *
 * KENAPA ADA (pelajaran 2026-12-08, mahal): seluruh sesi habis untuk menebak
 * ARTI satu angka. Owner menjalankan 701 film dan mendapat 376 kegagalan
 * bertuliskan "Layanan subtitle membalas 429 saat pencarian" — satu pesan yang
 * (a) tidak menyebut penyedia MANA yang menolak, padahal ada dua jalur, dan
 * (b) tidak membedakan "jatah hari ini habis" dari "permintaanmu terlalu
 * rapat". Keduanya menuntut tindakan yang BERBEDA: yang pertama ditunggu
 * sampai tengah malam UTC, yang kedua diperlambat jedanya. Tanpa pembedaan
 * itu, satu-satunya jalan maju adalah mencoba-coba.
 *
 * Pemetaannya diambil dari dokumentasi resmi, bukan dikira-kira
 * (docs.wyzie.io/subs/usage/api-keys §"Hitting the Limit" + §"Key on Hold",
 * dan /subs/usage/rate-limits §"What Gets a Key Flagged").
 *
 * Fungsi MURNI. `null` = bukan penolakan yang kita kenali; pemanggil
 * menanganinya sebagai kegagalan biasa, BUKAN menebak sebabnya.
 */
export function bacaPenolakanWyzie(status: number, mentah: unknown): PenolakanWyzie | null {
  const r = (mentah && typeof mentah === "object" ? mentah : {}) as Record<string, unknown>;
  const kata = `${r.message ?? ""} ${r.details ?? ""}`.toLowerCase();
  const kembaliPada = typeof r.reset_at === "string" && r.reset_at.trim() ? r.reset_at : undefined;

  if (status === 402) {
    return {
      sebab: "saldo-habis",
      pesan:
        "Saldo berbayar Wyzie sudah habis, jadi pencarian & unduhan ditolak. Yang sudah terisi " +
        "tetap tersimpan. Isi ulang di https://sub.wyzie.io/topup lalu jalankan lagi.",
    };
  }

  // 401 "API key required" = kuncinya TIDAK IKUT terkirim sama sekali.
  // Dibedakan dari 403 "Invalid API key" (kunci terkirim tapi tidak dikenali)
  // karena langkah perbaikannya berbeda: yang ini env-nya kosong/tak terbaca,
  // yang itu isinya yang salah.
  if (status === 401) {
    return {
      sebab: "kunci-hilang",
      pesan:
        "Wyzie bilang permintaan kita datang TANPA kunci. Artinya WYZIE_API_KEY di panel hosting " +
        "kosong atau tidak terbaca server. Isi/ulangi nilainya di Railway, lalu jalankan lagi.",
    };
  }

  if (status === 403) {
    // "Provider not available on free plan" — sumber yang diminta Pro-only.
    // Didahulukan dari cabang kunci-salah di bawah: tanpa ini pesannya akan
    // menuduh kuncinya tidak sah, dan admin mencari masalah di tempat yang
    // salah padahal kuncinya baik-baik saja.
    if (/free plan|not available on free/.test(kata)) {
      return {
        sebab: "sumber-berbayar",
        pesan:
          "Sumber subtitle yang diminta hanya untuk paket Pro, sedangkan kunci kita paket gratis. " +
          "Paket gratis bisa memakai sumber charlie, oscar, quebec, dan xray — jangan paksa " +
          "sumber lain lewat parameter `source`.",
      };
    }
    // "Key on hold" = ditahan OTOMATIS karena volume tinggi dari IP hosting.
    // Ini risiko nyata bagi kita, bukan kemungkinan teoretis: server kita di
    // Railway, dan dokumennya menyebut IP datacenter sebagai pemicunya.
    if (/on hold|hold|paused/.test(kata)) {
      return {
        sebab: "kunci-ditahan",
        pesan:
          "Kunci Wyzie DITAHAN otomatis — biasanya karena banyak permintaan dari IP hosting, dan " +
          "server kita memang di hosting. Yang sudah terisi tetap tersimpan. Cara memulihkannya " +
          "seketika: verifikasi domain layarindo.online di https://sub.wyzie.io/verify (lewat DNS " +
          "TXT atau meta tag). Kunci yang domainnya sudah terverifikasi tidak pernah ditahan " +
          "otomatis lagi.",
      };
    }
    if (/not allowed/.test(kata)) {
      return {
        sebab: "kunci-dibatasi",
        pesan:
          "Kunci Wyzie dibatasi hanya untuk IP/situs tertentu, dan server kita tidak termasuk. " +
          "Buka dash.wyzie.io → API keys → \"Where Keys Work\", lalu longgarkan aturannya.",
      };
    }
    return {
      sebab: "kunci-salah",
      pesan:
        "Wyzie menolak kuncinya (tidak sah). Periksa WYZIE_API_KEY di panel hosting: bentuknya " +
        "\"wyzie-\" + 32 karakter, dan pastikan tidak ada tanda kutip atau spasi yang ikut " +
        "tersimpan.",
    };
  }

  if (status === 429) {
    // Dokumennya tegas: jatah gratis habis -> 429 "Daily request limit reached"
    // DENGAN `reset_at` di JSON. Jadi dua penanda itulah yang dipakai, bukan
    // tebakan dari banyaknya kegagalan.
    if (kembaliPada || /daily|per day|limit reached/.test(kata)) {
      return {
        sebab: "jatah-harian",
        kembaliPada,
        pesan:
          "Jatah harian kunci Wyzie sudah habis (paket gratis = 1.000 permintaan per hari UTC). " +
          "Yang sudah terisi tetap tersimpan, dan tidak ada yang rusak. Jatahnya berganti tengah " +
          "malam UTC = pukul 07.00 WIB; jalankan lagi sesudah itu.",
      };
    }
    return {
      sebab: "terlalu-sering",
      pesan:
        "Wyzie menolak karena permintaan kita terlalu rapat — ini soal KECEPATAN, bukan jatah " +
        "harian. Yang sudah terisi tetap tersimpan. Coba lagi beberapa menit lagi; kalau " +
        "berulang terus, jedanya perlu diperlambat.",
    };
  }

  return null;
}

/**
 * Baca balasan Wyzie jadi daftar subtitle yang siap dipakai.
 *
 * Fungsi MURNI. Alamat tiap baris dilewatkan `periksaAlamatSubtitle` — pagar
 * yang sama dengan alamat ketikan admin. Itu PERLU di sini: Wyzie merangkum 15
 * sumber, jadi alamatnya bisa menunjuk host mana pun, dan daftar-host-boleh
 * yang sempit tidak mungkin disusun. Yang dijaga: wajib https, dan menolak
 * alamat yang mengarah ke dalam jaringan server sendiri (anti-SSRF).
 */
export function bacaBalasanWyzie(mentah: unknown): SubtitleWyzie[] {
  if (!Array.isArray(mentah)) return [];

  const out: SubtitleWyzie[] = [];
  for (const baris of mentah) {
    if (!baris || typeof baris !== "object") continue;
    const r = baris as Record<string, unknown>;

    const format = String(r.format ?? "").toLowerCase();
    if (format && !FORMAT_DIPAKAI.has(format)) continue;

    let alamat = "";
    for (const k of FIELD_ALAMAT) {
      const v = r[k];
      if (typeof v === "string" && v.trim()) {
        const cek = periksaAlamatSubtitle(v.trim());
        if (cek.ok) {
          alamat = cek.nilai;
          break;
        }
      }
    }
    if (!alamat) continue;

    out.push({
      lang: String(r.language ?? r.lang ?? "").toLowerCase(),
      format: format || "srt",
      alamat,
      sumber: String(r.source ?? r.provider ?? "wyzie"),
    });
  }
  return out;
}

/**
 * Pilih satu subtitle untuk bahasa yang diminta.
 *
 * Penyaringan bahasa dilakukan DI SINI, bukan dipercayakan ke parameter
 * pencarian saja: kalau penyedia suatu saat melonggarkan filternya, subtitle
 * bahasa lain akan tersimpan dengan label yang salah — penonton memilih
 * Indonesia lalu mendapat teks Inggris, tanpa satu pun error.
 */
export function pilihWyzie(daftar: readonly SubtitleWyzie[], lang: string): SubtitleWyzie | null {
  const mau = lang.toLowerCase();
  // ⚠️ BARIS TANPA BAHASA DIBUANG, bukan diterima (diperketat 2026-12-09).
  // Versi lama menerimanya (`!s.lang`) dengan anggapan penyedia sudah
  // menyaring di sisinya. Anggapan itu runtuh sejak satu pencarian meminta
  // BEBERAPA bahasa sekaligus: balasannya memang bercampur, jadi baris tanpa
  // label bahasa bisa dipasang sebagai bahasa APA PUN yang sedang ditanyakan —
  // persis kerusakan senyap yang dijaga fungsi ini (penonton memilih Indonesia,
  // mendapat teks Inggris, tanpa satu pun error).
  const cocok = daftar.filter((s) => s.lang === mau || s.lang.startsWith(`${mau}-`));
  return cocok[0] ?? null;
}

/**
 * Setelan env yang dibaca di sini.
 *
 * Tipenya sengaja LONGGAR (bukan `NodeJS.ProcessEnv`), mengikuti pola
 * `readPlaylyConfig` di lib/playly.ts: fungsi ini cuma membaca satu kunci, dan
 * menuntut bentuk ProcessEnv utuh memaksa setiap pemanggil tes merakit objek
 * palsu lengkap dengan NODE_ENV — ongkos tanpa manfaat.
 */
type EnvSubtitle = Record<string, string | undefined>;

/** Benar kalau kunci Wyzie terpasang di env. */
export function adaKunciWyzie(env: EnvSubtitle = process.env): boolean {
  return Boolean(env.WYZIE_API_KEY?.trim());
}

/** Kunci Wyzie dari env, atau string kosong. */
export function kunciWyzie(env: EnvSubtitle = process.env): string {
  return env.WYZIE_API_KEY?.trim() ?? "";
}
