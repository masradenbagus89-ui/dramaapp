import type { Metadata } from "next";
import { getAllDramasCachedSafe } from "@/lib/dramas";
import { TAB_GRID_ITEMS } from "@/lib/tab-katalog";
import { MAKS_SERIES_PLAYLY_DI_SEKSI, pisahFilmSeries } from "@/lib/jenis-video";
import { getPlaylyVideosGabunganCached } from "@/lib/playly-gabungan";
import { bungkusVideo } from "@/lib/beranda-video";
import { siapkanTampilanDepan } from "@/lib/baris-atas";
import { availableGenres, FEATURED_ROW_COUNT } from "@/lib/beranda-catalog";
import { buildNavMenus } from "@/lib/nav-katalog";
import { rakitIndeksSaran } from "@/lib/saran-cari";
import BadanKatalog from "../components/beranda/BadanKatalog";
import KepalaBeranda from "../components/beranda/KepalaBeranda";
import { BADAN_SITUS } from "../components/beranda/shell";
import { cn } from "@/lib/utils";
import { SITE_NAME } from "@/lib/site";

// Disimpan & dipakai ulang, disegarkan tiap 60 detik (menggantikan force-dynamic
// yang membangun ulang halaman untuk tiap pengunjung).
export const revalidate = 60;

// Kalimatnya SENGAJA berbeda dari halaman lain (owner 2026-11-30, pergeseran
// dari "drama China" ke FILM). Tiap halaman butuh deskripsi sendiri: kalau
// semuanya memakai kalimat yang sama persis, Google menganggapnya halaman
// kembar dan hanya menampilkan salah satu.
export const metadata: Metadata = {
  title: "Beranda — Film & Serial Terbaru Sub Indo",
  description:
    `Katalog lengkap ${SITE_NAME}: film layar lebar, film pendek, dan serial subtitle Indonesia. Cari judul, saring per genre, lalu lanjutkan tontonan terakhir kamu — semuanya gratis.`,
  alternates: { canonical: "/beranda" },
};

export default async function BerandaPage() {
  const dramas = await getAllDramasCachedSafe();

  // Video Playly untuk bagian hasil pencarian di bawah grid (owner 2026-09-12).
  // Judul seperti "Beyond The Last Signal" ada di sini, BUKAN di katalog
  // Supabase — tanpa ini kotak cari membalas "tidak ada yang cocok" untuk video
  // yang jelas-jelas tayang di situs.
  //
  // Sejak 2026-09-18 sumbernya GABUNGAN katalog + webhook, bukan katalog saja —
  // tanpa itu video yang masuk lewat webhook tampil di /playly tapi tidak di
  // sini, dan penonton mengira videonya hilang.
  //
  // WAJIB varian Cached. Aman terhadap revalidate=60 di atas hanya selama
  // SELURUH pembacaannya ber-cache: satu saja pembacaan `no-store` membuat
  // halaman ini dibangun ulang untuk tiap pengunjung dan ikut mati saat Supabase
  // tak menjawab (lib/supabase.ts:204). Buktinya bukan baris ini, melainkan
  // kolom Static/Dynamic di keluaran `npm run build`.
  const { videos } = await getPlaylyVideosGabunganCached();
  // Dipisah DULU, baru dipotong — urutannya tidak boleh dibalik; alasannya
  // ditulis lengkap di app/page.tsx (seksi Film menyusut sendiri kalau ada
  // serial di deretan teratas).
  const { film, series } = pisahFilmSeries(videos);
  // Sudah terurut TAHUN RILIS sejak dirakit di lib/playly-gabungan.ts; halaman
  // ini sengaja tidak mengurut lagi — alasannya di app/page.tsx.
  // Sama dengan halaman depan: baris atas diurut rating oleh
  // siapkanTampilanDepan. Jangan diurut ulang di halaman ini.
  const { barisAtas, filmDiDepan, filmSeksi, seriesSisa, dramaSisa } = siapkanTampilanDepan({
    film,
    series,
    drama: dramas,
    jumlahBaris: FEATURED_ROW_COUNT,
    jumlahFilm: TAB_GRID_ITEMS,
  });
  const heroItems = barisAtas.map((b) => bungkusVideo(b.item));
  const seriesTerbaru = seriesSisa.slice(0, MAKS_SERIES_PLAYLY_DI_SEKSI);
  const genres = availableGenres(dramas);
  // Film ikut dioper — alasan sama dengan halaman depan.
  const menus = buildNavMenus(dramas, videos);

  if (dramas.length === 0 && film.length === 0 && series.length === 0) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-20 text-center text-sm text-zinc-500">
        Belum ada tontonan. Tambahkan dari panel admin.
      </div>
    );
  }

  return (
    /* BADAN SITUS TERANG (owner 2026-11-23: *"badan situs ubah jadi putih"*).
       Sampai hari itu pembungkus ini `bg-black` dan hanya BAGIAN BAWAH halaman
       yang terang — lewat `BADAN_SITUS` di dalam `BadanKatalog`.

       Dinaikkan ke tingkat halaman, BUKAN ditambal per-seksi: `tema-terang`
       adalah saklar yang menyalakan varian `terang:` yang SUDAH ditulis di
       tiap komponen katalog (app/globals.css). Jadi baris poster atas ikut
       terang karena `FeaturedRow.tsx:86` memang sudah membawa
       `terang:bg-zinc-100` — nol kelas baru, nol seksi yang bisa tertinggal
       gelap. Kalau ditambal satu per satu, seksi yang terlewat baru ketahuan
       sebagai belang di layar, tanpa satu pun error.

       ⚠️ Kepala situs TIDAK ikut berubah, dan itu disengaja: `SearchBar`,
       `KepalaBeranda`, `PublicTopBars`, dan `NavMenus` nol varian `terang:`
       (diperiksa 2026-11-23), jadi bar merah + strip kuning tetap seperti
       semula. Begitu pula panel menu katalog HP — Radix mem-portal-nya ke
       `<body>`, di LUAR pembungkus ini.

       `BADAN_SITUS` di dalam `BadanKatalog` sengaja DIBIARKAN: ia masih
       dipakai halaman lain yang pembungkusnya belum terang, dan `tema-terang`
       bersarang tidak menimbulkan efek apa pun. */
    <div className={cn("min-h-screen", BADAN_SITUS)}>
      {/* Kepala situs: bar cari + strip genre. Sampai 2026-10-28 ia lahir di
          dalam CatalogBrowser, jadi ikut hilang begitu grid itu dilepas —
          halaman tetap 200 dan build tetap hijau, tapi logo, kotak cari, dan
          SELURUH menu lenyap. Sekarang dipasang terang-terangan di sini. */}
      <KepalaBeranda menus={menus} indeksSaran={rakitIndeksSaran(dramas, videos)} />

      {/* Susunannya SAMA PERSIS dengan landing page `/` (owner 2026-10-28:
          "tampilan beranda sama dengan tampilan di landing page") — dan sama
          karena memakai komponen yang SAMA, bukan susunan yang disalin.

          Yang DIBUANG dari halaman ini saat itu: `CatalogBrowser` (baris kategori
          "Drama Terbaru/Action/Romance/Tycoon" + penomoran halaman) dan deret tab
          yang dulu hanya berfungsi sebagai MENU ke /katalog. Kenapa harus dibuang,
          bukan ditumpuk: begitu isi tab digambar, baris kategori menampilkan
          daftar yang itu-itu juga — persis keluhan owner "ada 2 rekomendasi"
          (2026-09-26). Genre tetap dicapai dari strip kuning, menu atas, dan
          tombol FILTER.

          ⚠️ SLOT IKLAN DI HALAMAN INI TETAP TIDAK ADA (owner 2026-09-08) —
          jangan dikembalikan tanpa perintah baru. */}
      <BadanKatalog
        dramas={dramaSisa}
        heroItems={heroItems}
        filmDiDepan={filmDiDepan}
        seriesTerbaru={seriesTerbaru}
        filmSeksi={filmSeksi}
        filmKatalog={film}
        genres={genres}
        /* WAJIB "/beranda", jangan "/": RedirectIfAuthed memantulkan penonton
           yang sudah login dari "/", sehingga tabnya akan terlihat MATI. */
        basePath="/beranda"
        /* Tanpa kaki situs (owner 2026-10-28: "bagian bawah kamu hapus").
           Kaki itu tetap ada di landing page `/`, tempat pengunjung baru
           mendarat — owner tidak meminta ia dilepas dari sana. */
        denganKaki={false}
        /* ⚠️ `slotAtas` SENGAJA KOSONG sejak 2026-11-23, dan ini melewati DUA
           keputusan owner dalam satu hari — jadi jangan diisi ulang mengira
           sedang memperbaiki sesuatu yang hilang:
             1. DULU panel lipat "Lanjutkan Menonton" berisi baris riwayat.
                Diganti owner dengan strip "Layarindo Menawarkan".
             2. Lalu owner menyederetkan strip itu dengan tombol tab (sketsa di
                tangkapan layar), jadi isinya PINDAH ke dalam kotak baris tab
                lewat prop `slotBarisTab` di BadanKatalog.tsx. Slot atas ini
                tak punya penghuni lagi.
           Yang ikut lepas & jalan gantinya: lihat kepala
           app/components/beranda/LayarindoMenawarkan.tsx — pintasan "teruskan
           episode" hilang DARI HALAMAN INI, tapi /history tetap terbuka lewat
           menu akun di bar atas. */
      />
    </div>
  );
}
