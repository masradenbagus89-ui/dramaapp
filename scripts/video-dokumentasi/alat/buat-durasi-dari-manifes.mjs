// Menyusun berkas durasi yang dibaca perekam, dari manifes potongan suara.
//
// KENAPA DIHASILKAN, BUKAN DIKETIK: perekam memakai angka `detik` untuk
// menentukan berapa lama tiap adegan ditahan di layar. Kalau angka itu diketik
// tangan lalu meleset dari panjang wav-nya, kalimat terpotong pergantian
// adegan -- dan itu baru ketahuan sesudah render, bukan saat naskah ditulis.
//
// Pasangan naskah<->suara diambil dari field `_audio` tiap adegan, jadi urutan
// adegan boleh ditukar-tukar di naskah tanpa perlu menyentuh berkas ini.
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { join } from "node:path";

const NASKAH = process.argv[2];
const FOLDER_SUARA = process.argv[3];
const TUJUAN = process.argv[4];

if (!NASKAH || !FOLDER_SUARA || !TUJUAN) {
  console.error("pakai: node buat-durasi-dari-manifes.mjs <naskah.json> <folder-suara> <durasi-keluaran.json>");
  process.exit(1);
}

const bacaJson = (p) => JSON.parse(readFileSync(p, "utf8").replace(/^﻿/, ""));
const naskah = bacaJson(NASKAH);
const manifes = bacaJson(join(FOLDER_SUARA, "manifes.json"));
const perBerkas = new Map(manifes.map((m) => [m.berkas, m]));

const keluar = [];
const hilang = [];

for (const ep of naskah.episode) {
  ep.adegan.forEach((adegan, i) => {
    const namaAudio = adegan._audio;
    if (!namaAudio) {
      hilang.push(`${ep.slug} adegan ${i + 1}: field _audio kosong`);
      return;
    }
    const m = perBerkas.get(namaAudio);
    if (!m) {
      hilang.push(`${ep.slug} adegan ${i + 1}: ${namaAudio} tidak ada di manifes`);
      return;
    }
    const jalur = join(FOLDER_SUARA, namaAudio);
    if (!existsSync(jalur)) {
      hilang.push(`${ep.slug} adegan ${i + 1}: berkas ${jalur} tidak ada di disk`);
      return;
    }
    keluar.push({
      episode: ep.slug,
      urutan: i + 1,
      nama: namaAudio.replace(/\.wav$/i, ""),
      berkas: jalur,
      detik: m.detik,
      babak: adegan.babak || "TUTORIAL",
    });
  });
}

if (hilang.length) {
  console.error(`BERHENTI: ${hilang.length} adegan tidak punya suara yang sah.`);
  for (const h of hilang) console.error(`   ${h}`);
  process.exit(1);
}

writeFileSync(TUJUAN, JSON.stringify(keluar, null, 2));

const total = keluar.reduce((s, k) => s + k.detik, 0);
console.log(`${keluar.length} adegan · total narasi ${total.toFixed(2)}s`);
for (const k of keluar) {
  console.log(`  ${String(k.urutan).padStart(2)} [${k.babak.padEnd(8)}] ${k.nama}  ${k.detik.toFixed(2)}s`);
}
console.log(`\ndurasi ditulis: ${TUJUAN}`);
