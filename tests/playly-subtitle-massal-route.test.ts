// Penjaga route ISI MASSAL (app/api/admin/playly/subtitle/massal/route.ts).
//
// Route ini MENULIS ke database untuk banyak film sekaligus, jadi kesalahannya
// berlipat sebelum ada yang melihat. Yang dikunci:
//   1. bukan admin = 401, dan NOL tulisan terjadi;
//   2. pencarian SELALU lewat imdbid — tidak pernah jatuh ke query judul
//      (kalau jatuh, subtitle film lain terpasang ke puluhan judul diam-diam);
//   3. alamat unduh DIRAKIT server dari id angka — browser tak pernah
//      menentukan alamat (anti-SSRF);
//   4. film yang nihil/gagal DILEWATI, bukan disimpan dengan isi seadanya;
//   5. batas jumlah per giliran ditolak tegas, bukan dipotong diam-diam.
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { gzipSync } from "node:zlib";

const sesi = { admin: true };
vi.mock("@/lib/session", () => ({
  getAdminEmail: async () => (sesi.admin ? "admin@contoh.test" : null),
  isAdminRequest: async () => sesi.admin,
}));
vi.mock("@/lib/request-guard", () => ({ guardMutation: () => null }));
vi.mock("@/lib/cache-publik", () => ({ segarkanCachePublik: () => undefined }));

/** Semua penulisan ke database dicatat, bukan dijalankan. */
const ditulis: { videoId: string; lang: string; ada: boolean }[] = [];
vi.mock("@/lib/store", () => ({
  setPlaylyVideoSubtitle: async (videoId: string, lang: string, sub: unknown) => {
    ditulis.push({ videoId, lang, ada: Boolean(sub) });
    return { [videoId]: { [lang]: { lang } } };
  },
}));

const { POST } = await import("../app/api/admin/playly/subtitle/massal/route");

const dipanggil: string[] = [];

const SRT = "1\n00:01:00,000 --> 00:01:03,000\nDialog film.";

function req(body: unknown) {
  return { url: "https://s.test/api", headers: new Headers(), json: async () => body } as never;
}

/** fetch palsu: balasan pencarian + unduhan gzip. */
function pasangFetch(opts: { hasil?: unknown } = {}) {
  vi.stubGlobal("fetch", async (url: string) => {
    dipanggil.push(String(url));
    if (String(url).includes("rest.opensubtitles.org")) {
      const isi = opts.hasil ?? [
        {
          IDSubtitleFile: "555",
          SubFileName: "film.srt",
          SubFormat: "srt",
          SubSize: "90000",
          SubDownloadsCnt: "100",
        },
      ];
      return new Response(JSON.stringify(isi), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      });
    }
    return new Response(new Uint8Array(gzipSync(Buffer.from(SRT, "utf-8"))), { status: 200 });
  });
}

beforeEach(() => {
  sesi.admin = true;
  ditulis.length = 0;
  dipanggil.length = 0;
});
afterEach(() => vi.restoreAllMocks());

describe("POST /api/admin/playly/subtitle/massal", () => {
  it("menolak yang bukan admin TANPA menulis apa pun", async () => {
    sesi.admin = false;
    pasangFetch();
    const res = await POST(req({ lang: "id", film: [{ videoId: "v1", imdbId: "5433140" }] }));
    expect(res.status).toBe(401);
    expect(ditulis).toHaveLength(0);
    expect(dipanggil).toHaveLength(0);
  });

  it("mengisi film dan menyimpannya per bahasa", async () => {
    pasangFetch();
    const res = await POST(
      req({ lang: "id", film: [{ videoId: "v1", judul: "Fast X", imdbId: "5433140" }] }),
    );
    expect(res.status).toBe(200);
    const data = await res.json();
    expect(data.hasil[0].status).toBe("terisi");
    expect(ditulis).toEqual([{ videoId: "v1", lang: "id", ada: true }]);
  });

  it("SELALU mencari lewat imdbid — tidak pernah lewat judul", async () => {
    pasangFetch();
    await POST(req({ lang: "id", film: [{ videoId: "v1", judul: "The Runner", imdbId: "5433140" }] }));
    const cari = dipanggil.filter((u) => u.includes("rest.opensubtitles.org"));
    expect(cari).toHaveLength(1);
    expect(cari[0]).toContain("imdbid-5433140");
    // Kalau suatu saat ada yang menambahkan jalan mundur ke judul, tes ini merah.
    expect(cari[0]).not.toContain("query-");
  });

  it("MERAKIT alamat unduh sendiri dari id angka", async () => {
    pasangFetch();
    await POST(req({ lang: "id", film: [{ videoId: "v1", imdbId: "5433140" }] }));
    const unduh = dipanggil.filter((u) => u.includes("dl.opensubtitles.org"));
    expect(unduh).toEqual(["https://dl.opensubtitles.org/en/download/file/555.gz"]);
  });

  it("film yang nihil DILEWATI, tidak ditulis", async () => {
    pasangFetch({ hasil: [] });
    const res = await POST(req({ lang: "id", film: [{ videoId: "v1", judul: "X", imdbId: "5433140" }] }));
    const data = await res.json();
    expect(data.hasil[0].status).toBe("nihil");
    expect(ditulis).toHaveLength(0);
  });

  it("film dengan nomor IMDb ngawur dilaporkan gagal dan tidak disentuh", async () => {
    pasangFetch();
    const res = await POST(
      req({ lang: "id", film: [{ videoId: "v1", judul: "X", imdbId: "bukan-angka" }] }),
    );
    const data = await res.json();
    expect(data.hasil[0].status).toBe("gagal");
    expect(ditulis).toHaveLength(0);
    expect(dipanggil).toHaveLength(0);
  });

  it("menolak giliran yang melebihi batas, bukan memotongnya diam-diam", async () => {
    pasangFetch();
    const film = Array.from({ length: 50 }, (_, i) => ({ videoId: `v${i}`, imdbId: "5433140" }));
    const res = await POST(req({ lang: "id", film }));
    expect(res.status).toBe(422);
    expect(ditulis).toHaveLength(0);
  });

  it("menolak daftar kosong dan bahasa yang tak didukung", async () => {
    pasangFetch();
    expect((await POST(req({ lang: "id", film: [] }))).status).toBe(422);
    expect(
      (await POST(req({ lang: "xx", film: [{ videoId: "v1", imdbId: "5433140" }] }))).status,
    ).toBe(422);
    expect(ditulis).toHaveLength(0);
  });

  it("satu film gagal PERMANEN tidak menggagalkan film lain di giliran yang sama", async () => {
    vi.stubGlobal("fetch", async (url: string) => {
      const u = String(url);
      dipanggil.push(u);
      if (u.includes("rest.opensubtitles.org")) {
        // 403 = penolakan PERMANEN; sengaja bukan 5xx, supaya yang diuji di
        // sini isolasi kegagalan, bukan coba-ulang.
        if (u.includes("imdbid-1111111")) return new Response("", { status: 403 });
        return new Response(
          JSON.stringify([
            { IDSubtitleFile: "777", SubFileName: "b.srt", SubFormat: "srt", SubDownloadsCnt: "1" },
          ]),
          { status: 200, headers: { "Content-Type": "application/json" } },
        );
      }
      return new Response(new Uint8Array(gzipSync(Buffer.from(SRT, "utf-8"))), { status: 200 });
    });

    const res = await POST(
      req({
        lang: "id",
        film: [
          { videoId: "v1", judul: "Gagal", imdbId: "1111111" },
          { videoId: "v2", judul: "Berhasil", imdbId: "2222222" },
        ],
      }),
    );
    const data = await res.json();
    expect(data.hasil[0].status).toBe("gagal");
    expect(data.hasil[1].status).toBe("terisi");
    expect(ditulis).toEqual([{ videoId: "v2", lang: "id", ada: true }]);
  });

  it("MENGULANG sekali saat layanan gagal SEMENTARA (5xx), lalu berhasil", async () => {
    // Owner menjalankan 702 film -> ~1.400 panggilan beruntun dari satu alamat
    // server. Kegagalan sesaat di tengah itu wajar, dan tanpa coba-ulang satu
    // kedipan menghanguskan filmnya.
    let cari = 0;
    vi.stubGlobal("fetch", async (url: string) => {
      const u = String(url);
      dipanggil.push(u);
      if (u.includes("rest.opensubtitles.org")) {
        cari++;
        if (cari === 1) return new Response("", { status: 503 });
        return new Response(
          JSON.stringify([
            { IDSubtitleFile: "888", SubFileName: "c.srt", SubFormat: "srt", SubDownloadsCnt: "1" },
          ]),
          { status: 200, headers: { "Content-Type": "application/json" } },
        );
      }
      return new Response(new Uint8Array(gzipSync(Buffer.from(SRT, "utf-8"))), { status: 200 });
    });

    const res = await POST(req({ lang: "id", film: [{ videoId: "v1", judul: "X", imdbId: "5433140" }] }));
    const data = await res.json();
    expect(data.hasil[0].status).toBe("terisi");
    expect(cari).toBe(2); // benar-benar diulang
  });

  it("TIDAK mengulang penolakan permanen (403) — mengulang cuma menggandakan beban", async () => {
    let cari = 0;
    vi.stubGlobal("fetch", async (url: string) => {
      dipanggil.push(String(url));
      cari++;
      return new Response("", { status: 403 });
    });
    const res = await POST(req({ lang: "id", film: [{ videoId: "v1", judul: "X", imdbId: "5433140" }] }));
    const data = await res.json();
    expect(data.hasil[0].status).toBe("gagal");
    expect(cari).toBe(1);
  });

  it("KUOTA HABIS: berhenti seketika dan tidak menyentuh film berikutnya", async () => {
    // Keadaan NYATA 2026-12-08: unduhan dialihkan ke /captcha2/ karena batas
    // harian penyedia tercapai. Tanpa penghentian ini, admin menunggu belasan
    // menit untuk ratusan kegagalan yang sudah pasti.
    let unduhKe = 0;
    vi.stubGlobal("fetch", async (url: string) => {
      const u = String(url);
      dipanggil.push(u);
      if (u.includes("rest.opensubtitles.org")) {
        return new Response(
          JSON.stringify([
            { IDSubtitleFile: "999", SubFileName: "x.srt", SubFormat: "srt", SubDownloadsCnt: "1" },
          ]),
          { status: 200, headers: { "Content-Type": "application/json" } },
        );
      }
      unduhKe++;
      return new Response("", {
        status: 302,
        headers: {
          Location:
            "https://www.opensubtitles.org/en/captcha2/redirect-%7Cen%7Cdownload%7Cfile%7C999.gz",
        },
      });
    });

    const res = await POST(
      req({
        lang: "id",
        film: [
          { videoId: "v1", judul: "A", imdbId: "1111111" },
          { videoId: "v2", judul: "B", imdbId: "2222222" },
          { videoId: "v3", judul: "C", imdbId: "3333333" },
        ],
      }),
    );
    const data = await res.json();
    expect(data.kuotaHabis).toBe(true);
    expect(data.pesanKuota).toMatch(/batas unduhan harian/i);
    // Hanya film PERTAMA yang sempat dicoba; dua sisanya tidak disentuh.
    expect(data.hasil).toHaveLength(1);
    expect(unduhKe).toBe(1);
    expect(ditulis).toHaveLength(0);
  });

  it("pesan kuota menjelaskan keadaannya, bukan 'dialihkan ke tempat lain'", async () => {
    // Pesan lama tidak berarti apa pun bagi admin dan menyembunyikan sebab
    // sesungguhnya (batas harian tercapai).
    vi.stubGlobal("fetch", async (url: string) => {
      const u = String(url);
      dipanggil.push(u);
      if (u.includes("rest.opensubtitles.org")) {
        return new Response(
          JSON.stringify([{ IDSubtitleFile: "1", SubFormat: "srt", SubDownloadsCnt: "1" }]),
          { status: 200, headers: { "Content-Type": "application/json" } },
        );
      }
      return new Response("", {
        status: 302,
        headers: { Location: "https://www.opensubtitles.org/.within.website/?redir=x" },
      });
    });
    const res = await POST(req({ lang: "id", film: [{ videoId: "v1", judul: "A", imdbId: "1111111" }] }));
    const data = await res.json();
    expect(data.hasil[0].keterangan).toMatch(/batas unduhan harian/i);
    expect(data.hasil[0].keterangan).not.toMatch(/dialihkan ke tempat lain/i);
  });

  it("429 BERUNTUN: berhenti setelah beberapa film, tidak menggilas sisanya", async () => {
    // Kejadian NYATA 2026-12-08: owner menjalankan 701 film dan mendapat 376
    // kegagalan beruntun, SEMUANYA 429, nol berhasil. Versi lama malah
    // memperburuk: tiap film dicoba dua kali, jadi ~750 permintaan tambahan
    // dikirim ke layanan yang sudah jelas menolak.
    let panggil = 0;
    vi.stubGlobal("fetch", async (url: string) => {
      dipanggil.push(String(url));
      panggil++;
      // `Retry-After: 0` supaya tes tidak ikut menunggu jeda sungguhan —
      // yang diuji di sini PENGHENTIANNYA, dan lamanya jeda sudah dikunci tes
      // "Retry-After yang SANGAT panjang" di bawah.
      return new Response("", { status: 429, headers: { "Retry-After": "0" } });
    });

    const film = Array.from({ length: 8 }, (_, i) => ({
      videoId: `v${i}`,
      judul: `Film ${i}`,
      imdbId: "5433140",
    }));
    const res = await POST(req({ lang: "id", film }));
    const data = await res.json();

    expect(data.kuotaHabis).toBe(true);
    expect(data.pesanKuota).toMatch(/terlalu sering|429/i);
    // Berhenti di film ke-3, BUKAN menghabiskan kedelapan.
    expect(data.hasil.length).toBeLessThanOrEqual(3);
    expect(panggil).toBeLessThanOrEqual(6);
    expect(ditulis).toHaveLength(0);
  });

  it("429 SEKALI lalu pulih: film tetap terisi, pekerjaan jalan terus", async () => {
    // Pembatasan sesaat berbeda dari penolakan konsisten — satu kedipan tidak
    // boleh menghentikan seluruh pekerjaan.
    let cari = 0;
    vi.stubGlobal("fetch", async (url: string) => {
      const u = String(url);
      dipanggil.push(u);
      if (u.includes("rest.opensubtitles.org")) {
        cari++;
        if (cari === 1) return new Response("", { status: 429, headers: { "Retry-After": "0" } });
        return new Response(
          JSON.stringify([
            { IDSubtitleFile: "321", SubFileName: "a.srt", SubFormat: "srt", SubDownloadsCnt: "9" },
          ]),
          { status: 200, headers: { "Content-Type": "application/json" } },
        );
      }
      return new Response(new Uint8Array(gzipSync(Buffer.from(SRT, "utf-8"))), { status: 200 });
    });

    const res = await POST(req({ lang: "id", film: [{ videoId: "v1", judul: "A", imdbId: "5433140" }] }));
    const data = await res.json();
    expect(data.hasil[0].status).toBe("terisi");
    expect(data.kuotaHabis).toBe(false);
  });

  it("Retry-After yang SANGAT panjang tidak ditunggu — berhenti, bukan menggantung", async () => {
    // Jeda panjang = tanda kuota periode, bukan laju sesaat. Menunggunya akan
    // menggantung permintaan admin sampai diputus hosting.
    const t0 = Date.now();
    vi.stubGlobal("fetch", async (url: string) => {
      dipanggil.push(String(url));
      return new Response("", { status: 429, headers: { "Retry-After": "3600" } });
    });
    const film = Array.from({ length: 5 }, (_, i) => ({ videoId: `v${i}`, judul: `F${i}`, imdbId: "5433140" }));
    const res = await POST(req({ lang: "id", film }));
    const data = await res.json();
    expect(data.kuotaHabis).toBe(true);
    // Tidak menunggu satu jam: selesai dalam hitungan detik.
    expect(Date.now() - t0).toBeLessThan(10_000);
  });

  it("balasan yang BUKAN daftar dilaporkan GAGAL, bukan 'tidak ada subtitle'", async () => {
    // Kerusakan diagnosa yang ditemukan 2026-12-08: layanan yang MENOLAK kita
    // terbaca sebagai "filmnya memang tak punya subtitle", sehingga angka
    // "306 tidak ada" menyesatkan siapa pun yang mendiagnosa.
    vi.stubGlobal("fetch", async (url: string) => {
      dipanggil.push(String(url));
      return new Response("<html>Blocked</html>", {
        status: 200,
        headers: { "Content-Type": "text/html" },
      });
    });
    const res = await POST(req({ lang: "id", film: [{ videoId: "v1", judul: "X", imdbId: "5433140" }] }));
    const data = await res.json();
    expect(data.hasil[0].status).toBe("gagal");
    expect(data.hasil[0].keterangan).toMatch(/tidak terbaca|tidak dikenali|ditolak/i);
    expect(ditulis).toHaveLength(0);
  });
});
