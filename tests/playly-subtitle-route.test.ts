// Penjaga permanen untuk /api/playly/subtitle (dipasang 2026-12-07).
//
// Route ini yang membuat menu Subtitle di pemutar film berhenti selalu "Mati".
// Tiga hal harus TETAP benar selamanya:
//
// 1) MILIK SENDIRI MENANG atas kiriman mitra. Itulah seluruh inti permintaan
//    owner ("tidak bergantung dengan mitra playly"). Kalau urutannya terbalik,
//    subtitle yang sudah diisi admin bisa tertimpa versi mitra tanpa ada yang
//    tahu — kerusakan SENYAP, karena subtitlenya tetap muncul, cuma bukan yang
//    dipilih admin.
// 2) GESER WAKTU benar-benar diterapkan saat disajikan. Tanpa ini, admin
//    mengetik angka koreksi, menyimpannya, dan tidak terjadi apa-apa.
// 3) VIDEO YANG DISEMBUNYIKAN admin tidak menyajikan subtitle.
import { describe, it, expect, beforeEach, vi } from "vitest";

const state = {
  tersembunyi: [] as string[],
  milikKita: null as null | {
    lang: string;
    vtt: string;
    geserDetik: number;
    sumber: "tempel" | "alamat";
    alamat: string;
    diperbaruiPada: string;
  },
  mitra: null as string | null,
};

/** Dicatat untuk membuktikan mitra TIDAK dihubungi saat kita punya sendiri. */
const mitraDitanya: string[] = [];

vi.mock("@/lib/store", () => ({
  getPlaylyHiddenIdsCached: async () => state.tersembunyi,
  // Mencerminkan store yang SEBENARNYA sejak 2026-12-08: subtitle disimpan
  // per bahasa (nama dokumennya memuat kode bahasa), jadi meminta bahasa yang
  // tidak tersimpan memulangkan null — bukan subtitle bahasa lain.
  getPlaylySubtitle: async (_id: string, lang: string) =>
    state.milikKita && state.milikKita.lang === lang ? state.milikKita : null,
}));

vi.mock("@/lib/playly", () => ({
  ambilSubtitlePlaylyMitra: async (id: string) => {
    mitraDitanya.push(id);
    return state.mitra;
  },
}));

const { GET } = await import("../app/api/playly/subtitle/route");

function minta(query: string) {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return GET({ url: `https://situs.test/api/playly/subtitle${query}` } as any);
}

const VTT = "WEBVTT\n\n00:00:01.000 --> 00:00:04.000\nHalo";

beforeEach(() => {
  state.tersembunyi = [];
  state.milikKita = null;
  state.mitra = null;
  mitraDitanya.length = 0;
});

describe("/api/playly/subtitle", () => {
  it("menyajikan subtitle milik sendiri sebagai text/vtt", async () => {
    state.milikKita = {
      lang: "id",
      vtt: VTT,
      geserDetik: 0,
      sumber: "tempel",
      alamat: "",
      diperbaruiPada: "2026-12-07T00:00:00.000Z",
    };
    const res = await minta("?id=1788929757376&lang=id");
    expect(res.status).toBe(200);
    expect(res.headers.get("content-type")).toContain("text/vtt");
    expect(await res.text()).toContain("00:00:01.000 --> 00:00:04.000");
  });

  it("TIDAK menanyai mitra kalau kita sudah punya sendiri", async () => {
    state.milikKita = {
      lang: "id",
      vtt: VTT,
      geserDetik: 0,
      sumber: "tempel",
      alamat: "",
      diperbaruiPada: "2026-12-07T00:00:00.000Z",
    };
    state.mitra = "WEBVTT\n\n00:00:09.000 --> 00:00:10.000\nPunya mitra";
    const teks = await (await minta("?id=1788929757376&lang=id")).text();
    expect(mitraDitanya).toEqual([]);
    expect(teks).toContain("Halo");
    expect(teks).not.toContain("Punya mitra");
  });

  it("menerapkan geser waktu saat menyajikan", async () => {
    state.milikKita = {
      lang: "id",
      vtt: VTT,
      geserDetik: 2.5,
      sumber: "tempel",
      alamat: "",
      diperbaruiPada: "2026-12-07T00:00:00.000Z",
    };
    const teks = await (await minta("?id=1788929757376&lang=id")).text();
    expect(teks).toContain("00:00:03.500 --> 00:00:06.500");
  });

  it("jatuh ke subtitle mitra kalau kita belum punya, dan merapikannya ke VTT", async () => {
    // Sengaja dikirim dalam bentuk SRT (milidetik berkoma): kalau diteruskan
    // apa adanya, browser menerimanya lalu mengabaikannya diam-diam.
    state.mitra = "1\n00:00:01,000 --> 00:00:04,000\nDari mitra";
    const res = await minta("?id=1788929757376&lang=id");
    expect(res.status).toBe(200);
    const teks = await res.text();
    expect(teks.startsWith("WEBVTT")).toBe(true);
    expect(teks).toContain("00:00:01.000 --> 00:00:04.000");
  });

  it("membalas 404 kalau tak ada subtitle di mana pun", async () => {
    expect((await minta("?id=1788929757376&lang=id")).status).toBe(404);
  });

  it("menolak video yang disembunyikan admin, sebelum menyentuh apa pun", async () => {
    state.tersembunyi = ["1788929757376"];
    state.milikKita = {
      lang: "id",
      vtt: VTT,
      geserDetik: 0,
      sumber: "tempel",
      alamat: "",
      diperbaruiPada: "2026-12-07T00:00:00.000Z",
    };
    expect((await minta("?id=1788929757376&lang=id")).status).toBe(404);
    expect(mitraDitanya).toEqual([]);
  });

  it("menolak parameter ngawur", async () => {
    expect((await minta("?id=../rahasia&lang=id")).status).toBe(400);
    expect((await minta("?id=123&lang=bahasa-indonesia")).status).toBe(400);
  });

  it("tidak menyajikan bahasa yang berbeda dari yang tersimpan", async () => {
    state.milikKita = {
      lang: "id",
      vtt: VTT,
      geserDetik: 0,
      sumber: "tempel",
      alamat: "",
      diperbaruiPada: "2026-12-07T00:00:00.000Z",
    };
    // Minta "en" padahal yang tersimpan "id": harus jatuh ke mitra (kosong) -> 404,
    // BUKAN menyajikan teks Indonesia dengan label Inggris.
    expect((await minta("?id=1788929757376&lang=en")).status).toBe(404);
  });
});
