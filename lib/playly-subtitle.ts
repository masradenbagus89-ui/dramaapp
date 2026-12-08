// -------------------------------------------------------------------------
// SUBTITLE MILIK SENDIRI untuk film Playly — bagian yang MURNI.
//
// KENAPA ADA (owner 2026-12-07): menu Subtitle di pemutar film dipatok "Mati"
// untuk SEMUA film (PlaylyPlayer.tsx:70) karena dulu Playly tidak pernah
// mengirim berkas subtitle. Akibatnya situs ini sepenuhnya menunggu mitra.
// Berkas ini bagian dari jalan keluarnya: subtitle disimpan & disajikan
// sendiri, Playly cuma jadi cadangan.
//
// SENGAJA TANPA jaringan & TANPA database. Dua aturan di sini yang paling
// rawan salah dan paling senyap kalau meleset — pemisahan koma/titik pada
// milidetik, dan pagar alamat anti-SSRF — jadi keduanya harus bisa diuji tanpa
// merakit server, tanpa kunci API, dan tanpa menyentuh Playly.
// Pemanggilan jaringan ada di app/api/admin/playly/subtitle/route.ts,
// penyimpanan di lib/store.ts.
// -------------------------------------------------------------------------

/**
 * Batas ukuran satu berkas subtitle.
 *
 * Subtitle film 2 jam yang wajar berkisar 60-120 KB. 512 KB memberi kelonggaran
 * besar untuk subtitle bergaya (tag warna/posisi) tapi tetap menutup dua hal:
 * berkas salah-tempel (video/zip yang dikira subtitle) dan dokumen database
 * yang membengkak sampai memperlambat tiap pembacaan.
 */
export const BATAS_SUBTITLE_BYTE = 512 * 1024;

/** Batas geser waktu. ±120 detik sudah jauh melampaui ketidakcocokan versi potongan film yang wajar. */
export const BATAS_GESER_DETIK = 120;

/** Hasil pemeriksaan: `ok` berisi nilai bersih, `error` berisi alasan BAHASA AWAM untuk ditampilkan apa adanya. */
export type Hasil<T> = { ok: true; nilai: T } | { ok: false; error: string };

// ===========  ALAMAT: pagar anti-SSRF  ===================================
//
// SSRF = memancing server kita menembak alamat yang tidak seharusnya. Alamat
// subtitle diketik ADMIN, dan server yang mengambilnya — tanpa pagar, alamat
// seperti http://169.254.169.254/ (alamat rahasia milik penyedia hosting) atau
// http://localhost:3000/api/... membuat server kita membocorkan isi dalamnya
// sendiri. Rak owasp menandai pola `fetch(alamat dari user)` sebagai risiko.
//
// ⚠️ BATAS YANG DISENGAJA: fungsi ini MURNI, jadi ia hanya bisa menilai alamat
// yang TERTULIS. Nama domain biasa yang diam-diam menunjuk ke IP internal (DNS
// rebinding) tidak terlihat dari sini. Lapis keduanya ada di route: redirect
// tidak diikuti otomatis, ada timeout, dan ada batas ukuran unduhan.

/** Nama host yang tidak pernah sah sebagai sumber subtitle. */
const HOST_TERLARANG = new Set([
  "localhost",
  "127.0.0.1",
  "0.0.0.0",
  "::1",
  "metadata.google.internal",
]);

/** Blok IP yang hanya hidup di dalam jaringan — bukan milik internet publik. */
const POLA_IP_INTERNAL = [
  /^10\./,
  /^127\./,
  /^169\.254\./, // termasuk 169.254.169.254, alamat metadata penyedia cloud
  /^192\.168\./,
  /^172\.(1[6-9]|2\d|3[01])\./,
  /^0\./,
];

/**
 * Periksa alamat yang ditempel admin sebelum server mengambilnya.
 *
 * Mengembalikan alamat yang sudah dinormalkan, atau alasan penolakan dalam
 * bahasa yang bisa langsung ditampilkan ke admin.
 */
export function periksaAlamatSubtitle(mentah: string): Hasil<string> {
  const s = mentah.trim();
  if (!s) return { ok: false, error: "Alamat subtitle masih kosong." };

  let url: URL;
  try {
    url = new URL(s);
  } catch {
    return {
      ok: false,
      error: "Alamat itu tidak terbaca sebagai tautan. Contoh yang benar: https://situs.com/film.srt",
    };
  }

  // http polos ditolak: situs kita https, dan isi yang diambil lewat jalur tak
  // terenkripsi bisa diganti orang lain di tengah jalan.
  if (url.protocol !== "https:") {
    return { ok: false, error: "Alamat harus diawali https:// (bukan http:// atau yang lain)." };
  }

  const host = url.hostname.toLowerCase();
  if (HOST_TERLARANG.has(host) || host.endsWith(".local") || host.endsWith(".internal")) {
    return { ok: false, error: "Alamat itu menunjuk ke dalam server sendiri, bukan ke internet." };
  }
  if (POLA_IP_INTERNAL.some((p) => p.test(host))) {
    return { ok: false, error: "Alamat itu menunjuk ke jaringan internal, bukan ke internet." };
  }

  return { ok: true, nilai: url.toString() };
}

// ===========  BENTUK BERKAS: SRT -> VTT  =================================

/** Satu baris waktu SRT/VTT, mis. "00:01:02,500 --> 00:01:05,000". */
const POLA_WAKTU = /(\d{1,2}:\d{2}:\d{2})[,.](\d{1,3})\s*-->\s*(\d{1,2}:\d{2}:\d{2})[,.](\d{1,3})/;

/**
 * Pola yang sama tapi KHUSUS VTT (milidetik bertanda titik), ditulis utuh.
 *
 * SENGAJA tidak diturunkan dari POLA_WAKTU dengan utak-atik teks: percobaan
 * pertama memakai `POLA_WAKTU.source.replace(/[,.]/g, "\\.")` dan itu ikut
 * mengganti koma di dalam `{1,2}` menjadi `{1\.2}` — polanya rusak, tidak
 * cocok apa pun, dan geser waktu diam-diam tidak melakukan apa-apa. Dua pola
 * yang ditulis apa adanya lebih panjang tapi tidak bisa berbohong.
 */
const POLA_WAKTU_VTT = /(\d{1,2}:\d{2}:\d{2})\.(\d{1,3})\s*-->\s*(\d{1,2}:\d{2}:\d{2})\.(\d{1,3})/;

/**
 * Ubah isi subtitle apa pun (SRT atau VTT) menjadi VTT yang siap dipasang.
 *
 * KENAPA PERLU: berkas subtitle di internet mayoritas berformat .srt, sedangkan
 * elemen <track> di browser HANYA mengerti .vtt. Bedanya tampak sepele —
 * milidetik SRT dipisah KOMA ("00:00:01,000"), VTT pakai TITIK — tapi satu koma
 * yang tertinggal membuat browser membuang seluruh baris itu diam-diam: tidak
 * ada error, subtitle cuma tidak muncul. Persis kerusakan senyap.
 */
export function keVtt(mentah: string): Hasil<string> {
  // BOM = tiga byte tak terlihat di awal berkas Windows. Kalau dibiarkan, kata
  // "WEBVTT" tidak lagi berada di posisi pertama dan browser menolak berkasnya.
  const tanpaBom = mentah.replace(/^﻿/, "");
  // Samakan akhir baris: berkas dari Windows memakai CRLF, dan CR yang
  // tertinggal ikut terbaca sebagai bagian teks subtitle.
  const teks = tanpaBom.replace(/\r\n?/g, "\n").trim();

  if (!teks) return { ok: false, error: "Isi subtitle masih kosong." };

  if (!POLA_WAKTU.test(teks)) {
    return {
      ok: false,
      error:
        "Isi itu tidak dikenali sebagai subtitle. Yang dibutuhkan berkas .srt atau .vtt, " +
        "yaitu teks yang berisi baris waktu seperti 00:00:01,000 --> 00:00:04,000.",
    };
  }

  // Pengganti berupa FUNGSI, bukan teks: teks subtitle bisa mengandung $ dan
  // pola seperti $& punya arti khusus di dalam string pengganti — itu diam-diam
  // menyisipkan potongan lain ke tengah berkas tanpa satu pun error.
  const waktuVtt = teks.replace(
    new RegExp(POLA_WAKTU.source, "g"),
    (_cocok, mulai: string, msMulai: string, selesai: string, msSelesai: string) =>
      `${mulai}.${msMulai.padEnd(3, "0")} --> ${selesai}.${msSelesai.padEnd(3, "0")}`,
  );

  const sudahVtt = waktuVtt.toUpperCase().startsWith("WEBVTT");
  return { ok: true, nilai: sudahVtt ? waktuVtt : `WEBVTT\n\n${waktuVtt}` };
}

// ===========  BUANG IKLAN  ===============================================

/**
 * Penanda baris IKLAN di berkas subtitle unduhan.
 *
 * KENAPA ADA: diukur 2026-12-07 pada 4 dari 4 berkas yang diunduh dari
 * OpenSubtitles — SEMUANYA menyelipkan satu cue promosi, mis.
 *   00:00:06,000 --> 00:00:12,074
 *   Watch Online Movies and Series for FREE
 *   www.osdb.link/lm
 * Kalau dibiarkan, iklan situs LAIN tampil di dalam pemutar Layarindo, di
 * detik-detik pertama film, kepada seluruh penonton.
 *
 * ⚠️ DAFTAR PENANDA SPESIFIK, BUKAN "baris apa pun yang memuat URL". Itu
 * disengaja: dialog film sungguhan bisa menyebut alamat web, dan membuang cue
 * hanya karena ada titik-com akan menghapus kalimat asli film — kerusakan yang
 * TIDAK terlihat karena yang hilang cuma satu baris di tengah tontonan.
 */
const PENANDA_IKLAN = [
  "osdb.link",
  "opensubtitles",
  "subscene.com",
  "getray.app", // ditemukan 2026-12-08 di subtitle Mandarin "Fast X" milik owner
  "watch online movies and series for free",
  "advertise your product or brand here",
  "support us and become vip member",
  "api.opensubtitles",
];

/**
 * Alamat web di dalam teks cue (mis. "getray.app", "situs.com").
 *
 * Dipakai BERSAMA batas waktu di bawah, tidak pernah sendirian — lihat
 * `DETIK_RAWAN_IKLAN`.
 */
const POLA_DOMAIN =
  /\b[a-z0-9][a-z0-9-]{1,30}\.(app|com|net|org|io|link|co|id|tv|me|xyz|info|site|online)\b/i;

/**
 * Sampai detik ke berapa sebuah cue ber-alamat-web dianggap iklan.
 *
 * KENAPA ADA (2026-12-08): daftar penanda di atas hanya mengenali iklan yang
 * SUDAH pernah dilihat, dan penyedia baru terus bermunculan — subtitle "Fast X"
 * milik owner membawa iklan `getray.app` yang lolos semuanya, lalu tampil ke
 * penonton di detik ke-6.
 *
 * ⚠️ KENAPA PAKAI BATAS WAKTU, bukan "buang semua cue ber-alamat-web": dialog
 * film sungguhan bisa menyebut situs, dan membuangnya menghapus kalimat asli
 * tanpa ada yang tahu. Iklan penyisip nyaris selalu ditaruh SEBELUM film mulai
 * bicara — cue pertama, detik 0-60 — sedangkan dialog yang kebetulan menyebut
 * alamat web hampir tidak pernah berada di sana. 60 detik menukar risiko
 * "iklan tayang ke semua penonton" dengan risiko "satu baris pembuka hilang",
 * dan yang kedua jauh lebih kecil ongkosnya.
 */
const DETIK_RAWAN_IKLAN = 60;

/** Detik mulai sebuah cue VTT; -1 kalau baris waktunya tidak terbaca. */
function detikMulaiCue(blok: string): number {
  const m = blok.match(/(\d{1,2}):(\d{2}):(\d{2})\.\d{1,3}\s*-->/);
  if (!m) return -1;
  return Number(m[1]) * 3600 + Number(m[2]) * 60 + Number(m[3]);
}

/**
 * Buang cue yang isinya iklan, bukan dialog.
 *
 * Bekerja per-CUE (blok yang dipisah baris kosong), bukan per-baris: membuang
 * satu baris saja meninggalkan nomor + waktu tanpa teks, dan cue kosong itu
 * tetap menyisakan kotak subtitle kedip-kedip di layar.
 *
 * Header WEBVTT di blok pertama TIDAK pernah ikut dibuang.
 */
export function buangIklan(vtt: string): { teks: string; dibuang: number } {
  const blok = vtt.split(/\n{2,}/);
  let dibuang = 0;

  const sisa = blok.filter((b, i) => {
    if (i === 0 && b.trimStart().toUpperCase().startsWith("WEBVTT")) return true;

    const kecil = b.toLowerCase();
    // Penanda yang sudah dikenali berlaku di SELURUH berkas — beberapa penyedia
    // menaruh promosinya di tengah film, bukan di awal.
    let iklan = PENANDA_IKLAN.some((p) => kecil.includes(p));

    // Jaring kedua: alamat web di menit pertama. Menangkap penyedia yang belum
    // pernah kita lihat tanpa menyentuh dialog di sepanjang film.
    if (!iklan && POLA_DOMAIN.test(b)) {
      const detik = detikMulaiCue(b);
      if (detik >= 0 && detik <= DETIK_RAWAN_IKLAN) iklan = true;
    }

    if (iklan) dibuang++;
    return !iklan;
  });

  return { teks: sisa.join("\n\n"), dibuang };
}

// ===========  GESER WAKTU  ===============================================

/** Ubah "HH:MM:SS.mmm" jadi jumlah milidetik. */
function keMilidetik(jam: string, ms: string): number {
  const [h, m, d] = jam.split(":").map(Number);
  return ((h * 60 + m) * 60 + d) * 1000 + Number(ms.padEnd(3, "0"));
}

/** Kebalikannya; nilai minus dijepit ke 0 supaya tidak pernah lahir waktu negatif. */
function keJam(total: number): string {
  const aman = Math.max(0, Math.round(total));
  const ms = aman % 1000;
  const detikTotal = Math.floor(aman / 1000);
  const d = detikTotal % 60;
  const m = Math.floor(detikTotal / 60) % 60;
  const h = Math.floor(detikTotal / 3600);
  const dua = (n: number) => String(n).padStart(2, "0");
  return `${dua(h)}:${dua(m)}:${dua(d)}.${String(ms).padStart(3, "0")}`;
}

/**
 * Majukan/mundurkan SELURUH subtitle sekian detik.
 *
 * KENAPA PERLU: berkas subtitle yang benar untuk sebuah film bisa tetap meleset
 * kalau versi potongan filmnya berbeda (ada/tidaknya logo pembuka). Tanpa ini,
 * satu-satunya jalan membetulkan adalah menyunting berkasnya di luar — dan itu
 * di luar jangkauan admin.
 *
 * Nilai positif = subtitle muncul LEBIH LAMBAT.
 */
export function geserWaktu(vtt: string, detik: number): string {
  if (!detik) return vtt;
  const geserMs = detik * 1000;
  return vtt.replace(
    new RegExp(POLA_WAKTU_VTT.source, "g"),
    (_cocok, mulai: string, msMulai: string, selesai: string, msSelesai: string) =>
      `${keJam(keMilidetik(mulai, msMulai) + geserMs)} --> ${keJam(keMilidetik(selesai, msSelesai) + geserMs)}`,
  );
}

// ===========  PEMERIKSAAN GABUNGAN  ======================================

/** Kode bahasa yang boleh dipakai: 2-5 huruf, mis. "id", "en", "zh". */
const POLA_BAHASA = /^[a-z]{2,5}$/;

/** Benar kalau `kode` sah dipakai sebagai kode bahasa subtitle. */
export function bahasaSah(kode: unknown): boolean {
  return POLA_BAHASA.test(String(kode ?? "").trim().toLowerCase());
}

/** Satu subtitle milik satu film, dalam bentuk yang disimpan & dibaca pemutar. */
export type SubtitlePlayly = {
  /** Kode bahasa, mis. "id". */
  lang: string;
  /** Isi berkas, SELALU sudah dalam bentuk VTT. */
  vtt: string;
  /** Geser waktu dalam detik; 0 = tidak digeser. */
  geserDetik: number;
  /** Dari mana isinya datang — untuk ditampilkan di panel admin. */
  sumber: "tempel" | "alamat" | "cari";
  /** Berapa cue iklan yang dibuang saat disimpan. 0 = berkasnya memang bersih. */
  iklanDibuang?: number;
  /** Alamat asal kalau `sumber` = "alamat"; kosong kalau diketik langsung. */
  alamat: string;
  diperbaruiPada: string;
};

/**
 * Periksa & rapikan satu kiriman subtitle dari admin, sebelum disimpan.
 *
 * Semua pagar dikumpulkan di SATU tempat supaya kedua pintu masuk (tempel teks
 * dan ambil-dari-alamat) tidak bisa punya kekuatan yang berbeda — pintu yang
 * lebih longgar akan jadi satu-satunya pintu yang dipakai penyerang.
 */
export function siapkanSubtitle(masuk: {
  lang: unknown;
  isi: unknown;
  geserDetik?: unknown;
  sumber: "tempel" | "alamat" | "cari";
  alamat?: string;
  sekarang: string;
}): Hasil<SubtitlePlayly> {
  const lang = String(masuk.lang ?? "").trim().toLowerCase();
  if (!POLA_BAHASA.test(lang)) {
    return { ok: false, error: "Kode bahasa tidak sah. Contoh yang benar: id, en, zh." };
  }

  const isi = String(masuk.isi ?? "");
  // Diukur dalam BYTE, bukan jumlah huruf: satu huruf beraksen/aksara Mandarin
  // memakan 2-4 byte, jadi menghitung huruf akan meloloskan berkas yang jauh
  // lebih besar dari yang dikira.
  const byte = Buffer.byteLength(isi, "utf-8");
  if (byte > BATAS_SUBTITLE_BYTE) {
    const mb = (byte / 1024 / 1024).toFixed(1);
    return {
      ok: false,
      error: `Berkas subtitle terlalu besar (${mb} MB). Batasnya 0,5 MB — berkas subtitle yang wajar jauh di bawah itu, jadi yang sebesar ini biasanya salah berkas.`,
    };
  }

  const vtt = keVtt(isi);
  if (!vtt.ok) return vtt;

  const geserMentah = Number(masuk.geserDetik ?? 0);
  if (!Number.isFinite(geserMentah) || Math.abs(geserMentah) > BATAS_GESER_DETIK) {
    return {
      ok: false,
      error: `Geser waktu harus angka antara -${BATAS_GESER_DETIK} dan ${BATAS_GESER_DETIK} detik.`,
    };
  }

  // Dibersihkan di SINI, bukan di jalur pencarian otomatis saja: berkas yang
  // ditempel tangan pun biasanya berasal dari situs yang sama dan membawa iklan
  // yang sama. Satu pagar untuk semua pintu masuk — pintu yang lebih longgar
  // akan jadi satu-satunya pintu yang dipakai.
  const bersih = buangIklan(vtt.nilai);

  return {
    ok: true,
    nilai: {
      lang,
      vtt: bersih.teks,
      geserDetik: Math.round(geserMentah * 10) / 10,
      sumber: masuk.sumber,
      alamat: masuk.alamat ?? "",
      iklanDibuang: bersih.dibuang,
      diperbaruiPada: masuk.sekarang,
    },
  };
}

// ===========  INDEKS: BANYAK BAHASA PER FILM  ============================
//
// ⚠️ DIPERBAIKI 2026-12-08 setelah owner melapor: *"tadi saya juga sudah buat
// subtitle bahasa indonesia lalu saya tambah mandarin kenapa yang keluar cuma 1
// bahasa"*. Bentuk pertama menyimpan SATU subtitle per film, jadi menyimpan
// bahasa kedua MENIMPA yang pertama — tanpa error, tanpa peringatan, dan
// subtitle yang sudah diisi admin HILANG. Persis kerusakan senyap.
//
// Bentuk sekarang: videoId -> { kode bahasa -> keterangan }.

/** Keterangan ringkas satu subtitle — cukup untuk panel admin, tanpa isinya. */
export type PlaylySubtitleInfo = {
  lang: string;
  /** Besar isi dalam byte; dipakai admin mengenali berkas yang salah tempel. */
  bytes: number;
  geserDetik: number;
  sumber: SubtitlePlayly["sumber"];
  alamat: string;
  diperbaruiPada: string;
};

/** videoId -> kode bahasa -> keterangan. Tanpa entri = film itu belum punya subtitle. */
export type PlaylySubtitleIndeks = Record<string, Record<string, PlaylySubtitleInfo>>;

/** Keterangan ringkas dari satu subtitle utuh. */
export function ringkasSubtitle(sub: SubtitlePlayly): PlaylySubtitleInfo {
  return {
    lang: sub.lang,
    bytes: Buffer.byteLength(sub.vtt, "utf-8"),
    geserDetik: sub.geserDetik,
    sumber: sub.sumber,
    alamat: sub.alamat,
    diperbaruiPada: sub.diperbaruiPada,
  };
}

/**
 * Baca indeks apa pun bentuknya jadi bentuk BANYAK-BAHASA.
 *
 * KENAPA PERLU: subtitle yang sudah disimpan admin sebelum 2026-12-08 memakai
 * bentuk LAMA (satu keterangan langsung di bawah videoId). Tanpa penerjemah
 * ini, data itu akan terbaca sebagai sampah dan panel menyatakan "belum ada
 * subtitle" untuk film yang sebenarnya sudah diisi — kehilangan yang terlihat
 * seperti fitur rusak. Migrasi dilakukan SAAT DIBACA, jadi tidak ada langkah
 * manual yang harus dijalankan siapa pun.
 */
export function normalkanIndeksSubtitle(mentah: unknown): PlaylySubtitleIndeks {
  if (!mentah || typeof mentah !== "object") return {};

  const out: PlaylySubtitleIndeks = {};
  for (const [videoId, nilai] of Object.entries(mentah as Record<string, unknown>)) {
    if (!nilai || typeof nilai !== "object") continue;
    const rec = nilai as Record<string, unknown>;

    // BENTUK LAMA: keterangannya sendiri, dikenali dari field `lang` berupa teks.
    if (typeof rec.lang === "string") {
      const info = rec as unknown as PlaylySubtitleInfo;
      if (bahasaSah(info.lang)) out[videoId] = { [info.lang]: info };
      continue;
    }

    // BENTUK BARU: peta kode bahasa -> keterangan.
    const perBahasa: Record<string, PlaylySubtitleInfo> = {};
    for (const [lang, info] of Object.entries(rec)) {
      if (!info || typeof info !== "object") continue;
      if (!bahasaSah(lang)) continue;
      perBahasa[lang] = { ...(info as PlaylySubtitleInfo), lang };
    }
    if (Object.keys(perBahasa).length) out[videoId] = perBahasa;
  }
  return out;
}

/** Daftar kode bahasa yang dimiliki satu film, urut abjad supaya menunya stabil. */
export function bahasaFilm(indeks: PlaylySubtitleIndeks, videoId: string): string[] {
  return Object.keys(indeks[videoId] ?? {}).sort();
}
