// Menyiapkan folder kiriman untuk ElevenLabs: audio tiap video + naskah teksnya.
//
// KENAPA AUDIO, BUKAN VIDEO, yang diunggah. ElevenLabs bisa menerima mp4 dan
// memulangkan mp4 -- tapi itu berarti gambarnya ikut di-encode ULANG di sana,
// dan ketajaman teks panel admin adalah hal yang sudah susah payah dijaga
// (viewport 1280x720 dikali 1,5 justru dipilih karena keluhan "tulisan di video
// tidak jelas"). Mengirim audionya saja membuat jalur video tidak pernah
// disentuh: nanti audio barunya ditempel dengan -c:v copy, nol encode ulang.
//
// Naskah teks ikut disiapkan supaya owner punya kedua pilihan di ElevenLabs
// tanpa perlu meminta apa pun lagi:
//   * Voice Changer  -> pakai berkas audio. Durasi dan ritmenya DIPERTAHANKAN,
//     jadi video dan subtitle yang sudah jadi tidak berubah sedikit pun.
//   * Text to Speech -> pakai berkas teks. Suaranya paling bersih, TAPI durasi
//     tiap kalimat akan berbeda, sehingga seluruh video harus direkam ulang
//     dan subtitle dibuat ulang.
import { readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { join, basename } from "node:path";
import { execFileSync } from "node:child_process";
import ffmpegPath from "ffmpeg-static";

const SUMBER = "E:/WebMovie/2-video/6-VIDEO-PER-MENU";
const TUJUAN = "E:/WebMovie/2-video/7-KIRIM-KE-ELEVENLABS";

const F_AUDIO = join(TUJUAN, "1-AUDIO-UNTUK-VOICE-CHANGER");
const F_TEKS = join(TUJUAN, "2-NASKAH-TEKS");
const F_HASIL = join(TUJUAN, "3-TARUH-HASIL-DI-SINI");
for (const d of [F_AUDIO, F_TEKS, F_HASIL]) mkdirSync(d, { recursive: true });

const AKAR = "E:/WebMovie/2-video/dramaku-video";
const bacaJson = (p) => JSON.parse(readFileSync(p, "utf8").replace(/^﻿/, ""));

/** video di folder serah-terima -> naskah + slug episodenya */
const PETA = [
  ["01 - Dashboard", "naskah-v3-lokal.json", "v3-01-dashboard"],
  ["02 - Tambah Drama", "naskah-v3-02-tambah-drama.json", "v3-02-tambah-drama"],
  ["03 - Daftar Drama", "naskah-v3-lokal.json", "v3-03-daftar-drama"],
  ["04 - IMDb Film Playly", "naskah-v3-playly.json", "v3-04-imdb-playly"],
  ["05 - Link Download dan Subtitle", "naskah-v3-playly.json", "v3-05-link-subtitle"],
  ["05b - QC Film", "naskah-v3-qc.json", "v3-05b-qc-film"],
  ["06 - Daftar Video Playly", "naskah-v3-playly.json", "v3-06-daftar-playly"],
  ["07 - Webhook dan Kunci Playly", "naskah-v3-playly.json", "v3-07-webhook-kunci"],
  ["08 - Tanda Air Video", "naskah-v3-lokal.json", "v3-08-tanda-air"],
  ["09 - Laporan dan Chat", "naskah-v3-lokal.json", "v3-09-laporan-chat"],
  ["10 - Kelola Admin", "naskah-v3-lokal.json", "v3-10-kelola-admin"],
  ["11 - Sisi Penonton", "naskah-v3-lokal.json", "v3-11-sisi-penonton"],
];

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

const BATAS_UNGGAH = 295; // detik; angka yang sama dipakai potong-untuk-elevenlabs.mjs
const masalah = [];
const ringkas = [];

for (const [nama, berkasNaskah, slug] of PETA) {
  const mp4 = join(SUMBER, `${nama}.mp4`);
  if (!existsSync(mp4)) {
    masalah.push(`video tidak ada: ${nama}.mp4`);
    continue;
  }
  const durasi = durasiDetik(mp4);
  if (durasi > BATAS_UNGGAH) {
    masalah.push(`${nama}: ${durasi.toFixed(0)}s melebihi batas unggah ${BATAS_UNGGAH}s`);
  }

  // --- audio ---
  const mp3 = join(F_AUDIO, `${nama}.mp3`);
  execFileSync(ffmpegPath, [
    "-y", "-hide_banner", "-loglevel", "error",
    "-i", mp4, "-vn", "-ac", "1", "-ar", "44100", "-b:a", "128k",
    mp3,
  ], { stdio: ["ignore", "pipe", "pipe"] });

  // --- naskah teks ---
  const naskah = bacaJson(join(AKAR, berkasNaskah));
  const ep = naskah.episode.find((e) => e.slug === slug);
  if (!ep) {
    masalah.push(`episode ${slug} tidak ada di ${berkasNaskah}`);
    continue;
  }
  const baris = [
    `${nama}`,
    `${"=".repeat(nama.length)}`,
    ``,
    `${ep.adegan.length} bagian narasi · video aslinya ${Math.floor(durasi / 60)} menit ${Math.round(durasi % 60)} detik`,
    ``,
    `CATATAN EJAAN: teks di bawah ditulis untuk mesin suara yang lama, jadi`,
    `singkatan dieja terpisah ("I M D B", "Q C") dan beberapa nama asing ditulis`,
    `sesuai bunyinya ("Supabes", "Reilwei", "Klaudfler"). Kalau dipakai untuk`,
    `Text to Speech di ElevenLabs, ejaan itu sebaiknya dikembalikan ke bentuk`,
    `normal -- ElevenLabs membaca singkatan dengan benar tanpa dipisah.`,
    ``,
    `${"-".repeat(70)}`,
    ``,
  ];
  ep.adegan.forEach((a, i) => {
    baris.push(`[${String(i + 1).padStart(2, "0")}] ${a.babak || "TUTORIAL"}`);
    baris.push(a.narasi || "");
    baris.push("");
  });
  writeFileSync(join(F_TEKS, `${nama}.txt`), baris.join("\n"), "utf8");

  const mb = (readFileSync(mp3).length / 1024 / 1024).toFixed(1);
  // Durasi AUDIO dicatat terpisah dari durasi VIDEO, dan itu bukan hal sepele:
  // jalur audio selalu berakhir lebih awal daripada gambarnya (1-5 detik di
  // seri ini, karena narasi terakhir selesai sebelum adegannya habis). Yang
  // akan dipulangkan ElevenLabs panjangnya mengikuti AUDIO yang diunggah, jadi
  // pagar di terima-suara-elevenlabs.mjs harus membandingkan ke angka ini --
  // membandingkan ke durasi video akan menolak kiriman yang justru benar.
  const durasiAudio = durasiDetik(mp3);
  ringkas.push({ nama, durasi, durasiAudio, mb, adegan: ep.adegan.length });
  console.log(
    `  ${nama.padEnd(34)} audio ${durasiAudio.toFixed(0).padStart(4)}s · video ${durasi.toFixed(0).padStart(4)}s · ${mb} MB · ${ep.adegan.length} bagian`,
  );
}

// Manifes dipakai skrip penerima supaya pagarnya punya angka pembanding yang
// benar, bukan menebak dari durasi video.
writeFileSync(
  join(TUJUAN, "manifes-kiriman.json"),
  JSON.stringify(
    ringkas.map((r) => ({
      video: `${r.nama}.mp4`,
      audio: `${r.nama}.mp3`,
      detikAudio: Number(r.durasiAudio.toFixed(3)),
      detikVideo: Number(r.durasi.toFixed(3)),
    })),
    null,
    2,
  ),
);

const totalDurasi = ringkas.reduce((s, r) => s + r.durasi, 0);
const totalMb = ringkas.reduce((s, r) => s + Number(r.mb), 0);
console.log(
  `\n${ringkas.length} berkas audio · total ${Math.floor(totalDurasi / 60)} menit ${Math.round(totalDurasi % 60)} detik · ${totalMb.toFixed(1)} MB`,
);
console.log(`audio  : ${F_AUDIO}`);
console.log(`teks   : ${F_TEKS}`);
console.log(`hasil  : ${F_HASIL}`);

if (masalah.length) {
  console.error(`\nBERHENTI: ${masalah.length} masalah.`);
  for (const m of masalah) console.error(`   ${m}`);
  process.exitCode = 1;
} else {
  console.log(`\nSemua ${ringkas.length} video muat utuh di bawah batas unggah ${BATAS_UNGGAH} detik.`);
}
