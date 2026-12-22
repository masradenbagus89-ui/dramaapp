// Membuat FILM CONTOH untuk localhost (lib/film-contoh-lokal.ts).
//
// KENAPA ADA: film Playly tak bisa tampil & diputar di localhost — kunci
// Playly komputer rekan kedaluwarsa, dan Playly hanya mengizinkan pemutaran
// di domain situs asli (docs/panduan-lokal-rekan.md §3). Tanpa film, beranda,
// pemilih film, dan Nonton Bareng mustahil dicoba sebelum rilis.
//
// Video dibuat sendiri: tanpa hak cipta, tanpa bergantung situs luar. Pola
// `testsrc2` memuat JAM BERJALAN — buka Room Nonton Bareng di dua jendela, dan
// sinkron/tidaknya terlihat langsung dari angka di layar.
//
// Hasil ke public/film-contoh/ — di-.gitignore, tidak ikut repo/produksi.
//
// Jalankan:  node scripts/buat-film-contoh-lokal.mjs
// Butuh ffmpeg: bawaan paket ffmpeg-static kalau terpasang, selain itu yang
// di PATH, atau set FFMPEG_PATH.
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync } from "node:fs";
import path from "node:path";
import FILM_CONTOH_BERKAS from "../lib/film-contoh-lokal.json" with { type: "json" };

const BAWAAN_NPM = path.join(process.cwd(), "node_modules", "ffmpeg-static", process.platform === "win32" ? "ffmpeg.exe" : "ffmpeg");
const FFMPEG = process.env.FFMPEG_PATH || (existsSync(BAWAAN_NPM) ? BAWAAN_NPM : "ffmpeg");
const FOLDER = path.join(process.cwd(), "public", "film-contoh");
const DETIK = 180; // cukup panjang untuk mencoba jeda & geser saat nonton bareng

mkdirSync(FOLDER, { recursive: true });

const jalankan = (argumen) => execFileSync(FFMPEG, ["-y", "-loglevel", "error", ...argumen], { stdio: "inherit" });

for (const f of FILM_CONTOH_BERKAS) {
  const video = path.join(FOLDER, `${f.id}.mp4`);
  jalankan([
    "-f", "lavfi", "-i", `testsrc2=size=1280x720:rate=30:duration=${DETIK}`,
    "-f", "lavfi", "-i", `sine=frequency=${f.nada}:duration=${DETIK}`,
    // Rona berbeda per film supaya keempatnya tak tertukar di layar.
    "-vf", `hue=h=${f.rona}`,
    // H.264 + yuv420p + AAC = format yang diputar semua browser HP.
    "-c:v", "libx264", "-pix_fmt", "yuv420p", "-preset", "veryfast", "-crf", "30",
    "-c:a", "aac", "-b:a", "64k",
    // Metadata di depan berkas supaya video langsung bisa diputar & digeser.
    "-movflags", "+faststart",
    "-shortest",
    video,
  ]);

  // Poster TEGAK 2:3 (kartu beranda): warna film + pola uji kecil di tengah.
  // Judul ditulis di kartu oleh situs, jadi poster tak perlu huruf (dan tak
  // perlu berkas font yang berbeda tiap sistem operasi).
  const poster = path.join(FOLDER, `${f.id}.jpg`);
  jalankan([
    "-f", "lavfi", "-i", `color=c=${f.warna}:size=600x900:duration=1`,
    "-f", "lavfi", "-i", "testsrc2=size=480x270:duration=1",
    "-filter_complex", `[1:v]hue=h=${f.rona}[uji];[0:v][uji]overlay=(W-w)/2:(H-h)/2`,
    "-frames:v", "1",
    poster,
  ]);
  console.log(`✓ ${f.id}  (${f.judul})`);
}
console.log(`\nSelesai: ${FILM_CONTOH_BERKAS.length} film di ${FOLDER}`);
