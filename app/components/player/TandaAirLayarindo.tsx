"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";
import {
  rapikanSetelanTandaAir,
  urlLogoTerpakai,
  KELAS_TAMPILAN_LOGO,
  LEBAR_LOGO_CSS,
  URL_LOGO_BAWAAN,
  type SetelanTandaAir,
} from "@/lib/tanda-air";

/**
 * Tanda air (watermark) logo di atas gambar video.
 *
 * KENAPA SATU BERKAS UNTUK DUA PEMUTAR: `FeedPlayer` (drama tegak) dan
 * `PlaylyPlayer` (film 16:9) adalah dua komponen terpisah yang tak saling
 * mengenal. Kalau logonya ditulis langsung di masing-masing, ukuran dan
 * kepekatannya pasti menyimpang begitu salah satunya disetel ulang — dan
 * menyimpangnya TIDAK menimbulkan error apa pun, cuma terlihat oleh orang yang
 * kebetulan membandingkan kedua halaman. Satu komponen = satu kebenaran.
 *
 * Logo dipasang sebagai lapisan HTML DI ATAS video, bukan dibakar ke berkas
 * mp4-nya (permintaan owner 2026-12-03 poin 7). Konsekuensi jujurnya: logo ikut
 * terekam saat layar direkam, tapi TIDAK ikut ke berkas yang diunduh penonton,
 * tidak ikut ke jendela Picture-in-Picture, dan tidak ikut saat di-cast ke TV —
 * ketiganya hanya membawa gambar video mentah, di luar jangkauan HTML.
 *
 * ⭐ NYALA/MATI & ALAMAT LOGONYA DIATUR OWNER DARI PANEL ADMIN (permintaan
 * owner 2026-12-07), bukan dipatok di kode: /admin/settings/tanda-air. Setelan
 * itu dibaca di BROWSER lewat /api/tanda-air — sengaja bukan lewat properti
 * dari halaman, karena keduanya pemutar yang dipakai belasan halaman dan satu
 * saja yang lupa mengoper properti akan membuat tombolnya tak berkuasa di
 * halaman itu, TANPA gejala apa pun.
 */

// Lebar (`LEBAR_LOGO_CSS`) & kepekatan (`KELAS_TAMPILAN_LOGO`) logo tinggal di
// lib/tanda-air.ts, bukan di sini: pratinjau di panel admin memakai konstanta
// yang SAMA, jadi apa yang disetujui owner terbukti identik dengan yang dilihat
// penonton. Alasan lengkapnya ada di berkas itu.

/** Ukuran asli logo bawaan; dipasang supaya tata letak tak bergeser saat gambar selesai dimuat. */
const LEBAR_ASLI = 423;
const TINGGI_ASLI = 96;

/**
 * Satu permintaan setelan untuk SATU tab, dibagi semua pemutar di dalamnya.
 *
 * KENAPA di luar komponen: `/film` dan `/discover` bisa memasang beberapa
 * pemutar sekaligus di satu halaman. Tanpa pembagian ini, tiap pemutar yang
 * terpasang menembak /api/tanda-air sendiri-sendiri — belasan permintaan untuk
 * satu jawaban yang sama. Pola serangan-diri yang sudah pernah terjadi di
 * project ini: 172 panggilan serentak ke /api/public-video yang mengosongkan
 * seluruh poster (dicabut lewat 676ad0d).
 *
 * BATAS JUJUR: karena dibagi per tab, mengubah setelan di panel admin baru
 * terlihat penonton SESUDAH halamannya dimuat ulang. Itu disengaja — memaksa
 * perubahan seketika berarti menjaga koneksi hidup ke tiap penonton, biaya
 * besar untuk setelan yang diubah beberapa kali setahun.
 */
let permintaanSetelan: Promise<SetelanTandaAir | null> | null = null;

async function mintaSetelan(): Promise<SetelanTandaAir | null> {
  const res = await fetch("/api/tanda-air", { cache: "no-store" });
  if (!res.ok) return null;
  const json: unknown = await res.json();
  const amplop = json as { ok?: unknown; setelan?: unknown };
  // Amplop diperiksa dulu: balasan "ok" yang isinya kosong BUKAN jawaban sahih.
  // Tanpa cek ini `rapikanSetelanTandaAir(undefined)` memulangkan setelan
  // BAWAAN (yang nyala), jadi balasan rusak akan menyalakan logo yang mungkin
  // sudah dimatikan owner — kebalikan dari gagal-AMAN.
  if (amplop?.ok !== true || !amplop.setelan || typeof amplop.setelan !== "object") {
    return null;
  }
  return rapikanSetelanTandaAir(amplop.setelan);
}

function ambilSetelan(): Promise<SetelanTandaAir | null> {
  permintaanSetelan ??= mintaSetelan()
    .catch(() => null)
    .then((hasil) => {
      // Kegagalan JANGAN dikunci untuk seumur tab: satu gangguan jaringan
      // sedetik akan mematikan tanda air sampai penonton menutup tabnya.
      // Dengan dibuang, pemutar berikutnya yang terpasang mencoba lagi.
      if (!hasil) permintaanSetelan = null;
      return hasil;
    });
  return permintaanSetelan;
}

export default function TandaAirLayarindo({
  /** Posisi sudut — beda per pemutar, karena sudut kiri atasnya tidak sama-sama kosong. */
  className,
  /**
   * Posisi persis, dipakai pemutar FILM untuk menggeser logo melewati pita
   * hitam (letterbox) supaya ia mendarat di tepi GAMBAR, bukan tepi kotak.
   * Lebarnya TIDAK bisa ditimpa dari sini — satu sumber, lihat di bawah.
   */
  gaya,
}: {
  className?: string;
  gaya?: React.CSSProperties;
}) {
  const [setelan, setSetelan] = useState<SetelanTandaAir | null>(null);
  const [gambarGagal, setGambarGagal] = useState(false);

  useEffect(() => {
    let hidup = true;
    void ambilSetelan().then((hasil) => {
      if (hidup) setSetelan(hasil);
    });
    // Komponen bisa dilepas sebelum jawabannya tiba (penonton menutup pemutar);
    // menulis state sesudah itu adalah kebocoran yang diperingatkan React.
    return () => {
      hidup = false;
    };
  }, []);

  // GAGAL-AMAN (OWASP A10:2025) — tiga keadaan, satu jawaban: jangan gambar.
  //   1. `setelan === null` → jawaban sahih belum tiba (masih diminta, atau
  //      gagal dibaca). Menebak "mungkin nyala" berarti logo muncul melawan
  //      keputusan owner yang sudah mematikannya.
  //   2. `aktif === false` → owner memang mematikannya.
  //   3. `gambarGagal` → alamat logonya tidak bisa dimuat (salah ketik, berkas
  //      dihapus, host mati). Tanpa ini penonton melihat IKON GAMBAR RUSAK
  //      melayang di atas film — lebih buruk daripada tidak ada logo.
  // Ketiganya tidak pernah mengganggu pemutar: yang hilang cuma lapisan logo.
  if (!setelan?.aktif || gambarGagal) return null;

  const alamatLogo = urlLogoTerpakai(setelan);
  const logoBawaan = alamatLogo === URL_LOGO_BAWAAN;

  return (
    <div
      // pointer-events-none WAJIB ADA. Tanpa ini ketukan putar/jeda dan gestur
      // ketuk-ganda ±10 detik yang mendarat di atas logo tertelan di sini dan
      // tidak pernah sampai ke <video> di bawahnya: sudut layar jadi mati
      // TANPA pesan error apa pun. Dijaga tests/tanda-air-pemutar.test.ts.
      className={cn("pointer-events-none absolute select-none", className)}
      style={{ ...gaya, width: LEBAR_LOGO_CSS }}
      // Dekoratif: tanpa ini pembaca layar mengumumkan "Layarindo" di setiap
      // video, padahal namanya sudah disebut judul halaman.
      aria-hidden="true"
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={alamatLogo}
        alt=""
        // Ukuran asli HANYA dipasang untuk logo bawaan, yang memang 423x96.
        // Logo milik owner bisa berbentuk apa saja; menyebut angka yang salah
        // membuat browser menyiapkan ruang dengan perbandingan yang keliru,
        // lalu tata letaknya menyentak begitu gambarnya selesai dimuat.
        width={logoBawaan ? LEBAR_ASLI : undefined}
        height={logoBawaan ? TINGGI_ASLI : undefined}
        // Tanpa ini menyeret logo di desktop ikut menyeret gambarnya keluar,
        // dan seretan itu membatalkan gestur pemutar yang sedang berjalan.
        draggable={false}
        onError={() => setGambarGagal(true)}
        className={cn("h-auto w-full", KELAS_TAMPILAN_LOGO)}
      />
    </div>
  );
}
