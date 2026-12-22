"use client";

// Grid film di halaman /nonton-bareng: klik satu kartu → isi nama → masuk Room.
//
// KENAPA grid-nya ditulis di sini, bukan memakai PlaylyVideoGrid: grid itu
// memasang PEMUTAR di tempat saat kartunya diklik (PlaylyVideoGrid.tsx:40),
// dan halaman ini justru dibuat untuk menghilangkan tahap menonton-sendiri-dulu
// yang jadi keluhan owner. Menambah prop "mode" ke grid lama berarti mengubah
// berkas yang dipakai 6 tempat (termasuk panel admin) demi satu pemakai baru.
import { useMemo, useRef, useState } from "react";
import { Film, LoaderCircle, Star, Users, X } from "lucide-react";
import type { PlaylyVideoPublik } from "@/lib/playly-publik";
import { pageOfCatalog } from "@/lib/beranda-catalog";
import { labelGenreGabungan } from "@/lib/genre";
import { MAKS_PANJANG_NAMA } from "@/nobar-server/src/kontrak";
import NomorHalaman from "@/app/components/NomorHalaman";
import { IKON_KOSONG, TEKS_SEKUNDER } from "@/app/components/beranda/shell";
import PilihanRoomPublik from "./PilihanRoomPublik";
import { useBuatRoom } from "./useBuatRoom";

/** Sama dengan /film (FILM_PER_HALAMAN): kartu 16:9 lebar, 24 sudah satu layar penuh. */
const PER_HALAMAN = 24;

export default function PilihFilmNobar({ videos }: { videos: PlaylyVideoPublik[] }) {
  const [halaman, setHalaman] = useState(1);
  const [dipilih, setDipilih] = useState<PlaylyVideoPublik | null>(null);
  const atasRef = useRef<HTMLDivElement>(null);
  const { nama, setNama, publik, setPublik, jadwal, setJadwal, galat, proses, buat } = useBuatRoom();

  const potongan = useMemo(() => pageOfCatalog(videos, halaman, PER_HALAMAN), [videos, halaman]);

  const pindah = (nomor: number) => {
    setHalaman(nomor);
    atasRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <div>
      {/* scroll-mt menahan baris pertama dari balik navbar yang menempel —
          pola yang sama dengan DaftarFilmBerhalaman di /film. */}
      <div ref={atasRef} className="scroll-mt-20" />

      <p className={`mb-4 text-xs ${TEKS_SEKUNDER}`}>
        Menampilkan {potongan.from}&ndash;{potongan.to} dari {potongan.total} judul
      </p>

      <ul className="grid grid-cols-[repeat(auto-fill,minmax(240px,1fr))] gap-3">
        {potongan.items.map((v) => (
          <li key={v.id}>
            <button
              type="button"
              onClick={() => setDipilih(v)}
              className="group w-full overflow-hidden rounded-xl border border-zinc-800 text-left transition hover:border-rose-500 terang:border-zinc-300 terang:hover:border-rose-400"
            >
              <div className="relative flex aspect-video w-full items-center justify-center overflow-hidden bg-zinc-800 terang:bg-zinc-200">
                {v.thumbnail ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={v.thumbnail}
                    alt=""
                    loading="lazy"
                    className="h-full w-full object-cover transition group-hover:scale-105"
                  />
                ) : (
                  <Film className={`h-7 w-7 ${IKON_KOSONG}`} aria-hidden="true" />
                )}
                <span
                  className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100"
                  aria-hidden="true"
                />
                {/* Ikon orang, BUKAN tombol play — isyarat bahwa klik di halaman
                    ini mengajak nonton bareng, bukan memutar sendiri. */}
                <span className="absolute inset-0 flex items-center justify-center opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100">
                  <span className="flex items-center gap-1.5 rounded-full bg-rose-600/90 px-3 py-2 text-xs font-bold text-white ring-1 ring-white/30">
                    <Users className="size-4" aria-hidden="true" />
                    Nonton bareng
                  </span>
                </span>
                {v.rating && (
                  <span className="absolute left-1.5 top-1.5 flex items-center gap-0.5 rounded bg-black/75 px-1.5 py-0.5 text-[11px] font-bold text-amber-300">
                    <Star className="h-3 w-3 fill-amber-300" aria-hidden="true" />
                    {v.rating}
                  </span>
                )}
                {v.year && (
                  <span className="absolute bottom-1 left-1 rounded bg-black/75 px-1.5 py-0.5 text-[11px] font-medium text-zinc-100">
                    {v.year}
                  </span>
                )}
                {v.durationLabel !== "-" && (
                  <span className="absolute bottom-1 right-1 rounded bg-black/75 px-1.5 py-0.5 text-[11px] font-medium text-zinc-100">
                    {v.durationLabel}
                  </span>
                )}
              </div>
              <div className="p-2.5">
                <p className="line-clamp-2 text-sm font-semibold">{v.title}</p>
                {labelGenreGabungan(v.genre) && (
                  <p className={`mt-0.5 line-clamp-1 text-xs ${TEKS_SEKUNDER}`}>
                    {labelGenreGabungan(v.genre)}
                  </p>
                )}
              </div>
            </button>
          </li>
        ))}
      </ul>

      <NomorHalaman
        halaman={potongan.page}
        totalHalaman={potongan.totalPages}
        onPindah={pindah}
        label="Halaman film nonton bareng"
      />

      {dipilih && (
        // Panel konfirmasi: judul yang dipilih DITULIS ULANG di sini supaya
        // penonton tahu Room untuk film mana yang akan dibuat — di grid 24 kartu,
        // salah klik satu baris itu mudah dan baru ketahuan sesudah masuk Room.
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="judul-buat-room"
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 p-4 sm:items-center"
        >
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void buat(dipilih.id);
            }}
            className="w-full max-w-sm rounded-2xl border border-zinc-700 bg-zinc-900 p-5"
          >
            <div className="flex items-start gap-3">
              <div className="min-w-0 flex-1">
                <p id="judul-buat-room" className="text-sm font-semibold text-white">
                  Nonton bareng film ini?
                </p>
                <p className="mt-0.5 line-clamp-2 text-xs text-zinc-400">{dipilih.title}</p>
              </div>
              <button
                type="button"
                onClick={() => setDipilih(null)}
                aria-label="Tutup"
                className="flex size-8 shrink-0 items-center justify-center rounded-full text-zinc-400 transition hover:bg-zinc-800 hover:text-white"
              >
                <X className="size-4" aria-hidden="true" />
              </button>
            </div>

            <p className="mt-3 text-xs text-zinc-400">
              Kamu jadi Host: video teman-temanmu mengikuti play, jeda, dan geser yang kamu lakukan.
            </p>
            <label className="mt-3 block text-xs font-medium text-zinc-300">
              Nama kamu
              <input
                value={nama}
                onChange={(e) => setNama(e.target.value)}
                maxLength={MAKS_PANJANG_NAMA}
                autoFocus
                className="mt-1 w-full rounded-lg border border-zinc-600 bg-zinc-800 px-3 py-2 text-sm text-white placeholder:text-zinc-500 focus:border-rose-500 focus:outline-none"
              />
            </label>
            <PilihanRoomPublik publik={publik} setPublik={setPublik} jadwal={jadwal} setJadwal={setJadwal} />
            {galat && <p role="alert" className="mt-2 text-xs text-rose-300">{galat}</p>}
            <button
              type="submit"
              disabled={proses}
              className="mt-4 flex w-full items-center justify-center gap-2 rounded-full bg-rose-600 py-2.5 text-sm font-semibold text-white transition hover:bg-rose-500 disabled:opacity-60"
            >
              {proses ? <LoaderCircle className="size-4 animate-spin" /> : <Users className="size-4" />}
              Buat Room &amp; ajak teman
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
