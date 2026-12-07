"use client";

// Form setelan TANDA AIR (watermark) video untuk panel admin.
//
// Tiga keputusan bentuk yang disengaja, supaya tidak "dirapikan" belakangan:
//
// 1. SATU tombol Simpan untuk kedua kendali (saklar + alamat logo), bukan
//    saklar yang langsung menyimpan sendiri. Saklar yang menyimpan seketika
//    terasa lebih cepat, tapi menciptakan dua perilaku berbeda di satu layar
//    (saklar seketika, kolom teks perlu Simpan) — dan owner yang mengubah
//    keduanya lalu menekan Simpan akan bertanya-tanya mana yang sudah berlaku.
// 2. Baris "Sedang berlaku" memperlihatkan keadaan yang BENAR-BENAR tersimpan,
//    terpisah dari posisi saklar di layar. Tanpa ini, saklar yang digeser tapi
//    belum disimpan terlihat seperti sudah berlaku — owner menutup halaman
//    merasa logonya sudah mati padahal masih tayang untuk semua penonton.
// 3. Pratinjau memakai konstanta ukuran & kepekatan yang SAMA dengan pemutar
//    (dari lib/tanda-air.ts), jadi yang disetujui owner di sini terbukti sama
//    dengan yang dilihat penonton.
import Link from "next/link";
import { useEffect, useState } from "react";
import { AlertTriangle, CheckCircle2, Film, ImageOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import {
  KELAS_TAMPILAN_LOGO,
  LEBAR_LOGO_CSS,
  periksaUrlLogo,
  rapikanSetelanTandaAir,
  URL_LOGO_BAWAAN,
  urlLogoTerpakai,
  type SetelanTandaAir,
} from "@/lib/tanda-air";

type Pesan = { type: "ok" | "error"; text: string };

export default function FormTandaAir({
  setelanAwal,
}: {
  setelanAwal: SetelanTandaAir;
}) {
  /** Keadaan yang benar-benar tersimpan di database. Hanya berubah setelah Simpan berhasil. */
  const [berlaku, setBerlaku] = useState<SetelanTandaAir>(setelanAwal);
  const [aktif, setAktif] = useState(setelanAwal.aktif);
  const [urlLogo, setUrlLogo] = useState(setelanAwal.urlLogo);
  const [menyimpan, setMenyimpan] = useState(false);
  const [pesan, setPesan] = useState<Pesan | null>(null);
  const [pratinjauGagal, setPratinjauGagal] = useState(false);

  // Aturan URL-nya dipakai di sini juga, bukan ditulis ulang: yang dilihat
  // owner saat mengetik persis yang akan ditegakkan server saat menyimpan.
  const periksa = periksaUrlLogo(urlLogo);
  const alamatPratinjau = urlLogoTerpakai({
    aktif,
    urlLogo: periksa.ok ? periksa.nilai : "",
  });
  const pakaiLogoBawaan = alamatPratinjau === URL_LOGO_BAWAAN;

  const adaPerubahan =
    aktif !== berlaku.aktif || urlLogo.trim() !== berlaku.urlLogo;

  // Alamat baru berarti pratinjau harus dicoba lagi dari nol — tanpa ini,
  // sekali gagal membuat kolom pratinjau terus melapor gagal walau owner sudah
  // membetulkan alamatnya.
  useEffect(() => {
    setPratinjauGagal(false);
  }, [alamatPratinjau]);

  async function simpan(e: React.FormEvent) {
    e.preventDefault();
    setPesan(null);

    if (!periksa.ok) {
      setPesan({ type: "error", text: periksa.alasan });
      return;
    }

    setMenyimpan(true);
    try {
      const res = await fetch("/api/admin/tanda-air", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ aktif, urlLogo: periksa.nilai }),
      });
      const data = (await res.json().catch(() => null)) as {
        ok?: boolean;
        setelan?: unknown;
        error?: string;
      } | null;

      if (!res.ok) {
        setPesan({
          type: "error",
          text: data?.error ?? "Setelan gagal disimpan. Coba lagi.",
        });
        return;
      }

      // Keadaan baru dibaca dari BALASAN SERVER, bukan dari isi form — supaya
      // yang ditampilkan "sedang berlaku" memang yang tersimpan. Kalau
      // balasannya tak berbentuk, pakai yang dikirim: ia sudah lolos validasi
      // server (res.ok), jadi menampilkan nilai bawaan di situ justru menyesatkan.
      const tersimpan =
        data?.ok === true && data.setelan && typeof data.setelan === "object"
          ? rapikanSetelanTandaAir(data.setelan)
          : { aktif, urlLogo: periksa.nilai };

      setBerlaku(tersimpan);
      setAktif(tersimpan.aktif);
      setUrlLogo(tersimpan.urlLogo);
      setPesan({
        type: "ok",
        text: tersimpan.aktif
          ? "Tersimpan. Tanda air AKTIF — penonton melihatnya sesudah halaman dimuat ulang."
          : "Tersimpan. Tanda air NON-AKTIF — logo tidak lagi tampil di atas video.",
      });
    } catch {
      setPesan({
        type: "error",
        text: "Koneksi ke server Layarindo gagal. Coba lagi.",
      });
    } finally {
      setMenyimpan(false);
    }
  }

  return (
    <div className="space-y-6">
      <form
        onSubmit={simpan}
        className="rounded-2xl border border-zinc-800 bg-zinc-900/40 p-5"
      >
        {/* --- Keadaan yang benar-benar tersimpan ------------------------- */}
        <p className="text-xs uppercase tracking-wider text-zinc-500">
          Sedang berlaku
        </p>
        <p className="mt-1 text-sm text-zinc-300">
          {berlaku.aktif ? (
            <>
              <span className="font-semibold text-emerald-300">Aktif</span> —
              logo tampil di atas video
              {berlaku.urlLogo ? " (logo milik Anda)" : " (logo Layarindo bawaan)"}.
            </>
          ) : (
            <>
              <span className="font-semibold text-zinc-400">Non-aktif</span> —
              penonton tidak melihat logo apa pun di atas video.
            </>
          )}
        </p>

        {/* --- Saklar nyala/mati ------------------------------------------ */}
        <div className="mt-5 flex items-start gap-3 rounded-xl border border-zinc-800 bg-black/20 p-4">
          <Switch
            id="tanda-air-aktif"
            checked={aktif}
            onCheckedChange={setAktif}
            disabled={menyimpan}
            className="mt-0.5"
          />
          <div className="min-w-0">
            <Label
              htmlFor="tanda-air-aktif"
              className="text-sm font-semibold text-white"
            >
              Tampilkan tanda air di atas video
            </Label>
            <p className="mt-1 text-xs text-zinc-500">
              Matikan kalau logonya tidak mau dipakai. Mematikan di sini tidak
              menghapus alamat logo di bawah, jadi menyalakannya lagi tidak
              perlu mengisi ulang.
            </p>
          </div>
        </div>

        {/* --- Alamat logo ------------------------------------------------ */}
        <div className="mt-5">
          <Label htmlFor="tanda-air-url" className="text-zinc-300">
            Alamat (URL) logo
          </Label>
          <Input
            id="tanda-air-url"
            value={urlLogo}
            onChange={(e) => setUrlLogo(e.target.value)}
            disabled={menyimpan}
            placeholder={URL_LOGO_BAWAAN}
            aria-describedby="tanda-air-url-bantuan"
            aria-invalid={!periksa.ok}
            className="mt-2 min-h-11 rounded-lg border-zinc-700 bg-zinc-900 font-mono text-sm text-white focus-visible:border-amber-400 focus-visible:ring-0"
          />
          <p id="tanda-air-url-bantuan" className="mt-2 text-xs text-zinc-500">
            Tempel alamat gambar logo, harus diawali{" "}
            <code className="text-zinc-400">https://</code>. Biarkan{" "}
            <strong className="text-zinc-400">kosong</strong> untuk memakai logo
            Layarindo bawaan. Gambar berlatar transparan (PNG/WebP) paling cocok
            — logo berlatar kotak akan terlihat sebagai kotak di atas film.
          </p>
          {!periksa.ok && (
            <p
              role="alert"
              className="mt-2 flex items-start gap-2 text-xs text-rose-300"
            >
              <AlertTriangle className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
              <span>{periksa.alasan}</span>
            </p>
          )}
        </div>

        {/* --- Tombol simpan ---------------------------------------------- */}
        <div className="mt-5 flex flex-wrap items-center gap-3">
          <Button
            type="submit"
            disabled={menyimpan || !periksa.ok || !adaPerubahan}
            className="min-h-11 rounded-full px-5 text-sm font-semibold"
          >
            {menyimpan ? "Menyimpan…" : "Simpan setelan"}
          </Button>
          {adaPerubahan && !menyimpan && (
            <span className="text-xs text-amber-300">
              Ada perubahan yang belum disimpan.
            </span>
          )}
        </div>

        {/* --- Pesan hasil (dibacakan pembaca layar saat berubah) --------- */}
        <div aria-live="polite" className="mt-4 empty:mt-0">
          {pesan && (
            <p
              className={`flex items-start gap-2 rounded-xl border p-3 text-sm ${
                pesan.type === "ok"
                  ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-100"
                  : "border-rose-500/40 bg-rose-500/10 text-rose-100"
              }`}
            >
              {pesan.type === "ok" ? (
                <CheckCircle2 className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
              ) : (
                <AlertTriangle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
              )}
              <span>{pesan.text}</span>
            </p>
          )}
        </div>
      </form>

      {/* --- Pratinjau --------------------------------------------------- */}
      <div className="rounded-2xl border border-zinc-800 bg-zinc-900/40 p-5">
        <h2 className="text-sm font-bold text-white">Pratinjau</h2>
        <p className="mt-1 text-sm text-zinc-400">
          Kotak hitam di bawah mewakili gambar video. Ukuran dan kepekatan
          logonya memakai angka yang sama dengan pemutar sungguhan, jadi
          seperti inilah penonton melihatnya.
        </p>

        <div className="relative mt-4 aspect-video w-full max-w-md overflow-hidden rounded-xl border border-zinc-800 bg-black">
          {pratinjauGagal ? (
            <p
              role="alert"
              className="absolute inset-0 flex items-center justify-center gap-2 p-4 text-center text-xs text-rose-300"
            >
              <ImageOff className="size-4 shrink-0" aria-hidden="true" />
              <span>
                Gambar di alamat ini tidak bisa dimuat. Periksa alamatnya —
                kalau disimpan begini, penonton tidak akan melihat logo apa pun.
              </span>
            </p>
          ) : (
            <div
              className="pointer-events-none absolute left-4 top-4 select-none"
              style={{ width: LEBAR_LOGO_CSS }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={alamatPratinjau}
                alt="Pratinjau tanda air"
                draggable={false}
                onError={() => setPratinjauGagal(true)}
                className={`h-auto w-full ${KELAS_TAMPILAN_LOGO}`}
              />
            </div>
          )}

          {!aktif && !pratinjauGagal && (
            <p className="absolute inset-x-0 bottom-0 bg-black/70 p-2 text-center text-[11px] text-amber-200">
              Saklar sedang non-aktif — penonton TIDAK melihat logo ini.
            </p>
          )}
        </div>

        <p className="mt-3 text-xs text-zinc-500">
          {pakaiLogoBawaan
            ? "Sedang menampilkan logo Layarindo bawaan."
            : "Sedang menampilkan logo dari alamat yang Anda isi."}
        </p>

        <Button
          asChild
          variant="ghost"
          className="mt-4 min-h-11 rounded-full px-5 text-sm font-semibold"
        >
          <Link href="/film" target="_blank" rel="noreferrer">
            <Film className="size-4" aria-hidden="true" />
            Buka halaman film untuk mengeceknya
          </Link>
        </Button>
      </div>
    </div>
  );
}
