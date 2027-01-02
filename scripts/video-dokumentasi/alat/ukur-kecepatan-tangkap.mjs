// Mengukur berapa gambar per detik yang SANGGUP ditangkap page.screenshot()
// pada halaman panel, dengan setelan yang dipakai perekam.
//
// KENAPA PERLU DIUKUR: perekam menulis video pada FPS tetap, tetapi yang
// ditulis adalah "gambar terakhir yang berhasil ditangkap". Kalau penangkapan
// jauh lebih lambat daripada FPS video, frame yang sama ditulis berulang --
// videonya tampak beku PADAHAL halamannya berubah. Memperbaiki animasi di
// halaman tidak akan menolong sedikit pun selama batasnya ada di sini.
import { chromium } from "playwright";
import { readFileSync } from "node:fs";

const BASIS = process.env.DRAMAKU_BASIS_SALINAN || "http://localhost:3178";
const JALUR = process.argv[2] || "/admin";
const PUTARAN = Number(process.argv[3] || 25);

const AKUN = { email: "admin@layarindo.com", nama: "Admin Layarindo" };
const sandi = readFileSync("E:/WebMovie/2-video/dramaku-video/.pw-lokal", "utf8").trim();

const peramban = await chromium.launch();

async function ukur(label, { skala, mutu, jenis, penuhLayar }) {
  const konteks = await peramban.newContext({
    viewport: { width: 1280, height: 720 },
    deviceScaleFactor: skala,
    colorScheme: "dark",
    locale: "id-ID",
  });
  const awal = await konteks.newPage();
  await awal.goto(`${BASIS}/login`, { waitUntil: "domcontentloaded", timeout: 120000 });
  const st = await awal.evaluate(
    async ({ email, password }) => {
      const r = await fetch("/api/auth/login", {
        method: "POST", headers: { "content-type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      return r.status;
    },
    { email: AKUN.email, password: sandi },
  );
  if (st !== 200) throw new Error(`login gagal HTTP ${st}`);
  await konteks.addInitScript((u) => {
    try { window.localStorage.setItem("dramaku:user", JSON.stringify(u)); } catch {}
  }, { name: AKUN.nama, email: AKUN.email, role: "admin" });
  await awal.close();

  const page = await konteks.newPage();
  await page.goto(BASIS + JALUR, { waitUntil: "domcontentloaded", timeout: 120000 });
  await page.waitForTimeout(2000);

  const waktu = [];
  for (let i = 0; i < PUTARAN; i++) {
    const t = Date.now();
    await page.screenshot({ type: jenis, quality: jenis === "jpeg" ? mutu : undefined, timeout: 8000, animations: "disabled", fullPage: false });
    waktu.push(Date.now() - t);
  }
  await konteks.close();

  waktu.sort((a, b) => a - b);
  const rata = waktu.reduce((s, x) => s + x, 0) / waktu.length;
  const tengah = waktu[Math.floor(waktu.length / 2)];
  console.log(
    `${label.padEnd(34)} rata ${rata.toFixed(0).padStart(4)} ms · tengah ${String(tengah).padStart(4)} ms ` +
    `· tercepat ${waktu[0]} · terlambat ${waktu[waktu.length - 1]}  =>  ${(1000 / rata).toFixed(1)} gambar/detik`,
  );
  return 1000 / rata;
}

console.log(`halaman ${JALUR} · ${PUTARAN} putaran per setelan\n`);
await ukur("skala 1,5 · jpeg q90  (dipakai)", { skala: 1.5, mutu: 90, jenis: "jpeg" });
await ukur("skala 1,5 · jpeg q70", { skala: 1.5, mutu: 70, jenis: "jpeg" });
await ukur("skala 1,0 · jpeg q90", { skala: 1.0, mutu: 90, jenis: "jpeg" });
await ukur("skala 1,0 · jpeg q70", { skala: 1.0, mutu: 70, jenis: "jpeg" });

await peramban.close();
