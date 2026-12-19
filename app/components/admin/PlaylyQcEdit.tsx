"use client";

import { useId, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { JUDUL_MAKS } from "@/lib/meta-video-manual";
import { RUTE_PLAYLY } from "@/lib/bagian-playly";

export type PerubahanQc = {
  judul?: string;
  poster?: string;
  ulangiFilm: boolean;
  ulangiSubtitle: boolean;
};

export default function PlaylyQcEdit({
  awalJudul,
  awalPoster,
  menyimpan,
  onSimpan,
  onBatal,
}: {
  awalJudul: string;
  awalPoster: string;
  menyimpan: boolean;
  onSimpan: (perubahan: PerubahanQc) => void;
  onBatal: () => void;
}) {
  const judulId = useId();
  const [judul, setJudul] = useState(awalJudul);
  const [poster, setPoster] = useState(awalPoster);
  const [ulangiFilm, setUlangiFilm] = useState(false);
  const [ulangiSubtitle, setUlangiSubtitle] = useState(false);
  const judulBaru = judul.trim() !== awalJudul.trim();
  const posterBaru = poster.trim() !== awalPoster.trim();
  const bisaSimpan =
    (judulBaru || posterBaru || ulangiFilm || ulangiSubtitle) &&
    (!judulBaru || Boolean(judul.trim())) &&
    (!posterBaru || Boolean(poster.trim()));

  function simpan(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!bisaSimpan || menyimpan) return;
    onSimpan({
      judul: judulBaru ? judul : undefined,
      poster: posterBaru ? poster : undefined,
      ulangiFilm,
      ulangiSubtitle,
    });
  }

  return (
    <form onSubmit={simpan} aria-labelledby={judulId} className="space-y-3 rounded-xl border border-zinc-700 p-4">
      <h4 id={judulId} className="font-semibold text-white">Edit film</h4>
      <fieldset disabled={menyimpan} className="space-y-3">
        <label className="block text-sm text-zinc-200">
          Judul
          <input value={judul} maxLength={JUDUL_MAKS} onChange={(e) => setJudul(e.target.value)}
            className="mt-1 block w-full rounded-md border border-zinc-600 bg-transparent px-3 py-2" />
        </label>
        <label className="block text-sm text-zinc-200">
          URL poster baru
          <input type="url" value={poster} maxLength={2048} onChange={(e) => setPoster(e.target.value)}
            placeholder="https://"
            className="mt-1 block w-full rounded-md border border-zinc-600 bg-transparent px-3 py-2" />
        </label>
        <label className="flex items-center gap-2 text-sm text-zinc-200">
          <input type="checkbox" checked={ulangiFilm} onChange={(e) => setUlangiFilm(e.target.checked)} />
          Berkas film salah atau perlu diganti
        </label>
        <label className="flex items-center gap-2 text-sm text-zinc-200">
          <input type="checkbox" checked={ulangiFilm || ulangiSubtitle} disabled={ulangiFilm}
            onChange={(e) => setUlangiSubtitle(e.target.checked)} />
          Subtitle perlu diperbaiki
        </label>
        <p className="text-sm text-zinc-400">
          Menyimpan perubahan membuka kembali pemeriksaan untuk item yang terkait.
          Ganti berkas video di dashboard Playly dan perbaiki subtitle di{" "}
          <a href={RUTE_PLAYLY + "#subtitle"} className="underline">panel Subtitle</a>.
        </p>
        <div className="flex flex-wrap gap-2">
          <Button type="submit" disabled={!bisaSimpan || menyimpan}>
            {menyimpan ? "Menyimpan…" : "Simpan perubahan"}
          </Button>
          <Button type="button" variant="outline" onClick={onBatal}>Batal</Button>
        </div>
      </fieldset>
    </form>
  );
}
