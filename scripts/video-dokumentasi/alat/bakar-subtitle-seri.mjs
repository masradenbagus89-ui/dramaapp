// Membakar subtitle KE DALAM gambar untuk seri 12 video per-menu.
//
// KENAPA: berkas .srt yang berdampingan hanya muncul kalau PEMUTARNYA memuat
// subtitle eksternal. VLC iya, banyak pemutar bawaan tidak, dan pemutar Google
// Drive juga tidak. Owner sudah pernah mengeluhkan ini persis (17 Des 2026)
// untuk video Panduan Tim QA, dan sejak itu video tersebut dibakar. Seri ini
// mengulang kesalahan yang sama sampai sekarang.
//
// Turunan dari bakar-subtitle.mjs (yang hardcode untuk satu video QA). Dua
// angka sengaja BERBEDA dari skrip itu:
//
//   MARGIN_BAWAH 60, bukan 210. Video QA punya CAPTION bawaan yang menyatu di
//   gambar (pita hitam setinggi ~140 px), jadi subtitlenya harus didorong ke
//   atas. Seri ini TIDAK punya pita itu -- dihapus justru karena syarat nomor
//   6 Kang Dedi melarang teks tambahan selain subtitle. Memakai 210 di sini
//   akan menaruh subtitle menggantung di tengah layar tanpa alasan.
//
//   LEBAR_BUNGKUS 62, bukan 46 seperti di .srt aslinya. Teks dibungkus ulang
//   lebih lebar supaya barisnya lebih SEDIKIT; kalau hurufnya diperbesar tanpa
//   ini, blok 5 baris akan memakan sepertiga layar.
//
// 🪤 .srt DIUBAH DULU JADI .ass: filter "subtitles" memakai kanvas acuan
// bawaan 288 px kalau berkasnya tidak menyebut resolusi, dan .srt memang tidak
// pernah menyebutkannya -- semua angka gaya lalu diskalakan 1080/288 = 3,75x.
// Dengan .ass yang menulis PlayResX/Y sendiri, angkanya jadi piksel sebenarnya.
//
// 🔑 AUDIO DISALIN APA ADANYA (-c:a copy): membakar teks hanya menyentuh
// gambar. Suara Dila yang baru ditempel tidak boleh di-encode ulang.
import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from "node:fs";
import { join, basename } from "node:path";
import { spawnSync } from "node:child_process";
import ffmpegPath from "ffmpeg-static";

const FOLDER = "E:/WebMovie/2-video/8-VIDEO-SUARA-BARU";
const CADANGAN_DIR = join(FOLDER, "_tanpa-subtitle-terbakar");
const KERJA = join(FOLDER, "_bakar");

const LEBAR = 1920, TINGGI = 1080;
const UKURAN_HURUF = Number(process.env.UKURAN_HURUF || 52);
const MARGIN_BAWAH = Number(process.env.MARGIN_BAWAH || 60);
const MARGIN_SISI = Number(process.env.MARGIN_SISI || 60);
const LEBAR_BUNGKUS = Number(process.env.LEBAR_BUNGKUS || 62);
const TEBAL_GARIS = 3;
const PRESET = process.env.PRESET || "medium";

/** Hanya video yang namanya memuat teks ini; kosong = semua. */
const SARING = process.argv[2] || "";

function ff(args, opsi = {}) {
  const r = spawnSync(ffmpegPath, args, { encoding: "utf8", maxBuffer: 80 * 1024 * 1024, ...opsi });
  return { teks: (r.stderr || "") + (r.stdout || ""), status: r.status };
}
function durasi(f) {
  const m = ff(["-hide_banner", "-i", f]).teks.match(/Duration:\s*(\d+):(\d+):([\d.]+)/);
  if (!m) throw new Error(`durasi tidak terbaca: ${f}`);
  return Number(m[1]) * 3600 + Number(m[2]) * 60 + Number(m[3]);
}
const keDetik = (t) => {
  const m = t.match(/(\d+):(\d+):(\d+)[,.](\d+)/);
  return Number(m[1]) * 3600 + Number(m[2]) * 60 + Number(m[3]) + Number(m[4]) / 1000;
};
const jamAss = (d) => {
  const cs = Math.round(d * 100);
  const j = Math.floor(cs / 360000);
  const m = Math.floor((cs % 360000) / 6000);
  const dt = Math.floor((cs % 6000) / 100);
  return `${j}:${String(m).padStart(2, "0")}:${String(dt).padStart(2, "0")}.${String(cs % 100).padStart(2, "0")}`;
};

/** Bungkus ulang pada LEBAR_BUNGKUS huruf, mengabaikan pemenggalan .srt lama. */
function bungkus(teks) {
  const kata = teks.replace(/\s+/g, " ").trim().split(" ");
  const baris = [];
  let b = "";
  for (const k of kata) {
    if (b && (b + " " + k).length > LEBAR_BUNGKUS) { baris.push(b); b = k; } else { b = b ? `${b} ${k}` : k; }
  }
  if (b) baris.push(b);
  return baris;
}

function assDari(srt) {
  const blok = readFileSync(srt, "utf8").replace(/\r/g, "").trim().split(/\n\n+/);
  const baris = [];
  let maksBaris = 0;
  for (const b of blok) {
    const l = b.split("\n");
    const i = l.findIndex((x) => x.includes("-->"));
    if (i < 0) continue;
    const [a, z] = l[i].split("-->").map((x) => x.trim());
    const isi = bungkus(l.slice(i + 1).join(" "));
    if (isi.length > maksBaris) maksBaris = isi.length;
    const teks = isi.join("\\N").replace(/\{/g, "(").replace(/\}/g, ")");
    baris.push(`Dialogue: 0,${jamAss(keDetik(a))},${jamAss(keDetik(z))},Utama,,0,0,0,,${teks}`);
  }
  const isi = [
    "[Script Info]",
    "ScriptType: v4.00+",
    `PlayResX: ${LEBAR}`,
    `PlayResY: ${TINGGI}`,
    "WrapStyle: 0",
    "ScaledBorderAndShadow: yes",
    "",
    "[V4+ Styles]",
    "Format: Name,Fontname,Fontsize,PrimaryColour,SecondaryColour,OutlineColour,BackColour,Bold,Italic,Underline,StrikeOut,ScaleX,ScaleY,Spacing,Angle,BorderStyle,Outline,Shadow,Alignment,MarginL,MarginR,MarginV,Encoding",
    // Alignment 2 = bawah-tengah. BorderStyle 1 = garis tepi + bayangan,
    // bukan kotak penuh, supaya panel di belakangnya tetap terlihat.
    `Style: Utama,Segoe UI,${UKURAN_HURUF},&H00FFFFFF,&H00FFFFFF,&H00000000,&H64000000,-1,0,0,0,100,100,0,0,1,${TEBAL_GARIS},2,2,${MARGIN_SISI},${MARGIN_SISI},${MARGIN_BAWAH},1`,
    "",
    "[Events]",
    "Format: Layer,Start,End,Style,Name,MarginL,MarginR,MarginV,Effect,Text",
    ...baris,
  ].join("\n");
  return { isi, jumlah: baris.length, maksBaris };
}

mkdirSync(CADANGAN_DIR, { recursive: true });
const daftar = readdirSync(FOLDER)
  .filter((f) => f.toLowerCase().endsWith(".mp4"))
  .filter((f) => !SARING || f.includes(SARING))
  .sort();

if (!daftar.length) {
  console.error(`Tidak ada video yang cocok dengan "${SARING}" di ${FOLDER}`);
  process.exit(1);
}

console.log(
  `${daftar.length} video · huruf ${UKURAN_HURUF}px · margin bawah ${MARGIN_BAWAH}px · ` +
    `bungkus ${LEBAR_BUNGKUS} huruf · preset ${PRESET}\n`,
);

const masalah = [];
let jadi = 0;

for (const nama of daftar) {
  const utama = join(FOLDER, nama);
  const cadangan = join(CADANGAN_DIR, nama);
  const srt = join(FOLDER, nama.replace(/\.mp4$/i, ".srt"));

  if (!existsSync(srt)) { masalah.push(`${nama}: .srt tidak ada`); continue; }

  // Sumber HARUS yang belum terbakar. Membakar di atas video yang sudah
  // bersubtitle menghasilkan teks ganda, dan itu tidak bisa dibatalkan.
  const sumber = existsSync(cadangan) ? cadangan : utama;
  const dariCadangan = existsSync(cadangan);

  const { isi, jumlah, maksBaris } = assDari(srt);
  rmSync(KERJA, { recursive: true, force: true });
  mkdirSync(KERJA, { recursive: true });
  // Nama disederhanakan jadi "s.ass" dan ffmpeg dijalankan DARI folder ini:
  // filter ass harus meng-escape ":" drive Windows dan spasi, dan pesan
  // kesalahannya tidak menjelaskan apa pun kalau salah.
  writeFileSync(join(KERJA, "s.ass"), isi, "utf8");
  copyFileSync(sumber, join(KERJA, "masuk.mp4"));

  const mulai = Date.now();
  ff(
    [
      "-y", "-i", "masuk.mp4",
      "-vf", "ass=s.ass",
      "-c:v", "libx264", "-crf", "22", "-preset", PRESET, "-pix_fmt", "yuv420p",
      "-c:a", "copy", "-movflags", "+faststart",
      "hasil.mp4", "-loglevel", "error",
    ],
    { cwd: KERJA },
  );

  const keluaran = join(KERJA, "hasil.mp4");
  if (!existsSync(keluaran)) { masalah.push(`${nama}: gagal membakar`); continue; }

  const dSumber = durasi(sumber);
  const dHasil = durasi(keluaran);
  if (Math.abs(dHasil - dSumber) > 1.0) {
    masalah.push(`${nama}: durasi ${dHasil.toFixed(2)}s menyimpang dari ${dSumber.toFixed(2)}s`);
    continue;
  }

  if (!dariCadangan) copyFileSync(sumber, cadangan);
  copyFileSync(keluaran, utama);
  rmSync(KERJA, { recursive: true, force: true });

  const mb = (statSync(utama).size / 1024 / 1024).toFixed(1);
  const detik = ((Date.now() - mulai) / 1000).toFixed(0);
  console.log(
    `  OK  ${nama.padEnd(34)} ${jumlah} blok · maks ${maksBaris} baris · ${mb} MB · ${detik}s`,
  );
  jadi++;
}

console.log(`\n${jadi} video dibakar. Aslinya disimpan di ${CADANGAN_DIR}`);
if (masalah.length) {
  console.error(`\nBERHENTI: ${masalah.length} masalah.`);
  for (const m of masalah) console.error(`   ${m}`);
  process.exitCode = 1;
}
