// Penjaga PEMASANGAN kartu video — owner 2026-09-26.
//
// Kenapa terpisah dari tests/beranda-video.test.ts: di sana yang diuji ATURAN
// penyusunan barisnya (fungsi murni), dan aturan itu bisa benar sempurna
// sementara kartunya tidak pernah tergambar di layar. Celah itu bukan
// hipotetis — `DownloadButton` pernah tayang lengkap dengan 9 tes hijau
// sementara NOL halaman mengimpornya (pelajaran 2026-09-23), dan build, tsc,
// serta npm test semuanya diam.
import { describe, it, expect } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { readFileSync } from "node:fs";
import FeaturedRow from "../app/components/beranda/FeaturedRow";
import type { KartuKatalog } from "../lib/beranda-video";
import type { PlaylyVideoPublik } from "../lib/playly-publik";

function video(
  id: string,
  ubah: Partial<PlaylyVideoPublik> = {},
): PlaylyVideoPublik {
  return {
    id,
    title: `Video ${id}`,
    durationSeconds: 140,
    durationLabel: "2:20",
    creator: "coklat",
    embedUrl: `https://playly-dashboard.vercel.app/id/${id}/embed`,
    thumbnail: "https://contoh.test/sampul.jpg",
    poster: "https://contoh.test/sampul.jpg",
    dramaTitle: null,
    dramaHref: null,
    episode: null,
    year: null,
    genre: null,
    kategori: null,
    rating: null,
    contentRating: null,
    country: null,
    quality: null,
    ...ubah,
  };
}

const kartuVideo = (v: PlaylyVideoPublik): KartuKatalog => ({
  jenis: "video",
  video: v,
});

const render = (items: KartuKatalog[]) =>
  renderToStaticMarkup(
    createElement(FeaturedRow, { title: "Film Terbaru", items }),
  );

describe("baris beranda menggambar kartu video", () => {
  it("judul videonya benar-benar tergambar", () => {
    const html = render([kartuVideo(video("v1", { title: "Arcadian" }))]);
    expect(
      html,
      "kartu video tidak tergambar — barisnya akan terlihat kosong di beranda",
    ).toContain("Arcadian");
  });

  it("kartunya menuju halaman tonton, bukan halaman drama", () => {
    const html = render([kartuVideo(video("98765", { title: "Arcadian" }))]);
    expect(html).toContain('href="/tonton/arcadian-98765"');
    // Pagar: jangan sampai video diarahkan ke /drama/<id> — halaman itu
    // membaca katalog Supabase dan akan membalas 404 untuk id video.
    expect(html).not.toContain('href="/drama/98765"');
  });

  it("sampulnya dipasang dari alamat Playly apa adanya", () => {
    const html = render([kartuVideo(video("v1"))]);
    expect(html).toContain('src="https://contoh.test/sampul.jpg"');
  });

  it("video tanpa poster menulis \"No poster\" — thumb TIDAK dipakai (aturan Playly 2026-12-16)", () => {
    const html = render([
      kartuVideo(
        video("v1", {
          poster: null,
          thumbnail: "https://contoh.test/thumb-16x9.jpg",
          title: "Tanpa Sampul",
        }),
      ),
    ]);
    expect(html).toContain("Tanpa Sampul");
    expect(html).toContain("No poster");
    expect(html).not.toContain("thumb-16x9.jpg");
    expect(html).not.toContain("src=\"null\"");
  });

  it("durasi dipajang, dan '-' berarti JANGAN dipajang", () => {
    expect(render([kartuVideo(video("v1"))])).toContain("2:20");
    // Pembanding: tanpa ini, "durasi tidak muncul" tak bisa dibedakan dari
    // "durasinya tak pernah digambar sama sekali".
    const tanpaDurasi = render([
      kartuVideo(video("v1", { durationLabel: "-" })),
    ]);
    expect(tanpaDurasi).not.toContain(">-<");
  });

  it("baris kosong tidak menggambar apa pun", () => {
    expect(render([])).toBe("");
  });
});

// ===========================================================================
// PEMASANGAN di halaman yang benar.
// ===========================================================================
describe("beranda benar-benar memakai baris gabungan", () => {
  const sumber = readFileSync(
    "app/components/beranda/CatalogBrowser.tsx",
    "utf-8",
  );

  it("menyusun barisnya dengan barisBerandaGabungan", () => {
    expect(
      sumber,
      "beranda kembali memakai homeCatalogRows langsung — videonya hilang " +
        "dari baris kategori tanpa satu pun error",
    ).toContain("barisBerandaGabungan(dramas, playlyVideos)");
  });

  it("mengoper isinya lewat prop `items`, bukan `dramas`", () => {
    // `dramas={row.items}` akan gagal typecheck sekarang, tapi penjaga ini ada
    // untuk arah sebaliknya: seseorang "merapikan" dengan membongkar bungkusnya
    // jadi daftar drama saja, dan kartu video lenyap diam-diam.
    expect(sumber).toMatch(/items=\{row\.items\}/);
  });
});

describe("halaman depan & Shorts SENGAJA tidak ikut berubah", () => {
  // Owner meminta videonya masuk BERANDA. Halaman depan dan Shorts memanggil
  // homeCatalogRows langsung, dan itu harus tetap begitu — Shorts khususnya
  // salah tempat: isinya cuplikan pendek, sedangkan video ini sampai 1,5 jam.
  // 🪤 DIBETULKAN 2026-10-28 — versi lama tes ini adalah PENJAGA PALSU untuk
  // `app/page.tsx`. Ia menuntut berkas itu memuat teks "homeCatalogRows", dan
  // itu memang hijau — tapi HANYA karena namanya disebut di dalam KOMENTAR
  // ("homeCatalogRows() TIDAK dihapus dari lib: …"). Halaman depan tak pernah
  // benar-benar memanggilnya. Begitu komentar itu ikut terbawa saat halaman
  // dirapikan, tesnya merah — padahal nol perilaku berubah.
  //
  // Pelajarannya: `toContain("namaFungsi")` atas SELURUH isi berkas tidak bisa
  // membedakan "dipakai" dari "disebut". Premis yang begitu memberi rasa aman
  // palsu. Yang diperiksa sekarang: `app/shorts/page.tsx` benar-benar
  // MENGIMPOR + memanggilnya, dan keduanya tetap menjauhi baris gabungan.
  it("app/shorts/page.tsx benar-benar memanggil homeCatalogRows", () => {
    const isi = readFileSync("app/shorts/page.tsx", "utf-8");
    const impor = isi.match(/^import[\s\S]*?;$/gm)?.join(" ") ?? "";
    expect(impor).toContain("homeCatalogRows");
    expect(isi).toMatch(/homeCatalogRows\(/);
  });

  for (const berkas of ["app/page.tsx", "app/shorts/page.tsx"]) {
    it(`${berkas} TIDAK memakai baris gabungan`, () => {
      const isi = readFileSync(berkas, "utf-8");
      expect(
        isi,
        `${berkas} ikut memakai baris gabungan — itu perubahan cakupan yang ` +
          `belum diminta owner`,
      ).not.toContain("barisBerandaGabungan");
    });
  }
});

describe("lencana TAHUN di kartu video (owner 2026-11-09)", () => {
  // Owner: "tambahkan di kiri bawah buat tahun tayang otomatis karena di film
  // belum ada tahun". Datanya SUDAH ada di PlaylyVideoPublik (`year`, diisi
  // dari data IMDb) — yang belum ada cuma penggambarannya. Diukur di produksi:
  // 408 dari 489 video punya tahun.
  it("tahun tergambar kalau datanya ada", () => {
    const html = render([kartuVideo(video("v1", { year: "2023" }))]);
    expect(
      html,
      "tahun tidak tergambar — padahal datanya ada di video.year",
    ).toContain("2023");
  });

  it("tahun KOSONG tidak diganti tanda hubung", () => {
    // 81 video belum dicocokkan ke IMDb sehingga tahunnya kosong. Memajang
    // "—" di situ cuma menambah coretan tanpa memberi tahu apa pun — aturan
    // yang sama dengan rating & kualitas di kartu ini (lib/lencana-kartu.ts).
    const html = render([kartuVideo(video("v1", { year: null }))]);
    expect(html).not.toContain("—");
    expect(html).not.toContain(">-<");
  });

  it("durasi tetap di kanan walau tahun tidak digambar", () => {
    // `justify-between` menarik satu-satunya anak ke KIRI kalau pasangannya
    // hilang — itu sebabnya ada pengisi kosong di KartuVideo. Tanpa penjaga
    // ini, durasi diam-diam pindah pojok pada 81 video tanpa tahun.
    const html = render([
      kartuVideo(video("v1", { year: null, durationLabel: "1:45" })),
    ]);
    expect(html).toContain("1:45");
    expect(html).toContain("justify-between");
  });

  it("tahun dan durasi bisa tergambar BERSAMAAN", () => {
    const html = render([
      kartuVideo(video("v1", { year: "2024", durationLabel: "2:10" })),
    ]);
    expect(html).toContain("2024");
    expect(html).toContain("2:10");
  });
});
