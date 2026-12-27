// @vitest-environment jsdom
//
// Penjaga GESER WAKTU SUBTITLE di pemutar film (owner 2026-12-27: *"di
// layarindo kita belum ada Sinkronisasi subtitle film bisa kamu tambahkan"*).
//
// KENAPA dikunci mesin. Tiga kerusakannya SENYAP — halaman tetap 200, build
// tetap hijau, dan penonton tidak akan pernah melapor karena mereka mengira
// subtitlenya memang begitu:
//
//   1. GESERAN MENUMPUK. Kalau waktu baru dihitung dari waktu yang SUDAH
//      tergeser, menggeser dua kali membuat subtitle makin kacau, bukan makin
//      pas. Ini penyebab nomor satu fitur semacam ini jadi tak terpakai.
//   2. KALIMAT PEMBUKA HILANG. Waktu cue negatif tidak akan pernah tampil
//      karena `currentTime` video tidak bisa di bawah nol — hilang tanpa error.
//   3. GESERAN BOCOR ANTAR FILM. Satu kunci penyimpanan untuk semua film
//      membuat film B ikut tergeser gara-gara setelan film A.
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import {
  GESER_MAKS_DETIK,
  PILIHAN_GESER_DETIK,
  bacaGeserSubtitle,
  batasiGeser,
  labelGeser,
  tulisGeserSubtitle,
  waktuCueTergeser,
} from "../lib/subtitle-geser";

// Komentar DIBUANG dulu: tanpa ini penjaga di bawah bisa lolos hanya karena
// istilah yang dicari kebetulan disebut di dalam penjelasan kode.
const bersih = (f: string) =>
  readFileSync(f, "utf-8")
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/\/\/.*$/gm, "");
const PEMUTAR = bersih("app/components/player/PlaylyPlayer.tsx");
const MENU = bersih("app/components/player/PlayerMenu.tsx");

describe("hitungan waktu geser", () => {
  it("positif = subtitle tampil LEBIH CEPAT (waktunya dimajukan)", () => {
    expect(waktuCueTergeser(10, 1)).toBe(9);
  });

  it("negatif = subtitle tampil LEBIH LAMBAT", () => {
    expect(waktuCueTergeser(10, -1.5)).toBe(11.5);
  });

  it("nol tidak mengubah apa pun", () => {
    expect(waktuCueTergeser(42.5, 0)).toBe(42.5);
  });

  it("TIDAK PERNAH negatif — kalimat pembuka film tidak boleh hilang diam-diam", () => {
    expect(waktuCueTergeser(1, 5)).toBe(0);
    expect(waktuCueTergeser(0, 3)).toBe(0);
  });

  it("menggeser DUA KALI dari waktu asli tidak menumpuk", () => {
    const asli = 30;
    // Persis cara komponen memakainya: selalu dari `asli`, tak pernah dari hasil sebelumnya.
    expect(waktuCueTergeser(asli, 1)).toBe(29);
    expect(waktuCueTergeser(asli, 2)).toBe(28);
    // Yang SALAH (menumpuk) akan memberi 27 pada langkah kedua.
    expect(waktuCueTergeser(waktuCueTergeser(asli, 1), 2)).toBe(27);
  });
});

describe("batas nilai", () => {
  it("tidak melewati batas atas/bawah", () => {
    expect(batasiGeser(99)).toBe(GESER_MAKS_DETIK);
    expect(batasiGeser(-99)).toBe(-GESER_MAKS_DETIK);
  });

  it("nilai rusak dari penyimpanan dianggap nol, bukan NaN", () => {
    expect(batasiGeser(Number("entah-apa"))).toBe(0);
    // Tak-terhingga = data rusak, jadi PULANG KE BAWAAN (0) — bukan dijepit
    // ke batas maksimum. Menjepit ke 5 berarti penonton tiba-tiba menonton
    // dengan subtitle meleset 5 detik gara-gara penyimpanan yang kacau.
    expect(batasiGeser(Infinity)).toBe(0);
    expect(batasiGeser(-Infinity)).toBe(0);
  });

  it("semua pilihan yang disodorkan ada DI DALAM batas", () => {
    for (const d of PILIHAN_GESER_DETIK) expect(batasiGeser(d)).toBe(d);
  });

  it("pilihan memuat nol supaya penonton bisa kembali ke bawaan", () => {
    expect(PILIHAN_GESER_DETIK).toContain(0);
  });
});

describe("label yang dibaca penonton", () => {
  it("menyebut ARAHNYA, bukan angka telanjang", () => {
    expect(labelGeser(1)).toContain("lebih cepat");
    expect(labelGeser(-1)).toContain("lebih lambat");
  });

  it("nol berbunyi 'Pas (bawaan)', bukan '0 dtk'", () => {
    expect(labelGeser(0)).toBe("Pas (bawaan)");
  });

  it("tak satu pun label kosong atau memuat tanda minus telanjang", () => {
    for (const d of PILIHAN_GESER_DETIK) {
      const teks = labelGeser(d);
      expect(teks.length).toBeGreaterThan(0);
      expect(teks).not.toContain("-");
    }
  });
});

describe("diingat PER FILM", () => {
  beforeEach(() => window.localStorage.clear());

  it("film yang belum pernah disetel = nol", () => {
    expect(bacaGeserSubtitle("film-baru")).toBe(0);
  });

  it("tersimpan lalu terbaca lagi", () => {
    tulisGeserSubtitle("film-a", 1.5);
    expect(bacaGeserSubtitle("film-a")).toBe(1.5);
  });

  it("setelan film A TIDAK bocor ke film B", () => {
    tulisGeserSubtitle("film-a", 2);
    expect(bacaGeserSubtitle("film-b")).toBe(0);
  });

  it("menyetel kembali ke nol MENGHAPUS, tidak menumpuk sampah", () => {
    tulisGeserSubtitle("film-a", 2);
    tulisGeserSubtitle("film-a", 0);
    expect(window.localStorage.getItem("dramaku:subtitle-geser:film-a")).toBeNull();
    expect(bacaGeserSubtitle("film-a")).toBe(0);
  });

  it("nilai rusak di penyimpanan tidak merusak pemutar", () => {
    window.localStorage.setItem("dramaku:subtitle-geser:film-a", "bukan-angka");
    expect(bacaGeserSubtitle("film-a")).toBe(0);
  });

  it("nilai di luar batas dijepit saat dibaca, bukan dipakai mentah", () => {
    window.localStorage.setItem("dramaku:subtitle-geser:film-a", "999");
    expect(bacaGeserSubtitle("film-a")).toBe(GESER_MAKS_DETIK);
  });
});

describe("pemutar benar-benar memakai aturannya", () => {
  it("menggeser lewat waktuCueTergeser, bukan hitungan sendiri", () => {
    expect(PEMUTAR).toContain("waktuCueTergeser(");
  });

  it("menyimpan waktu ASLI cue — penangkal geseran menumpuk", () => {
    expect(PEMUTAR).toContain("waktuAsliCue");
    expect(PEMUTAR).toContain("WeakMap<TextTrackCue");
  });

  it("memuat ulang setelan saat film berganti, supaya 'diingat per film' terasa", () => {
    expect(PEMUTAR).toContain("bacaGeserSubtitle(videoId)");
    expect(PEMUTAR).toContain("tulisGeserSubtitle(videoId");
  });

  it("memasang ulang sesudah berkas subtitle selesai diunduh", () => {
    expect(PEMUTAR).toMatch(/onLoad=\{\(\)\s*=>\s*terapkanGeser\(geserSub\)\}/);
  });
});

describe("menu menyediakan jalannya", () => {
  it("punya laman sendiri untuk geser waktu", () => {
    expect(MENU).toContain("geserSubtitle");
  });

  it("baris menunya ada di dalam halaman Subtitle", () => {
    // Teks diganti dari "Geser waktu" atas permintaan owner 2026-12-27.
    expect(MENU).toContain('label="Sinkronkan subtitle"');
  });

  it("nama lamanya ikut sama, tidak tertinggal memakai nama lama", () => {
    expect(MENU).toContain('judul="Sinkronkan subtitle"');
    expect(MENU).not.toContain('label="Geser waktu"');
  });

  it("ikut TERKUNCI saat film tidak punya subtitle", () => {
    // Baris ini harus membawa `alasanMati` persis seperti baris gaya —
    // kalau tidak, penonton bisa menyetel teks yang tak pernah tampil.
    const baris = MENU.slice(MENU.indexOf('label="Sinkronkan subtitle"'));
    expect(baris.slice(0, 400)).toContain("alasanMati");
  });

  it("NILAI yang mengalah saat sempit, bukan LABEL", () => {
    // Owner 2026-12-27: "Gaya subtitle" tampil sebagai "Gaya sub…" karena
    // nilainya `shrink-0` — tak pernah mau mengecil, jadi labelnya yang
    // dikorbankan. Nama menu adalah satu-satunya petunjuk ke mana baris ini
    // membawa penonton; nilainya cuma ringkasan yang tetap terbaca lengkap di
    // dalam. Kalau `shrink-0` kembali, pemotongannya kembali juga — dan itu
    // tidak memunculkan error apa pun.
    const i = MENU.indexOf("{nilai}");
    expect(i).toBeGreaterThan(0);
    const blokNilai = MENU.slice(Math.max(0, i - 260), i);
    expect(blokNilai).not.toContain("shrink-0");
    expect(blokNilai).toContain("truncate");
    expect(blokNilai).toMatch(/max-w-\[\d+%\]/);
  });
});
