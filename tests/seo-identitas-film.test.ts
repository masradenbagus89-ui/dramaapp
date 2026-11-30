// Penjaga IDENTITAS SITUS di mata mesin pencari (owner 2026-11-30:
// *"sekarang layarindo cenderung ke film"*).
//
// KENAPA perlu dijaga mesin, bukan cukup diubah sekali. Teks di berkas ini
// tidak menggambar apa pun di layar — ia hanya dibaca Google dan pemindai link
// WhatsApp/Facebook. Kalau salah satunya kembali berbunyi "drama China", TIDAK
// ADA gejala sama sekali: halaman tetap 200, build tetap hijau, tampilan tetap
// sama persis. Yang berubah cuma situs ini muncul sebagai situs apa di hasil
// pencarian — dan itu baru ketahuan berminggu-minggu kemudian, saat pengunjung
// yang datang ternyata mencari hal lain.
//
// Dibaca sebagai TEKS, bukan diimpor. Mengimpor app/layout.tsx menarik serta
// next/font/google dan globals.css — berat, dan kegagalannya tidak ada
// hubungannya dengan yang mau dijaga di sini. Pola baca-berkas ini sudah
// dipakai tests/komentar-lengkap.test.ts.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";

const baca = (f: string) => readFileSync(f, "utf-8");

/**
 * Frasa kata-kunci yang diminta owner, ditulis UTUH. Dipakai sebagai satu
 * konstanta supaya tes ini tidak ikut-ikutan punya dua ejaan yang berbeda.
 */
const FRASA = "Nonton Film Online Subtitle Indonesia";

/**
 * Berkas yang isinya DIBACA MESIN PENCARI / pemindai link, beserta namanya
 * dalam bahasa yang owner kenal. Hanya berkas yang teksnya sampai ke publik —
 * komentar kode yang menyebut "drama China" untuk menjelaskan sejarah justru
 * HARUS boleh ada, dan itu sebabnya pemeriksaan di bawah menyaring komentar.
 */
const BERKAS_PUBLIK: { file: string; sebutan: string }[] = [
  { file: "app/layout.tsx", sebutan: "judul & deskripsi seluruh situs" },
  { file: "app/page.tsx", sebutan: "halaman depan" },
  { file: "app/beranda/page.tsx", sebutan: "halaman beranda" },
  { file: "app/discover/page.tsx", sebutan: "halaman jelajahi" },
  { file: "app/shorts/page.tsx", sebutan: "halaman shorts" },
  { file: "app/opengraph-image.tsx", sebutan: "gambar preview share" },
  { file: "app/components/beranda/FooterSitus.tsx", sebutan: "kaki situs" },
];

/**
 * Buang baris komentar supaya yang diperiksa hanya teks yang benar-benar
 * dikirim ke pengunjung. Tanpa ini, komentar yang mencatat *"dulu berbunyi
 * drama China"* akan membuat tes merah — dan catatan sejarah itu justru yang
 * mencegah orang berikutnya mengembalikannya.
 *
 * Sengaja kasar (baris `//`, `*`, `/*`): ia hanya perlu memisahkan komentar
 * dari string JSX di berkas-berkas ini, bukan jadi parser TypeScript.
 */
function tanpaKomentar(isi: string): string {
  return isi
    .split("\n")
    .filter((baris) => {
      const t = baris.trim();
      return !t.startsWith("//") && !t.startsWith("*") && !t.startsWith("/*");
    })
    .join("\n");
}

describe("identitas situs: FILM, bukan drama China", () => {
  it.each(BERKAS_PUBLIK)(
    "$sebutan tidak lagi menjual diri sebagai drama China",
    ({ file }) => {
      const teks = tanpaKomentar(baca(file));

      expect(teks).not.toMatch(/[Dd]rama China/);
    },
  );

  it("judul & deskripsi seluruh situs memakai frasa yang diminta owner", () => {
    const layout = baca("app/layout.tsx");

    // Judul = baris paling atas yang dibaca Google untuk halaman depan.
    expect(layout).toContain(FRASA);
    // Deskripsi memakai ejaan huruf kecil di tengah kalimat; yang dijaga di
    // sini kata kuncinya ada, bukan huruf besar-kecilnya.
    expect(layout.toLowerCase()).toContain("film online subtitle indonesia");
  });

  it("judul & deskripsi ditulis SEKALI, dipakai dua kali", () => {
    // Sebelum 2026-11-30 kalimat yang sama ditulis ulang di `title` dan di
    // `openGraph`. Dua salinan satu kalimat pasti melenceng begitu salah
    // satunya disunting — dan melencengnya tidak menimbulkan error apa pun.
    const layout = baca("app/layout.tsx");

    expect(layout).toContain("const JUDUL_SITUS");
    expect(layout).toContain("const DESKRIPSI_SITUS");
    expect(layout).toMatch(/title:\s*JUDUL_SITUS/);
    expect(layout).toMatch(/description:\s*DESKRIPSI_SITUS/);
  });

  it("halaman depan punya satu <h1> yang menyebut film", () => {
    // Halaman depan meniru situs katalog pembanding yang tak punya judul
    // teks, jadi <h1>-nya sengaja tak terlihat (`sr-only`) — tapi ia tetap
    // sinyal terkuat yang dibaca Google tentang "halaman ini soal apa".
    const depan = baca("app/page.tsx");

    expect(depan).toContain('<h1 className="sr-only">');
    expect(depan).toContain(FRASA);
  });

  it("kaki situs tetap jujur: serial & drama TIDAK dihapus", () => {
    // Pagar arah sebaliknya. Katalognya memang masih memuat serial, dan kolom
    // "Series Update" tepat di sebelah paragraf itu mengantar ke sana.
    // Paragraf yang menjanjikan "cuma film" akan membuat pengunjung dari
    // Google merasa tertipu begitu membuka tab Series — jadi menghapus kata
    // "serial" demi terdengar lebih fokus justru sebuah kemunduran.
    const kaki = baca("app/components/beranda/FooterSitus.tsx");
    const teks = tanpaKomentar(kaki);

    expect(teks).toContain(FRASA);
    expect(teks).toMatch(/serial dan drama/);
  });

  it("halaman shorts netral — tidak ikut mengklaim film", () => {
    // Isinya `homeCatalogRows` (katalog Supabase): cuplikan pendek, sebagian
    // besar bukan film layar lebar. Melepas "Drama China" dari sini benar,
    // tapi menggantinya dengan "film" akan mengirim pengunjung Google ke
    // halaman yang isinya lain.
    const shorts = tanpaKomentar(baca("app/shorts/page.tsx"));

    expect(shorts).toContain("Cuplikan Video Pendek");
    expect(shorts).not.toMatch(/[Ff]ilm/);
  });
});
