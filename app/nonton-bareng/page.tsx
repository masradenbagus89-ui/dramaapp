import type { Metadata } from "next";
import Link from "next/link";
import { Play, Users } from "lucide-react";
import { daftarRoomPublik, nobarAktif } from "@/lib/nobar";
import { cn } from "@/lib/utils";
import { BADAN_SITUS, TEKS_SEKUNDER } from "@/app/components/beranda/shell";
import KepalaFilm from "@/app/components/beranda/KepalaFilm";
import DaftarRoomPublik from "@/app/components/nobar/DaftarRoomPublik";
import KotakKosongNobar from "@/app/components/nobar/KotakKosongNobar";
import { SITE_NAME } from "@/lib/site";
import { HREF_JELAJAHI } from "@/lib/room-publik";

// HALAMAN ROOM PUBLIK NONTON BARENG (pemilik akun 2026-12-22).
//
// Tab Live: Room yang Host-nya memilih "Tampilkan di Room Publik" DAN sedang
// ada yang menonton. Tab Terjadwal: Room publik yang jam mulainya belum tiba. GABUNG = tautan ke /watch-room/<token> yang SUDAH ADA — tak
// ada pemutar, chat, atau sinkron baru di sini.
//
// Pemilih film yang dulu tinggal di alamat ini pindah ke /nonton-bareng/pilih
// (tujuan tombol "Jelajahi judul").
// Rencana: docs/lintasai/rencana/2026-12-22-room-publik-nobar.md.

// DINAMIS: isinya "siapa sedang menonton SEKARANG" — dan alasan yang sama
// dengan halaman pemilih film: `nobarAktif()` tak boleh dibekukan dari waktu
// build (lihat catatan di app/nonton-bareng/pilih/page.tsx).
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Nonton Bareng — Room Publik",
  description: `Gabung ke room nonton bareng yang sedang berjalan di ${SITE_NAME}, atau buat room sendiri dan ajak teman.`,
  alternates: { canonical: "/nonton-bareng" },
};

export default async function RoomPublikPage() {
  const aktif = nobarAktif();
  // null = server gangguan — dibedakan dari "nol Room" (lib/nobar.ts).
  const data = aktif ? await daftarRoomPublik() : null;

  return (
    <main className={cn("min-h-screen pb-16", BADAN_SITUS)}>
      {/* Kepala situs yang SAMA dengan /film dan Home — halaman ini dibuka dari
          tombol besar beranda & navbar, rupanya tak boleh tiba-tiba berganti. */}
      <KepalaFilm />
      <div className="mx-auto max-w-7xl px-4 pt-8 md:px-6">
        <header className="rounded-2xl border border-zinc-800 bg-zinc-900/70 p-5 md:p-7">
          <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-rose-400">
            <Users className="size-3.5" aria-hidden="true" />
            Nonton Bareng
          </p>
          <h1 className="mt-2 text-3xl font-bold text-white md:text-4xl">Room publik</h1>
          <p className={`mt-2 max-w-2xl text-sm ${TEKS_SEKUNDER}`}>
            Gabung ke room aktif atau buka jadwal nonton bareng yang akan datang.
          </p>

          <div className="mt-5 flex flex-wrap items-end justify-between gap-4">
            {/* Angka hanya digambar kalau datanya BENAR-BENAR terbaca. "0" saat
                server gangguan akan berbohong bahwa tak ada yang menonton. */}
            {data ? (
              <dl className="flex gap-8">
                <div>
                  <dt className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500">Room aktif</dt>
                  <dd className="mt-1 flex items-center gap-1.5 text-lg font-bold text-white">
                    <Users className="size-4 text-zinc-400" aria-hidden="true" />
                    {data.totalRuang}
                  </dd>
                </div>
                <div>
                  <dt className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500">Sedang menonton</dt>
                  <dd className="mt-1 flex items-center gap-1.5 text-lg font-bold text-white">
                    <Play className="size-4 text-zinc-400" aria-hidden="true" />
                    {data.totalMenonton}
                  </dd>
                </div>
              </dl>
            ) : (
              <span />
            )}
            <Link
              href={HREF_JELAJAHI}
              className="flex items-center gap-1.5 rounded-lg bg-rose-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-rose-500"
            >
              <Play className="size-4" aria-hidden="true" />
              Jelajahi judul
            </Link>
          </div>
        </header>

        <div className="mt-6">
          {!aktif ? (
            <KotakKosongNobar
              judul="Nonton Bareng sedang tidak tersedia"
              teks="Fiturnya belum menyala di server. Kamu tetap bisa menonton filmnya sendiri sekarang."
            />
          ) : !data ? (
            <KotakKosongNobar
              judul="Daftar room belum bisa dimuat"
              teks="Server Nonton Bareng sedang tidak bisa dihubungi. Coba muat ulang sebentar lagi."
            />
          ) : (
            // Tab Live & Terjadwal, beserta pesan "kosong" per tab, diurus di
            // sini — satu tab bisa kosong sementara yang lain berisi.
            <DaftarRoomPublik ruang={data.ruang} terjadwal={data.terjadwal} sekarang={Date.now()} />
          )}
        </div>
      </div>
    </main>
  );
}
