// Memotret halaman panel apa adanya, untuk memeriksa dengan MATA apa yang
// benar-benar ada di layar sebelum naskah tutorial menyebutnya.
//
// Dipakai saat daftar sasaran teks saja tidak cukup menjawab -- misalnya
// "kartu status itu punya tombolnya sendiri atau tidak".
import { chromium } from "playwright";
import { readFileSync } from "node:fs";

const KE_PROD_AWAL = (process.env.PERAGA_BASIS || "").toLowerCase() === "prod";
const BASIS = KE_PROD_AWAL
  ? (process.env.DRAMAKU_BASIS_PROD || "https://layarindo.online")
  : (process.env.DRAMAKU_BASIS_SALINAN || "http://localhost:3178");
const JALUR = process.argv[2] || "/admin";
const TUJUAN = process.argv[3] || "potret.png";
const PENUH = process.argv[4] !== "layar";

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

const awal = await konteks.newPage();
await awal.goto(`${BASIS}/login`, { waitUntil: "domcontentloaded", timeout: 120000 });
const jawab = await awal.evaluate(
  async ({ email, password }) => {
    const r = await fetch("/api/auth/login", {
      method: "POST", headers: { "content-type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
    return r.status;
  },
  { email: AKUN.email, password: sandi },
);
if (jawab !== 200) throw new Error(`login gagal HTTP ${jawab}`);
await konteks.addInitScript((u) => {
  try { window.localStorage.setItem("dramaku:user", JSON.stringify(u)); } catch {}
}, { name: AKUN.nama, email: AKUN.email, role: AKUN.peran || "admin" });
await awal.close();

const page = await konteks.newPage();
await page.goto(BASIS + JALUR, { waitUntil: "domcontentloaded", timeout: 120000 });
await page.waitForTimeout(2200);
await page.screenshot({ path: TUJUAN, fullPage: PENUH });
console.log(`potret: ${TUJUAN} (${PENUH ? "seluruh halaman" : "satu layar"}) <- ${BASIS}${JALUR}`);
await peramban.close();
