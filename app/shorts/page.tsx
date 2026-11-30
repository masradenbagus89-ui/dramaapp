import type { Metadata } from "next";
import { getAllDramasCachedSafe } from "@/lib/dramas";
import { homeCatalogRows } from "@/lib/beranda-catalog";
import FeaturedRow from "@/app/components/beranda/FeaturedRow";
import { SHELL } from "@/app/components/beranda/shell";
import { Clapperboard } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  BADAN_SITUS,
  IKON_KOSONG,
  TEKS_SEKUNDER,
} from "@/app/components/beranda/shell";
import { SITE_NAME } from "@/lib/site";

// Disimpan & dipakai ulang, disegarkan tiap 60 detik (menggantikan force-dynamic
// yang membangun ulang halaman untuk tiap pengunjung).
export const revalidate = 60;

// Halaman ini SENGAJA tidak ikut diklaim sebagai "film" saat teks situs
// digeser ke film (owner 2026-11-30). Isinya diambil dari `homeCatalogRows`
// (katalog Supabase) — cuplikan pendek, dan sebagian besar memang bukan film
// layar lebar. Judul yang menjanjikan film di sini akan membuat pengunjung
// dari Google mendarat di halaman yang isinya lain. Jadi kata "Drama China"
// dilepas (supaya situs tak lagi dipaku ke pencarian itu) tanpa diganti klaim
// baru yang belum tentu benar.
export const metadata: Metadata = {
  title: "Shorts — Cuplikan Video Pendek",
  description:
    `Kumpulan cuplikan video pendek di ${SITE_NAME}. Tonton sekilas sebelum lanjut ke episode penuh — gratis dan tanpa perlu daftar.`,
  alternates: { canonical: "/shorts" },
};

export default async function ShortsPage() {
  const dramas = await getAllDramasCachedSafe();

  /*
   * Susunan BARIS POSTER PADAT (owner 2026-09-09), menggantikan 6 kartu besar
   * 2 kolom yang lama. Barisnya memakai `homeCatalogRows` — sumber yang SAMA
   * dengan halaman depan, jadi kalau urutannya diperbaiki di satu tempat,
   * semua halaman ikut.
   *
   * Sekalian membetulkan judul yang dulu berbohong: versi lama memakai
   * `.slice(0, 6)` — itu 6 drama PERTAMA di katalog, bukan yang paling banyak
   * ditonton, padahal judulnya "Shorts Trending". Sekarang baris "Paling
   * Banyak Ditonton" benar-benar diurutkan dari jumlah penonton.
   */
  const rows = homeCatalogRows(dramas);

  return (
    <div className={cn(BADAN_SITUS, "min-h-screen pb-10")}>
      <div className={`${SHELL} pt-6 pb-3`}>
        <h1 className="text-xl font-bold text-white terang:text-zinc-900 md:text-2xl">
          Shorts Trending
        </h1>
        <p className={`mt-1 text-sm ${TEKS_SEKUNDER}`}>
          Cuplikan singkat tontonan paling populer minggu ini. Klik poster untuk
          langsung memutar cuplikannya.
        </p>
      </div>

      {rows.length === 0 ? (
        <div className="flex flex-col items-center gap-2 py-16 text-center">
          <Clapperboard className={`size-8 ${IKON_KOSONG}`} />
          <p className={`text-sm ${TEKS_SEKUNDER}`}>Belum ada shorts trending.</p>
        </div>
      ) : (
        rows.map((row) => (
          <FeaturedRow
            key={row.key}
            title={row.title}
            dramas={row.items}
            href={row.href}
            /* Kartu menuju PEMUTAR CUPLIKAN, bukan halaman detail — perilaku
               yang sama dengan versi lama halaman ini. Tanpa prop ini kartunya
               akan diam-diam berpindah tujuan ke /drama/<id>. */
            cardHrefPrefix="/feed"
          />
        ))
      )}
    </div>
  );
}
