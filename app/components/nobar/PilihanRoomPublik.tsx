"use client";

// Kotak centang "Tampilkan di Room Publik" + pilihan jadwal — dipakai KEDUA
// form pembuat Room (TombolNobar di /tonton & PilihFilmNobar di
// /nonton-bareng/pilih) supaya kalimat & aturannya tak pernah menyimpang.

import { useState } from "react";
import { JADWAL_MAKS_MS, JADWAL_MIN_MS } from "@/nobar-server/src/kontrak";

export default function PilihanRoomPublik({
  publik,
  setPublik,
  jadwal,
  setJadwal,
}: {
  publik: boolean;
  setPublik: (v: boolean) => void;
  /** Nilai <input type="datetime-local">; "" = mulai sekarang. */
  jadwal: string;
  setJadwal: (v: string) => void;
}) {
  const [nanti, setNanti] = useState(jadwal !== "");

  return (
    <div className="mt-3 rounded-lg border border-zinc-700 bg-zinc-800/60 p-3">
      <label className="flex cursor-pointer items-start gap-2.5">
        <input
          type="checkbox"
          checked={publik}
          onChange={(e) => setPublik(e.target.checked)}
          className="mt-0.5 size-4 shrink-0 accent-rose-600"
        />
        <span className="text-xs">
          <span className="block font-semibold text-white">Tampilkan di Room Publik</span>
          {/* Akibatnya ditulis terus terang: centang ini membuka Room ke orang
              asing, bukan sekadar "biar ramai". */}
          <span className="mt-0.5 block text-zinc-400">
            Siapa saja bisa melihat dan bergabung dari halaman Nonton Bareng. Biarkan
            kosong kalau hanya untuk teman yang kamu kirimi link.
          </span>
        </span>
      </label>

      {/* Jadwal hanya untuk Room publik: gunanya supaya Room ditemukan di tab
          "Terjadwal". Room privat cukup dibagikan link-nya. */}
      {publik && (
        <fieldset className="mt-3 border-t border-zinc-700 pt-3 text-xs">
          <legend className="sr-only">Kapan mulai</legend>
          <div className="flex gap-4">
            <label className="flex cursor-pointer items-center gap-1.5 text-zinc-200">
              <input
                type="radio"
                name="kapan-mulai"
                checked={!nanti}
                onChange={() => {
                  setNanti(false);
                  setJadwal("");
                }}
                className="accent-rose-600"
              />
              Mulai sekarang
            </label>
            <label className="flex cursor-pointer items-center gap-1.5 text-zinc-200">
              <input
                type="radio"
                name="kapan-mulai"
                checked={nanti}
                onChange={() => setNanti(true)}
                className="accent-rose-600"
              />
              Jadwalkan
            </label>
          </div>
          {nanti && (
            <label className="mt-2 block text-zinc-400">
              Jam mulai (5 menit – 7 hari dari sekarang)
              <input
                type="datetime-local"
                required
                value={jadwal}
                onChange={(e) => setJadwal(e.target.value)}
                // Dihitung saat dirender: bagian ini baru muncul sesudah Host
                // memilih "Jadwalkan", jadi tak ikut HTML server (tak ada
                // selisih jam server vs browser).
                min={keInputLokal(Date.now() + JADWAL_MIN_MS)}
                max={keInputLokal(Date.now() + JADWAL_MAKS_MS)}
                className="mt-1 w-full rounded-lg border border-zinc-600 bg-zinc-800 px-3 py-2 text-sm text-white [color-scheme:dark] focus:border-rose-500 focus:outline-none"
              />
            </label>
          )}
        </fieldset>
      )}
    </div>
  );
}

/** ms epoch → "2026-12-27T20:00" dalam jam BROWSER (format <input type="datetime-local">). */
function keInputLokal(ms: number): string {
  const d = new Date(ms);
  const dua = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${dua(d.getMonth() + 1)}-${dua(d.getDate())}T${dua(d.getHours())}:${dua(d.getMinutes())}`;
}
