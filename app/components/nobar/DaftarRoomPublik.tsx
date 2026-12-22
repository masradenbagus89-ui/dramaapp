"use client";

// Tab Live / Terjadwal + kotak cari judul + kartu Room. Data datang dari
// server (app/nonton-bareng/page.tsx); komponen ini cuma memilah, menyaring,
// dan memuat ulang.

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CalendarClock, ChevronRight, Clock, Play, Search, Users } from "lucide-react";
import type { KartuRoomPublik, KartuTerjadwal } from "@/nobar-server/src/kontrak";
import {
  HREF_BUAT_ROOM,
  JEDA_SEGARKAN_MS,
  formatJadwal,
  roomPenuh,
  saringRoom,
  waktuBerlalu,
  waktuMenuju,
} from "@/lib/room-publik";
import { alamatGambarVideo } from "@/lib/tonton";
import { cn } from "@/lib/utils";
import KotakKosongNobar from "./KotakKosongNobar";

type Tab = "live" | "terjadwal";

export default function DaftarRoomPublik({
  ruang,
  terjadwal,
  sekarang,
}: {
  ruang: KartuRoomPublik[];
  terjadwal: KartuTerjadwal[];
  /** Jam SERVER saat halaman dirakit — dipakai untuk "X menit yang lalu" supaya
      HTML server & browser sama persis (jam browser bisa meleset). */
  sekarang: number;
}) {
  const router = useRouter();
  const [tab, setTab] = useState<Tab>("live");
  const [kata, setKata] = useState("");

  // Muat ulang data dari server berkala, tapi HANYA saat tab terlihat — tab
  // yang ditinggal di latar belakang tak perlu terus menembak server.
  useEffect(() => {
    const id = setInterval(() => {
      if (document.visibilityState === "visible") router.refresh();
    }, JEDA_SEGARKAN_MS);
    return () => clearInterval(id);
  }, [router]);

  const daftarTab = tab === "live" ? ruang : terjadwal;
  const tampil = saringRoom<KartuRoomPublik | KartuTerjadwal>(daftarTab, kata);

  return (
    <div>
      <div role="tablist" aria-label="Jenis room" className="flex border-b border-zinc-800">
        <TombolTab aktif={tab === "live"} onClick={() => setTab("live")} ikon={Play} label="Live" jumlah={ruang.length} />
        <TombolTab
          aktif={tab === "terjadwal"}
          onClick={() => setTab("terjadwal")}
          ikon={Clock}
          label="Terjadwal"
          jumlah={terjadwal.length}
        />
      </div>

      {daftarTab.length === 0 ? (
        tab === "live" ? (
          <KotakKosongNobar
            judul="Belum ada room publik yang live"
            teks="Jadilah yang pertama: pilih judul, centang “Tampilkan di Room Publik”, lalu mulai nonton."
            tautan={{ href: HREF_BUAT_ROOM, label: "Buat room" }}
          />
        ) : (
          <KotakKosongNobar
            judul="Belum ada jadwal nonton bareng"
            teks="Buat room publik lalu pilih “Jadwalkan” — room-mu akan tampil di sini sampai jamnya tiba."
            tautan={{ href: HREF_BUAT_ROOM, label: "Buat room" }}
          />
        )
      ) : (
        <>
          <label className="relative mt-5 block">
            <span className="sr-only">Cari room berdasarkan judul</span>
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-zinc-400" aria-hidden="true" />
            <input
              type="search"
              value={kata}
              onChange={(e) => setKata(e.target.value)}
              placeholder="Cari room berdasarkan judul"
              className="w-full rounded-xl border border-zinc-700 bg-zinc-900/70 py-2.5 pl-9 pr-3 text-sm text-white placeholder:text-zinc-500 focus:border-rose-500 focus:outline-none"
            />
          </label>

          {tampil.length === 0 ? (
            <p className="mt-8 text-center text-sm text-zinc-400">
              Tidak ada room dengan judul &ldquo;{kata.trim()}&rdquo;.
            </p>
          ) : (
            <ul className="mt-5 grid grid-cols-[repeat(auto-fill,minmax(230px,1fr))] gap-4">
              {tampil.map((k) => (
                <li key={k.token}>
                  {"jadwalMulai" in k ? (
                    <KartuJadwal k={k} sekarang={sekarang} />
                  ) : (
                    <KartuLive k={k} sekarang={sekarang} />
                  )}
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </div>
  );
}

function TombolTab({
  aktif,
  onClick,
  ikon: Ikon,
  label,
  jumlah,
}: {
  aktif: boolean;
  onClick: () => void;
  ikon: typeof Play;
  label: string;
  jumlah: number;
}) {
  return (
    <button
      type="button"
      role="tab"
      aria-selected={aktif}
      onClick={onClick}
      className={cn(
        "-mb-px inline-flex items-center gap-1.5 border-b-2 px-5 pb-2.5 text-sm font-semibold transition-colors",
        aktif ? "border-rose-500 text-white" : "border-transparent text-zinc-400 hover:text-zinc-200",
      )}
    >
      <Ikon className="size-3.5" aria-hidden="true" />
      {label}
      <span className="rounded-full bg-zinc-800 px-1.5 text-[11px] text-zinc-300">{jumlah}</span>
    </button>
  );
}

/** Kerangka kartu yang sama untuk Live & Terjadwal — beda di lencana, rincian, dan tombol. */
function KerangkaKartu({
  k,
  lencana,
  children,
}: {
  k: KartuRoomPublik | KartuTerjadwal;
  lencana: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <article className="flex h-full flex-col overflow-hidden rounded-xl border border-zinc-800 bg-zinc-900/80">
      <div className="relative aspect-video w-full overflow-hidden bg-zinc-800">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={alamatGambarVideo(k.videoId)} alt="" loading="lazy" className="h-full w-full object-cover" />
        <span className="absolute left-2 top-2 rounded bg-black/75 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-white">
          Film
        </span>
        <span className="absolute right-2 top-2 flex items-center gap-1 rounded-full bg-black/75 px-2 py-0.5 text-[11px] font-semibold text-white">
          {lencana}
        </span>
      </div>

      <div className="flex flex-1 flex-col p-3">
        <h3 className="line-clamp-2 text-sm font-bold text-white">{k.judul}</h3>
        {k.namaHost && (
          <>
            <p className="mt-2 text-[10px] font-semibold uppercase tracking-wider text-zinc-500">Dipandu oleh</p>
            <p className="mt-1 flex items-center gap-2 text-sm font-semibold text-white">
              <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-rose-600 text-[11px] font-bold uppercase">
                {k.namaHost.charAt(0)}
              </span>
              <span className="truncate">{k.namaHost}</span>
            </p>
          </>
        )}
        {children}
      </div>
    </article>
  );
}

const KELAS_TOMBOL =
  "flex w-full items-center justify-center gap-1 rounded-lg bg-rose-600 py-2.5 text-sm font-semibold text-white transition hover:bg-rose-500";

function KartuLive({ k, sekarang }: { k: KartuRoomPublik; sekarang: number }) {
  const penuh = roomPenuh(k);
  return (
    <KerangkaKartu
      k={k}
      lencana={
        <>
          <span className={`size-1.5 rounded-full ${penuh ? "bg-zinc-400" : "bg-emerald-400"}`} aria-hidden="true" />
          {penuh ? "Penuh" : "Live"}
        </>
      }
    >
      <dl className="mt-3 grid grid-cols-2 gap-x-3 gap-y-2 text-xs">
        <div>
          <dt className="flex items-center gap-1 text-zinc-500">
            <Clock className="size-3" aria-hidden="true" /> Dimulai
          </dt>
          <dd className="mt-0.5 text-zinc-200">{waktuBerlalu(k.dibuat, sekarang)}</dd>
        </div>
        <div>
          <dt className="flex items-center gap-1 text-zinc-500">
            <Users className="size-3" aria-hidden="true" /> Sedang menonton
          </dt>
          <dd className="mt-0.5 text-zinc-200">{k.online} orang</dd>
        </div>
        <div className="col-span-2">
          <dt className="text-zinc-500">Kapasitas room</dt>
          <dd className="mt-0.5 text-zinc-200">
            {k.peserta} dari {k.kapasitas} orang
          </dd>
        </div>
      </dl>

      <div className="mt-auto pt-4">
        {penuh ? (
          <span className="flex w-full items-center justify-center gap-1.5 rounded-lg border border-zinc-700 py-2.5 text-sm font-semibold text-zinc-500">
            <Users className="size-4" aria-hidden="true" /> Penuh
          </span>
        ) : (
          // Halaman /watch-room yang SUDAH ADA: kotak nama (terisi sendiri
          // untuk member yang login), pemutar, chat, dan sinkron Host semua
          // diurus di sana. Di sini tak ada logika gabung kedua.
          <Link href={`/watch-room/${k.token}`} className={KELAS_TOMBOL}>
            Gabung <ChevronRight className="size-4" aria-hidden="true" />
          </Link>
        )}
      </div>
    </KerangkaKartu>
  );
}

function KartuJadwal({ k, sekarang }: { k: KartuTerjadwal; sekarang: number }) {
  return (
    <KerangkaKartu
      k={k}
      lencana={
        <>
          <CalendarClock className="size-3" aria-hidden="true" />
          Terjadwal
        </>
      }
    >
      <dl className="mt-3 text-xs">
        <dt className="flex items-center gap-1 text-zinc-500">
          <CalendarClock className="size-3" aria-hidden="true" /> Mulai
        </dt>
        <dd className="mt-0.5 text-zinc-200">{formatJadwal(k.jadwalMulai)}</dd>
        <dd className="mt-0.5 font-semibold text-rose-300">{waktuMenuju(k.jadwalMulai, sekarang)}</dd>
      </dl>

      <div className="mt-auto pt-4">
        {/* Halaman Room yang SAMA — masuk lebih awal untuk menunggu & ngobrol;
            videonya baru jalan saat Host memutarnya. */}
        <Link href={`/watch-room/${k.token}`} className={KELAS_TOMBOL}>
          Lihat room <ChevronRight className="size-4" aria-hidden="true" />
        </Link>
      </div>
    </KerangkaKartu>
  );
}
