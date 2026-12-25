// -------------------------------------------------------------------------
// Integrasi PLAYLY — kita di sini berperan sebagai "Mitra" yang memegang
// API key (kunci akses) milik Playly untuk menampilkan video mereka.
//
// Tiga tanggung jawab berkas ini:
//   1. MENYIMPAN kunci dengan aman  -> dienkripsi AES-256-GCM sebelum masuk
//      database, jadi orang yang bisa mengintip isi database TETAP tidak
//      mendapat kunci aslinya (dia cuma dapat teks acak).
//   2. MENYAMARKAN kunci saat ditampilkan -> "plyk_••••••••json". Kunci ASLI
//      tidak pernah dikirim ke browser, sekali pun ke browser admin.
//   3. MEMANGGIL API Playly DARI SERVER  -> GET <PLAYLY_API_URL>/api/videos
//      dengan header "X-Playly-Key: <kunci>".
//
// KENAPA panggilannya harus dari server, bukan dari browser:
//   - Kalau browser yang memanggil, kunci harus ikut dikirim ke browser dulu.
//     Siapa pun bisa membukanya lewat tab Network di DevTools, lalu memakai
//     kunci kita atas nama kita. Dari server, kunci tidak pernah keluar.
//   - CORS (aturan "domain mana yang boleh memanggil API ini") tidak ikut main
//     pada panggilan server-ke-server, jadi Playly tak perlu setelan khusus.
//
// Berkas ini SERVER-ONLY. Jangan pernah di-import dari komponen "use client".
// -------------------------------------------------------------------------
import crypto from "node:crypto";
import {
  getPlaylyKeyRecord,
  getPlaylyKeyRecordCached,
  setPlaylyKeyRecord,
  clearPlaylyKeyRecord,
  type PlaylyKeyRecord,
} from "./store";
import { PLAYLY_BASE_URL, pindahkanAlamatPlaylyPensiun } from "./playly-alamat";
import {
  bacaUnduhLangsung,
  type HasilUnduhLangsung,
} from "./playly-unduh-langsung";
import { bacaUsiaDinyatakan, usiaDiperlukanDari } from "./gerbang-usia";

/** Awalan wajib kunci Playly. Kunci contoh: plyk_a1b2c3d4e5f6json */
export const PLAYLY_KEY_PREFIX = "plyk_";

/**
 * Alamat dasar Playly kalau env tidak diisi (partner yang sudah disepakati).
 *
 * PINDAH 2026-09-29: Playly memindahkan layanannya dari Vercel ke Railway.
 * API, kunci, dan cara pakainya TIDAK berubah sama sekali — hanya alamatnya.
 * Diverifikasi hari itu juga, bukan dari kabar: alamat baru membalas 200,
 * /api/videos membalas 401 missing_key (artinya endpoint-nya memang ada), dan
 * /api/public-video?id=<id> untuk id yang sama memulangkan video yang sama
 * persis dari kedua alamat — jadi keduanya melayani satu database.
 */
export const DEFAULT_PLAYLY_API_URL = PLAYLY_BASE_URL;

/** Nama header yang DIPERIKSA Playly. Playly mengabaikan "Authorization: Bearer". */
export const PLAYLY_KEY_HEADER = "X-Playly-Key";

/**
 * Domain player yang boleh dipasang di <iframe> tanpa perlu setelan tambahan.
 *
 * KEDUANYA sengaja dipertahankan selama masa pindah, dan ini BUKAN kelebihan
 * longgar yang lupa dibersihkan:
 *   1. Alamat lama MASIH HIDUP sampai Playly mematikannya (dikonfirmasi rekan
 *      Playly 2026-09-29 + diukur: membalas 200 hari itu). Kalau host lama
 *      dibuang sekarang, video yang alamatnya sudah terlanjur tersimpan —
 *      salinan darurat `playly:cadangan`, 48 video — langsung ditolak pagar
 *      ini dan hilang dari situs, padahal alamatnya masih bisa dibuka.
 *   2. SAMPUL video lama masih beralamat lama walau diminta lewat alamat baru
 *      (diukur 2026-09-29: /api/public-video di Railway memulangkan
 *      "thumb": "https://playly-dashboard.vercel.app/api/thumb?k=..."). Itu
 *      data dari Playly, bukan simpanan kita — hanya mereka yang bisa
 *      mengubahnya.
 *
 * Ditulis LENGKAP sampai subdomain, bukan "up.railway.app": pencocokannya
 * memakai akhiran (`hostAllowed`), jadi menulis induknya saja akan
 * meloloskan SEMUA aplikasi Railway milik siapa pun ke dalam <iframe> kita.
 */
export const DEFAULT_PLAYLY_EMBED_HOSTS = [
  "playly-hosting-video.up.railway.app",
  "playly-dashboard.vercel.app",
];

/** Pola alamat pemutar Playly. Terverifikasi dari katalog asli 2026-08-25. */
export const DEFAULT_PLAYLY_EMBED_PATH = "/id/{id}/embed";

/**
 * Katalog SELURUH kreator Playly — sumber yang dipakai halaman /nonton milik
 * Playly sendiri.
 *
 * "Publik" di sini soal CAKUPAN ISI (semua kreator, bukan cuma akun kita),
 * BUKAN "tanpa kunci": sejak 2026-09-22 Playly mewajibkan kunci — kunci yang
 * SAMA dengan /api/videos, tidak ada kunci kedua. Diverifikasi hari itu juga:
 * tanpa kunci balasannya 401 {"ok":false,"error":"missing_key"}.
 */
export const PLAYLY_CATALOG_PATH = "/api/catalog";

/** Detail satu video publik. Dipakai HANYA untuk mengambil gambar sampulnya. */
export const PLAYLY_PUBLIC_VIDEO_PATH = "/api/public-video";

/**
 * Nama akun kreator DramaKu di Playly.
 *
 * Dipakai untuk MENGENALI "video milik kita" di dalam katalog publik Playly,
 * yang isinya bercampur dengan video kreator lain. Perlu ada karena kunci mitra
 * ternyata bisa dicabut sewaktu-waktu (terbukti 2026-08-26: kunci yang sama
 * dibalas ok:true pagi itu lalu invalid_key 20 menit kemudian). Tanpa penanda
 * ini, kunci mati = video kita ikut hilang dari situs.
 *
 * KENAPA JAMAK (2026-10-06): kunci DramaKu mencakup TIGA akun sekaligus,
 * dikonfirmasi tim Playly hari itu — setelah ketahuan kunci yang terpasang
 * selama ini ternyata kunci PRIBADI milik @coklat. Kunci pribadi cuma membuka
 * video pemiliknya: 53 video, sementara ketiga akun berisi 163. Selama daftar
 * ini cuma berisi SATU nama, tiap kali kunci ditolak dan situs turun ke katalog
 * publik, video @ayy & @tbchairulm hilang dari halaman TANPA error apa pun —
 * kerusakan senyap, tak ada yang melapor.
 *
 * EJAAN SUDAH TERVERIFIKASI (2026-10-06, sesudah kunci mitra diterima): kunci
 * DramaKu diuji langsung ke /api/videos dan membalas 164 video dari TIGA akun —
 * tbchairulm 58, coklat 53, ayy 53. Ketiga nama di bawah disalin dari field
 * "creator" pada balasan itu, bukan dari pesan chat. Kalau daftar ini diubah
 * lagi suatu saat, ambil ejaannya dari balasan API juga: nama yang salah eja
 * membuat videonya terbuang diam-diam di jalur katalog publik, tanpa error.
 *
 * Ditulis sebagai default supaya fitur ini hidup begitu di-deploy, tanpa
 * menunggu siapa pun mengisi Environment Variables lebih dulu. PLAYLY_CREATOR
 * bisa MENAMBAH akun (dipisah koma) — lihat gabungKreator di bawah.
 */
export const DEFAULT_PLAYLY_CREATORS: string[] = ["coklat", "ayy", "tbchairulm"];

/** Spasi, tab, baris baru, dan karakter kontrol — tidak boleh ada di dalam kunci. */
function adaSpasiAtauKontrol(s: string): boolean {
  for (let i = 0; i < s.length; i++) {
    const kode = s.charCodeAt(i);
    // 0x20 = spasi; di bawahnya = tab/baris baru/karakter kontrol; 0x7f = DEL.
    if (kode <= 0x20 || kode === 0x7f) return true;
  }
  return false;
}

// =====================  1. FORMAT & PENYAMARAN KUNCI  =====================

/**
 * Cek bentuk kunci sebelum disimpan — menangkap salah tempel (mis. yang
 * ter-copy malah alamat URL, atau kunci terpotong separuh).
 *
 * Sengaja LONGGAR soal isi: yang dipastikan hanya awalan "plyk_", panjang
 * masuk akal, dan tidak ada spasi/baris baru. Kalau aturannya terlalu ketat,
 * kunci sah dari Playly bisa ikut ditolak hanya karena memakai karakter yang
 * tidak kita duga.
 */
export function isValidPlaylyKey(raw: string): boolean {
  return playlyKeyError(raw) === null;
}

/** Pesan kenapa kunci ditolak — dipakai apa adanya sebagai pesan ke admin. */
export function playlyKeyError(raw: string): string | null {
  const key = raw.trim();
  if (!key) return "Kunci API belum diisi.";
  if (adaSpasiAtauKontrol(key)) {
    return "Kunci tidak boleh mengandung spasi atau baris baru — tempel ulang tanpa teks lain.";
  }
  if (!key.startsWith(PLAYLY_KEY_PREFIX)) {
    return `Kunci Playly selalu diawali "${PLAYLY_KEY_PREFIX}". Cek lagi yang kamu tempel.`;
  }
  if (key.length < PLAYLY_KEY_PREFIX.length + 8) {
    return "Kunci terlalu pendek — sepertinya ter-copy separuh.";
  }
  if (key.length > 200) {
    return "Kunci terlalu panjang — sepertinya ada teks lain ikut ter-copy.";
  }
  return null;
}

/**
 * Bentuk aman untuk DITAMPILKAN: "plyk_••••••••json".
 * Hanya 4 karakter terakhir yang diperlihatkan — cukup untuk membedakan
 * "kunci yang mana", tapi tidak cukup untuk dipakai orang lain.
 */
export function maskPlaylyKey(raw: string): string {
  const key = raw.trim();
  if (!key) return "";
  const prefix = key.startsWith(PLAYLY_KEY_PREFIX) ? PLAYLY_KEY_PREFIX : "";
  const body = key.slice(prefix.length);
  // Kunci sangat pendek: jangan bocorkan apa pun, samarkan seluruhnya.
  const tail = body.length >= 8 ? body.slice(-4) : "";
  return `${prefix}${"•".repeat(8)}${tail}`;
}

// =====================  2. ENKRIPSI (AES-256-GCM)  ========================
// GCM dipilih karena selain MENGACAK isi, ia juga menempelkan "segel" (auth
// tag): kalau teks acak di database diubah orang, proses buka-kunci GAGAL,
// bukan diam-diam menghasilkan kunci ngawur.

const ALGO = "aes-256-gcm";
const IV_BYTES = 12; // ukuran baku untuk GCM
const BLOB_VERSION = "v1"; // ditulis di depan supaya format bisa diganti nanti

/**
 * Panjang segel (authentication tag) GCM, dalam byte — WAJIB disebut eksplisit.
 *
 * KENAPA ADA (audit keamanan 2026-11-14, SEC-007): tanpa opsi `authTagLength`,
 * `setAuthTag()` di Node MENERIMA segel yang dipotong — segel 4 byte lolos dan
 * dekripsinya berhasil. Artinya ketahanan terhadap pemalsuan segel jatuh dari
 * 2^128 ke 2^32, dan itu bukan teori: dibuktikan dengan dijalankan. Node
 * sendiri menandai pemakaian tanpa opsi ini usang lewat peringatan DEP0182.
 *
 * Yang dilindungi: kunci API Playly yang disimpan terenkripsi di database.
 * Segel itulah yang membuktikan isinya belum diubah sejak disimpan.
 *
 * Disebut di KEDUA sisi (cipher & decipher) walau sisi enkripsi memang sudah
 * 16 byte secara bawaan — supaya panjangnya tak lagi bergantung pada default
 * yang bisa berubah antar-versi Node. Penjaganya `tests/segel-gcm.test.ts`.
 */
const TAG_BYTES = 16;

export class PlaylyError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.name = "PlaylyError";
    this.status = status;
  }
}

/**
 * Ambil kunci enkripsi dari env PLAYLY_ENCRYPTION_KEY.
 * Diterima: 64 karakter hex ATAU base64 yang panjangnya pas 32 byte.
 * Kembalikan null kalau belum di-set (bukan error — supaya halaman setelan
 * bisa menampilkan panduan, bukan layar rusak).
 */
export function readEncryptionKey(
  env: Record<string, string | undefined> = process.env,
): Buffer | null {
  const raw = (env.PLAYLY_ENCRYPTION_KEY ?? "").trim();
  if (!raw) return null;
  if (/^[0-9a-fA-F]{64}$/.test(raw)) return Buffer.from(raw, "hex");
  const b64 = Buffer.from(raw, "base64");
  return b64.length === 32 ? b64 : null;
}

/** True kalau kunci enkripsi sudah dipasang dengan benar (panjangnya pas). */
export function encryptionConfigured(
  env: Record<string, string | undefined> = process.env,
): boolean {
  return readEncryptionKey(env) !== null;
}

function requireEncryptionKey(): Buffer {
  const key = readEncryptionKey();
  if (!key) {
    throw new PlaylyError(
      "PLAYLY_ENCRYPTION_KEY belum di-set (atau panjangnya bukan 32 byte). " +
        "Buat dengan: node -e \"console.log(require('crypto').randomBytes(32).toString('hex'))\" " +
        "lalu isikan di .env.local (lokal) atau Environment Variables di panel hosting (Railway).",
      503,
    );
  }
  return key;
}

/** Acak teks rahasia jadi "v1.iv.ciphertext.tag" (aman disimpan di database). */
export function encryptSecret(
  plain: string,
  key: Buffer = requireEncryptionKey(),
): string {
  const iv = crypto.randomBytes(IV_BYTES);
  const cipher = crypto.createCipheriv(ALGO, key, iv, {
    authTagLength: TAG_BYTES,
  });
  const enc = Buffer.concat([cipher.update(plain, "utf-8"), cipher.final()]);
  return [
    BLOB_VERSION,
    iv.toString("base64url"),
    enc.toString("base64url"),
    cipher.getAuthTag().toString("base64url"),
  ].join(".");
}

/** Kebalikan encryptSecret. Gagal (segel tidak cocok) -> lempar PlaylyError. */
export function decryptSecret(
  blob: string,
  key: Buffer = requireEncryptionKey(),
): string {
  const bagian = blob.split(".");
  if (bagian.length !== 4 || bagian[0] !== BLOB_VERSION) {
    throw new PlaylyError("Data kunci tersimpan rusak atau formatnya tidak dikenali.", 500);
  }
  try {
    const decipher = crypto.createDecipheriv(
      ALGO,
      key,
      Buffer.from(bagian[1], "base64url"),
      // Tanpa ini, segel yang DIPOTONG ikut diterima — lihat TAG_BYTES.
      { authTagLength: TAG_BYTES },
    );
    decipher.setAuthTag(Buffer.from(bagian[3], "base64url"));
    return Buffer.concat([
      decipher.update(Buffer.from(bagian[2], "base64url")),
      decipher.final(),
    ]).toString("utf-8");
  } catch {
    // Penyebab paling sering: PLAYLY_ENCRYPTION_KEY diganti setelah kunci disimpan.
    throw new PlaylyError(
      "Kunci tersimpan tidak bisa dibuka. Biasanya karena PLAYLY_ENCRYPTION_KEY " +
        "berbeda dengan yang dipakai saat menyimpan. Masukkan ulang kunci Playly di halaman setelan.",
      500,
    );
  }
}

// =====================  3. SIMPAN / AMBIL KUNCI  ==========================

export type PlaylyKeyStatus = {
  /** Ada kunci yang bisa dipakai (dari database atau env). */
  configured: boolean;
  /** Bentuk tersamar untuk ditampilkan; null kalau belum ada kunci. */
  masked: string | null;
  /** Dari mana kunci yang dipakai berasal. */
  source: "database" | "env" | null;
  updatedAt: string | null;
  updatedBy: string | null;
  /** False = PLAYLY_ENCRYPTION_KEY belum siap, jadi kunci belum bisa disimpan. */
  encryptionReady: boolean;
};

/**
 * Kunci Playly yang ditaruh di env. Dua nama diterima, urutannya disengaja:
 *   1. PLAYLY_API_KEY    -> nama yang benar untuk integrasi ini.
 *   2. DASHBOARD_API_KEY -> nama LAMA dari jalur "Video terbaru" (lib/dashboard-videos.ts).
 *
 * KENAPA nama lama masih diterima: kunci mitra yang SAH ternyata sudah terlanjur
 * dipasang di DASHBOARD_API_KEY (di .env.local maupun di Vercel), sedangkan kode ini
 * hanya mencari PLAYLY_API_KEY. Akibatnya kunci yang sah dianggap tidak ada, halaman
 * admin menulis "kunci belum dipasang", dan daftar video mitra SELALU kosong.
 * Menerima nama lama menyembuhkan itu tanpa menuntut siapa pun mengedit Environment
 * Variables di Vercel lebih dulu -- langkah yang gampang terlupa dan membuat rilis
 * terlihat gagal padahal kodenya sudah benar.
 *
 * Keduanya env server (tanpa NEXT_PUBLIC_), jadi tak ada yang ikut ke browser.
 */
export function readPlaylyKeyFromEnv(
  env: Record<string, string | undefined> = process.env,
): string | null {
  for (const nilai of [env.PLAYLY_API_KEY, env.DASHBOARD_API_KEY]) {
    const key = (nilai ?? "").trim();
    // Hanya yang berbentuk kunci Playly dipakai: DASHBOARD_API_KEY bisa saja diisi
    // kunci layanan LAIN, dan mengirimnya ke Playly cuma menghasilkan 401.
    if (key.startsWith(PLAYLY_KEY_PREFIX)) return key;
  }
  return null;
}

/**
 * Status kunci untuk DITAMPILKAN ke admin.
 * Sengaja tidak pernah memuat kunci asli — hanya bentuk tersamarnya.
 */
export async function getPlaylyKeyStatus(): Promise<PlaylyKeyStatus> {
  const encryptionReady = encryptionConfigured();
  const rec = await getPlaylyKeyRecord();

  if (rec) {
    return {
      configured: true,
      masked: rec.masked || null,
      source: "database",
      updatedAt: rec.updatedAt || null,
      updatedBy: rec.updatedBy || null,
      encryptionReady,
    };
  }

  // Jaring pengaman: kunci boleh juga ditaruh di env (mis. saat migrasi atau
  // kalau database belum siap). Env tetap server-side, jadi sama amannya.
  const dariEnv = readPlaylyKeyFromEnv();
  if (dariEnv) {
    return {
      configured: true,
      masked: maskPlaylyKey(dariEnv),
      source: "env",
      updatedAt: null,
      updatedBy: null,
      encryptionReady,
    };
  }

  return {
    configured: false,
    masked: null,
    source: null,
    updatedAt: null,
    updatedBy: null,
    encryptionReady,
  };
}

/**
 * Kunci ASLI untuk dipakai memanggil Playly. HANYA boleh dipanggil di server
 * (route handler / server component) dan hasilnya TIDAK BOLEH ikut ke respons
 * yang dikirim ke browser.
 */
export async function getPlaylyKey(): Promise<string | null> {
  const rec = await getPlaylyKeyRecord();
  if (rec) return decryptSecret(rec.secret);
  return readPlaylyKeyFromEnv();
}

/**
 * Sama dengan getPlaylyKey, tapi pembacaan dari database boleh dipakai ulang
 * beberapa detik. Khusus HALAMAN PUBLIK — supaya halaman tetap bisa disimpan
 * dan dipakai ulang (ISR), bukan dibangun ulang untuk tiap pengunjung.
 */
export async function getPlaylyKeyCached(): Promise<string | null> {
  const rec = await getPlaylyKeyRecordCached();
  if (rec) return decryptSecret(rec.secret);
  return readPlaylyKeyFromEnv();
}

/** Simpan/ganti kunci (dienkripsi dulu). `adminEmail` dicatat sebagai jejak audit. */
export async function savePlaylyKey(
  rawKey: string,
  adminEmail: string,
): Promise<PlaylyKeyRecord> {
  const key = rawKey.trim();
  const salah = playlyKeyError(key);
  if (salah) throw new PlaylyError(salah, 400);

  const rec: PlaylyKeyRecord = {
    secret: encryptSecret(key),
    masked: maskPlaylyKey(key),
    updatedAt: new Date().toISOString(),
    updatedBy: adminEmail,
  };
  await setPlaylyKeyRecord(rec);
  return rec;
}

/** Cabut kunci dari database (mis. kunci bocor / diganti Playly). */
export async function deletePlaylyKey(): Promise<void> {
  await clearPlaylyKeyRecord();
}

// =====================  4. PENERJEMAH DAFTAR VIDEO  =======================
// Bentuk JSON Playly belum dipastikan dari dokumentasi resmi, jadi beberapa
// nama field yang lazim dicoba satu per satu (pola yang sama dipakai
// lib/dashboard-videos.ts). Kalau nanti ternyata beda, cukup tambahkan
// namanya di daftar konstanta di bawah — tak perlu mengubah logika.
// Daftar nama field di bawah DIPAKAI BERSAMA dengan lib/playly-webhook.ts:
// Playly menamai hal yang sama dengan ejaan berbeda-beda, dan kalau daftarnya
// disalin ke dua tempat, penambahan nama baru pasti terlupa di salah satunya.
// LIST_KEYS sengaja TIDAK diekspor — webhook mengirim satu video, bukan daftar.

const LIST_KEYS = ["data", "items", "results", "videos", "rows", "list"];
export const ID_KEYS = ["id", "videoId", "video_id", "uuid", "slug"];
export const TITLE_KEYS = ["title", "judul", "name", "nama"];
export const EMBED_KEYS = [
  // "embedUrlFull" DIDAHULUKAN: Playly mengirim alamat LENGKAP di field itu,
  // sedangkan "embedUrl" miliknya berbentuk relatif ("/id/123/embed").
  // Terverifikasi 2026-08-25 dari balasan /api/public-video Playly.
  "embedUrlFull", "embed_url_full",
  "embedUrl", "embed_url", "embed", "playerUrl", "player_url", "iframe",
];
export const CREATOR_KEYS = [
  "creator", "creatorName", "creator_name", "author", "owner",
  "uploader", "channel", "kreator", "pembuat",
];
export const DURATION_KEYS = [
  "duration", "durationSeconds", "duration_seconds", "length", "durasi",
];
// "poster" SENGAJA tidak ada di THUMB_KEYS (dulu ada). Sejak Playly mengirim
// poster katalog tegak 2:3 terpisah dari thumb 16:9 (pemberitahuan Playly
// 2026-12-16), keduanya gambar BERBEDA: thumb = sampul pemutar, poster = kartu
// katalog. Satu nama di dua daftar membuat yang satu diam-diam mengisi yang
// lain — persis yang Playly larang ("jangan pakai thumb jadi poster").
export const THUMB_KEYS = [
  "thumbnail", "thumbnailUrl", "thumbnail_url", "thumb", "cover", "image",
];
export const POSTER_KEYS = ["poster", "posterUrl", "poster_url"];
/**
 * Kapan videonya diunggah di Playly.
 *
 * "createdAt" DIDAHULUKAN karena itulah yang benar-benar dikirim kedua endpoint
 * (dibuktikan 2026-11-21 dengan menarik 668 video mitra: 668 dari 668 punya
 * field ini, nol yang kosong). Bentuknya BEDA antar endpoint dan keduanya sah:
 *   /api/videos  -> angka epoch milidetik (1793955382874)
 *   /api/catalog -> teks ISO ("2026-11-21T05:42:19.43+00:00")
 * Nama lain di daftar ini belum pernah terlihat; ada sebagai jaring kalau
 * Playly mengganti ejaan, pola yang sama dengan daftar-daftar di atas.
 */
export const UPLOADED_KEYS = [
  "createdAt", "created_at", "uploadedAt", "uploaded_at",
  "publishedAt", "published_at", "tanggal", "waktuUpload",
];

/** Satu video Playly dalam bentuk standar yang dipakai UI kita. */
export type PlaylyVideo = {
  id: string;
  title: string;
  /** Durasi dalam detik; null kalau Playly tidak mengirimkannya. */
  durationSeconds: number | null;
  /** Durasi siap tampil ("12:34"), atau "-" kalau tidak diketahui. */
  durationLabel: string;
  /** Nama kreator; string kosong kalau tidak dikirim. */
  creator: string;
  /** Alamat player siap tempel — sudah lolos https + daftar domain. */
  embedUrl: string;
  /** Sampul PEMUTAR 16:9 (thumb Playly). Bukan untuk kartu katalog tegak. */
  thumbnail: string | null;
  /**
   * Poster katalog tegak 2:3 dari Playly; null = kreator belum memasangnya.
   * Opsional dengan alasan yang sama seperti `uploadedAt` di bawah: salinan
   * cadangan lama di database ditulis sebelum field ini ada, dan "tidak ada"
   * di sana memang berarti "belum ada poster" — tak perlu dikarang.
   */
  poster?: string | null;
  /**
   * Kapan videonya diunggah di Playly, sebagai ISO UTC. null = tidak diketahui.
   *
   * SENGAJA OPSIONAL (`?`), bukan wajib, dan itu bukan kemalasan tipe: objek
   * PlaylyVideo lahir dari TIGA tempat yang tidak semuanya punya tanggal —
   * (1) parser di bawah (punya, sejak 2026-11-21), (2) baris webhook lewat
   * lib/playly-gabungan.ts, (3) SALINAN CADANGAN di database
   * (lib/store.ts:1112) yang isinya ditulis SEBELUM field ini ada. Menandainya
   * wajib memaksa ketiganya menyetor nilai, dan satu-satunya nilai yang bisa
   * dikarang di sana adalah tanggal palsu — tepat jenis kerusakan senyap yang
   * tidak akan dilaporkan siapa pun. Pembacanya (lib/upload-harian.ts) sudah
   * menghitung "tanggal tidak diketahui" sebagai kelompok tersendiri yang
   * ditampilkan apa adanya.
   */
  uploadedAt?: string | null;
};

export type RejectedVideo = { reason: string; value: string };
export type PlaylyVideoResult = { videos: PlaylyVideo[]; rejected: RejectedVideo[] };

function asRecord(value: unknown): Record<string, unknown> | null {
  return value !== null && typeof value === "object" && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : null;
}

export function pickString(rec: Record<string, unknown>, keys: string[]): string | null {
  for (const k of keys) {
    const v = rec[k];
    if (typeof v === "string" && v.trim()) return v.trim();
    if (typeof v === "number" && Number.isFinite(v)) return String(v);
  }
  return null;
}

/**
 * Batas bawah epoch yang masih masuk akal untuk video Playly: 1 Jan 2020 UTC.
 *
 * Gunanya memisahkan DETIK dari MILIDETIK tanpa menebak: angka epoch dalam
 * detik untuk tahun 2026 berukuran ~1,79 miliar — jauh DI BAWAH batas ini —
 * sedangkan dalam milidetik ~1,79 triliun, jauh di atasnya. Tanpa pemisahan
 * itu, satu nilai dalam detik akan dibaca sebagai 20 Januari 1970 dan video
 * yang baru diunggah masuk kelompok "lebih dari 7 hari lalu" — salah tanpa
 * satu pun error.
 */
const EPOCH_MS_MINIMAL = Date.UTC(2020, 0, 1);

/**
 * Waktu unggah bisa datang sebagai angka epoch milidetik (1793955382874,
 * /api/videos) ATAU teks ISO ("2026-11-21T05:42:19.43+00:00", /api/catalog).
 * Keduanya diubah jadi SATU bentuk: ISO UTC. Tak terbaca -> null.
 *
 * Satu bentuk keluaran dipaksa di sini, bukan di pemakainya, karena
 * pembandingnya nanti cuma teks (lib/upload-harian.ts). Kalau dua bentuk
 * dibiarkan lewat, perbandingan "video ini tanggal berapa" akan benar untuk
 * satu endpoint dan diam-diam salah untuk yang lain.
 */
export function parseWaktuUpload(value: unknown): string | null {
  if (typeof value === "number" && Number.isFinite(value)) {
    // Angka yang terlalu kecil = kemungkinan besar satuannya DETIK.
    const ms = value < EPOCH_MS_MINIMAL ? value * 1000 : value;
    const t = new Date(ms);
    return Number.isNaN(t.getTime()) ? null : t.toISOString();
  }
  if (typeof value !== "string") return null;
  const s = value.trim();
  if (!s) return null;
  // Teks yang isinya angka saja (mis. "1793955382874") diperlakukan sebagai
  // epoch, bukan diserahkan ke Date — `new Date("1793955382874")` memulangkan
  // Invalid Date, jadi tanggalnya akan hilang tanpa alasan yang kelihatan.
  if (/^\d+$/.test(s)) return parseWaktuUpload(Number(s));
  const t = new Date(s);
  return Number.isNaN(t.getTime()) ? null : t.toISOString();
}

/**
 * Durasi bisa datang sebagai angka detik (125), teks angka ("125"), atau teks
 * jam ("2:05" / "1:02:05"). Semuanya diubah jadi detik.
 */
export function parseDurationSeconds(value: unknown): number | null {
  if (typeof value === "number" && Number.isFinite(value) && value >= 0) {
    return Math.floor(value);
  }
  if (typeof value !== "string") return null;
  const s = value.trim();
  if (!s) return null;
  if (/^\d+(\.\d+)?$/.test(s)) return Math.floor(Number(s));
  if (/^\d{1,2}(:\d{1,2}){1,2}$/.test(s)) {
    return s.split(":").reduce((total, bagian) => total * 60 + Number(bagian), 0);
  }
  return null;
}

// Definisinya PINDAH ke lib/format.ts (2026-11-09) supaya komponen "use client"
// bisa memakainya tanpa menyeret `node:crypto` berkas ini ke bundle browser —
// alasan lengkapnya di sana. Di-import untuk dipakai di bawah, DAN di-re-export
// supaya pemanggil lama tak perlu berubah.
import { formatDuration } from "./format";
export { formatDuration };

/** Ubah daftar domain dari env jadi array rapi (tahan "https://" & garis miring). */
export function parseAllowedHosts(raw: string | undefined | null): string[] {
  if (!raw) return [];
  return raw
    .split(/[,\s]+/)
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean)
    .map((s) => s.replace(/^https?:\/\//, "").replace(/\/.*$/, ""))
    .filter(Boolean);
}

/**
 * Ubah daftar nama akun dari env jadi array rapi.
 *
 * "@" di depan dibuang: orang menulis akun sebagai "@coklat", sedangkan field
 * "creator" dari Playly berisi "coklat" tanpa tanda itu.
 */
export function parseCreators(raw: string | undefined | null): string[] {
  if (!raw) return [];
  return raw
    .split(/[,\s]+/)
    .map((s) => s.trim().toLowerCase().replace(/^@+/, ""))
    .filter(Boolean);
}

/**
 * Daftar akun final: bawaan SELALU ikut, env hanya MENAMBAH.
 *
 * Sengaja menggabung, bukan menggantikan — pola yang sama dipakai allowedHosts
 * di readPlaylyConfig, dan alasannya sama persis. Kalau env MENGGANTIKAN, satu
 * PLAYLY_CREATOR lama berisi "coklat" yang terlanjur terpasang di Vercel akan
 * diam-diam membatalkan dua akun lainnya, dan gejalanya cuma "video @ayy &
 * @tbchairulm tidak muncul" tanpa error apa pun. Kita baru saja menghabiskan
 * satu sesi penuh melacak kerusakan senyap yang persis seperti itu.
 *
 * Batasnya jujur: env TIDAK BISA mengurangi daftar. Kalau kerja sama dengan
 * satu akun berhenti, hapus namanya dari DEFAULT_PLAYLY_CREATORS — bukan dari
 * Environment Variables.
 */
function gabungKreator(dariEnv: string | undefined): string[] {
  return Array.from(new Set([...DEFAULT_PLAYLY_CREATORS, ...parseCreators(dariEnv)]));
}

/** Domain cocok kalau sama persis ATAU subdomainnya (cdn.playly.app ⊂ playly.app). */
function hostAllowed(host: string, allowedHosts: string[]): boolean {
  const h = host.toLowerCase();
  return allowedHosts.some((a) => h === a || h.endsWith(`.${a}`));
}

/**
 * WAJIB https. Situs kita https; isi http akan diblokir browser
 * (mixed content = konten campur aman/tidak aman) sehingga video jadi blank.
 */
function toHttpsUrl(raw: string, baseUrl?: string): URL | null {
  let s = raw.trim().replace(/&amp;/g, "&");
  if (s.startsWith("//")) s = `https:${s}`;
  try {
    // Alamat RELATIF ("/id/123/embed") dilengkapi memakai alamat dasar Playly.
    // Tanpa ini SEMUA video Playly terbuang: bentuk itulah yang mereka kirim.
    // baseUrl berasal dari env kita sendiri (bukan data luar), jadi melengkapi
    // di sini tidak membuka jalan ke domain asing — hasilnya tetap diperiksa
    // ulang terhadap daftar domain oleh pemanggil.
    const url = s.startsWith("/") && baseUrl ? new URL(s, baseUrl) : new URL(s);
    return url.protocol === "https:" ? url : null;
  } catch {
    return null;
  }
}

/** Ambil src dari kode tempel <iframe ...> — sebagian API mengirim HTML, bukan URL. */
const IFRAME_SRC_RE = /<iframe[^>]*\ssrc\s*=\s*["']([^"']+)["']/i;

export function extractEmbedUrl(value: string): string | null {
  const s = value.trim();
  if (!s) return null;
  const dariIframe = s.match(IFRAME_SRC_RE);
  if (dariIframe) return dariIframe[1].trim();
  // Bentuk relatif dari Playly ("/id/123/embed") — dilengkapi oleh toHttpsUrl.
  if (s.startsWith("/") && !s.startsWith("//")) return s;
  if (/^(https?:)?\/\//i.test(s)) return s;
  return null;
}

/**
 * Pagar terakhir sebelum sebuah alamat boleh masuk <iframe>.
 * Dipakai ulang oleh route penyimpan kaitan, supaya alamat yang dikirim dari
 * browser admin pun tetap diperiksa ULANG di server (isi browser bisa diubah
 * orang, jadi tak boleh dipercaya begitu saja).
 */
export function isAllowedPlaylyEmbedUrl(raw: string, allowedHosts: string[]): boolean {
  if (allowedHosts.length === 0) return false; // daftar kosong = tolak semua
  const url = toHttpsUrl(raw);
  return url !== null && hostAllowed(url.hostname, allowedHosts);
}

/** Cari array daftar video di dalam JSON, di mana pun Playly menaruhnya. */
function findList(raw: unknown): unknown[] {
  if (Array.isArray(raw)) return raw;
  const rec = asRecord(raw);
  if (!rec) return [];
  for (const k of LIST_KEYS) {
    if (Array.isArray(rec[k])) return rec[k] as unknown[];
  }
  for (const v of Object.values(rec)) {
    const inner = asRecord(v);
    if (inner) {
      for (const k of LIST_KEYS) {
        if (Array.isArray(inner[k])) return inner[k] as unknown[];
      }
    }
  }
  return [];
}

export type PlaylyEmbedPattern = {
  /** Alamat dasar Playly, mis. "https://playly-dashboard.vercel.app". */
  baseUrl: string;
  /** Pola alamat player; "{id}" diganti id video. */
  pattern: string;
};

/**
 * Bangun alamat player kalau Playly TIDAK mengirim embedUrl di JSON-nya.
 *
 * ✅ Pola "/id/<id>/embed" TERVERIFIKASI 2026-08-25 dari katalog Playly asli
 * (dulu ditebak "/embed/<id>" dan selalu meleset). Kalau Playly mengubahnya,
 * cukup ganti lewat env PLAYLY_EMBED_PATH tanpa menyentuh kode.
 * Kalau Playly memang mengirim embedUrl, nilai dari MEREKA yang dipakai.
 */
function buildEmbedUrl(id: string, pola: PlaylyEmbedPattern): string {
  const path = pola.pattern.replace("{id}", encodeURIComponent(id));
  return `${pola.baseUrl.replace(/\/+$/, "")}${path.startsWith("/") ? path : `/${path}`}`;
}

/**
 * Gambar sampul boleh berupa alamat https, alamat RELATIF Playly, atau data URI
 * gambar (Playly menyisipkan sebagian sampul langsung sebagai "data:image/...").
 *
 * data URI sengaja dibatasi ke gambar raster. "data:image/svg+xml" DITOLAK
 * karena SVG bisa memuat <script>: di dalam <img> memang tidak dieksekusi, tapi
 * alamat yang sama bisa saja nanti dibuka di tab baru, dan di situ skripnya hidup.
 */
const DATA_URI_GAMBAR_RE =
  /^data:image\/(jpeg|jpg|png|webp|gif|avif);base64,[a-z0-9+/=\s]+$/i;

export function normalizeThumbnail(raw: string, baseUrl?: string): string | null {
  const s = raw.trim();
  if (!s) return null;
  if (s.startsWith("data:")) return DATA_URI_GAMBAR_RE.test(s) ? s : null;
  const url = toHttpsUrl(s, baseUrl);
  return url ? url.toString() : null;
}

/**
 * PENERJEMAH: JSON Playly (bentuk apa pun) -> daftar video standar kita.
 * Fungsi MURNI (tanpa jaringan/env) supaya gampang dites.
 */
export function normalizePlaylyVideos(
  raw: unknown,
  allowedHosts: string[],
  pola: PlaylyEmbedPattern,
): PlaylyVideoResult {
  const videos: PlaylyVideo[] = [];
  const rejected: RejectedVideo[] = [];

  findList(raw).forEach((item, index) => {
    const rec = asRecord(item);
    if (!rec) {
      rejected.push({ reason: "bentuk data tidak dikenali", value: `item ke-${index + 1}` });
      return;
    }

    const id = pickString(rec, ID_KEYS);
    const embedMentah = pickString(rec, EMBED_KEYS);

    // Butuh salah satu: alamat embed langsung, atau id untuk dirakit jadi alamat.
    if (!embedMentah && !id) {
      rejected.push({
        reason: "tidak ada alamat embed maupun id video",
        value: `item ke-${index + 1}`,
      });
      return;
    }

    const calon = embedMentah ? extractEmbedUrl(embedMentah) : buildEmbedUrl(id!, pola);
    if (!calon) {
      rejected.push({
        reason: "alamat embed tidak bisa dibaca",
        value: (embedMentah ?? "").slice(0, 120),
      });
      return;
    }

    const url = toHttpsUrl(calon, pola.baseUrl);
    if (!url) {
      rejected.push({ reason: "alamat embed harus https", value: calon.slice(0, 120) });
      return;
    }
    if (!hostAllowed(url.hostname, allowedHosts)) {
      rejected.push({ reason: "domain player belum diizinkan", value: url.hostname });
      return;
    }

    const durationSeconds = parseDurationSeconds(
      DURATION_KEYS.map((k) => rec[k]).find((v) => v !== undefined && v !== null),
    );
    // Sampul bisa datar ATAU bersarang di dalam "seo" — dan sejak dicek
    // 2026-10-06, /api/videos justru memakai bentuk BERSARANG
    // (`seo.thumbnailUrl`, terisi di 169 dari 172 video). Selama hanya bentuk
    // datar yang dibaca, tiap sampul tampak "tidak ada" dan halaman terpaksa
    // menanyakannya satu per satu ke /api/public-video — 172 panggilan tiap
    // halaman dibangun ulang, yang justru membuat Playly timeout dan SELURUH
    // poster jadi kosong. Keduanya dibaca dengan daftar nama yang SAMA supaya
    // tak ada aturan kedua yang harus diingat.
    const thumbMentah =
      pickString(rec, THUMB_KEYS) ?? pickString(asRecord(rec.seo) ?? {}, THUMB_KEYS);
    const thumbnail = thumbMentah ? normalizeThumbnail(thumbMentah, pola.baseUrl) : null;
    // Poster: pola datar-lalu-`seo` dan penyaring yang SAMA. Tanpa cadangan ke thumb.
    const posterMentah =
      pickString(rec, POSTER_KEYS) ?? pickString(asRecord(rec.seo) ?? {}, POSTER_KEYS);
    const poster = posterMentah ? normalizeThumbnail(posterMentah, pola.baseUrl) : null;

    videos.push({
      id: id ?? url.toString(),
      title: pickString(rec, TITLE_KEYS) ?? `Video ${index + 1}`,
      durationSeconds,
      durationLabel: formatDuration(durationSeconds),
      creator: pickString(rec, CREATOR_KEYS) ?? "",
      embedUrl: url.toString(),
      thumbnail,
      poster,
      // Dibaca dari field MENTAH, bukan lewat pickString: pickString mengubah
      // angka jadi teks, dan epoch milidetik yang sudah jadi teks tidak lagi
      // bisa dibedakan dari tahun. parseWaktuUpload yang memutuskan satuannya.
      uploadedAt: parseWaktuUpload(
        UPLOADED_KEYS.map((k) => rec[k]).find((v) => v !== undefined && v !== null),
      ),
    });
  });

  return { videos, rejected };
}

// =====================  5. PANGGILAN KE API PLAYLY  =======================

export type PlaylyConfig = {
  /** Alamat dasar Playly (tanpa garis miring di ujung). */
  baseUrl: string;
  /** Alamat lengkap endpoint daftar video milik mitra (butuh kunci). */
  videosUrl: string;
  /**
   * Alamat katalog seluruh kreator Playly — jaring pengaman kalau /api/videos
   * tak terpakai. Sejak 2026-09-22 ikut BUTUH kunci, kunci yang sama dengan
   * videosUrl.
   */
  catalogUrl: string;
  allowedHosts: string[];
  embedPattern: PlaylyEmbedPattern;
  /** Nama akun yang dianggap "milik kita" saat menyaring katalog publik. */
  creators: string[];
};

/** Setelan dari env — TANPA NEXT_PUBLIC_, jadi hanya hidup di server. */
export function readPlaylyConfig(
  env: Record<string, string | undefined> = process.env,
): PlaylyConfig {
  // `pindahkanAlamatPlaylyPensiun` ada di sini karena env MENANG atas bawaan di
  // kode: kalau PLAYLY_API_URL di Vercel masih berisi alamat Playly yang sudah
  // pensiun, mengganti konstanta di atas tidak akan menolong apa pun. Nilai env
  // selain alamat pensiun tetap dihormati apa adanya.
  const baseUrl = pindahkanAlamatPlaylyPensiun(
    env.PLAYLY_API_URL?.trim() || DEFAULT_PLAYLY_API_URL,
  ).replace(/\/+$/, "");
  const dariEnv = parseAllowedHosts(env.PLAYLY_EMBED_HOSTS);
  // Domain Playly resmi selalu ikut diizinkan; env hanya MENAMBAH (mis. kalau
  // Playly memakai domain CDN lain untuk playernya).
  const allowedHosts = Array.from(new Set([...DEFAULT_PLAYLY_EMBED_HOSTS, ...dariEnv]));

  return {
    baseUrl,
    videosUrl: `${baseUrl}/api/videos`,
    catalogUrl: `${baseUrl}${PLAYLY_CATALOG_PATH}`,
    allowedHosts,
    embedPattern: {
      baseUrl,
      pattern: env.PLAYLY_EMBED_PATH?.trim() || DEFAULT_PLAYLY_EMBED_PATH,
    },
    creators: gabungKreator(env.PLAYLY_CREATOR),
  };
}

/**
 * Susun header panggilan. Kunci dititipkan di "X-Playly-Key" karena itulah
 * header yang DIBACA Playly (dibuktikan 2026-08-16 dan dicatat di
 * lib/dashboard-videos.ts: memanggil /api/videos dengan "Authorization:
 * Bearer" dibalas {"ok":false,"error":"missing_key"}, sedangkan dengan
 * X-Playly-Key berisi nilai ngawur balasannya berubah jadi "invalid_key" —
 * artinya headernya terbaca, hanya nilainya yang salah).
 *
 * Nilai kuncinya TIDAK PERNAH dicatat ke log: kalau bocor ke log, siapa pun
 * yang bisa membaca log server ikut memegang kunci itu.
 */
export function buildPlaylyHeaders(apiKey: string): Record<string, string> {
  return { Accept: "application/json", [PLAYLY_KEY_HEADER]: apiKey };
}

/** Samakan bentuk nama akun sebelum dibandingkan — dipakai kedua sisi. */
function normalkanKreator(nama: string): string {
  return nama.trim().toLowerCase().replace(/^@+/, "");
}

/**
 * Ambil video milik akun KITA saja.
 *
 * Menerima satu nama atau DAFTAR nama: katalog publik Playly memuat video semua
 * kreator, dan akun kita lebih dari satu sejak 2026-10-06. Bentuk tunggal tetap
 * diterima supaya pemanggil lama tidak perlu ikut diubah.
 *
 * Perbandingan mengabaikan besar-kecil huruf, spasi di ujung, dan "@" di depan:
 * nama akun ditulis manusia, dan "Coklat" vs "coklat" tidak boleh membuat video
 * hilang.
 */
export function filterVideoMilikKreator(
  videos: PlaylyVideo[],
  creator: string | string[],
): PlaylyVideo[] {
  const target = new Set(
    (Array.isArray(creator) ? creator : [creator]).map(normalkanKreator).filter(Boolean),
  );
  // Tanpa satu pun nama pembanding, lebih aman tidak menampilkan apa pun:
  // menampilkan seluruh katalog berarti video orang lain terbit di situs kita.
  if (target.size === 0) return [];
  return videos.filter((v) => target.has(normalkanKreator(v.creator)));
}

/** Dari mana daftar video yang sedang ditampilkan berasal. */
export type PlaylySumber = "mitra" | "katalog-publik";

export type PlaylyFetchResult = PlaylyVideoResult & {
  source: PlaylySumber;
  /** Penjelasan untuk admin kalau jalur utama tidak terpakai; null kalau normal. */
  note: string | null;
};

/**
 * Ambil JSON dari satu alamat Playly. Semua kegagalan diterjemahkan jadi pesan
 * yang bisa DITINDAKLANJUTI admin, bukan sekadar "HTTP 401".
 *
 * `pesan401` dititipkan pemanggil karena arti "ditolak" berbeda per jalur:
 * di jalur mitra artinya kuncinya bermasalah, di katalog publik tidak ada kunci
 * sama sekali yang bisa disalahkan.
 */
async function ambilJsonPlayly(
  url: string,
  headers: Record<string, string>,
  pesan401: string,
  revalidateSeconds?: number,
): Promise<unknown> {
  let res: Response;
  try {
    res = await fetch(url, {
      headers,
      // Batas tunggu: kalau Playly ngadat, halaman admin jangan ikut menggantung.
      signal: AbortSignal.timeout(10_000),
      // Jalur admin (tanpa revalidateSeconds) selalu minta data segar supaya
      // perubahan langsung terlihat. Jalur PUBLIK menitipkan angka detik: hasil
      // SUKSES boleh dipakai ulang selama itu, jadi ribuan pengunjung tidak
      // berubah jadi ribuan panggilan ke Playly. Yang gagal tidak pernah sampai
      // ke sini (fetch melempar / status bukan 2xx), jadi kegagalan TIDAK ikut
      // tersimpan -- penting, karena kosong yang ter-cache akan bertahan lama.
      ...(revalidateSeconds
        ? { next: { revalidate: revalidateSeconds } }
        : { cache: "no-store" as const }),
    });
  } catch (err) {
    const alasan =
      err instanceof Error && err.name === "TimeoutError"
        ? "Playly tidak menjawab dalam 10 detik"
        : "Playly tidak bisa dihubungi (cek koneksi internet server / alamat PLAYLY_API_URL)";
    throw new PlaylyError(`Gagal mengambil daftar video: ${alasan}.`, 502);
  }

  if (res.status === 401 || res.status === 403) {
    throw new PlaylyError(pesan401, 401);
  }
  if (res.status === 429) {
    throw new PlaylyError(
      "Playly membatasi jumlah permintaan (terlalu sering). Tunggu sebentar lalu coba lagi.",
      429,
    );
  }
  if (res.status === 404) {
    throw new PlaylyError(
      `Endpoint daftar video tidak ditemukan di ${url}. Cek lagi PLAYLY_API_URL.`,
      502,
    );
  }
  // 402 = Payment Required. Ditangani terpisah karena ia SATU-SATUNYA kode
  // yang tak bisa diperbaiki dari sisi kita sama sekali — bukan kunci salah,
  // bukan jaringan, bukan alamat.
  //
  // TERJADI SUNGGUHAN 2026-09-26 dan seluruh video hilang dari situs. Sebabnya
  // DIUKUR, bukan ditebak: mengetuk https://playly-dashboard.vercel.app/
  // membalas `402` dengan header `X-Vercel-Error: DEPLOYMENT_DISABLED` dan
  // badan "Payment required" — artinya **Vercel menonaktifkan SELURUH project
  // Playly** karena batas pemakaian/pembayaran, bukan aplikasi Playly yang
  // error. DramaKu sendiri pernah kena hal yang sama 2026-08-26.
  //
  // Waktu itu panel admin hanya menulis "Playly membalas error (HTTP 402)",
  // yang tak memberi tahu apa pun tentang apa yang harus dilakukan — dan AI
  // menghabiskan delapan putaran menebak dari luar. Pesan ini menyebut
  // SEBABNYA dan LANGKAHNYA.
  if (res.status === 402) {
    throw new PlaylyError(
      "Playly menolak karena urusan pembayaran/kuota akun (HTTP 402). " +
        "Balasan ini datang dari Vercel (DEPLOYMENT_DISABLED), artinya " +
        "SELURUH project Playly sedang dinonaktifkan — bukan aplikasinya " +
        "yang rusak. Tidak ada yang bisa diperbaiki dari sisi Layarindo: " +
        "pemilik Playly yang harus membereskan batas pemakaian/tagihan " +
        "Vercel-nya. Daftar video akan kembali sendiri begitu project itu " +
        "hidup lagi.",
      402,
    );
  }
  if (!res.ok) {
    throw new PlaylyError(`Playly membalas error (HTTP ${res.status}).`, 502);
  }

  try {
    return await res.json();
  } catch {
    throw new PlaylyError(
      "Balasan Playly bukan JSON — kemungkinan alamatnya salah dan yang terbuka halaman biasa.",
      502,
    );
  }
}

/** Sebagian API membungkus kegagalan di dalam badan 200: { ok: false, error }. */
function lemparKalauBadanGagal(data: unknown): void {
  const rec = asRecord(data);
  if (!rec || rec.ok !== false) return;
  const kode = typeof rec.error === "string" ? rec.error : "tidak diketahui";
  const ramah =
    kode === "missing_key"
      ? "Playly tidak menerima kunci kita (header tidak terbaca)."
      : kode === "invalid_key"
        ? "Kunci ditolak Playly. Perbarui kuncinya di Setelan → Playly."
        : `Playly menolak permintaan (${kode}).`;
  throw new PlaylyError(ramah, 401);
}

// ---- PAGINASI: Playly memotong daftar video per halaman -------------------
//
// Playly TIDAK mengirim seluruh video sekaligus. Balasannya berbentuk
// { count, total, offset, hasMore, videos } — `count` = berapa yang dikirim
// sekarang, `total` = berapa yang sebenarnya ada, `hasMore` = "masih ada lagi".
//
// KENAPA INI PENTING (bug 2026-09-14): dulu kedua jalur di bawah memanggil
// alamatnya polos, tanpa pernah meminta halaman berikutnya. Akibatnya DramaKu
// cuma melihat 20 dari 42 video akun mitra — dan karena daftar Playly urut
// TERLAMA DULU, yang tak pernah terambil justru video yang BARU diunggah.
// Gejalanya menipu: bukan "video hilang", tapi video baru tidak pernah sekali
// pun terlihat, dan tidak ada error apa pun yang muncul.
//
// Batas yang sudah DIUJI langsung ke Playly 2026-09-14:
//   /api/videos  : limit & offset dipakai. limit=100 -> 42 video sekali jalan.
//   /api/catalog : limit & offset dipakai, TAPI limit dipatok 100 di sisi
//                  mereka (limit=500 tetap membalas 100), total 291.
// Karena itu limit diminta 100 (sebesar yang dilayani) LALU `hasMore` diikuti —
// bukan sekadar menaikkan limit. Menaikkan limit saja akan patah lagi diam-diam
// begitu jumlah video lewat batas itu.

/** Sebesar-besarnya yang mau dilayani Playly dalam satu panggilan. */
const PLAYLY_LIMIT_PER_HALAMAN = 100;

/**
 * Pengaman UTAMA: sebanyak-banyaknya VIDEO yang dikumpulkan sekali telusur.
 *
 * 🪤 DULU pengaman ini dihitung dalam satuan HALAMAN (`PLAYLY_MAKS_HALAMAN = 10`),
 * dan itulah bug yang memotong daftar admin tepat di 500 — ditemukan 2026-12-01
 * dari keluhan owner "film tetap 500 padahal sudah banyak yang diupload".
 *
 * Sebabnya: berapa video per halaman ditentukan PLAYLY, bukan kita. Diukur
 * langsung ke mereka hari itu dengan kunci mitra sungguhan:
 *   /api/videos  : melayani **50** per panggilan walau kita minta limit=100,
 *                  total yang mereka punya **697**.
 *   /api/catalog : melayani 100 per panggilan, total **1.997**.
 * Jadi "10 halaman" diam-diam berarti plafon **500** di jalur mitra tapi 1.000
 * di jalur katalog. Begitu video mitra tumbuh melewati 500, video ke-501 dan
 * seterusnya tidak pernah terambil — dan karena Playly mengurut TERLAMA DULU,
 * yang hilang justru yang baru diunggah. Tidak ada error yang muncul; panelnya
 * cuma berhenti di angka bulat yang terlihat seperti jumlah sebenarnya.
 *
 * Satuan VIDEO membuat plafonnya berarti sama di kedua jalur dan bisa dibaca
 * apa adanya: angka di bawah INILAH batasnya, tak perlu dikalikan apa pun.
 *
 * 5.000 dipilih dengan ukuran nyata di tangan (697 dan 1.997 di atas), jadi
 * ±7x ruang tumbuh — bukan angka tebakan.
 *
 * 🔺 DINAIKKAN JADI 20.000 pada 2026-12-23, sesudah Playly memperbaiki bug #1230
 * di sisi MEREKA (sampai saat itu katalog cuma mengirim 2.000 video terbaru).
 * Diukur langsung hari itu dengan kunci mitra produksi:
 *   /api/catalog : melayani 100 per panggilan, total 8.608 — LEWAT plafon 5.000.
 *   /api/videos  : melayani 50 per panggilan, total 1.082 — masih aman.
 *
 * Yang membuatnya mendesak bukan angka 8.608 itu sendiri, melainkan SEBARANNYA:
 * dari 1.079 video milik 3 akun kita yang ada di dalam katalog, 824 duduk di atas
 * posisi 5.000 (urutannya tersebar dari 534 sampai 8.363). Jadi tiap kali kunci
 * mitra ditolak dan situs turun ke jalur katalog (terbukti terjadi 2026-08-26),
 * penyaring kreator di bawah cuma kebagian ±255 dari 1.079 video kita — 76%
 * katalog lenyap dari halaman penonton tanpa satu pun error muncul.
 */
const PLAYLY_MAKS_VIDEO = 20_000;

/**
 * Halaman TERKECIL yang pernah benar-benar dilayani Playly — diukur, bukan ditebak:
 * /api/videos membalas 50 walau diminta 100 (2026-12-01, diukur ulang 2026-12-23).
 * Dipakai menurunkan plafon panggilan di bawah; jangan diubah tanpa mengukur ulang.
 */
const PLAYLY_HALAMAN_TERKECIL = 50;

/**
 * Pengaman KEDUA: sebanyak-banyaknya panggilan HTTP sekali telusur.
 *
 * Plafon video di atas tidak cukup sendirian. Playly yang membalas sedikit
 * video per halaman sambil terus bilang `hasMore` akan membuat server kita
 * memanggil ratusan kali sebelum plafon video tersentuh.
 *
 * 🪤 ANGKANYA SENGAJA DITURUNKAN DARI PLAFON VIDEO, bukan ditulis lepas (2026-12-23).
 * Sampai hari itu isinya angka mati `150`, dan angka mati itu diam-diam berarti
 * plafon isi yang BERBEDA di tiap jalur: 150 x 50 = 7.500 video di jalur mitra,
 * tapi 150 x 100 = 15.000 di katalog. Itu penyakit yang sama persis dengan bug
 * tembok-500 (2026-12-01) — pengaman yang isinya ditentukan ukuran halaman server
 * LAWAN, bukan kita. Diturunkan begini, ia mustahil menggigit sebelum
 * PLAYLY_MAKS_VIDEO; perannya tinggal satu, yaitu jaring kalau balasan Playly
 * tidak masuk akal (mis. 1 video per halaman sambil terus bilang masih ada).
 */
const PLAYLY_MAKS_PANGGILAN = Math.ceil(PLAYLY_MAKS_VIDEO / PLAYLY_HALAMAN_TERKECIL);

/**
 * Pengaman KETIGA: anggaran WAKTU sekali telusur.
 *
 * KENAPA ADA (2026-12-23): menjadikan plafon panggilan turunan di atas (400)
 * menghapus satu-satunya hal yang dulu menahan server kita menelusuri berlarut.
 * Dan satuan yang benar untuk "jangan menggantung" memang DETIK — bukan jumlah
 * panggilan, yang lamanya ditentukan kecepatan Playly dan bukan oleh kita.
 *
 * 180 detik dipilih dari ukuran nyata: telusur penuh katalog 8.608 video memakan
 * 67,7 detik pada 2026-12-23 (86 panggilan, rata-rata 0,79 detik, terlama 3,1
 * detik). Jadi ini ±2,6x keadaan wajar, dan longgarnya DISENGAJA — tugasnya
 * menahan telusur yang tak berujung, bukan mengatur kecepatan. Memotong katalog
 * yang sah adalah kerusakan senyap yang tak pernah dilaporkan siapa pun;
 * menggantung di jalur cadangan yang jarang itu terlihat, dan masih ditopang
 * salinan cadangan di database.
 */
const PLAYLY_ANGGARAN_MS = 180_000;

/** Tempel limit & offset ke alamat, tanpa merusak query yang mungkin sudah ada. */
function urlHalamanPlayly(baseUrl: string, offset: number): string {
  const u = new URL(baseUrl);
  u.searchParams.set("limit", String(PLAYLY_LIMIT_PER_HALAMAN));
  // offset=0 sengaja tidak ditulis: halaman pertama tetap beralamat sama
  // seperti sebelumnya, jadi hasil cache lama tidak terbuang percuma.
  if (offset > 0) u.searchParams.set("offset", String(offset));
  return u.toString();
}

/**
 * Baca penanda halaman dari balasan.
 *
 * `hasMore` HARUS persis `true` untuk lanjut. Kalau field-nya tidak ada (Playly
 * versi lain, atau bentuk balasannya berubah), hasilnya false dan pengambilan
 * berhenti di halaman pertama — sama persis dengan perilaku lama. Jadi
 * perubahan ini tidak bisa membuat jalur yang tadinya jalan malah jadi rusak.
 */
function bacaPenandaHalaman(data: unknown): { count: number | null; hasMore: boolean } {
  const rec = asRecord(data);
  if (!rec) return { count: null, hasMore: false };
  const count =
    typeof rec.count === "number" && Number.isFinite(rec.count) ? rec.count : null;
  return { count, hasMore: rec.hasMore === true };
}

/**
 * Ambil SELURUH video dari satu endpoint Playly, halaman demi halaman.
 *
 * Dipakai bersama oleh jalur mitra dan jalur katalog publik — keduanya punya
 * bentuk balasan yang sama, dan dulu keduanya punya bug yang sama. Satu tempat
 * supaya perbaikannya tidak perlu diingat dua kali.
 */
type HasilSatuHalaman = PlaylyVideoResult & {
  /** null = Playly bilang tidak ada lagi. Angka = offset halaman berikutnya. */
  offsetBerikutnya: number | null;
};

/**
 * Satu halaman Playly saja.
 *
 * Dipisah dari pengambilan-seluruhnya supaya panel admin bisa menggambar
 * halaman pertama dulu. Aturan maju-offset tetap sama: sebanyak yang
 * BENAR-BENAR dikirim, bukan sebanyak yang diminta.
 */
async function ambilSatuHalamanPlayly(
  baseUrl: string,
  headers: Record<string, string>,
  pesan401: string,
  config: PlaylyConfig,
  offset: number,
  revalidateSeconds?: number,
): Promise<HasilSatuHalaman> {
  const data = await ambilJsonPlayly(
    urlHalamanPlayly(baseUrl, offset),
    headers,
    pesan401,
    revalidateSeconds,
  );
  lemparKalauBadanGagal(data);

  const hasil = normalizePlaylyVideos(data, config.allowedHosts, config.embedPattern);
  const { count, hasMore } = bacaPenandaHalaman(data);
  if (!hasMore) {
    return { videos: hasil.videos, rejected: hasil.rejected, offsetBerikutnya: null };
  }

  const maju = count ?? hasil.videos.length + hasil.rejected.length;
  // Halaman yang tidak memajukan apa pun tapi mengaku `hasMore` = balasan
  // tidak masuk akal. Berhenti, jangan berputar di tempat.
  if (maju <= 0) {
    return { videos: hasil.videos, rejected: hasil.rejected, offsetBerikutnya: null };
  }
  return {
    videos: hasil.videos,
    rejected: hasil.rejected,
    offsetBerikutnya: offset + maju,
  };
}

async function ambilSemuaHalamanPlayly(
  baseUrl: string,
  headers: Record<string, string>,
  pesan401: string,
  config: PlaylyConfig,
  revalidateSeconds?: number,
): Promise<PlaylyVideoResult> {
  const videos: PlaylyVideo[] = [];
  const rejected: RejectedVideo[] = [];
  // Pengaman kedua: kalau offset meleset, video yang sama bisa terkirim dua
  // kali. Tanpa ini ia akan muncul dobel di halaman penonton.
  const sudahAda = new Set<string>();
  let offset = 0;
  const mulai = Date.now();

  for (let panggilan = 1; panggilan <= PLAYLY_MAKS_PANGGILAN; panggilan++) {
    const hasil = await ambilSatuHalamanPlayly(
      baseUrl,
      headers,
      pesan401,
      config,
      offset,
      revalidateSeconds,
    );
    for (const v of hasil.videos) {
      if (sudahAda.has(v.id)) continue;
      sudahAda.add(v.id);
      videos.push(v);
    }
    rejected.push(...hasil.rejected);
    if (hasil.offsetBerikutnya == null) return { videos, rejected };

    // Plafon video diperiksa SESUDAH halaman ini masuk: yang sudah terlanjur
    // diambil tetap dipakai, yang dihentikan cuma permintaan berikutnya.
    if (videos.length >= PLAYLY_MAKS_VIDEO) {
      console.warn(
        `[playly] berhenti di plafon ${PLAYLY_MAKS_VIDEO} video (${videos.length} terambil); ` +
          "Playly masih menyatakan ada lagi. Naikkan PLAYLY_MAKS_VIDEO kalau ini bukan kekeliruan.",
      );
      return { videos, rejected };
    }

    // Anggaran waktu diperiksa di tempat yang sama dan dengan sikap yang sama:
    // yang sudah terlanjur terambil tetap dipakai, yang dihentikan cuma
    // permintaan BERIKUTNYA. Dicatat berisik supaya daftar yang kurang tidak
    // pernah terbaca seperti daftar yang lengkap.
    const lewatMs = Date.now() - mulai;
    if (lewatMs >= PLAYLY_ANGGARAN_MS) {
      console.warn(
        `[playly] berhenti setelah ${Math.round(lewatMs / 1000)} detik ` +
          `(anggaran ${PLAYLY_ANGGARAN_MS / 1000} detik, ${videos.length} video terambil); ` +
          "Playly membalas terlalu lambat — daftar ini KURANG, bukan lengkap.",
      );
      return { videos, rejected };
    }
    offset = hasil.offsetBerikutnya;
  }

  // Sampai di sini artinya batas pengaman yang menghentikan, bukan Playly.
  // Dicatat supaya pemotongan ini tidak pernah terjadi diam-diam.
  console.warn(
    `[playly] berhenti di ${PLAYLY_MAKS_PANGGILAN} panggilan (${videos.length} video terambil); ` +
      "Playly membalas halaman yang terlalu kecil sambil terus bilang masih ada lagi.",
  );
  return { videos, rejected };
}

/** Jalur MITRA: /api/videos + header kunci. Isinya video milik akun kunci itu. */
async function fetchVideoMitra(
  apiKey: string,
  config: PlaylyConfig,
  revalidateSeconds?: number,
): Promise<PlaylyVideoResult> {
  return ambilSemuaHalamanPlayly(
    config.videosUrl,
    buildPlaylyHeaders(apiKey),
    PESAN_DITOLAK_MITRA,
    config,
    revalidateSeconds,
  );
}

/**
 * Jalur KATALOG: /api/catalog — persis yang dipakai halaman /nonton milik Playly
 * sendiri. Isinya video SELURUH kreator Playly, bukan cuma akun kita; karena itu
 * sumbernya selalu diberitahukan ke admin, dan di halaman penonton hasilnya masih
 * disaring nama kreator kita.
 *
 * KENAPA ADA: selama /api/videos belum bisa dipakai, halaman admin buntu total —
 * nol video yang bisa dipilih, padahal videonya sudah ter-upload.
 *
 * KUNCI IKUT DIKIRIM sejak 2026-09-22 (Playly mewajibkannya; diverifikasi hari itu).
 * `apiKey` boleh null dan panggilan tetap dicoba tanpa kunci, karena Playly
 * menawarkan membuka akses sementara selama masa penyesuaian — kalau ternyata
 * belum dibuka, hasilnya 401 yang sudah diterjemahkan jadi pesan di bawah, bukan
 * halaman rusak.
 *
 * BATASNYA (utang yang disebut terang-terangan): kunci katalog = kunci
 * /api/videos, jadi begitu kunci DITOLAK jalur cadangan ini ikut tertutup. Yang
 * tersisa cuma satu kasus: /api/videos bermasalah sendiri sementara kuncinya sah.
 */
async function fetchVideoKatalogPublik(
  apiKey: string | null,
  config: PlaylyConfig,
  revalidateSeconds?: number,
): Promise<PlaylyVideoResult> {
  return ambilSemuaHalamanPlayly(
    config.catalogUrl,
    // Kunci dititipkan lewat HEADER, bukan query ?key= yang juga dilayani Playly:
    // query ikut tercetak di log server/proxy mana pun yang dilewati, header tidak.
    apiKey ? buildPlaylyHeaders(apiKey) : { Accept: "application/json" },
    apiKey ? PESAN_DITOLAK_KATALOG : PESAN_KATALOG_WAJIB_KUNCI,
    config,
    revalidateSeconds,
  );
}

/**
 * Ambil daftar video Playly untuk halaman admin.
 *
 * Urutan: kunci mitra dulu kalau ada -> kalau kuncinya DITOLAK atau memang belum
 * dipasang, turun ke katalog publik supaya admin tetap bisa memilih video.
 * `source` + `note` ikut dikembalikan supaya halaman admin bisa mengatakan apa
 * adanya daftar ini datang dari mana — jangan sampai admin mengira kunci mitranya
 * sudah jalan padahal belum.
 */
export async function fetchPlaylyVideos(
  config: PlaylyConfig = readPlaylyConfig(),
): Promise<PlaylyFetchResult> {
  const apiKey = await getPlaylyKey();

  if (apiKey) {
    try {
      const hasil = await fetchVideoMitra(apiKey, config);
      return { ...hasil, source: "mitra", note: null };
    } catch (err) {
      // Kunci ditolak (401) bukan alasan untuk buntu — katalog publik masih ada.
      // Kegagalan LAIN (Playly mati, timeout, 404) tetap dilempar apa adanya:
      // menyembunyikannya akan membuat gangguan jaringan terlihat seperti sukses.
      if (!(err instanceof PlaylyError) || err.status !== 401) throw err;
      // Kunci tetap dikirim walau baru saja ditolak /api/videos: katalog memakai
      // kunci yang SAMA, jadi mengirimnya tanpa kunci hanya menukar satu 401
      // dengan 401 yang lain. Peluang berhasil tinggal kalau /api/videos-lah
      // yang bermasalah, bukan kuncinya.
      const hasil = await fetchVideoKatalogPublik(apiKey, config);
      return {
        ...hasil,
        source: "katalog-publik",
        note: `${err.message} Sementara ini daftar diambil dari katalog publik Playly.`,
      };
    }
  }

  // Sampai di sini apiKey pasti null (cabang di atas selalu return/throw).
  const hasil = await fetchVideoKatalogPublik(null, config);
  return {
    ...hasil,
    source: "katalog-publik",
    note: CATATAN_TANPA_KUNCI,
  };
}

const CATATAN_TANPA_KUNCI =
  "Kunci API Playly belum dipasang, jadi daftar ini diambil dari katalog publik Playly. " +
  "Pasang kunci di Setelan → Playly kalau ingin dibatasi ke video akun mitra saja.";

const PESAN_DITOLAK_MITRA =
  "Playly menolak kunci kita (kunci salah, sudah dicabut, atau kedaluwarsa). " +
  "Minta kunci baru ke Playly, lalu perbarui di Setelan → Playly.";

const PESAN_DITOLAK_KATALOG =
  "Playly menolak kunci kita di katalog (kunci salah, sudah dicabut, atau " +
  "kedaluwarsa). Minta kunci baru ke Playly, lalu perbarui di Setelan → Playly.";

const PESAN_KATALOG_WAJIB_KUNCI =
  "Katalog Playly kini WAJIB memakai kunci API (berlaku 22 September 2026), " +
  "sedangkan kunci kita belum dipasang. Pasang di Setelan → Playly.";

export type PlaylyHalamanHasil = PlaylyFetchResult & {
  /** null = halaman terakhir. Angka = offset yang diminta ke Playly berikutnya. */
  offsetBerikutnya: number | null;
};

/**
 * Satu halaman daftar admin.
 *
 * `sumberDipinta` dipakai halaman BERIKUTNYA supaya offset milik jalur mitra
 * tidak dipakai ulang di katalog (dua daftar itu bukan halaman yang sama).
 * Halaman pertama boleh kosong: server yang memilih jalur.
 */
export async function fetchPlaylyVideosHalaman(
  offsetMentah: number,
  sumberDipinta: string | null = null,
  config: PlaylyConfig = readPlaylyConfig(),
): Promise<PlaylyHalamanHasil> {
  const offset = Number.isFinite(offsetMentah) ? Math.max(0, Math.floor(offsetMentah)) : 0;
  const paksaKatalog = sumberDipinta === "katalog-publik";
  const apiKey = await getPlaylyKey();

  if (!paksaKatalog && apiKey) {
    try {
      const hasil = await ambilSatuHalamanPlayly(
        config.videosUrl,
        buildPlaylyHeaders(apiKey),
        PESAN_DITOLAK_MITRA,
        config,
        offset,
      );
      return { ...hasil, source: "mitra", note: null };
    } catch (err) {
      // Halaman lanjutan yang 401 jangan dialihkan ke katalog pada offset yang
      // sama: offset itu milik daftar mitra, bukan katalog.
      if (!(err instanceof PlaylyError) || err.status !== 401 || offset !== 0) throw err;
      const hasil = await ambilSatuHalamanPlayly(
        config.catalogUrl,
        buildPlaylyHeaders(apiKey),
        PESAN_DITOLAK_KATALOG,
        config,
        0,
      );
      return {
        ...hasil,
        source: "katalog-publik",
        note: `${err.message} Sementara ini daftar diambil dari katalog publik Playly.`,
      };
    }
  }

  const hasil = await ambilSatuHalamanPlayly(
    config.catalogUrl,
    apiKey ? buildPlaylyHeaders(apiKey) : { Accept: "application/json" },
    apiKey ? PESAN_DITOLAK_KATALOG : PESAN_KATALOG_WAJIB_KUNCI,
    config,
    offset,
  );
  return {
    ...hasil,
    source: "katalog-publik",
    note: !apiKey && offset === 0 ? CATATAN_TANPA_KUNCI : null,
  };
}

// =====================  6. JALUR PUBLIK (halaman penonton)  ===============

/** Berapa lama daftar video Playly boleh dipakai ulang di halaman publik. */
export const PLAYLY_PUBLIK_TTL_SECONDS = 300;

/**
 * Berapa lama DETAIL per-video (sampul + status berkas) boleh dipakai ulang.
 *
 * SENGAJA jauh lebih lama dari daftarnya, dan inilah SATU-SATUNYA pengungkit
 * nyata atas beban kita ke Playly. Sekali mengambil daftar berarti SATU
 * panggilan untuk daftarnya + SATU panggilan detail untuk TIAP video — dengan
 * 46 video itu 47 panggilan, dan sisi detail-lah yang menguasai angkanya.
 *
 * KENAPA INI PENTING, bukan sekadar optimasi (insiden 2026-09-26): Playly
 * di-host di Vercel, dan project mereka DINONAKTIFKAN Vercel
 * (`X-Vercel-Error: DEPLOYMENT_DISABLED`, HTTP 402) karena batas pemakaian.
 * Panggilan kita ikut membebani jatah itu. Seluruh video hilang dari situs
 * selama berjam-jam, dan tak satu pun baris kode bisa memperbaikinya.
 *
 *   300 detik  (asli)      -> ~552 panggilan/jam  (~400.000 sebulan)
 *   1800 detik (tahap 1)   ->  ~92 panggilan/jam  (~66.000 sebulan)
 *   7200 detik (sekarang)  ->  ~23 panggilan/jam  (~17.000 sebulan)
 *
 * HARGANYA, dan owner memilihnya dengan sadar 2026-09-26: video yang berkasnya
 * tak pernah sampai di Playly (upload putus) baru tersaring dari halaman
 * penonton paling lambat 2 JAM sesudahnya — sebelumnya 30 menit. Keluhan asli
 * yang melahirkan pemeriksaan ini datang 2026-08-29 (dua video 35 menit yang
 * diklik lalu memberi layar gagal). Risikonya kini lebih kecil daripada dulu
 * karena `playly:cadangan` membuat situs tak lagi kosong saat Playly tersendat.
 *
 * ⚠️ BATAS ATAS 6 JAM — PREMISNYA SUDAH BERUBAH, penjaganya SENGAJA DIPERTAHANKAN.
 * Catatan 2026-09-26 menetapkan plafon ini karena sampul Playly saat itu berupa
 * alamat R2 BERTANDA TANGAN yang mati setelah 6 jam (`X-Amz-Expires=21600`);
 * menyimpannya lebih lama berarti menyajikan alamat mati. Diukur ulang dari HTML
 * produksi /film 2026-09-28: Playly kini mengirim alamat STABIL miliknya sendiri
 * (`/api/thumb?k=thumbs/<id>-<hash>.<ext>`) yang membalas 302 ke R2 dengan tanda
 * tangan dibuat ULANG tiap permintaan — 16 sampul bentuk stabil, NOL bentuk
 * bertanda tangan, NOL `X-Amz-Expires`. Jadi plafon itu tidak lagi mengikat.
 * Penjaganya (tests/playly-cadangan.test.ts, MERAH kalau nilainya mendekati
 * 21600) tetap dibiarkan: bentuk alamat itu milik Playly, bisa mereka balikkan
 * kapan saja tanpa memberi tahu kita, dan penjaga ini murah.
 *
 * ✅ TERJAWAB 2026-09-28 — TIDAK ADA HEMAT GRATIS DI SINI, jangan diselidiki ulang.
 * Pertanyaan lamanya: apakah jalur katalog-publik sudah mengirim sampul di
 * daftarnya, sehingga detail tak perlu dipanggil. Dijawab dari panel admin
 * (/admin/videos/playly, 46 dari 49 video tampil): kotak biru "katalog publik"
 * TIDAK muncul, artinya kita berjalan di jalur MITRA — dan jalur itu memang tak
 * mengirim sampul (diperiksa ke Playly 2026-08-26, lihat fetchPlaylyDetailPublik).
 * Alasan KEDUA yang lebih kuat: panggilan detail bukan cuma untuk sampul, ia juga
 * satu-satunya sumber `punyaFile` yang menyaring video ber-upload putus (3 video
 * saat diukur). Daftar yang membawa sampul pun TIDAK akan menghapus panggilan ini.
 */
export const PLAYLY_DETAIL_TTL_SECONDS = 7200;

/**
 * Berapa lama ALAMAT BERKAS satu video boleh dipakai ulang.
 *
 * KENAPA PUNYA TTL SENDIRI, bukan ikut TTL daftar (owner 2026-12-25): mitra
 * Playly sedang sakit hilang-timbul. `/api/public-video` membalas 500
 * `galat_database` pada 9 dari 10 video, diukur di produksi 25 Des 2026
 * 08.00-08.10 WIB. Pada id yang SAMA 5 panggilan gagal lalu 5 berhasil, jadi
 * yang rusak bukan video tertentu melainkan servernya bergelombang. Dengan TTL
 * daftar (300 detik) satu keberhasilan cuma bertahan 5 menit, lalu penonton
 * berikutnya berjudi lagi ke mitra yang sedang sakit.
 *
 * TAMBALAN, BUKAN OBAT -- batasnya ditulis jujur supaya tak disalahpahami
 * sesi berikutnya: film yang BELUM pernah sekali pun berhasil diambil tetap
 * gagal (tidak ada yang bisa disimpan), dan film bertanda dewasa sama sekali
 * tidak terbantu karena jalurnya `cache: "no-store"` demi gerbang usia.
 * Kembalikan ke PLAYLY_PUBLIK_TTL_SECONDS begitu mitra stabil.
 *
 * BATAS ATAS 6 JAM, DAN DI SINI MENGIKAT -- beda dari sampul di
 * PLAYLY_DETAIL_TTL_SECONDS yang premisnya sudah berubah. `videoUrl` MASIH
 * alamat R2 bertanda tangan: diukur ulang 25 Des 2026 pada id 1797910836411
 * dan hasilnya `X-Amz-Expires=21600`, tepat 6 jam.
 *
 * KENAPA 7200 DAN BUKAN LEBIH: yang harus muat bukan TTL-nya saja, melainkan
 * TTL + lama menonton. Alamat yang diterima penonton di detik TERAKHIR periode
 * masih harus hidup sampai filmnya habis. Film terpanjang di katalog 2:42:31
 * (diukur dari /film 25 Des 2026), jadi sisa 21600 - 7200 = 4 jam menyisakan
 * ~1,3 jam kelonggaran untuk jeda dan seek. Dengan 14400 (4 jam) sisanya cuma
 * 2 jam -- film terpanjang MATI DI TENGAH TONTONAN.
 */
export const PLAYLY_ALAMAT_VIDEO_TTL_SECONDS = 7200;

export type PlaylyMitraResult = {
  videos: PlaylyVideo[];
  /**
   * null = berhasil. Terisi = alasan daftarnya kosong, ditulis untuk ADMIN.
   * Penonton tidak pernah melihat teks ini; halaman publik hanya memakainya
   * untuk membedakan "memang belum ada video" dari "Playly sedang bermasalah".
   */
  error: string | null;
  /** Jalur mana yang akhirnya dipakai — ditampilkan apa adanya ke admin. */
  source: PlaylySumber;
};

/**
 * Daftar video untuk HALAMAN PENONTON — hanya video milik akun mitra kita.
 *
 * Beda tegas dengan fetchPlaylyVideos() yang dipakai halaman admin:
 *
 *   1. TIDAK pernah turun ke katalog publik Playly. Katalog publik berisi video
 *      kreator lain; menampilkannya di situs sendiri berarti isi orang lain ikut
 *      terbit atas nama DramaKu. Di halaman admin turun ke katalog publik masih
 *      masuk akal (admin sedang melihat-lihat dan diberi tahu sumbernya), di
 *      halaman penonton tidak.
 *
 *   2. TIDAK pernah melempar. Halaman publik harus tetap tampil walau Playly
 *      mati; kegagalan berubah jadi daftar KOSONG + alasan, bukan halaman rusak.
 *      Ini sikap gagal-aman: saat ragu, jangan tampilkan apa pun.
 */
export async function fetchPlaylyVideosKita(
  config: PlaylyConfig = readPlaylyConfig(),
  revalidateSeconds: number = PLAYLY_PUBLIK_TTL_SECONDS,
): Promise<PlaylyMitraResult> {
  const apiKey = await getPlaylyKeyCached().catch(() => null);

  // Jalur 1 — kunci mitra. Paling tepat: Playly sendiri yang menentukan mana
  // video milik akun kita, jadi tidak bergantung pada nama kreator.
  if (apiKey) {
    try {
      const { videos, rejected } = await fetchVideoMitra(apiKey, config, revalidateSeconds);
      if (rejected.length > 0) {
        console.warn(`[playly] ${rejected.length} video mitra dilewati:`, rejected.slice(0, 5));
      }
      return { videos, error: null, source: "mitra" };
    } catch (err) {
      // Kunci ditolak bukan akhir cerita — turun ke jalur 2. Kegagalan LAIN
      // (Playly mati, timeout) tidak disembunyikan: kalau ikut dibungkus jadi
      // "kosong", gangguan jaringan akan terlihat sama seperti "belum ada video".
      if (!(err instanceof PlaylyError) || err.status !== 401) {
        const pesan = err instanceof PlaylyError ? err.message : "Gagal menghubungi Playly.";
        console.warn("[playly] jalur mitra gagal:", pesan);
        return { videos: [], error: pesan, source: "mitra" };
      }
      console.warn("[playly] kunci mitra ditolak — turun ke katalog publik tersaring.");
    }
  }

  // Jalur 2 — katalog publik, DISARING nama kreator kita.
  //
  // KENAPA ADA: kunci mitra terbukti bisa dicabut sewaktu-waktu (2026-08-26:
  // kunci yang sama dibalas ok:true, lalu invalid_key 20 menit kemudian). Kalau
  // hanya mengandalkan kunci, video kita ikut lenyap dari situs setiap kali itu
  // terjadi — persis keluhan yang membuat fitur ini dikerjakan ulang.
  //
  // Yang diambil TETAP hanya video milik akun kita: katalog publik memuat nama
  // kreator tiap video, dan yang bukan milik kita dibuang di sini. Jadi ini
  // bukan pelonggaran diam-diam jadi "tampilkan punya semua orang".
  try {
    const { videos, rejected } = await fetchVideoKatalogPublik(
      apiKey,
      config,
      revalidateSeconds,
    );
    if (rejected.length > 0) {
      console.warn(`[playly] ${rejected.length} video katalog dilewati:`, rejected.slice(0, 5));
    }
    const milikKita = filterVideoMilikKreator(videos, config.creators);
    return {
      videos: milikKita,
      error: null,
      source: "katalog-publik",
    };
  } catch (err) {
    const pesan = err instanceof PlaylyError ? err.message : "Gagal menghubungi Playly.";
    console.warn("[playly] katalog publik gagal:", pesan);
    return { videos: [], error: pesan, source: "katalog-publik" };
  }
}

/**
 * Nama field yang menunjuk BERKAS videonya sendiri (bukan halaman pemutar) —
 * dipakai HANYA untuk memeriksa "berkasnya sudah ada atau belum".
 *
 * Sengaja beda nama dari `VIDEO_FILE_KEYS` milik `fetchPlaylyVideoUrl` di bawah:
 * dua fitur ini dikembangkan terpisah lalu bertemu saat merge, dan daftarnya
 * memang berbeda — yang di sini lebih luas karena cukup "ada tandanya", bukan
 * harus alamat yang benar-benar bisa diputar.
 */
const FILE_PRESENCE_KEYS = [
  "videoUrl", "video_url", "playbackUrl", "playback_url",
  "fileUrl", "file_url", "mp4Url", "hlsUrl", "src",
];

/** Nama field berisi versi kualitas hasil olahan Playly (360p/480p/720p/1080p). */
const VARIANT_KEYS = ["variants", "qualities", "renditions", "sources"];

/**
 * Apakah catatan video ini punya BERKAS videonya di penyimpanan Playly?
 *
 * Playly menyimpan CATATAN video (judul, durasi, sampul) terpisah dari BERKAS
 * videonya. Kalau upload putus di tengah, catatannya tetap tersimpan tapi
 * berkasnya tidak pernah sampai: videonya muncul di daftar, lalu pemutar Playly
 * membalas "Video belum tersedia" begitu diklik. Terverifikasi 2026-08-29 pada
 * dua video 35 menit milik akun kita -- videoUrl null dan variants kosong,
 * sementara empat video yang tayang normal punya keduanya terisi.
 *
 * Fungsi MURNI (tanpa jaringan) supaya aturan ini bisa diuji langsung.
 */
export function punyaFileVideo(rec: Record<string, unknown>): boolean {
  if (pickString(rec, FILE_PRESENCE_KEYS)) return true;
  // Film 18+ (2026-12-02): Playly MENAHAN alamat berkasnya — videoUrl null,
  // variants kosong — sampai peminta menyatakan usia lewat X-Playly-Usia.
  // Tanpa baris ini 63 film yang berkasnya ADA dicap "upload putus" di PANEL
  // ADMIN (/admin/videos/playly → "Perlu dicek").
  // ❗ RALAT 2026-12-02: versi pertama komentar ini menulis film-film itu "lalu
  // disembunyikan dari penonton" — KELIRU. Penyaring penonton berbasis
  // `punyaFile` sudah dihapus SENGAJA pada 676ad0d (2026-10-06, pilihan owner:
  // 172 panggilan serentak ke /api/public-video justru mengosongkan seluruh
  // poster). Sejak itu daftar penonton menyaring HANYA dari daftar sembunyi
  // admin (lib/playly-publik.ts, `disembunyikan`), jadi nilai ini tidak pernah
  // menghilangkan film dari /film maupun /discover. Diukur ke Playly: Mission Impossible
  // (1794971306244) tanpa header = perluUsia:true, dengan header = videoUrl
  // terisi. Bersandar pada `perluUsia` (jawaban untuk permintaan INI), bukan
  // `dewasa`: kalau suatu saat pemanggil mengirim header usia dan videoUrl
  // TETAP kosong, perluUsia jadi false dan berkasnya memang tidak ada.
  if (rec.perluUsia === true) return true;
  // Versi hasil olahan saja sudah cukup untuk diputar, jadi berkas aslinya
  // tidak wajib ikut disebut di balasan.
  for (const k of VARIANT_KEYS) {
    const v = rec[k];
    if (Array.isArray(v)) {
      if (v.length > 0) return true;
      continue;
    }
    const obj = asRecord(v);
    if (obj && Object.values(obj).some((x) => typeof x === "string" && x.trim())) {
      return true;
    }
  }
  return false;
}

/**
 * Berapa panggilan ke Playly yang boleh berjalan BERSAMAAN.
 *
 * Angkanya dari tim Playly (2026-10-06): batas mereka 120 permintaan/menit per
 * IP, dan mereka meminta maksimal 3-5 panggilan bersamaan. Sebelum batas ini
 * ada, halaman melepas 172 panggilan serentak tiap kali dibangun ulang —
 * permintaannya antre di sisi mereka, lewat batas tunggu 8 detik kita, lalu
 * SELURUH sampul jadi kosong. Gejalanya menipu: videonya tetap tampil dan tetap
 * bisa diputar, jadi kelihatan seperti "posternya memang belum ada".
 */
export const PLAYLY_MAKS_BERSAMAAN = 4;

/**
 * Jalankan `kerja` untuk tiap item, tapi paling banyak `maks` sekaligus.
 * Urutan hasil mengikuti urutan masukan.
 *
 * Sengaja BUKAN Promise.all polos: Promise.all melepas semua panggilan pada
 * saat yang sama, dan itu persis yang membanjiri Playly. Di sini jumlah yang
 * "sedang jalan" tidak pernah lebih dari `maks`, berapa pun panjang daftarnya.
 */
export async function petaBerbatasPlayly<T, H>(
  items: T[],
  kerja: (item: T) => Promise<H>,
  maks: number = PLAYLY_MAKS_BERSAMAAN,
): Promise<H[]> {
  const hasil = new Array<H>(items.length);
  let berikut = 0;
  async function pekerja(): Promise<void> {
    while (berikut < items.length) {
      const i = berikut++;
      hasil[i] = await kerja(items[i]);
    }
  }
  const jumlahPekerja = Math.max(1, Math.min(maks, items.length));
  await Promise.all(Array.from({ length: jumlahPekerja }, () => pekerja()));
  return hasil;
}

/** Detail satu video dari katalog publik Playly, sebatas yang kita butuhkan. */
export type PlaylyDetailPublik = {
  /** Alamat sampul yang sudah lolos penyaring; null kalau tidak ada/ditolak. */
  thumbnail: string | null;
  /**
   * true  = berkasnya ADA, aman ditampilkan ke penonton.
   * false = catatannya ada tapi berkasnya TIDAK ada (upload gagal / dihapus).
   * null  = TIDAK TAHU -- Playly tak terjawab, atau balasannya tak dikenali.
   */
  punyaFile: boolean | null;
};

/**
 * Detail satu video Playly dari katalog PUBLIK (tanpa kunci).
 *
 * KENAPA perlu panggilan terpisah: balasan /api/videos milik jalur mitra hanya
 * memuat id, judul, durasi, kreator, dan alamat embed -- TIDAK ada sampul
 * maupun status berkasnya (diperiksa langsung ke Playly 2026-08-26). Tanpa
 * sampul, tiap kartu video cuma kotak abu-abu berikon.
 *
 * "videoUrl" di balasan ini HANYA dibaca ada-tidaknya, tidak pernah dipakai
 * memutar. Tiga alasannya: memutar lewat embed resmi Playly menjaga hitungan
 * tayang mereka tetap benar; alamat mp4-nya bertanda tangan sementara
 * (kedaluwarsa dalam hitungan jam) sehingga tak layak disimpan; dan menyalurkan
 * berkasnya sendiri berarti byte video lewat server kita -- persis yang
 * dihindari demi kuota.
 *
 * Gagal = { thumbnail: null, punyaFile: null }, tidak pernah melempar. "Tidak
 * tahu" SENGAJA dibedakan dari "tidak punya berkas": pemanggil hanya boleh
 * menyembunyikan video kalau TERBUKTI kosong, supaya satu gangguan jaringan
 * tidak mengosongkan halaman penonton.
 */
export async function fetchPlaylyDetailPublik(
  videoId: string,
  config: PlaylyConfig = readPlaylyConfig(),
  revalidateSeconds: number = PLAYLY_DETAIL_TTL_SECONDS,
): Promise<PlaylyDetailPublik> {
  const TIDAK_TAHU: PlaylyDetailPublik = { thumbnail: null, punyaFile: null };
  const url = `${config.baseUrl}${PLAYLY_PUBLIC_VIDEO_PATH}?id=${encodeURIComponent(videoId)}`;
  try {
    const res = await fetch(url, {
      headers: { Accept: "application/json" },
      signal: AbortSignal.timeout(8_000),
      next: { revalidate: revalidateSeconds },
    });
    if (!res.ok) return TIDAK_TAHU;
    const rec = asRecord(await res.json());
    if (!rec) return TIDAK_TAHU;

    // Pagar anti-salah-sembunyi: kalau balasannya tidak berbentuk catatan video
    // yang kita kenali (mis. Playly kelak membungkusnya jadi { data: ... }),
    // status berkas dinyatakan TIDAK TAHU. Tanpa pagar ini, satu perubahan
    // bentuk JSON di pihak Playly menghapus SEMUA video dari halaman sekaligus.
    const dikenali =
      pickString(rec, ID_KEYS) !== null || pickString(rec, TITLE_KEYS) !== null;

    const mentah = pickString(rec, THUMB_KEYS);
    return {
      // Dilewatkan penyaring yang sama dengan sampul lain: data URI gambar
      // raster atau https saja (SVG ditolak -- bisa memuat skrip).
      thumbnail: mentah ? normalizeThumbnail(mentah, config.baseUrl) : null,
      punyaFile: dikenali ? punyaFileVideo(rec) : null,
    };
  } catch {
    return TIDAK_TAHU;
  }
}

/** Nama field alamat berkas video di balasan /api/public-video Playly. */
const VIDEO_FILE_KEYS = ["videoUrl", "video_url", "fileUrl", "file_url", "src"];

/**
 * Alamat berkas mp4 satu video Playly, untuk diputar pemutar DramaKu sendiri.
 *
 * KENAPA ADA (2026-09-09): halaman /playly dulu memakai <iframe> milik Playly,
 * sehingga tombol-tombolnya milik mereka -- yang muncul di penonton cuma menu
 * bawaan Chrome ("Playback speed" + "Picture in picture"). Isi iframe beda
 * domain, jadi menu itu MUSTAHIL kita ganti dari luar (same-origin policy).
 * Owner memutuskan video Playly diputar pemutar kita sendiri, dan itu butuh
 * alamat berkasnya -- bukan alamat halaman player.
 *
 * Ini MEMBATALKAN keputusan lama di fetchPlaylyDetailPublik di atas (videoUrl
 * sengaja diabaikan demi hitungan tayang Playly). Owner sudah diberi tahu
 * konsekuensinya dan tetap memilih pemutar sendiri.
 *
 * Alamatnya bertanda tangan dan hanya berlaku ~6 jam (X-Amz-Expires=21600,
 * dicek 2026-09-09), jadi TIDAK boleh disimpan lama atau ikut dibakar ke dalam
 * halaman yang di-cache -- selalu ambil saat video diklik.
 *
 * BATAS yang disengaja: yang diperiksa hanya "wajib https", bukan daftar domain
 * seperti embed. Alasannya berkas video Playly ada di bucket R2 yang nama
 * host-nya memuat hash akun mereka dan bisa berganti; memaksakan allowlist di
 * sini berarti video mati diam-diam tiap kali mereka pindah bucket. Risikonya
 * kecil: nilai ini hanya dipakai sebagai src <video> (memuat media, bukan
 * skrip), dan asalnya dari PLAYLY_API_URL milik kita sendiri -- bukan input
 * pengunjung.
 *
 * Gagal = videoUrl null, tidak pernah melempar. Pemutar yang menampilkan pesan
 * gagal jauh lebih berguna daripada halaman yang rusak.
 *
 * NAMA BERUBAH 2026-12-01 (dulu `fetchPlaylyVideoUrl` yang memulangkan string):
 * kontraknya kini membawa SYARAT USIA juga, dan fungsi yang memulangkan lebih
 * dari yang disebut namanya adalah fungsi yang berbohong (AGENTS.md §3.7).
 */
export type HasilBerkasVideoPlayly = {
  /** Alamat berkas siap putar, atau null kalau tidak didapat. */
  videoUrl: string | null;
  /** Usia minimum yang Playly syaratkan (18/21). 0 = film bebas tonton. */
  usiaDiperlukan: number;
  /**
   * Kode bahasa subtitle yang DITAWARKAN MITRA untuk video ini (mis. ["id"]).
   *
   * Ikut dipulangkan dari sini — bukan lewat panggilan tersendiri — karena
   * balasan yang memuatnya adalah balasan yang SAMA PERSIS yang sudah diambil
   * untuk mendapatkan `videoUrl`. Menanyakannya terpisah berarti memanggil
   * Playly dua kali untuk satu klik penonton.
   */
  subtitleMitra: string[];
};

export async function ambilBerkasVideoPlayly(
  videoId: string,
  opsi: { usiaDinyatakan?: number | null } = {},
  config: PlaylyConfig = readPlaylyConfig(),
  revalidateSeconds: number = PLAYLY_ALAMAT_VIDEO_TTL_SECONDS,
): Promise<HasilBerkasVideoPlayly> {
  const url = `${config.baseUrl}${PLAYLY_PUBLIC_VIDEO_PATH}?id=${encodeURIComponent(videoId)}`;
  // Dinilai ulang di sini, bukan dipercaya dari pemanggil: nilai ini menempel
  // di header yang dikirim ke mitra, dan daftar sahnya cuma 18/21.
  const usia = bacaUsiaDinyatakan(
    opsi.usiaDinyatakan == null ? null : String(opsi.usiaDinyatakan),
  );
  try {
    const res = await fetch(url, {
      headers: {
        Accept: "application/json",
        // Film bertanda dewasa TIDAK mengeluarkan videoUrl tanpa header ini
        // (diukur 2026-12-01). Dikirim HANYA saat ada pernyataan usia yang
        // sah — memasangnya selalu berarti situs ini menyatakan setiap
        // penontonnya dewasa, yang justru menghapus gunanya gerbang.
        ...(usia ? { "X-Playly-Usia": String(usia) } : {}),
      },
      signal: AbortSignal.timeout(8_000),
      // Permintaan ber-usia WAJIB tanpa cache. Kalau ikut `revalidate`, balasan
      // pertama (tanpa header, videoUrl null) dipakai ulang sampai 300 detik,
      // sehingga tombol "Saya 18+" tidak melakukan apa-apa selama 5 menit —
      // gerbang yang terlihat jalan tapi mati, persis kerusakan senyap.
      ...(usia ? { cache: "no-store" as const } : { next: { revalidate: revalidateSeconds } }),
    });
    if (!res.ok) return TANPA_BERKAS;
    const rec = asRecord(await res.json());
    if (!rec) return TANPA_BERKAS;
    const usiaDiperlukan = usiaDiperlukanDari(rec);
    const subtitleMitra = bahasaSubtitleMitra(rec);
    const mentah = pickString(rec, VIDEO_FILE_KEYS);
    if (!mentah) return { videoUrl: null, usiaDiperlukan, subtitleMitra };
    // toHttpsUrl menolak http -- situs kita https, dan browser memblokir media
    // http di halaman https (mixed content) sehingga videonya jadi layar hitam.
    return {
      videoUrl: toHttpsUrl(mentah, config.baseUrl)?.toString() ?? null,
      usiaDiperlukan,
      subtitleMitra,
    };
  } catch {
    // GAGAL-MENGUNCI (rak owasp A10): gagal/timeout tidak boleh berubah jadi
    // "berarti filmnya bebas tonton". usiaDiperlukan 0 di sini aman karena
    // videoUrl juga null — pemanggil tetap tak punya apa pun untuk diputar.
    return TANPA_BERKAS;
  }
}

/** Hasil "tidak dapat apa-apa" — satu bentuk, supaya tiap jalan pulang gagal seragam. */
const TANPA_BERKAS: HasilBerkasVideoPlayly = {
  videoUrl: null,
  usiaDiperlukan: 0,
  subtitleMitra: [],
};

/**
 * Kode bahasa subtitle yang ditawarkan mitra di satu balasan video.
 *
 * Fungsi MURNI. Bentuk isinya belum pernah terlihat terisi (lihat catatan
 * panjang di `ambilSubtitlePlaylyMitra`), jadi di sini sengaja hanya dikenali
 * petunjuk yang artinya pasti: `subtitleLang`, dan kode bahasa di dalam
 * `subtitles[]`. Yang tak dikenali menghasilkan daftar KOSONG — menu pemutar
 * lalu menampilkan "Mati" seperti sebelumnya, bukan menawarkan bahasa yang
 * ternyata tak ada isinya saat diklik.
 */
export function bahasaSubtitleMitra(rec: Record<string, unknown>): string[] {
  const out = new Set<string>();

  const vtt = typeof rec.subtitleVtt === "string" ? rec.subtitleVtt.trim() : "";
  if (vtt) {
    const l = typeof rec.subtitleLang === "string" ? rec.subtitleLang.trim().toLowerCase() : "";
    // Tanpa keterangan bahasa, isi tunggal itu dianggap Indonesia: itu bahasa
    // situs ini, dan satu-satunya yang pernah diminta pemutar.
    out.add(l || "id");
  }

  const daftar = Array.isArray(rec.subtitles) ? rec.subtitles : [];
  for (const baris of daftar) {
    if (typeof baris === "string" && /^[a-z]{2,5}$/i.test(baris.trim())) {
      out.add(baris.trim().toLowerCase());
      continue;
    }
    const b = asRecord(baris);
    if (!b) continue;
    const l = String(b.lang ?? b.language ?? b.kode ?? "").trim().toLowerCase();
    if (/^[a-z]{2,5}$/.test(l)) out.add(l);
  }

  return [...out];
}


/**
 * Tawaran unduhan LANGSUNG dari server Playly untuk satu video.
 *
 * Saudara persis `fetchPlaylyVideoUrl` di atas — endpoint yang sama
 * (/api/public-video), kunci yang sama (tidak ada: endpoint ini publik), batas
 * tunggu yang sama. Yang dibaca berbeda: di sana `videoUrl` untuk memutar, di
 * sini field `unduh` untuk baris "Playly" di popup DOWNLOAD.
 *
 * SENGAJA on-demand, satu video per panggilan. Field `unduh` HANYA ada di
 * endpoint detail ini, dan mengambilnya untuk seluruh daftar berarti satu
 * panggilan per video — persis pola yang pada 2026-10-06 mengosongkan SELURUH
 * poster (172 panggilan serentak melewati batas tunggu). Jadi ia dipanggil saat
 * penonton membuka popupnya, bukan saat halaman dibangun.
 *
 * TIDAK PERNAH melempar: gagal apa pun -> `playly-tak-terjawab` + `unduh: null`,
 * dan popup cuma tidak menggambar baris Playly (gagal-AMAN).
 */
export async function fetchPlaylyUnduhLangsung(
  videoId: string,
  config: PlaylyConfig = readPlaylyConfig(),
  revalidateSeconds: number = PLAYLY_PUBLIK_TTL_SECONDS,
): Promise<HasilUnduhLangsung> {
  const url = `${config.baseUrl}${PLAYLY_PUBLIC_VIDEO_PATH}?id=${encodeURIComponent(videoId)}`;
  try {
    const res = await fetch(url, {
      headers: { Accept: "application/json" },
      signal: AbortSignal.timeout(8_000),
      next: { revalidate: revalidateSeconds },
    });
    if (!res.ok) return { alasan: "playly-tak-terjawab", unduh: null };
    // Daftar domain & alamat dasar datang dari env KITA (readPlaylyConfig),
    // bukan dari balasan Playly — itu yang menjaga alamat di `href` penonton
    // tetap milik Playly walau isi balasannya diubah orang.
    return bacaUnduhLangsung(await res.json(), {
      domainPlayly: config.allowedHosts,
      baseUrl: config.baseUrl,
    });
  } catch {
    return { alasan: "playly-tak-terjawab", unduh: null };
  }
}

// ===========  SUBTITLE KIRIMAN MITRA (cadangan)  =========================

/** Nama field yang mungkin memuat isi/alamat subtitle di balasan Playly. */
const SUBTITLE_ISI_KEYS = ["vtt", "content", "isi", "teks", "text"];
const SUBTITLE_ALAMAT_KEYS = ["url", "src", "href", "file", "alamat"];

/**
 * Subtitle untuk satu video DARI PLAYLY — dipakai hanya sebagai CADANGAN,
 * sesudah subtitle milik sendiri tidak ditemukan.
 *
 * KENAPA ADA (owner 2026-12-07): sampai 2026-09-09 balasan Playly sama sekali
 * tidak punya tempat subtitle, dan komentar lama di PlaylyPlayer.tsx masih
 * menyatakan begitu. Diperiksa ulang 2026-12-07: balasan `/api/public-video`
 * KINI membawa `subtitleVtt`, `subtitleLang`, `subtitles`, `subtitleVersi`,
 * dan `terimaKirimanSubtitle`.
 *
 * ⚠️ BATAS YANG DISENGAJA — dan ini jujur, bukan kelalaian: pada semua video
 * yang bisa diperiksa hari itu field-field tadi KOSONG (`subtitleVtt: null`,
 * `subtitles: []`), jadi bentuk isinya saat terisi BELUM PERNAH terlihat.
 * Fungsi ini karena itu hanya mengenali bentuk yang artinya bisa dipastikan
 * dari nama fieldnya, dan untuk bentuk lain memulangkan `null` (gagal-AMAN) —
 * bukan menebak lalu menyajikan sesuatu yang salah ke penonton. Begitu Playly
 * benar-benar mengisinya, periksa bentuk aslinya lalu lebarkan di sini.
 *
 * TIDAK PERNAH melempar: gagal apa pun -> null, dan pemutar cuma menampilkan
 * "Mati" seperti sebelum fitur ini ada.
 */
export async function ambilSubtitlePlaylyMitra(
  videoId: string,
  lang: string,
  config: PlaylyConfig = readPlaylyConfig(),
  revalidateSeconds: number = PLAYLY_PUBLIK_TTL_SECONDS,
): Promise<string | null> {
  const url = `${config.baseUrl}${PLAYLY_PUBLIC_VIDEO_PATH}?id=${encodeURIComponent(videoId)}`;
  try {
    const res = await fetch(url, {
      headers: { Accept: "application/json" },
      signal: AbortSignal.timeout(8_000),
      next: { revalidate: revalidateSeconds },
    });
    if (!res.ok) return null;
    const rec = asRecord(await res.json());
    if (!rec) return null;

    const langkah = pilihSubtitleMitra(rec, lang);
    if (!langkah) return null;
    if (langkah.jenis === "isi") return langkah.nilai;

    // Alamat dari balasan MITRA tetap tak-tepercaya: tanpa pagar host, balasan
    // yang diubah orang bisa menyuruh server kita mengambil berkas dari mana
    // saja (SSRF, rak owasp §4). Daftar host sahnya datang dari env KITA.
    return await ambilIsiSubtitleMitra(langkah.nilai, config);
  } catch {
    return null;
  }
}

/** Apa yang bisa dipakai dari balasan mitra: isinya langsung, atau alamatnya. */
type LangkahSubtitle = { jenis: "isi" | "alamat"; nilai: string };

/**
 * Pilih subtitle yang cocok dari balasan mitra. Fungsi MURNI supaya aturan
 * pemilihannya bisa diuji tanpa jaringan.
 */
export function pilihSubtitleMitra(
  rec: Record<string, unknown>,
  lang: string,
): LangkahSubtitle | null {
  const mau = lang.toLowerCase();

  // Bentuk 1: subtitleVtt + subtitleLang (satu subtitle saja).
  const vtt = typeof rec.subtitleVtt === "string" ? rec.subtitleVtt.trim() : "";
  if (vtt) {
    const langVtt = typeof rec.subtitleLang === "string" ? rec.subtitleLang.toLowerCase() : "";
    // Tanpa keterangan bahasa, isinya diterima apa adanya: pemutar hanya pernah
    // meminta bahasa yang memang ditawarkan, jadi menolak di sini akan membuang
    // satu-satunya subtitle yang ada tanpa alasan yang terlihat penonton.
    if (!langVtt || langVtt === mau) {
      return /^https?:\/\//i.test(vtt) ? { jenis: "alamat", nilai: vtt } : { jenis: "isi", nilai: vtt };
    }
  }

  // Bentuk 2: subtitles[] berisi objek per bahasa.
  const daftar = Array.isArray(rec.subtitles) ? rec.subtitles : [];
  for (const baris of daftar) {
    const b = asRecord(baris);
    if (!b) continue;
    const l = String(b.lang ?? b.language ?? b.kode ?? "").toLowerCase();
    if (l && l !== mau) continue;
    for (const k of SUBTITLE_ISI_KEYS) {
      const v = b[k];
      if (typeof v === "string" && v.trim() && !/^https?:\/\//i.test(v)) {
        return { jenis: "isi", nilai: v };
      }
    }
    for (const k of SUBTITLE_ALAMAT_KEYS) {
      const v = b[k];
      if (typeof v === "string" && /^https?:\/\//i.test(v.trim())) {
        return { jenis: "alamat", nilai: v.trim() };
      }
    }
  }

  return null;
}

/** Ambil isi subtitle dari alamat milik Playly; host di luar daftar ditolak. */
async function ambilIsiSubtitleMitra(
  alamat: string,
  config: PlaylyConfig,
): Promise<string | null> {
  let u: URL;
  try {
    u = new URL(alamat);
  } catch {
    return null;
  }
  if (u.protocol !== "https:") return null;

  const host = u.hostname.toLowerCase();
  const sah = config.allowedHosts.some(
    (h) => host === h.toLowerCase() || host.endsWith(`.${h.toLowerCase()}`),
  );
  if (!sah) return null;

  try {
    const res = await fetch(u.toString(), {
      signal: AbortSignal.timeout(8_000),
      redirect: "manual",
      next: { revalidate: PLAYLY_PUBLIK_TTL_SECONDS },
    });
    if (!res.ok) return null;
    return await res.text();
  } catch {
    return null;
  }
}
