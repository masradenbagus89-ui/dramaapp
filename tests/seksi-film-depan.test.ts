// Penjaga seksi "Film Terbaru" di HALAMAN DEPAN — owner 2026-10-09:
// "tambahin film terbaru jadi khusus buat film bukan drama, karena dramaku
// sudah ada 164 film".
//
// ⚠️ KENAPA TES INI WAJIB ADA, bukan cukup dilihat di layar: film datang dari
// penyedia video LUAR yang butuh kunci API, dan kunci itu hanya ada di server
// produksi. Di komputer mana pun daftarnya SELALU kosong, jadi seksi ini
// MUSTAHIL dibuktikan lewat localhost maupun screenshot. Tes dengan film
// buatan adalah satu-satunya cara membuktikan ia benar-benar tergambar
// sebelum tayang.
//
// Diuji DUA ARAH dengan sengaja: "seksi tidak muncul saat film kosong" kalau
// berdiri sendiri TIDAK bisa dibedakan dari "seksinya tak pernah dibuat".
import { describe, it, expect } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import TabKatalogTampilan from "../app/components/beranda/TabKatalogTampilan";
import { KUNCI_BARIS_VIDEO, JUDUL_BARIS_VIDEO } from "../lib/beranda-video";
import { TAB_BAWAAN, type TabKey } from "../lib/tab-katalog";

/**
 * Seksi beranda yang isinya DRAMA KATALOG — dipakai tes di bawah sebagai
 * patokan "yang bukan film".
 *
 * Sejak owner mencabut "Drama Asia" (2026-11-29) tinggal satu: "Terpopuler".
 * Ditulis sebagai konstanta bernama supaya kalau susunan seksi berubah lagi,
 * yang perlu dibetulkan cuma satu baris ini — bukan diburu di tiga tes.
 */
const SEKSI_DRAMA_BERANDA: TabKey = "terpopuler";
import type { Drama } from "../lib/types";
import type { PlaylyVideoPublik } from "../lib/playly-publik";

const KATALOG: Drama[] = Array.from({ length: 12 }, (_, i) => ({
  id: `d${i}`,
  title: `Drama Serial ${i}`,
  category: "Action",
  episodes: 10,
  views: `${i}K`,
  synopsis: "",
  gradient: "from-zinc-800 to-black",
  year: "2025",
  imdbRating: "8.0",
}));

const film = (i: number): PlaylyVideoPublik => ({
  id: `v${i}`,
  title: `Film Layar Lebar ${i}`,
  durationSeconds: 7200,
  durationLabel: "2:00:00",
  creator: "",
  embedUrl: "https://contoh.test/embed",
  thumbnail: null,
  dramaTitle: null,
  dramaHref: null,
  episode: null,
  year: "2026",
  genre: null,
  kategori: null,
  rating: null,
  contentRating: null,
  country: null,
  quality: null,
});

const render = (videos: PlaylyVideoPublik[]) =>
  renderToStaticMarkup(
    createElement(TabKatalogTampilan, {
      dramas: KATALOG,
      tab: TAB_BAWAAN,
      semua: false,
      seksiLengkap: true,
      videos,
    }),
  );

describe('seksi "Film Terbaru" di halaman depan', () => {
  it("tergambar saat ada film, dengan judul & tujuan SEMUA ke /film", () => {
    const html = render([film(1), film(2), film(3)]);

    expect(html).toContain(`id="seksi-${KUNCI_BARIS_VIDEO}"`);
    expect(html).toContain(JUDUL_BARIS_VIDEO);
    expect(html).toContain('href="/film"');
    expect(html).toContain("Film Layar Lebar 1");
    expect(html).toContain("Film Layar Lebar 3");
  });

  it("berisi FILM saja — tak ada drama yang menyelinap ke dalamnya", () => {
    const html = render([film(1)]);
    const mulai = html.indexOf(`id="seksi-${KUNCI_BARIS_VIDEO}"`);
    // ⚠️ PATOKAN DRAMANYA `SEKSI_DRAMA_BERANDA` ("terpopuler"), bukan lagi
    // "Drama Asia" (2026-11-29). Owner mencabut seksi itu dari beranda saat
    // mendaftar ulang empat seksinya, jadi "Terpopuler" kini SATU-SATUNYA
    // seksi beranda yang isinya drama katalog.
    const drama = html.indexOf(`id="seksi-${SEKSI_DRAMA_BERANDA}"`);
    // ⚠️ BATAS AKHIRNYA dicari sebagai "seksi BERIKUTNYA apa pun", bukan
    // dipaku ke satu nama: susunan seksi beranda sudah berubah empat kali
    // dalam enam hari, dan patokan bernama akan patah tiap kali urutannya
    // disusun ulang — merah karena alasan yang salah.
    const berikut = html.indexOf('id="seksi-', mulai + 1);

    // Update Terbaru di ATAS Terpopuler — urutan owner 2026-11-29 (1. Kualitas
    // Terbaik 2. Update Terbaru 3. Terpopuler 4. Rekomendasi). Seksi 1 & 4
    // tidak ikut tergambar di sini karena `filmSeksi` sengaja tidak dioper:
    // keduanya memang menghilang saat kolam film kosong.
    expect(drama).toBeGreaterThanOrEqual(0);
    expect(mulai).toBeLessThan(drama);
    expect(berikut, "tak ada seksi apa pun sesudah Update Terbaru").toBeGreaterThan(
      mulai,
    );
    const isiSeksiFilm = html.slice(mulai, berikut);
    expect(isiSeksiFilm).toContain("Film Layar Lebar 1");
    expect(isiSeksiFilm).not.toContain("Drama Serial");
  });

  it("MENGHILANG saat sumber film kosong, dan seksi drama tetap utuh", () => {
    // Keadaan NORMAL di lokal & saat penyedia luar sedang mati. Halaman depan
    // tidak boleh ikut rusak — ini pagarnya.
    const html = render([]);

    expect(html).not.toContain(`id="seksi-${KUNCI_BARIS_VIDEO}"`);
    expect(html).not.toContain('href="/film"');
    expect(html).toContain(`id="seksi-${SEKSI_DRAMA_BERANDA}"`);
    expect(html).toContain("Drama Serial 0");
  });

  it("seksi drama TIDAK ikut kemasukan film", () => {
    const html = render([film(1)]);
    const mulaiDrama = html.indexOf(`id="seksi-${SEKSI_DRAMA_BERANDA}"`);
    const berikut = html.indexOf('id="seksi-', mulaiDrama + 1);
    // "Terpopuler" seksi TERAKHIR yang tergambar saat kolam film kosong
    // (Rekomendasi berisi film, jadi ia menghilang) → batas akhirnya = akhir
    // HTML, bukan seksi berikutnya.
    const isiSeksiDrama = html.slice(
      mulaiDrama,
      berikut < 0 ? undefined : berikut,
    );

    expect(mulaiDrama).toBeGreaterThanOrEqual(0);
    expect(isiSeksiDrama).toContain("Drama Serial 0");
    expect(isiSeksiDrama).not.toContain("Film Layar Lebar");
  });
});
