import { cn } from "@/lib/utils";

/**
 * Tanda air (watermark) logo Layarindo di atas gambar video.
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
 */

/**
 * Lebar logo mengikuti lebar VIDEO, dibatasi 100-150px (permintaan owner poin 4).
 *
 * ⚠️ Persennya sengaja relatif ke kotak induk, BUKAN ke lebar layar (`vw`).
 * Induknya adalah kotak seukuran gambar video yang benar-benar tampil, jadi di
 * laptop logo tidak melar 150px di atas video tegak yang cuma selebar kolom.
 */
const LEBAR_LOGO = "clamp(100px, 28%, 150px)";

/**
 * Kepekatan logo. Cukup pudar supaya tidak merebut perhatian dari filmnya, masih
 * cukup pekat untuk terbaca. Bayangan tipis menemaninya karena logo terang akan
 * hilang di adegan yang terang — bayangan itu yang menjaganya tetap terbaca di
 * latar apa pun tanpa perlu kotak gelap di belakangnya.
 */
const KELAS_TAMPILAN = "opacity-70 drop-shadow-[0_1px_3px_rgba(0,0,0,0.85)]";

/** Ukuran asli berkas; dipasang supaya tata letak tak bergeser saat gambar selesai dimuat. */
const LEBAR_ASLI = 423;
const TINGGI_ASLI = 96;

export default function TandaAirLayarindo({
  /** Posisi sudut — beda per pemutar, karena sudut kiri atasnya tidak sama-sama kosong. */
  className,
}: {
  className?: string;
}) {
  return (
    <div
      // pointer-events-none WAJIB ADA. Tanpa ini ketukan putar/jeda dan gestur
      // ketuk-ganda ±10 detik yang mendarat di atas logo tertelan di sini dan
      // tidak pernah sampai ke <video> di bawahnya: sudut layar jadi mati
      // TANPA pesan error apa pun. Dijaga tests/tanda-air-pemutar.test.ts.
      className={cn("pointer-events-none absolute select-none", className)}
      style={{ width: LEBAR_LOGO }}
      // Dekoratif: tanpa ini pembaca layar mengumumkan "Layarindo" di setiap
      // video, padahal namanya sudah disebut judul halaman.
      aria-hidden="true"
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/logo-layarindo.png"
        alt=""
        width={LEBAR_ASLI}
        height={TINGGI_ASLI}
        // Tanpa ini menyeret logo di desktop ikut menyeret gambarnya keluar,
        // dan seretan itu membatalkan gestur pemutar yang sedang berjalan.
        draggable={false}
        className={cn("h-auto w-full", KELAS_TAMPILAN)}
      />
    </div>
  );
}
