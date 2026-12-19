// -------------------------------------------------------------------------
// Penyimpanan data dual-mode:
//   - DENGAN SUPABASE : kalau env SUPABASE_URL + SUPABASE_SERVICE_ROLE_KEY ada
//                       -> pakai Supabase (PostgreSQL via PostgREST REST API).
//   - TANPA (lokal/dev): pakai file JSON di folder data/ (seperti semula).
//
// Saklarnya otomatis lewat `useSupabase` di lib/supabase.ts.
//
// Pemetaan data di Supabase:
//   - Dokumen JSON  -> tabel `app_data` (key -> value jsonb):
//       "admins", "comments:<id>", "rating:<id>", "ads",
//       "coinmeta:<email>", "adminpass:<email>",
//       "viewerpass:<email>", "order:<orderId>".
//   - Counter atomik -> tabel + RPC:
//       likes   (RPC like_change), wallets (RPC coin_add/coin_spend_unlock),
//       unlocks (tabel SET email+token).
//
// Konkurensi:
//   - likes & saldo koin : atomik via fungsi Postgres (tidak ada hitungan hilang).
//   - unlock episode     : INSERT ... ON CONFLICT DO NOTHING (idempoten).
//   - comments/admins    : dokumen per-key; balapan antar tulisan ke key YANG
//                          SAMA dalam ~ms masih mungkin (sangat jarang, sama
//                          seperti versi sebelumnya).
// -------------------------------------------------------------------------
import { readFileSync, writeFileSync, existsSync, mkdirSync } from "node:fs";
import { join, dirname } from "node:path";
import {
  useSupabase,
  sbSelect,
  sbUpsert,
  sbDelete,
  sbRpc,
  eq,
} from "./supabase";
import { CATALOG_TTL_SECONDS } from "./dramas";
import {
  bacaDaftarLinkUnduhan,
  gantiLinkVideo,
  KUNCI_LINK_UNDUHAN,
  terapkanLinkUnduhan,
  validasiLinkUnduhan,
  type LinkUnduhan,
  type LinkUnduhanMasuk,
  type StatusTulis,
} from "./playly-unduhan";
import {
  rapikanSetelanTandaAir,
  type SetelanTandaAir,
} from "./tanda-air";
import { bacaDomainUnduhan } from "./playly-unduhan-domain";
import type { PlaylyImdbMap, PlaylyImdbMeta } from "./playly-imdb";
import {
  hitungVideoBerubah,
  terapkanIsianMassal,
  type IsianBersih,
  type PetaIsian,
} from "./isian-massal-video";
import {
  normalkanIndeksSubtitle,
  ringkasSubtitle,
  type PlaylySubtitleIndeks,
  type PlaylySubtitleInfo,
  type SubtitlePlayly,
} from "./playly-subtitle";
// Aturan QC (apa yang dihitung "lolos") sengaja TIDAK tinggal di sini: ia juga
// dipakai komponen browser, sedangkan berkas ini penuh import Node.
import {
  ITEM_QC,
  type ItemQc,
  type PlaylyQcMap,
  type KoreksiQc,
  type QcVideo,
} from "./qc-video";

export type Admin = { email: string; name: string; addedAt: string };
export type AdminsFile = { admins: Admin[] };

export type Comment = {
  id: string;
  user: string;
  /**
   * KUNCI penulis — penamaannya sudah tidak tepat lagi, dan itu disengaja.
   *
   * Sejak 2026-10-29 isinya bisa DUA bentuk: alamat email (penulis bernomor
   * akun) ATAU "tamu:<32 hex>" (penonton tanpa akun — lihat lib/tamu.ts).
   * Namanya TIDAK diganti jadi `kunci` supaya ribuan komentar yang sudah
   * tersimpan di Supabase tidak perlu dimigrasi; menggantinya berarti satu
   * perubahan skema demi kerapian nama, dengan risiko komentar lama kehilangan
   * pemiliknya kalau migrasinya meleset.
   *
   * ⚠️ JANGAN pernah mengirim field ini ke browser. Untuk pemilik akun ia
   * alamat email pribadi; `app/api/comments/route.ts` membuangnya lewat
   * `untukPublik()` dan menggantinya dengan penanda `milikku`.
   */
  email: string;
  role: "admin" | "viewer";
  text: string;
  time: string;
  /**
   * Id komentar yang dibalas. Kosong/absen = komentar utama.
   * Sengaja OPSIONAL: komentar lama yang sudah tersimpan tidak punya field ini
   * dan harus tetap valid (tampil sebagai komentar utama), tanpa migrasi data.
   * Balasan dibatasi 1 tingkat — balasan tidak boleh punya balasan lagi.
   */
  parentId?: string;
  /**
   * Email KONTAK yang diketik penonton sendiri (owner 2026-10-29, meniru kolom
   * "Email*" di situs pembanding). OPSIONAL — boleh dikosongkan.
   *
   * ⚠️ FIELD TERPISAH dari `email` di atas, dan itu WAJIB: `email` sudah
   * berubah arti jadi KUNCI identitas ("tamu:<hex>"). Menumpangkan email
   * ketikan ke sana akan membuat penonton kehilangan kepemilikan komentarnya
   * sendiri — dan kalau dua orang mengetik email yang sama, mereka saling bisa
   * menghapus komentar satu sama lain.
   *
   * 🔒 JANGAN PERNAH dikirim ke browser. Ini alamat email orang sungguhan yang
   * tak pernah perlu diketahui pembaca komentar. `untukPublik()` di
   * app/api/comments/route.ts membuangnya bersama `email`.
   */
  emailKontak?: string;
  /**
   * Situs yang diketik penonton. OPSIONAL. Boleh tampil ke publik — itu memang
   * maksudnya — TAPI dengan dua pagar yang tak boleh dilepas:
   *   1. hanya `http:`/`https:` yang disimpan (lihat `bersihkanWebsiteTamu`
   *      di lib/tamu.ts). `javascript:` di sini = XSS tertanam permanen di
   *      database, menyerang setiap pembaca komentar itu.
   *   2. ditggambar dengan `rel="nofollow ugc noopener noreferrer"` — tanpa
   *      `nofollow`, kolom komentar berubah jadi ladang spam backlink dalam
   *      hitungan hari, dan Google menghukum situs yang menjualnya.
   */
  website?: string;
};
export type CommentsFile = { comments: Record<string, Comment[]> };

export type InteractionsFile = { likes: Record<string, number> };

// --- Akses file lokal (dipakai saat dev / Supabase belum di-set) ------------
function localPath(file: string): string {
  return join(process.cwd(), "data", file);
}

function readLocal<T>(file: string, fallback: T): T {
  const p = localPath(file);
  // Fallback selalu DISALIN, tidak pernah dikembalikan apa adanya.
  //
  // Alasannya: pemanggil di bawah lazim mengubah hasil bacaan lalu menuliskannya
  // kembali (`file.embeds = ...`, `data.wallets[email] = ...`). Kalau yang
  // dikembalikan objek konstan bersama (EMPTY_PLAYLY / EMPTY_WALLET / ...),
  // perubahan itu menempel DI KONSTANTANYA dan ikut terbawa ke pembacaan
  // berikutnya yang filenya juga belum ada — data dari satu operasi muncul di
  // operasi lain. Kerusakannya senyap: tidak ada error, cuma isi yang salah.
  if (!existsSync(p)) return structuredClone(fallback);
  try {
    return JSON.parse(readFileSync(p, "utf-8")) as T;
  } catch {
    return structuredClone(fallback);
  }
}

function writeLocal<T>(file: string, value: T): void {
  const p = localPath(file);
  mkdirSync(dirname(p), { recursive: true }); // pastikan folder data/ ada
  writeFileSync(p, JSON.stringify(value, null, 2), "utf-8");
}

// --- Dokumen JSON di Supabase (tabel app_data: key -> value jsonb) ----------
/**
 * Baca dokumen JSON. Default TANPA cache (jalur admin/tulis wajib lihat data
 * terbaru). Halaman publik yang boleh sedikit basi mengoper `revalidate`
 * (satuan detik), yang diteruskan ke sbSelect — tanpa itu satu pembacaan saja
 * membuat SELURUH halaman dibangun ulang tiap pengunjung. Lihat catatan di
 * lib/supabase.ts.
 */
async function sbDocGet<T>(
  key: string,
  opts: { revalidate?: number } = {},
): Promise<T | null> {
  const rows = await sbSelect<{ value: T }>(
    `app_data?key=${eq(key)}&select=value&limit=1`,
    opts,
  );
  return rows.length ? rows[0].value : null;
}

async function sbDocSet<T>(key: string, value: T): Promise<void> {
  await sbUpsert("app_data", { key, value }, "key");
}

/**
 * Baca dokumen; kalau belum ada di Supabase, seed sekali dari file JSON bawaan.
 *
 * Berkas seed ikut terbawa ke deploy dan hanya DIBACA di sini. Catatan lama
 * menyebut alasannya "read-only di Vercel" — itu jaminan platform yang sudah
 * TIDAK berlaku di Railway (disk container bisa ditulis). Yang menjaganya kini
 * cuma kenyataan bahwa tak ada satu pun jalur tulis ke sana: endpoint unggah-ke-
 * disk sudah dihapus 2026-10-16. Kode baru yang menulis ke folder ini akan
 * mencabut jaminan itu — isinya lenyap tiap deploy.
 */
async function sbDocGetOrSeed<T>(key: string, seed: () => T): Promise<T> {
  const v = await sbDocGet<T>(key);
  if (v !== null) return v;
  const seeded = seed();
  try {
    await sbDocSet(key, seeded);
  } catch {
    /* abaikan kegagalan seed; tetap kembalikan datanya */
  }
  return seeded;
}

// =====================  ADMINS (dokumen tunggal)  ==========================
/**
 * Admin bawaan saat BELUM ADA sumber lain — dokumen `admins` di database tidak
 * ada DAN `data/admins.json` tidak ada. Praktisnya cuma terjadi di pemasangan
 * baru atau pemulihan bencana; produksi memakai dokumen database.
 *
 * KENAPA DARI ENV, bukan ditulis di sini (audit keamanan 2026-10-24): berkas
 * ini ter-commit di repo yang **PUBLIK**, dan sebelumnya memuat alamat email
 * admin SUNGGUHAN. Itu memberi penyerang separuh kunci pintu secara cuma-cuma —
 * mereka tinggal menebak passwordnya, dan jalur login admin masih punya
 * cadangan satu `ADMIN_PASSWORD` bersama (app/api/auth/login/route.ts:79).
 *
 * KENAPA kosong kalau env tak diisi, bukan menebak alamat lain: admin bawaan
 * yang alamatnya bisa ditebak = pintu masuk permanen yang tak pernah
 * ditutup siapa pun. Kosong berarti tidak ada yang bisa masuk sampai seseorang
 * yang memegang env sengaja membukanya — gagal-MENGUNCI, bukan gagal-membuka
 * (rak owasp §1 A10:2025).
 *
 * PEMULIHAN BENCANA: isi `ADMIN_BOOTSTRAP_EMAIL` di panel hosting, muat ulang,
 * login dengan `ADMIN_PASSWORD`, tambahkan admin sungguhan lewat panel, lalu
 * KOSONGKAN kembali env itu.
 */
const BOOTSTRAP_ADMIN = process.env.ADMIN_BOOTSTRAP_EMAIL?.trim().toLowerCase();

const DEFAULT_ADMINS: AdminsFile = {
  admins: BOOTSTRAP_ADMIN
    ? [
        {
          email: BOOTSTRAP_ADMIN,
          name: "Admin Bootstrap",
          addedAt: new Date().toISOString().slice(0, 10),
        },
      ]
    : [],
};

export async function getAdmins(): Promise<AdminsFile> {
  if (useSupabase) {
    return sbDocGetOrSeed<AdminsFile>("admins", () =>
      readLocal<AdminsFile>("admins.json", DEFAULT_ADMINS),
    );
  }
  return readLocal<AdminsFile>("admins.json", DEFAULT_ADMINS);
}

export async function setAdmins(data: AdminsFile): Promise<void> {
  if (useSupabase) {
    await sbDocSet("admins", data);
    return;
  }
  writeLocal("admins.json", data);
}

/** True jika email termasuk admin terdaftar (sumber sama dengan getAdmins). */
export async function isAdminEmail(
  email: string | null | undefined,
): Promise<boolean> {
  if (!email) return false;
  const e = email.trim().toLowerCase();
  const { admins } = await getAdmins();
  return admins.some((a) => a.email.trim().toLowerCase() === e);
}

// =====================  LIKES (tabel + RPC atomik)  =========================
export async function getLikes(): Promise<Record<string, number>> {
  if (useSupabase) {
    const rows = await sbSelect<{ drama_id: string; count: number }>(
      "likes?select=drama_id,count",
    );
    const map: Record<string, number> = {};
    for (const r of rows) map[r.drama_id] = Number(r.count) || 0;
    // Seed sekali dari file lama kalau tabel masih kosong.
    if (rows.length === 0) {
      const seed = readLocal<InteractionsFile>("interactions.json", {
        likes: {},
      }).likes;
      const entries = Object.entries(seed);
      if (entries.length) {
        try {
          await sbUpsert(
            "likes",
            entries.map(([drama_id, count]) => ({ drama_id, count })),
            "drama_id",
          );
        } catch {
          /* abaikan kegagalan seed */
        }
        return seed;
      }
    }
    return map;
  }
  return readLocal<InteractionsFile>("interactions.json", { likes: {} }).likes;
}

/** Tambah/kurang like secara atomik; mengembalikan jumlah terbaru. */
export async function changeLike(
  dramaId: string,
  action: "like" | "unlike",
): Promise<number> {
  if (useSupabase) {
    return sbRpc<number>("like_change", {
      p_drama_id: dramaId,
      p_delta: action === "unlike" ? -1 : 1,
    });
  }
  // Mode lokal: read-modify-write file (proses tunggal, aman).
  const data = readLocal<InteractionsFile>("interactions.json", { likes: {} });
  const current = data.likes[dramaId] ?? 0;
  data.likes[dramaId] = action === "unlike" ? Math.max(0, current - 1) : current + 1;
  writeLocal("interactions.json", data);
  return data.likes[dramaId];
}

// =====================  COMMENTS (dokumen per-drama)  =======================
function commentsKey(dramaId: string): string {
  return `comments:${dramaId}`;
}

/** Komentar untuk satu drama (terbaru di depan). */
export async function getCommentsFor(dramaId: string): Promise<Comment[]> {
  if (useSupabase) {
    const v = await sbDocGet<Comment[]>(commentsKey(dramaId));
    if (v !== null) return v;
    // Seed sekali dari file lama (kalau ada komentar untuk drama ini).
    const seed =
      readLocal<CommentsFile>("comments.json", { comments: {} }).comments[
        dramaId
      ] ?? [];
    if (seed.length) {
      try {
        await sbDocSet(commentsKey(dramaId), seed);
      } catch {
        /* abaikan kegagalan seed */
      }
    }
    return seed;
  }
  return (
    readLocal<CommentsFile>("comments.json", { comments: {} }).comments[
      dramaId
    ] ?? []
  );
}

/** Tambah komentar (disisipkan paling depan). */
export async function addComment(
  dramaId: string,
  comment: Comment,
): Promise<void> {
  const list = await getCommentsFor(dramaId);
  list.unshift(comment);
  await setCommentsFor(dramaId, list);
}

/** Ganti seluruh daftar komentar satu drama (dipakai saat hapus). */
export async function setCommentsFor(
  dramaId: string,
  list: Comment[],
): Promise<void> {
  if (useSupabase) {
    await sbDocSet(commentsKey(dramaId), list);
    return;
  }
  const data = readLocal<CommentsFile>("comments.json", { comments: {} });
  data.comments[dramaId] = list;
  writeLocal("comments.json", data);
}

// =====================  RATING PENONTON (dokumen per-drama)  ===============
// Dokumen app_data "rating:<dramaId>" -> { "<email>": <bintang> }.
//
// BATAS JUJUR (utang teknis yang disengaja): identitas viewer BELUM aman —
// email di-assert dari klien (lihat lib/session.ts resolveUserEmail), jadi
// angka ini TIDAK tahan pemalsuan. Cukup untuk mencegah satu orang menilai
// dua kali secara tidak sengaja, TAPI dilarang dipakai sebagai sumber
// structured data Google: rating palsu di schema.org berisiko penalti.
// Cara upgrade: setelah sesi penonton bertanda-tangan ada, ambil email dari
// cookie terverifikasi (seperti getAdminEmail) dan hapus catatan ini.

export type RatingMap = Record<string, number>;
type RatingsFile = { ratings: Record<string, RatingMap> };

export const RATING_MIN = 1;
export const RATING_MAX = 5;

function ratingKey(dramaId: string): string {
  return `rating:${dramaId}`;
}

/** Semua suara untuk satu drama: email -> bintang. */
export async function getRatingsFor(dramaId: string): Promise<RatingMap> {
  if (useSupabase) return (await sbDocGet<RatingMap>(ratingKey(dramaId))) ?? {};
  return (
    readLocal<RatingsFile>("ratings.json", { ratings: {} }).ratings[dramaId] ?? {}
  );
}

/**
 * Simpan suara satu penonton. Suara lamanya DITIMPA (1 email = 1 suara), jadi
 * menilai ulang berarti mengubah nilai — bukan menambah suara baru.
 */
export async function setRating(
  dramaId: string,
  email: string,
  stars: number,
): Promise<RatingMap> {
  const e = normEmail(email);
  const value = Math.min(RATING_MAX, Math.max(RATING_MIN, Math.trunc(stars)));
  const map = await getRatingsFor(dramaId);
  map[e] = value;
  if (useSupabase) {
    await sbDocSet(ratingKey(dramaId), map);
  } else {
    const file = readLocal<RatingsFile>("ratings.json", { ratings: {} });
    file.ratings[dramaId] = map;
    writeLocal("ratings.json", file);
  }
  return map;
}

/** Ringkasan siap tampil: rata-rata 1 angka di belakang koma + jumlah suara. */
export function summarizeRatings(map: RatingMap): {
  average: number;
  count: number;
} {
  const values = Object.values(map).filter((n) => Number.isFinite(n));
  if (values.length === 0) return { average: 0, count: 0 };
  const sum = values.reduce((a, b) => a + b, 0);
  return {
    average: Math.round((sum / values.length) * 10) / 10,
    count: values.length,
  };
}

// =====================  WALLET / KOIN  =====================================
// - wallets : tabel "wallets" (email -> balance)  -> RPC coin_add (atomik).
// - unlocks : tabel "unlocks" (email, token).
// - meta    : dokumen app_data "coinmeta:<email>" -> check-in & kuota iklan.
// Mode lokal: semua disatukan di data/wallets.json (proses tunggal = aman).

export type CoinMeta = {
  lastCheckin?: string; // "YYYY-MM-DD"
  adDate?: string; // tanggal kuota iklan berjalan
  adCount?: number; // iklan yang sudah diklaim pada adDate
};

type WalletFile = {
  wallets: Record<string, number>;
  unlocks: Record<string, string[]>;
  meta: Record<string, CoinMeta>;
};

const EMPTY_WALLET: WalletFile = { wallets: {}, unlocks: {}, meta: {} };

function normEmail(email: string): string {
  return email.trim().toLowerCase();
}
function metaKey(email: string): string {
  return `coinmeta:${normEmail(email)}`;
}

export async function getBalance(email: string): Promise<number> {
  const e = normEmail(email);
  if (!e) return 0;
  if (useSupabase) {
    const rows = await sbSelect<{ balance: number }>(
      `wallets?email=${eq(e)}&select=balance&limit=1`,
    );
    return rows.length ? Number(rows[0].balance) || 0 : 0;
  }
  return readLocal<WalletFile>("wallets.json", EMPTY_WALLET).wallets[e] ?? 0;
}

/** Tambah (atau kurang, delta negatif) saldo; tak pernah di bawah 0. */
export async function addCoins(email: string, delta: number): Promise<number> {
  const e = normEmail(email);
  if (!e) return 0;
  const d = Math.trunc(delta);
  if (useSupabase) {
    return sbRpc<number>("coin_add", { p_email: e, p_delta: d });
  }
  const data = readLocal<WalletFile>("wallets.json", EMPTY_WALLET);
  const next = Math.max(0, (data.wallets[e] ?? 0) + d);
  data.wallets[e] = next;
  writeLocal("wallets.json", data);
  return next;
}

export async function getUnlocks(email: string): Promise<string[]> {
  const e = normEmail(email);
  if (!e) return [];
  if (useSupabase) {
    const rows = await sbSelect<{ token: string }>(
      `unlocks?email=${eq(e)}&select=token`,
    );
    return rows.map((r) => r.token);
  }
  return readLocal<WalletFile>("wallets.json", EMPTY_WALLET).unlocks[e] ?? [];
}

/**
 * Belanjakan koin untuk membuka 1 episode. Idempoten (kalau sudah terbuka,
 * tidak menarik koin lagi). Atomik lewat RPC coin_spend_unlock.
 */
export async function spendUnlock(
  email: string,
  token: string,
  cost: number,
): Promise<{ ok: boolean; balance: number; reason?: "insufficient" }> {
  const e = normEmail(email);
  if (useSupabase) {
    const rows = await sbRpc<{ ok: boolean; balance: number }[]>(
      "coin_spend_unlock",
      { p_email: e, p_token: token, p_cost: cost },
    );
    const r = rows[0] ?? { ok: false, balance: 0 };
    return r.ok
      ? { ok: true, balance: r.balance }
      : { ok: false, balance: r.balance, reason: "insufficient" };
  }
  // Mode lokal.
  const data = readLocal<WalletFile>("wallets.json", EMPTY_WALLET);
  if (data.unlocks[e]?.includes(token)) {
    return { ok: true, balance: data.wallets[e] ?? 0 };
  }
  const bal = data.wallets[e] ?? 0;
  if (bal < cost) return { ok: false, balance: bal, reason: "insufficient" };
  data.wallets[e] = bal - cost;
  data.unlocks[e] = Array.from(new Set([...(data.unlocks[e] ?? []), token]));
  writeLocal("wallets.json", data);
  return { ok: true, balance: data.wallets[e] };
}

/**
 * Tambahkan banyak token unlock sekaligus (mis. fitur "buka semua episode").
 * Idempoten: token yang sudah ada tidak ditambah ulang.
 */
export async function addUnlocks(email: string, tokens: string[]): Promise<void> {
  const e = normEmail(email);
  if (!e || tokens.length === 0) return;
  if (useSupabase) {
    const rows = tokens.map((token) => ({ email: e, token }));
    await sbUpsert("unlocks", rows, "email,token");
    return;
  }
  const data = readLocal<WalletFile>("wallets.json", EMPTY_WALLET);
  data.unlocks[e] = Array.from(new Set([...(data.unlocks[e] ?? []), ...tokens]));
  writeLocal("wallets.json", data);
}

export async function getCoinMeta(email: string): Promise<CoinMeta> {
  const e = normEmail(email);
  if (useSupabase) return (await sbDocGet<CoinMeta>(metaKey(e))) ?? {};
  return readLocal<WalletFile>("wallets.json", EMPTY_WALLET).meta[e] ?? {};
}

export async function setCoinMeta(email: string, meta: CoinMeta): Promise<void> {
  const e = normEmail(email);
  if (useSupabase) {
    await sbDocSet(metaKey(e), meta);
    return;
  }
  const data = readLocal<WalletFile>("wallets.json", EMPTY_WALLET);
  data.meta[e] = meta;
  writeLocal("wallets.json", data);
}

// 2FA/TOTP DIHAPUS 2026-11-13 (owner). Dokumen `twofa:<email>` yang terlanjur
// tersimpan sengaja TIDAK dihapus dari database: tak ada lagi kode yang
// membacanya, jadi ia inert — dan menghapus baris produksi demi kerapian
// adalah risiko yang tak sepadan dengan manfaatnya.

// =====================  PASSWORD ADMIN PER-AKUN  ===========================
// Dokumen app_data "adminpass:<email>" -> { hash, salt } (scrypt, lihat
// lib/admin-password.ts). Kalau admin BELUM punya record (atau record kosong),
// getAdminPassword balas null -> login jatuh ke ADMIN_PASSWORD bersama
// (jaring pengaman: tak ada admin yang terkunci). Lokal: data/adminpass.json.

export type AdminPasswordRecord = { hash: string; salt: string };
type AdminPassFile = { passwords: Record<string, AdminPasswordRecord> };

function adminPassKey(email: string): string {
  return `adminpass:${normEmail(email)}`;
}

/** Record password per-akun, atau null kalau belum di-set (pakai bersama). */
export async function getAdminPassword(
  email: string,
): Promise<AdminPasswordRecord | null> {
  const e = normEmail(email);
  if (!e) return null;
  const rec = useSupabase
    ? await sbDocGet<AdminPasswordRecord>(adminPassKey(e))
    : (readLocal<AdminPassFile>("adminpass.json", { passwords: {} }).passwords[e] ??
      null);
  // record kosong (hasil "clear") dianggap tidak ada -> fallback ke bersama.
  return rec && rec.hash && rec.salt ? rec : null;
}

export async function setAdminPassword(
  email: string,
  rec: AdminPasswordRecord,
): Promise<void> {
  const e = normEmail(email);
  if (useSupabase) {
    await sbDocSet(adminPassKey(e), rec);
    return;
  }
  const file = readLocal<AdminPassFile>("adminpass.json", { passwords: {} });
  file.passwords[e] = rec;
  writeLocal("adminpass.json", file);
}

/** Hapus password per-akun -> admin kembali memakai ADMIN_PASSWORD bersama. */
export async function clearAdminPassword(email: string): Promise<void> {
  const e = normEmail(email);
  if (useSupabase) {
    await sbDocSet(adminPassKey(e), { hash: "", salt: "" }); // dibaca sbg "tidak ada"
    return;
  }
  const file = readLocal<AdminPassFile>("adminpass.json", { passwords: {} });
  delete file.passwords[e];
  writeLocal("adminpass.json", file);
}

// =====================  AKUN PENONTON (viewer)  ============================
// Dokumen app_data "viewerpass:<email>" -> { hash, salt, name, createdAt }.
// Pola sama persis dengan "adminpass:<email>" di atas: yang disimpan HANYA hash
// scrypt + salt acak (lib/admin-password.ts). Password asli tak pernah disimpan.
//
// Sebelum Tahap 6, akun penonton TIDAK ADA di server sama sekali — identitas cuma
// ada di localStorage browser, sehingga siapa pun bisa mengaku jadi siapa pun dan
// membelanjakan koin orang lain. Dokumen inilah yang membuat identitas penonton
// bisa dibuktikan server.

export type ViewerAccount = {
  hash: string;
  salt: string;
  /** Nama tampilan saat mendaftar. Cuma label; identitas tetap emailnya. */
  name: string;
  createdAt: string;
  /**
   * Hash kode pemulihan (lihat lib/recovery-code.ts). SENGAJA opsional:
   * akun yang dibuat di Tahap 6 belum punya ini dan HARUS tetap valid —
   * pemiliknya membuat kode lewat halaman profil selagi masih bisa masuk.
   * Kode aslinya tak pernah disimpan.
   */
  recovery?: { hash: string; salt: string };
};

type ViewersFile = { viewers: Record<string, ViewerAccount> };

function viewerKey(email: string): string {
  return `viewerpass:${normEmail(email)}`;
}

/** Akun penonton, atau null kalau email itu belum pernah mendaftar. */
export async function getViewerAccount(
  email: string,
): Promise<ViewerAccount | null> {
  const e = normEmail(email);
  if (!e) return null;
  const rec = useSupabase
    ? await sbDocGet<ViewerAccount>(viewerKey(e))
    : (readLocal<ViewersFile>("viewers.json", { viewers: {} }).viewers[e] ?? null);
  // Record tanpa hash/salt dianggap tidak ada (jangan pernah meloloskan login).
  return rec && rec.hash && rec.salt ? rec : null;
}

export async function setViewerAccount(
  email: string,
  rec: ViewerAccount,
): Promise<void> {
  const e = normEmail(email);
  if (useSupabase) {
    await sbDocSet(viewerKey(e), rec);
    return;
  }
  const file = readLocal<ViewersFile>("viewers.json", { viewers: {} });
  file.viewers[e] = rec;
  writeLocal("viewers.json", file);
}

// =====================  ORDER KOIN (top-up Midtrans)  ======================
// Dokumen app_data "order:<orderId>". Idempoten: koin dikredit sekali per order.

export type CoinOrder = {
  email: string;
  coins: number;
  packId: string;
  amount: number;
  status: "pending" | "paid";
  createdAt: string;
};

type OrdersFile = { orders: Record<string, CoinOrder> };

function orderKey(orderId: string): string {
  return `order:${orderId}`;
}

export async function getOrder(orderId: string): Promise<CoinOrder | null> {
  if (useSupabase) return sbDocGet<CoinOrder>(orderKey(orderId));
  return readLocal<OrdersFile>("orders.json", { orders: {} }).orders[orderId] ?? null;
}

export async function setOrder(
  orderId: string,
  order: CoinOrder,
): Promise<void> {
  if (useSupabase) {
    await sbDocSet(orderKey(orderId), order);
    return;
  }
  const file = readLocal<OrdersFile>("orders.json", { orders: {} });
  file.orders[orderId] = order;
  writeLocal("orders.json", file);
}

// =====================  IKLAN SPONSOR (house ads)  =========================
// Dokumen app_data "ads" (array SponsorAd). views/clicks read-modify-write
// (jumlah iklan kecil & taruhannya rendah -> cukup).

export type SponsorAd = {
  id: string;
  title?: string;
  imageUrl: string;
  linkUrl: string;
  views: number;
  clicks: number;
  addedAt: string;
};

const ADS_KEY = "ads";
type AdsFile = { ads: SponsorAd[] };

export async function getAds(): Promise<SponsorAd[]> {
  if (useSupabase) return (await sbDocGet<SponsorAd[]>(ADS_KEY)) ?? [];
  return readLocal<AdsFile>("ads.json", { ads: [] }).ads;
}

async function saveAds(ads: SponsorAd[]): Promise<void> {
  if (useSupabase) {
    await sbDocSet(ADS_KEY, ads);
    return;
  }
  writeLocal("ads.json", { ads });
}

export async function addAd(input: {
  title?: string;
  imageUrl: string;
  linkUrl: string;
}): Promise<SponsorAd> {
  const ads = await getAds();
  const ad: SponsorAd = {
    id: `ad-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    title: input.title?.trim() || undefined,
    imageUrl: input.imageUrl.trim(),
    linkUrl: input.linkUrl.trim(),
    views: 0,
    clicks: 0,
    addedAt: new Date().toISOString().slice(0, 10),
  };
  ads.unshift(ad);
  await saveAds(ads);
  return ad;
}

export async function removeAd(id: string): Promise<void> {
  await saveAds((await getAds()).filter((a) => a.id !== id));
}

export async function incrementAdStat(
  id: string,
  type: "views" | "clicks",
): Promise<void> {
  const ads = await getAds();
  const ad = ads.find((a) => a.id === id);
  if (!ad) return;
  ad[type] = (ad[type] ?? 0) + 1;
  await saveAds(ads);
}

// =====================  TANDA AIR (WATERMARK) VIDEO  =======================
// Dokumen app_data "tanda-air" -> { aktif, urlLogo }.
//
// KENAPA di database, bukan env seperti saklar lain: permintaan owner
// 2026-12-07 adalah "tinggal saya klik non aktif" dan "tinggal saya add url
// logo". Nilai env hanya bisa diubah dari panel hosting dan BARU berlaku
// sesudah deploy ulang (`NEXT_PUBLIC_*` bahkan dibakar ke bundle saat build —
// alasan yang sama membuat alamat sumber video pindah ke sini, lihat seksi di
// bawah). Di database, satu klik owner langsung berlaku tanpa rilis.
//
// Bentuk & aturan URL-nya ada di lib/tanda-air.ts (nol dependency, dipakai
// browser maupun server). Di sini HANYA soal menyimpan & membaca.
// Lokal (tanpa Supabase): data/tanda-air.json.

const TANDA_AIR_KEY = "tanda-air";

/**
 * Setelan tanda air yang sedang berlaku.
 *
 * SENGAJA TANPA CACHE (tak mengoper `revalidate`): ini jawaban atas pertanyaan
 * "logo digambar atau tidak", dan jawaban basi di sini artinya owner menekan
 * Non-aktif lalu logonya TETAP muncul — tombol yang tidak berkuasa, persis
 * kegagalan yang paling mungkin terjadi pada fitur ini. Ongkosnya satu baris
 * dibaca per tab penonton; itu jauh lebih murah daripada ketidakpastian.
 * Kalau suatu hari trafik membuatnya terasa, naikkan lewat cache berumur
 * pendek DI ROUTE-nya (app/api/tanda-air) — jangan di sini, supaya panel admin
 * tidak ikut membaca angka basi saat owner baru saja menyimpan.
 *
 * Nilai mentah selalu dirapikan dulu: dokumen jsonb bentuknya tak dijamin, dan
 * `urlLogo: undefined` yang menyeberang ke pemutar akan meledak di dalam video.
 */
export async function getSetelanTandaAir(): Promise<SetelanTandaAir> {
  const mentah = useSupabase
    ? await sbDocGet<unknown>(TANDA_AIR_KEY)
    : readLocal<unknown>("tanda-air.json", null);
  return rapikanSetelanTandaAir(mentah);
}

/** Tulis setelan tanda air. Pemanggil WAJIB sudah memvalidasi URL-nya. */
export async function saveSetelanTandaAir(
  setelan: SetelanTandaAir,
): Promise<void> {
  // Dirapikan sekali lagi di pintu tulis: ini satu-satunya titik yang menjaga
  // isi database tetap berbentuk, termasuk dari pemanggil baru yang kelak lupa
  // memvalidasi. Lebih murah daripada memperbaiki dokumen rusak belakangan.
  const bersih = rapikanSetelanTandaAir(setelan);
  if (useSupabase) {
    await sbDocSet(TANDA_AIR_KEY, bersih);
    return;
  }
  writeLocal("tanda-air.json", bersih);
}

// =====================  ALAMAT SUMBER VIDEO  ===============================
// Dokumen app_data "videobase" -> { url, updatedAt, source }.
//
// KENAPA di database, bukan env: NEXT_PUBLIC_VIDEO_BASE_URL dibakar ke bundle
// saat build, sedangkan quick tunnel memberi alamat acak baru tiap PC backup
// restart -> tiap restart video mati sampai ditempel manual + redeploy. Disimpan
// di sini supaya PC backup bisa melapor sendiri (lihat lib/video-base.ts).
// Lokal (tanpa Supabase): data/videobase.json.

export type VideoBaseRecord = {
  url: string;
  updatedAt: string;
  /** Siapa yang terakhir menulis — "agent" (PC backup) atau "admin". */
  source?: string;
};

export async function getVideoBaseRecord(
  opts: { revalidate?: number } = {},
): Promise<VideoBaseRecord | null> {
  if (useSupabase) return await sbDocGet<VideoBaseRecord>("videobase", opts);
  return readLocal<VideoBaseRecord | null>("videobase.json", null);
}

export async function setVideoBaseRecord(rec: VideoBaseRecord): Promise<void> {
  if (useSupabase) {
    await sbDocSet("videobase", rec);
    return;
  }
  writeLocal("videobase.json", rec);
}

/**
 * Kosongkan alamat tersimpan supaya getVideoBaseUrl jatuh ke env lagi.
 *
 * WAJIB ADA: baris ini SELALU menang atas env dan tidak punya masa kedaluwarsa.
 * Tanpa jalan menghapus, alamat quick tunnel yang sudah lenyap akan terus dipakai
 * selamanya — termasuk sesudah pindah ke named tunnel — dan semua indikator yang
 * bisa dilihat owner (env var, status service, curl ke domain baru) tetap terlihat
 * hijau. Itu kerusakan senyap.
 */
export async function clearVideoBaseRecord(): Promise<void> {
  if (useSupabase) {
    await sbDelete("app_data", `key=${eq("videobase")}`);
    return;
  }
  writeLocal("videobase.json", null);
}

// =====================  INTEGRASI PLAYLY (kunci + kaitan embed)  ===========
// Dua dokumen app_data:
//   "playly:key"    -> kunci API Playly TERENKRIPSI + bentuk tersamarnya.
//   "playly:embeds" -> daftar video Playly yang sudah dikaitkan ke drama kita.
// Mode lokal (tanpa Supabase): keduanya di data/playly.json (sudah .gitignore).
//
// KENAPA app_data, bukan tabel baru: tabel app_data SUDAH ada, jadi fitur ini
// jalan tanpa perlu menjalankan SQL migrasi dulu di Supabase. Konsekuensinya
// sama seperti dokumen "ads"/"admins": dua admin yang menyimpan pada detik
// yang persis sama bisa saling menimpa (jarang, dan taruhannya rendah).

export type PlaylyKeyRecord = {
  /** Kunci API Playly dalam bentuk TERENKRIPSI (AES-256-GCM). Tak pernah polos. */
  secret: string;
  /** Bentuk tersamar untuk ditampilkan ke admin, mis. "plyk_••••••••json". */
  masked: string;
  /** Kapan terakhir diganti (ISO). */
  updatedAt: string;
  /** Email admin yang menggantinya (jejak audit sederhana). */
  updatedBy: string;
};

export type PlaylyEmbed = {
  /** Pengenal video di sisi Playly (unik; jadi kunci baris ini). */
  videoId: string;
  /** Drama DramaKu yang dikaitkan (dramas.id). */
  dramaId: string;
  /** Nomor episode, kalau admin mengisinya. */
  episode: number | null;
  /** Alamat player siap tempel — SUDAH lolos cek https + daftar domain. */
  embedUrl: string;
  title: string;
  durationLabel: string;
  creator: string;
  addedAt: string;
  addedBy: string;
};

const PLAYLY_KEY_DOC = "playly:key";
const PLAYLY_EMBEDS_DOC = "playly:embeds";
const PLAYLY_HIDDEN_DOC = "playly:hidden";
const PLAYLY_WEBHOOK_DOC = "playly:webhook";
const PLAYLY_BERKAS_SIAP_DOC = "playly:berkas-siap";
/** Dokumen link unduhan per video. Kuncinya dipusatkan di lib/playly-unduhan.ts. */
const PLAYLY_LINK_UNDUHAN_DOC = KUNCI_LINK_UNDUHAN;

type PlaylyFile = {
  key: PlaylyKeyRecord | null;
  embeds: PlaylyEmbed[];
  /** videoId yang SENGAJA disembunyikan admin dari halaman penonton. */
  hidden?: string[];
  /** Video yang DIDORONG Playly lewat webhook (opsional: file lama tak punya). */
  webhook?: PlaylyWebhookVideo[];
  /** Kategori pilihan admin per video (opsional: file lama tak punya). */
  genre?: Record<string, string>;
  /** Metadata IMDb per video (opsional: file lama tak punya). */
  imdb?: PlaylyImdbMap;
  /** Salinan daftar video terakhir yang berhasil (opsional: file lama tak punya). */
  cadangan?: PlaylyCadangan;
  /** Rating yang DIKETIK admin per video (opsional: file lama tak punya). */
  rating?: PlaylyRatingMap;
  /** Baris link unduhan videoId × provider × kualitas (opsional: file lama tak punya). */
  linkUnduhan?: LinkUnduhan[];
  /** Kualitas pilihan admin per video (opsional: file lama tak punya). */
  kualitas?: PlaylyKualitasMap;
  /** Jenis tayangan pilihan admin per video (opsional: file lama tak punya). */
  jenis?: PlaylyJenisMap;
  /** Tahun & durasi yang DIKETIK admin per video (opsional: file lama tak punya). */
  metaManual?: PlaylyMetaManualMap;
  /**
   * Subtitle milik sendiri per video, per bahasa (opsional: file lama tak punya).
   *
   * Di mode berkas isinya SATU peta utuh, berbeda dengan Supabase yang memecah
   * isi & indeks jadi dokumen terpisah. Alasan pemisahan itu (dokumen raksasa
   * yang ikut tertarik tiap panel admin dibuka) tidak berlaku di sini: berkas
   * lokal memang dibaca utuh sekali jalan, dan dev hanya memegang segelintir
   * judul.
   *
   * ⚠️ Tipe nilainya sengaja LONGGAR: berkas yang ditulis sebelum 2026-12-08
   * menyimpan satu `SubtitlePlayly` langsung di bawah videoId (bukan peta per
   * bahasa). `petaSubtitleLokal` yang menerjemahkan keduanya; mempersempit
   * tipe di sini akan membuat berkas lama ditolak TypeScript padahal datanya
   * masih sah dan masih dipakai.
   */
  subtitle?: Record<string, Record<string, SubtitlePlayly> | SubtitlePlayly>;
  /** Catatan QC per film (opsional: berkas lama tak punya). */
  qc?: PlaylyQcMap;
};
const EMPTY_PLAYLY: PlaylyFile = {
  key: null,
  embeds: [],
  hidden: [],
  webhook: [],
  genre: {},
  imdb: {},
  linkUnduhan: [],
};

/** Record kunci Playly tersimpan, atau null kalau admin belum memasangnya. */
export async function getPlaylyKeyRecord(): Promise<PlaylyKeyRecord | null> {
  const rec = useSupabase
    ? await sbDocGet<PlaylyKeyRecord>(PLAYLY_KEY_DOC)
    : readLocal<PlaylyFile>("playly.json", EMPTY_PLAYLY).key;
  // Record kosong (sisa penghapusan) dianggap "belum dipasang".
  return rec && rec.secret ? rec : null;
}

/**
 * Versi ber-cache untuk HALAMAN PUBLIK.
 *
 * Wajib ada: pembacaan tanpa cache walau SATU kali membuat seluruh halaman
 * dibangun ulang untuk tiap pengunjung, sehingga `revalidate` di halaman jadi
 * percuma (lihat catatan sbDocGet di atas). Kunci Playly nyaris tak pernah
 * berubah, jadi basi paling lama CATALOG_TTL_SECONDS tidak berbahaya: kalau
 * kunci dicabut, akibat terburuknya daftar video kosong beberapa puluh detik
 * lebih lama. Jalur admin tetap memakai getPlaylyKeyRecord (selalu segar).
 */
export async function getPlaylyKeyRecordCached(): Promise<PlaylyKeyRecord | null> {
  const rec = useSupabase
    ? await sbDocGet<PlaylyKeyRecord>(PLAYLY_KEY_DOC, {
        revalidate: CATALOG_TTL_SECONDS,
      })
    : readLocal<PlaylyFile>("playly.json", EMPTY_PLAYLY).key;
  return rec && rec.secret ? rec : null;
}

export async function setPlaylyKeyRecord(rec: PlaylyKeyRecord): Promise<void> {
  if (useSupabase) {
    await sbDocSet(PLAYLY_KEY_DOC, rec);
    return;
  }
  const file = readLocal<PlaylyFile>("playly.json", EMPTY_PLAYLY);
  file.key = rec;
  writeLocal("playly.json", file);
}

/** Cabut kunci (mis. kunci bocor) — kaitan video yang sudah ada TIDAK ikut hilang. */
export async function clearPlaylyKeyRecord(): Promise<void> {
  if (useSupabase) {
    await sbDocSet(PLAYLY_KEY_DOC, { secret: "", masked: "", updatedAt: "", updatedBy: "" });
    return;
  }
  const file = readLocal<PlaylyFile>("playly.json", EMPTY_PLAYLY);
  file.key = null;
  writeLocal("playly.json", file);
}

/** Semua video Playly yang sudah dikaitkan (terbaru di depan). */
export async function getPlaylyEmbeds(): Promise<PlaylyEmbed[]> {
  if (useSupabase) return (await sbDocGet<PlaylyEmbed[]>(PLAYLY_EMBEDS_DOC)) ?? [];
  return readLocal<PlaylyFile>("playly.json", EMPTY_PLAYLY).embeds;
}

/**
 * Versi ber-cache dari `getPlaylyEmbeds` untuk HALAMAN PUBLIK — boleh basi
 * maksimal CATALOG_TTL_SECONDS detik, sama seperti katalog drama, supaya
 * halaman tetap bisa disimpan-dan-dipakai-ulang (ISR). Jalur admin TETAP
 * memakai `getPlaylyEmbeds` supaya perubahan langsung terlihat.
 */
export async function getPlaylyEmbedsCached(): Promise<PlaylyEmbed[]> {
  if (useSupabase) {
    return (
      (await sbDocGet<PlaylyEmbed[]>(PLAYLY_EMBEDS_DOC, {
        revalidate: CATALOG_TTL_SECONDS,
      })) ?? []
    );
  }
  return readLocal<PlaylyFile>("playly.json", EMPTY_PLAYLY).embeds;
}

async function savePlaylyEmbeds(embeds: PlaylyEmbed[]): Promise<void> {
  if (useSupabase) {
    await sbDocSet(PLAYLY_EMBEDS_DOC, embeds);
    return;
  }
  const file = readLocal<PlaylyFile>("playly.json", EMPTY_PLAYLY);
  file.embeds = embeds;
  writeLocal("playly.json", file);
}

/**
 * Simpan/ubah kaitan satu video Playly -> satu drama.
 * Satu videoId = satu baris: mengaitkan ulang video yang sama ke drama lain
 * MEMINDAHKANNYA (bukan menggandakan), supaya di halaman publik tidak muncul dobel.
 */
export async function upsertPlaylyEmbed(embed: PlaylyEmbed): Promise<void> {
  const list = await getPlaylyEmbeds();
  const idx = list.findIndex((e) => e.videoId === embed.videoId);
  if (idx === -1) list.unshift(embed);
  else list[idx] = embed;
  await savePlaylyEmbeds(list);
}

/** Lepas kaitan satu video. True kalau memang ada yang dilepas. */
export async function removePlaylyEmbed(videoId: string): Promise<boolean> {
  const list = await getPlaylyEmbeds();
  const sisa = list.filter((e) => e.videoId !== videoId);
  if (sisa.length === list.length) return false;
  await savePlaylyEmbeds(sisa);
  return true;
}

// ---- Daftar video Playly yang disembunyikan dari halaman penonton ----
//
// Video Playly tampil OTOMATIS begitu di-upload; daftar ini adalah daftar
// PENGECUALIAN, bukan daftar izin. Bentuk ini dipilih supaya admin tidak perlu
// menyetujui apa pun untuk video baru muncul — kalau daftar izin yang dipakai,
// video baru akan diam-diam tidak tampil sampai ada yang ingat menyetujuinya,
// dan itu persis kegagalan senyap yang membuat fitur ini macet sebelumnya.

/** videoId yang disembunyikan admin. Kosong = semua video mitra tampil. */
/**
 * Satu baris ingatan "berkas video sudah ada di Playly atau belum".
 * `kedaluwarsa` = waktu epoch-ms saat baris ini berhenti dianggap segar.
 */
export type BarisBerkasSiap = { belumSiap: boolean; kedaluwarsa: number };
export type IngatanBerkasSiap = Record<string, BarisBerkasSiap>;

/**
 * Ingatan "berkas siap" yang BERTAHAN melewati restart (owner 2026-11-14).
 *
 * KENAPA ADA: ingatannya hidup di memori proses (lib/playly-berkas-siap.ts),
 * dan tiap deploy menghapusnya — jadi buka PERTAMA sesudah rilis membayar
 * lagi lantai ≥47 detik untuk memeriksa ratusan video satu per satu. Dokumen
 * ini salinan cadangannya; memorinya tetap jadi jalur cepat.
 *
 * Ini CACHE, bukan data: hilang = pelan, bukan salah. Karena itu mode berkas
 * (tanpa Supabase) sengaja memulangkan peta kosong alih-alih menulis berkas —
 * menambah berkas lokal untuk sesuatu yang boleh hilang itu beban tanpa guna.
 */
export async function getIngatanBerkasSiap(): Promise<IngatanBerkasSiap> {
  if (!useSupabase) return {};
  return (await sbDocGet<IngatanBerkasSiap>(PLAYLY_BERKAS_SIAP_DOC)) ?? {};
}

export async function setIngatanBerkasSiap(
  peta: IngatanBerkasSiap,
): Promise<void> {
  if (!useSupabase) return;
  await sbDocSet(PLAYLY_BERKAS_SIAP_DOC, peta);
}

export async function getPlaylyHiddenIds(): Promise<string[]> {
  if (useSupabase) return (await sbDocGet<string[]>(PLAYLY_HIDDEN_DOC)) ?? [];
  return readLocal<PlaylyFile>("playly.json", EMPTY_PLAYLY).hidden ?? [];
}

/** Versi ber-cache untuk HALAMAN PUBLIK — alasannya sama dengan getPlaylyEmbedsCached. */
export async function getPlaylyHiddenIdsCached(): Promise<string[]> {
  if (useSupabase) {
    return (
      (await sbDocGet<string[]>(PLAYLY_HIDDEN_DOC, {
        revalidate: CATALOG_TTL_SECONDS,
      })) ?? []
    );
  }
  return readLocal<PlaylyFile>("playly.json", EMPTY_PLAYLY).hidden ?? [];
}

/**
 * Sembunyikan (hidden=true) atau tampilkan lagi (hidden=false) satu video.
 * Mengembalikan daftar terbaru supaya pemanggil tak perlu membaca ulang.
 */
export async function setPlaylyVideoHidden(
  videoId: string,
  hidden: boolean,
): Promise<string[]> {
  const sekarang = await getPlaylyHiddenIds();
  const tanpa = sekarang.filter((id) => id !== videoId);
  // Set-like: menyembunyikan video yang sudah tersembunyi tidak menggandakan baris.
  const baru = hidden ? [...tanpa, videoId] : tanpa;

  if (useSupabase) {
    await sbDocSet(PLAYLY_HIDDEN_DOC, baru);
  } else {
    const file = readLocal<PlaylyFile>("playly.json", EMPTY_PLAYLY);
    file.hidden = baru;
    writeLocal("playly.json", file);
  }
  return baru;
}

// ===========  SALINAN DAFTAR VIDEO (playly:cadangan)  ======================
//
// KENAPA ADA (insiden 2026-09-26): Playly membalas **HTTP 402** (Payment
// Required — urusan pembayaran/kuota di akun kita, bukan kesalahan kode), dan
// seketika SELURUH video hilang dari /beranda, /film, /discover, serta setiap
// halaman tonton membalas 404. Tak ada satu pun kode yang bisa memperbaiki 402;
// yang bisa kita kendalikan adalah AKIBATNYA.
//
// Dokumen ini menyimpan daftar video terakhir yang berhasil diambil. Saat
// Playly menolak atau tersendat, halaman menyajikan salinan ini — jadi
// gangguan di pihak mereka berubah dari "video hilang total" menjadi "video
// tetap ada, cuma tidak bertambah". Pola `stale-if-error` dari
// skills/tahan-gagal/SKILL.md §2 lapis 2: "jangan hapus cache hanya karena
// sumbernya gagal; data basi yang jujur jauh lebih berguna daripada layar
// kosong".
//
// ⚠️ BATAS JUJUR — salinan ini TIDAK menggantikan gerbang izin. Ia dipakai
// HANYA untuk menggambar daftar. Izin memutar sebuah video tetap ditentukan
// daftar SEGAR (app/api/playly/video/route.ts), jadi video yang baru
// disembunyikan admin tidak bisa ditonton lewat salinan ini — paling jauh
// kartunya sempat terlihat.
const PLAYLY_CADANGAN_DOC = "playly:cadangan";

/** Isi salinan: daftar video + kapan disimpan (untuk menilai kesegarannya). */
export type PlaylyCadangan<T = unknown> = {
  videos: T[];
  /** ISO UTC. Dipakai log & panel admin untuk menyebut umur salinannya. */
  disimpanPada: string;
};

/**
 * Baca salinan terakhir. Memulangkan daftar KOSONG kalau belum pernah ada —
 * dan itu keadaan normal, bukan kerusakan.
 *
 * Sengaja versi BER-CACHE: pembacanya halaman penonton, dan satu pembacaan
 * tanpa cache membuat seluruh halaman pemanggilnya jadi dinamis
 * (lib/supabase.ts:204) — persis kemunduran yang dihindari 2026-09-18.
 */
export async function getPlaylyCadanganCached<T = unknown>(): Promise<
  PlaylyCadangan<T>
> {
  const kosong: PlaylyCadangan<T> = { videos: [], disimpanPada: "" };
  if (!useSupabase) {
    return (
      (readLocal<PlaylyFile>("playly.json", EMPTY_PLAYLY)
        .cadangan as PlaylyCadangan<T> | undefined) ?? kosong
    );
  }
  const rec = await sbDocGet<PlaylyCadangan<T>>(PLAYLY_CADANGAN_DOC, {
    revalidate: CATALOG_TTL_SECONDS,
  });
  return rec && Array.isArray(rec.videos) ? rec : kosong;
}

/**
 * Simpan salinan baru.
 *
 * ⚠️ Ini PERINTAH (mengubah), dan sengaja dipisah dari pembacanya (§3.7:
 * fungsi yang mengubah data jangan sekaligus jadi sumber jawaban). Pemanggil
 * memanggilnya SECARA EKSPLISIT sesudah tahu pengambilannya berhasil — jangan
 * pernah menyelipkannya ke dalam fungsi baca, supaya tidak ada halaman yang
 * diam-diam menulis ke database setiap kali digambar.
 *
 * Daftar KOSONG ditolak diam-diam: menyimpan kosong berarti menimpa salinan
 * bagus dengan hasil gangguan — kebalikan dari gunanya dokumen ini.
 */
export async function setPlaylyCadangan<T = unknown>(
  videos: T[],
): Promise<void> {
  if (!Array.isArray(videos) || videos.length === 0) return;

  const isi: PlaylyCadangan<T> = {
    videos,
    disimpanPada: new Date().toISOString(),
  };
  if (useSupabase) {
    await sbDocSet(PLAYLY_CADANGAN_DOC, isi);
    return;
  }
  const file = readLocal<PlaylyFile>("playly.json", EMPTY_PLAYLY);
  file.cadangan = isi as PlaylyCadangan;
  writeLocal("playly.json", file);
}

// ===========  KATEGORI VIDEO PLAYLY (playly:genre)  ========================
//
// KENAPA ADA (owner 2026-09-26): owner meminta video Playly tampil di beranda
// "sesuai dengan genre". Ternyata datanya TIDAK ADA — `PlaylyVideo`
// (lib/playly.ts:398) tidak punya field genre sama sekali, dan diukur di
// produksi hari itu NOL dari 46 video punya genre. Satu-satunya jalan jujur
// adalah admin yang memilihnya; dokumen inilah tempat pilihan itu disimpan.
//
// Bentuknya PETA videoId -> nama kategori, bukan daftar seperti playly:hidden:
// pertanyaannya di sini "video ini kategorinya apa?", bukan "video ini ada di
// daftar atau tidak".
//
// Nilainya WAJIB salah satu kategori katalog DramaKu (lib/types.ts `Category`).
// Pemeriksaannya ada di route admin, bukan di sini — lapisan penyimpanan tidak
// boleh ikut memutuskan aturan isi, dan `Category` adalah tipe UI yang tak
// pantas diseret ke modul data. Kategori asing yang lolos masuk tidak merusak
// apa pun: ia sekadar tak cocok dengan baris genre mana pun di beranda.
const PLAYLY_GENRE_DOC = "playly:genre";

/** Peta videoId -> kategori pilihan admin. Video tanpa entri = belum diisi. */
export type PlaylyGenreMap = Record<string, string>;

export async function getPlaylyGenres(): Promise<PlaylyGenreMap> {
  if (useSupabase) {
    return (await sbDocGet<PlaylyGenreMap>(PLAYLY_GENRE_DOC)) ?? {};
  }
  return readLocal<PlaylyFile>("playly.json", EMPTY_PLAYLY).genre ?? {};
}

/** Versi ber-cache untuk HALAMAN PUBLIK — alasannya sama dengan getPlaylyEmbedsCached. */
export async function getPlaylyGenresCached(): Promise<PlaylyGenreMap> {
  if (useSupabase) {
    return (
      (await sbDocGet<PlaylyGenreMap>(PLAYLY_GENRE_DOC, {
        revalidate: CATALOG_TTL_SECONDS,
      })) ?? {}
    );
  }
  return readLocal<PlaylyFile>("playly.json", EMPTY_PLAYLY).genre ?? {};
}

/**
 * Pasang kategori satu video, atau KOSONGKAN dengan mengirim null.
 * Mengembalikan peta terbaru supaya pemanggil tak perlu membaca ulang.
 *
 * Mengosongkan berarti MENGHAPUS kuncinya, bukan menyimpan string kosong:
 * dokumen ini dibaca sebagai "ada entri = sudah diisi", dan nilai kosong yang
 * tersimpan akan terbaca sebagai kategori bernama "" yang tak cocok dengan
 * apa pun — sulit dilacak justru karena tidak salah secara teknis.
 */
export async function setPlaylyVideoGenre(
  videoId: string,
  genre: string | null,
): Promise<PlaylyGenreMap> {
  const sekarang = await getPlaylyGenres();
  const baru = { ...sekarang };
  if (genre) baru[videoId] = genre;
  else delete baru[videoId];

  if (useSupabase) {
    await sbDocSet(PLAYLY_GENRE_DOC, baru);
  } else {
    const file = readLocal<PlaylyFile>("playly.json", EMPTY_PLAYLY);
    file.genre = baru;
    writeLocal("playly.json", file);
  }
  return baru;
}

// ===========  KUALITAS VIDEO PILIHAN ADMIN (playly:kualitas)  =============
//
// KENAPA ADA (owner 2026-10-31): poster film tampil tanpa keterangan HD/CAM.
// Penyedia video tidak pernah mengirim mutu berkas, jadi situs menurunkannya
// dari link unduhan (lib/kualitas-video.ts). Turunan itu bisa MELESET — berkas
// 1080p hasil rekaman bioskop tetap CAM — dan dokumen inilah jalan admin
// mengoreksinya.
//
// Bentuknya PETA videoId -> label, sama seperti playly:genre di atas:
// pertanyaannya "video ini kualitasnya apa?", bukan "video ini ada di daftar
// atau tidak". Nilai di sini SELALU menang atas turunan otomatis — kalau
// terbalik, koreksi admin akan tertimpa tebakan tiap halaman dimuat ulang.

const PLAYLY_KUALITAS_DOC = "playly:kualitas";

/** Peta videoId -> kualitas pilihan admin. Tanpa entri = belum dikoreksi. */
export type PlaylyKualitasMap = Record<string, string>;

export async function getPlaylyKualitas(): Promise<PlaylyKualitasMap> {
  if (useSupabase) {
    return (await sbDocGet<PlaylyKualitasMap>(PLAYLY_KUALITAS_DOC)) ?? {};
  }
  return readLocal<PlaylyFile>("playly.json", EMPTY_PLAYLY).kualitas ?? {};
}

/** Versi ber-cache untuk HALAMAN PUBLIK — alasannya sama dengan getPlaylyGenresCached. */
export async function getPlaylyKualitasCached(): Promise<PlaylyKualitasMap> {
  if (useSupabase) {
    return (
      (await sbDocGet<PlaylyKualitasMap>(PLAYLY_KUALITAS_DOC, {
        revalidate: CATALOG_TTL_SECONDS,
      })) ?? {}
    );
  }
  return readLocal<PlaylyFile>("playly.json", EMPTY_PLAYLY).kualitas ?? {};
}

/**
 * Pasang kualitas satu video, atau KEMBALIKAN KE OTOMATIS dengan mengirim null.
 *
 * Mengosongkan berarti MENGHAPUS kuncinya, bukan menyimpan string kosong —
 * alasan yang sama persis dengan setPlaylyVideoGenre di atas. Di sini akibatnya
 * lebih terasa: entri kosong akan terbaca sebagai "sudah dikoreksi jadi tanpa
 * label", sehingga turunan otomatis tidak pernah jalan lagi untuk video itu.
 */
export async function setPlaylyVideoKualitas(
  videoId: string,
  kualitas: string | null,
): Promise<PlaylyKualitasMap> {
  const sekarang = await getPlaylyKualitas();
  const baru = { ...sekarang };
  if (kualitas) baru[videoId] = kualitas;
  else delete baru[videoId];

  if (useSupabase) {
    await sbDocSet(PLAYLY_KUALITAS_DOC, baru);
  } else {
    const file = readLocal<PlaylyFile>("playly.json", EMPTY_PLAYLY);
    file.kualitas = baru;
    writeLocal("playly.json", file);
  }
  return baru;
}

// ===========  RATING VIDEO PILIHAN ADMIN (playly:rating)  =================
//
// KENAPA ADA (owner 2026-11-06): "kalau yang belum ada ratingnya bisa kita
// edit kan?". Rating selama ini hanya ikut terbawa saat video dicocokkan ke
// IMDb, jadi video yang belum dicocokkan — dan film yang memang tak punya
// nilai di IMDb — tidak punya cara diisi sama sekali.
//
// ⚠️ DOKUMEN TERPISAH, BUKAN menumpang di `playly:imdb`. Dua alasan, keduanya
// kerusakan senyap kalau dilanggar:
//   1. panel admin menghitung "sudah ada IMDb" dari ADA-TIDAKNYA entri di peta
//      itu (lib/saring-video-admin.ts). Menulis rating ke sana membuat video
//      yang belum pernah dicocokkan hilang dari saringan "Belum ada IMDb" —
//      poster & sinopsisnya masih kosong, tapi daftarnya mengaku sudah habis;
//   2. pencocokan massal MENIMPA seluruh entri `playly:imdb` milik sebuah
//      video. Rating ketikan admin akan lenyap tanpa peringatan.
// Dokumen sendiri membuat kedua hal itu mustahil, bukan sekadar jarang.
//
// Bentuknya sengaja sama persis dengan playly:kualitas di atas.

const PLAYLY_RATING_DOC = "playly:rating";

/** Peta videoId -> rating ketikan admin ("7.4"). Tanpa entri = ikut IMDb. */
export type PlaylyRatingMap = Record<string, string>;

export async function getPlaylyRating(): Promise<PlaylyRatingMap> {
  if (useSupabase) {
    return (await sbDocGet<PlaylyRatingMap>(PLAYLY_RATING_DOC)) ?? {};
  }
  return readLocal<PlaylyFile>("playly.json", EMPTY_PLAYLY).rating ?? {};
}

/** Versi ber-cache untuk HALAMAN PUBLIK — alasannya sama dengan getPlaylyKualitasCached. */
export async function getPlaylyRatingCached(): Promise<PlaylyRatingMap> {
  if (useSupabase) {
    return (
      (await sbDocGet<PlaylyRatingMap>(PLAYLY_RATING_DOC, {
        revalidate: CATALOG_TTL_SECONDS,
      })) ?? {}
    );
  }
  return readLocal<PlaylyFile>("playly.json", EMPTY_PLAYLY).rating ?? {};
}

/**
 * Pasang rating satu video, atau KEMBALIKAN KE IMDb dengan mengirim null.
 *
 * Mengosongkan berarti MENGHAPUS kuncinya, bukan menyimpan string kosong —
 * alasan yang sama persis dengan setPlaylyVideoKualitas di atas: entri kosong
 * akan terbaca sebagai "sudah dikoreksi jadi tanpa rating", sehingga angka
 * dari IMDb tidak pernah dipakai lagi untuk video itu.
 */
export async function setPlaylyVideoRating(
  videoId: string,
  rating: string | null,
): Promise<PlaylyRatingMap> {
  const sekarang = await getPlaylyRating();
  const baru = { ...sekarang };
  if (rating) baru[videoId] = rating;
  else delete baru[videoId];

  if (useSupabase) {
    await sbDocSet(PLAYLY_RATING_DOC, baru);
  } else {
    const file = readLocal<PlaylyFile>("playly.json", EMPTY_PLAYLY);
    file.rating = baru;
    writeLocal("playly.json", file);
  }
  return baru;
}

// ===========  TAHUN & DURASI KETIKAN ADMIN (playly:meta-manual)  ===========
//
// KENAPA ADA (owner 2026-11-09: "kalau yang tidak ada gimana cara isi
// manualnya"): tahun & durasi selama ini HANYA bisa datang dari IMDb atau
// Playly. Film yang tidak ada di IMDb — film lokal, rilisan sangat baru,
// judul yang tidak ketemu — kedua pojok posternya kosong permanen.
//
// SATU dokumen untuk DUA field, beda dari kualitas/rating/jenis yang
// masing-masing punya dokumen sendiri. Alasannya: keduanya selalu diisi dari
// panel yang SAMA dan disimpan bersamaan, jadi memisahkannya berarti dua
// penulisan database untuk satu klik "Simpan" — dan kalau yang kedua gagal,
// video punya tahun tanpa durasi tanpa ada yang tahu.

const PLAYLY_META_MANUAL_DOC = "playly:meta-manual";

/**
 * videoId -> { judul, tahun, durasiDetik } ketikan admin.
 *
 * Field yang TIDAK ADA berarti "ikut sumber otomatis" (IMDb / Playly), bukan
 * "sengaja dikosongkan" — sama dengan aturan rating & kualitas.
 *
 * `judul` menumpang dokumen yang sama, bukan dokumen baru (owner 2026-12-14):
 * ketiganya satu jenis barang — koreksi admin atas metadata video — dan jalur
 * isi massal sudah menulis dokumen ini sekali jalan. Dokumen keempat berarti
 * satu tulisan lagi per penyimpanan, tanpa menambah apa pun.
 */
export type PlaylyMetaManual = {
  judul?: string;
  tahun?: string;
  durasiDetik?: number;
};
export type PlaylyMetaManualMap = Record<string, PlaylyMetaManual>;

export async function getPlaylyMetaManual(): Promise<PlaylyMetaManualMap> {
  if (useSupabase) {
    return (await sbDocGet<PlaylyMetaManualMap>(PLAYLY_META_MANUAL_DOC)) ?? {};
  }
  return readLocal<PlaylyFile>("playly.json", EMPTY_PLAYLY).metaManual ?? {};
}

/** Versi ber-cache untuk HALAMAN PUBLIK — alasannya sama dengan getPlaylyRatingCached. */
export async function getPlaylyMetaManualCached(): Promise<PlaylyMetaManualMap> {
  if (useSupabase) {
    return (
      (await sbDocGet<PlaylyMetaManualMap>(PLAYLY_META_MANUAL_DOC, {
        revalidate: CATALOG_TTL_SECONDS,
      })) ?? {}
    );
  }
  return readLocal<PlaylyFile>("playly.json", EMPTY_PLAYLY).metaManual ?? {};
}

/**
 * Pasang judul, tahun &/atau durasi satu video. Kirim `null` untuk
 * MENGEMBALIKANNYA ke sumber otomatis.
 *
 * Entri yang SELURUH fieldnya habis DIHAPUS seluruhnya, bukan ditinggal sebagai
 * objek kosong — alasan yang sama dengan setPlaylyVideoRating: `{}` yang
 * tertinggal terbaca sebagai "sudah dikoreksi jadi tanpa apa-apa" oleh
 * pembaca berikutnya, dan membuat peta ini menumpuk sampah selamanya.
 */
export async function setPlaylyVideoMetaManual(
  videoId: string,
  meta: {
    judul?: string | null;
    tahun?: string | null;
    durasiDetik?: number | null;
  },
): Promise<PlaylyMetaManualMap> {
  const sekarang = await getPlaylyMetaManual();
  const baru = { ...sekarang };
  const entri: PlaylyMetaManual = { ...(baru[videoId] ?? {}) };

  // `undefined` = field ini tidak ikut diubah; `null` = hapus.
  if (meta.judul !== undefined) {
    if (meta.judul) entri.judul = meta.judul;
    else delete entri.judul;
  }
  if (meta.tahun !== undefined) {
    if (meta.tahun) entri.tahun = meta.tahun;
    else delete entri.tahun;
  }
  if (meta.durasiDetik !== undefined) {
    if (meta.durasiDetik) entri.durasiDetik = meta.durasiDetik;
    else delete entri.durasiDetik;
  }

  if (entri.judul || entri.tahun || entri.durasiDetik) baru[videoId] = entri;
  else delete baru[videoId];

  if (useSupabase) {
    await sbDocSet(PLAYLY_META_MANUAL_DOC, baru);
  } else {
    const file = readLocal<PlaylyFile>("playly.json", EMPTY_PLAYLY);
    file.metaManual = baru;
    writeLocal("playly.json", file);
  }
  return baru;
}

// ===========  JENIS TAYANGAN VIDEO PLAYLY (playly:jenis)  ==================
//
// KENAPA ADA (owner 2026-11-05): rekan meng-upload drama BERSERI lewat Playly
// dan judulnya mendarat di seksi "Film Terbaru". Playly tak pernah mengirim
// penanda jenis, jadi tanpa dokumen ini situs memang tidak punya cara apa pun
// untuk membedakan film dari episode serial — alasan lengkapnya (termasuk
// kenapa tebakan otomatis ditolak) ada di lib/jenis-video.ts.
//
// Bentuknya PETA videoId -> jenis, sama seperti playly:genre & playly:kualitas
// di atas: pertanyaannya "video ini jenisnya apa?", bukan "video ini ada di
// daftar atau tidak". Tanpa entri = film (JENIS_BAWAAN), dan itu disengaja —
// lihat alasannya di lib/jenis-video.ts.

const PLAYLY_JENIS_DOC = "playly:jenis";

/** Peta videoId -> "film" | "series". Tanpa entri = belum ditandai admin. */
export type PlaylyJenisMap = Record<string, string>;

export async function getPlaylyJenis(): Promise<PlaylyJenisMap> {
  if (useSupabase) {
    return (await sbDocGet<PlaylyJenisMap>(PLAYLY_JENIS_DOC)) ?? {};
  }
  return readLocal<PlaylyFile>("playly.json", EMPTY_PLAYLY).jenis ?? {};
}

/** Versi ber-cache untuk HALAMAN PUBLIK — alasannya sama dengan getPlaylyGenresCached. */
export async function getPlaylyJenisCached(): Promise<PlaylyJenisMap> {
  if (useSupabase) {
    return (
      (await sbDocGet<PlaylyJenisMap>(PLAYLY_JENIS_DOC, {
        revalidate: CATALOG_TTL_SECONDS,
      })) ?? {}
    );
  }
  return readLocal<PlaylyFile>("playly.json", EMPTY_PLAYLY).jenis ?? {};
}

/**
 * Tandai jenis satu video, atau KEMBALIKAN KE BAWAAN dengan mengirim null.
 *
 * Mengosongkan berarti MENGHAPUS kuncinya, bukan menyimpan string kosong —
 * alasan yang sama persis dengan setPlaylyVideoGenre di atas: entri kosong akan
 * terbaca sebagai jenis yang tak dikenal, dan peta ini dibaca oleh halaman
 * penonton untuk memutuskan sebuah judul masuk baris film atau baris serial.
 */
export async function setPlaylyVideoJenis(
  videoId: string,
  jenis: string | null,
): Promise<PlaylyJenisMap> {
  const sekarang = await getPlaylyJenis();
  const baru = { ...sekarang };
  if (jenis) baru[videoId] = jenis;
  else delete baru[videoId];

  if (useSupabase) {
    await sbDocSet(PLAYLY_JENIS_DOC, baru);
  } else {
    const file = readLocal<PlaylyFile>("playly.json", EMPTY_PLAYLY);
    file.jenis = baru;
    writeLocal("playly.json", file);
  }
  return baru;
}

// ===========  ISI MASSAL LIMA DOKUMEN SEKALIGUS  ===========================
//
// KENAPA ADA (owner 2026-11-11): "bisa kamu buatkan agar saya bisa mengisinya
// sekali jalan agar tidak perlu isi persatu film". Kelima dokumen isian di
// atas (genre · kualitas · rating · meta-manual · jenis) punya fungsi set
// satuannya masing-masing, dan untuk SATU video itu memang bentuk yang benar.
//
// ⚠️ UNTUK BANYAK VIDEO, MEMANGGILNYA BERULANG ADALAH BUG, BUKAN SEKADAR
// LAMBAT. Tiap set satuan membaca SELURUH dokumen lalu menulisnya kembali
// utuh. Dipanggil 40 kali untuk 40 video, tulisan ke-2 dibangun dari salinan
// yang dibaca SEBELUM tulisan ke-1 selesai — perubahan yang duluan hilang
// tanpa satu pun error (lost update). Fungsi ini membacanya SEKALI, menerapkan
// semua perubahan di memori, lalu menulis SEKALI per dokumen.
//
// Dokumen yang isinya TIDAK berubah sama sekali tidak ikut ditulis: menulis
// ulang dokumen tanpa perubahan cuma memperlebar jendela bentrok dengan
// penulis lain (webhook, admin lain) tanpa menghasilkan apa pun.
//
// BATAS JUJUR yang sama dengan dokumen bersama lainnya di berkas ini: ini
// tetap baca-ubah-tulis, jadi dua penulis dalam jeda milidetik yang sama masih
// bisa saling menimpa. Yang dihilangkan di sini adalah bentrok yang DIPASTIKAN
// terjadi (40 tulisan beruntun ke dokumen yang sama), bukan bentrok yang
// kebetulan. Hilang sepenuhnya begitu naik ke tabel ber-UNIQUE per video.

/** Kelima peta sesudah penyimpanan — dipulangkan supaya layar admin tidak
 *  perlu memanggil GET lagi dan tidak ada jendela waktu menampilkan data usang. */
export type IsianMassalTersimpan = {
  jenis: PlaylyJenisMap;
  kategori: PlaylyGenreMap;
  kualitas: PlaylyKualitasMap;
  rating: PlaylyRatingMap;
  meta: PlaylyMetaManualMap;
};

/** Nama dokumen tiap peta. Satu tabel supaya mustahil ada peta yang diterapkan
 *  di memori tapi lupa ditulis ke dokumennya. */
const DOKUMEN_ISIAN: Record<keyof PetaIsian, string> = {
  jenis: PLAYLY_JENIS_DOC,
  kategori: PLAYLY_GENRE_DOC,
  kualitas: PLAYLY_KUALITAS_DOC,
  rating: PLAYLY_RATING_DOC,
  meta: PLAYLY_META_MANUAL_DOC,
};

/** Field tiap peta di berkas lokal (jalur tanpa Supabase). Ejaannya berbeda
 *  dari nama dokumen — "kategori" disimpan sebagai "genre" sejak awal. */
const FIELD_LOKAL_ISIAN: Record<keyof PetaIsian, keyof PlaylyFile> = {
  jenis: "jenis",
  kategori: "genre",
  kualitas: "kualitas",
  rating: "rating",
  meta: "metaManual",
};

/**
 * Simpan banyak perubahan isian video dalam satu jalan.
 *
 * Memulangkan kelima peta terbaru + berapa VIDEO yang benar-benar berubah.
 * Angka itu dihitung dengan membandingkan sebelum/sesudah, bukan dari panjang
 * daftar kiriman: layar mengirim semua baris yang disentuh termasuk yang
 * dikembalikan ke nilai semula, dan melaporkan panjang daftar berarti mengaku
 * menyimpan sesuatu yang tidak berubah.
 */
export async function simpanIsianMassalPlayly(
  perubahan: readonly IsianBersih[],
): Promise<{ peta: IsianMassalTersimpan; jumlahVideo: number }> {
  const [jenis, kategori, kualitas, rating, meta] = await Promise.all([
    getPlaylyJenis(),
    getPlaylyGenres(),
    getPlaylyKualitas(),
    getPlaylyRating(),
    getPlaylyMetaManual(),
  ]);

  const lama: PetaIsian = { jenis, kategori, kualitas, rating, meta };
  const { baru, berubah } = terapkanIsianMassal(lama, perubahan);
  const jumlahVideo = hitungVideoBerubah(lama, baru, perubahan);

  // Nol perubahan -> nol tulisan. Bukan optimasi: menulis ulang kelima dokumen
  // untuk kiriman yang isinya sama persis berarti mengambil risiko menimpa
  // pekerjaan penulis lain demi perubahan yang tidak ada.
  if (berubah.length > 0) {
    if (useSupabase) {
      await Promise.all(
        berubah.map((k) => sbDocSet(DOKUMEN_ISIAN[k], baru[k])),
      );
    } else {
      // Berkas lokal ditulis SEKALI untuk kelima peta — membaca-menulisnya per
      // peta mengulang jebakan lost update yang persis sedang dihindari.
      const file = readLocal<PlaylyFile>("playly.json", EMPTY_PLAYLY);
      for (const k of berubah) {
        // Cast dibutuhkan karena tiap field punya tipe petanya sendiri;
        // pasangan nama -> tipe dijamin oleh FIELD_LOKAL_ISIAN di atas.
        (file as Record<string, unknown>)[FIELD_LOKAL_ISIAN[k]] = baru[k];
      }
      writeLocal("playly.json", file);
    }
  }

  return {
    peta: {
      jenis: baru.jenis,
      kategori: baru.kategori,
      kualitas: baru.kualitas,
      rating: baru.rating,
      meta: baru.meta,
    },
    jumlahVideo,
  };
}

// ===========  METADATA IMDb VIDEO PLAYLY (playly:imdb)  ====================
//
// KENAPA ADA (owner 2026-10-08): video Playly tidak punya poster, sinopsis,
// genre, maupun rating — Playly tak pernah mengirimnya (diukur: 186 video,
// seluruh field itu null). Jalur lama untuk membawanya adalah kaitan
// video->drama, tapi itu menuntut satu entri drama per video, dan dokumen
// `playly:embeds` memang kosong di produksi: nol kaitan pernah dibuat.
//
// Bentuknya PETA videoId -> metadata, sama seperti playly:genre di atas:
// pertanyaannya "video ini datanya apa?", bukan "video ini ada di daftar atau
// tidak". Pola, nama fungsi, dan pasangan cached/tak-cached sengaja disalin
// dari blok genre supaya dua pintu ke data Playly tidak berbeda bentuk.
//
// Aturan isi (termasuk pagar host poster) ada di lib/playly-imdb.ts, BUKAN di
// sini — lapisan penyimpanan tidak memutuskan apa yang sah, persis alasan yang
// sudah ditulis untuk playly:genre.
const PLAYLY_IMDB_DOC = "playly:imdb";

export async function getPlaylyImdb(): Promise<PlaylyImdbMap> {
  if (useSupabase) {
    return (await sbDocGet<PlaylyImdbMap>(PLAYLY_IMDB_DOC)) ?? {};
  }
  return readLocal<PlaylyFile>("playly.json", EMPTY_PLAYLY).imdb ?? {};
}

/** Versi ber-cache untuk HALAMAN PUBLIK — alasannya sama dengan getPlaylyGenresCached. */
export async function getPlaylyImdbCached(): Promise<PlaylyImdbMap> {
  if (useSupabase) {
    return (
      (await sbDocGet<PlaylyImdbMap>(PLAYLY_IMDB_DOC, {
        revalidate: CATALOG_TTL_SECONDS,
      })) ?? {}
    );
  }
  return readLocal<PlaylyFile>("playly.json", EMPTY_PLAYLY).imdb ?? {};
}

/**
 * Pasang metadata satu video, atau HAPUS dengan mengirim null.
 * Mengembalikan peta terbaru supaya pemanggil tak perlu membaca ulang.
 *
 * Menghapus berarti MENGHILANGKAN kuncinya, bukan menyimpan objek kosong —
 * alasan yang sama dengan setPlaylyVideoGenre: dokumen ini dibaca sebagai
 * "ada entri = sudah dicocokkan", dan entri kosong akan terbaca sebagai film
 * tanpa judul yang sulit dilacak justru karena tidak salah secara teknis.
 */
export async function setPlaylyVideoImdb(
  videoId: string,
  meta: PlaylyImdbMeta | null,
): Promise<PlaylyImdbMap> {
  const sekarang = await getPlaylyImdb();
  const baru = { ...sekarang };
  if (meta) baru[videoId] = meta;
  else delete baru[videoId];

  if (useSupabase) {
    await sbDocSet(PLAYLY_IMDB_DOC, baru);
  } else {
    const file = readLocal<PlaylyFile>("playly.json", EMPTY_PLAYLY);
    file.imdb = baru;
    writeLocal("playly.json", file);
  }
  return baru;
}

// ===========  SUBTITLE MILIK SENDIRI (playly:subtitle)  ==================
//
// KENAPA ADA (owner 2026-12-07): menu Subtitle di pemutar film dipatok "Mati"
// untuk SEMUA film, karena dulu Playly tak pernah mengirim berkas subtitle.
// Dokumen inilah tempat subtitle milik kita sendiri, supaya situs tidak lagi
// menunggu mitra.
//
// ⚠️ DUA DOKUMEN, SENGAJA — bukan satu peta seperti playly:kualitas & kawannya.
// Subtitle film 2 jam berukuran 60-120 KB, sedangkan nilai di dokumen lain cuma
// sepotong teks pendek. Kalau semua isi subtitle ditumpuk jadi satu dokumen,
// panel admin yang hanya ingin tahu "film ini sudah ada subtitle atau belum"
// akan menarik BELASAN MEGABYTE tiap kali dibuka — halamannya melambat terus
// seiring subtitle bertambah, dan penyebabnya tak akan terlihat dari layar.
//
//   playly:subtitle            -> INDEKS ringan: videoId -> keterangan (tanpa isi)
//   playly:subtitle:<videoId>  -> isi subtitle satu film
//
// Pola satu-dokumen-per-id ini sama dengan "rating:<id>" & "comments:<id>".

const PLAYLY_SUBTITLE_INDEKS_DOC = "playly:subtitle";

/**
 * Alamat dokumen isi subtitle satu video DALAM SATU BAHASA.
 *
 * ⚠️ Kode bahasa masuk ke nama dokumen sejak 2026-12-08. Sebelumnya satu video
 * cuma punya satu dokumen, jadi menyimpan bahasa kedua MENIMPA yang pertama —
 * tanpa error, tanpa peringatan. `docSubtitleLama` di bawah tetap ada supaya
 * subtitle yang terlanjur tersimpan dengan bentuk itu tidak hilang.
 */
function docSubtitle(videoId: string, lang: string): string {
  return `playly:subtitle:${videoId}:${lang}`;
}

/** Nama dokumen bentuk LAMA (sebelum 2026-12-08) — hanya dibaca, tidak pernah ditulis lagi. */
function docSubtitleLama(videoId: string): string {
  return `playly:subtitle:${videoId}`;
}

export type { PlaylySubtitleInfo, PlaylySubtitleIndeks };

/**
 * Indeks "film mana saja yang sudah punya subtitle, dalam bahasa apa saja".
 *
 * SELALU lewat `normalkanIndeksSubtitle`: dokumen yang tersimpan sebelum
 * 2026-12-08 memakai bentuk satu-bahasa, dan tanpa penerjemah itu subtitle yang
 * sudah diisi admin akan terbaca sebagai "belum ada".
 */
export async function getPlaylySubtitleIndeks(): Promise<PlaylySubtitleIndeks> {
  if (useSupabase) {
    return normalkanIndeksSubtitle(await sbDocGet<unknown>(PLAYLY_SUBTITLE_INDEKS_DOC));
  }
  const file = readLocal<PlaylyFile>("playly.json", EMPTY_PLAYLY);
  return ringkasSubtitleLokal(file.subtitle ?? {});
}

/** Versi ber-cache untuk HALAMAN PUBLIK — alasannya sama dengan getPlaylyKualitasCached. */
export async function getPlaylySubtitleIndeksCached(): Promise<PlaylySubtitleIndeks> {
  if (useSupabase) {
    return normalkanIndeksSubtitle(
      await sbDocGet<unknown>(PLAYLY_SUBTITLE_INDEKS_DOC, {
        revalidate: CATALOG_TTL_SECONDS,
      }),
    );
  }
  const file = readLocal<PlaylyFile>("playly.json", EMPTY_PLAYLY);
  return ringkasSubtitleLokal(file.subtitle);
}

/**
 * Peta subtitle lokal, apa pun bentuknya, jadi videoId -> lang -> subtitle.
 *
 * Berkas lokal pun bisa berisi bentuk LAMA (satu subtitle langsung di bawah
 * videoId) kalau sempat dipakai sebelum 2026-12-08. Dikenali dari field `vtt`.
 */
function petaSubtitleLokal(
  mentah: PlaylyFile["subtitle"],
): Record<string, Record<string, SubtitlePlayly>> {
  const out: Record<string, Record<string, SubtitlePlayly>> = {};
  for (const [id, nilai] of Object.entries(mentah ?? {})) {
    if (!nilai || typeof nilai !== "object") continue;
    const rec = nilai as Record<string, unknown>;
    if (typeof rec.vtt === "string") {
      const lama = rec as unknown as SubtitlePlayly;
      out[id] = { [lama.lang]: lama };
    } else {
      out[id] = nilai as Record<string, SubtitlePlayly>;
    }
  }
  return out;
}

/** Turunkan indeks dari peta lokal — di mode berkas tak ada gunanya menyimpan dua salinan. */
function ringkasSubtitleLokal(mentah: PlaylyFile["subtitle"]): PlaylySubtitleIndeks {
  const out: PlaylySubtitleIndeks = {};
  for (const [id, perBahasa] of Object.entries(petaSubtitleLokal(mentah))) {
    const info: Record<string, PlaylySubtitleInfo> = {};
    for (const [lang, s] of Object.entries(perBahasa)) info[lang] = ringkasSubtitle(s);
    if (Object.keys(info).length) out[id] = info;
  }
  return out;
}

/**
 * Isi subtitle satu film dalam SATU bahasa, atau null kalau belum diisi.
 *
 * Dokumen bentuk LAMA ikut dibaca sebagai cadangan — subtitle yang tersimpan
 * sebelum 2026-12-08 ada di sana, dan tanpa ini ia akan hilang dari pemutar
 * walau indeksnya masih mencatatnya (yang justru lebih membingungkan daripada
 * hilang sama sekali: menu menawarkan bahasa yang kosong saat diklik).
 */
export async function getPlaylySubtitle(
  videoId: string,
  lang: string,
  opts: { revalidate?: number } = {},
): Promise<SubtitlePlayly | null> {
  if (useSupabase) {
    const baru = await sbDocGet<SubtitlePlayly>(docSubtitle(videoId, lang), opts);
    if (baru) return baru;
    const lama = await sbDocGet<SubtitlePlayly>(docSubtitleLama(videoId), opts);
    return lama && lama.lang === lang ? lama : null;
  }
  return petaSubtitleLokal(readLocal<PlaylyFile>("playly.json", EMPTY_PLAYLY).subtitle)[videoId]?.[lang] ?? null;
}

/**
 * Simpan subtitle satu film untuk SATU bahasa, atau HAPUS dengan mengirim null.
 *
 * ⚠️ Bahasa lain milik film yang sama TIDAK ikut tersentuh. Itulah seluruh
 * alasan perubahan 2026-12-08: bentuk sebelumnya menyimpan satu subtitle per
 * film, sehingga menambah bahasa kedua menimpa yang pertama tanpa satu pun
 * peringatan — owner kehilangan subtitle Indonesia yang sudah diisi.
 *
 * Isi ditulis LEBIH DULU, indeks menyusul. Urutannya disengaja: kalau penulisan
 * kedua gagal, yang tertinggal adalah subtitle yang ada tapi belum tercatat di
 * daftar admin — merepotkan, tapi penonton tidak dirugikan. Urutan terbalik
 * menghasilkan daftar yang mengaku punya subtitle padahal isinya tak ada, dan
 * itu muncul ke penonton sebagai pilihan bahasa yang kosong saat diklik.
 */
export async function setPlaylyVideoSubtitle(
  videoId: string,
  lang: string,
  sub: SubtitlePlayly | null,
): Promise<PlaylySubtitleIndeks> {
  if (useSupabase) {
    if (sub) await sbDocSet(docSubtitle(videoId, lang), sub);
    else await sbDelete("app_data", `key=${eq(docSubtitle(videoId, lang))}`);

    const indeks = { ...(await getPlaylySubtitleIndeks()) };
    const perBahasa = { ...(indeks[videoId] ?? {}) };
    if (sub) perBahasa[lang] = ringkasSubtitle(sub);
    else delete perBahasa[lang];

    // Entri video yang kehabisan bahasa DIHAPUS, bukan ditinggal objek kosong:
    // `{}` yang tertinggal terbaca "sudah punya subtitle" oleh penghitung di
    // panel admin, dan angkanya ikut salah selamanya.
    if (Object.keys(perBahasa).length) indeks[videoId] = perBahasa;
    else delete indeks[videoId];

    await sbDocSet(PLAYLY_SUBTITLE_INDEKS_DOC, indeks);

    // Dokumen bentuk LAMA ikut dibersihkan saat bahasanya dihapus — kalau
    // dibiarkan, pembacaan cadangan di atas akan menghidupkannya kembali dan
    // subtitle yang "sudah dihapus" muncul lagi di pemutar.
    if (!sub) {
      const lama = await sbDocGet<SubtitlePlayly>(docSubtitleLama(videoId));
      if (lama && lama.lang === lang) {
        await sbDelete("app_data", `key=${eq(docSubtitleLama(videoId))}`);
      }
    }
    return indeks;
  }

  const file = readLocal<PlaylyFile>("playly.json", EMPTY_PLAYLY);
  const peta = petaSubtitleLokal(file.subtitle);
  const perBahasa = { ...(peta[videoId] ?? {}) };
  if (sub) perBahasa[lang] = sub;
  else delete perBahasa[lang];

  if (Object.keys(perBahasa).length) peta[videoId] = perBahasa;
  else delete peta[videoId];

  file.subtitle = peta;
  writeLocal("playly.json", file);
  return ringkasSubtitleLokal(peta);
}

// ===========  CATATAN QC FILM (playly:qc)  ================================
//
// KENAPA ADA (owner 2026-12-12): sampai hari ini tiap video yang masuk ke akun
// Playly langsung tampil ke penonton tanpa seorang pun memeriksanya. Dokumen
// ini menyimpan hasil pemeriksaan manusia per film — empat centang: judul,
// poster, film, subtitle. Aturannya (apa yang dihitung "lolos") ada di
// lib/qc-video.ts; di sini cuma pintu baca/tulisnya.
//
// ⚠️ DOKUMEN TERPISAH, BUKAN menumpang `playly:hidden`. Godaannya nyata —
// keduanya sama-sama "film yang tidak tampil" — tapi artinya berbeda dan
// mencampurnya merusak dua hal sekaligus:
//   1. `hidden` berarti "owner SENGAJA membuang film ini" (76 film per
//      2026-12-12). "Belum di-QC" berarti "belum sempat diperiksa". Dicampur,
//      sekali QC meloloskan sebuah film, film yang sengaja dibuang ikut
//      kembali tayang — tanpa peringatan apa pun;
//   2. panel admin menghitung "disembunyikan" dari dokumen itu, jadi angkanya
//      akan melonjak dari 76 ke 839 dan tak lagi berarti apa-apa.
//
// Film TANPA entri di sini = belum di-QC. Itu yang membuat keputusan owner
// ("semua 763 film mulai dari Belum di-QC") berlaku tanpa menulis satu baris
// pun ke database — keadaan awalnya memang sudah benar.
//
// BATAS JUJUR: baca-ubah-tulis pada SATU dokumen bersama, sama seperti
// `playly:hidden` dan dokumen Playly lain. Dua admin yang mencentang film
// BERBEDA dalam jeda milidetik yang sama bisa membuat satu centang tertimpa.
// Jarang, dan akibatnya ringan + kelihatan (centangnya tidak menyala, admin
// mengklik lagi) — bukan kerusakan senyap. Hilang sendiri kalau kelak naik ke
// tabel per-baris.

const PLAYLY_QC_DOC = "playly:qc";

/** Seluruh catatan QC. Jalur ADMIN/TULIS — selalu data terbaru, tanpa cache. */
export async function getPlaylyQc(): Promise<PlaylyQcMap> {
  if (useSupabase) {
    return (await sbDocGet<PlaylyQcMap>(PLAYLY_QC_DOC)) ?? {};
  }
  return readLocal<PlaylyFile>("playly.json", EMPTY_PLAYLY).qc ?? {};
}

/**
 * Versi ber-cache untuk GERBANG PENAYANGAN di halaman penonton — alasannya
 * sama dengan getPlaylyHiddenIdsCached: satu pembacaan tanpa cache membuat
 * seluruh halaman pemanggilnya jadi dinamis.
 *
 * Ongkosnya, dan ini disengaja: film yang baru diloloskan QC muncul ke penonton
 * paling lambat satu TTL sesudah centang terakhir — bukan seketika. Sama persis
 * dengan perilaku "sembunyikan/tampilkan" yang sudah berjalan hari ini, jadi
 * tidak ada kejutan baru bagi admin.
 */
export async function getPlaylyQcCached(): Promise<PlaylyQcMap> {
  if (useSupabase) {
    return (
      (await sbDocGet<PlaylyQcMap>(PLAYLY_QC_DOC, {
        revalidate: CATALOG_TTL_SECONDS,
      })) ?? {}
    );
  }
  return readLocal<PlaylyFile>("playly.json", EMPTY_PLAYLY).qc ?? {};
}

/**
 * Centang atau batalkan SATU item QC sebuah film.
 *
 * `oleh` WAJIB datang dari sesi admin yang diverifikasi server — bukan dari
 * isi permintaan. Ini audit-trail (rak admin-panel §2 butir 2): kalau sebuah
 * film ternyata salah padahal tercatat lolos, pertanyaan pertama selalu "siapa
 * yang meloloskannya?". Identitas yang bisa diisi pengirim tidak menjawab apa
 * pun.
 *
 * Membatalkan centang MENGHAPUS kuncinya, bukan menyimpan `false` — alasan
 * sama dengan setPlaylyVideoKualitas: dua bentuk "tidak ada" untuk satu arti
 * membuat penghitung di lib/qc-video.ts harus menebak, dan tebakan di jalur
 * yang menentukan film tayang atau tidak adalah tempat terakhir yang boleh
 * menebak.
 *
 * `lolosPada`/`lolosOleh` ditulis SEKALI, saat centang keempat menggenapi, dan
 * SENGAJA tidak dihapus saat sebuah centang dibatalkan: ia jejak sejarah ("film
 * ini pernah diloloskan tanggal sekian oleh siapa"), bukan penanda keadaan
 * sekarang. Keadaan sekarang selalu dihitung ulang dari `centang`.
 */
export async function setPlaylyQcCentang(
  videoId: string,
  item: ItemQc,
  dicentang: boolean,
  oleh: string,
  revisi?: string | null,
): Promise<QcVideo | null> {
  const sekarang = await getPlaylyQc();
  const lama = sekarang[videoId];
  if (revisi !== undefined && revisi !== (lama?.diubahPada ?? null)) return null;
  const centang: QcVideo["centang"] = { ...(lama?.centang ?? {}) };

  const sekarangIso = waktuPerubahanQc(lama);
  if (dicentang) centang[item] = { oleh, pada: sekarangIso };
  else delete centang[item];

  // Jejak aksi TERAKHIR — ditulis untuk centang MAUPUN pembatalan. Pembatalan
  // menghapus entrinya dari `centang`, jadi tanpa dua baris ini orang yang
  // menarik sebuah film dari situs tidak meninggalkan bekas apa pun, dan
  // pertanyaan "siapa yang mencabut film ini?" cuma bisa dijawab dengan
  // tebakan (owner 2026-12-12: "agar tidak terjadi saling menyalahkan").
  const entri: QcVideo = {
    ...lama,
    centang,
    diubahOleh: oleh,
    diubahPada: sekarangIso,
  };

  // Stempel "lolos" hanya dipasang saat genap DAN belum pernah dipasang —
  // mencentang ulang film yang sudah lolos tidak boleh menggeser tanggalnya.
  const genap = ITEM_QC.every((i) => Boolean(centang[i]));
  if (genap && !entri.lolosPada) {
    // Waktu yang SAMA dengan centangnya, bukan `new Date()` kedua: dua
    // pembacaan jam berbeda membuat stempel "lolos" bisa tercatat beberapa
    // milidetik SEBELUM centang yang menggenapkannya — urutan yang mustahil,
    // dan justru urutan itulah yang dibaca orang saat menelusuri sengketa.
    entri.lolosPada = sekarangIso;
    entri.lolosOleh = oleh;
  }

  return (await simpanEntriQc(videoId, lama, entri)) ? entri : null;
}

function waktuPerubahanQc(lama: QcVideo | undefined): string {
  const terakhir = Date.parse(lama?.diubahPada ?? "") || 0;
  return new Date(Math.max(Date.now(), terakhir + 1)).toISOString();
}

async function simpanEntriQc(videoId: string, lama: QcVideo | undefined, baru: QcVideo) {
  if (useSupabase) {
    return sbRpc<boolean>("playly_qc_simpan", {
      p_video_id: videoId,
      p_lama: lama ?? null,
      p_baru: baru,
    });
  }
  const file = readLocal<PlaylyFile>("playly.json", EMPTY_PLAYLY);
  const qc = { ...file.qc };
  if (JSON.stringify(qc[videoId]) !== JSON.stringify(lama)) return false;
  qc[videoId] = baru;
  writeLocal("playly.json", { ...file, qc });
  return true;
}

export async function simpanKoreksiQc(
  videoId: string,
  perubahan: KoreksiQc,
  ulangi: ItemQc[],
  oleh: string,
  revisi: string | null,
): Promise<QcVideo | null> {
  const lama = (await getPlaylyQc())[videoId];
  if ((lama?.diubahPada ?? null) !== revisi) return null;

  const centang = { ...lama?.centang };
  for (const item of ulangi) delete centang[item];
  const entri: QcVideo = {
    ...lama,
    centang,
    koreksi: { ...lama?.koreksi, ...perubahan },
    diubahOleh: oleh,
    diubahPada: waktuPerubahanQc(lama),
  };
  return (await simpanEntriQc(videoId, lama, entri)) ? entri : null;
}

// ---- Link unduhan per video Playly (playly:link-unduhan) ----
//
// Bentuknya DAFTAR BARIS (videoId × provider × kualitas = unik), disimpan
// sebagai SATU dokumen. Aturan & alasan kenapa belum tabel sungguhan ada di
// lib/playly-unduhan.ts; di sini cuma pintu baca/tulisnya.
//
// TIAP PEMBACAAN & PENULISAN MENYARING ULANG lewat `bacaDaftarLinkUnduhan`:
// alamatnya berakhir di atribut `href` penonton, dokumen `app_data` tidak
// dijaga database, dan daftar domain di env bisa berubah sesudah baris ditulis.
//
// BATAS JUJUR: baca-ubah-tulis pada SATU dokumen bersama, sama seperti dokumen
// "unduhan"/"ads"/"admins". Dua penulis (mis. webhook + admin) dalam jeda
// milidetik yang sama bisa membuat satu tulisan tertimpa. Hilang sendiri begitu
// naik ke tabel ber-UNIQUE (supabase_migrations/2026-10-05_playly_link_unduhan.sql).

function bacaMentahLinkUnduhan(raw: unknown): LinkUnduhan[] {
  return bacaDaftarLinkUnduhan(raw, bacaDomainUnduhan());
}

/** Seluruh baris link unduhan. Jalur ADMIN/TULIS — selalu data terbaru. */
export async function getPlaylyLinkUnduhan(): Promise<LinkUnduhan[]> {
  const raw = useSupabase
    ? await sbDocGet<unknown>(PLAYLY_LINK_UNDUHAN_DOC)
    : readLocal<PlaylyFile>("playly.json", EMPTY_PLAYLY).linkUnduhan;
  return bacaMentahLinkUnduhan(raw);
}

/** Versi ber-cache untuk HALAMAN PUBLIK — alasannya sama dengan getPlaylyHiddenIdsCached. */
export async function getPlaylyLinkUnduhanCached(): Promise<LinkUnduhan[]> {
  const raw = useSupabase
    ? await sbDocGet<unknown>(PLAYLY_LINK_UNDUHAN_DOC, {
        revalidate: CATALOG_TTL_SECONDS,
      })
    : readLocal<PlaylyFile>("playly.json", EMPTY_PLAYLY).linkUnduhan;
  return bacaMentahLinkUnduhan(raw);
}

async function simpanLinkUnduhan(daftar: LinkUnduhan[]): Promise<void> {
  // Disaring sekali lagi tepat sebelum ditulis: fungsi pemanggilnya publik, dan
  // yang dipertaruhkan alamat yang akan dipasang di `href` penonton.
  const bersih = bacaMentahLinkUnduhan(daftar);
  if (useSupabase) {
    await sbDocSet(PLAYLY_LINK_UNDUHAN_DOC, bersih);
    return;
  }
  const file = readLocal<PlaylyFile>("playly.json", EMPTY_PLAYLY);
  file.linkUnduhan = bersih;
  writeLocal("playly.json", file);
}

/**
 * Pastikan semua masukan lolos validasi; kalau ada yang tidak, MELEMPAR.
 * Pemanggil (webhook/impor/admin) wajib menyaring lebih dulu dan melaporkan
 * penolakannya sendiri — sampai sini lolos berarti ada bug di pemanggil, dan
 * membuangnya diam-diam akan menyembunyikan bug itu.
 */
function wajibSah(masuk: LinkUnduhanMasuk[]): LinkUnduhanMasuk[] {
  const domain = bacaDomainUnduhan();
  return masuk.map((m) => {
    const hasil = validasiLinkUnduhan(m, domain);
    if (!hasil.ok) throw new Error(`Link unduhan tidak sah: ${hasil.alasan}`);
    return hasil.link;
  });
}

/**
 * Upsert banyak baris SEKALIGUS (satu baca + satu tulis) — dipakai webhook &
 * skrip impor. Kombinasi yang sudah ada diperbarui, bukan digandakan.
 * Mengembalikan status per masukan (urutan sama dengan `masuk`).
 */
export async function upsertPlaylyLinkUnduhan(
  masuk: LinkUnduhanMasuk[],
): Promise<StatusTulis[]> {
  if (masuk.length === 0) return [];
  const sah = wajibSah(masuk);
  const lama = await getPlaylyLinkUnduhan();
  const { daftar, status } = terapkanLinkUnduhan(lama, sah, new Date().toISOString());
  // Semua "sama" = tak ada yang berubah -> tak perlu menulis (webhook kiriman
  // ulang tidak memicu tulisan sia-sia).
  if (status.some((s) => s !== "sama")) await simpanLinkUnduhan(daftar);
  return status;
}

/**
 * Ganti SELURUH link satu video (panel admin). Kombinasi yang tak dikirim
 * dihapus. Mengembalikan daftar TERBARU supaya layar admin tak membaca ulang.
 */
export async function gantiPlaylyLinkUnduhanVideo(
  videoId: string,
  masuk: LinkUnduhanMasuk[],
): Promise<LinkUnduhan[]> {
  const sah = wajibSah(masuk);
  if (sah.some((m) => m.videoId !== videoId)) {
    throw new Error("Semua link wajib milik video yang sedang diubah.");
  }
  const lama = await getPlaylyLinkUnduhan();
  const daftar = gantiLinkVideo(lama, videoId, sah, new Date().toISOString());
  await simpanLinkUnduhan(daftar);
  return daftar;
}

// =========  VIDEO YANG DIDORONG PLAYLY LEWAT WEBHOOK (playly:webhook)  =====
//
// Dokumen ini SENGAJA dipisah dari dua dokumen Playly di atas karena sumbernya
// beda, dan yang beda sumber tidak ditaruh di satu baris:
//   - playly:embeds  -> kaitan video->drama yang dibuat ADMIN dengan tangan.
//   - playly:webhook -> katalog yang DIDORONG Playly sendiri, tanpa campur
//                       tangan siapa pun.
// Kalau digabung, satu notifikasi Playly bisa menghapus kaitan yang susah payah
// dibuat admin (dan sebaliknya).
//
// ATURAN INTINYA: satu videoId = SATU baris. Itulah yang membuat kiriman ulang
// (retry) dari Playly aman — webhook yang sama masuk dua kali MEMPERBARUI baris
// yang ada, bukan menambah baris kembar. Playly memang sengaja mengirim ulang
// kalau balasan kita telat, jadi ini keadaan normal, bukan gangguan.
//
// UTANG TEKNIS (sama seperti dokumen "ads"/"admins" di atas, tapi di sini lebih
// mungkin kejadian): penyimpanannya "baca -> ubah -> tulis" satu dokumen utuh,
// jadi DUA notifikasi yang tiba dalam milidetik yang sama bisa saling menimpa
// dan salah satunya hilang. Taruhannya rendah (video hilang akan muncul lagi di
// notifikasi berikutnya), dan dipilih supaya fitur ini jalan tanpa menjalankan
// SQL migrasi dulu. Cara menaikkannya kalau volumenya sudah ramai: pindahkan ke
// tabel `playly_webhook_video` dengan `video_id` sebagai PRIMARY KEY, lalu
// upsert per-baris — database yang menjamin tidak ada yang saling menimpa.

export type PlaylyWebhookVideo = {
  /** Pengenal video di sisi Playly. UNIK — inilah kunci anti-duplikatnya. */
  videoId: string;
  title: string;
  /**
   * Sinopsis dari Playly. TEKS POLOS, bukan HTML — apa pun yang tersimpan di
   * sini akan tampil di halaman, jadi menyimpan HTML mentah berarti mengizinkan
   * pengirimnya menaruh <script> di situs kita. Field ini tidak punya padanan
   * di katalog Playly (tipe PlaylyVideo tak mengenal deskripsi).
   */
  description: string | null;
  /** Tahun rilis; null kalau Playly tidak mengirimnya. */
  year: number | null;
  /** Genre apa adanya dari Playly; null kalau tidak dikirim. */
  genre: string | null;
  /** Nama pengunggah di sisi Playly; null kalau tidak dikirim. */
  creator: string | null;
  /** Durasi dalam detik; null kalau tidak dikirim atau tak terbaca. */
  durationSeconds: number | null;
  /** Alamat player siap tempel — SUDAH lolos https + daftar domain Playly. */
  embedUrl: string;
  /** Sampul — SUDAH lolos https / data-URI gambar; null kalau tak ada. */
  thumbnailUrl: string | null;
  /**
   * Poster katalog 2:3 dari `video.poster` — sudah lolos penyaring yang sama.
   * Opsional: baris yang tersimpan sebelum Playly mengirim poster tidak
   * memilikinya, dan itu dibaca sama dengan null ("belum ada poster").
   */
  posterUrl?: string | null;
  /**
   * "published" = boleh tampil. Dua sisanya sama-sama TIDAK tampil, dan
   * dibedakan hanya untuk dibaca admin — mesin memperlakukannya identik:
   *   - "unpublished" = Playly menarik video (bisa kembali sewaktu-waktu).
   *   - "deleted"     = sumbernya hilang di Playly: dihapus kreatornya,
   *                     dijadikan privat/draf, sematannya dimatikan, atau
   *                     diturunkan admin mereka (event `video.deleted`).
   * Bedanya berarti bagi admin: "deleted" kecil kemungkinan kembali, jadi
   * layak dicarikan pengganti; "unpublished" sering cuma sementara.
   *
   * Baris penarikan sengaja DISIMPAN, bukan dihapus, karena dua alasan:
   * (1) kalau video yang sama diterbitkan lagi nanti, catatannya tidak hilang;
   * (2) notifikasi penarikan yang datang dua kali tetap berakhir di keadaan
   *     yang sama — tidak ada bedanya diproses sekali atau sepuluh kali.
   */
  status: "published" | "unpublished" | "deleted";
  /** Kapan notifikasi TERAKHIR untuk video ini diterima (ISO). */
  receivedAt: string;
};

/**
 * Aturan "baris webhook ini boleh tampil" — satu tempat, dipakai kedua pembaca.
 *
 * Sengaja DAFTAR-PUTIH (sebut yang boleh), bukan daftar-hitam (sebut yang
 * dilarang): tiap status penarikan baru dari Playly otomatis ikut tersembunyi
 * tanpa ada yang perlu ingat memperbarui baris ini. Kalau ditulis terbalik
 * (`!== "unpublished"`), status "deleted" akan lolos tampil diam-diam.
 */
const bolehTampil = (v: PlaylyWebhookVideo) => v.status === "published";

/**
 * SEMUA baris webhook, termasuk yang sudah ditarik Playly. Terbaru di depan.
 *
 * SENGAJA tanpa cache: pembacanya termasuk jalur TULIS (savePlaylyWebhookVideos
 * di bawah selalu didahului pembacaan ini), dan daftar basi di sana akan
 * MENIMPA baris yang masuk di sela cache — video hilang tanpa jejak error.
 * Halaman publik yang boleh sedikit basi memakai varian Cached di bawahnya.
 */
export async function getPlaylyWebhookVideos(): Promise<PlaylyWebhookVideo[]> {
  if (useSupabase) {
    return (await sbDocGet<PlaylyWebhookVideo[]>(PLAYLY_WEBHOOK_DOC)) ?? [];
  }
  return readLocal<PlaylyFile>("playly.json", EMPTY_PLAYLY).webhook ?? [];
}

/**
 * Hanya video yang BOLEH tampil. Dipakai jalur yang butuh keadaan MUTAKHIR —
 * gerbang izin pemutar (app/api/playly/video/route.ts) dan halaman admin.
 *
 * Namanya sengaja menyebut "Published" supaya pemanggil tahu daftarnya sudah
 * disaring — kalau fungsi ini dinamai `getPlaylyWebhookVideos` saja, cepat atau
 * lambat ada yang memakainya lalu video yang sudah ditarik Playly ikut tampil.
 */
export async function getPublishedPlaylyWebhookVideos(): Promise<PlaylyWebhookVideo[]> {
  const semua = await getPlaylyWebhookVideos();
  return semua.filter(bolehTampil);
}

/**
 * Versi ber-cache untuk HALAMAN PENONTON — alasannya sama dengan
 * getPlaylyHiddenIdsCached di atas, dan TTL-nya sengaja disamakan: keduanya
 * membaca dokumen `app_data` yang sama-sama jarang berubah.
 *
 * KENAPA HARUS ADA (bukan sekadar penghematan jaringan): tanpa `revalidate`,
 * sbSelect jatuh ke `cache: "no-store"` dan satu pembacaan itu membuat SELURUH
 * halaman pemanggilnya jadi dinamis — dibangun ulang untuk tiap pengunjung,
 * dan ikut mati begitu Supabase tidak menjawab. Itu yang terjadi pada /playly
 * antara 2026-09-15 dan 2026-09-18 (lihat lib/supabase.ts:204).
 *
 * SENGAJA fungsi terpisah, BUKAN opsi di getPlaylyWebhookVideos: opsi di sana
 * cepat atau lambat akan dipakai jalur tulis dan menimpa data (lihat catatan
 * di fungsi itu).
 */
export async function getPublishedPlaylyWebhookVideosCached(): Promise<
  PlaylyWebhookVideo[]
> {
  const semua = useSupabase
    ? ((await sbDocGet<PlaylyWebhookVideo[]>(PLAYLY_WEBHOOK_DOC, {
        revalidate: CATALOG_TTL_SECONDS,
      })) ?? [])
    : (readLocal<PlaylyFile>("playly.json", EMPTY_PLAYLY).webhook ?? []);
  return semua.filter(bolehTampil);
}

async function savePlaylyWebhookVideos(list: PlaylyWebhookVideo[]): Promise<void> {
  if (useSupabase) {
    await sbDocSet(PLAYLY_WEBHOOK_DOC, list);
    return;
  }
  const file = readLocal<PlaylyFile>("playly.json", EMPTY_PLAYLY);
  file.webhook = list;
  writeLocal("playly.json", file);
}

/**
 * Simpan/perbarui satu video dari webhook. Idempoten by videoId: dipanggil
 * berkali-kali dengan video yang sama menghasilkan SATU baris.
 *
 * Balasannya "dibuat" atau "diperbarui" supaya route bisa mencatat mana yang
 * benar-benar video baru — berguna saat menelusuri kenapa sebuah video muncul.
 */
export async function upsertPlaylyWebhookVideo(
  video: PlaylyWebhookVideo,
): Promise<"dibuat" | "diperbarui"> {
  const list = await getPlaylyWebhookVideos();
  const idx = list.findIndex((v) => v.videoId === video.videoId);
  if (idx === -1) {
    list.unshift(video);
    await savePlaylyWebhookVideos(list);
    return "dibuat";
  }
  list[idx] = video;
  await savePlaylyWebhookVideos(list);
  return "diperbarui";
}

/**
 * Terapkan `video.updated`: timpa data video yang SUDAH ada, tapi pertahankan
 * `status` dan `receivedAt` lamanya. False = videoId tak dikenal (tak dibuat).
 *
 * Status dipertahankan karena "diperbarui" BUKAN "diterbitkan": kreator yang
 * mengganti judul/poster video yang sudah ditarik tidak boleh membuatnya tampil
 * lagi. receivedAt dipertahankan karena daftar diurutkan dengannya — mengganti
 * poster tidak boleh melompatkan video lama ke urutan teratas.
 */
export async function perbaruiPlaylyWebhookVideo(
  video: Omit<PlaylyWebhookVideo, "status" | "receivedAt">,
): Promise<boolean> {
  const list = await getPlaylyWebhookVideos();
  const idx = list.findIndex((v) => v.videoId === video.videoId);
  if (idx === -1) return false;
  const { status, receivedAt } = list[idx];
  list[idx] = { ...video, status, receivedAt };
  await savePlaylyWebhookVideos(list);
  return true;
}

/**
 * Ubah status satu video (dipakai saat Playly menarik/menerbitkan ulang).
 * False = videoId itu memang tidak ada di catatan kita.
 *
 * Video tak dikenal TIDAK dibuatkan baris baru di sini: notifikasi unpublish
 * untuk video yang belum pernah kita terima berarti memang tak ada yang perlu
 * disembunyikan — membuat baris hantu justru menambah sampah data.
 */
export async function setPlaylyWebhookVideoStatus(
  videoId: string,
  status: PlaylyWebhookVideo["status"],
  receivedAt: string,
): Promise<boolean> {
  const list = await getPlaylyWebhookVideos();
  const idx = list.findIndex((v) => v.videoId === videoId);
  if (idx === -1) return false;
  list[idx] = { ...list[idx], status, receivedAt };
  await savePlaylyWebhookVideos(list);
  return true;
}

/** Mode penyimpanan aktif — berguna untuk debugging/health check. */
export const storageMode = useSupabase ? "supabase" : "file";
