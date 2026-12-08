// -------------------------------------------------------------------------
// PENYEDIA SUBTITLE BERKUNCI (Wyzie) — bagian yang MURNI.
//
// KENAPA ADA (owner 2026-12-08): isi massal lewat OpenSubtitles tanpa kunci
// berhenti di 31 film. Rantai unduhannya diikuti sampai ujung dan ternyata
// `dl.opensubtitles.org` → `/captcha2/` → `/.within.website/` → 401
// "Making sure you're not a bot!" — batas harian tercapai, dan itu TIDAK bisa
// (dan tidak boleh) diakali dari kode.
//
// Wyzie menyediakan kunci GRATIS dengan 1.000 permintaan/hari (dibaca dari
// halaman resminya 2026-12-08: "Keys are free", "每日 1,000 次请求"), dan satu
// kunci itu mencari ke 15 sumber sekaligus. 720 film = 720 pencarian, masih di
// bawah batas.
//
// ⚠️ BATAS JUJUR: bentuk balasan Wyzie BELUM pernah dilihat utuh — endpointnya
// menolak semua permintaan tanpa kunci, dan kunci itu milik owner (tidak boleh
// lewat chat). Yang diketahui pasti dari contoh di halaman resminya:
//
//   GET /search?id=tt1727587&key=KUNCI&language=en
//   [ { "language": "en", "display": "English", "format": "srt", "source": "charlie" } ]
//
// Nama field ALAMAT berkasnya tidak terlihat di contoh itu. Karena itu pembaca
// di bawah mencoba beberapa nama yang lazim dan — kalau tak satu pun cocok —
// memulangkan daftar KOSONG dengan sebab yang bisa dibaca admin, bukan menebak.
// -------------------------------------------------------------------------

import { periksaAlamatSubtitle } from "./playly-subtitle";

/** Alamat dasar API. Dipisah supaya bisa diganti tanpa menyentuh logika. */
export const WYZIE_BASE = "https://sub.wyzie.ru";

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
 * Kunci TIDAK pernah ikut dicatat ke log mana pun — pemanggilnya hanya
 * memegang hasilnya, dan pesan galat di route sengaja tidak menyertakan URL.
 */
export function urlCariWyzie(imdbId: string, lang: string, kunci: string): string {
  const q = new URLSearchParams({
    id: imdbId.startsWith("tt") ? imdbId : `tt${imdbId}`,
    language: lang,
    key: kunci,
  });
  return `${WYZIE_BASE}/search?${q.toString()}`;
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
  const cocok = daftar.filter((s) => !s.lang || s.lang === mau || s.lang.startsWith(`${mau}-`));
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
