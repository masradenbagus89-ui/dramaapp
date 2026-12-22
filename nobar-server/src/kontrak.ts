// KONTRAK NONTON BARENG — bentuk event + aturan validasi + hitungan sinkron.
//
// Satu berkas dipakai DUA pihak: server Socket.IO (nobar-server) dan browser
// (halaman /watch-room di Next). Kenapa satu: kalau batas panjang chat atau
// rumus posisi ditulis dua kali, cepat atau lambat keduanya menyimpang dan
// penonton melihat video "loncat-loncat" tanpa ada yang error.
//
// ⚠️ Berkas ini SENGAJA tanpa import apa pun (bukan node:crypto, bukan
// socket.io): ia ikut terbundel ke browser, dan Next mengimpornya dari luar
// folder nobar-server.

// ---------------------------------------------------------------- batas ----

/** Panjang maksimal satu pesan chat (karakter, sesudah dirapikan). */
export const MAKS_PANJANG_PESAN = 300;
/** Panjang maksimal nama tampilan peserta. */
export const MAKS_PANJANG_NAMA = 24;
/** Batas peserta per Room — menjaga satu Room tak bisa menghabiskan server. */
export const MAKS_PESERTA = 20;
/** Jumlah pesan lama yang dikirim ke peserta yang baru masuk. */
export const RIWAYAT_PESAN = 50;
/** Posisi video terbesar yang masuk akal (detik) — 12 jam, jauh di atas film terpanjang. */
export const MAKS_POSISI_DETIK = 12 * 60 * 60;

/** Host mengirim posisi aktualnya tiap sekian ms → sumber koreksi selisih penonton. */
export const INTERVAL_LAPORAN_HOST_MS = 4000;
/** Selisih (detik) yang masih ditoleransi sebelum penonton dipaksa loncat ke posisi Host. */
export const TOLERANSI_SELISIH_DETIK = 1.5;

// ----------------------------------------------------------------- tipe ----

export type Peran = "host" | "penonton";

/** Status pemutaran milik Room. `pada` = jam SERVER (ms) saat `posisi` dicatat. */
export type StatusPemutaran = {
  main: boolean;
  posisi: number;
  pada: number;
  /** Naik tiap perubahan dari Host → klien bisa membuang status yang datang terlambat. */
  seq: number;
};

/** Data peserta yang BOLEH dilihat peserta lain — tanpa email, tanpa kunci. */
export type PesertaPublik = {
  id: string;
  nama: string;
  peran: Peran;
  online: boolean;
};

export type PesanPublik = {
  id: string;
  pesertaId: string;
  nama: string;
  isi: string;
  /** ISO 8601 dari server. */
  dikirim: string;
};

export type RuangPublik = {
  judul: string;
  videoId: string;
  poster: string | null;
};

/**
 * Satu kartu di halaman Room Publik (jalur internal `/internal/publik`).
 *
 * ⚠️ Sengaja TANPA email & id peserta: daftar ini bisa dibaca siapa saja.
 * `token` hanya ada untuk Room yang Host-nya memilih publik — Room privat
 * tidak pernah sampai ke bentuk ini.
 */
export type KartuRoomPublik = {
  token: string;
  judul: string;
  videoId: string;
  namaHost: string | null;
  /** Peserta yang sedang membuka Room (≥1 tab hidup). */
  online: number;
  /** Seluruh peserta terdaftar — yang dibatasi MAKS_PESERTA. */
  peserta: number;
  kapasitas: number;
  /** ms epoch */
  dibuat: number;
};

/**
 * Rentang jadwal Room Terjadwal. Paling cepat 5 menit lagi (lebih dekat dari
 * itu = "mulai sekarang" saja); paling jauh 7 hari — sama dengan umur cookie
 * peserta & riwayat Room, jadi Host yang membuat jadwal tetap dikenali saat
 * jamnya tiba.
 */
export const JADWAL_MIN_MS = 5 * 60_000;
export const JADWAL_MAKS_MS = 7 * 24 * 60 * 60_000;

/**
 * Periksa jam mulai kiriman Host.
 * @returns null = tanpa jadwal (mulai sekarang) · angka = jadwal sah ·
 *          "salah" = dikirim tapi di luar rentang / bukan angka (tolak 400).
 */
export function validasiJadwal(x: unknown, sekarang: number): number | null | "salah" {
  if (x === undefined || x === null) return null;
  if (typeof x !== "number" || !Number.isInteger(x)) return "salah";
  const selisih = x - sekarang;
  return selisih >= JADWAL_MIN_MS && selisih <= JADWAL_MAKS_MS ? x : "salah";
}

/** Kartu tab "Terjadwal". Sama seperti kartu Live: TANPA email & id peserta. */
export type KartuTerjadwal = {
  token: string;
  judul: string;
  videoId: string;
  namaHost: string | null;
  /** ms epoch */
  jadwalMulai: number;
};

export type DaftarRoomPublik = {
  ruang: KartuRoomPublik[];
  terjadwal: KartuTerjadwal[];
  /** Hitungan atas Room PUBLIK saja — sama dengan yang dilihat di daftar. */
  totalRuang: number;
  totalMenonton: number;
};

export type Snapshot = {
  ruang: RuangPublik;
  saya: { id: string; nama: string; peran: Peran };
  status: StatusPemutaran;
  peserta: PesertaPublik[];
  pesan: PesanPublik[];
  waktuServer: number;
};

export type AksiKontrol = "putar" | "jeda" | "geser";

/** Event klien → server. Nama event ditulis di SATU tempat ini. */
export const EVENT = {
  kontrol: "kontrol",
  laporan: "laporan",
  chat: "chat",
  waktu: "waktu",
  serahkanHost: "serahkan_host",
  akhiri: "akhiri",
  // server → klien
  snapshot: "snapshot",
  status: "status",
  peserta: "peserta",
  pesan: "pesan",
  ditolak: "ditolak",
  berakhir: "berakhir",
} as const;

// ------------------------------------------------------------- validasi ----
// Semua payload dari klien diperlakukan sebagai DATA TAK TEPERCAYA: bentuknya
// diperiksa satu per satu, field asing dibuang. Fungsi mengembalikan `null`
// kalau tidak sah — pemanggil tinggal menolak.

function objek(x: unknown): Record<string, unknown> | null {
  return typeof x === "object" && x !== null && !Array.isArray(x)
    ? (x as Record<string, unknown>)
    : null;
}

function posisiSah(x: unknown): number | null {
  return typeof x === "number" && Number.isFinite(x) && x >= 0 && x <= MAKS_POSISI_DETIK
    ? x
    : null;
}

export function validasiKontrol(x: unknown): { aksi: AksiKontrol; posisi: number } | null {
  const o = objek(x);
  if (!o) return null;
  const aksi = o.aksi;
  if (aksi !== "putar" && aksi !== "jeda" && aksi !== "geser") return null;
  const posisi = posisiSah(o.posisi);
  return posisi === null ? null : { aksi, posisi };
}

export function validasiLaporan(x: unknown): { posisi: number; main: boolean } | null {
  const o = objek(x);
  if (!o || typeof o.main !== "boolean") return null;
  const posisi = posisiSah(o.posisi);
  return posisi === null ? null : { posisi, main: o.main };
}

export function validasiIdPeserta(x: unknown): string | null {
  const o = objek(x);
  const id = o?.pesertaId;
  return typeof id === "string" && /^[0-9a-f-]{36}$/i.test(id) ? id : null;
}

/**
 * Rapikan teks bebas dari pengguna: buang karakter kendali (termasuk baris
 * baru, penanda arah teks RTL yang bisa membalik tampilan), satukan spasi.
 *
 * Ini BUKAN pertahanan XSS — pertahanannya adalah teks selalu ditampilkan
 * sebagai teks (React meng-escape otomatis, tak pernah dangerouslySetInnerHTML).
 * Yang dicegah di sini adalah pesan yang merusak tata letak atau menipu mata.
 */
export function rapikanTeks(x: unknown, maks: number): string | null {
  if (typeof x !== "string") return null;
  const bersih = x
    .normalize("NFC")
    // C0/C1 control + zero-width + penanda arah (bidi) — tak punya arti di chat.
    .replace(/[\u0000-\u001f\u007f-\u009f​-‏‪-‮⁦-⁩﻿]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  if (!bersih) return null;
  // Dihitung per code point, bukan per unit UTF-16: satu emoji = satu huruf.
  // Kepanjangan DITOLAK, bukan dipotong diam-diam — pengirim harus tahu.
  return Array.from(bersih).length > maks ? null : bersih;
}

/**
 * Nama tampilan peserta. Menolak nama yang memuat alamat web.
 *
 * KENAPA nama ikut disaring, padahal owner memintanya untuk chat: nama
 * pengirim tergambar DI SETIAP pesan chat dan di daftar penonton. Tanpa aturan
 * ini, penyaring chat bisa dilewati seluruhnya hanya dengan masuk Room memakai
 * nama "bit.ly/spam" — link-nya lalu terpampang berulang kali, justru lebih
 * sering daripada satu pesan biasa.
 *
 * Diletakkan di `rapikanNama` sendiri (bukan ditambal di tiap pemanggil) supaya
 * SEMUA jalur masuk ikut terjaga sekaligus: buat Room, gabung lewat undangan,
 * dan kedua form di browser.
 */
export const rapikanNama = (x: unknown) => {
  const nama = rapikanTeks(x, MAKS_PANJANG_NAMA);
  return nama !== null && mengandungLink(nama) ? null : nama;
};

export function validasiChat(x: unknown): string | null {
  return rapikanTeks(objek(x)?.isi, MAKS_PANJANG_PESAN);
}

// ------------------------------------------------------- penyaring link ----
// Owner 2026-12-05: "pastikan di live chat tidak ada yang bisa kirim link".
// Berlaku untuk SEMUA peserta, Host sekali pun — tidak ada pengecualian.

/**
 * Akhiran domain yang dianggap link. Daftar ini TERTUTUP, bukan pola
 * `[a-z]{2,}` generik — dan itu disengaja.
 *
 * Dengan pola generik, salah ketik tanpa spasi seperti "oke.nanti" atau
 * "sip.lanjut" ikut diblokir, dan penonton tidak akan pernah tahu kenapa
 * pesannya ditolak. Salah-tangkap di chat jauh lebih merusak daripada satu-dua
 * domain aneh yang lolos: pesan wajar yang ditolak membuat orang berhenti
 * memakai chat sama sekali.
 *
 * Isinya: akhiran paling umum + yang paling sering dipakai penyebar spam
 * (pemendek tautan, domain murah). Tambahkan di sini kalau ada yang lolos.
 */
const AKHIRAN_DOMAIN = [
  "com", "net", "org", "info", "biz", "pro", "asia", "co", "id", "my", "sg",
  "io", "to", "cc", "tv", "me", "ly", "be", "gg", "gl", "app", "dev", "page",
  "xyz", "top", "shop", "site", "online", "store", "link", "click", "live",
  "vip", "win", "fun", "icu", "zip", "mov", "lol", "quest", "cfd", "sbs",
  "rest", "bar", "cam", "work", "ru", "cn", "in", "uk", "us", "tk", "ml", "ga",
  "space", "website", "fyi", "wiki", "blog", "life", "world", "today", "news",
  "media", "host", "press", "agency", "digital", "tech", "cloud", "email",
  "chat", "group", "team", "download", "stream", "review", "trade", "buzz",
  "monster", "beauty", "one", "art", "ink",
];

/**
 * Bentuk penyamaran yang lazim dipakai untuk menembus penyaring link:
 * "google(dot)com", "google [titik] com", "bit dot ly".
 *
 * SENGAJA tidak menormalkan spasi di sekitar titik biasa (`"halo . dunia"`):
 * kalimat normal berakhir titik lalu lanjut kata berikutnya, sehingga
 * "Beres. Id kamu apa?" akan berubah jadi "beres.id" dan ikut terblokir.
 */
const PENYAMARAN: [RegExp, string][] = [
  [/[(\[{]\s*(?:dot|titik|\.)\s*[)\]}]/gi, "."],
  [/\s+(?:dot|titik)\s+/gi, "."],
];

const BERSKEMA = /[a-z][a-z0-9+.-]*:\/\//i;
const BER_WWW = /\bwww\.[a-z0-9-]/i;
/** Alamat IP mentah — di chat film, angka berbentuk begini praktis selalu link. */
const BER_IP = /\b\d{1,3}(?:\.\d{1,3}){3}\b/;
const BERDOMAIN = new RegExp(
  `\\b[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\\.(?:${AKHIRAN_DOMAIN.join("|")})\\b`,
  "i",
);
/**
 * Jaring kedua: domain berakhiran APA PUN yang diikuti garis miring — bentuk
 * "situsku.apapun/promo". Daftar di atas mustahil memuat seluruh akhiran yang
 * ada di dunia (ribuan, dan bertambah terus), tapi begitu seseorang menempelkan
 * path, maksudnya sudah tidak mungkin salah baca.
 *
 * Aman dari salah-tangkap angka: akhirannya wajib HURUF, jadi "8.5/10" dan
 * "jam 19.30/sesi" tidak tersentuh.
 */
const BERDOMAIN_BERPATH = /\b[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.[a-z]{2,}\//i;

/**
 * Apakah teks ini memuat alamat web? Dipakai DUA pihak: server (penegak) dan
 * browser (cerminan, supaya penonton tahu sebelum menekan kirim).
 *
 * ⚠️ Batas jujur: ini TIDAK bisa — dan tidak berusaha — menangkap 100%. Orang
 * yang bertekad selalu bisa menulis "g o o g l e titik c o m". Sasarannya
 * menutup jalur yang mudah disalin-tempel, bukan menang lomba kucing-kucingan.
 * Penjaga sesungguhnya tetap: chat menampilkan teks polos, tidak pernah
 * mengubahnya jadi tautan yang bisa diklik.
 */
export function mengandungLink(teks: string): boolean {
  let t = teks;
  for (const [pola, ganti] of PENYAMARAN) t = t.replace(pola, ganti);
  return (
    BERSKEMA.test(t) ||
    BER_WWW.test(t) ||
    BER_IP.test(t) ||
    BERDOMAIN.test(t) ||
    BERDOMAIN_BERPATH.test(t)
  );
}

// -------------------------------------------------------- hitungan sinkron ----

/** Posisi video Host yang SEHARUSNYA pada jam server `sekarang`. */
export function posisiSeharusnya(status: StatusPemutaran, sekarang: number): number {
  if (!status.main) return status.posisi;
  const berjalan = Math.max(0, (sekarang - status.pada) / 1000);
  return Math.min(status.posisi + berjalan, MAKS_POSISI_DETIK);
}

export type Koreksi =
  | { jenis: "diam" }
  | { jenis: "loncat"; ke: number };

/**
 * Perlu tidak penonton dikoreksi? Selisih kecil dibiarkan — memaksa loncat tiap
 * 0,2 detik membuat video tersendat terus, lebih buruk daripada telat sedikit.
 */
export function putuskanKoreksi(posisiLokal: number, seharusnya: number): Koreksi {
  return Math.abs(posisiLokal - seharusnya) > TOLERANSI_SELISIH_DETIK
    ? { jenis: "loncat", ke: seharusnya }
    : { jenis: "diam" };
}

/**
 * Selisih jam browser terhadap jam server dari satu kali tanya-jawab.
 * Asumsi: waktu pergi ≈ waktu pulang, jadi jam server dicatat di tengahnya.
 */
export function selisihJam(kirim: number, terima: number, jamServer: number): number {
  return jamServer - (kirim + terima) / 2;
}
