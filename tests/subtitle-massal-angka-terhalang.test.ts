// @vitest-environment jsdom
//
// Penjaga ANGKA FILM YANG TERHALANG di panel "Isi otomatis semua film".
//
// KENAPA ADA (owner 2026-12-09): hitungan "belum punya nomor IMDb" dulu HANYA
// muncul kalau daftar layaknya KOSONG. Selama masih ada film yang bisa
// dikerjakan, film yang terhalang tak pernah disebut sama sekali — owner
// menjalankan isi massal berulang kali dan tak pernah tahu sebagian katalognya
// memang tidak ikut. Terukur hari itu: 89 film dari 793 tertinggal diam-diam.
//
// ⚠️ Kerusakan yang dijaga SENYAP: angkanya hilang lagi, atau angkanya tampil
// tapi SALAH (mis. ikut menghitung film yang sudah terisi, atau tidak ikut
// berubah saat bahasanya diganti). Tak satu pun memunculkan error.
import { describe, it, expect } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import PlaylySubtitleManager, {
  type InfoImdbSubtitle,
} from "../app/components/admin/PlaylySubtitleManager";
import type { PlaylySubtitleIndeks } from "../lib/store";
import type { PlaylyVideo } from "../lib/playly";

const film = (n: number): PlaylyVideo =>
  ({
    id: `v${n}`,
    title: `Film ${n}`,
    durationSeconds: 120,
    durationLabel: "2:00",
    creator: "coklat",
    embedUrl: `https://playly.test/${n}/embed`,
    thumbnail: null,
  }) as PlaylyVideo;

const infoImdb = (n: number): InfoImdbSubtitle => ({
  imdbId: `tt${1000000 + n}`,
  title: `Film ${n}`,
  year: "2026",
});

/**
 * Gambar panelnya dengan komposisi yang ditentukan.
 * `punyaImdb` & `sudahPunyaId` memakai nomor film, bukan videoId, supaya
 * susunan tesnya terbaca.
 */
function gambar(opsi: {
  jumlah: number;
  punyaImdb: number[];
  sudahPunya?: { nomor: number; lang: string }[];
}) {
  const imdb: Record<string, InfoImdbSubtitle> = {};
  for (const n of opsi.punyaImdb) imdb[`v${n}`] = infoImdb(n);

  const indeks: PlaylySubtitleIndeks = {};
  for (const s of opsi.sudahPunya ?? []) {
    indeks[`v${s.nomor}`] = {
      [s.lang]: {
        lang: s.lang,
        bytes: 1024,
        geserDetik: 0,
        sumber: "cari",
        alamat: "",
        diperbaruiPada: "2026-12-09T00:00:00.000Z",
      },
    };
  }

  return renderToStaticMarkup(
    createElement(PlaylySubtitleManager, {
      videos: Array.from({ length: opsi.jumlah }, (_, i) => film(i + 1)),
      initialIndeks: indeks,
      imdb,
    }),
  );
}

/** Teks polos tanpa tag, supaya angka & kalimatnya bisa dicocokkan utuh. */
const polos = (html: string) => html.replace(/<[^>]*>/g, "").replace(/\s+/g, " ");

/**
 * HANYA baris pembagian film ("Untuk bahasa …"), dipotong sebelum label
 * "Bahasa" milik pilihan di bawahnya.
 *
 * Dipersempit dengan sengaja: paragraf penjelasan di atasnya memuat kalimat
 * "Film yang bahasanya sudah terisi dilewati", jadi memeriksa seluruh halaman
 * akan cocok dengan kalimat yang BUKAN yang sedang diuji — tes lolos/gagal
 * karena teks yang salah.
 */
function barisAngka(html: string): string {
  const teks = polos(html);
  const a = teks.indexOf("Untuk bahasa");
  if (a < 0) return "";
  const b = teks.indexOf("Bahasa", a + "Untuk bahasa".length);
  return teks.slice(a, b < 0 ? teks.length : b);
}

describe("angka film yang TERHALANG di panel isi massal", () => {
  it("menyebut film tanpa IMDb WALAU masih ada film yang bisa dikerjakan", () => {
    // 10 film, 6 punya IMDb -> 4 terhalang. Daftar layaknya TIDAK kosong,
    // dan justru di keadaan inilah angka itu dulu tidak pernah muncul.
    const teks = barisAngka(gambar({ jumlah: 10, punyaImdb: [1, 2, 3, 4, 5, 6] }));

    expect(teks).toContain("6 film siap diisi");
    expect(teks).toContain("4 tidak bisa ikut");
    expect(teks).toContain("belum punya nomor IMDb");
  });

  it("film yang SUDAH terisi tidak ikut dihitung sebagai terhalang", () => {
    // Film 7 tidak punya IMDb TAPI subtitle Indonesianya sudah ada, jadi ia
    // bukan penghalang apa pun. Kalau ikut terhitung, owner disuruh
    // mencocokkan IMDb untuk film yang sebetulnya sudah selesai.
    const teks = barisAngka(
      gambar({
        jumlah: 10,
        punyaImdb: [1, 2, 3, 4, 5, 6],
        sudahPunya: [{ nomor: 7, lang: "id" }],
      }),
    );

    expect(teks).toContain("6 film siap diisi");
    expect(teks).toContain("3 tidak bisa ikut");
    expect(teks).toContain("1 sudah terisi");
  });

  it("film yang sudah punya BAHASA LAIN tetap dihitung terhalang", () => {
    // "Sudah punya" dinilai PER BAHASA. Film 7 punya Mandarin tapi tidak punya
    // Indonesia dan tidak punya IMDb -> untuk Indonesia ia tetap terhalang.
    const teks = barisAngka(
      gambar({
        jumlah: 10,
        punyaImdb: [1, 2, 3, 4, 5, 6],
        sudahPunya: [{ nomor: 7, lang: "zh" }],
      }),
    );

    expect(teks).toContain("4 tidak bisa ikut");
    expect(teks).not.toContain("sudah terisi");
  });

  it("nol film terhalang = kalimatnya TIDAK muncul (jangan bising tanpa sebab)", () => {
    const teks = barisAngka(gambar({ jumlah: 5, punyaImdb: [1, 2, 3, 4, 5] }));
    expect(teks).toContain("5 film siap diisi");
    expect(teks).not.toContain("tidak bisa ikut");
  });

  it("menyebut bahasa yang sedang dipilih, supaya angkanya tidak ambigu", () => {
    const teks = barisAngka(gambar({ jumlah: 3, punyaImdb: [1, 2, 3] }));
    expect(teks).toContain("Untuk bahasa Indonesia");
  });
});
