// Menerima suara baru dari ElevenLabs dan menempelkannya ke video yang sudah
// jadi, tanpa menyentuh satu piksel pun gambarnya.
//
// Dipakai sesudah owner menaruh kembalian ElevenLabs di
// 7-KIRIM-KE-ELEVENLABS/3-TARUH-HASIL-DI-SINI. Nama berkasnya harus memuat
// nomor videonya (mis. "01", "05b") -- sisanya boleh apa saja, karena
// ElevenLabs sering mengganti nama berkas sendiri.
//
// 🪤 PAGAR DURASI (pelajaran 4 Des 2026, dicatat di terima-suara-dila.mjs):
// nama berkas dari ElevenLabs TIDAK bisa dipercaya -- pernah dua kiriman
// bernama sama padahal isinya berbeda. Di sini durasi tiap kiriman dicocokkan
// ke videonya; selisih di atas ambang berarti kiriman itu milik video LAIN,
// atau Voice Changer mengubah ritmenya. Keduanya membuat subtitle meleset, dan
// melesetnya tidak menghasilkan error apa pun -- cuma teks yang tidak cocok
// dengan suara. Jadi di situ skrip BERHENTI, bukan melanjutkan.
import { readFileSync, writeFileSync, mkdirSync, existsSync, readdirSync, copyFileSync } from "node:fs";
import { join, extname, basename } from "node:path";
import { execFileSync } from "node:child_process";
import ffmpegPath from "ffmpeg-static";

const SUMBER_VIDEO = "E:/WebMovie/2-video/6-VIDEO-PER-MENU";
const KIRIMAN = "E:/WebMovie/2-video/7-KIRIM-KE-ELEVENLABS/3-TARUH-HASIL-DI-SINI";
const KELUARAN = "E:/WebMovie/2-video/8-VIDEO-SUARA-BARU";

/** Selisih durasi yang masih dianggap wajar antara suara baru dan videonya. */
const TOLERANSI_DETIK = Number(process.env.TOLERANSI_DETIK || 3);

const AUDIO = [".mp3", ".wav", ".m4a", ".aac", ".flac", ".ogg"];
const VIDEO = [".mp4", ".mov", ".mkv", ".webm"];

mkdirSync(KELUARAN, { recursive: true });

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
 * Nomor video dari sebuah nama berkas: "05b" lebih dulu daripada "05", supaya
 * "05b - QC Film" tidak salah dicocokkan ke video 05.
 */
function nomorDari(nama) {
  const m = nama.match(/(^|[^0-9a-z])(\d{2}b|\d{2})([^0-9]|$)/i);
  return m ? m[2].toLowerCase() : null;
}

// Manifes ditulis siapkan-kiriman-elevenlabs.mjs; isinya durasi AUDIO yang
// benar-benar diunggah per video. Kalau belum ada, pagar jatuh ke durasi video
// dan itu dilaporkan, bukan didiamkan.
const JALUR_MANIFES = "E:/WebMovie/2-video/7-KIRIM-KE-ELEVENLABS/manifes-kiriman.json";
const manifes = new Map();
if (existsSync(JALUR_MANIFES)) {
  for (const m of JSON.parse(readFileSync(JALUR_MANIFES, "utf8"))) manifes.set(m.video, m);
} else {
  console.log(
    `PERINGATAN: ${JALUR_MANIFES} tidak ada. Pagar durasi akan memakai panjang VIDEO,\n` +
      `dan itu bisa menolak kiriman yang benar. Jalankan siapkan-kiriman-elevenlabs.mjs dulu.\n`,
  );
}

const videoPerNomor = new Map();
for (const f of readdirSync(SUMBER_VIDEO)) {
  if (extname(f).toLowerCase() !== ".mp4") continue;
  const n = nomorDari(f);
  if (n) videoPerNomor.set(n, f);
}

const kiriman = readdirSync(KIRIMAN).filter((f) => {
  const e = extname(f).toLowerCase();
  return AUDIO.includes(e) || VIDEO.includes(e);
});

if (!kiriman.length) {
  console.log(`Belum ada kiriman di ${KIRIMAN}`);
  console.log(`Taruh berkas dari ElevenLabs di situ, namanya harus memuat nomor videonya (01, 02, ... 05b, ... 11).`);
  process.exit(0);
}

console.log(`${kiriman.length} kiriman ditemukan · ${videoPerNomor.size} video tersedia · toleransi ${TOLERANSI_DETIK}s\n`);

const masalah = [];
let jadi = 0;

for (const f of kiriman.sort()) {
  const nomor = nomorDari(f);
  if (!nomor) {
    masalah.push(`${f}: nomor videonya tidak terbaca dari nama berkas`);
    continue;
  }
  const namaVideo = videoPerNomor.get(nomor);
  if (!namaVideo) {
    masalah.push(`${f}: tidak ada video bernomor ${nomor}`);
    continue;
  }

  const jalurKiriman = join(KIRIMAN, f);
  const jalurVideo = join(SUMBER_VIDEO, namaVideo);
  const dKiriman = durasiDetik(jalurKiriman);
  const dVideo = durasiDetik(jalurVideo);

  // 🪤 PEMBANDINGNYA DURASI AUDIO YANG DIKIRIM, BUKAN DURASI VIDEO. Jalur
  // audio selalu berakhir lebih awal daripada gambarnya -- di seri ini 1
  // sampai 5 detik, karena narasi terakhir habis sebelum adegannya selesai.
  // ElevenLabs memulangkan berkas sepanjang yang diunggah, jadi memakai durasi
  // video sebagai pembanding akan MENOLAK kiriman yang justru benar (terbukti:
  // video 06, 09, dan 11 selisihnya 4-5 detik, di atas toleransi 3 detik).
  const acuan = manifes.get(namaVideo);
  const dAcuan = acuan ? acuan.detikAudio : dVideo;
  const selisih = Math.abs(dKiriman - dAcuan);

  if (selisih > TOLERANSI_DETIK) {
    masalah.push(
      `${f}: durasi ${dKiriman.toFixed(1)}s vs acuan ${dAcuan.toFixed(1)}s untuk ${namaVideo} ` +
        `(selisih ${selisih.toFixed(1)}s) -- subtitle akan meleset`,
    );
    continue;
  }

  const tujuan = join(KELUARAN, namaVideo);
  const e = extname(f).toLowerCase();

  if (VIDEO.includes(e)) {
    // Kiriman berupa video utuh: ambil JALUR SUARANYA saja, gambarnya tetap
    // dari berkas kita. Memakai video kiriman apa adanya berarti menerima
    // gambar yang sudah di-encode ulang oleh ElevenLabs.
    execFileSync(ffmpegPath, [
      "-y", "-hide_banner", "-loglevel", "error",
      "-i", jalurVideo, "-i", jalurKiriman,
      "-map", "0:v", "-map", "1:a",
      "-c:v", "copy", "-c:a", "aac", "-b:a", "160k", "-ac", "1",
      tujuan,
    ], { stdio: ["ignore", "pipe", "pipe"] });
  } else {
    execFileSync(ffmpegPath, [
      "-y", "-hide_banner", "-loglevel", "error",
      "-i", jalurVideo, "-i", jalurKiriman,
      "-map", "0:v", "-map", "1:a",
      "-c:v", "copy", "-c:a", "aac", "-b:a", "160k", "-ac", "1",
      tujuan,
    ], { stdio: ["ignore", "pipe", "pipe"] });
  }

  // Subtitle ikut disalin: durasinya terbukti sama, jadi tetap sinkron.
  const srtAsal = join(SUMBER_VIDEO, namaVideo.replace(/\.mp4$/i, ".srt"));
  if (existsSync(srtAsal)) copyFileSync(srtAsal, join(KELUARAN, basename(srtAsal)));

  const dHasil = durasiDetik(tujuan);
  console.log(
    `  OK  ${namaVideo.padEnd(34)} <- ${f}  (${dHasil.toFixed(1)}s, selisih ${selisih.toFixed(2)}s)`,
  );
  jadi++;
}

console.log(`\n${jadi} video jadi di ${KELUARAN}`);

const belum = [...videoPerNomor.keys()].filter(
  (n) => !kiriman.some((f) => nomorDari(f) === n),
);
if (belum.length) {
  console.log(`Belum ada kirimannya: ${belum.sort().join(", ")}`);
}

if (masalah.length) {
  console.error(`\nBERHENTI: ${masalah.length} kiriman tidak dipakai.`);
  for (const m of masalah) console.error(`   ${m}`);
  process.exitCode = 1;
} else if (jadi) {
  console.log("Gambar tidak disentuh sama sekali (-c:v copy); subtitle ikut disalin.");
}
