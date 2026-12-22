// Penjaga PINTU MASUK Nonton Bareng dari beranda (owner 2026-12-05:
// *"ketika klik nonton bareng di beranda loncat ke film dan video … terlalu
// panjang untuk sampai ke nonton bareng"*).
//
// KENAPA mesin yang menjaga. Kerusakan di sini TIDAK PUNYA GEJALA: tombolnya
// tetap tergambar, tetap bisa diklik, halamannya tetap 200 — yang berubah cuma
// ke mana ia mendarat. Persis jenis kemunduran yang sudah terjadi sekali di
// tombol ini: namanya diganti jadi "Nonton Bareng" (2026-11-27) tapi tujuannya
// ketinggalan di `/film`, dan baru ketahuan sembilan hari kemudian ketika
// owner sendiri tertipu oleh tombolnya.
//
// Dibaca sebagai TEKS, bukan dirender: halaman-halaman ini komponen server
// yang menarik katalog Playly + Supabase, dan tak satu pun dari itu ada
// hubungannya dengan pertanyaan "tombolnya mendarat di mana". Pola baca-berkas
// ini sudah dipakai tests/nobar-posisi-tombol.test.ts.
import { describe, it, expect } from "vitest";
import { readFileSync, existsSync } from "node:fs";

const FEATURED = "app/components/beranda/FeaturedRow.tsx";
// Pemilih film pindah ke /nonton-bareng/pilih 2026-12-22; /nonton-bareng kini
// halaman Room Publik (dijaga tests/nobar-room-publik.test.ts). Tombol beranda
// tetap ke /nonton-bareng — dari sana "Jelajahi judul" membawa ke pemilih ini.
const HALAMAN = "app/nonton-bareng/pilih/page.tsx";
const KOTAK = "app/components/nobar/KotakKosongNobar.tsx";
const GRID = "app/components/nobar/PilihFilmNobar.tsx";
const baca = (f: string) => readFileSync(f, "utf-8");

/**
 * Isi berkas TANPA komentar. Dipakai tiap kali tes menuntut sesuatu TIDAK ada:
 * komentar di berkas ini justru MENJELASKAN kenapa `notFound()` dan
 * `PlaylyVideoGrid` sengaja dihindari, jadi memeriksa teks mentah membuat
 * tes merah oleh penjelasannya sendiri — dan godaannya lalu menghapus
 * penjelasan yang berguna demi menghijaukan tes.
 */
const kodeSaja = (f: string) => baca(f).replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, "");

describe("tombol beranda mendarat di fitur Nonton Bareng, bukan daftar film", () => {
  it("HREF_TOMBOL_UTAMA menunjuk /nonton-bareng", () => {
    expect(baca(FEATURED)).toMatch(/export const HREF_TOMBOL_UTAMA = "\/nonton-bareng";/);
  });

  it("alamat tujuannya ditulis SEKALI, tidak disalin ke app/page.tsx", () => {
    // Dua tulisan untuk satu tombol = dua tujuan yang bisa menyimpang tanpa
    // ada yang tahu. Itu sudah pernah terjadi di tombol ini (lihat docblock
    // HREF_TOMBOL_UTAMA), jadi dijaga, bukan cuma dicatat.
    expect(kodeSaja("app/page.tsx")).not.toContain("heroHref=");
  });

  it("halaman tujuannya benar-benar ada", () => {
    expect(existsSync(HALAMAN)).toBe(true);
  });
});

describe("halaman /nonton-bareng tidak pernah jadi jalan buntu", () => {
  // Penangkal pre-mortem: tombol besar di beranda mendarat di sini, jadi
  // membalasnya 404 saat fitur mati membuat tombol itu terbaca sebagai situs
  // rusak. Dua keadaan gagal WAJIB tetap memberi jalan keluar.
  it("TIDAK memakai notFound() — ia menjawab dengan pesan + tautan /film", () => {
    expect(kodeSaja(HALAMAN)).not.toContain("notFound");
    // Kotak pesannya kini komponen bersama — jalan keluar bawaannya /film.
    expect(baca(HALAMAN)).toContain("KotakKosongNobar");
    expect(baca(KOTAK)).toContain('href: "/film"');
  });

  it("menangani DUA keadaan gagal: fitur mati dan daftar film kosong", () => {
    const isi = baca(HALAMAN);

    expect(isi).toContain("nobarAktif()");
    expect(isi).toMatch(/videos\.length === 0/);
  });

  it("DINAMIS — status fitur tidak boleh dibekukan dari waktu build", () => {
    // Diukur 2026-12-05: versi pertama halaman ini statis (`revalidate = 60`),
    // dan Next mem-prerender-nya saat build. Jawaban `nobarAktif()` ikut beku
    // dari waktu build, jadi build tanpa env NOBAR menghasilkan halaman yang
    // menempel di "sedang tidak tersedia" walau servernya hidup saat dibuka.
    // Halaman ini tujuan tombol BESAR di beranda — satu build yang kebetulan
    // tak membaca env membuat pintu utama fiturnya buntu, tanpa gejala lain.
    const isi = kodeSaja(HALAMAN);

    expect(isi).toContain('export const dynamic = "force-dynamic"');
    expect(isi).not.toMatch(/export const revalidate/);
  });

  it("sumber filmnya SAMA dengan /film — dua halaman tak boleh beda daftar", () => {
    expect(baca(HALAMAN)).toContain("getPlaylyVideosGabunganCached");
    expect(baca("app/film/page.tsx")).toContain("getPlaylyVideosGabunganCached");
  });
});

describe("klik kartu LANGSUNG membuat Room, bukan memutar dulu", () => {
  // Inti keluhan owner. Kalau grid ini suatu hari diganti PlaylyVideoGrid
  // "biar seragam", halamannya kembali jadi pemutar biasa dan alur panjang
  // yang dikeluhkan owner hidup lagi — tanpa satu pun tes lain yang merah.
  it("tidak memakai PlaylyVideoGrid (grid itu memasang pemutar di tempat)", () => {
    expect(kodeSaja(GRID)).not.toContain("PlaylyVideoGrid");
    expect(kodeSaja(HALAMAN)).not.toContain("PlaylyVideoGrid");
  });

  it("klik kartu memilih film, lalu formnya memanggil buat()", () => {
    const isi = baca(GRID);

    expect(isi).toMatch(/onClick=\{\(\) => setDipilih\(v\)\}/);
    expect(isi).toMatch(/void buat\(dipilih\.id\)/);
  });
});

describe("logika buat-Room ditulis SEKALI, dipakai dua tempat", () => {
  // Disalin dua kali, aturannya pelan-pelan menyimpang: salah satu lupa
  // diperbarui saat pesan galat atau alamat endpoint berubah, dan tak ada
  // error yang melaporkannya.
  const HOOK = "app/components/nobar/useBuatRoom.ts";

  it("hook-nya ada dan memegang satu-satunya panggilan POST /api/watch-room", () => {
    expect(baca(HOOK)).toContain('fetch("/api/watch-room"');
  });

  it("kedua pemakainya mengimpor hook itu, tidak memanggil endpoint sendiri", () => {
    for (const f of ["app/components/nobar/TombolNobar.tsx", GRID]) {
      expect(baca(f)).toContain("useBuatRoom");
      expect(kodeSaja(f)).not.toContain('fetch("/api/watch-room"');
    }
  });
});
