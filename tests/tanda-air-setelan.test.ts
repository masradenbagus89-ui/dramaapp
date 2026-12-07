// @vitest-environment jsdom
//
// Penjaga SETELAN TANDA AIR — tombol nyala/mati + ganti URL logo dari panel
// admin (permintaan owner 2026-12-07).
//
// KENAPA PENJAGA INI ADA. Kegagalan paling mungkin fitur ini bukan error,
// melainkan: owner menekan "Non-aktif", panel bilang "tersimpan", lalu logonya
// TETAP muncul di situs. Tombol yang tidak berkuasa lebih buruk daripada tidak
// ada tombol — owner berhenti mempercayainya dan kembali meminta rilis tiap
// kali ingin mengubah logo. Tidak ada satu pun error yang akan melaporkannya.
//
// Yang dikunci di sini, dari yang paling mahal kalau rusak:
//   1. Setelan BENAR-BENAR mengendalikan gambar yang tergambar di pemutar
//      (dibuktikan dengan memasang komponennya sungguhan di DOM, bukan dengan
//      membaca kodenya) — termasuk arah MATI dan alamat logo milik owner.
//   2. Gagal-AMAN: selama jawaban sahih belum tiba, tidak ada logo yang
//      digambar. Jadi gangguan database tidak pernah menjatuhkan halaman
//      nonton, dan juga tidak pernah menyalakan logo yang sudah dimatikan.
//   3. Route publik tidak boleh di-cache dan tidak boleh menyamarkan gangguan
//      sebagai setelan (503, bukan 200 berisi karangan).
//   4. Jalur tulis wajib berpenjaga: bukan admin → 401, asal lain → 403,
//      nilai tak sah → 400.
//   5. Aturan URL berlaku DUA ARAH: alamat sah diterima, alamat yang akan
//      gagal senyap di browser (http:// di situs https) ditolak di pintu masuk.
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { createElement, act } from "react";
import { createRoot } from "react-dom/client";
import { renderToStaticMarkup } from "react-dom/server";
// Import STATIS khusus untuk tes "render awal": ia tak menjalankan efek, jadi
// tak butuh modul yang dimuat ulang. Tes pemasangan di DOM memakai import
// dinamis sesudah vi.resetModules() — lihat alasannya di pasangDiPemutar().
import TandaAirLayarindo from "../app/components/player/TandaAirLayarindo";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import {
  hitungOffsetTandaAir,
  lebarLogoUntuk,
  LEBAR_LOGO_CSS,
  LEBAR_LOGO_MAKS_PX,
  LEBAR_LOGO_MIN_PX,
  LEBAR_LOGO_PERSEN,
  RASIO_KOTAK_FILM,
  periksaUrlLogo,
  rapikanSetelanTandaAir,
  urlLogoTerpakai,
  SETELAN_TANDA_AIR_BAWAAN,
  URL_LOGO_BAWAAN,
  MAKS_PANJANG_URL_LOGO,
  type SetelanTandaAir,
} from "../lib/tanda-air";

/**
 * Buang komentar blok & baris, supaya penjaga pemasangan memeriksa KODE saja.
 * Pola & alasan sama dengan tests/tanda-air-pemutar.test.ts:30-52 — tes yang
 * ikut membaca komentar menguji niat penulisnya, bukan yang dijalankan.
 */
function tanpaKomentarUji(isi: string): string {
  const tanpaBlok = isi
    .split("/*")
    .map((b, i) => (i === 0 ? b : b.split("*/").slice(1).join("*/")))
    .join("");
  return tanpaBlok
    .split(/\r?\n/)
    .map((baris) => {
      // Potong `//` hanya bila BUKAN bagian dari "https://" / "file://".
      const i = baris.search(/(^|[^:])\/\//);
      return i === -1 ? baris : baris.slice(0, i === 0 ? 0 : i + 1);
    })
    .join("\n");
}

// --- Database & sesi dipalsukan: tes ini tidak menyentuh Supabase ----------
let setelanDiDb: SetelanTandaAir = { aktif: true, urlLogo: "" };
let bacaGagal = false;

vi.mock("@/lib/store", () => ({
  getSetelanTandaAir: async () => {
    if (bacaGagal) throw new Error("database pura-pura mati");
    return setelanDiDb;
  },
  saveSetelanTandaAir: async (s: SetelanTandaAir) => {
    setelanDiDb = s;
  },
}));

let adminMasuk = true;

vi.mock("@/lib/session", () => ({
  isAdminRequest: async () => adminMasuk,
  getAdminEmail: async () => (adminMasuk ? "owner@layarindo.test" : null),
}));

const rutePublik = await import("../app/api/tanda-air/route");
const ruteAdmin = await import("../app/api/admin/tanda-air/route");

// eslint-disable-next-line @typescript-eslint/no-explicit-any
(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true;

beforeEach(() => {
  setelanDiDb = { aktif: true, urlLogo: "" };
  bacaGagal = false;
  adminMasuk = true;

  // jsdom tidak menyediakan ResizeObserver, sementara komponen Radix (Switch
  // di panel admin) memanggilnya saat dipasang. Ini batasan LINGKUNGAN TES,
  // bukan masalah kode produksi: di browser sungguhan ResizeObserver selalu
  // ada. Pola disalin dari tests/halaman-profil-akun.test.ts:43-52.
  vi.stubGlobal(
    "ResizeObserver",
    class {
      observe() {}
      unobserve() {}
      disconnect() {}
    },
  );
});

afterEach(() => {
  vi.unstubAllGlobals();
  document.body.innerHTML = "";
});

// ---------------------------------------------------------------------------
// 1 & 2. Setelan mengendalikan apa yang tergambar + gagal-AMAN
// ---------------------------------------------------------------------------

/**
 * Pasang komponen tanda air sungguhan di DOM dengan jawaban /api/tanda-air
 * yang ditentukan tes, lalu pulangkan HTML hasilnya.
 *
 * `vi.resetModules()` WAJIB di tiap pemasangan: komponennya menyimpan satu
 * permintaan setelan di lingkup modul (dibagi antar-pemutar dalam satu tab),
 * jadi tanpa dibuang, jawaban tes pertama akan dipakai ulang oleh tes
 * berikutnya dan tes kedua lolos tanpa pernah menguji apa pun.
 */
async function pasangDiPemutar(jawaban: {
  status: number;
  body?: unknown;
}): Promise<string> {
  vi.resetModules();
  vi.stubGlobal("fetch", async () => ({
    ok: jawaban.status >= 200 && jawaban.status < 300,
    status: jawaban.status,
    json: async () => jawaban.body,
  }));

  const { default: TandaAirLayarindo } = await import(
    "../app/components/player/TandaAirLayarindo"
  );

  const wadah = document.createElement("div");
  document.body.appendChild(wadah);
  const akar = createRoot(wadah);

  await act(async () => {
    akar.render(createElement(TandaAirLayarindo, { className: "left-4 top-4" }));
  });
  // Rantai jawabannya melewati beberapa tahap promise; satu putaran tambahan
  // memastikan state-nya sudah mendarat sebelum HTML-nya dibaca.
  await act(async () => {});

  const html = wadah.innerHTML;
  await act(async () => {
    akar.unmount();
  });
  wadah.remove();
  return html;
}

describe("Tanda air — setelan owner mengendalikan logo yang tergambar", () => {
  it("aktif + logo bawaan → logo digambar di atas video", async () => {
    const html = await pasangDiPemutar({
      status: 200,
      body: { ok: true, setelan: { aktif: true, urlLogo: "" } },
    });

    expect(html).toContain(URL_LOGO_BAWAAN);
    expect(html).toContain("<img");
    // Penjaga yang sudah ada sejak 9feb95f: lapisan logo TIDAK BOLEH menelan
    // ketukan putar/jeda. Diperiksa di HASIL AKHIR, bukan di kodenya, supaya
    // tetap merah kalau kelasnya tergeser lewat jalur lain.
    expect(html).toContain("pointer-events-none");
    expect(html).toContain('aria-hidden="true"');
  });

  it("aktif + URL logo milik owner → ALAMAT ITU yang dipakai, bukan bawaan", async () => {
    // Inilah bukti bahwa kolom URL di panel admin benar-benar sampai ke
    // penonton. Tanpa tes ini, kolomnya bisa tersimpan rapi di database dan
    // tidak pernah dibaca siapa pun — nol error, nol gejala.
    const html = await pasangDiPemutar({
      status: 200,
      body: {
        ok: true,
        setelan: { aktif: true, urlLogo: "https://cdn.contoh.test/logo-baru.png" },
      },
    });

    expect(html).toContain("https://cdn.contoh.test/logo-baru.png");
    expect(html).not.toContain(URL_LOGO_BAWAAN);
  });

  it("NON-AKTIF → nol logo digambar (ini inti permintaan owner)", async () => {
    const html = await pasangDiPemutar({
      status: 200,
      body: { ok: true, setelan: { aktif: false, urlLogo: "" } },
    });

    expect(html).toBe("");
    expect(html).not.toContain("<img");
  });

  it("GAGAL-AMAN: setelan gagal dibaca (503) → nol logo, pemutar tidak ikut rusak", async () => {
    const html = await pasangDiPemutar({
      status: 503,
      body: { error: "Setelan tanda air sedang tidak bisa dibaca." },
    });

    expect(html).toBe("");
  });

  it("GAGAL-AMAN: balasan 'ok' tapi isinya kosong TIDAK dianggap setelan sahih", async () => {
    // Jebakan yang mudah terlewat: `rapikanSetelanTandaAir(undefined)`
    // memulangkan setelan BAWAAN yang NYALA. Kalau amplopnya tidak diperiksa
    // lebih dulu, balasan rusak akan MENYALAKAN logo yang sudah dimatikan
    // owner — kebalikan dari gagal-aman, dan tanpa satu pun error.
    const html = await pasangDiPemutar({ status: 200, body: { ok: true } });
    expect(html).toBe("");
  });

  it("belum ada jawaban sama sekali (render awal) → nol logo", () => {
    // Render statis tak menjalankan efek, jadi ini persis keadaan "jawaban
    // belum tiba". Logo yang digambar lebih dulu lalu dicabut akan berkedip di
    // atas film setiap kali halaman dibuka.
    const html = renderToStaticMarkup(
      createElement(TandaAirLayarindo, { className: "left-4 top-4" }),
    );
    expect(html).toBe("");
  });
});

// ---------------------------------------------------------------------------
// 3. Route publik
// ---------------------------------------------------------------------------

describe("GET /api/tanda-air — jalur baca penonton", () => {
  it("tidak boleh dirakit saat build (force-dynamic)", () => {
    // Tanpa ini Next boleh menjawab dengan hasil dari waktu BUILD: owner
    // menekan Non-aktif dan logonya tetap muncul sampai deploy berikutnya.
    // Bug persis begitu nyaris tayang 2026-12-05 di halaman /nonton-bareng.
    expect(rutePublik.dynamic).toBe("force-dynamic");
  });

  it("menjawab setelan yang berlaku, dan melarang penyimpanan balasan", async () => {
    setelanDiDb = { aktif: true, urlLogo: "https://cdn.contoh.test/a.png" };
    const res = await rutePublik.GET();
    expect(res.status).toBe(200);
    // no-store: tanpa ini browser/CDN boleh terus menyajikan jawaban lama
    // sesudah setelannya diubah — tombolnya terlihat tidak berkuasa.
    expect(res.headers.get("Cache-Control")).toBe("no-store");
    expect(await res.json()).toEqual({
      ok: true,
      setelan: { aktif: true, urlLogo: "https://cdn.contoh.test/a.png" },
    });
  });

  it("setelan tak terbaca → 503, BUKAN 200 berisi setelan karangan", async () => {
    bacaGagal = true;
    const res = await rutePublik.GET();
    expect(res.status).toBe(503);
    expect(res.headers.get("Retry-After")).toBe("30");
    const body = await res.json();
    // Yang dilarang: membalas 200 dengan `aktif: false` supaya "tetap jalan".
    // Itu menyamarkan gangguan sebagai keputusan owner, dan tak ada tanda
    // bahwa jawaban yang diterima penonton bukan setelan yang sebenarnya.
    expect(body).not.toHaveProperty("setelan");
    expect(body.error).toBeTruthy();
  });
});

// ---------------------------------------------------------------------------
// 4. Jalur tulis (admin)
// ---------------------------------------------------------------------------

function kirimSimpan(body: unknown, headerTambahan: Record<string, string> = {}) {
  return ruteAdmin.POST(
    new Request("http://localhost/api/admin/tanda-air", {
      method: "POST",
      headers: { "Content-Type": "application/json", ...headerTambahan },
      body: JSON.stringify(body),
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
    }) as any,
  );
}

describe("POST /api/admin/tanda-air — jalur tulis wajib berpenjaga", () => {
  it("bukan sesi admin → 401, dan database TIDAK tersentuh", async () => {
    adminMasuk = false;
    const res = await kirimSimpan({ aktif: false, urlLogo: "" });
    expect(res.status).toBe(401);
    // Yang paling penting dari tes ini: setelan lama tetap utuh. Route yang
    // menyimpan dulu lalu menolak belakangan tetap mengubah tampilan situs.
    expect(setelanDiDb).toEqual({ aktif: true, urlLogo: "" });
  });

  it("asal permintaan dari domain lain → 403 (anti-CSRF)", async () => {
    const res = await kirimSimpan(
      { aktif: false, urlLogo: "" },
      { origin: "https://situs-penyerang.test" },
    );
    expect(res.status).toBe(403);
    expect(setelanDiDb).toEqual({ aktif: true, urlLogo: "" });
  });

  it("'aktif' berupa teks \"false\" DITOLAK 400, tidak diterima apa adanya", async () => {
    // Teks "false" bernilai BENAR di JavaScript. Menerimanya akan MENYALAKAN
    // logo yang justru diminta mati, sementara panel melapor "tersimpan".
    const res = await kirimSimpan({ aktif: "false", urlLogo: "" });
    expect(res.status).toBe(400);
    expect(setelanDiDb.aktif).toBe(true);
  });

  it("URL tak sah → 400 dengan alasan yang bisa dibaca owner", async () => {
    const res = await kirimSimpan({
      aktif: true,
      urlLogo: "http://cdn.contoh.test/logo.png",
    });
    expect(res.status).toBe(400);
    expect(String((await res.json()).error)).toContain("https://");
    expect(setelanDiDb.urlLogo).toBe("");
  });

  it("admin + nilai sah → tersimpan, dan balasannya memuat setelan terbaru", async () => {
    const res = await kirimSimpan({
      aktif: false,
      urlLogo: "  https://cdn.contoh.test/logo.png  ",
    });
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({
      ok: true,
      setelan: { aktif: false, urlLogo: "https://cdn.contoh.test/logo.png" },
    });
    expect(setelanDiDb).toEqual({
      aktif: false,
      urlLogo: "https://cdn.contoh.test/logo.png",
    });
  });

  it("GET admin tanpa sesi → 401", async () => {
    adminMasuk = false;
    const res = await ruteAdmin.GET(
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      new Request("http://localhost/api/admin/tanda-air") as any,
    );
    expect(res.status).toBe(401);
  });
});

// ---------------------------------------------------------------------------
// 5. Aturan URL — DUA ARAH
// ---------------------------------------------------------------------------

describe("Aturan URL logo — yang sah diterima, yang akan gagal senyap ditolak", () => {
  it("menerima alamat yang memang dipakai owner", () => {
    const sah = [
      "",
      URL_LOGO_BAWAAN,
      "/logo-lain.webp",
      "https://cdn.contoh.test/logo.png",
      "https://contoh.test/a/b/c.svg?v=2",
    ];
    for (const teks of sah) {
      expect(periksaUrlLogo(teks).ok, `seharusnya SAH: ${teks || "(kosong)"}`).toBe(
        true,
      );
    }
  });

  it("membuang spasi di ujung, supaya alamat tempelan tidak ditolak sia-sia", () => {
    const hasil = periksaUrlLogo("  https://cdn.contoh.test/logo.png  ");
    expect(hasil.ok && hasil.nilai).toBe("https://cdn.contoh.test/logo.png");
  });

  it("menolak alamat yang akan GAGAL SENYAP di browser penonton", () => {
    const ditolak: Array<[string, string]> = [
      ["http://cdn.contoh.test/a.png", "http di halaman https = diblokir browser"],
      ["//cdn.contoh.test/a.png", "tanpa skema, diam-diam ikut skema halaman"],
      ["/\\cdn.contoh.test/a.png", "terbaca sebagai domain lain, bukan path"],
      ["cdn.contoh.test/a.png", "tanpa skema sama sekali"],
      ["javascript:alert(1)", "bukan gambar"],
      ["data:image/png;base64,AAAA", "di luar daftar yang diizinkan"],
      ["https://", "tidak memuat nama domain"],
      ["https:// cdn.contoh.test/a.png", "ada spasi di tengah"],
    ];
    for (const [teks, kenapa] of ditolak) {
      const hasil = periksaUrlLogo(teks);
      expect(hasil.ok, `seharusnya DITOLAK (${kenapa}): ${teks}`).toBe(false);
      if (!hasil.ok) expect(hasil.alasan.length).toBeGreaterThan(10);
    }
  });

  it("menolak alamat yang kepanjangan", () => {
    const panjang = "https://contoh.test/" + "x".repeat(MAKS_PANJANG_URL_LOGO);
    expect(periksaUrlLogo(panjang).ok).toBe(false);
  });

  it("kolom kosong = logo bawaan, BUKAN 'tanpa logo'", () => {
    // Mematikan logo adalah saklarnya. Kalau kolom kosong diartikan "tanpa
    // logo", owner yang mengosongkannya demi mematikan tanda air akan melihat
    // logo Layarindo kembali dan mengira setelannya tidak tersimpan.
    expect(urlLogoTerpakai({ aktif: true, urlLogo: "" })).toBe(URL_LOGO_BAWAAN);
    expect(urlLogoTerpakai({ aktif: true, urlLogo: "   " })).toBe(URL_LOGO_BAWAAN);
  });
});

describe("Bentuk setelan dari database tidak dijamin — rapikan dulu", () => {
  it("dokumen belum ada → setelan bawaan (nyala, logo Layarindo)", () => {
    expect(rapikanSetelanTandaAir(null)).toEqual(SETELAN_TANDA_AIR_BAWAAN);
    expect(rapikanSetelanTandaAir(undefined)).toEqual(SETELAN_TANDA_AIR_BAWAAN);
    expect(rapikanSetelanTandaAir("bukan objek")).toEqual(SETELAN_TANDA_AIR_BAWAAN);
  });

  it("dokumen separuh terisi tetap menghasilkan setelan utuh", () => {
    // Tanpa ini `urlLogo: undefined` menyeberang ke pemutar, lalu `.trim()`
    // meledak DI DALAM video — tanda air yang rusak menjatuhkan halaman nonton.
    expect(rapikanSetelanTandaAir({ aktif: false })).toEqual({
      aktif: false,
      urlLogo: "",
    });
    expect(rapikanSetelanTandaAir({ urlLogo: "/a.png" })).toEqual({
      aktif: SETELAN_TANDA_AIR_BAWAAN.aktif,
      urlLogo: "/a.png",
    });
  });

  it("URL tak sah yang tersimpan di database DIBUANG, bukan diteruskan", () => {
    // Nilai begitu bisa lahir dari sunting manual di database atau versi kode
    // lama. Meneruskannya ke <img src> berarti aturan URL di atas bisa
    // dilewati sepenuhnya lewat jalur belakang.
    expect(rapikanSetelanTandaAir({ aktif: true, urlLogo: "javascript:alert(1)" })).toEqual(
      { aktif: true, urlLogo: "" },
    );
    expect(rapikanSetelanTandaAir({ aktif: true, urlLogo: "http://x.test/a.png" })).toEqual(
      { aktif: true, urlLogo: "" },
    );
  });

  it("'aktif' bukan boolean asli tidak dipercaya", () => {
    expect(rapikanSetelanTandaAir({ aktif: "false" }).aktif).toBe(
      SETELAN_TANDA_AIR_BAWAAN.aktif,
    );
    expect(rapikanSetelanTandaAir({ aktif: 0 }).aktif).toBe(
      SETELAN_TANDA_AIR_BAWAAN.aktif,
    );
  });
});

// ---------------------------------------------------------------------------
// 6. Panel admin — satu-satunya antarmuka yang dipakai owner
// ---------------------------------------------------------------------------
//
// KENAPA DIUJI DI DOM, bukan dibaca kodenya: panel ini tak bisa dibuka dari
// mesin ini tanpa sesi admin, dan membuat sesinya berarti menulis ke database
// PRODUKSI. Jadi bukti bahwa saklarnya benar-benar mengirim `aktif: false` —
// bukan `true`, bukan teks — hanya bisa datang dari memasang form-nya sungguhan.
// Kalau arah kirimannya terbalik, panel tetap melapor "tersimpan" dan logonya
// justru menyala; nol error, dan owner yang menanggung akibatnya.

async function pasangForm(setelanAwal: SetelanTandaAir) {
  vi.resetModules();
  const { default: FormTandaAir } = await import(
    "../app/components/admin/FormTandaAir"
  );
  const wadah = document.createElement("div");
  document.body.appendChild(wadah);
  const akar = createRoot(wadah);
  await act(async () => {
    akar.render(createElement(FormTandaAir, { setelanAwal }));
  });
  return {
    wadah,
    async klik(el: Element) {
      await act(async () => {
        el.dispatchEvent(new MouseEvent("click", { bubbles: true }));
      });
      await act(async () => {});
    },
    async tulisUrl(nilai: string) {
      const input = wadah.querySelector<HTMLInputElement>("#tanda-air-url")!;
      await act(async () => {
        // Setter asli dipanggil lewat prototype supaya React melihat
        // perubahannya; menulis `input.value` saja tidak memicu onChange.
        const setter = Object.getOwnPropertyDescriptor(
          HTMLInputElement.prototype,
          "value",
        )!.set!;
        setter.call(input, nilai);
        input.dispatchEvent(new Event("input", { bubbles: true }));
      });
    },
    async lepas() {
      await act(async () => {
        akar.unmount();
      });
      wadah.remove();
    },
  };
}

describe("Panel admin tanda air — saklar & kolom URL milik owner", () => {
  it("memperlihatkan keadaan yang BENAR-BENAR tersimpan saat dibuka", async () => {
    const f = await pasangForm({ aktif: true, urlLogo: "" });
    expect(f.wadah.textContent).toContain("Sedang berlaku");
    expect(f.wadah.textContent).toContain("Aktif");
    expect(f.wadah.textContent).toContain("logo Layarindo bawaan");
    // Tombol Simpan mati selama belum ada yang diubah — supaya menekannya
    // tidak terasa seperti "menerapkan" sesuatu yang memang belum berubah.
    const simpan = f.wadah.querySelector<HTMLButtonElement>('button[type="submit"]')!;
    expect(simpan.disabled).toBe(true);
    await f.lepas();
  });

  it("menggeser saklar BELUM mengubah apa pun sampai Simpan ditekan", async () => {
    // Inilah pengaman terhadap kesalahpahaman paling mahal: saklar yang
    // bergeser di layar terlihat seperti sudah berlaku. Owner menutup halaman
    // merasa logonya mati, padahal masih tayang untuk SEMUA penonton.
    const terkirim: unknown[] = [];
    vi.stubGlobal("fetch", async (_u: string, opsi: { body: string }) => {
      terkirim.push(JSON.parse(opsi.body));
      return {
        ok: true,
        status: 200,
        json: async () => ({ ok: true, setelan: { aktif: false, urlLogo: "" } }),
      };
    });

    const f = await pasangForm({ aktif: true, urlLogo: "" });
    const saklar = f.wadah.querySelector("#tanda-air-aktif")!;
    await f.klik(saklar);

    expect(terkirim, "menggeser saklar tidak boleh langsung mengirim").toEqual([]);
    expect(f.wadah.textContent).toContain("Ada perubahan yang belum disimpan");
    // Baris "Sedang berlaku" TETAP menyebut Aktif, karena itu memang kenyataan
    // di database sampai Simpan berhasil.
    expect(f.wadah.textContent).toContain("Aktif");
    await f.lepas();
  });

  it("Simpan mengirim aktif:false — boolean asli, bukan teks", async () => {
    const terkirim: Array<Record<string, unknown>> = [];
    vi.stubGlobal("fetch", async (_u: string, opsi: { body: string }) => {
      terkirim.push(JSON.parse(opsi.body));
      return {
        ok: true,
        status: 200,
        json: async () => ({ ok: true, setelan: { aktif: false, urlLogo: "" } }),
      };
    });

    const f = await pasangForm({ aktif: true, urlLogo: "" });
    await f.klik(f.wadah.querySelector("#tanda-air-aktif")!);
    await f.klik(f.wadah.querySelector('button[type="submit"]')!);

    expect(terkirim).toHaveLength(1);
    expect(terkirim[0].aktif).toBe(false);
    expect(typeof terkirim[0].aktif).toBe("boolean");
    expect(f.wadah.textContent).toContain("NON-AKTIF");
    await f.lepas();
  });

  it("URL yang akan gagal senyap ditolak DI LAYAR, sebelum Simpan bisa ditekan", async () => {
    const f = await pasangForm({ aktif: true, urlLogo: "" });
    await f.tulisUrl("http://cdn.contoh.test/logo.png");

    const simpan = f.wadah.querySelector<HTMLButtonElement>('button[type="submit"]')!;
    expect(simpan.disabled, "Simpan harus mati saat alamatnya tak sah").toBe(true);
    expect(f.wadah.textContent).toContain("https://");
    await f.lepas();
  });

  it("URL sah masuk ke PRATINJAU, jadi owner melihatnya sebelum menyimpan", async () => {
    const f = await pasangForm({ aktif: true, urlLogo: "" });
    await f.tulisUrl("https://cdn.contoh.test/logo-baru.png");

    const pratinjau = [...f.wadah.querySelectorAll("img")].map((i) => i.src);
    expect(pratinjau.some((s) => s.includes("logo-baru.png"))).toBe(true);
    const simpan = f.wadah.querySelector<HTMLButtonElement>('button[type="submit"]')!;
    expect(simpan.disabled).toBe(false);
    await f.lepas();
  });

  it("server menolak → pesannya DITERUSKAN apa adanya, tidak diganti kalimat sendiri", async () => {
    // Alasan dari server sudah ditulis dalam bahasa yang bisa dibaca owner.
    // Menggantinya dengan "Gagal menyimpan" membuang satu-satunya petunjuk
    // tentang APA yang harus dibetulkan.
    vi.stubGlobal("fetch", async () => ({
      ok: false,
      status: 400,
      json: async () => ({ error: "Alamat logo terlalu panjang (maksimal 2000 karakter)." }),
    }));

    const f = await pasangForm({ aktif: true, urlLogo: "" });
    await f.klik(f.wadah.querySelector("#tanda-air-aktif")!);
    await f.klik(f.wadah.querySelector('button[type="submit"]')!);

    expect(f.wadah.textContent).toContain("maksimal 2000 karakter");
    await f.lepas();
  });
});

// ---------------------------------------------------------------------------
// 7. Posisi logo mengikuti GAMBAR video, bukan tepi kotak pemutar
// ---------------------------------------------------------------------------
//
// Dilaporkan owner 2026-12-07 lewat tangkapan layar, sesudah rilis 3dd2cf3:
// logo mendarat di PITA HITAM di atas film, bukan di gambarnya. Sebabnya kotak
// pemutar film dipatok 16:9 sementara videonya object-contain, jadi film yang
// lebih lebar menyisakan pita di atas & bawah.
//
// KENAPA DIJAGA: kerusakannya nol error dan terlihat "jalan" — logonya tetap
// tampil. Yang hilang adalah gunanya: tanda air di pita hitam ikut terbuang
// begitu perekam memotong pitanya, jadi rekaman ulangnya bersih tanpa penanda.
describe("Letak tanda air — mengikuti tepi gambar, bukan tepi kotak", () => {
  it("film bioskop 2.39:1 di kotak 16:9 → logo turun melewati pita hitam", () => {
    const offset = hitungOffsetTandaAir(
      { lebar: 2390, tinggi: 1000 },
      RASIO_KOTAK_FILM,
      false,
    );
    // (1 - (16/9)/2.39) / 2 = 12,8% dari tinggi kotak, di atas DAN di bawah.
    expect(offset.atasPersen).toBeCloseTo(12.8, 1);
    expect(offset.kiriPersen).toBe(0); // lebarnya mentok, nol pita samping
  });

  it("film pas 16:9 → nol geseran (logo tetap di sudut seperti semula)", () => {
    const offset = hitungOffsetTandaAir(
      { lebar: 1920, tinggi: 1080 },
      RASIO_KOTAK_FILM,
      false,
    );
    expect(offset).toEqual({ kiriPersen: 0, atasPersen: 0 });
  });

  it("video TEGAK 9:16 di kotak 16:9 → logo bergeser ke kanan, bukan ke bawah", () => {
    const offset = hitungOffsetTandaAir(
      { lebar: 1080, tinggi: 1920 },
      RASIO_KOTAK_FILM,
      false,
    );
    // (1 - (9/16)/(16/9)) / 2 = 34,2% dari lebar kotak.
    expect(offset.kiriPersen).toBeCloseTo(34.2, 1);
    expect(offset.atasPersen).toBe(0);
  });

  it("layar penuh yang memenuhi layar (object-cover) → nol pita, nol geseran", () => {
    const offset = hitungOffsetTandaAir(
      { lebar: 2390, tinggi: 1000 },
      16 / 10,
      true,
    );
    expect(offset).toEqual({ kiriPersen: 0, atasPersen: 0 });
  });

  it("GAGAL-AMAN: ukuran belum diketahui / rasio tak masuk akal → nol geseran", () => {
    // Sebelum metadata video dimuat, lebar & tinggi keduanya 0; saat baru masuk
    // layar penuh, ukuran layar sempat 0 juga. Jatuh ke perilaku lama (logo di
    // tepi kotak) — salah sedikit posisinya jauh lebih ringan daripada `NaN%`
    // yang membuat logo lenyap atau melayang di luar layar.
    const belumTahu = { kiriPersen: 0, atasPersen: 0 };
    expect(hitungOffsetTandaAir({ lebar: 0, tinggi: 0 }, RASIO_KOTAK_FILM, false)).toEqual(belumTahu);
    expect(hitungOffsetTandaAir({ lebar: 1920, tinggi: 1080 }, 0, false)).toEqual(belumTahu);
    expect(hitungOffsetTandaAir({ lebar: 1920, tinggi: 1080 }, NaN, false)).toEqual(belumTahu);
    expect(hitungOffsetTandaAir({ lebar: 1920, tinggi: 0 }, RASIO_KOTAK_FILM, false)).toEqual(belumTahu);
  });

  it("pemutar FILM benar-benar memakai rumusnya, bukan sudut yang dipatok", () => {
    // Penjaga pemasangan: rumus yang benar tapi tidak dipakai = nol gunanya,
    // dan tes angka di atas tetap hijau. Komentar dibuang dulu supaya yang
    // diperiksa KODE, bukan penjelasan tentang kode.
    // Dibaca dari akar project, BUKAN lewat `import.meta.url`: berkas tes ini
    // berjalan di lingkungan jsdom, dan di situ `import.meta.url` bukan
    // beralamat `file://` sehingga `fileURLToPath` menolaknya.
    const kodePlayly = tanpaKomentarUji(
      readFileSync(
        resolve(process.cwd(), "app/components/player/PlaylyPlayer.tsx"),
        "utf8",
      ),
    );
    expect(kodePlayly).toContain("hitungOffsetTandaAir");
    expect(
      /TandaAirLayarindo[^>]*className="left-4 top-4/.test(kodePlayly),
      "logo kembali dipatok ke sudut KOTAK — di film lebar ia akan mendarat di pita hitam lagi",
    ).toBe(false);
  });
});

// ---------------------------------------------------------------------------
// 8. Ukuran logo — proporsi yang SAMA di semua ukuran layar
// ---------------------------------------------------------------------------
//
// Dilaporkan owner 2026-12-07: "ketika tes di layar HP logonya terlihat besar".
//
// AKAR MASALAHNYA bukan "kebesaran" melainkan TIDAK KONSISTEN: nilai lama
// clamp(100px, 28%, 150px) membuat logo memakan 28% lebar video di HP tapi cuma
// 16,7% di laptop, karena batas atas 150px hanya menggigit di layar besar.
// Owner melihat versi laptop lebih dulu tanpa keberatan, lalu mengeluh begitu
// melihat HP — jadi targetnya menyamakan semua layar ke proporsi yang sudah
// diterima itu.
//
// Lebar kotak video di bawah DIUKUR SENDIRI lewat CDP di produksi
// (layarindo.online/tonton/<id>), bukan dikira-kira.
describe("Ukuran logo — proporsional, tidak membesar sendiri di HP", () => {
  /** layar → lebar kotak video, hasil pengukuran CDP 2026-12-07. */
  const KOTAK_TERUKUR: Array<[layar: number, kotakPx: number]> = [
    [360, 360],
    [390, 390],
    [412, 412],
    [430, 430],
    [768, 705],
    [1280, 897],
    [1920, 912],
  ];

  it("tidak pernah memakan lebih dari 20% lebar video, di layar mana pun", () => {
    // 20% = pagar, bukan target. Nilai lama menembusnya di SEMUA ukuran HP
    // (28%), dan itulah yang terlihat "besar" oleh owner.
    for (const [layar, kotak] of KOTAK_TERUKUR) {
      const persen = (lebarLogoUntuk(kotak) / kotak) * 100;
      expect(persen, `layar ${layar}px: logo ${persen.toFixed(1)}% dari video`).
        toBeLessThanOrEqual(20);
    }
  });

  it("proporsinya seragam HP ↔ laptop (selisih di bawah 2 poin persen)", () => {
    // Inti keluhannya. Logo yang 28% di HP tapi 16,7% di laptop terasa seperti
    // dua desain berbeda, dan hanya ketahuan oleh orang yang membuka keduanya.
    const persen = KOTAK_TERUKUR.map(([, k]) => (lebarLogoUntuk(k) / k) * 100);
    const selisih = Math.max(...persen) - Math.min(...persen);
    expect(selisih, `rentang proporsi: ${persen.map((p) => p.toFixed(1)).join("% · ")}%`).
      toBeLessThan(2);
  });

  it("di HP 360px logonya JELAS lebih kecil dari sebelum perbaikan", () => {
    // Nilai lama dipatok di sini sebagai pembanding sejarah: 28% dari 360px.
    const LAMA_DI_HP_360 = 100.8;
    expect(lebarLogoUntuk(360)).toBeLessThan(LAMA_DI_HP_360 * 0.75);
  });

  it("tetap cukup besar untuk terbaca — tidak mengecil tanpa batas", () => {
    // Tanda air yang tak terbaca bukan tanda air. Batas bawahnya menjaga itu
    // di HP sempit, termasuk layar lipat yang menyempit saat ditutup.
    expect(lebarLogoUntuk(280)).toBe(LEBAR_LOGO_MIN_PX);
    expect(lebarLogoUntuk(0)).toBe(LEBAR_LOGO_MIN_PX);
  });

  it("berhenti membesar di layar lebar", () => {
    expect(lebarLogoUntuk(4000)).toBe(LEBAR_LOGO_MAKS_PX);
  });

  it("nilai CSS-nya dirakit dari ketiga angka itu, bukan ditulis terpisah", () => {
    // Kalau teks CSS-nya ditulis sendiri, ia bisa menyimpang dari angka yang
    // diuji di atas — tesnya tetap hijau sementara penonton melihat ukuran lain.
    expect(LEBAR_LOGO_CSS).toBe(
      `clamp(${LEBAR_LOGO_MIN_PX}px, ${LEBAR_LOGO_PERSEN}%, ${LEBAR_LOGO_MAKS_PX}px)`,
    );
  });
});
