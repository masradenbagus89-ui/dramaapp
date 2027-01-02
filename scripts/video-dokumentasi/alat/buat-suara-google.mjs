// Membuat narasi bersuara PEREMPUAN Indonesia lewat layanan suara Google
// Translate, lalu menulis catatan durasi berbentuk SAMA PERSIS dengan
// buat-suara-episode.ps1 -- supaya rekam-qa.mjs & gabung-qa.mjs tidak perlu
// diubah sama sekali.
//
// KENAPA ADA: mesin ini cuma punya SATU suara Indonesia (Microsoft Andika,
// LAKI-LAKI -- diperiksa lewat AllVoices), akun ElevenLabs sudah tidak bisa
// dibuka, dan layanan suara neural Microsoft Edge membalas 403 dari mesin ini
// (diuji dua endpoint, dengan token Sec-MS-GEC sekalipun).
//
// BATAS LAYANAN: ±200 karakter per permintaan. Narasi karena itu dipecah per
// kalimat lalu disambung. Pemecahan dilakukan di TANDA BACA, bukan per sekian
// karakter -- memotong di tengah kalimat membuat intonasinya patah.
//
// ⚠️ BEDA SIFAT DARI ANDIKA: Andika berjalan OFFLINE; yang ini MENGIRIM teks
// narasi ke layanan Google. Naskah video ini tidak memuat secret apa pun
// (cuma nama menu + alur kerja), tapi bedanya disebut di sini supaya tidak ada
// yang mengira prosesnya masih sepenuhnya lokal.
import { readFileSync, writeFileSync, mkdirSync, rmSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { spawnSync } from "node:child_process";
import ffmpegPath from "ffmpeg-static";

const AKAR = dirname(dirname(new URL(import.meta.url).pathname.slice(1)));
const NASKAH = process.argv[2] || "naskah-qa.json";
const FOLDER_SUARA = process.argv[3] || "zz-suara-google";
const KELUARAN = process.argv[4] || "durasi-qa.json";

const MAKS_HURUF = 180;
const JEDA_ANTAR_PINTA_MS = 350;
const HZ = 16000; // disamakan dengan keluaran Andika supaya pipeline tak berubah

// 🔑 LAJU 1.20 BUKAN ANGKA BEBAS. Suara Google bicara ~33% lebih lambat
// daripada Andika, dan contoh yang DISETUJUI owner (17 Des) adalah versi yang
// sudah dipercepat 1.20x. Mengubah angka ini = menghasilkan suara yang berbeda
// dari yang dia dengar dan setujui.
const LAJU = Number(process.argv[5] || 1.2);
const UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Safari/537.36";

const folderSuara = join(AKAR, FOLDER_SUARA);
const folderSementara = join(folderSuara, "_potongan");
mkdirSync(folderSementara, { recursive: true });

const naskah = JSON.parse(readFileSync(join(AKAR, NASKAH), "utf8").replace(/^﻿/, ""));
const tidur = (ms) => new Promise((r) => setTimeout(r, ms));

/** Memecah narasi jadi potongan <=MAKS_HURUF, selalu di batas kalimat/koma. */
function pecah(teks) {
  const kalimat = teks.match(/[^.!?]+[.!?]*/g) || [teks];
  const keping = [];
  let kumpul = "";
  for (const k of kalimat) {
    const calon = (kumpul ? kumpul + " " : "") + k.trim();
    if (calon.length <= MAKS_HURUF) {
      kumpul = calon;
      continue;
    }
    if (kumpul) keping.push(kumpul);
    let sisa = k.trim();
    while (sisa.length > MAKS_HURUF) {
      let p = sisa.lastIndexOf(", ", MAKS_HURUF);
      if (p < MAKS_HURUF * 0.4) p = sisa.lastIndexOf(" ", MAKS_HURUF);
      if (p <= 0) p = MAKS_HURUF;
      keping.push(sisa.slice(0, p + (sisa[p] === "," ? 1 : 0)).trim());
      sisa = sisa.slice(p + 1).trim();
    }
    kumpul = sisa;
  }
  if (kumpul) keping.push(kumpul);
  return keping.filter(Boolean);
}

async function unduhPotongan(teks, tujuan) {
  const url =
    "https://translate.google.com/translate_tts?ie=UTF-8&client=tw-ob&tl=id&q=" + encodeURIComponent(teks);
  for (let percobaan = 1; percobaan <= 3; percobaan++) {
    const r = await fetch(url, { headers: { "User-Agent": UA } }).catch((e) => ({ ok: false, pesan: e.message }));
    if (r.ok) {
      const tipe = r.headers.get("content-type") || "";
      // Balasan HTML = layanan menolak (rate limit / captcha). Menyimpannya
      // sebagai .mp3 akan menghasilkan berkas rusak yang baru ketahuan nanti.
      if (!tipe.includes("audio")) {
        if (percobaan === 3) throw new Error(`balasan bukan audio (${tipe})`);
      } else {
        writeFileSync(tujuan, Buffer.from(await r.arrayBuffer()));
        return;
      }
    } else if (percobaan === 3) {
      throw new Error(`gagal mengunduh: ${r.pesan || r.status}`);
    }
    await tidur(1200 * percobaan);
  }
}

function ff(args) {
  const r = spawnSync(ffmpegPath, args, { encoding: "utf8", maxBuffer: 60 * 1024 * 1024 });
  return { teks: (r.stderr || "") + (r.stdout || ""), status: r.status };
}

function durasiDetik(berkas) {
  const m = ff(["-hide_banner", "-i", berkas]).teks.match(/Duration:\s*(\d+):(\d+):([\d.]+)/);
  if (!m) throw new Error(`durasi tidak terbaca: ${berkas}`);
  return Number(m[1]) * 3600 + Number(m[2]) * 60 + Number(m[3]);
}

console.log(`suara: Google Translate id (perempuan) | laju ${LAJU}x | naskah ${NASKAH}`);

const catatan = [];
let totalDetik = 0;

for (const ep of naskah.episode) {
  let i = 0;
  for (const adegan of ep.adegan) {
    i++;
    const nama = `${ep.slug}-${String(i).padStart(2, "0")}`;
    const berkas = join(folderSuara, `${nama}.wav`);
    const teks = (adegan.narasi || "").trim();

    if (!teks) {
      // Adegan tanpa narasi tetap butuh berkas, supaya penomoran tidak bergeser.
      ff(["-y", "-f", "lavfi", "-i", `anullsrc=r=${HZ}:cl=mono`, "-t", "0.3", berkas, "-loglevel", "error"]);
      catatan.push({ episode: ep.slug, urutan: i, nama, berkas, detik: 0.3, babak: adegan.babak || "TUTORIAL" });
      continue;
    }

    const keping = pecah(teks);
    const potongan = [];
    for (let k = 0; k < keping.length; k++) {
      const mp3 = join(folderSementara, `${nama}-${k}.mp3`);
      await unduhPotongan(keping[k], mp3);
      potongan.push(mp3);
      await tidur(JEDA_ANTAR_PINTA_MS);
    }

    // Disambung + diseragamkan ke 16 kHz mono, sama dengan keluaran Andika.
    const masukan = [];
    for (const p of potongan) masukan.push("-i", p);
    // 🔑 silenceremove MENYELAMATKAN kualitas suaranya — owner melaporkan
    // "suaranya putus-putus" (17 Des). Diukur, bukan ditebak: 65 jeda >0,55
    // detik di 30 berkas, totalnya ±36 detik waktu mati. Sumbernya DUA, dan
    // dugaan awal cuma menangkap satu:
    //   (a) tiap titik sambungan antar potongan MP3 (46 titik), DAN
    //   (b) layanan suaranya sendiri menaruh jeda ~0,7 dtk di tiap akhir
    //       kalimat -- ini yang terlewat, dan jumlahnya 19 lagi.
    // Karena itu pemangkasan dilakukan pada hasil GABUNGAN, bukan per
    // potongan: memperbaiki sambungan saja hanya menghapus 46 dari 65.
    // stop_periods=-1 = semua periode, stop_duration=0.22 = jeda yang
    // DISISAKAN (napas antar kalimat tetap ada, bukan dirapatkan habis).
    const filter =
      potongan.map((_, n) => `[${n}:a]`).join("") +
      `concat=n=${potongan.length}:v=0:a=1[c];` +
      `[c]atempo=${LAJU}[t];` +
      `[t]silenceremove=stop_periods=-1:stop_duration=0.22:stop_threshold=-45dB[a]`;
    const hasil = ff([
      "-y", ...masukan,
      "-filter_complex", filter,
      "-map", "[a]", "-ar", String(HZ), "-ac", "1", "-c:a", "pcm_s16le",
      berkas, "-loglevel", "error",
    ]);
    if (!existsSync(berkas)) throw new Error(`gagal menyambung ${nama}:\n${hasil.teks.slice(-800)}`);

    const detik = Number(durasiDetik(berkas).toFixed(2));
    totalDetik += detik;
    catatan.push({ episode: ep.slug, urutan: i, nama, berkas, detik, babak: adegan.babak || "TUTORIAL" });
    console.log(`  ${nama}  ${detik.toFixed(2)}s  (${keping.length} potongan)`);
  }
}

rmSync(folderSementara, { recursive: true, force: true });
writeFileSync(join(AKAR, KELUARAN), JSON.stringify(catatan, null, 2) + "\n");
const m = Math.floor(totalDetik / 60);
console.log(`\nberkas suara : ${catatan.length}`);
console.log(`total narasi : ${totalDetik.toFixed(1)} detik = ${m} menit ${Math.round(totalDetik - m * 60)} detik`);
console.log(`catatan -> ${KELUARAN}`);
