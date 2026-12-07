"use client";

// Pasang SUBTITLE SENDIRI untuk tiap film Playly (owner 2026-12-07:
// "kalau kita hidupkan subtitle sendiri gimana jadi tidak bergantung dengan
// mitra playly").
//
// Sampai hari ini menu Subtitle di pemutar film dipatok "Mati" untuk SEMUA
// film. Panel inilah yang mengisinya. Begitu satu film punya subtitle,
// menu di pemutarnya langsung menyala untuk seluruh penonton.
//
// SATU VIDEO TERBUKA PADA SATU WAKTU — alasan yang sama dengan
// PlaylyUnduhanManager: isian yang belum disimpan hidup di satu state, dan
// membuka film kedua sementara yang pertama masih tergarap akan menukar isian
// keduanya tanpa peringatan apa pun.
import { useState } from "react";
import { Captions, Loader2, Trash2 } from "lucide-react";
import type { PlaylyVideo } from "@/lib/playly";
import type { PlaylySubtitleIndeks } from "@/lib/store";
import { BATAS_GESER_DETIK } from "@/lib/playly-subtitle";
import KotakCariDaftar from "./KotakCariDaftar";
import PaginasiDaftar from "./PaginasiDaftar";
import { useDaftarAdmin } from "./useDaftarAdmin";
import { Button } from "@/components/ui/button";
import BantuanSingkat from "./BantuanSingkat";

type Pesan = { jenis: "ok" | "gagal"; teks: string };

/** Bahasa yang disediakan. Daftar pendek — yang dipakai situs ini praktis cuma Indonesia. */
const BAHASA = [
  { kode: "id", label: "Indonesia" },
  { kode: "en", label: "English" },
  { kode: "zh", label: "Mandarin" },
] as const;

/**
 * Subtitle contoh — 3 baris, muncul di detik 5-14 film mana pun.
 *
 * KENAPA ADA: owner menyatakan belum punya berkas subtitle sama sekali. Tanpa
 * contoh ini, panel yang baru jadi tidak bisa DIBUKTIKAN bekerja — dan fitur
 * yang tak pernah terlihat bekerja mudah dikira rusak. Tempel ini ke film mana
 * pun, putar, lalu hapus lagi.
 */
const CONTOH_SRT = `1
00:00:05,000 --> 00:00:08,000
Subtitle ini contoh dari panel admin.

2
00:00:09,000 --> 00:00:12,000
Kalau tulisan ini muncul, subtitle sendiri sudah jalan.

3
00:00:12,500 --> 00:00:14,000
Hapus saja sesudah dicoba.`;

export default function PlaylySubtitleManager({
  videos,
  initialIndeks,
}: {
  videos: PlaylyVideo[];
  initialIndeks: PlaylySubtitleIndeks;
}) {
  const [indeks, setIndeks] = useState<PlaylySubtitleIndeks>(initialIndeks);
  const [terbuka, setTerbuka] = useState<string | null>(null);
  const [lang, setLang] = useState("id");
  const [teks, setTeks] = useState("");
  const [alamat, setAlamat] = useState("");
  const [geser, setGeser] = useState("0");
  const [sibuk, setSibuk] = useState(false);
  const [pesan, setPesan] = useState<Pesan | null>(null);

  const daftar = useDaftarAdmin(videos, (v) => [v.title, v.id]);
  const sudahAda = Object.keys(indeks).length;

  function buka(v: PlaylyVideo) {
    const info = indeks[v.id];
    setTerbuka(v.id);
    setPesan(null);
    setTeks("");
    setAlamat(info?.alamat ?? "");
    setLang(info?.lang ?? "id");
    setGeser(String(info?.geserDetik ?? 0));
  }

  async function simpan(videoId: string) {
    setSibuk(true);
    setPesan(null);
    try {
      const res = await fetch("/api/admin/playly/subtitle", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          videoId,
          lang,
          // Teks yang diketik MENANG atas alamat: kalau admin menempel teks,
          // itu niat paling jelas. Alamat dipakai saat kotak teks kosong.
          teks: teks.trim() ? teks : undefined,
          alamat: teks.trim() ? undefined : alamat.trim() || undefined,
          geserDetik: Number(geser) || 0,
        }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        setPesan({ jenis: "gagal", teks: data?.error ?? `Gagal menyimpan (kode ${res.status}).` });
        return;
      }
      setIndeks(data.indeks ?? {});
      setTeks("");
      setPesan({ jenis: "ok", teks: "Subtitle tersimpan. Buka filmnya, menu titik tiga → Subtitle." });
    } catch {
      setPesan({ jenis: "gagal", teks: "Tidak bisa menghubungi server. Coba lagi." });
    } finally {
      setSibuk(false);
    }
  }

  async function hapus(videoId: string) {
    setSibuk(true);
    setPesan(null);
    try {
      const res = await fetch("/api/admin/playly/subtitle", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ videoId, hapus: true }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        setPesan({ jenis: "gagal", teks: data?.error ?? `Gagal menghapus (kode ${res.status}).` });
        return;
      }
      setIndeks(data.indeks ?? {});
      setPesan({ jenis: "ok", teks: "Subtitle dihapus. Menu di pemutar kembali 'Mati'." });
    } catch {
      setPesan({ jenis: "gagal", teks: "Tidak bisa menghubungi server. Coba lagi." });
    } finally {
      setSibuk(false);
    }
  }

  return (
    <div className="space-y-5">
      <BantuanSingkat
        label="Cara mengisi subtitle"
        judul={<h2 className="text-xl font-bold text-white">Subtitle sendiri</h2>}
      >
        <p className="max-w-2xl">
          Menu <strong className="text-zinc-200">Subtitle</strong> di pemutar film
          selama ini selalu <strong className="text-zinc-200">Mati</strong> karena
          mitra tidak mengirim berkas subtitle. Yang diisi di sini{" "}
          <strong className="text-zinc-200">milik situs sendiri</strong> — tidak
          hilang walau mitra berubah.
        </p>
        <ol className="max-w-2xl list-decimal space-y-1 pl-5">
          <li>
            Cari berkas subtitle film itu (berakhiran{" "}
            <strong className="text-zinc-200">.srt</strong> atau{" "}
            <strong className="text-zinc-200">.vtt</strong>) — misalnya dengan
            menelusuri judul film + kata &quot;subtitle indonesia&quot;.
          </li>
          <li>
            Buka berkasnya, salin seluruh isinya, lalu tempel ke kotak{" "}
            <strong className="text-zinc-200">Tempel teks subtitle</strong>. Kalau
            berkasnya punya alamat langsung, tempel alamatnya saja di kotak
            satunya — isinya diambil sekali lalu disimpan di sini.
          </li>
          <li>
            Tekan <strong className="text-zinc-200">Simpan</strong>, buka filmnya,
            lalu pilih bahasanya di menu titik tiga pemutar.
          </li>
        </ol>
        <p className="max-w-2xl">
          Subtitlenya muncul terlalu cepat atau terlambat? Isi{" "}
          <strong className="text-zinc-200">Geser waktu</strong> — angka positif
          membuat subtitle muncul lebih lambat.
        </p>
      </BantuanSingkat>

      <p className="text-sm text-zinc-400">
        <strong className="text-zinc-200">{sudahAda}</strong> dari{" "}
        <strong className="text-zinc-200">{videos.length}</strong> film sudah punya
        subtitle sendiri.
      </p>

      <KotakCariDaftar
        nilai={daftar.ketikan}
        onNilai={daftar.setKetikan}
        jumlah={daftar.tersaring.length}
        total={videos.length}
        placeholder="Cari judul film..."
      />

      <ul className="space-y-2">
        {daftar.tampil.map((v) => {
          const info = indeks[v.id];
          const dibuka = terbuka === v.id;
          return (
            <li
              key={v.id}
              className="rounded-xl border border-zinc-800 bg-zinc-900/40 p-3"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-white">{v.title}</p>
                  <p className="text-xs text-zinc-500">
                    {info ? (
                      <span className="text-emerald-400">
                        Sudah ada subtitle ({info.lang.toUpperCase()}
                        {info.geserDetik ? `, geser ${info.geserDetik}s` : ""})
                      </span>
                    ) : (
                      "Belum ada subtitle"
                    )}
                  </p>
                </div>
                <Button
                  type="button"
                  variant={dibuka ? "secondary" : "outline"}
                  className="min-h-9 rounded-full px-4 text-xs font-semibold"
                  onClick={() => (dibuka ? setTerbuka(null) : buka(v))}
                >
                  <Captions className="size-4" aria-hidden="true" />
                  {dibuka ? "Tutup" : info ? "Ubah" : "Isi subtitle"}
                </Button>
              </div>

              {dibuka && (
                <div className="mt-4 space-y-3 border-t border-zinc-800 pt-4">
                  <div className="flex flex-wrap gap-3">
                    <label className="text-xs text-zinc-400">
                      Bahasa
                      <select
                        value={lang}
                        onChange={(e) => setLang(e.target.value)}
                        className="mt-1 block min-h-9 rounded-lg border border-zinc-700 bg-zinc-950 px-3 text-sm text-white"
                      >
                        {BAHASA.map((b) => (
                          <option key={b.kode} value={b.kode}>
                            {b.label}
                          </option>
                        ))}
                      </select>
                    </label>
                    <label className="text-xs text-zinc-400">
                      Geser waktu (detik)
                      <input
                        type="number"
                        step="0.5"
                        min={-BATAS_GESER_DETIK}
                        max={BATAS_GESER_DETIK}
                        value={geser}
                        onChange={(e) => setGeser(e.target.value)}
                        className="mt-1 block min-h-9 w-32 rounded-lg border border-zinc-700 bg-zinc-950 px-3 text-sm text-white"
                      />
                    </label>
                  </div>

                  <label className="block text-xs text-zinc-400">
                    Tempel teks subtitle (.srt atau .vtt)
                    <textarea
                      value={teks}
                      onChange={(e) => setTeks(e.target.value)}
                      rows={6}
                      spellCheck={false}
                      placeholder={"1\n00:00:05,000 --> 00:00:08,000\nBaris pertama subtitle..."}
                      className="mt-1 block w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 font-mono text-xs text-white"
                    />
                  </label>

                  <label className="block text-xs text-zinc-400">
                    ...atau tempel alamat berkasnya (https://...)
                    <input
                      type="url"
                      value={alamat}
                      onChange={(e) => setAlamat(e.target.value)}
                      placeholder="https://contoh.com/film.srt"
                      className="mt-1 block w-full min-h-9 rounded-lg border border-zinc-700 bg-zinc-950 px-3 text-sm text-white"
                    />
                  </label>

                  <div className="flex flex-wrap gap-2">
                    <Button
                      type="button"
                      disabled={sibuk}
                      onClick={() => simpan(v.id)}
                      className="min-h-10 rounded-full px-5 text-sm font-semibold"
                    >
                      {sibuk ? <Loader2 className="size-4 animate-spin" /> : null}
                      Simpan
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      disabled={sibuk}
                      onClick={() => setTeks(CONTOH_SRT)}
                      className="min-h-10 rounded-full px-5 text-sm"
                    >
                      Isi contoh untuk uji coba
                    </Button>
                    {info && (
                      <Button
                        type="button"
                        variant="outline"
                        disabled={sibuk}
                        onClick={() => hapus(v.id)}
                        className="min-h-10 rounded-full px-5 text-sm text-rose-300"
                      >
                        <Trash2 className="size-4" aria-hidden="true" />
                        Hapus
                      </Button>
                    )}
                  </div>

                  {pesan && (
                    <p
                      role="status"
                      className={
                        pesan.jenis === "ok"
                          ? "text-sm text-emerald-400"
                          : "text-sm text-rose-300"
                      }
                    >
                      {pesan.teks}
                    </p>
                  )}
                </div>
              )}
            </li>
          );
        })}
      </ul>

      {daftar.kosongKarenaCari && (
        <p className="text-sm text-zinc-500">Tidak ada film yang cocok dengan pencarian itu.</p>
      )}

      <PaginasiDaftar
        halaman={daftar.halaman}
        total={daftar.tersaring.length}
        ukuran={daftar.ukuran}
        onHalaman={daftar.setHalaman}
        onUkuran={daftar.setUkuran}
      />
    </div>
  );
}
