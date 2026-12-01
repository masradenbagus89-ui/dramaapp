// Penjaga permanen untuk /api/playly/video (dipasang 2026-09-09).
//
// Route ini lahir saat halaman /playly berhenti memakai <iframe> Playly dan
// mulai memutar video dengan pemutar DramaKu sendiri (supaya menu titik tiga
// bisa kita isi sendiri). Ia menjawab satu pertanyaan: "alamat berkas video
// ini apa?" — dan dua hal di bawah harus TETAP benar selamanya.
//
// 1) GERBANG: id datang dari browser. Kalau route ini mau meneruskan id apa pun
//    ke Playly, ia berubah jadi pintu belakang ke seluruh katalog mereka —
//    termasuk video yang sudah disembunyikan admin dari halaman penonton.
//
// 2) HANYA ALAMAT, BUKAN ISI VIDEO. Situs ini pernah MATI TOTAL karena
//    /api/teaser menyalurkan byte video lewat server: 29,71 GB dari jatah 10 GB
//    dan Vercel mem-pause seluruh project (tests/teaser-redirect.test.ts).
//    Kerusakannya SENYAP — kode jalan, situs cepat, yang jebol tagihannya.
//    Siapa pun (termasuk AI sesi berikutnya) yang mengubah route ini jadi
//    penyalur video akan langsung melihat tes MERAH.
import { describe, it, expect, beforeEach, vi } from "vitest";

/** Keadaan palsu, bisa diatur per-tes tanpa menyentuh jaringan/Playly. */
const state = {
  videos: [{ id: "1788933611579" }, { id: "1788929757376" }],
  videoUrl: "https://contoh-r2.example.com/videos/1788933611579.mp4?X-Amz-Signature=abc" as
    | string
    | null,
  /** Usia minimum yang disyaratkan Playly untuk video ini. 0 = bebas tonton. */
  usiaDiperlukan: 0,
};

/** Dicatat untuk membuktikan gerbang menahan SEBELUM Playly dihubungi. */
const dipanggilDengan: string[] = [];

/** Usia yang BENAR-BENAR diteruskan ke lib — bukan sekadar status balasannya. */
const usiaDikirim: Array<number | null> = [];

// Sejak 2026-09-15 gerbang membaca daftar GABUNGAN (katalog mitra + video yang
// masuk lewat webhook), bukan katalog saja — lib/playly-gabungan.ts. Yang
// dijaga tes ini tidak berubah: id dari browser harus ADA di daftar yang tampil
// di halaman penonton, apa pun sumber daftarnya.
vi.mock("@/lib/playly-gabungan", () => ({
  getPlaylyVideosGabungan: async () => ({
    videos: state.videos,
    error: null,
  }),
}));

vi.mock("@/lib/playly", () => ({
  // Mencerminkan perilaku NYATA Playly yang diukur 2026-12-01: alamat berkas
  // film bertanda dewasa DITAHAN (videoUrl null) sampai permintaannya membawa
  // pernyataan usia yang cukup. Tanpa cermin ini, tes bisa hijau di atas route
  // yang sebenarnya membocorkan alamat film 18+ ke permintaan tanpa usia.
  ambilBerkasVideoPlayly: async (
    id: string,
    opsi: { usiaDinyatakan?: number | null } = {},
  ) => {
    dipanggilDengan.push(id);
    usiaDikirim.push(opsi.usiaDinyatakan ?? null);
    const cukup =
      state.usiaDiperlukan === 0 || (opsi.usiaDinyatakan ?? 0) >= state.usiaDiperlukan;
    return {
      videoUrl: cukup ? state.videoUrl : null,
      usiaDiperlukan: state.usiaDiperlukan,
    };
  },
}));

const { GET } = await import("../app/api/playly/video/route");

function minta(query: string) {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return GET(new Request(`http://localhost/api/playly/video${query}`) as any);
}

beforeEach(() => {
  state.videos = [{ id: "1788933611579" }, { id: "1788929757376" }];
  state.videoUrl =
    "https://contoh-r2.example.com/videos/1788933611579.mp4?X-Amz-Signature=abc";
  state.usiaDiperlukan = 0;
  dipanggilDengan.length = 0;
  usiaDikirim.length = 0;
});

describe("GET /api/playly/video — gerbang video yang boleh ditonton", () => {
  it("membalas alamat berkas untuk video yang memang tampil di halaman penonton", async () => {
    const res = await minta("?id=1788933611579");
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ ok: true, videoUrl: state.videoUrl });
  });

  it("MENOLAK id yang tidak ada di daftar tampil — dan tidak menghubungi Playly sama sekali", async () => {
    const res = await minta("?id=9999999999");
    expect(res.status).toBe(404);
    // Inti gerbangnya: id asing berhenti di sini, bukan diteruskan.
    expect(dipanggilDengan).toEqual([]);
  });

  it("MENOLAK video yang disembunyikan admin", async () => {
    // Daftar tampil sudah membuang video sembunyi; route ikut membuangnya.
    state.videos = [{ id: "1788929757376" }];
    const res = await minta("?id=1788933611579");
    expect(res.status).toBe(404);
    expect(dipanggilDengan).toEqual([]);
  });

  it("video yang HANYA masuk lewat webhook tetap bisa diputar", async () => {
    // Kalau gerbang ini tetap membaca katalog mitra saja, video webhook TAMPIL
    // di /playly tapi membalas 404 begitu diklik — kartu yang terlihat sehat
    // tapi mati, kerusakan yang tidak kelihatan sampai ada yang mengkliknya.
    state.videos = [{ id: "1789004112233" }];
    const res = await minta("?id=1789004112233");
    expect(res.status).toBe(200);
    expect(dipanggilDengan).toEqual(["1789004112233"]);
  });

  it("MENOLAK id berisi karakter di luar huruf/angka — tanpa menyentuh daftar maupun Playly", async () => {
    for (const jahat of ["../../etc/passwd", "1788933611579&x=1", "", "a".repeat(65)]) {
      const res = await minta(`?id=${encodeURIComponent(jahat)}`);
      expect(res.status).toBe(400);
    }
    expect(dipanggilDengan).toEqual([]);
  });

  it("membalas 502 kalau alamat gagal diambil — bukan 200 berisi alamat kosong", async () => {
    state.videoUrl = null;
    const res = await minta("?id=1788933611579");
    expect(res.status).toBe(502);
    expect((await res.json()).ok).toBe(false);
  });
});

// Penjaga GERBANG USIA (dipasang 2026-12-01).
//
// Lahir dari keluhan owner: "sebagian film tidak bisa di play di layarindo tapi
// di playly bisa, contohnya mission imposible". Sebabnya BUKAN berkasnya hilang
// (dugaan lama di antrean-deploy.md:64, keliru) melainkan Playly MENAHAN alamat
// berkas film bertanda dewasa sampai peminta menyatakan usianya lewat header
// X-Playly-Usia. Diukur hari itu: tanpa header videoUrl null; dengan header
// terisi dan berkasnya terunduh 206 video/mp4.
//
// Dua arah yang harus TETAP benar selamanya:
//   1) film dewasa TIDAK boleh mengeluarkan alamatnya ke permintaan yang belum
//      menyatakan usia — kalau ini jebol, gerbangnya jadi hiasan;
//   2) film dewasa HARUS bisa diputar sesudah penonton menyatakan usianya —
//      kalau ini jebol, ~35 film mati lagi tanpa ada yang melapor.
describe("GET /api/playly/video — gerbang usia film dewasa", () => {
  it("MENAHAN alamat film 18+ selama usia belum dinyatakan, dan menyebut syaratnya", async () => {
    state.usiaDiperlukan = 18;
    const res = await minta("?id=1788933611579");
    expect(res.status).toBe(403);
    const body = await res.json();
    expect(body).toMatchObject({ ok: false, perluUsia: 18 });
    // Yang paling penting: alamatnya tidak ikut bocor di balasan penolakan.
    expect(JSON.stringify(body)).not.toContain("X-Amz-Signature");
  });

  it("MEMUTAR film 18+ sesudah usia dinyatakan — dan usianya benar-benar diteruskan", async () => {
    state.usiaDiperlukan = 18;
    const res = await minta("?id=1788933611579&usia=18");
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ ok: true, videoUrl: state.videoUrl });
    // Bukan cuma statusnya: pernyataan usia harus SAMPAI ke lib, sebab di situ
    // header X-Playly-Usia dirakit. Tanpa assert ini route bisa saja meloloskan
    // 200 tapi tetap meminta ke Playly tanpa usia — dan videonya tetap mati.
    expect(usiaDikirim).toEqual([18]);
  });

  it("film 21+ tidak terbuka oleh pernyataan 18 — syaratnya ikut dinaikkan di balasan", async () => {
    state.usiaDiperlukan = 21;
    const res = await minta("?id=1788933611579&usia=18");
    expect(res.status).toBe(403);
    expect(await res.json()).toMatchObject({ perluUsia: 21 });
  });

  it("MENOLAK pernyataan usia yang tidak sah — gagal-mengunci, bukan dibulatkan jadi izin", async () => {
    // Rak owasp A10: nilai aneh harus diperlakukan sama dengan "tidak
    // menyatakan apa-apa". "18.0" & " 18" sengaja ikut diuji — Number() akan
    // menerima keduanya sebagai 18 kalau validasinya cuma mengandalkan Number.
    for (const jahat of ["17", "0", "abc", "18.0", " 18", "99", "-18", ""]) {
      state.usiaDiperlukan = 18;
      usiaDikirim.length = 0;
      const res = await minta(`?id=1788933611579&usia=${encodeURIComponent(jahat)}`);
      expect(res.status, `usia=${JSON.stringify(jahat)} seharusnya ditolak`).toBe(403);
      // Nilai kotor tak boleh ikut diteruskan ke mitra.
      expect(usiaDikirim).toEqual([null]);
    }
  });

  it("film biasa TIDAK dipaksa lewat gerbang, walau usia dikirim", async () => {
    state.usiaDiperlukan = 0;
    const res = await minta("?id=1788933611579&usia=18");
    expect(res.status).toBe(200);
  });

  it("gerbang anti-IDOR tetap lebih dulu — usia tidak bisa dipakai menembus daftar", async () => {
    state.usiaDiperlukan = 18;
    const res = await minta("?id=9999999999&usia=18");
    expect(res.status).toBe(404);
    expect(dipanggilDengan).toEqual([]);
  });

  it("penolakan 403 tidak boleh ikut tersimpan cache bersama", async () => {
    // Balasannya bergantung pada pernyataan usia; tersimpan di cache bersama =
    // satu penonton membuka gerbang, penonton lain ikut terbuka.
    state.usiaDiperlukan = 18;
    const res = await minta("?id=1788933611579");
    expect(res.headers.get("Cache-Control")).toContain("no-store");
  });
});

describe("GET /api/playly/video — WAJIB menunjuk, bukan menyalurkan", () => {
  it("balasannya JSON kecil berisi alamat, BUKAN isi video", async () => {
    const res = await minta("?id=1788933611579");
    expect(res.headers.get("Content-Type")).toContain("application/json");
    // Kalau suatu saat route ini diubah jadi penyalur video, badannya tidak
    // akan lagi berupa JSON pendek berisi videoUrl dan tes ini merah.
    const teks = await res.text();
    expect(teks.length).toBeLessThan(2000);
    expect(JSON.parse(teks).videoUrl).toBe(state.videoUrl);
  });

  it("alamat bertanda tangan TIDAK boleh disimpan CDN (umurnya cuma ~6 jam)", async () => {
    const res = await minta("?id=1788933611579");
    expect(res.headers.get("Cache-Control")).toContain("no-store");
  });
});
