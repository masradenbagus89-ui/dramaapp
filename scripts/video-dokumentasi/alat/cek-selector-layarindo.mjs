// Memeriksa apakah SEMUA elemen yang dituju naskah benar-benar ada di halaman,
// tanpa merekam video.
//
// KENAPA terpisah: perekaman 8 episode makan ±30 menit. Kalau satu selector
// salah, kegagalannya baru ketahuan di ujung dan seluruh waktu itu terbuang.
// Pemeriksaan ini berjalan dalam hitungan detik.
import { chromium } from "playwright";
import { readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { cariElemen } from "./aksi.mjs";

const AKAR = dirname(dirname(new URL(import.meta.url).pathname.slice(1)));
const BASIS = {
  utama: process.env.DRAMAKU_BASIS || "http://localhost:3177",
  salinan: process.env.DRAMAKU_BASIS_SALINAN || "http://localhost:3178",
  slide: process.env.DRAMAKU_BASIS_SLIDE || "http://127.0.0.1:3192",
  prod: process.env.DRAMAKU_BASIS_PROD || "https://layarindo.online",
};
const AKUN = {
  admin: { email: "admin@layarindo.com", nama: "Admin Layarindo" },
  adminProd: { email: "admin@dramaku.com", nama: "Admin" },
  viewer: { email: "penonton.peraga@contoh.test", nama: "Penonton Peraga" },
};

const bacaJson = (n) => JSON.parse(readFileSync(join(AKAR, n), "utf8").replace(/^﻿/, ""));
const naskah = bacaJson(process.argv[2] || "naskah-layarindo.json");
const sandiLokal = readFileSync(join(AKAR, ".pw-lokal"), "utf8").trim();
function sandiProduksi() {
  const t = readFileSync("E:/WebMovie/1-produksi-github/dramaapp/.env.local", "utf8");
  for (const b of t.split(/\r?\n/)) {
    const m = b.match(/^ADMIN_PASSWORD=(.*)$/);
    if (m) return m[1].trim().replace(/^["']|["']$/g, "");
  }
  throw new Error("ADMIN_PASSWORD tidak ketemu");
}
const sandiUntuk = (peran) => (peran === "adminProd" ? sandiProduksi() : sandiLokal);

async function ambilCookie(peramban, basis, peran) {
  const konteks = await peramban.newContext();
  const page = await konteks.newPage();
  await page.goto(basis + "/login", { waitUntil: "domcontentloaded", timeout: 120000 });
  const jawab = await page.evaluate(
    async ({ email, password }) => {
      const r = await fetch("/api/auth/login", {
        method: "POST", headers: { "content-type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      return r.status;
    },
    { email: AKUN[peran].email, password: sandiUntuk(peran) },
  );
  if (jawab !== 200) throw new Error(`login ${peran} gagal (HTTP ${jawab})`);
  const cookies = await konteks.cookies();
  await konteks.close();
  return cookies;
}

const peramban = await chromium.launch();
let gagal = 0;
let diperiksa = 0;

for (const ep of naskah.episode) {
  const basis = BASIS[ep.basis || "salinan"];
  const cookies = ep.login ? await ambilCookie(peramban, basis, ep.login) : null;
  const konteks = await peramban.newContext({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1.5, colorScheme: "dark" });
  if (cookies) await konteks.addCookies(cookies);
  if (ep.login) {
    await konteks.addInitScript((u) => {
      try { window.localStorage.setItem("dramaku:user", JSON.stringify(u)); } catch {}
    }, { name: AKUN[ep.login].nama, email: AKUN[ep.login].email, role: ep.login });
  }
  const page = await konteks.newPage();
  let urlKini = null;
  const rusak = [];

  for (let i = 0; i < ep.adegan.length; i++) {
    const a = ep.adegan[i];
    // Alamat dasar boleh ditimpa per adegan — sama seperti di perekam.
    const alamatPenuh = BASIS[a.basis || ep.basis || "salinan"] + a.url;
    if (a.url && alamatPenuh !== urlKini) {
      await page.goto(alamatPenuh, { waitUntil: "domcontentloaded", timeout: 120000 });
      await page.waitForTimeout(ep.login ? 2200 : 1600);
      urlKini = alamatPenuh;
    }
    for (const l of a.langkah ?? []) {
      if (!l.target) continue;
      diperiksa++;
      // 🪤 ADA DI DOM != BISA DISOROT. Versi pertama cuma menghitung .count(),
      // dan itu meloloskan elemen yang ada tapi TERSEMBUNYI. Halaman /admin
      // merender semua bagiannya sekaligus dan hash-nya hanya memilih mana
      // yang ditampilkan, jadi `text=Kategori` cocok ke label form Tambah
      // Drama yang sedang disembunyikan. Saat merekam, sorot() butuh
      // boundingBox; elemen tersembunyi tidak punya, jadi kursornya DIAM
      // sepanjang kalimat itu -- persis cacat yang gerbang ini seharusnya
      // cegah. Terbukti 2 Jan 2027: gerbang hijau, rekaman tetap melaporkan
      // "elemen tidak ketemu".
      const el = cariElemen(page, l.target);
      const kotak = await el.boundingBox({ timeout: 4000 }).catch(() => null);
      if (!kotak) {
        const adaDiDom = await el.count().then((n) => n > 0).catch(() => false);
        rusak.push(
          `adegan ${i + 1}: ${l.jenis} -> ${l.target}` +
            (adaDiDom ? "  (ADA di DOM tapi TIDAK TERLIHAT)" : "  (tidak ada sama sekali)"),
        );
        gagal++;
      }
    }
  }
  await konteks.close();
  console.log(
    rusak.length
      ? `[GAGAL] EP${ep.no} ${ep.judul}\n        ${rusak.join("\n        ")}`
      : `[OK]    EP${ep.no} ${ep.judul}`,
  );
}

await peramban.close();
console.log(`\n${diperiksa} target diperiksa · ${gagal} tidak ketemu`);
process.exit(gagal ? 1 : 0);
