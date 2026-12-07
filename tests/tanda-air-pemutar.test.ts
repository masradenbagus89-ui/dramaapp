// Penjaga TANDA AIR (watermark) logo Layarindo di atas video.
//
// KENAPA PENJAGA INI ADA: keenam hal yang dikunci di sini kalau rusak TIDAK
// menimbulkan error, TIDAK membuat tes lain merah, dan TIDAK terlihat oleh
// siapa pun yang tak kebetulan membuka video di perangkat yang tepat. Tanpa
// berkas ini, satu-satunya cara mengetahuinya adalah owner menonton sendiri.
//
// Yang paling mudah terlewat, dan paling mahal: fullscreen. Kedua pemutar
// meminta layar penuh pada kotak PEMBUNGKUS, bukan pada elemen <video>. Kalau
// suatu hari ada yang memindahkannya ke elemen video "supaya lebih sederhana",
// SELURUH lapisan HTML di atas video lenyap saat layar penuh — watermark,
// tombol, panel kontrol, semuanya — dan tak ada satu pun error yang muncul.
// Tes nomor 6 yang akan merah duluan.
//
// Polanya membaca berkas sumber, sama seperti tests/pemutar-panggung.test.ts:
// yang diuji adalah PEMASANGAN, hal yang tidak bisa dibuktikan dengan memanggil
// fungsinya.
import { describe, it, expect } from "vitest";
import { existsSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

/** Isi berkas sumber, akhir-baris diseragamkan supaya cocokan teks tak rapuh. */
function sumber(berkas: string): string {
  return readFileSync(
    fileURLToPath(new URL(`../${berkas}`, import.meta.url)),
    "utf8",
  ).replace(/\r\n/g, "\n");
}

/**
 * Buang komentar blok & komentar baris, supaya yang diperiksa hanya KODE.
 *
 * ⚠️ BUKAN kerapian — ini syarat tesnya jujur. Uji-balik pertama berkas ini
 * LOLOS padahal `pointer-events-none` sudah dicopot dari kodenya, semata karena
 * komentar di berkas yang sama masih menyebut kata itu. Tes yang membaca
 * komentar menguji niat penulisnya, bukan apa yang benar-benar dijalankan.
 * Pola disalin dari tests/nama-dan-logo-layarindo.test.ts (fungsinya lokal di
 * sana, tidak diekspor).
 */
function tanpaKomentar(isi: string): string {
  return isi
    .split("/*")
    .map((b, i) => (i === 0 ? b : b.split("*/").slice(1).join("*/")))
    .join("")
    .split("\n")
    .map((baris) => {
      // Potong `//` hanya bila BUKAN bagian dari "https://" / "file://".
      const i = baris.search(/(^|[^:])\/\//);
      return i === -1 ? baris : baris.slice(0, i === 0 ? 0 : i + 1);
    })
    .join("\n");
}

/** Kode berkas tanpa komentar — ini yang dipakai SEMUA pemeriksaan di bawah. */
function kode(berkas: string): string {
  return tanpaKomentar(sumber(berkas));
}

/** Ada tidaknya berkas di disk, dihitung dari akar project. */
function adaBerkas(berkas: string): boolean {
  return existsSync(fileURLToPath(new URL(`../${berkas}`, import.meta.url)));
}

const BERKAS_WATERMARK = "app/components/player/TandaAirLayarindo.tsx";
const BERKAS_FEED = "app/components/FeedPlayer.tsx";
const BERKAS_PLAYLY = "app/components/player/PlaylyPlayer.tsx";

/** Nama komponen seperti yang ditulis di JSX kedua pemutar. */
const TAG_WATERMARK = "<TandaAirLayarindo";

/** Aset yang WAJIB dipakai: PNG transparan, bukan SVG ikon yang berlatar emas pekat. */
const ASET_LOGO = "/logo-layarindo.png";

/** Berkas kontrak tanda air: tempat alamat logo bawaan & aturan URL-nya tinggal. */
const BERKAS_KONTRAK = "lib/tanda-air.ts";

/** Penanda gaya yang hanya dimiliki div panggung di FeedPlayer. */
const TANDA_PANGGUNG = "maxWidth: `calc(100dvh";

/**
 * Pisahkan isi di DALAM div panggung FeedPlayer.
 *
 * Sengaja menyalin pola pencacah dari tests/pemutar-panggung.test.ts (fungsinya
 * lokal di sana, tidak diekspor). Kedalaman dihitung dengan mencacah "<div" vs
 * "</div>" supaya tes tidak ikut merah hanya karena isi panggung ditata ulang.
 */
function dalamPanggung(isi: string): string {
  const posGaya = isi.indexOf(TANDA_PANGGUNG);
  if (posGaya < 0) {
    throw new Error(
      "Panggung pemutar hilang — tanpa itu watermark balik menempel ke tepi LAYAR, bukan ke tepi video.",
    );
  }
  const akhirTagBuka = isi.indexOf(">", isi.indexOf("}}", posGaya));
  if (akhirTagBuka < 0) throw new Error("Tag pembuka panggung tidak utuh.");

  let kedalaman = 1;
  let i = akhirTagBuka + 1;
  while (i < isi.length) {
    const buka = isi.indexOf("<div", i);
    const tutup = isi.indexOf("</div>", i);
    if (tutup < 0) break;
    if (buka >= 0 && buka < tutup) {
      kedalaman += 1;
      i = buka + "<div".length;
      continue;
    }
    kedalaman -= 1;
    if (kedalaman === 0) return isi.slice(akhirTagBuka + 1, tutup);
    i = tutup + "</div>".length;
  }
  throw new Error("Penutup panggung tidak ditemukan.");
}

/** Nama variabel yang menerima `.requestFullscreen()`, mis. "el" dari "el.requestFullscreen?.()". */
function pemintaFullscreen(isi: string): string[] {
  return [...isi.matchAll(/(\w+)\s*\.\s*requestFullscreen/g)].map((m) => m[1]);
}

/** Ref asal variabel itu: dari "const el = containerRef.current;" → "containerRef". */
function refAsal(isi: string, nama: string): string | null {
  // Pola ditulis sebagai string biasa, BUKAN template literal: "\b" di dalam
  // template literal berubah jadi karakter backspace sungguhan, bukan batas kata.
  const cocok = isi.match(
    new RegExp("const\\s+" + nama + "\\s*=\\s*(\\w+)\\.current"),
  );
  return cocok ? cocok[1] : null;
}

describe("Tanda air Layarindo — wajib tampil di atas video, tanpa menelan ketukan", () => {
  it("terpasang di KEDUA pemutar, bukan cuma salah satu", () => {
    // Owner memilih keduanya (2026-12-03). Dipasang di satu saja = branding
    // yang hilang separuh waktu, dan tak ada yang melaporkannya.
    for (const berkas of [BERKAS_FEED, BERKAS_PLAYLY]) {
      expect(
        kode(berkas).includes(TAG_WATERMARK),
        `${berkas} tidak lagi memasang ${TAG_WATERMARK} — video di halaman itu tayang tanpa logo`,
      ).toBe(true);
    }
  });

  it("tidak menelan ketukan penonton (pointer-events-none)", () => {
    // Tanpa ini ketukan putar/jeda dan ketuk-ganda ±10 detik yang mendarat di
    // atas logo berhenti di situ: sudut layar MATI tanpa pesan error apa pun.
    expect(
      kode(BERKAS_WATERMARK).includes("pointer-events-none"),
      "watermark berhenti tembus-ketukan — sudut kiri atas video jadi mati saat diketuk",
    ).toBe(true);
  });

  it("dipasang DI DALAM panggung pemutar drama", () => {
    // Di luar panggung ia menempel ke tepi LAYAR. Di laptop video tegak
    // menyusut jadi kolom di tengah, jadi logonya mendarat di pita hitam
    // sebelahnya — persis bug yang sudah pernah tayang di produksi 2026-10-01.
    expect(
      dalamPanggung(kode(BERKAS_FEED)).includes(TAG_WATERMARK),
      "watermark keluar dari panggung — di layar lebar ia akan tampil di pita hitam, bukan di videonya",
    ).toBe(true);
  });

  it("logo BAWAANNYA PNG transparan, dan berkasnya benar-benar ada", () => {
    // DIPERBARUI 2026-12-07 dengan sadar, bukan dilonggarkan: alamat logo
    // bawaan pindah dari komponen ke lib/tanda-air.ts karena setelan tanda air
    // kini bisa diubah owner dari panel admin, dan konstanta bawaannya dipakai
    // bersama oleh komponen pemutar + panel. Yang dijaga PERSIS SAMA seperti
    // sebelumnya — bawaannya PNG transparan, berkasnya ada di disk, dan bukan
    // SVG ikon berlatar emas — cuma berkas tempat memeriksanya yang ikut pindah.
    // Komponen tetap diperiksa terpisah: ia WAJIB memakai konstanta itu, bukan
    // menulis alamat sendiri yang bisa menyimpang tanpa gejala.
    const isi = kode(BERKAS_KONTRAK);

    expect(isi).toContain(ASET_LOGO);
    expect(
      kode(BERKAS_WATERMARK),
      "komponen tanda air tidak memakai URL_LOGO_BAWAAN — alamat logo bawaan bisa menyimpang dari panel admin",
    ).toContain("URL_LOGO_BAWAAN");
    expect(
      adaBerkas(`public${ASET_LOGO}`),
      `public${ASET_LOGO} tidak ada di disk — logo tak akan tampil sama sekali`,
    ).toBe(true);

    // SVG ikon aplikasi punya <rect fill="url(#emas)"> yang menutupi seluruh
    // kanvas; ditempel di atas video ia jadi kotak oranye pekat, bukan tanda air.
    expect(
      isi.includes("logo-layarindo-ikon.svg"),
      "watermark memakai SVG ikon aplikasi yang berlatar emas pekat — bukan logo transparan",
    ).toBe(false);
  });

  it("tidak diumumkan pembaca layar di setiap video", () => {
    // Logo dekoratif: namanya sudah disebut judul halaman. Tanpa ini pembaca
    // layar membacakan "Layarindo" lagi di tiap video.
    expect(kode(BERKAS_WATERMARK)).toContain('aria-hidden="true"');
  });

  it("layar penuh tetap diminta pada kotak pembungkus, BUKAN pada elemen video", () => {
    // Inilah satu-satunya hal yang menopang janji "logo tetap ada saat layar
    // penuh". requestFullscreen() pada elemen <video> menyerahkan layar ke
    // pemutar bawaan browser: SEMUA lapisan HTML di atasnya lenyap — watermark,
    // tombol, panel kontrol — dan tidak ada error apa pun yang muncul.
    // Ditulis sebagai DAFTAR YANG BOLEH (allowlist), bukan daftar yang dilarang.
    // Daftar larangan "asal bukan videoRef" gagal diam-diam begitu nama refnya
    // sedikit berbeda — FeedPlayer menyimpan elemen videonya di `videoRefs`
    // (jamak, sebuah array), dan itu lolos dari larangan `videoRef`. Dengan
    // allowlist, nama ref yang tak dikenal membuat tes MERAH dan memaksa
    // manusia memeriksanya; itu arah gagal yang benar untuk sebuah penjaga.
    const WADAH_SAH: Record<string, string> = {
      [BERKAS_FEED]: "containerRef",
      [BERKAS_PLAYLY]: "wadahRef",
    };

    for (const berkas of [BERKAS_FEED, BERKAS_PLAYLY]) {
      const isi = kode(berkas);
      const peminta = pemintaFullscreen(isi);

      expect(
        peminta.length,
        `${berkas} tidak lagi memanggil requestFullscreen — penandanya mungkin berubah`,
      ).toBeGreaterThan(0);

      for (const nama of peminta) {
        const ref = refAsal(isi, nama);
        expect(
          ref,
          `${berkas}: "${nama}.requestFullscreen()" tidak terbaca berasal dari sebuah ref`,
        ).not.toBeNull();
        expect(
          ref,
          `${berkas}: layar penuh diminta pada "${ref}", bukan pada kotak pembungkus "${WADAH_SAH[berkas]}". Kalau itu elemen video, SEMUA lapisan di atasnya (watermark, tombol, panel kontrol) lenyap saat layar penuh — tanpa error apa pun. Kalau ini rename yang disengaja, perbarui WADAH_SAH di tes ini.`,
        ).toBe(WADAH_SAH[berkas]);
      }
    }
  });
});
