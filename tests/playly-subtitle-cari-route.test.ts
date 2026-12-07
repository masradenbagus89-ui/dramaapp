// Penjaga route "Cari subtitle otomatis"
// (app/api/admin/playly/subtitle/cari/route.ts).
//
// Yang dijaga — semuanya kerusakan yang TIDAK memunculkan gejala di layar:
//   1. Bukan admin = 401 di KEDUA handler.
//   2. Browser TIDAK PERNAH bisa menentukan alamat yang di-fetch server.
//      Yang diterima cuma id berupa angka; alamatnya dirakit server. Kalau
//      suatu saat ada yang menambah parameter "alamat", tes ini merah.
//   3. ZIP BOMB ditolak — berkas gzip beberapa KB bisa mengembang jadi ratusan
//      MB dan menjatuhkan server.
//   4. Layanan hulu diam = 502 dengan pesan, BUKAN daftar kosong. Daftar kosong
//      terbaca sebagai "filmnya memang tak punya subtitle", dan itu menyesatkan
//      siapa pun yang mendiagnosa nanti.
//   5. Iklan penyedia sudah hilang dari teks yang dipulangkan.
import { describe, it, expect, vi, afterEach, beforeEach } from "vitest";
import { gzipSync } from "node:zlib";

const sesi = { admin: true };
vi.mock("@/lib/session", () => ({
  isAdminRequest: async () => sesi.admin,
  getAdminEmail: async () => (sesi.admin ? "admin@contoh.test" : null),
}));
vi.mock("@/lib/request-guard", () => ({ guardMutation: () => null }));

const { GET, POST } = await import("../app/api/admin/playly/subtitle/cari/route");

/** Alamat yang BENAR-BENAR disentuh fetch, untuk membuktikan pagar SSRF. */
const dipanggil: string[] = [];

function req(url: string, body?: unknown) {
  return {
    url,
    json: async () => {
      if (body === undefined) throw new Error("tanpa body");
      return body;
    },
    // dibaca guardMutation yang sudah di-mock; cukup ada.
    headers: new Headers(),
  } as unknown as Parameters<typeof GET>[0];
}

const SRT_IKLAN =
  "1\n00:00:06,000 --> 00:00:12,074\nWatch Online Movies and Series for FREE\nwww.osdb.link/lm\n\n" +
  "2\n00:01:00,000 --> 00:01:03,000\nDialog asli film.";

const HASIL_CARI = [
  {
    IDSubtitleFile: "1962583844",
    SubFileName: "The.Runner.2026.AMZN.WEB.id.srt",
    MovieName: "The Runner",
    MovieYear: "2026",
    SubSize: "62002",
    SubFormat: "srt",
    SubDownloadsCnt: "120",
    SubDownloadLink: "https://dl.opensubtitles.org/en/download/src-api/vrf-abc/filead/1962583844.gz",
    MovieKind: "movie",
  },
];

beforeEach(() => {
  dipanggil.length = 0;
  sesi.admin = true;
});
afterEach(() => vi.restoreAllMocks());

/** Pasang fetch palsu; `isi` menentukan balasan unduhan. */
function pasangFetch(opts: { cari?: unknown; cariStatus?: number; unduh?: Buffer; unduhStatus?: number }) {
  vi.stubGlobal("fetch", async (url: string) => {
    dipanggil.push(String(url));
    if (String(url).includes("rest.opensubtitles.org")) {
      return new Response(JSON.stringify(opts.cari ?? []), {
        status: opts.cariStatus ?? 200,
        headers: { "Content-Type": "application/json" },
      });
    }
    // Buffer dibungkus Uint8Array: `Response` menerima BodyInit, dan Buffer
    // tidak termasuk di dalamnya menurut tipe DOM.
    const isi = new Uint8Array(opts.unduh ?? Buffer.from(""));
    return new Response(isi, { status: opts.unduhStatus ?? 200 });
  });
}

describe("GET /api/admin/playly/subtitle/cari", () => {
  it("menolak yang bukan admin", async () => {
    sesi.admin = false;
    const res = await GET(req("https://s.test/api?judul=The%20Runner"));
    expect(res.status).toBe(401);
  });

  it("menolak judul yang terlalu pendek", async () => {
    const res = await GET(req("https://s.test/api?judul=a"));
    expect(res.status).toBe(422);
  });

  it("memulangkan kandidat terurut", async () => {
    pasangFetch({ cari: HASIL_CARI });
    const res = await GET(req("https://s.test/api?judul=The%20Runner%202026"));
    expect(res.status).toBe(200);
    const data = await res.json();
    expect(data.kandidat).toHaveLength(1);
    expect(data.kandidat[0].namaBerkas).toContain("The.Runner.2026");
  });

  it("membalas 502 (bukan daftar kosong) saat layanan hulu diam", async () => {
    pasangFetch({ cariStatus: 503 });
    const res = await GET(req("https://s.test/api?judul=The%20Runner"));
    expect(res.status).toBe(502);
    expect((await res.json()).error).toMatch(/tidak menjawab/i);
  });

  it("membedakan 'tidak ada hasil' dari 'layanan mati'", async () => {
    pasangFetch({ cari: [] });
    const res = await GET(req("https://s.test/api?judul=zzzqqq"));
    expect(res.status).toBe(200);
    expect((await res.json()).kandidat).toEqual([]);
  });

  it("saat NIHIL, memberi tahu bahasa lain yang tersedia (kasus Dead Howling 2026)", async () => {
    // Pencarian ber-saringan bahasa pulang kosong, pencarian tanpa saringan
    // memulangkan subtitle Inggris. Tanpa ini panel cuma berkata "tidak
    // ketemu" dan menyembunyikan jalan yang terbuka.
    let ke = 0;
    vi.stubGlobal("fetch", async (url: string) => {
      dipanggil.push(String(url));
      const berSaringan = String(url).includes("sublanguageid-");
      ke++;
      const isi = berSaringan
        ? []
        : [
            { SubFormat: "srt", SubLanguageID: "eng" },
            { SubFormat: "srt", SubLanguageID: "eng" },
            { SubFormat: "srt", SubLanguageID: "eng" },
          ];
      return new Response(JSON.stringify(isi), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      });
    });

    const res = await GET(req("https://s.test/api?judul=Dead%20Howling%202026"));
    const data = await res.json();
    expect(data.kandidat).toEqual([]);
    expect(data.bahasaLain).toEqual([{ kode: "en", label: "English", jumlah: 3 }]);
    expect(ke).toBeGreaterThan(1); // pencarian tanpa saringan memang dijalankan
  });

  it("TIDAK mencari bahasa lain kalau hasilnya sudah ada (hemat panggilan)", async () => {
    pasangFetch({ cari: HASIL_CARI });
    const res = await GET(req("https://s.test/api?judul=The%20Runner%202026"));
    const data = await res.json();
    expect(data.kandidat.length).toBeGreaterThan(0);
    expect(data.bahasaLain).toEqual([]);
    // Hanya satu panggilan: yang ber-saringan bahasa.
    expect(dipanggil).toHaveLength(1);
  });

  it("menandai apakah pencarian memakai nomor IMDb (agar sarannya tidak kosong)", async () => {
    pasangFetch({ cari: HASIL_CARI });
    const pakai = await (await GET(req("https://s.test/api?judul=X%20film&imdb=tt1234567"))).json();
    expect(pakai.pakaiImdb).toBe(true);

    dipanggil.length = 0;
    pasangFetch({ cari: HASIL_CARI });
    const tanpa = await (await GET(req("https://s.test/api?judul=X%20film"))).json();
    expect(tanpa.pakaiImdb).toBe(false);
  });

  it("memakai nomor IMDb kalau diberikan", async () => {
    pasangFetch({ cari: HASIL_CARI });
    await GET(req("https://s.test/api?judul=The%20Runner&imdb=tt1234567"));
    expect(dipanggil.some((u) => u.includes("imdbid-1234567"))).toBe(true);
  });

  it("menolak bahasa yang belum didukung", async () => {
    const res = await GET(req("https://s.test/api?judul=The%20Runner&lang=xx"));
    expect(res.status).toBe(422);
  });
});

describe("POST /api/admin/playly/subtitle/cari", () => {
  it("menolak yang bukan admin", async () => {
    sesi.admin = false;
    const res = await POST(req("https://s.test/api", { id: "1962583844" }));
    expect(res.status).toBe(401);
  });

  it("mengambil berkas, membuka gzip, dan membuang iklannya", async () => {
    pasangFetch({ unduh: gzipSync(Buffer.from(SRT_IKLAN, "utf-8")) });
    const res = await POST(req("https://s.test/api", { id: "1962583844" }));
    expect(res.status).toBe(200);
    const data = await res.json();
    expect(data.iklanDibuang).toBe(1);
    expect(data.teks).not.toContain("osdb.link");
    expect(data.teks).toContain("Dialog asli film.");
    expect(data.teks.startsWith("WEBVTT")).toBe(true);
  });

  it("MERAKIT alamat unduh sendiri — tidak memakai alamat dari permintaan", async () => {
    pasangFetch({ unduh: gzipSync(Buffer.from(SRT_IKLAN, "utf-8")) });
    await POST(
      req("https://s.test/api", {
        id: "1962583844",
        // Sengaja diselipkan: kalau suatu saat route mulai memercayainya,
        // server bisa dipancing menembak alamat mana pun (SSRF).
        alamat: "https://penyerang.test/rahasia",
        SubDownloadLink: "https://penyerang.test/rahasia",
      }),
    );
    expect(dipanggil).toHaveLength(1);
    expect(dipanggil[0]).toBe("https://dl.opensubtitles.org/en/download/file/1962583844.gz");
    expect(dipanggil[0]).not.toContain("penyerang");
  });

  it("menolak id yang bukan angka", async () => {
    pasangFetch({});
    for (const id of ["../rahasia", "abc", "https://penyerang.test/x", ""]) {
      const res = await POST(req("https://s.test/api", { id }));
      expect(res.status).toBe(422);
    }
    expect(dipanggil).toHaveLength(0);
  });

  it("menolak ZIP BOMB — hasil dekompresi di atas batas", async () => {
    // 2 MB nol-byte: mampat jadi beberapa KB, mengembang jauh di atas batas.
    pasangFetch({ unduh: gzipSync(Buffer.alloc(2 * 1024 * 1024)) });
    const res = await POST(req("https://s.test/api", { id: "1" }));
    expect(res.status).toBe(502);
    expect((await res.json()).error).toMatch(/mengembang|rusak/i);
  });

  it("menolak pengalihan, tidak mengikutinya", async () => {
    vi.stubGlobal("fetch", async (url: string) => {
      dipanggil.push(String(url));
      return new Response("", { status: 302, headers: { Location: "https://penyerang.test/x" } });
    });
    const res = await POST(req("https://s.test/api", { id: "1" }));
    expect(res.status).toBe(502);
    expect(dipanggil).toHaveLength(1);
  });

  it("menolak isi yang terunduh tapi bukan subtitle", async () => {
    pasangFetch({ unduh: Buffer.from("ini halaman html, bukan subtitle", "utf-8") });
    const res = await POST(req("https://s.test/api", { id: "1" }));
    expect(res.status).toBe(422);
  });
});
