// Memecah suara Dila dari video FINAL menjadi satu berkas per ADEGAN, supaya
// urutan adegan bisa disusun ulang tanpa merekam ulang suaranya di ElevenLabs.
//
// KENAPA TITIK POTONGNYA DICARI, BUKAN DIHITUNG DARI SRT SAJA.
// Timestamp SRT menandai kapan kalimat MULAI dan BERAKHIR, bukan di mana napas
// penuturnya berhenti. Memotong pas di angka SRT lalu menambah bantalan tetap
// bisa menyerempet kalimat berikutnya: di Dashboard, batas adegan 4|5 heningnya
// cuma 0,67 detik, jadi bantalan 0,3 detik di kedua sisi sudah melewatinya.
// Di sini tiap batas dicocokkan dulu ke HENING yang benar-benar terdeteksi
// (silencedetect), lalu dipotong di TENGAH hening itu. Hasilnya tiap potongan
// berawal dan berakhir di senyap -- disambung dalam urutan apa pun tetap rapi.
//
// Potongan di-encode ulang ke WAV PCM (bukan salin-aliran): potongan AAC hanya
// bisa jatuh di batas paket, dan itu meleset beberapa puluh milidetik dari
// titik yang sudah susah payah dicari.
import { readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { join } from "node:path";
import { execFileSync, spawnSync } from "node:child_process";
import ffmpegPath from "ffmpeg-static";

const SUMBER = process.argv[2];
const SRT = process.argv[3];
const KELUARAN = process.argv[4];

if (!SUMBER || !SRT || !KELUARAN) {
  console.error("pakai: node potong-suara-dila-per-adegan.mjs <video.mp4> <subtitle.srt> <folder-keluaran>");
  process.exit(1);
}
for (const f of [SUMBER, SRT]) {
  if (!existsSync(f)) throw new Error(`berkas tidak ada: ${f}`);
}
mkdirSync(KELUARAN, { recursive: true });

/** "00:01:26,372" -> 86.372 */
function keDetik(cap) {
  const m = cap.match(/(\d+):(\d+):(\d+)[,.](\d+)/);
  if (!m) throw new Error(`cap waktu tidak terbaca: ${cap}`);
  return Number(m[1]) * 3600 + Number(m[2]) * 60 + Number(m[3]) + Number(m[4]) / 1000;
}

function bacaSrt(berkas) {
  const teks = readFileSync(berkas, "utf8").replace(/^﻿/, "");
  const blok = [];
  for (const potong of teks.split(/\r?\n\r?\n/)) {
    const baris = potong.split(/\r?\n/).filter((b) => b.trim() !== "");
    if (baris.length < 2) continue;
    const waktu = baris.find((b) => b.includes("-->"));
    if (!waktu) continue;
    const [a, b] = waktu.split("-->");
    const isi = baris.slice(baris.indexOf(waktu) + 1).join(" ").trim();
    blok.push({ mulai: keDetik(a), selesai: keDetik(b), teks: isi });
  }
  return blok;
}

/**
 * Daftar {mulai, selesai} tiap hening >= 0,30 detik di dalam berkas.
 *
 * 🪤 silencedetect melaporkan temuannya ke STDERR, bukan stdout. Versi pertama
 * membaca nilai balik execFileSync (= stdout saja) dan selalu mendapat teks
 * kosong -- lalu melaporkan "0 hening terdeteksi" tanpa satu pun pesan error,
 * sehingga SELURUH titik potong diam-diam jatuh ke cara cadangan. Karena itu
 * di sini dipakai spawnSync dan yang dibaca `.stderr`.
 */
function cariHening(berkas) {
  // Ambang bisa ditimpa lewat AMBANG_HENING_DB. Dua gunanya: berkas dengan
  // dasar bising butuh ambang lebih longgar, dan uji-balik penjaga butuh cara
  // memaksa "nol hening" supaya jalur cadangan benar-benar teruji merah.
  const ambang = process.env.AMBANG_HENING_DB || "-38";
  const r = spawnSync(
    ffmpegPath,
    ["-hide_banner", "-i", berkas, "-af", `silencedetect=n=${ambang}dB:d=0.30`, "-f", "null", "-"],
    { encoding: "utf8", maxBuffer: 64 * 1024 * 1024 },
  );
  return `${r.stderr || ""}${r.stdout || ""}`;
}

function heningDari(teksFfmpeg) {
  const out = [];
  let mulai = null;
  for (const baris of teksFfmpeg.split(/\r?\n/)) {
    const a = baris.match(/silence_start:\s*(-?[\d.]+)/);
    if (a) { mulai = Number(a[1]); continue; }
    const b = baris.match(/silence_end:\s*([\d.]+)/);
    if (b && mulai !== null) { out.push({ mulai: Math.max(0, mulai), selesai: Number(b[1]) }); mulai = null; }
  }
  return out;
}

function durasiDetik(berkas) {
  let keluaran = "";
  try {
    execFileSync(ffmpegPath, ["-hide_banner", "-i", berkas], { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] });
  } catch (e) {
    keluaran = `${e.stderr || ""}${e.stdout || ""}`;
  }
  const m = keluaran.match(/Duration:\s*(\d+):(\d+):([\d.]+)/);
  if (!m) throw new Error(`durasi tidak terbaca dari ${berkas}`);
  return Number(m[1]) * 3600 + Number(m[2]) * 60 + Number(m[3]);
}

const hening = heningDari(cariHening(SUMBER));
const blok = bacaSrt(SRT);
const total = durasiDetik(SUMBER);

console.log(`sumber  : ${SUMBER}`);
console.log(`durasi  : ${total.toFixed(2)}s · ${blok.length} blok narasi · ${hening.length} hening terdeteksi\n`);

/**
 * Titik potong di antara dua adegan: TENGAH hening yang memisahkan keduanya.
 * Kalau tidak ada hening yang mencakup celah itu (narasi benar-benar rapat),
 * jatuh kembali ke tengah celah SRT -- dan itu dilaporkan, bukan didiamkan,
 * karena potongan di situ berisiko terdengar terpenggal.
 */
function titikPotong(akhirSebelum, mulaiSesudah) {
  const cocok = hening.filter((h) => h.selesai > akhirSebelum - 0.35 && h.mulai < mulaiSesudah + 0.35);
  if (cocok.length) {
    const h = cocok.reduce((a, b) => (b.selesai - b.mulai > a.selesai - a.mulai ? b : a));
    return { detik: (h.mulai + h.selesai) / 2, dariHening: true, lebar: h.selesai - h.mulai };
  }
  return { detik: (akhirSebelum + mulaiSesudah) / 2, dariHening: false, lebar: mulaiSesudah - akhirSebelum };
}

const batas = [];
// Awal berkas: mulai dari tengah hening pembuka supaya 2 detik senyap di depan
// tidak ikut terbawa ke tiap video.
batas.push(titikPotong(0, blok[0].mulai));
for (let i = 1; i < blok.length; i++) batas.push(titikPotong(blok[i - 1].selesai, blok[i].mulai));
batas.push({ detik: total, dariHening: true, lebar: 0 });

const manifes = [];
let rapat = 0;

for (let i = 0; i < blok.length; i++) {
  const mulai = batas[i].detik;
  const selesai = batas[i + 1].detik;
  const panjang = selesai - mulai;
  const nama = `adegan-${String(i + 1).padStart(2, "0")}.wav`;
  const tujuan = join(KELUARAN, nama);

  execFileSync(ffmpegPath, [
    "-y", "-hide_banner", "-loglevel", "error",
    "-i", SUMBER,
    "-ss", mulai.toFixed(3), "-to", selesai.toFixed(3),
    "-vn", "-ac", "1", "-ar", "44100", "-c:a", "pcm_s16le",
    tujuan,
  ], { stdio: ["ignore", "pipe", "pipe"] });

  const nyata = durasiDetik(tujuan);
  const tanda = batas[i + 1].dariHening ? " " : "!";
  if (!batas[i + 1].dariHening) rapat++;

  console.log(
    `${tanda} adegan ${String(i + 1).padStart(2)} · ${mulai.toFixed(2)}s -> ${selesai.toFixed(2)}s ` +
    `· panjang ${nyata.toFixed(2)}s · ${blok[i].teks.slice(0, 52)}...`,
  );

  manifes.push({
    urutan: i + 1,
    berkas: nama,
    detik: Number(nyata.toFixed(3)),
    mulaiAsli: Number(mulai.toFixed(3)),
    selesaiAsli: Number(selesai.toFixed(3)),
    potonganBersih: batas[i + 1].dariHening,
    teks: blok[i].teks,
  });
}

writeFileSync(join(KELUARAN, "manifes.json"), JSON.stringify(manifes, null, 2));

const jumlah = manifes.reduce((s, m) => s + m.detik, 0);
console.log(`\npotongan : ${manifes.length} berkas · total ${jumlah.toFixed(2)}s (sumber ${total.toFixed(2)}s)`);
console.log(`manifes  : ${join(KELUARAN, "manifes.json")}`);

// PENJAGA: tiap potongan wajib memuat UTUH blok narasinya.
//
// Yang diperiksa cakupan kalimat, bukan jumlah detik. Membandingkan total
// potongan dengan durasi berkas selalu melaporkan selisih palsu karena dua
// sebab yang sah: hening pembuka sengaja dibuang, dan jalur audio biasanya
// berakhir lebih awal daripada jalur video (di Dashboard 0,75 detik lebih
// pendek). Yang benar-benar berbahaya cuma satu -- ada kalimat terpenggal --
// dan itulah yang diperiksa di sini.
console.log(`hening pembuka dibuang: ${batas[0].detik.toFixed(2)}s`);

// Titik potong yang berada DI DALAM hening aman menurut definisinya: di situ
// tidak ada sinyal audio untuk dipenggal. Cap waktu SRT tidak dipakai untuk
// membantahnya -- SRT dihasilkan dari perkiraan durasi TTS dan terbukti
// melebihkan ekor kalimat (adegan 4: SRT mengaku bicara sampai 68,58s padahal
// sinyalnya sudah senyap sejak 67,98s). Yang MENGUKUR suara menang atas yang
// MEMPERKIRAKANNYA; SRT-nya sendiri dibuat ulang dari potongan ini nanti.
// Cap SRT tetap dipakai untuk batas yang gagal menemukan hening -- di sana
// tidak ada pengukuran yang bisa diandalkan, jadi perkiraan lebih baik
// daripada tidak ada pemeriksaan sama sekali.
const bolong = [];
const srtMelebihi = [];
for (let i = 0; i < blok.length; i++) {
  const mulaiPotong = manifes[i].mulaiAsli;
  const akhirPotong = mulaiPotong + manifes[i].detik;
  const awalBersih = batas[i].dariHening;
  const akhirBersih = batas[i + 1].dariHening;

  if (!awalBersih && mulaiPotong > blok[i].mulai + 0.05) {
    bolong.push(`adegan ${i + 1}: potongan mulai ${mulaiPotong.toFixed(2)}s, narasi sudah mulai ${blok[i].mulai.toFixed(2)}s`);
  }
  if (!akhirBersih && akhirPotong < blok[i].selesai - 0.05) {
    bolong.push(`adegan ${i + 1}: potongan habis ${akhirPotong.toFixed(2)}s, narasi baru selesai ${blok[i].selesai.toFixed(2)}s`);
  }
  if (akhirBersih && akhirPotong < blok[i].selesai - 0.05) {
    srtMelebihi.push(`adegan ${i + 1}: SRT lama mengaku sampai ${blok[i].selesai.toFixed(2)}s, suaranya senyap sejak ${akhirPotong.toFixed(2)}s`);
  }
}

if (srtMelebihi.length) {
  console.log(`\n${srtMelebihi.length} cap waktu SRT lama melebihi suara aslinya (tidak berbahaya, SRT dibuat ulang):`);
  for (const s of srtMelebihi) console.log(`   ${s}`);
}

if (bolong.length) {
  console.error(`\nBERHENTI: ${bolong.length} narasi terpenggal.`);
  for (const b of bolong) console.error(`   ${b}`);
  process.exitCode = 1;
} else if (rapat) {
  console.log(`\nKetujuh narasi utuh, tapi ${rapat} batas TIDAK jatuh di hening (ditandai '!') -- dengarkan sambungannya.`);
} else {
  console.log(`\n${blok.length} narasi utuh dan semua batas jatuh di hening. Potongan aman disusun ulang.`);
}
