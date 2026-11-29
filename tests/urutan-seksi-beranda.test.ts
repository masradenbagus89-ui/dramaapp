// Penjaga URUTAN SEKSI HALAMAN DEPAN — owner 2026-11-29.
//
// ⚠️ KENAPA INI PERLU ADA. Sampai 2026-11-28 urutan seksi beranda NOL dijaga:
// `URUTAN_SEKSI_BERANDA` diubah total (seksi pertama ditukar, dua seksi
// bertukar tempat) dan seluruh 2.953 tes tetap hijau. Artinya siapa pun bisa
// menyusun ulang beranda tanpa satu pun error — yang berubah cuma halaman
// depan yang tidak lagi sesuai permintaan owner, dan itu baru ketahuan kalau
// ada manusia yang kebetulan membukanya.
//
// Owner sudah TIGA KALI menentukan urutan ini secara eksplisit (2026-11-24,
// 2026-11-28, 2026-11-29), jadi ia keputusan yang dipegang, bukan selera sesaat.
import { describe, it, expect } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import TabKatalogTampilan from "../app/components/beranda/TabKatalogTampilan";
import {
  JUDUL_SEKSI_KUALITAS,
  SEKSI_FILM,
  SEKSI_KUALITAS,
  TAB_BAWAAN,
  URUTAN_SEKSI_BERANDA,
} from "../lib/tab-katalog";
import { JUDUL_BARIS_VIDEO } from "../lib/beranda-video";
import type { Drama } from "../lib/types";
import type { PlaylyVideoPublik } from "../lib/playly-publik";

/**
 * Urutan yang diminta owner 2026-11-29, ditulis sebagai yang DILIHAT penonton:
 * *"Urutan kategori di halaman beranda: 1.Kualitas Terbaik 2.Update Terbaru
 * 3.Terpopuler 4.Rekomendasi"*.
 *
 * Dua judul pertama diambil dari konstantanya, bukan diketik ulang — kalau
 * owner mengganti namanya lagi, tes ini ikut dan tidak merah palsu.
 * (Susunan 2026-11-28 yang digantikan: Film Terbaru · Drama Asia · Terpopuler ·
 * Rekomendasi.)
 */
const URUTAN_DIMINTA = [
  JUDUL_SEKSI_KUALITAS,
  JUDUL_BARIS_VIDEO,
  "Terpopuler",
  "Rekomendasi",
] as const;

const KATALOG: Drama[] = Array.from({ length: 40 }, (_, i) => ({
  id: `d${i}`,
  title: `Drama ${i}`,
  category: "Action",
  episodes: 10,
  views: `${i}K`,
  synopsis: "",
  gradient: "from-zinc-800 to-black",
  year: i % 2 ? "2026" : "2025",
  imdbRating: "8.0",
}));

const film = (i: number): PlaylyVideoPublik => ({
  id: `v${i}`,
  title: `Film ${i}`,
  durationSeconds: 7200,
  durationLabel: "2:00:00",
  creator: "",
  embedUrl: "https://contoh.test/embed",
  thumbnail: "https://contoh.test/sampul.jpg",
  dramaTitle: null,
  dramaHref: null,
  episode: null,
  // Tahun & rating sengaja LOLOS syarat seksi "Kualitas Terbaik" (dua tahun
  // terbaru + rating >= AMBANG_RATING_KUALITAS) supaya seksi itu benar-benar
  // tergambar; kalau tidak, tes urutan di bawah lulus hampa.
  year: i % 2 ? "2026" : "2025",
  genre: null,
  kategori: null,
  rating: "8.0",
  contentRating: null,
  country: null,
  quality: null,
});

// Kolam sengaja LEBIH dari dua jendela (20 kartu per seksi): "Kualitas Terbaik"
// menghindari judul yang sudah dipakai "Update Terbaru", jadi kolam pendek
// membuatnya jatuh ke jaring pengaman dan penjaga ini menguji keadaan yang
// bukan keadaan sebenarnya.
const KOLAM = Array.from({ length: 60 }, (_, i) => film(i));

const html = renderToStaticMarkup(
  createElement(TabKatalogTampilan, {
    dramas: KATALOG,
    tab: TAB_BAWAAN,
    semua: false,
    seksiLengkap: true,
    videos: KOLAM.slice(0, 20),
    filmSeksi: KOLAM,
  }),
);

describe("urutan seksi halaman depan (owner 2026-11-29)", () => {
  it("keempat judul tergambar", () => {
    for (const judul of URUTAN_DIMINTA) {
      expect(html, `seksi "${judul}" hilang dari beranda`).toContain(
        `>${judul}<`,
      );
    }
  });

  it("urutannya persis seperti yang diminta owner", () => {
    // Diuji dari POSISI di HTML, bukan dari konstanta: konstanta yang benar
    // tetap bisa digambar dengan urutan lain kalau komponennya menyusun
    // ulang sendiri (ia memang punya aturan "tab aktif naik ke atas").
    const posisi = URUTAN_DIMINTA.map((judul) => ({
      judul,
      di: html.indexOf(`>${judul}<`),
    }));
    for (const p of posisi) {
      expect(p.di, `seksi "${p.judul}" tidak tergambar`).toBeGreaterThan(-1);
    }
    const terurut = [...posisi].sort((a, b) => a.di - b.di).map((p) => p.judul);
    expect(
      terurut,
      "urutan seksi beranda menyimpang dari permintaan owner",
    ).toEqual([...URUTAN_DIMINTA]);
  });

  it("daftar sumbernya juga terkunci, dan tetap empat seksi", () => {
    // Pagar kedua: kalau daftar ini berubah, yang di atas ikut berubah arti.
    // Keduanya sengaja diperiksa — satu menjaga niat, satu menjaga hasil.
    expect(URUTAN_SEKSI_BERANDA).toEqual([
      SEKSI_KUALITAS,
      SEKSI_FILM,
      "terpopuler",
      "rekomendasi",
    ]);
    expect(
      URUTAN_SEKSI_BERANDA,
      "owner meminta beranda tepat empat seksi",
    ).toHaveLength(4);
  });

  it("tab yang DIPILIH penonton tetap naik ke atas", () => {
    // Perilaku lama (owner 2026-10-09) yang sengaja DIPERTAHANKAN saat urutan
    // dibetulkan — yang dikecualikan cuma tab BAWAAN, sebab itu keadaan awal
    // halaman dan bukan sebuah klik. Tanpa penjaga ini, membetulkan urutan
    // beranda gampang sekali ikut mematikan umpan balik kliknya.
    const dipilih = renderToStaticMarkup(
      createElement(TabKatalogTampilan, {
        dramas: KATALOG,
        tab: "terpopuler",
        semua: false,
        seksiLengkap: true,
        videos: KOLAM.slice(0, 20),
        filmSeksi: KOLAM,
      }),
    );
    const iTerpopuler = dipilih.indexOf(">Terpopuler<");
    const iKualitas = dipilih.indexOf(`>${JUDUL_SEKSI_KUALITAS}<`);
    expect(iTerpopuler, "seksi Terpopuler tidak tergambar").toBeGreaterThan(-1);
    expect(
      iTerpopuler,
      "tab yang diklik tidak lagi naik ke atas — kliknya jadi tak terasa",
    ).toBeLessThan(iKualitas);
  });

  it('seksi "Drama Asia" tidak digambar lagi di beranda', () => {
    // Owner mencabutnya 2026-11-29 bersama susunan empat seksi barunya: nama
    // itu tak ada di daftarnya. Tab "update" TETAP hidup (`/katalog?tab=update`
    // masih mendarat benar) — yang dicabut cuma seksinya dari halaman depan,
    // jadi yang diperiksa di sini HTML beranda.
    expect(html, 'seksi "Drama Asia" muncul lagi di beranda').not.toContain(
      ">Drama Asia<",
    );
  });

  it('seksi "Top Bulan Ini" tidak digambar lagi di beranda', () => {
    // Dicabut owner 2026-11-28. Dipertahankan sebagai penjaga karena
    // `filmSeksiTopBulanIni` sengaja masih ada di kode — gampang terpasang
    // kembali tanpa sadar.
    expect(
      html,
      'seksi "Top Bulan Ini" muncul lagi di beranda',
    ).not.toContain(">Top Bulan Ini<");
  });

  it('nama seksi "Nonton Bareng" tidak dipakai lagi sebagai judul seksi', () => {
    // Nama itu kini HANYA milik fitur room tonton-bersama. Dua hal berbeda
    // dengan nama sama di satu halaman sudah pernah membuat owner sendiri
    // tertukar, dan itulah alasan ia diganti.
    expect(
      html,
      'judul seksi "Nonton Bareng" muncul lagi di beranda',
    ).not.toContain(">Nonton Bareng<");
  });

  it('judul lama "Film Terbaru" sudah tidak dipakai', () => {
    // Owner 2026-11-29 mengganti nama seksi itu jadi "Update Terbaru". Dijaga
    // karena nama lamanya masih tertulis di banyak komentar & dokumen — mudah
    // sekali tersalin kembali ke konstantanya.
    expect(JUDUL_BARIS_VIDEO).toBe("Update Terbaru");
    expect(html, 'judul lama "Film Terbaru" muncul lagi').not.toContain(
      ">Film Terbaru<",
    );
  });
});
