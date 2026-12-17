// -------------------------------------------------------------------------
// WEBHOOK PLAYLY — pintu masuk notifikasi "ada video baru / video ditarik".
//
// Bedanya dengan lib/playly.ts: di SANA kita yang memanggil Playly (menarik
// data). Di SINI Playly yang memanggil kita (mendorong data). Arah panggilan
// terbalik, jadi ancamannya ikut terbalik: alamat endpoint ini PUBLIK — siapa
// pun di internet bisa mengetuknya sambil mengaku-ngaku Playly. Nyaris seluruh
// isi berkas ini ada untuk satu hal: membuktikan yang mengetuk memang Playly,
// SEBELUM sebaris pun datanya dipakai.
//
// DUA CARA PEMBUKTIAN DITERIMA (keputusan owner 2026-09-14), karena sampai
// hari ini belum ada kepastian mana yang didukung Playly:
//
//   A. x-playly-secret     — Playly menempelkan kunci rahasia apa adanya di
//                            header. Sederhana; ini yang paling umum didukung
//                            layanan kecil. Pola yang sama sudah dipakai
//                            project ini di /api/agent/video-base.
//   B. X-Playly-Signature  — Playly menghitung HMAC-SHA256 dari badan pesan
//                            memakai kunci itu. LEBIH KUAT: kuncinya tak pernah
//                            lewat kabel, dan ISI pesannya ikut terkunci
//                            (diubah sedikit -> tanda-tangannya gugur).
//
// Keduanya memakai PLAYLY_WEBHOOK_SECRET yang sama. Menerima dua-duanya berarti
// kekuatan nyatanya setara yang TERLEMAH (A) — itu disadari dan diterima: yang
// dijaga di sini daftar video, bukan uang. Kalau suatu hari Playly memastikan
// dukungan HMAC, tutup jalur A dengan menghapus cabang verifySharedSecret di
// verifyWebhookRequest; tak ada bagian lain yang perlu berubah.
//
// Fungsi di sini sengaja MURNI (tanpa jaringan, tanpa database) supaya bisa
// diuji langsung tanpa menyalakan server — route tinggal merangkainya.
//
// BATAS JUJUR — anti-replay BELUM tertutup. skills/pembayaran/SKILL.md §2
// butir 4c meminta dedup lewat event_id unik + tolak event kadaluarsa; payload
// yang disepakati tidak memuat event_id maupun timestamp, jadi permintaan SAH
// yang pernah terekam bisa dikirim ulang orang lain apa adanya dan tetap lolos
// verifikasi (mis. menghidupkan lagi video yang sudah ditarik). Yang sudah
// tertutup: pemalsuan isi (jalur B) dan penggandaan data (idempoten by videoId).
// Cara menutupnya: minta Playly menyertakan `event_id` unik + `sent_at`, lalu
// tolak event yang id-nya sudah pernah masuk atau yang usianya lewat beberapa
// menit. Lihat skills/pembayaran/SKILL.md §2 butir 4c.
//
// SERVER-ONLY. Jangan pernah di-import dari komponen "use client":
// PLAYLY_WEBHOOK_SECRET tidak boleh ikut terkirim ke browser.
// -------------------------------------------------------------------------
import crypto from "node:crypto";
import {
  CREATOR_KEYS,
  DURATION_KEYS,
  EMBED_KEYS,
  ID_KEYS,
  POSTER_KEYS,
  THUMB_KEYS,
  TITLE_KEYS,
  extractEmbedUrl,
  isAllowedPlaylyEmbedUrl,
  normalizeThumbnail,
  parseDurationSeconds,
  pickString,
  readPlaylyConfig,
  type PlaylyConfig,
} from "./playly";
import {
  validasiLinkUnduhan,
  type DomainUnduhan,
  type LinkUnduhanMasuk,
} from "./playly-unduhan";
import { bacaDomainUnduhan } from "./playly-unduhan-domain";

/**
 * Header tempat Playly menitipkan kunci rahasia apa adanya (jalur A).
 *
 * Ditulis huruf kecil karena itulah bentuk yang disebutkan ke pihak Playly;
 * pembacaannya sendiri tidak peka huruf besar-kecil (Headers di web API sudah
 * menormalkannya), jadi "X-Playly-Secret" pun tetap terbaca.
 */
export const PLAYLY_SECRET_HEADER = "x-playly-secret";

/**
 * Header tempat Playly menitipkan tanda-tangan HMAC (jalur B).
 *
 * TERVERIFIKASI 2026-10-06: Playly benar-benar mengirim header ini — kiriman
 * pertama mereka ("Tulang Belulang Tulang (2024)", @ayy) tercatat masuk hari
 * itu, lalu kita tolak 401 karena RUMUS kita yang keliru (lihat
 * verifyWebhookSignature di bawah), bukan karena nama headernya salah.
 */
export const PLAYLY_SIGNATURE_HEADER = "X-Playly-Signature";

/**
 * Header berisi detik UNIX saat Playly mengirim.
 *
 * Bukan sekadar keterangan waktu: nilainya IKUT DIHITUNG di dalam tanda-tangan
 * (lihat verifyWebhookSignature). Sampai 2026-10-06 header ini tidak pernah
 * dibaca sama sekali, dan itulah sebab setiap kiriman sah dari Playly ditolak
 * 401 — tanda-tangan yang benar pun tak akan cocok kalau salah satu bahan
 * perhitungannya hilang.
 */
export const PLAYLY_TIMESTAMP_HEADER = "X-Playly-Timestamp";

/**
 * Nama field untuk KODE TEMPEL (HTML <iframe>, bukan alamat polos). Hanya
 * dikenal di jalur webhook, jadi sengaja TIDAK ikut di EMBED_KEYS milik
 * lib/playly.ts yang menggambarkan balasan katalog. Dicoba PALING AKHIR: kalau
 * Playly sudah mengirim alamat langsung, alamat itu yang dipakai.
 */
const EMBED_CODE_KEYS = ["embed_code", "embedCode"];

/**
 * Ringkasan/sinopsis. Katalog Playly tidak punya konsep ini sama sekali (lihat
 * tipe PlaylyVideo di lib/playly.ts), jadi daftarnya memang baru di sini.
 */
const DESCRIPTION_KEYS = [
  "description", "deskripsi", "summary", "sinopsis", "overview", "caption",
];

/**
 * Kejadian yang kita tangani. Selain ini diakui tapi tidak diproses.
 *
 * `video.downloads` BUKAN nama yang dikirim Playly — itu sebutan internal untuk
 * payload yang hanya membawa `downloads` tanpa alamat player (bentuk contoh
 * owner 2026-10-05: `{ video_id, downloads: [...] }`). Payload seperti itu
 * memperbarui link unduhan saja; data videonya tidak disentuh.
 *
 * `video.deleted` dikirim Playly untuk video yang PERNAH kita terima lewat
 * `video.published`, lalu sumbernya hilang di sana — dihapus kreatornya,
 * dijadikan privat/draf, sematannya dimatikan, atau diturunkan admin mereka
 * (pemberitahuan tim Playly ke owner, 2026-10-09). Bentuknya
 * `{ event, site, video: { id } }` dengan `id` berupa ANGKA, bukan teks —
 * pickString sudah mengubah angka jadi teks (lib/playly.ts:472), jadi tak ada
 * penanganan khusus yang perlu di sini.
 */
export type PlaylyWebhookEvent =
  | "video.published"
  // Bentuk payload sama dengan published (pemberitahuan Playly 2026-12-16:
  // keduanya membawa `video.poster`). Bedanya di route: hanya MEMPERBARUI
  // baris yang sudah ada, tidak pernah menerbitkan ulang video yang ditarik.
  | "video.updated"
  | "video.unpublished"
  | "video.deleted"
  | "video.downloads";

/**
 * Kejadian yang artinya "turunkan video ini dari situs", dengan status tujuan
 * masing-masing. Dikumpulkan di SATU tempat supaya parser dan route tak bisa
 * berbeda pendapat soal daftarnya — kalau Playly menambah nama penarikan baru,
 * cukup objek ini yang diubah.
 *
 * Keduanya sama-sama menyembunyikan video; yang membedakan hanya status yang
 * tercatat, supaya admin bisa melihat mana yang hilang permanen (lihat
 * PlaylyWebhookVideo["status"] di lib/store.ts).
 */
const EVENT_PENARIKAN = {
  "video.unpublished": "unpublished",
  "video.deleted": "deleted",
} as const satisfies Record<string, "unpublished" | "deleted">;

type EventPenarikan = keyof typeof EVENT_PENARIKAN;

/**
 * Event ini menandakan penarikan? null = bukan.
 *
 * Mengembalikan nama event-nya SEKALIGUS status tujuannya supaya pemanggil
 * tidak perlu memetakan ulang sendiri — pemetaan ganda di dua tempat adalah
 * persis cara kedua daftar itu bisa diam-diam berbeda isi.
 */
export function statusPenarikan(event: string): {
  event: EventPenarikan;
  status: (typeof EVENT_PENARIKAN)[EventPenarikan];
} | null {
  if (!(event in EVENT_PENARIKAN)) return null;
  const nama = event as EventPenarikan;
  return { event: nama, status: EVENT_PENARIKAN[nama] };
}

/**
 * Batas item `downloads` per notifikasi. Isi yang bermakna paling banyak
 * 5 provider × 2 kualitas = 10; batas longgar ini cuma mencegah satu kiriman
 * raksasa membuat dokumen membengkak.
 */
export const MAKS_UNDUHAN_PER_WEBHOOK = 50;

/** Hasil pemeriksaan array `downloads`: yang lolos + yang ditolak beserta alasannya. */
export type UnduhanWebhook = {
  sah: LinkUnduhanMasuk[];
  /** `index` = posisi item di array `downloads` yang dikirim (mulai 0). */
  ditolak: { index: number; alasan: string }[];
};

/** Bentuk siap-pakai hasil pembacaan payload — sudah bersih & tervalidasi. */
export type PlaylyWebhookPayload = {
  event: PlaylyWebhookEvent;
  videoId: string;
  title: string;
  /** Sinopsis apa adanya dari Playly (teks polos); null kalau tidak dikirim. */
  description: string | null;
  year: number | null;
  genre: string | null;
  /** Nama pengunggah di sisi Playly; null kalau tidak dikirim. */
  creator: string | null;
  /** Durasi dalam detik; null kalau tidak dikirim atau tak terbaca. */
  durationSeconds: number | null;
  /**
   * Alamat player yang SUDAH lolos https + daftar domain Playly.
   * null hanya untuk event unpublish (video mau ditarik — alamatnya tak perlu).
   */
  embedUrl: string | null;
  /** Sampul yang SUDAH lolos https / data-URI gambar; null kalau tak ada. */
  thumbnailUrl: string | null;
  /** Poster katalog 2:3 (`video.poster`), lolos penyaring yang sama; null = belum ada. */
  posterUrl: string | null;
  /**
   * Link unduhan dari field `downloads` yang OPSIONAL. null = field tidak
   * dikirim (payload lama) — dan itu berarti "jangan sentuh link apa pun",
   * BUKAN "hapus semua link".
   */
  downloads: UnduhanWebhook | null;
};

export type PlaylyWebhookParse =
  | { ok: true; payload: PlaylyWebhookPayload }
  /** `abaikan` = bukan salah Playly, cuma kejadian yang tak kita tangani. */
  | { ok: false; abaikan?: true; error: string };

/** Cara pengirim membuktikan diri — dicatat di log server untuk menelusuri masalah. */
export type CaraVerifikasi = "signature" | "shared-secret";

export type PlaylyWebhookVerifikasi =
  | { ok: true; cara: CaraVerifikasi }
  | { ok: false };

/** Kunci rahasia webhook dari env. null = belum dipasang. */
export function readWebhookSecret(
  env: Record<string, string | undefined> = process.env,
): string | null {
  const s = env.PLAYLY_WEBHOOK_SECRET?.trim();
  return s ? s : null;
}

/**
 * Rapikan isi header tanda-tangan jadi 64 huruf hex kecil, atau null kalau
 * bentuknya bukan HMAC-SHA256 sama sekali.
 *
 * Tiga hal dikerjakan di sini, semuanya punya alasan:
 *   - Awalan "sha256=" dibuang. Banyak layanan (GitHub, Stripe) menulis
 *     tanda-tangan begitu. Karena format Playly belum terverifikasi, menerima
 *     kedua bentuk mencegah kegagalan yang membingungkan — dan TIDAK
 *     melemahkan apa pun: nilai HMAC-nya tetap diperiksa utuh.
 *   - Huruf disamakan jadi kecil, supaya hex huruf besar tidak ditolak padahal
 *     nilainya benar.
 *   - Bentuknya dipastikan 64 hex. Ini sekaligus menjaga crypto.timingSafeEqual
 *     di bawah: fungsi itu MELEMPAR ERROR kalau panjang dua buffer beda, dan
 *     error tak tertangkap akan terbaca sebagai 500, bukan 401.
 */
function normalizeSignature(raw: string | null | undefined): string | null {
  if (!raw) return null;
  const s = raw.trim().replace(/^sha256=/i, "").toLowerCase();
  return /^[0-9a-f]{64}$/.test(s) ? s : null;
}

/**
 * JALUR A — Playly menempelkan kunci rahasia apa adanya di header.
 *
 * Kedua sisi di-hash SHA-256 lebih dulu, BUKAN diadu mentah. Alasannya bukan
 * menyembunyikan isinya melainkan menyamakan PANJANG: crypto.timingSafeEqual
 * MELEMPAR ERROR kalau panjang dua buffer beda (yang akan terbaca sebagai 500,
 * bukan 401), sedangkan memeriksa panjangnya lebih dulu justru membocorkan
 * berapa huruf rahasia kita. Hash selalu 32 byte, apa pun isinya. Pola yang
 * sama dipakai app/api/agent/video-base/route.ts:69.
 *
 * `===` DILARANG di sini: ia berhenti di huruf pertama yang beda, jadi cepat
 * atau lambatnya perbandingan membocorkan berapa huruf depan yang sudah benar —
 * penyerang bisa menebak rahasianya huruf demi huruf dari selisih waktu itu.
 */
export function verifySharedSecret(
  headerValue: string | null | undefined,
  secret: string,
): boolean {
  // Secret kosong = fitur belum dipasang. Tanpa baris ini, header kosong akan
  // diadu dengan secret kosong dan COCOK — alias pintu terbuka lebar.
  if (!secret) return false;

  const dikirim = headerValue?.trim();
  if (!dikirim) return false;

  const a = crypto.createHash("sha256").update(dikirim, "utf8").digest();
  const b = crypto.createHash("sha256").update(secret, "utf8").digest();
  return crypto.timingSafeEqual(a, b);
}

/** Adu dua nilai hex dengan waktu tetap. Panjang beda = langsung gagal. */
function cocokHex(dikirim: string, dihitung: string): boolean {
  const a = Buffer.from(dikirim, "hex");
  const b = Buffer.from(dihitung, "hex");
  // Panjang biasanya sudah sama (normalizeSignature memaksa 64 hex), tapi tetap
  // dicek: timingSafeEqual MELEMPAR kalau panjangnya beda, dan lemparan itu
  // akan terbaca sebagai 500 — bukan penolakan yang kita maksud.
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

/**
 * JALUR B — benarkah badan permintaan ini ditandatangani pemegang secret kita?
 *
 * Rumus Playly (dibuktikan 2026-10-06 dengan vektor uji dari mereka):
 *   HMAC-SHA256(secret, `${timestamp}.${rawBody}`)
 *
 * TIMESTAMP IKUT DIHITUNG — ini yang dulu terlewat dan membuat SEMUA kiriman
 * sah ditolak 401. Buktinya tidak perlu ditebak: dengan secret yang sama,
 * timestamp 1790000000 dan badan contoh mereka, rumus "body saja" menghasilkan
 * a653add4... sedangkan rumus ber-timestamp menghasilkan c4347f57... — dan
 * c4347f57... itulah nilai yang Playly nyatakan benar.
 *
 * Bentuk LAMA (tanda-tangan atas badan saja) tetap diterima sebagai cadangan.
 * Itu TIDAK melonggarkan apa pun: kedua bentuk sama-sama menuntut pemegang
 * PLAYLY_WEBHOOK_SECRET, dan yang tak memegangnya gagal di dua-duanya. Gunanya
 * supaya kiriman yang dibuat dengan kontrak lama — atau tanpa header timestamp
 * sama sekali — tidak ikut tertolak.
 *
 * UMUR timestamp SENGAJA TIDAK diperiksa, dan ini keputusan sadar, bukan lupa:
 * Playly menahan kiriman yang gagal lalu mengirimnya ULANG, dan kiriman tertunda
 * itu membawa timestamp ASLI (saat video terbit, bisa berjam-jam sebelumnya).
 * Menolak yang "kedaluwarsa" berarti 4 video yang sedang menunggu tidak akan
 * pernah bisa masuk. Risikonya kecil karena penyimpanannya idempoten — mengirim
 * ulang kiriman yang sama cuma menimpa baris yang sama. Kalau kelak ada aksi
 * yang TIDAK idempoten di jalur ini (mis. mengirim notifikasi ke penonton),
 * pemeriksaan umur WAJIB ditambahkan di sini lebih dulu.
 *
 * Dua aturan yang WAJIB dipatuhi pemanggil; kalau dilanggar, pengamanannya
 * cuma jadi pajangan:
 *   1. `rawBody` harus BADAN MENTAH (`await req.text()`), bukan hasil
 *      JSON.parse yang di-stringify ulang. Sidik jari dihitung dari byte
 *      persis; begitu urutan kunci atau spasi bergeser sedikit, hasilnya beda
 *      total dan tanda-tangan yang SAH pun ikut tertolak.
 *   2. Perbandingannya memakai crypto.timingSafeEqual, BUKAN `===`. `===`
 *      berhenti di huruf pertama yang beda, jadi lama-tidaknya perbandingan
 *      membocorkan "berapa huruf depan yang sudah benar" — penyerang bisa
 *      menebak tanda-tangan huruf demi huruf dari selisih waktu itu.
 *      timingSafeEqual selalu memakan waktu sama.
 */
export function verifyWebhookSignature(
  rawBody: string,
  headerValue: string | null | undefined,
  secret: string,
  timestamp?: string | null,
): boolean {
  // Secret kosong = fitur belum dipasang. Tanpa baris ini kita akan menghitung
  // HMAC ber-secret "" — yang bisa ditiru siapa saja, alias pintu terbuka.
  if (!secret) return false;

  const dikirim = normalizeSignature(headerValue);
  if (!dikirim) return false;

  // update(..., "utf8"): JSON dari req.text() sudah berupa teks UTF-8, dan
  // mengubahnya balik jadi byte UTF-8 menghasilkan byte yang persis sama.
  const hmac = (pesan: string) =>
    crypto.createHmac("sha256", secret).update(pesan, "utf8").digest("hex");

  const ts = timestamp?.trim();
  if (ts && cocokHex(dikirim, hmac(`${ts}.${rawBody}`))) return true;

  return cocokHex(dikirim, hmac(rawBody));
}

/**
 * GERBANG TUNGGAL yang dipakai route: lolos kalau SALAH SATU jalur terbukti.
 *
 * Tanda-tangan (B) diperiksa DULU supaya jalur yang lebih kuat itu yang
 * tercatat di log ketika Playly mengirim kedua header. Tanda-tangan yang
 * meleset TIDAK langsung menggugurkan permintaan — pengirim masih boleh
 * membuktikan diri lewat jalur A (mis. Playly memakai format tanda-tangan lain
 * yang tak kita kenali, tapi kunci rahasianya benar).
 *
 * Ini TIDAK melonggarkan pengamanan: kedua jalur sama-sama menuntut pemegang
 * PLAYLY_WEBHOOK_SECRET, dan yang tak memegangnya tetap gagal di dua-duanya.
 */
export function verifyWebhookRequest(
  rawBody: string,
  headers: Headers,
  secret: string,
): PlaylyWebhookVerifikasi {
  if (!secret) return { ok: false };

  // Timestamp diambil dari header lalu dioper apa adanya: ia BAHAN HITUNG
  // tanda-tangan, bukan sekadar keterangan waktu.
  const timestamp = headers.get(PLAYLY_TIMESTAMP_HEADER);
  if (
    verifyWebhookSignature(
      rawBody,
      headers.get(PLAYLY_SIGNATURE_HEADER),
      secret,
      timestamp,
    )
  ) {
    return { ok: true, cara: "signature" };
  }
  if (verifySharedSecret(headers.get(PLAYLY_SECRET_HEADER), secret)) {
    return { ok: true, cara: "shared-secret" };
  }
  return { ok: false };
}

function asRecord(value: unknown): Record<string, unknown> | null {
  return value !== null && typeof value === "object" && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : null;
}

function bacaTeks(rec: Record<string, unknown>, key: string): string | null {
  const v = rec[key];
  if (typeof v === "string" && v.trim()) return v.trim();
  if (typeof v === "number" && Number.isFinite(v)) return String(v);
  return null;
}

/**
 * Tahun rilis. Angka maupun teks angka diterima ("2024" dari JSON yang longgar),
 * tapi nilai di luar akal (tahun 5 / 90210) dibuang jadi null — lebih baik
 * kosong daripada memajang tahun ngawur di kartu video.
 */
function bacaTahun(value: unknown): number | null {
  const n =
    typeof value === "number"
      ? value
      : typeof value === "string" && value.trim()
        ? Number(value.trim())
        : NaN;
  if (!Number.isFinite(n)) return null;
  const tahun = Math.floor(n);
  return tahun >= 1900 && tahun <= 2200 ? tahun : null;
}

/**
 * Ubah `embed_code` (bisa berupa kode tempel <iframe ...> ATAU alamat polos)
 * jadi SATU alamat https yang sudah lolos daftar domain Playly.
 *
 * Kenapa yang disimpan alamatnya, BUKAN kode iframe mentahnya: `embed_code`
 * datang dari luar dan isinya HTML. Menyimpannya mentah lalu menempelkannya ke
 * halaman berarti mengizinkan pengirimnya menaruh HTML/JavaScript apa pun di
 * situs kita (XSS — penyerang menitipkan skrip yang ikut jalan di browser
 * pengunjung, bisa mencuri sesi login mereka). Dengan hanya menyimpan src-nya
 * lalu memeriksanya terhadap daftar domain, yang bisa masuk <iframe> cuma
 * alamat player Playly; apa pun yang dikirim di sekelilingnya dibuang.
 */
export function embedUrlDariKode(
  embedCode: string,
  config: PlaylyConfig,
): string | null {
  const mentah = extractEmbedUrl(embedCode);
  if (!mentah) return null;

  // Playly mengirim sebagian alamat dalam bentuk relatif ("/id/123/embed").
  // baseUrl berasal dari env KITA (bukan dari payload), jadi melengkapinya di
  // sini tidak membuka jalan ke domain asing — hasilnya tetap diperiksa ulang
  // terhadap daftar domain tepat di bawah.
  let absolut = mentah;
  if (mentah.startsWith("/") && !mentah.startsWith("//")) {
    try {
      absolut = new URL(mentah, config.baseUrl).toString();
    } catch {
      return null;
    }
  }

  return isAllowedPlaylyEmbedUrl(absolut, config.allowedHosts) ? absolut : null;
}

/**
 * Ambil bagian yang berisi DATA VIDEO dari badan permintaan.
 *
 * DUA bentuk payload diterima, karena bentuk asli Playly belum terverifikasi:
 *   - BERSARANG : { event, video: { id, title, embed_code, ... } }
 *   - PIPIH     : { id, title, description, embedUrl, thumbnailUrl, ... }
 * Bentuk pipih tidak punya pembungkus, jadi badan permintaannya SENDIRI yang
 * berperan sebagai data video. Yang membedakan: ada-tidaknya kunci "video".
 */
function ambilRecordVideo(
  rec: Record<string, unknown>,
): { ok: true; video: Record<string, unknown> } | { ok: false; error: string } {
  if (!("video" in rec)) return { ok: true, video: rec };

  const bersarang = asRecord(rec.video);
  return bersarang
    ? { ok: true, video: bersarang }
    : { ok: false, error: "Field 'video' wajib berupa objek." };
}

/**
 * Baca badan permintaan yang SUDAH terbukti asli jadi bentuk siap-simpan.
 *
 * Dipanggil HANYA setelah verifyWebhookRequest lolos. Pembuktian yang sah
 * menunjukkan PENGIRIMNYA Playly — ia TIDAK membuktikan isinya masuk akal,
 * jadi bentuk datanya tetap diperiksa di sini.
 */
export function parseWebhookPayload(
  rawBody: string,
  config: PlaylyConfig = readPlaylyConfig(),
  domain: DomainUnduhan = bacaDomainUnduhan(),
): PlaylyWebhookParse {
  let json: unknown;
  try {
    json = JSON.parse(rawBody);
  } catch {
    return { ok: false, error: "Badan permintaan bukan JSON yang sah." };
  }

  const rec = asRecord(json);
  if (!rec) return { ok: false, error: "Badan permintaan bukan objek JSON." };

  // Payload PIPIH tidak membawa 'event' sama sekali — bentuk itu memang
  // notifikasi "ada video baru terbit", jadi diperlakukan sebagai publish.
  // Yang tidak boleh diam-diam lolos adalah event yang DISEBUT tapi asing.
  const event = bacaTeks(rec, "event") ?? "video.published";
  const penarikan = statusPenarikan(event);
  if (event !== "video.published" && event !== "video.updated" && !penarikan) {
    // Playly boleh menambah jenis kejadian baru kapan saja. Itu BUKAN error di
    // sisi kita: route membalas 200 supaya Playly berhenti mengirim ulang.
    return { ok: false, abaikan: true, error: `Event '${event}' tidak ditangani.` };
  }

  const dariRecord = ambilRecordVideo(rec);
  if (!dariRecord.ok) return { ok: false, error: dariRecord.error };
  const video = dariRecord.video;

  const videoId = pickString(video, ID_KEYS);
  if (!videoId) return { ok: false, error: "Field 'video.id' wajib ada." };

  // Penarikan (unpublish/deleted) hanya butuh id — video yang mau diturunkan
  // tidak perlu alamat player maupun judul. Memaksakan keduanya ada justru
  // membuat penarikan gagal saat Playly mengirim payload ringkas, dan video
  // yang seharusnya hilang tetap tampil. Contoh nyata payload `video.deleted`
  // memang cuma `{ event, site, video: { id } }`.
  if (penarikan) {
    return {
      ok: true,
      payload: {
        event: penarikan.event,
        videoId,
        title: "",
        description: null,
        year: null,
        genre: null,
        creator: null,
        durationSeconds: null,
        embedUrl: null,
        thumbnailUrl: null,
        posterUrl: null,
        // Video yang ditarik tidak perlu link unduhan; kalau ikut dikirim,
        // diabaikan — menyimpannya cuma menambah link untuk video tersembunyi.
        downloads: null,
      },
    };
  }

  // Alamat polos (EMBED_KEYS) DIDAHULUKAN dari kode tempel: kalau Playly sudah
  // mengirim alamatnya, tak ada gunanya mengupas HTML lebih dulu.
  const unduhan = bacaUnduhanWebhook(rec, video, videoId, domain);
  if (!unduhan.ok) return { ok: false, error: unduhan.error };

  const embedMentah = pickString(video, [...EMBED_KEYS, ...EMBED_CODE_KEYS]);

  // Tanpa alamat player TAPI membawa `downloads` = pembaruan link saja. Dulu
  // payload seperti ini selalu ditolak 400, jadi tidak ada perilaku sah lama
  // yang berubah karenanya.
  if (!embedMentah && unduhan.hasil) {
    return {
      ok: true,
      payload: {
        event: "video.downloads",
        videoId,
        title: "",
        description: null,
        year: null,
        genre: null,
        creator: null,
        durationSeconds: null,
        embedUrl: null,
        thumbnailUrl: null,
        posterUrl: null,
        downloads: unduhan.hasil,
      },
    };
  }

  if (!embedMentah) {
    return { ok: false, error: "Field 'video.embed_code' (atau 'embedUrl') wajib ada." };
  }

  const embedUrl = embedUrlDariKode(embedMentah, config);
  if (!embedUrl) {
    // Disimpan tanpa alamat sah = baris yang tak bisa diputar, dan tak ada yang
    // tahu sampai ada penonton mengkliknya. Lebih baik ditolak terang-terangan.
    return {
      ok: false,
      error:
        "embed_code tidak berisi alamat player dari domain Playly yang diizinkan. " +
        "Kalau Playly memakai domain baru, tambahkan di setelan PLAYLY_EMBED_HOSTS.",
    };
  }

  // Sampul dilewatkan normalizeThumbnail yang SAMA dengan jalur katalog (https
  // atau data-URI gambar raster saja; SVG ditolak karena bisa memuat <script>).
  // Sampul yang tak lolos jadi null — SENGAJA tidak menggugurkan seluruh video:
  // video yang bisa diputar tetap berguna walau gambarnya hilang.
  const thumbMentah = pickString(video, THUMB_KEYS);
  const thumbnailUrl = thumbMentah
    ? normalizeThumbnail(thumbMentah, config.baseUrl)
    : null;
  // Poster lewat penyaring yang sama. Tidak pernah diisi dari thumb (aturan Playly).
  const posterMentah = pickString(video, POSTER_KEYS);
  const posterUrl = posterMentah
    ? normalizeThumbnail(posterMentah, config.baseUrl)
    : null;

  return {
    ok: true,
    payload: {
      // Ditulis sebagai literal, bukan meneruskan `event`. Di titik ini cuma DUA
      // nilai yang mungkin tersisa: penjaga di atas sudah memulangkan event
      // asing, dan jalur penarikan sudah return lebih dulu. Menuliskannya apa
      // adanya membuat TypeScript ikut yakin — `event` sendiri masih bertipe
      // string lebar karena kesimpulan itu datang dari variabel `penarikan`.
      event: event === "video.updated" ? "video.updated" : "video.published",
      videoId,
      title: pickString(video, TITLE_KEYS) ?? "(tanpa judul)",
      description: pickString(video, DESCRIPTION_KEYS),
      year: bacaTahun(video.year),
      genre: bacaTeks(video, "genre"),
      creator: pickString(video, CREATOR_KEYS),
      durationSeconds: parseDurationSeconds(
        DURATION_KEYS.map((k) => video[k]).find((v) => v !== undefined && v !== null),
      ),
      embedUrl,
      thumbnailUrl,
      posterUrl,
      downloads: unduhan.hasil,
    },
  };
}

/**
 * Baca array `downloads` (opsional). Dicari di dalam objek video dulu, lalu di
 * akar badan permintaan — bentuk pipih dan bersarang sama-sama didukung,
 * seperti field video lainnya.
 *
 * Item yang tak lolos TIDAK menggugurkan notifikasinya: dicatat di `ditolak`
 * dan dilaporkan di balasan. Mengulang kiriman tak akan memperbaiki link yang
 * memang salah, jadi menolak seluruh notifikasi cuma membuat Playly mengetuk
 * ulang selamanya. Yang menggugurkan hanya BENTUK yang salah total (bukan
 * array, atau kebanyakan item).
 *
 * Validasinya `validasiLinkUnduhan` — gerbang yang SAMA dengan skrip impor &
 * panel admin (https + domain per provider).
 */
function bacaUnduhanWebhook(
  rec: Record<string, unknown>,
  video: Record<string, unknown>,
  videoId: string,
  domain: DomainUnduhan,
): { ok: true; hasil: UnduhanWebhook | null } | { ok: false; error: string } {
  const mentah = video.downloads ?? rec.downloads;
  if (mentah === undefined || mentah === null) return { ok: true, hasil: null };
  if (!Array.isArray(mentah)) {
    return { ok: false, error: "Field 'downloads' wajib berupa array." };
  }
  if (mentah.length > MAKS_UNDUHAN_PER_WEBHOOK) {
    return {
      ok: false,
      error: `Field 'downloads' maksimal ${MAKS_UNDUHAN_PER_WEBHOOK} item per notifikasi.`,
    };
  }

  const hasil: UnduhanWebhook = { sah: [], ditolak: [] };
  mentah.forEach((item, index) => {
    const r = asRecord(item);
    if (!r) {
      hasil.ditolak.push({ index, alasan: "item bukan objek" });
      return;
    }
    // videoId SELALU dari notifikasinya, tak pernah dari item: satu notifikasi
    // tidak boleh menulis link ke video lain.
    const v = validasiLinkUnduhan(
      { videoId, provider: r.provider, quality: r.quality, url: r.url },
      domain,
    );
    if (v.ok) hasil.sah.push(v.link);
    else hasil.ditolak.push({ index, alasan: v.alasan });
  });
  return { ok: true, hasil };
}
