// Merakit video final v2: menempelkan potongan suara Dila ke rekaman layar,
// lalu menulis subtitle yang waktunya berasal dari penanda YANG SAMA.
//
// KENAPA AUDIO DAN SUBTITLE DIKERJAKAN SATU SKRIP: keduanya harus memakai
// sumber waktu yang sama persis (penanda hasil rekaman). Dikerjakan terpisah,
// keduanya gampang bergeser beberapa ratus milidetik dan subtitle mendahului
// atau menyusul suaranya -- kesalahan yang tidak menghasilkan error apa pun.
//
// Suara ditempatkan memakai adelay per potongan lalu dicampur dengan amix
// normalize=0. Potongan tidak pernah tumpang tindih, jadi pencampuran tidak
// menurunkan volume; normalize bawaan amix JUSTRU akan mengecilkannya
// sebanding jumlah masukan.
//
// Jalur video disalin apa adanya (-c:v copy): merakit ulang gambar yang sudah
// jadi hanya menggerus ketajaman teks panel tanpa guna sedikit pun.
import { readFileSync, writeFileSync, existsSync, mkdirSync } from "node:fs";
import { join, basename, dirname } from "node:path";
import { execFileSync, spawnSync } from "node:child_process";
import ffmpegPath from "ffmpeg-static";

const PENANDA = process.argv[2];
const NASKAH = process.argv[3];
const FOLDER_SUARA = process.argv[4];
const TUJUAN_MP4 = process.argv[5];

if (!PENANDA || !NASKAH || !FOLDER_SUARA || !TUJUAN_MP4) {
  console.error("pakai: node rakit-video-v2.mjs <penanda.json> <naskah.json> <folder-suara> <hasil.mp4>");
  process.exit(1);
}

const bacaJson = (p) => JSON.parse(readFileSync(p, "utf8").replace(/^﻿/, ""));
const penanda = bacaJson(PENANDA);
const naskah = bacaJson(NASKAH);
// Episode dicari lewat `modul` yang dicatat perekam, BUKAN diambil yang
// pertama. Satu berkas naskah kini memuat banyak episode (seri per-menu), dan
// selalu mengambil episode[0] akan memasangkan subtitle episode 1 ke video
// episode mana pun -- audionya benar, teksnya salah, tanpa satu pun error.
const episodeTerpilih =
  naskah.episode.find((e) => e.slug === penanda.modul) ||
  (naskah.episode.length === 1 ? naskah.episode[0] : null);
if (!episodeTerpilih) {
  throw new Error(
    `episode "${penanda.modul}" tidak ada di ${NASKAH}. Yang tersedia: ${naskah.episode.map((e) => e.slug).join(", ")}`,
  );
}
const adegan = episodeTerpilih.adegan;

// Teks subtitle diambil dari DUA sumber, tergantung asal suaranya:
//   * potongan suara Dila -> manifes.json memuat teks yang benar-benar
//     diucapkan (disalin dari .srt lama), dan itu lebih tepercaya daripada
//     naskah karena naskahnya sempat ditulis ulang tanda pisahnya;
//   * suara yang dibuat dari naskah (Google TTS) -> tidak ada manifes, dan
//     naskahlah sumber kebenarannya karena teks itu persis yang dikirim
//     ke pembuat suara.
// Urutannya manifes dulu supaya video lama tetap menghasilkan subtitle yang
// sama persis kalau dirakit ulang.
const jalurManifes = join(FOLDER_SUARA, "manifes.json");
const teksPerBerkas = existsSync(jalurManifes)
  ? new Map(bacaJson(jalurManifes).map((m) => [m.berkas, m.teks]))
  : null;

/** Teks narasi adegan ke-i (0-based), dari manifes kalau ada, kalau tidak dari naskah. */
function teksNarasi(namaWav, i) {
  if (teksPerBerkas) {
    const t = teksPerBerkas.get(namaWav);
    if (t) return t;
  }
  const t = adegan[i] && adegan[i].narasi;
  if (!t) throw new Error(`teks narasi tidak ada untuk ${namaWav} (adegan ${i + 1})`);
  return t;
}

function durasiDetik(berkas) {
  let keluaran = "";
  try {
    execFileSync(ffmpegPath, ["-hide_banner", "-i", berkas], { stdio: "pipe" });
  } catch (e) {
    keluaran = String(e.stderr || "");
  }
  const m = keluaran.match(/Duration:\s*(\d+):(\d+):([\d.]+)/);
  if (!m) throw new Error(`durasi tidak terbaca: ${berkas}`);
  return Number(m[1]) * 3600 + Number(m[2]) * 60 + Number(m[3]);
}

/**
 * Batas suara SUNGGUHAN di dalam sebuah wav: kapan mulai bicara, kapan
 * berhenti. Bukan 0 sampai durasi.
 *
 * 🪤 Tiap potongan sengaja dipotong di TENGAH hening pemisah, jadi diawali
 * dan diakhiri senyap 0,2-1,6 detik. Subtitle yang dipasang pada awal potongan
 * akan muncul sampai 1,6 detik sebelum penuturnya bersuara -- terbaca seperti
 * teks yang mendahului ucapan. Geserannya berbeda-beda tiap potongan, jadi
 * tidak bisa ditambal satu angka tetap; harus diukur per berkas.
 */
function batasSuara(berkas) {
  const r = spawnSync(
    ffmpegPath,
    ["-hide_banner", "-i", berkas, "-af", "silencedetect=n=-38dB:d=0.12", "-f", "null", "-"],
    { encoding: "utf8", maxBuffer: 32 * 1024 * 1024 },
  );
  const teks = `${r.stderr || ""}${r.stdout || ""}`;
  const total = durasiDetik(berkas);
  const hening = [];
  let mulai = null;
  for (const baris of teks.split(/\r?\n/)) {
    const a = baris.match(/silence_start:\s*(-?[\d.]+)/);
    if (a) { mulai = Math.max(0, Number(a[1])); continue; }
    const b = baris.match(/silence_end:\s*([\d.]+)/);
    if (b && mulai !== null) { hening.push({ mulai, selesai: Number(b[1]) }); mulai = null; }
  }
  if (mulai !== null) hening.push({ mulai, selesai: total });

  const depan = hening.find((h) => h.mulai <= 0.02);
  const belakang = hening.find((h) => h.selesai >= total - 0.02);
  const awal = depan ? Math.min(depan.selesai, total) : 0;
  const akhir = belakang ? Math.max(belakang.mulai, awal) : total;
  return { awal, akhir };
}

// Folder tujuan dibuat di sini: ffmpeg tidak membuat foldernya sendiri, dan
// kegagalannya muncul sebagai "No such file or directory" yang terbaca seperti
// BERKAS MASUKAN yang hilang -- padahal yang tidak ada foldernya keluaran.
mkdirSync(dirname(TUJUAN_MP4), { recursive: true });

const VIDEO = penanda.video;
if (!existsSync(VIDEO)) throw new Error(`video rekaman tidak ada: ${VIDEO}`);
const durasiVideo = durasiDetik(VIDEO);

// ---- 1. Tempel suara -------------------------------------------------------
const masukan = ["-i", VIDEO];
const saring = [];
const label = [];

penanda.penanda.forEach((p, i) => {
  const wav = p.wav;
  if (!existsSync(wav)) throw new Error(`suara tidak ada: ${wav}`);
  masukan.push("-i", wav);
  const ms = Math.round(p.msMulai);
  saring.push(`[${i + 1}:a]adelay=${ms}|${ms}[a${i}]`);
  label.push(`[a${i}]`);
});

saring.push(`${label.join("")}amix=inputs=${label.length}:normalize=0:dropout_transition=0[campur]`);

execFileSync(ffmpegPath, [
  "-y", "-hide_banner", "-loglevel", "error",
  ...masukan,
  "-filter_complex", saring.join(";"),
  "-map", "0:v", "-map", "[campur]",
  "-c:v", "copy", "-c:a", "aac", "-b:a", "160k", "-ac", "1",
  // TANPA `-shortest`: narasi terakhir selesai sedikit sebelum gambarnya, dan
  // -shortest akan memotong ekor video itu. Yang terpotong memang cuma jeda
  // tanpa suara, tapi memotongnya membuat durasi hasil tidak lagi sama dengan
  // rekaman -- dan penanda waktu subtitle dihitung terhadap rekaman.
  TUJUAN_MP4,
], { stdio: ["ignore", "pipe", "pipe"] });

console.log(`video  : ${TUJUAN_MP4}`);

// ---- 2. Subtitle -----------------------------------------------------------
/** detik -> "00:01:26,372" */
function capWaktu(d) {
  const j = Math.floor(d / 3600);
  const m = Math.floor((d % 3600) / 60);
  const dt = Math.floor(d % 60);
  const ms = Math.round((d - Math.floor(d)) * 1000);
  const p2 = (n) => String(n).padStart(2, "0");
  return `${p2(j)}:${p2(m)}:${p2(dt)},${String(ms).padStart(3, "0")}`;
}

/**
 * Memecah narasi panjang menjadi beberapa blok subtitle.
 *
 * Tanpa ini satu blok bisa bertahan 27 detik di layar -- penonton sudah
 * selesai membacanya jauh sebelum kalimatnya habis, lalu teksnya menggantung
 * seperti gambar beku. Pemecahan dilakukan di batas KALIMAT supaya tidak ada
 * blok yang putus di tengah anak kalimat, dan waktunya dibagi menurut panjang
 * huruf tiap bagian -- pendekatan kasar, tapi jauh lebih dekat daripada
 * membagi rata, karena kalimat panjang memang butuh waktu baca lebih lama.
 */
const MAKS_DETIK_BLOK = 9;

function pecahNarasi(teks, mulai, panjang) {
  const kalimat = teks.match(/[^.!?]+[.!?]*\s*/g) || [teks];
  const bagian = [];
  let kini = "";
  const maksHuruf = Math.max(90, Math.round((teks.length * MAKS_DETIK_BLOK) / Math.max(panjang, 0.1)));
  for (const k of kalimat) {
    if (kini && (kini + k).length > maksHuruf) {
      bagian.push(kini.trim());
      kini = "";
    }
    kini += k;
  }
  if (kini.trim()) bagian.push(kini.trim());

  const totalHuruf = bagian.reduce((s, b) => s + b.length, 0) || 1;
  let jalan = mulai;
  return bagian.map((b) => {
    const lama = (b.length / totalHuruf) * panjang;
    const hasil = { mulai: jalan, selesai: jalan + lama, teks: b };
    jalan += lama;
    return hasil;
  });
}

/** Membungkus baris pada ~46 huruf, maksimal 4 baris -- sama dengan .srt lama. */
function bungkus(teks) {
  const kata = teks.split(/\s+/);
  const baris = [];
  let b = "";
  for (const k of kata) {
    if (b && (b + " " + k).length > 46) { baris.push(b); b = k; } else { b = b ? `${b} ${k}` : k; }
  }
  if (b) baris.push(b);
  return baris.slice(0, 6).join("\n");
}

const blok = [];
const geseran = [];
penanda.penanda.forEach((p, i) => {
  const teks = teksNarasi(basename(p.wav), i);
  // Subtitle mengikuti saat penuturnya BENAR-BENAR bersuara, bukan saat
  // berkas suaranya mulai diputar.
  const { awal, akhir } = batasSuara(p.wav);
  const mulai = p.msMulai / 1000 + awal;
  const panjang = Math.max(0.5, akhir - awal);
  geseran.push(awal);
  blok.push(...pecahNarasi(teks, mulai, panjang));
});
console.log(`geseran subtitle per adegan (hening awal tiap potongan): ${geseran.map((g) => g.toFixed(2)).join(" ")}`);

const srt = blok
  .map((b, i) => `${i + 1}\n${capWaktu(b.mulai)} --> ${capWaktu(b.selesai)}\n${bungkus(b.teks)}\n`)
  .join("\n");

const TUJUAN_SRT = TUJUAN_MP4.replace(/\.mp4$/i, ".srt");
writeFileSync(TUJUAN_SRT, srt, "utf8");
console.log(`subtitle: ${TUJUAN_SRT} (${blok.length} blok)`);

// ---- 3. Penjaga ------------------------------------------------------------
const durasiHasil = durasiDetik(TUJUAN_MP4);
const masalah = [];

if (Math.abs(durasiHasil - durasiVideo) > 1.0) {
  masalah.push(`durasi hasil ${durasiHasil.toFixed(2)}s meleset dari rekaman ${durasiVideo.toFixed(2)}s`);
}
// Subtitle tidak boleh melewati ujung video: teks yang muncul sesudah gambar
// habis tidak akan pernah terlihat, dan itu baru ketahuan kalau ada yang iseng
// menggeser-geser pemutar sampai ujung.
const lewat = blok.filter((b) => b.selesai > durasiHasil + 0.3);
if (lewat.length) masalah.push(`${lewat.length} blok subtitle melewati ujung video (${durasiHasil.toFixed(2)}s)`);

// Blok yang saling menimpa membuat dua teks tampil sekaligus di sebagian pemutar.
for (let i = 1; i < blok.length; i++) {
  if (blok[i].mulai < blok[i - 1].selesai - 0.05) {
    masalah.push(`blok ${i} mulai ${blok[i].mulai.toFixed(2)}s sebelum blok ${i} selesai ${blok[i - 1].selesai.toFixed(2)}s`);
  }
}

const terlama = blok.reduce((a, b) => (b.selesai - b.mulai > a.selesai - a.mulai ? b : a));
console.log(`\ndurasi  : ${durasiHasil.toFixed(2)}s · blok subtitle terlama ${(terlama.selesai - terlama.mulai).toFixed(1)}s`);

if (masalah.length) {
  console.error(`\nBERHENTI: ${masalah.length} masalah.`);
  for (const m of masalah) console.error(`   ${m}`);
  process.exitCode = 1;
} else {
  console.log("Audio tertempel, subtitle sinkron dengan penanda yang sama, tidak ada blok bertabrakan.");
}
