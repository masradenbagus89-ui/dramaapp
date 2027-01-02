// Merekam satu berkas video per EPISODE tutorial.
//
// Bedanya dengan rekam.mjs (demo lama): tiap adegan di sini bisa menjalankan
// langkah nyata di halaman — mengklik tombol, mengetik ke field, menyorot
// bagian yang sedang dibicarakan — bukan cuma menggulir. Tutorial yang hanya
// menampilkan layar diam tidak mengajarkan cara memakainya.
//
// Tiap episode dibagi tiga babak yang ditandai di layar: TUTORIAL, PROBLEM,
// SOLUSI. Babak ditulis di field `babak` tiap adegan.
//
// PAGAR: seluruh episode admin direkam dari SALINAN project yang jalan tanpa
// SUPABASE_URL dan SUPABASE_SERVICE_ROLE_KEY, jadi klik "Simpan"/"Hapus" di
// sini menulis ke data/*.json milik salinan — database produksi tidak mungkin
// tersentuh. Lihat salinan-app/.env.local.
import { chromium } from "playwright";
import { readFileSync, writeFileSync, mkdirSync, renameSync, existsSync, unlinkSync } from "node:fs";
import { join, dirname } from "node:path";
import { spawn } from "node:child_process";
import ffmpegPath from "ffmpeg-static";
import { jalankanLangkah, tidur, cariElemen } from "./aksi.mjs";

const AKAR = dirname(dirname(new URL(import.meta.url).pathname.slice(1)));
const BASIS = {
  utama: process.env.DRAMAKU_BASIS || "http://localhost:3177",
  salinan: process.env.DRAMAKU_BASIS_SALINAN || "http://localhost:3178",
  slide: process.env.DRAMAKU_BASIS_SLIDE || "http://127.0.0.1:3192",
  prod: process.env.DRAMAKU_BASIS_PROD || "https://layarindo.online",
};
// 🔑 KENAPA 1280x720 DIKALI 1,5 — bukan 1920x1080 polos.
// Keluhan "tulisan di video tidak jelas" bukan soal bitrate: panel admin
// memakai huruf 12-13 px, dan videonya ditonton di jendela selebar ~1.200 px,
// jadi hurufnya menyusut jadi ~8 px. Diuji berdampingan: menangkap dengan
// viewport 1280x720 + deviceScaleFactor 1,5 menghasilkan gambar 1920x1080 yang
// SAMA besarnya, tapi seluruh UI 1,5x lebih besar — dan masih terbaca sesudah
// dikecilkan ke 1.220 px. Menaikkan bitrate tidak menolong sama sekali di sini.
const LEBAR = 1280;
const TINGGI = 720;
const SKALA = 1.5; // gambar akhir tetap 1920x1080

const AKUN = {
  admin: { email: "admin@layarindo.com", nama: "Admin Layarindo" },
  // `peran` WAJIB ada di sini. Penanda sesi di browser diisi dari nilai ini,
  // dan aplikasi hanya mengenali "admin" / "viewer" (lib/auth.ts): mengisinya
  // dengan nama kunci akun ("adminProd") membuat halaman menampilkan bilah
  // merah "sesinya masih penonton" di sepanjang rekaman.
  adminProd: { email: "admin@dramaku.com", nama: "Admin", peran: "admin" },
  viewer: { email: "penonton.peraga@contoh.test", nama: "Penonton Peraga" },
};

/**
 * Dipasang lewat addInitScript supaya panahnya ikut tertanam di tiap halaman
 * baru -- termasuk sesudah berpindah alamat, saat seluruh isi halaman diganti.
 */
const SKRIP_KURSOR = () => {
  const pasang = () => {
    if (document.getElementById("kursor-peraga")) return;
    const el = document.createElement("div");
    el.id = "kursor-peraga";
    el.style.cssText = [
      "position:fixed", "left:0", "top:0", "z-index:2147483646",
      "pointer-events:none", "width:20px", "height:20px",
      // TANPA `transition`: penangkap frame memakai animations:"disabled",
      // yang melompatkan transisi ke keadaan akhir -- kursor yang digerakkan
      // lewat CSS tidak akan pernah terlihat melintas, cuma pindah mendadak.
      // Perpindahannya digerakkan dari JS di gerakKursorKe().
      "transform:translate(520px,300px)",
      "filter:drop-shadow(0 2px 3px rgba(0,0,0,.55))",
    ].join(";");
    el.innerHTML =
      '<svg width="20" height="20" viewBox="0 0 24 24">' +
      '<path d="M5 2.5 19.5 12 12.6 13.3 9.9 20z" fill="#ffffff" stroke="#111" stroke-width="1.4" stroke-linejoin="round"/>' +
      '</svg>';
    document.documentElement.appendChild(el);
    // Posisi terakhir disimpan supaya gerakan berikutnya bisa diinterpolasi
    // dari tempat kursor sekarang, bukan dari nol.
    window.__posKursor = { x: 520, y: 300 };
  };
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", pasang);
    else pasang();
};

const WARNA_BABAK = {
  PEMBUKA: "#e5e7eb",
  TUTORIAL: "#fbbf24",
  TEKNIS: "#60a5fa",
  PROBLEM: "#f87171",
  SOLUSI: "#4ade80",
};

const bacaJson = (n) => JSON.parse(readFileSync(join(AKAR, n), "utf8").replace(/^﻿/, ""));
const naskah = bacaJson(process.argv[3] || "naskah-layarindo.json");
// Berkas durasi boleh ditimpa lewat BERKAS_DURASI supaya satu episode bisa
// direkam ulang dengan kumpulan suara lain tanpa mengganggu episode lain yang
// masih memakai durasi-layarindo.json.
const durasi = bacaJson(process.env.BERKAS_DURASI || "durasi-layarindo.json");
const sandiLokal = readFileSync(join(AKAR, ".pw-lokal"), "utf8").trim();
function sandiProduksi() {
  const t = readFileSync("E:/WebMovie/1-produksi-github/dramaapp/.env.local", "utf8");
  for (const b of t.split(/\r?\n/)) {
    const m = b.match(/^ADMIN_PASSWORD=(.*)$/);
    if (m) return m[1].trim().replace(/^["']|["']$/g, "");
  }
  throw new Error("ADMIN_PASSWORD tidak ketemu di .env.local");
}
const sandiUntuk = (peran) => (peran === "adminProd" ? sandiProduksi() : sandiLokal);

/** Teks naskah + label babak di bagian bawah layar. */
/** Buramkan elemen yang memuat potongan teks tertentu (mis. baris akun). */
async function samarkan(page, daftar) {
  if (!daftar || !daftar.length) return;
  await page.evaluate((teks) => {
    for (const el of document.querySelectorAll("p,span,div,li,td,small")) {
      const isi = (el.textContent || "").trim();
      if (!isi || isi.length > 200) continue;
      if (el.children.length) continue;
      if (teks.some((t) => isi.includes(t))) {
        el.style.filter = "blur(7px)";
        el.style.userSelect = "none";
      }
    }
  }, daftar);
}

/** Geser panah kursor ke tengah elemen sasaran, lalu beri jeda singkat. */
async function gerakKursorKe(page, target, { klik = false } = {}) {
  if (!target) return;
  let kotak = null;
  try {
    const el = cariElemen(page, target);
    await el.scrollIntoViewIfNeeded({ timeout: 4000 }).catch(() => {});
    kotak = await el.boundingBox({ timeout: 4000 });
  } catch {
    return; // elemen tidak ketemu -- langkahnya sendiri yang akan melaporkan
  }
  if (!kotak) return;
  const x = Math.round(kotak.x + Math.min(kotak.width / 2, 120));
  const y = Math.round(kotak.y + kotak.height / 2);

  // Perpindahan digambar sendiri, 18 langkah, supaya penonton melihat kursor
  // MELINTAS ke sasarannya. Diserahkan ke CSS transition, gerakan ini hilang
  // sama sekali dari rekaman (lihat catatan di napasSorotan).
  const LANGKAH = 18;
  for (let i = 1; i <= LANGKAH; i++) {
    await page.evaluate(({ x, y, maju }) => {
      const el = document.getElementById("kursor-peraga");
      if (!el) return;
      const p = window.__posKursor || { x: 520, y: 300 };
      // Pelan di awal, pelan di akhir -- gerakan linier terbaca seperti mesin.
      const e = maju < 0.5 ? 2 * maju * maju : 1 - Math.pow(-2 * maju + 2, 2) / 2;
      const kx = p.x + (x - p.x) * e;
      const ky = p.y + (y - p.y) * e;
      el.style.transform = `translate(${kx.toFixed(2)}px, ${ky.toFixed(2)}px)`;
      if (maju >= 1) window.__posKursor = { x, y };
    }, { x, y, maju: i / LANGKAH });
    await tidur(26);
  }

  await page.evaluate(({ x, y, klik }) => {
    const el = document.getElementById("kursor-peraga");
    if (!el) return;
    el.style.transform = `translate(${x}px, ${y}px)`;
    window.__posKursor = { x, y };
    if (klik) {
      // lingkaran denyut kecil, supaya 'ditekan' terlihat bukan cuma 'lewat'
      const d = document.createElement("div");
      d.style.cssText = [
        "position:fixed", "left:" + (x - 12) + "px", "top:" + (y - 12) + "px",
        "width:24px", "height:24px", "border-radius:50%",
        "border:3px solid rgba(251,191,36,.95)", "z-index:2147483645",
        "pointer-events:none", "transition:transform .5s ease-out, opacity .5s ease-out",
      ].join(";");
      document.documentElement.appendChild(d);
      requestAnimationFrame(() => { d.style.transform = "scale(1.9)"; d.style.opacity = "0"; });
      setTimeout(() => d.remove(), 700);
    }
  }, { x, y, klik });
  await tidur(klik ? 260 : 140);
}

async function pasangTeks(page, { teks, episode, judulEpisode, babak }) {
  if (!teks) {
    await page.evaluate(() => document.getElementById("lapisan-naskah")?.remove());
    return;
  }
  await page.evaluate(
    ({ teks, episode, judulEpisode, babak, warna }) => {
      document.getElementById("lapisan-naskah")?.remove();
      const bungkus = document.createElement("div");
      bungkus.id = "lapisan-naskah";
      bungkus.style.cssText = [
        "position:fixed", "left:0", "right:0", "bottom:0", "z-index:2147483645",
        "pointer-events:none", "font-family:Segoe UI,system-ui,sans-serif",
        "padding:16px 32px 20px",
        "background:linear-gradient(to top,rgba(0,0,0,.94) 0%,rgba(0,0,0,.8) 62%,rgba(0,0,0,0) 100%)",
      ].join(";");

      const baris = document.createElement("div");
      baris.style.cssText = "display:flex;align-items:center;gap:8px;margin-bottom:7px";

      const lencana = document.createElement("span");
      lencana.textContent = babak;
      lencana.style.cssText = [
        `background:${warna}`, "color:#000", "font-size:10px", "font-weight:800",
        "letter-spacing:.14em", "padding:3px 8px", "border-radius:6px",
      ].join(";");

      const label = document.createElement("span");
      label.textContent = `LAYARINDO — ${judulEpisode}`;
      label.style.cssText = [
        "font-size:10px", "font-weight:700", "letter-spacing:.14em",
        "text-transform:uppercase", "color:#d4d4d8",
      ].join(";");

      baris.append(lencana, label);

      const isi = document.createElement("div");
      isi.textContent = teks;
      isi.style.cssText = [
        "font-size:22px", "font-weight:700", "line-height:1.3", "color:#fff",
        "text-shadow:0 2px 14px rgba(0,0,0,.95)", "max-width:1080px",
      ].join(";");

      bungkus.append(baris, isi);
      document.body.appendChild(bungkus);
    },
    { teks, episode, judulEpisode, babak, warna: WARNA_BABAK[babak] || "#fbbf24" },
  );
}

async function ambilCookie(peramban, basis, peran) {
  const akun = AKUN[peran];
  const konteks = await peramban.newContext();
  const page = await konteks.newPage();
  await page.goto(basis + "/login", { waitUntil: "domcontentloaded", timeout: 120000 });
  if (peran === "viewer") {
    await page.evaluate(
      async ({ nama, email, password }) => {
        try {
          await fetch("/api/auth/register", {
            method: "POST", headers: { "content-type": "application/json" },
            body: JSON.stringify({ name: nama, email, password }),
          });
        } catch {}
      },
      { ...akun, password: sandiUntuk(peran) },
    );
  }
  const jawab = await page.evaluate(
    async ({ email, password }) => {
      const r = await fetch("/api/auth/login", {
        method: "POST", headers: { "content-type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      return { status: r.status, body: await r.text() };
    },
    { email: akun.email, password: sandiUntuk(peran) },
  );
  if (jawab.status !== 200) {
    throw new Error(`login ${peran} gagal (HTTP ${jawab.status}): ${jawab.body.slice(0, 160)}`);
  }
  const cookies = await konteks.cookies();
  await konteks.close();
  console.log(`  login ${peran} OK`);
  return cookies;
}

const folderVideo = join(AKAR, "zz-rekaman-layarindo");
mkdirSync(folderVideo, { recursive: true });

const hanya = process.argv[2] && process.argv[2] !== "semua" ? Number(process.argv[2]) : null;
const peramban = await chromium.launch();
const hasil = [];
const masalah = [];

for (const ep of naskah.episode) {
  if (hanya && ep.no !== hanya) continue;

  const basis = BASIS[ep.basis || "salinan"];
  console.log(`\n=== EPISODE ${ep.no}: ${ep.judul} ===`);
  console.log(`  server: ${basis}${ep.login ? ` · login ${ep.login}` : ""}`);

  const cookies = ep.login ? await ambilCookie(peramban, basis, ep.login) : null;

  const konteks = await peramban.newContext({
    viewport: { width: LEBAR, height: TINGGI },
    deviceScaleFactor: SKALA,
    colorScheme: "dark",
    locale: "id-ID",
  });
  // `loginMulaiAdegan` menunda pemasangan sesi sampai adegan ke-N. Dipakai saat
  // tutorial perlu MEMPERLIHATKAN keadaan belum-login lebih dulu — halaman depan
  // menampilkan tombol "Masuk" hanya untuk tamu; begitu sesi terpasang tombol itu
  // berganti jadi nama akun, dan langkah yang mengkliknya tidak akan ketemu.
  await konteks.addInitScript(SKRIP_KURSOR);
  const tundaLogin = ep.loginMulaiAdegan ?? 1;
  const pasangSesi = async () => {
    if (!ep.login) return;
    if (cookies) await konteks.addCookies(cookies);
    await konteks.addInitScript((u) => {
      try { window.localStorage.setItem("dramaku:user", JSON.stringify(u)); } catch {}
    }, {
      name: AKUN[ep.login].nama,
      email: AKUN[ep.login].email,
      role: AKUN[ep.login].peran ?? ep.login,
    });
  };
  if (tundaLogin <= 1) await pasangSesi();

  const page = await konteks.newPage();
  const t0 = Date.now();

  // ---- penangkap frame: screenshot -> ffmpeg ----
  // 12 fps cukup untuk layar yang sebagian besar diam, tapi membuat gerakan
  // kursor terlihat patah-patah. Episode yang kursornya bergerak terus direkam
  // dengan FPS_REKAM=15 (batas nyata penangkapan ~13 gambar/detik pada skala
  // 1,5 -- di atas itu frame cuma diduplikasi). Default dibiarkan 12 supaya
  // episode lama yang sudah disetujui tidak berubah hasilnya.
  const FPS = Number(process.env.FPS_REKAM || 12);
  const berkasVideo = join(folderVideo, `${ep.slug}.mp4`);
  if (existsSync(berkasVideo)) unlinkSync(berkasVideo);
  const ff = spawn(ffmpegPath, [
    "-y", "-hide_banner", "-loglevel", "error",
    "-f", "image2pipe", "-vcodec", "mjpeg", "-framerate", String(FPS), "-i", "pipe:0",
    "-c:v", "libx264", "-preset", "slow", "-crf", "18", "-pix_fmt", "yuv420p",
    berkasVideo,
  ]);
  ff.stderr.on("data", () => {});
  let frameDitulis = 0;
  let menangkap = true;

  // 🪤 KENAPA PENANGKAP DAN PENULIS DIPISAH (bug 1 Des 2026, adegan 1 HILANG).
  // Versi pertama menangkap lalu menulis di SATU loop. `page.screenshot()`
  // menunggu halaman tenang, dan pada halaman katalog yang berat satu panggilan
  // bisa menggantung belasan detik. Selama itu NOL frame ditulis, lalu seluruh
  // jeda diisi mundur memakai frame yang baru tertangkap -- yang isinya sudah
  // adegan BERIKUTNYA. Hasilnya adegan pertama (14 detik) lenyap dari video
  // padahal jumlah frame totalnya terlihat benar, jadi tidak ketahuan dari log.
  // Sekarang: penulis jalan sendiri mengikuti jam dinding dan selalu punya
  // frame untuk ditulis; penangkap cuma memperbarui `bufTerakhir`.
  let bufTerakhir = await page.screenshot({ type: "jpeg", quality: 90 });

  const penulis = (async () => {
    while (menangkap) {
      const target = Math.round(((Date.now() - t0) / 1000) * FPS);
      while (frameDitulis < target) {
        if (!ff.stdin.write(bufTerakhir)) await new Promise((r) => ff.stdin.once("drain", r));
        frameDitulis++;
      }
      await tidur(1000 / FPS / 2);
    }
  })();

  const penangkap = (async () => {
    while (menangkap) {
      try {
        // jpeg q90: jauh lebih cepat dari png, detail teks masih utuh.
        // `timeout` + `animations: disabled` wajib: tanpa itu satu panggilan
        // bisa menggantung menunggu animasi/pemuatan selesai.
        bufTerakhir = await page.screenshot({
          type: "jpeg",
          quality: 90,
          timeout: 4000,
          animations: "disabled",
        });
      } catch {
        // gagal/timeout -- frame terakhir tetap dipakai, tidak ada yang bolong
      }
      await tidur(20);
    }
  })();
  const penanda = [];
  let urlKini = null;

  for (let i = 0; i < ep.adegan.length; i++) {
    const adegan = ep.adegan[i];
    const d = durasi.find((x) => x.episode === ep.slug && x.urutan === i + 1);
    if (!d) throw new Error(`durasi tidak ada untuk ${ep.slug} adegan ${i + 1}`);

    // Sesi dipasang tepat sebelum adegan yang membutuhkannya, lalu halaman
    // dipaksa dibuka ulang supaya keadaan barunya benar-benar tergambar.
    if (ep.login && tundaLogin > 1 && i + 1 === tundaLogin) {
      await pasangSesi();
      urlKini = null;
      console.log(`  (sesi ${ep.login} dipasang mulai adegan ${tundaLogin})`);
    }

    // Halaman hanya dibuka ulang kalau alamatnya berganti — tutorial yang
    // memuat ulang halaman tiap kalimat akan membuang keadaan form yang baru
    // saja diisi di adegan sebelumnya.
    // Alamat dasar boleh ditimpa PER ADEGAN. Dipakai supaya kartu judul (server
    // slide) bisa berada di video yang sama dengan isinya (panel admin) tanpa
    // memecah video jadi dua episode lalu menyambungnya lagi.
    const basisAdegan = BASIS[adegan.basis || ep.basis || "salinan"];
    const alamatPenuh = basisAdegan + adegan.url;
    if (adegan.url && alamatPenuh !== urlKini) {
      await page.goto(alamatPenuh, { waitUntil: "domcontentloaded", timeout: 120000 });
      await page.waitForTimeout(ep.login ? 1900 : 1300);
      urlKini = alamatPenuh;
    }

    await samarkan(page, adegan.samar);
    await pasangTeks(page, {
      teks: adegan.layar,
      episode: ep.no,
      judulEpisode: ep.judul,
      babak: adegan.babak || "TUTORIAL",
    });

    const msMulai = Date.now() - t0;
    penanda.push({ urutan: i + 1, wav: d.berkas, msMulai, detikNarasi: d.detik });

    // Langkah dijalankan SELAMA narasi berbunyi. Sisa waktu narasi ditunggu
    // sesudahnya supaya kalimatnya tidak terpotong pergantian adegan.
    const batasNarasi = d.detik * 1000 + (adegan.ekstra ?? 0.4) * 1000;
    const mulaiLangkah = Date.now();
    for (const langkah of adegan.langkah ?? [{ jenis: "diam", detik: 1 }]) {
      await gerakKursorKe(page, langkah.target, { klik: langkah.jenis === "klik" });
      const ok = await jalankanLangkah(page, langkah);
      if (!ok) {
        const pesan = `EP${ep.no} adegan ${i + 1}: elemen tidak ketemu -> ${langkah.jenis} ${langkah.target ?? ""}`;
        console.log(`  ⚠ ${pesan}`);
        masalah.push(pesan);
      }
      if (Date.now() - mulaiLangkah > batasNarasi) break;
    }
    const sisa = batasNarasi - (Date.now() - mulaiLangkah);
    if (sisa > 0) await tidur(sisa);

    console.log(`  adegan ${i + 1} [${adegan.babak || "TUTORIAL"}] ${(d.detik).toFixed(1)}s`);
  }

  menangkap = false;
  await Promise.all([penangkap, penulis]);
  // Isi sisa slot terakhir supaya panjang video = waktu nyata, bukan terpotong
  // di tengah frame.
  const targetAkhir = Math.round(((Date.now() - t0) / 1000) * FPS);
  while (frameDitulis < targetAkhir) {
    if (!ff.stdin.write(bufTerakhir)) await new Promise((r) => ff.stdin.once("drain", r));
    frameDitulis++;
  }
  ff.stdin.end();
  await new Promise((r) => ff.on("close", r));
  await konteks.close();

  const tujuan = berkasVideo;
  console.log(`  frame ditulis: ${frameDitulis} (${(frameDitulis / FPS).toFixed(1)}s pada ${FPS} fps)`);
  writeFileSync(
    join(folderVideo, `${ep.slug}.penanda.json`),
    JSON.stringify({ modul: ep.slug, video: tujuan, penanda }, null, 2),
  );

  const total = penanda.reduce((s, p) => s + p.detikNarasi, 0);
  hasil.push({ slug: ep.slug, detik: total });
  console.log(`  -> ${tujuan}`);
}

await peramban.close();

console.log("\n=== REKAMAN EPISODE SELESAI ===");
for (const h of hasil) console.log(`${h.slug.padEnd(34)} narasi ${h.detik.toFixed(1)}s`);
if (masalah.length) {
  console.log(`\n⚠ ${masalah.length} langkah TIDAK berjalan (elemen tidak ketemu):`);
  for (const m of masalah) console.log(`   ${m}`);
  process.exitCode = 1;
} else {
  console.log("\nSemua langkah tutorial berjalan.");
}
