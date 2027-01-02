// Gerakan yang bisa dilakukan perekam di dalam halaman.
//
// KENAPA dipisah dari rekam.mjs: dipakai dua skrip (perekam dan pemeriksa),
// dan menyalinnya di dua tempat berarti satu diperbaiki yang lain tertinggal.
//
// KENAPA ada penunjuk & sorotan buatan: rekaman Playwright TIDAK menggambar
// kursor mouse. Tanpa penanda, tutorial yang mengklik tombol terlihat seperti
// layar berubah sendiri — penonton tidak tahu apa yang ditekan.

export const tidur = (ms) => new Promise((r) => setTimeout(r, ms));

/** Mengubah "text=Simpan drama" jadi locator Playwright yang tepat. */
export function cariElemen(page, target) {
  if (target.startsWith("text=")) {
    return page.getByText(target.slice(5), { exact: false }).first();
  }
  if (target.startsWith("tombol=")) {
    return page.getByRole("button", { name: target.slice(7) }).first();
  }
  if (target.startsWith("tautan=")) {
    return page.getByRole("link", { name: target.slice(7) }).first();
  }
  return page.locator(target).first();
}

/** Menggambar bingkai kuning berdenyut di sekeliling elemen yang sedang dibicarakan. */
export async function sorot(page, target, { nomor = null } = {}) {
  const el = cariElemen(page, target);
  await el.scrollIntoViewIfNeeded({ timeout: 8000 }).catch(() => {});
  const kotak = await el.boundingBox().catch(() => null);
  if (!kotak) return false;
  await page.evaluate(
    ({ kotak, nomor }) => {
      document.getElementById("sorotan-tutorial")?.remove();
      const b = document.createElement("div");
      b.id = "sorotan-tutorial";
      b.style.cssText = [
        "position:fixed", `left:${kotak.x - 6}px`, `top:${kotak.y - 6}px`,
        `width:${kotak.width + 12}px`, `height:${kotak.height + 12}px`,
        "border:3px solid #fbbf24", "border-radius:10px", "z-index:2147483646",
        "pointer-events:none", "box-shadow:0 0 0 4px rgba(251,191,36,.25),0 0 22px rgba(251,191,36,.55)",
        "transition:all .25s ease",
      ].join(";");
      if (nomor !== null) {
        const t = document.createElement("div");
        t.textContent = String(nomor);
        t.style.cssText = [
          "position:absolute", "left:-14px", "top:-14px", "width:30px", "height:30px",
          "border-radius:999px", "background:#fbbf24", "color:#000",
          "font:700 17px/30px Segoe UI,system-ui,sans-serif", "text-align:center",
          "box-shadow:0 2px 8px rgba(0,0,0,.6)",
        ].join(";");
        b.appendChild(t);
      }
      document.body.appendChild(b);
    },
    { kotak, nomor },
  );
  return true;
}

/**
 * Menahan sorotan selama `ms` SAMBIL tetap menggerakkan layar.
 *
 * KENAPA TIDAK CUKUP `tidur()` SAJA (terukur, bukan dugaan). Penangkap frame
 * memanggil page.screenshot({ animations: "disabled" }), yang mematikan CSS
 * animation DAN transition lalu melompatkannya ke keadaan akhir. Artinya semua
 * gerakan yang diserahkan ke CSS -- termasuk transisi kursor .45s -- TIDAK
 * PERNAH tertangkap: yang terekam hanya posisi awal lalu posisi akhir.
 * Digabung dengan tidur diam selama kalimat dibacakan, hasilnya cuma 51 gambar
 * berbeda dalam video 2 menit, dan tutorialnya terbaca sebagai screenshot
 * bersuara -- persis yang ditolak 5 Okt 2026.
 *
 * Karena itu gerakan di sini digerakkan dari JavaScript langkah demi langkah:
 * tiap ~110 ms style-nya diubah sendiri, sehingga tiap frame menangkap gambar
 * yang memang berbeda. Halo sorotan yang bernapas juga persis yang diminta
 * ("kotak yang bergerak"), dan kursornya ikut bergeser halus supaya tidak
 * terlihat mati di tempat.
 */
export async function napasSorotan(page, ms) {
  const PERIODE = 110;
  const n = Math.max(1, Math.round(ms / PERIODE));
  for (let i = 0; i < n; i++) {
    await page.evaluate((fase) => {
      const t = Math.sin(fase) * 0.5 + 0.5; // 0..1
      const b = document.getElementById("sorotan-tutorial");
      if (b) {
        const halo = 4 + t * 7;
        const pendar = 18 + t * 16;
        b.style.boxShadow =
          `0 0 0 ${halo.toFixed(2)}px rgba(251,191,36,${(0.18 + t * 0.16).toFixed(3)}),` +
          `0 0 ${pendar.toFixed(0)}px rgba(251,191,36,${(0.45 + t * 0.25).toFixed(3)})`;
      }
      // Kursor ikut bergeser beberapa piksel: mouse yang benar-benar diam
      // terbaca seperti gambar tempel, bukan orang yang sedang menunjuk.
      const k = document.getElementById("kursor-peraga");
      const p = window.__posKursor;
      if (k && p) {
        const dx = Math.cos(fase * 0.7) * 3.5;
        const dy = Math.sin(fase * 1.1) * 2.5;
        k.style.transform = `translate(${(p.x + dx).toFixed(2)}px, ${(p.y + dy).toFixed(2)}px)`;
      }
    }, (i / Math.max(1, n)) * Math.PI * 6);
    await tidur(PERIODE);
  }
}

export async function hapusSorotan(page) {
  await page.evaluate(() => document.getElementById("sorotan-tutorial")?.remove());
}

/** Penunjuk bulat yang mengecil di titik klik, supaya tekanan tombol terlihat. */
async function tandaiKlik(page, x, y) {
  await page.evaluate(
    ({ x, y }) => {
      const d = document.createElement("div");
      d.style.cssText = [
        "position:fixed", `left:${x - 22}px`, `top:${y - 22}px`,
        "width:44px", "height:44px", "border-radius:999px",
        "border:3px solid #fbbf24", "background:rgba(251,191,36,.3)",
        "z-index:2147483647", "pointer-events:none",
        "transition:transform .45s ease,opacity .45s ease",
      ].join(";");
      document.body.appendChild(d);
      requestAnimationFrame(() => {
        d.style.transform = "scale(.35)";
        d.style.opacity = "0";
      });
      setTimeout(() => d.remove(), 700);
    },
    { x, y },
  );
}

/** Menjalankan satu langkah. Mengembalikan false kalau elemennya tidak ketemu,
 *  supaya pemanggil bisa melaporkannya alih-alih diam-diam melewatkan langkah. */
export async function jalankanLangkah(page, langkah) {
  const { jenis } = langkah;

  if (jenis === "diam") {
    await tidur((langkah.detik ?? 1) * 1000);
    return true;
  }

  if (jenis === "gulir") {
    const LANGKAH = 26;
    const ms = (langkah.detik ?? 1.6) * 1000;
    for (let i = 1; i <= LANGKAH; i++) {
      await page.evaluate(
        ({ f, i, n }) => {
          const maks = document.body.scrollHeight - window.innerHeight;
          if (maks <= 0) return;
          const awal = window.scrollY;
          window.scrollTo(0, awal + (maks * f - awal) * (i / n));
        },
        { f: langkah.sampai ?? 0.4, i, n: LANGKAH },
      );
      await tidur(ms / LANGKAH);
    }
    return true;
  }

  if (jenis === "sorot") {
    const ok = await sorot(page, langkah.target, { nomor: langkah.nomor ?? null });
    await napasSorotan(page, (langkah.detik ?? 1.5) * 1000);
    return ok;
  }

  if (jenis === "lepas-sorot") {
    await hapusSorotan(page);
    await tidur((langkah.detik ?? 0.2) * 1000);
    return true;
  }

  if (jenis === "klik") {
    const el = cariElemen(page, langkah.target);
    await el.scrollIntoViewIfNeeded({ timeout: 8000 }).catch(() => {});
    const kotak = await el.boundingBox().catch(() => null);
    if (!kotak) return false;
    await sorot(page, langkah.target);
    await tidur(600);
    await tandaiKlik(page, kotak.x + kotak.width / 2, kotak.y + kotak.height / 2);
    await tidur(260);
    await el.click({ timeout: 8000 }).catch(() => {});
    await tidur((langkah.detik ?? 1.4) * 1000);
    await hapusSorotan(page);
    return true;
  }

  if (jenis === "ketik") {
    const el = cariElemen(page, langkah.target);
    await el.scrollIntoViewIfNeeded({ timeout: 8000 }).catch(() => {});
    if (!(await el.boundingBox().catch(() => null))) return false;
    await sorot(page, langkah.target);
    await el.click({ timeout: 8000 }).catch(() => {});
    await el.fill("").catch(() => {});
    // Diketik huruf demi huruf, bukan sekali tempel: penonton tutorial perlu
    // melihat isinya tumbuh supaya tahu field mana yang sedang diisi.
    await el.type(langkah.teks, { delay: langkah.jedaHuruf ?? 55 }).catch(() => {});
    await tidur((langkah.detik ?? 0.8) * 1000);
    await hapusSorotan(page);
    return true;
  }

  if (jenis === "pilih") {
    const el = cariElemen(page, langkah.target);
    await el.scrollIntoViewIfNeeded({ timeout: 8000 }).catch(() => {});
    if (!(await el.boundingBox().catch(() => null))) return false;
    await sorot(page, langkah.target);
    await el.selectOption(langkah.nilai).catch(() => {});
    await tidur((langkah.detik ?? 0.9) * 1000);
    await hapusSorotan(page);
    return true;
  }

  if (jenis === "tunggu") {
    // Menunggu elemen BENAR-BENAR tergambar, bukan menebak lamanya lewat
    // "diam". Dipakai saat panel mengambil datanya sendiri sesudah diklik
    // (mis. kartu QC: "Mengambil data film..."). Saat merekam, CPU sibuk
    // menangkap 12 frame/detik sehingga pemuatan jauh lebih lambat daripada
    // saat dicoba manual -- jeda tetap yang cukup di uji bisa kependekan di
    // rekaman, dan kegagalannya SENYAP: adegan berikutnya cuma melaporkan
    // "elemen tidak ketemu" tanpa menyebut bahwa sebabnya belum selesai muat.
    const batas = (langkah.detik ?? 20) * 1000;
    try {
      await cariElemen(page, langkah.target).waitFor({ state: "visible", timeout: batas });
      return true;
    } catch {
      return false;
    }
  }

  throw new Error(`jenis langkah tidak dikenal: ${jenis}`);
}
