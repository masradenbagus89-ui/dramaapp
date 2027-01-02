// Mendaftar elemen yang BENAR-BENAR ada di halaman, lengkap dengan posisinya,
// supaya naskah tutorial bisa menyasar elemen nyata alih-alih menebak namanya.
//
// KENAPA PERLU: langkah yang menunjuk elemen tak-ada tidak menggagalkan
// rekaman -- perekam cuma mencatat "elemen tidak ketemu" lalu lanjut, dan
// hasilnya kursor DIAM di tempat sepanjang kalimat itu. Jadi sasaran wajib
// diperiksa dulu di sini, bukan dikarang dari ingatan soal tampilan panel.
//
// Yang didaftar hanya elemen yang terlihat dan berukuran masuk akal: elemen
// 0 piksel atau selebar seluruh halaman tidak berguna sebagai sasaran kursor.
import { chromium } from "playwright";
import { readFileSync } from "node:fs";

const KE_PROD_AWAL = (process.env.PERAGA_BASIS || "").toLowerCase() === "prod";
const BASIS = KE_PROD_AWAL
  ? (process.env.DRAMAKU_BASIS_PROD || "https://layarindo.online")
  : (process.env.DRAMAKU_BASIS_SALINAN || "http://localhost:3178");
const JALUR = process.argv.slice(2);
if (!JALUR.length) {
  console.error("pakai: node daftar-sasaran-kursor.mjs /admin /profile");
  process.exit(1);
}

// Sasaran boleh diarahkan ke PRODUKSI lewat PERAGA_BASIS=prod. Akun dan
// sandinya ikut berganti: produksi tidak mengenal admin@layarindo.com.
const KE_PROD = KE_PROD_AWAL;

const AKUN = KE_PROD
  ? { email: "admin@dramaku.com", nama: "Admin", peran: "admin" }
  : { email: "admin@layarindo.com", nama: "Admin Layarindo", peran: "admin" };

/** Sandi admin produksi dibaca dari .env.local repo, tidak pernah ditulis ke mana pun. */
function sandiProduksi() {
  const t = readFileSync("E:/WebMovie/1-produksi-github/dramaapp/.env.local", "utf8");
  for (const b of t.split(/\r?\n/)) {
    const m = b.match(/^ADMIN_PASSWORD=(.*)$/);
    if (m) return m[1].trim().replace(/^["']|["']$/g, "");
  }
  throw new Error("ADMIN_PASSWORD tidak ketemu di .env.local repo");
}

const sandi = KE_PROD
  ? sandiProduksi()
  : readFileSync("E:/WebMovie/2-video/dramaku-video/.pw-lokal", "utf8").trim();

const peramban = await chromium.launch();
const konteks = await peramban.newContext({
  viewport: { width: 1280, height: 720 },
  deviceScaleFactor: 1.5,
  colorScheme: "dark",
  locale: "id-ID",
});

// Login sekali, pakai jalur API yang sama dengan perekam.
const halamanLogin = await konteks.newPage();
await halamanLogin.goto(`${BASIS}/login`, { waitUntil: "domcontentloaded", timeout: 120000 });
const jawab = await halamanLogin.evaluate(
  async ({ email, password }) => {
    const r = await fetch("/api/auth/login", {
      method: "POST", headers: { "content-type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
    return { status: r.status, body: (await r.text()).slice(0, 200) };
  },
  { email: AKUN.email, password: sandi },
);
if (jawab.status !== 200) throw new Error(`login gagal HTTP ${jawab.status}: ${jawab.body}`);
await konteks.addInitScript((u) => {
  try { window.localStorage.setItem("dramaku:user", JSON.stringify(u)); } catch {}
}, { name: AKUN.nama, email: AKUN.email, role: AKUN.peran || "admin" });
await halamanLogin.close();

for (const jalur of JALUR) {
  const page = await konteks.newPage();
  await page.goto(BASIS + jalur, { waitUntil: "domcontentloaded", timeout: 120000 });
  await page.waitForTimeout(2200);

  const tinggiHalaman = await page.evaluate(() => document.body.scrollHeight);
  const daftar = await page.evaluate(() => {
    const keluar = [];
    const lihat = (el, jenis, nama) => {
      const k = el.getBoundingClientRect();
      if (k.width < 8 || k.height < 8) return;
      if (k.width > 1260) return; // selebar halaman: bukan sasaran kursor
      const gaya = getComputedStyle(el);
      if (gaya.visibility === "hidden" || gaya.display === "none" || gaya.opacity === "0") return;
      keluar.push({
        jenis,
        nama: nama.replace(/\s+/g, " ").trim().slice(0, 60),
        x: Math.round(k.x + window.scrollX),
        y: Math.round(k.y + window.scrollY),
        w: Math.round(k.width),
        h: Math.round(k.height),
      });
    };
    for (const el of document.querySelectorAll("a")) {
      const t = (el.textContent || "").trim();
      if (t) lihat(el, "tautan", t);
    }
    for (const el of document.querySelectorAll("button")) {
      const t = (el.textContent || "").trim();
      if (t) lihat(el, "tombol", t);
    }
    // Teks pendek tanpa anak: calon sasaran "text=" yang stabil.
    for (const el of document.querySelectorAll("h1,h2,h3,h4,p,span,div,li,label,td,th,small")) {
      if (el.children.length) continue;
      const t = (el.textContent || "").trim();
      if (!t || t.length > 42) continue;
      lihat(el, "text", t);
    }
    return keluar;
  });

  // Satu nama bisa muncul berkali-kali; yang berguna cuma kemunculan pertama,
  // karena cariElemen() juga memakai .first().
  const unik = [];
  const sudah = new Set();
  for (const d of daftar) {
    const kunci = `${d.jenis}|${d.nama}`;
    if (sudah.has(kunci)) continue;
    sudah.add(kunci);
    unik.push(d);
  }

  console.log(`\n########## ${jalur}  (tinggi halaman ${tinggiHalaman}px · ${unik.length} sasaran unik)`);
  for (const d of unik) {
    console.log(`  ${d.jenis.padEnd(6)} y=${String(d.y).padStart(5)} ${d.w}x${d.h}  ${JSON.stringify(d.nama)}`);
  }
  await page.close();
}

await peramban.close();
