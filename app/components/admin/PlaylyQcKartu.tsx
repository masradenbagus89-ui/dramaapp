"use client";

// Kartu PEMERIKSAAN satu film — layar tempat QC benar-benar dikerjakan.
//
// KENAPA SATU FILM PENUH LAYAR, bukan empat kotak centang di tiap baris tabel
// (owner 2026-12-12): yang diperiksa adalah KEBENARAN, bukan kelengkapan.
// Menilai "poster ini memang poster film ini" menuntut poster itu benar-benar
// TERLIHAT, dan "filmnya benar" menuntut filmnya benar-benar DIPUTAR. Deretan
// centang di tabel akan dicentang tanpa seorang pun menengok — dan QC yang
// dicentang tanpa dilihat lebih berbahaya daripada tidak ada QC sama sekali,
// karena ia menerbitkan rasa aman yang palsu.
//
// Datanya diambil PER FILM saat kartunya dibuka, bukan dikirim sekaligus lewat
// props halaman. Alasannya diukur, bukan dikira: alamat poster ±110 karakter
// x 763 film = ±100 KB yang dibayar ulang tiap panel dibuka — masalah yang
// sama persis dengan dokumen IMDb 479 KB yang sudah ditangani owner
// 2026-11-14 ("panel admin loading lama").
import { useCallback, useEffect, useState } from "react";
import {
  AlertTriangle,
  Check,
  Loader2,
  Play,
  ShieldCheck,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  ITEM_QC,
  LABEL_ITEM_QC,
  LABEL_STATUS_QC,
  PERNYATAAN_ITEM_QC,
  bolehDicentang,
  statusDariJumlah,
  type CentangQc,
  type ItemQc,
} from "@/lib/qc-video";

/** Fakta film sebagaimana dibalas GET /api/admin/playly/qc. */
type Fakta = {
  judul: string;
  poster: string;
  tahun: string;
  kreator: string;
  bahasaSubtitle: string[];
  berkasBelumSiap: boolean;
};

type Isi = {
  fakta: Fakta;
  centang: Partial<Record<ItemQc, CentangQc>>;
  lolosPada: string | null;
  lolosOleh: string | null;
  /** Aksi TERAKHIR, termasuk pembatalan centang. Lihat QcVideo.diubahOleh. */
  diubahOleh: string | null;
  diubahPada: string | null;
};

/**
 * Nama bahasa dari kodenya, lewat API bawaan browser.
 *
 * SENGAJA `Intl.DisplayNames`, bukan daftar kode->nama yang ditulis sendiri:
 * daftar begitu sudah ada satu di PlaylySubtitleManager, dan daftar kedua yang
 * menyimpang akan menamai bahasa yang sama dengan dua sebutan berbeda di dua
 * layar. Kode yang tidak dikenal dipulangkan apa adanya (huruf besar) — jujur,
 * bukan ditebak.
 */
function namaBahasa(kode: string): string {
  try {
    return new Intl.DisplayNames(["id"], { type: "language" }).of(kode) ?? kode;
  } catch {
    return kode.toUpperCase();
  }
}

/** Tanggal & jam WIB yang bisa dibaca orang, dari ISO UTC. */
function waktuWIB(iso: string): string {
  try {
    return new Date(iso).toLocaleString("id-ID", {
      dateStyle: "medium",
      timeStyle: "short",
      timeZone: "Asia/Jakarta",
    });
  } catch {
    return iso;
  }
}

export default function PlaylyQcKartu({
  videoId,
  onTutup,
  onRingkas,
}: {
  videoId: string;
  onTutup: () => void;
  /**
   * Dilaporkan tiap centang tersimpan, supaya daftar di luar ikut berubah
   * status DAN berubah nama pemeriksanya TANPA memuat ulang halaman.
   *
   * Isinya datang dari BALASAN SERVER, bukan dihitung sendiri di sini — kalau
   * layar menghitung sendiri, ia akan menampilkan "Sudah tayang" untuk centang
   * yang penyimpanannya gagal, dan nama pemeriksa di daftar bisa menyimpang
   * dari yang tersimpan.
   */
  onRingkas: (videoId: string, ringkas: { n: number; oleh: string[] }) => void;
}) {
  const [isi, setIsi] = useState<Isi | null>(null);
  const [memuat, setMemuat] = useState(true);
  const [galat, setGalat] = useState<string | null>(null);
  /** Item yang sedang disimpan — tombolnya dikunci supaya tak dobel-klik. */
  const [menyimpan, setMenyimpan] = useState<ItemQc | null>(null);

  // Pemutar pratinjau. Alamat video bertanda tangan & berumur pendek, jadi
  // diambil saat tombol ditekan — bukan saat kartu dibuka. Membukanya duluan
  // berarti tiap film yang cuma dilewati tetap menembak Playly sekali.
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [memuatVideo, setMemuatVideo] = useState(false);
  const [galatVideo, setGalatVideo] = useState<string | null>(null);

  useEffect(() => {
    let batal = false;
    setMemuat(true);
    setGalat(null);
    setIsi(null);
    setVideoUrl(null);
    setGalatVideo(null);

    fetch(`/api/admin/playly/qc?id=${encodeURIComponent(videoId)}`)
      .then(async (r) => {
        const data = (await r.json()) as Partial<Isi> & { error?: string };
        if (!r.ok) throw new Error(data.error ?? "Data film tidak terbaca.");
        return data as Isi;
      })
      .then((data) => {
        if (batal) return;
        setIsi(data);
        setMemuat(false);
      })
      .catch((err: unknown) => {
        if (batal) return;
        setGalat(err instanceof Error ? err.message : "Data film tidak terbaca.");
        setMemuat(false);
      });

    return () => {
      batal = true;
    };
  }, [videoId]);

  const putar = useCallback(() => {
    setMemuatVideo(true);
    setGalatVideo(null);
    // `usia=21` disertakan supaya film bertanda dewasa ikut bisa diperiksa.
    // Gerbang usia itu dibuat untuk PENONTON; admin yang sedang memeriksa
    // katalognya sendiri justru wajib bisa melihat semuanya — kalau tidak,
    // film 18+ tidak akan pernah bisa di-QC dan tertahan selamanya.
    fetch(`/api/playly/video?id=${encodeURIComponent(videoId)}&usia=21`)
      .then(async (r) => {
        const data = (await r.json()) as { videoUrl?: string; error?: string };
        if (!r.ok || !data.videoUrl) {
          throw new Error(data.error ?? "Alamat video tidak bisa diambil.");
        }
        return data.videoUrl;
      })
      .then((url) => {
        setVideoUrl(url);
        setMemuatVideo(false);
      })
      .catch((err: unknown) => {
        setGalatVideo(
          err instanceof Error ? err.message : "Video tidak bisa diputar.",
        );
        setMemuatVideo(false);
      });
  }, [videoId]);

  const ubahCentang = useCallback(
    (item: ItemQc, dicentang: boolean) => {
      setMenyimpan(item);
      setGalat(null);
      fetch("/api/admin/playly/qc", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ videoId, item, dicentang }),
      })
        .then(async (r) => {
          const data = (await r.json()) as {
            centang?: Partial<Record<ItemQc, CentangQc>>;
            pemeriksa?: string[];
            diubahOleh?: string | null;
            diubahPada?: string | null;
            error?: string;
          };
          if (!r.ok) throw new Error(data.error ?? "Centang gagal disimpan.");
          return data;
        })
        .then((data) => {
          const centang = data.centang ?? {};
          setIsi((lama) =>
            lama
              ? {
                  ...lama,
                  centang,
                  diubahOleh: data.diubahOleh ?? lama.diubahOleh,
                  diubahPada: data.diubahPada ?? lama.diubahPada,
                }
              : lama,
          );
          // Dihitung dari centang yang DIBALAS SERVER — sumber yang sama dengan
          // yang dipakai gerbang penayangan, jadi lencana di daftar mustahil
          // menyimpang dari kenyataan di situs.
          onRingkas(videoId, {
            n: ITEM_QC.filter((i) => Boolean(centang[i])).length,
            oleh: data.pemeriksa ?? [],
          });
          setMenyimpan(null);
        })
        .catch((err: unknown) => {
          setGalat(
            err instanceof Error ? err.message : "Centang gagal disimpan.",
          );
          setMenyimpan(null);
        });
    },
    [videoId, onRingkas],
  );

  if (memuat) {
    return (
      <div className="flex items-center gap-2 rounded-2xl border border-zinc-700 bg-zinc-900/60 p-5 text-sm text-zinc-300">
        <Loader2 className="size-4 animate-spin" aria-hidden="true" />
        Mengambil data film…
      </div>
    );
  }

  if (!isi) {
    return (
      <div className="rounded-2xl border border-rose-500/40 bg-rose-500/10 p-5">
        <p role="alert" className="text-sm text-rose-200">
          {galat ?? "Data film tidak terbaca."}
        </p>
        <Button
          variant="outline"
          onClick={onTutup}
          className="mt-3 min-h-11 rounded-full px-4 text-sm"
        >
          Tutup
        </Button>
      </div>
    );
  }

  const { fakta, centang } = isi;
  const jumlah = ITEM_QC.filter((i) => Boolean(centang[i])).length;
  const status = statusDariJumlah(jumlah);

  return (
    <div className="space-y-4 rounded-2xl border border-zinc-700 bg-zinc-900/60 p-4 sm:p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs uppercase tracking-wider text-zinc-500">
            Sedang diperiksa
          </p>
          <h3 className="mt-0.5 break-words text-lg font-bold text-white">
            {fakta.judul || "(judul kosong)"}
          </h3>
          <p className="mt-0.5 text-xs text-zinc-400">
            {[fakta.tahun, fakta.kreator].filter(Boolean).join(" · ") ||
              "tanpa keterangan tahun & pengunggah"}
          </p>
        </div>
        <Button
          variant="ghost"
          onClick={onTutup}
          aria-label="Tutup pemeriksaan"
          className="min-h-11 shrink-0 rounded-full px-3 text-sm text-zinc-300"
        >
          <X className="size-4" aria-hidden="true" />
        </Button>
      </div>

      <div className="grid gap-4 sm:grid-cols-[180px_1fr]">
        {/* POSTER — digambar sebesar mungkin dalam kolomnya. Poster kecil
            membuat "ini poster film yang benar?" mustahil dijawab jujur.
            <img> biasa, BUKAN next/image: sampul Playly bisa datang dari host
            yang tidak terdaftar di next.config.ts remotePatterns, dan next/image
            menolaknya — gambar gagal tampil tanpa pesan, tepat di layar yang
            tugasnya memperlihatkan gambar. */}
        <div className="overflow-hidden rounded-xl border border-zinc-700 bg-zinc-950">
          {fakta.poster ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={fakta.poster}
              alt={`Poster ${fakta.judul}`}
              className="h-full w-full object-cover"
            />
          ) : (
            <p className="p-4 text-center text-xs text-zinc-500">
              Belum ada poster
            </p>
          )}
        </div>

        <div className="space-y-3">
          {/* PEMUTAR PRATINJAU */}
          {videoUrl ? (
            <video
              src={videoUrl}
              controls
              className="aspect-video w-full rounded-xl border border-zinc-700 bg-black"
            />
          ) : (
            <div className="rounded-xl border border-dashed border-zinc-700 p-4">
              <Button
                onClick={putar}
                disabled={memuatVideo}
                className="min-h-11 rounded-full px-5 text-sm font-semibold"
              >
                {memuatVideo ? (
                  <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                ) : (
                  <Play className="size-4" aria-hidden="true" />
                )}
                {memuatVideo ? "Mengambil video…" : "Putar filmnya"}
              </Button>
              <p className="mt-2 text-xs text-zinc-500">
                Wajib diputar sebentar sebelum mencentang &quot;
                {LABEL_ITEM_QC.film}&quot; — judul &amp; poster bisa benar
                sementara isi videonya film lain.
              </p>
              {galatVideo ? (
                <p role="alert" className="mt-2 text-xs text-rose-300">
                  {galatVideo}
                </p>
              ) : null}
            </div>
          )}

          <p className="text-xs text-zinc-400">
            Subtitle terpasang:{" "}
            {fakta.bahasaSubtitle.length ? (
              <span className="text-zinc-200">
                {fakta.bahasaSubtitle.map(namaBahasa).join(", ")}
              </span>
            ) : (
              <span className="text-amber-300">belum ada</span>
            )}
          </p>

          {fakta.berkasBelumSiap ? (
            <p className="flex items-start gap-2 rounded-lg bg-amber-500/10 p-2 text-xs text-amber-100">
              <AlertTriangle className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
              Playly menyatakan berkas filmnya tidak ada — biasanya upload putus
              di tengah. Perbaikannya di dashboard Playly, bukan di sini.
            </p>
          ) : null}
        </div>
      </div>

      {/* EMPAT CENTANG */}
      <ul className="space-y-2">
        {ITEM_QC.map((item) => {
          const izin = bolehDicentang(item, fakta);
          const tercentang = Boolean(centang[item]);
          // Centang yang SUDAH menyala tetap bisa dimatikan walau datanya kini
          // tidak memenuhi syarat — kalau tidak, film yang posternya baru saja
          // dihapus akan terkunci di keadaan "lolos" selamanya.
          const terkunci = !izin.boleh && !tercentang;
          const sedang = menyimpan === item;

          return (
            <li key={item}>
              <label
                className={cn(
                  "flex items-start gap-3 rounded-xl border p-3 transition",
                  tercentang
                    ? "border-emerald-500/50 bg-emerald-500/10"
                    : "border-zinc-700 bg-zinc-900",
                  terkunci ? "opacity-60" : "cursor-pointer hover:border-zinc-500",
                )}
              >
                <input
                  type="checkbox"
                  checked={tercentang}
                  disabled={terkunci || sedang}
                  onChange={(e) => ubahCentang(item, e.target.checked)}
                  className="mt-0.5 size-5 shrink-0 accent-emerald-500"
                />
                <span className="min-w-0">
                  <span className="flex items-center gap-2 text-sm font-semibold text-white">
                    {LABEL_ITEM_QC[item]}
                    {sedang ? (
                      <Loader2 className="size-3.5 animate-spin text-zinc-400" aria-hidden="true" />
                    ) : null}
                  </span>
                  <span className="mt-0.5 block text-xs text-zinc-400">
                    {PERNYATAAN_ITEM_QC[item]}
                  </span>
                  {terkunci ? (
                    <span className="mt-1 block text-xs text-amber-300">
                      {izin.alasan}
                    </span>
                  ) : null}
                  {tercentang && centang[item] ? (
                    <span className="mt-1 block text-[11px] text-emerald-300/80">
                      dicentang {centang[item]!.oleh} ·{" "}
                      {waktuWIB(centang[item]!.pada)}
                    </span>
                  ) : null}
                </span>
              </label>
            </li>
          );
        })}
      </ul>

      {galat ? (
        <p role="alert" className="text-sm text-rose-300">
          {galat}
        </p>
      ) : null}

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-zinc-800 pt-3">
        <p
          className={cn(
            "flex items-center gap-2 text-sm font-semibold",
            status === "lolos" ? "text-emerald-300" : "text-amber-300",
          )}
        >
          {status === "lolos" ? (
            <ShieldCheck className="size-4" aria-hidden="true" />
          ) : (
            <Check className="size-4 opacity-50" aria-hidden="true" />
          )}
          {LABEL_STATUS_QC[status]} ({jumlah}/{ITEM_QC.length})
        </p>
        {/* SIAPA yang bertanggung jawab (owner 2026-12-12: "agar tidak terjadi
            saling menyalahkan"). Dua baris berbeda, dan bedanya penting:
            "diloloskan" = yang menyatakan film siap tayang; "terakhir diubah" =
            yang paling akhir menyentuhnya, TERMASUK yang membatalkan centang
            lalu menarik filmnya dari situs — satu-satunya tempat kejadian itu
            tercatat, karena pembatalan menghapus entrinya dari daftar centang. */}
        <div className="text-right text-xs text-zinc-500">
          {isi.lolosPada ? (
            <p>
              Diloloskan{" "}
              <strong className="text-zinc-300">{isi.lolosOleh ?? "?"}</strong> ·{" "}
              {waktuWIB(isi.lolosPada)}
            </p>
          ) : null}
          {isi.diubahPada ? (
            <p>
              Terakhir diubah{" "}
              <strong className="text-zinc-300">{isi.diubahOleh ?? "?"}</strong> ·{" "}
              {waktuWIB(isi.diubahPada)}
            </p>
          ) : null}
        </div>
      </div>
    </div>
  );
}
