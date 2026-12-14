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
import { useMemo, useRef, useState } from "react";
import { Captions, Loader2, Search, Sparkles, Trash2 } from "lucide-react";
import type { PlaylyVideo } from "@/lib/playly";
import type { PlaylySubtitleIndeks } from "@/lib/store";
import type { BahasaTersedia, KandidatSubtitle } from "@/lib/subtitle-cari";
import {
  ambilBatch,
  saringCalonMassal,
  simpulkanIsiMassal,
  UKURAN_BATCH,
  type HitunganMassal,
} from "@/lib/subtitle-massal";
import { BATAS_GESER_DETIK } from "@/lib/playly-subtitle";
import KotakCariDaftar from "./KotakCariDaftar";
import PaginasiDaftar from "./PaginasiDaftar";
import { useDaftarAdmin } from "./useDaftarAdmin";
import { Button } from "@/components/ui/button";
import BantuanSingkat from "./BantuanSingkat";
import { cn } from "@/lib/utils";

type Pesan = { jenis: "ok" | "gagal"; teks: string };

/** Satu baris balasan endpoint massal. */
type BarisHasilMassal = {
  videoId: string;
  judul: string;
  status: "terisi" | "nihil" | "gagal";
  keterangan: string;
};

/**
 * Kelompokkan alasan gagal, terbanyak di atas.
 *
 * KENAPA ADA (owner 2026-12-08): jalan pertama memulangkan "396 gagal" sebagai
 * satu angka telanjang, dan satu-satunya cara tahu sebabnya adalah membaca
 * ratusan baris satu per satu. Angka tanpa sebab tidak bisa ditindaklanjuti
 * siapa pun — termasuk oleh AI di sesi berikutnya.
 */
function kelompokkanSebab(
  baris: { status: string; keterangan: string }[],
): { sebab: string; jumlah: number }[] {
  const hitung = new Map<string, number>();
  for (const b of baris) {
    // Angka di dalam pesan (kode status, ukuran) dibuang supaya pesan yang
    // sejenis tidak terpecah jadi puluhan kelompok berbeda.
    const kunci = b.keterangan.replace(/\d+/g, "N").slice(0, 110) || b.status;
    hitung.set(kunci, (hitung.get(kunci) ?? 0) + 1);
  }
  return [...hitung.entries()]
    .map(([sebab, jumlah]) => ({ sebab, jumlah }))
    .sort((a, b) => b.jumlah - a.jumlah)
    .slice(0, 6);
}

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

/** Nomor & judul IMDb satu video, kalau admin sudah mencocokkannya. */
export type InfoImdbSubtitle = { imdbId: string; title: string; year: string };

export default function PlaylySubtitleManager({
  videos,
  initialIndeks,
  imdb = {},
}: {
  videos: PlaylyVideo[];
  initialIndeks: PlaylySubtitleIndeks;
  /** videoId -> data IMDb. Dipakai supaya pencarian otomatis jauh lebih tepat. */
  imdb?: Record<string, InfoImdbSubtitle>;
}) {
  const [indeks, setIndeks] = useState<PlaylySubtitleIndeks>(initialIndeks);
  const [terbuka, setTerbuka] = useState<string | null>(null);
  const [lang, setLang] = useState("id");
  const [teks, setTeks] = useState("");
  const [alamat, setAlamat] = useState("");
  const [geser, setGeser] = useState("0");
  const [sibuk, setSibuk] = useState(false);
  const [pesan, setPesan] = useState<Pesan | null>(null);
  /* Hasil "Cari subtitle otomatis". null = belum pernah dicari untuk film ini;
     daftar kosong = sudah dicari tapi memang tidak ada. Dua keadaan itu SENGAJA
     dibedakan — menyamakannya membuat panel diam dan terbaca seperti rusak. */
  const [kandidat, setKandidat] = useState<KandidatSubtitle[] | null>(null);
  const [mencari, setMencari] = useState(false);
  /* Dipakai HANYA saat hasilnya nihil: bahasa lain yang ternyata punya subtitle
     untuk film yang sama, + apakah pencariannya tadi sudah memakai nomor IMDb
     (supaya tidak menyarankan hal yang sudah dikerjakan). */
  const [nihil, setNihil] = useState<{ bahasaLain: BahasaTersedia[]; pakaiImdb: boolean }>({
    bahasaLain: [],
    pakaiImdb: false,
  });

  /* ISI OTOMATIS SEMUA (owner 2026-12-08: "saya harus isi satu persatu dan itu
     take time"). `jalan` null = belum/ sudah selesai; terisi = sedang berjalan. */
  const [jalan, setJalan] = useState<null | {
    lang: string;
    total: number;
    selesai: number;
    terisi: number;
    nihil: number;
    gagal: number;
    berhenti: boolean;
  }>(null);
  const [langMassal, setLangMassal] = useState("id");
  /**
   * Pesan milik KOTAK ISI MASSAL — sengaja TERPISAH dari `pesan` di atas.
   *
   * ⚠️ KENAPA DIPISAH (bug 2026-12-09, ketemu dari tangkapan layar owner):
   * `pesan` hanya digambar DI DALAM kartu film yang sedang dibuka. Isi massal
   * memakai state yang sama untuk melaporkan alasan berhentinya, sehingga
   * kalimat sepenting "Jatah harian kunci Wyzie sudah habis…" disimpan dengan
   * benar lalu TIDAK PERNAH TERLIHAT — layar cuma menulis "1 gagal · selesai"
   * tanpa sebab. Satu state untuk dua tempat yang berbeda = pesan mendarat di
   * tempat yang salah, tanpa error apa pun.
   */
  const [pesanMassal, setPesanMassal] = useState<Pesan | null>(null);
  const [laporan, setLaporan] = useState<
    { judul: string; status: string; keterangan: string }[]
  >([]);
  /* Dibaca di dalam perulangan massal supaya tombol "Hentikan" berlaku
     SEKARANG, bukan setelah seluruh giliran selesai. State biasa tidak bisa:
     nilainya beku di dalam fungsi yang sedang berjalan. */
  const mintaBerhenti = useRef(false);
  /* null = belum diketahui (belum pernah menjalankan). Dipakai memberi tahu
     admin jalur mana yang aktif — tanpa itu kunci yang salah ketik terlihat
     sama persis dengan kunci yang benar, sampai kuotanya habis. */
  const [pakaiKunci, setPakaiKunci] = useState<boolean | null>(null);

  const daftar = useDaftarAdmin(videos, (v) => [v.title, v.id]);
  const sudahAda = Object.keys(indeks).length;

  /**
   * Pembagian film untuk bahasa yang SEDANG dipilih: mana yang siap diisi,
   * mana yang terhalang, mana yang sudah selesai.
   *
   * ⚠️ DIHITUNG DI SATU TEMPAT lalu dipakai tampilan DAN tombolnya. Kalau
   * dihitung dua kali, angka yang dibaca admin bisa menyimpang dari yang
   * benar-benar dikerjakan — dan penyimpangan seperti itu tidak memunculkan
   * error apa pun.
   *
   * Ikut berubah sendiri saat pekerjaan berjalan, karena `indeks` diperbarui
   * tiap giliran selesai.
   */
  const calon = useMemo(
    () =>
      saringCalonMassal(
        videos.map((v) => ({
          videoId: v.id,
          judul: v.title,
          imdbId: imdb[v.id]?.imdbId ?? "",
        })),
        // "Sudah punya" dinilai PER BAHASA: film yang sudah ada subtitle
        // Indonesianya tetap layak diisi Mandarin.
        (videoId) => Boolean(indeks[videoId]?.[langMassal]),
      ),
    [videos, imdb, indeks, langMassal],
  );

  /**
   * Film yang TIDAK BISA ikut karena belum punya nomor IMDb.
   *
   * KENAPA DITAMPILKAN TERUS (owner 2026-12-09): angka ini sebelumnya hanya
   * muncul kalau daftar layaknya KOSONG. Selama masih ada film yang bisa
   * dikerjakan, puluhan film yang terhalang tak pernah disebut sama sekali —
   * jadi owner menjalankan isi massal berulang kali dan tak pernah tahu
   * sebagian katalognya memang tidak ikut. Terukur hari itu: 89 film.
   */
  const tanpaImdb = calon.dilewati.filter((d) => d.alasan === "tanpa-imdb").length;
  const sudahBahasaIni = calon.dilewati.filter((d) => d.alasan === "sudah-ada").length;
  const labelBahasa = BAHASA.find((b) => b.kode === langMassal)?.label ?? langMassal;

  /** Bahasa yang sudah dimiliki satu film, urut abjad supaya daftarnya stabil. */
  function bahasaFilm(videoId: string): string[] {
    return Object.keys(indeks[videoId] ?? {}).sort();
  }

  /**
   * Jalankan isi otomatis untuk SELURUH film yang layak.
   *
   * Dikerjakan giliran demi giliran (UKURAN_BATCH film per permintaan), bukan
   * sekali kirim: satu permintaan HTTP untuk ratusan film pasti diputus hosting
   * di tengah jalan, dan tidak akan ada yang tahu sampai mana ia sempat
   * mengerjakan.
   */
  async function isiOtomatisSemua() {
    // Dari `calon` di atas — SATU hitungan untuk tampilan dan untuk pekerjaan,
    // supaya angka yang dilihat admin tidak pernah beda dari yang dikerjakan.
    const { layak, dilewati } = calon;

    mintaBerhenti.current = false;
    setPesanMassal(null);
    setLaporan([]);
    setJalan({
      lang: langMassal,
      total: layak.length,
      selesai: 0,
      terisi: 0,
      nihil: 0,
      gagal: 0,
      berhenti: false,
    });

    if (!layak.length) {
      setJalan(null);
      setPesanMassal({
        jenis: "gagal",
        teks:
          `Tidak ada film yang bisa diisi otomatis untuk bahasa itu. ` +
          `${dilewati.filter((d) => d.alasan === "sudah-ada").length} sudah terisi, ` +
          `${dilewati.filter((d) => d.alasan === "tanpa-imdb").length} belum punya nomor IMDb ` +
          `(cocokkan dulu di menu IMDb supaya bisa ikut).`,
      });
      return;
    }

    for (let i = 0; i < layak.length; i += UKURAN_BATCH) {
      if (mintaBerhenti.current) {
        setJalan((j) => (j ? { ...j, berhenti: true } : j));
        break;
      }

      const batch = ambilBatch(layak, i);
      try {
        const res = await fetch("/api/admin/playly/subtitle/massal", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ lang: langMassal, film: batch }),
        });
        const data = await res.json().catch(() => null);
        if (!res.ok) {
          setPesanMassal({
            jenis: "gagal",
            teks: data?.error ?? `Berhenti di tengah jalan (kode ${res.status}).`,
          });
          break;
        }

        if (data.indeks) setIndeks(data.indeks);
        if (typeof data.pakaiKunci === "boolean") setPakaiKunci(data.pakaiKunci);

        const baris = (data.hasil ?? []) as BarisHasilMassal[];

        // KUOTA PENYEDIA HABIS -> berhenti total, jangan menggilas sisa film
        // yang sudah pasti gagal. Hitungannya tetap diperbarui dulu supaya
        // angka "terisi" yang sudah dicapai tidak hilang dari layar.
        if (data.kuotaHabis) {
          setJalan((j) =>
            j
              ? {
                  ...j,
                  selesai: j.selesai + baris.length,
                  terisi: j.terisi + baris.filter((b) => b.status === "terisi").length,
                  nihil: j.nihil + baris.filter((b) => b.status === "nihil").length,
                  gagal: j.gagal + baris.filter((b) => b.status === "gagal").length,
                  berhenti: true,
                }
              : j,
          );
          // Baris giliran TERAKHIR tetap dicatat. Sebelumnya `break` di bawah
          // melompatinya, jadi film yang memicu berhentinya tidak pernah masuk
          // daftar "lihat daftarnya" — satu-satunya tempat yang memuat pesan
          // mentah penyedia berikut angka statusnya hilang bersamanya.
          setLaporan((lama) => [
            ...lama,
            ...baris
              .filter((b) => b.status !== "terisi")
              .map((b) => ({ judul: b.judul, status: b.status, keterangan: b.keterangan })),
          ]);
          setPesanMassal({
            jenis: "gagal",
            teks: data.pesanKuota ?? "Batas unduhan penyedia tercapai. Coba lagi besok.",
          });
          break;
        }
        setLaporan((lama) => [
          ...lama,
          ...baris
            // Yang berhasil tidak perlu dilaporkan satu per satu — angkanya
            // sudah ada di ringkasan. Yang butuh mata admin cuma yang TIDAK
            // terisi, dan menenggelamkannya di antara ratusan baris sukses
            // sama saja dengan menyembunyikannya.
            .filter((b) => b.status !== "terisi")
            .map((b) => ({ judul: b.judul, status: b.status, keterangan: b.keterangan })),
        ]);

        setJalan((j) =>
          j
            ? {
                ...j,
                selesai: j.selesai + baris.length,
                terisi: j.terisi + baris.filter((b) => b.status === "terisi").length,
                nihil: j.nihil + baris.filter((b) => b.status === "nihil").length,
                gagal: j.gagal + baris.filter((b) => b.status === "gagal").length,
              }
            : j,
        );
      } catch {
        setPesanMassal({ jenis: "gagal", teks: "Koneksi terputus. Yang sudah terisi tetap tersimpan." });
        break;
      }
    }

    setJalan((j) => (j ? { ...j, berhenti: true } : j));
  }

  function buka(v: PlaylyVideo) {
    setTerbuka(v.id);
    setPesan(null);
    setTeks("");
    setAlamat("");
    // SENGAJA tidak mewarisi bahasa yang sudah ada: tombol ini untuk MENAMBAH
    // bahasa, dan membuka dengan bahasa yang sudah terisi membuat simpanan
    // berikutnya menimpa yang itu tanpa admin bermaksud begitu.
    setLang("id");
    setGeser("0");
    setKandidat(null);
  }

  /** Buka kotak untuk MENGUBAH satu bahasa yang sudah ada. */
  function ubah(v: PlaylyVideo, kode: string) {
    const info = indeks[v.id]?.[kode];
    setTerbuka(v.id);
    setPesan(null);
    setTeks("");
    setAlamat(info?.alamat ?? "");
    setLang(kode);
    setGeser(String(info?.geserDetik ?? 0));
    setKandidat(null);
  }

  /** Judul yang dipakai mencari: judul IMDb lebih bersih daripada judul katalog. */
  function judulUntukCari(v: PlaylyVideo): string {
    const m = imdb[v.id];
    if (m?.title) return m.year ? `${m.title} ${m.year}` : m.title;
    return v.title;
  }

  /** `bahasa` boleh dipaksa — dipakai tombol "Cari English" saat Indonesia nihil. */
  async function cari(v: PlaylyVideo, bahasa = lang) {
    setMencari(true);
    setPesan(null);
    setKandidat(null);
    try {
      const q = new URLSearchParams({ judul: judulUntukCari(v), lang: bahasa });
      const imdbId = imdb[v.id]?.imdbId ?? "";
      if (imdbId) q.set("imdb", imdbId);
      const res = await fetch(`/api/admin/playly/subtitle/cari?${q.toString()}`);
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        setPesan({ jenis: "gagal", teks: data?.error ?? `Pencarian gagal (kode ${res.status}).` });
        return;
      }
      setKandidat(data.kandidat ?? []);
      setNihil({ bahasaLain: data.bahasaLain ?? [], pakaiImdb: Boolean(data.pakaiImdb) });
      // Bahasa yang DIPAKAI mencari harus jadi bahasa yang tersimpan nanti —
      // kalau tidak, subtitle Inggris akan disimpan berlabel "Indonesia" dan
      // penonton memilih Indonesia lalu mendapat teks Inggris.
      if (bahasa !== lang) setLang(bahasa);
    } catch {
      setPesan({ jenis: "gagal", teks: "Tidak bisa menghubungi server. Coba lagi." });
    } finally {
      setMencari(false);
    }
  }

  async function pakaiKandidat(k: KandidatSubtitle) {
    setSibuk(true);
    setPesan(null);
    try {
      const res = await fetch("/api/admin/playly/subtitle/cari", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: k.id }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        setPesan({ jenis: "gagal", teks: data?.error ?? `Gagal mengambil berkas (kode ${res.status}).` });
        return;
      }
      setTeks(data.teks ?? "");
      setAlamat("");
      setPesan({
        jenis: "ok",
        teks:
          `Berkas "${k.namaBerkas}" sudah dimasukkan ke kotak di bawah` +
          (data.iklanDibuang ? ` (${data.iklanDibuang} iklan dibuang)` : "") +
          ". Periksa sekilas, lalu tekan Simpan.",
      });
    } catch {
      setPesan({ jenis: "gagal", teks: "Tidak bisa menghubungi server. Coba lagi." });
    } finally {
      setSibuk(false);
    }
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

  /** Hapus SATU bahasa; bahasa lain milik film yang sama tidak tersentuh. */
  async function hapus(videoId: string, kode: string) {
    setSibuk(true);
    setPesan(null);
    try {
      const res = await fetch("/api/admin/playly/subtitle", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ videoId, lang: kode, hapus: true }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        setPesan({ jenis: "gagal", teks: data?.error ?? `Gagal menghapus (kode ${res.status}).` });
        return;
      }
      setIndeks(data.indeks ?? {});
      const label = BAHASA.find((b) => b.kode === kode)?.label ?? kode.toUpperCase();
      setPesan({ jenis: "ok", teks: `Subtitle ${label} dihapus.` });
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
            Buka film yang mau diisi, lalu tekan{" "}
            <strong className="text-zinc-200">Cari subtitle otomatis</strong>.
            Daftar berkas yang cocok akan muncul.
          </li>
          <li>
            <strong className="text-amber-300">Periksa judulnya dulu</strong>, baru
            tekan <strong className="text-zinc-200">Pakai ini</strong>. Pencarian
            bisa memulangkan film lain yang judulnya mirip — misalnya
            &quot;The Runner&quot; bisa membawa &quot;Maze Runner&quot;. Angka
            &quot;cocok %&quot; cuma perkiraan mesin, bukan jaminan. Film yang
            sudah dicocokkan ke <strong className="text-zinc-200">IMDb</strong>{" "}
            hasil pencariannya jauh lebih tepat.
          </li>
          <li>
            Isinya masuk ke kotak di bawah. Tekan{" "}
            <strong className="text-zinc-200">Simpan</strong>, buka filmnya, lalu
            pilih bahasanya di menu titik tiga pemutar.
          </li>
        </ol>
        <p className="max-w-2xl">
          Tidak ketemu lewat pencarian? Cari sendiri berkas{" "}
          <strong className="text-zinc-200">.srt</strong> atau{" "}
          <strong className="text-zinc-200">.vtt</strong>-nya, lalu salin isinya ke
          kotak <strong className="text-zinc-200">Tempel teks subtitle</strong> —
          atau tempel alamat berkasnya di kotak satunya.
        </p>
        <p className="max-w-2xl">
          Iklan yang biasa diselipkan penyedia subtitle (&quot;Watch Online Movies
          for FREE&quot; dan sejenisnya){" "}
          <strong className="text-zinc-200">dibuang otomatis</strong> saat disimpan,
          jadi tidak ikut tampil ke penonton.
        </p>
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

      {/* ISI OTOMATIS SEMUA — hanya lewat nomor IMDb; alasannya di
          lib/subtitle-massal.ts (pencarian judul bisa memasang film lain). */}
      <div className="rounded-xl border border-amber-500/30 bg-amber-500/5 p-4">
        <h3 className="text-sm font-semibold text-amber-200">Isi otomatis semua film</h3>
        <p className="mt-1 max-w-3xl text-xs text-zinc-400">
          Mencarikan dan memasang subtitle untuk{" "}
          <strong className="text-zinc-300">semua film sekaligus</strong>. Hanya film
          yang sudah dicocokkan ke <strong className="text-zinc-300">IMDb</strong> yang
          ikut — pencarian lewat nomor IMDb tidak pernah tertukar film, sedangkan
          pencarian lewat judul bisa memasang subtitle film lain tanpa ketahuan.
          Film yang bahasanya sudah terisi dilewati, jadi pekerjaan Anda tidak
          tertimpa.
        </p>

        {/* Pembagian film SEBELUM tombol ditekan. Tanpa baris ini, film yang
            terhalang (belum punya nomor IMDb) tak pernah disebut selama masih
            ada film lain yang bisa dikerjakan — admin menjalankan isi massal
            berulang kali tanpa pernah tahu sebagian katalognya tidak ikut. */}
        <p className="mt-2 text-xs text-zinc-400">
          Untuk bahasa <strong className="text-zinc-200">{labelBahasa}</strong>:{" "}
          <strong className="text-zinc-200">{calon.layak.length}</strong> film siap diisi
          {tanpaImdb > 0 && (
            <>
              {" · "}
              <strong className="text-amber-200">{tanpaImdb}</strong> tidak bisa ikut —
              belum punya nomor IMDb, cocokkan dulu di menu{" "}
              <strong className="text-zinc-300">IMDb</strong>
            </>
          )}
          {sudahBahasaIni > 0 && <> · {sudahBahasaIni} sudah terisi</>}.
        </p>

        <div className="mt-3 flex flex-wrap items-end gap-3">
          <label className="text-xs text-zinc-400">
            Bahasa
            <select
              value={langMassal}
              onChange={(e) => setLangMassal(e.target.value)}
              disabled={Boolean(jalan && !jalan.berhenti)}
              className="mt-1 block min-h-9 rounded-lg border border-zinc-700 bg-zinc-950 px-3 text-sm text-white"
            >
              {BAHASA.map((b) => (
                <option key={b.kode} value={b.kode}>
                  {b.label}
                </option>
              ))}
            </select>
          </label>

          {jalan && !jalan.berhenti ? (
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                mintaBerhenti.current = true;
              }}
              className="min-h-10 rounded-full px-5 text-sm text-rose-300"
            >
              Hentikan
            </Button>
          ) : (
            <Button
              type="button"
              disabled={sibuk || mencari}
              onClick={isiOtomatisSemua}
              className="min-h-10 rounded-full px-5 text-sm font-semibold"
            >
              <Sparkles className="size-4" aria-hidden="true" />
              Isi otomatis semua
            </Button>
          )}

          {jalan && (
            <p className="text-xs text-zinc-300">
              {/* BAHASANYA DISEBUT (bug 2026-12-09). Angka ini beku sejak
                  pekerjaan dimulai, sedangkan baris "siap diisi" di atas ikut
                  pilihan dropdown SEKARANG. Begitu admin mengganti dropdown
                  sesudah menjalankan, keduanya terbaca saling bertentangan
                  ("1 / 722 film" vs "48 siap diisi") padahal dua-duanya benar
                  — cuma untuk bahasa yang berbeda. */}
              {jalan.selesai} / {jalan.total} film{" "}
              <span className="text-zinc-400">
                ({BAHASA.find((b) => b.kode === jalan.lang)?.label ?? jalan.lang})
              </span>{" "}
              · <strong className="text-emerald-400">{jalan.terisi} terisi</strong> ·{" "}
              {jalan.nihil} tidak ada · {jalan.gagal} gagal
              {jalan.berhenti ? " · selesai" : " · sedang berjalan..."}
            </p>
          )}
        </div>

        {/* KESIMPULAN — digambar hanya SESUDAH pekerjaan berhenti.
            KENAPA ADA (owner 2026-12-14): baris angka di atas sudah benar, tapi
            owner membacanya sebagai "gagal terus" padahal tertulis 0 gagal.
            Yang menonjol adalah "0 terisi", dan nol yang berdiri sendiri selalu
            terbaca sebagai kegagalan. Deretan angka netral menyerahkan
            penafsiran ke pembacanya — dan pembaca yang sedang menunggu hasil
            akan memilih tafsiran paling buruk. Aturan "kapan ini kerusakan,
            kapan bukan" ada di lib/subtitle-massal.ts supaya bisa diuji. */}
        {jalan?.berhenti && (
          <KesimpulanIsiMassal
            hitungan={{
              terisi: jalan.terisi,
              nihil: jalan.nihil,
              gagal: jalan.gagal,
            }}
            tanpaImdb={tanpaImdb}
            labelBahasa={
              BAHASA.find((b) => b.kode === jalan.lang)?.label ?? jalan.lang
            }
          />
        )}

        {/* Jalur mana yang aktif. Tanpa ini, kunci yang salah ketik terlihat
            sama persis dengan kunci yang benar — sampai kuotanya habis. */}
        {pakaiKunci !== null && (
          <p className="mt-2 text-[11px]">
            {pakaiKunci ? (
              <span className="text-emerald-400">
                ✓ Kunci API terpasang — batas harian jauh lebih besar.
              </span>
            ) : (
              <span className="text-amber-300">
                ⚠ Belum ada kunci API. Jalur tanpa kunci berhenti di sekitar 30 film per
                hari karena penyedia menuntut verifikasi manusia.
              </span>
            )}
          </p>
        )}

        {/* ALASAN BERHENTI — digambar DI SINI, di kotak isi massal.
            Sebelum 2026-12-09 pesannya memakai state `pesan` yang hanya
            tergambar di dalam kartu film yang sedang dibuka, jadi kalimat
            sepenting "Jatah harian kunci Wyzie sudah habis…" tersimpan dengan
            benar lalu tak pernah terlihat — layar cuma menulis "1 gagal ·
            selesai" tanpa sebab, dan owner tak punya jalan untuk tahu apakah
            itu kerusakan atau hal biasa. */}
        {pesanMassal && (
          <p
            role="status"
            className={
              pesanMassal.jenis === "ok"
                ? "mt-2 text-xs text-emerald-400"
                : "mt-2 rounded-lg border border-amber-500/40 bg-amber-500/10 p-2 text-xs text-amber-200"
            }
          >
            {pesanMassal.teks}
          </p>
        )}

        {jalan && !jalan.berhenti && (
          <>
            <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-zinc-800">
              <div
                className="h-full bg-amber-400 transition-[width] duration-300"
                style={{
                  width: `${jalan.total ? Math.round((jalan.selesai / jalan.total) * 100) : 0}%`,
                }}
              />
            </div>
            <p className="mt-2 text-[11px] text-zinc-500">
              Biarkan halaman ini terbuka sampai selesai. Yang sudah terisi tetap
              tersimpan walau dihentikan di tengah.
            </p>
          </>
        )}

        {/* SEBAB yang dikelompokkan, di ATAS daftar panjang. Tanpa ini admin
            cuma melihat angka "396 gagal" dan harus membaca ratusan baris satu
            per satu untuk menebak apa yang sebenarnya terjadi. */}
        {laporan.length > 0 && (
          <div className="mt-3 rounded-lg bg-zinc-900/70 p-3">
            <p className="text-xs font-semibold text-zinc-300">Sebab paling sering:</p>
            <ul className="mt-1 space-y-0.5">
              {kelompokkanSebab(laporan).map((s) => (
                <li key={s.sebab} className="text-[11px] text-zinc-400">
                  <strong className="text-zinc-200">{s.jumlah}×</strong> {s.sebab}
                </li>
              ))}
            </ul>
          </div>
        )}

        {laporan.length > 0 && (
          <details className="mt-3">
            <summary className="cursor-pointer text-xs text-zinc-400">
              {laporan.length} film tidak terisi — lihat daftarnya
            </summary>
            <ul className="mt-2 max-h-56 space-y-1 overflow-y-auto pr-1">
              {laporan.map((b, i) => (
                <li key={`${b.judul}-${i}`} className="text-[11px] text-zinc-500">
                  <span className={b.status === "gagal" ? "text-rose-300" : "text-zinc-400"}>
                    {b.judul}
                  </span>{" "}
                  — {b.keterangan}
                </li>
              ))}
            </ul>
          </details>
        )}
      </div>

      <KotakCariDaftar
        nilai={daftar.ketikan}
        onNilai={daftar.setKetikan}
        jumlah={daftar.tersaring.length}
        total={videos.length}
        placeholder="Cari judul film..."
      />

      <ul className="space-y-2">
        {daftar.tampil.map((v) => {
          const punya = bahasaFilm(v.id);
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
                    {punya.length ? (
                      <span className="text-emerald-400">
                        {punya.length} bahasa terpasang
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
                  {dibuka ? "Tutup" : punya.length ? "Tambah bahasa" : "Isi subtitle"}
                </Button>
              </div>

              {/* Tiap bahasa jadi barisnya sendiri — bisa diubah & dihapus
                  terpisah. Sebelum 2026-12-08 satu film cuma bisa punya satu
                  bahasa, dan menambah yang kedua menimpa yang pertama. */}
              {punya.length > 0 && (
                <ul className="mt-2 flex flex-wrap gap-1.5">
                  {punya.map((kode) => {
                    const info = indeks[v.id]?.[kode];
                    return (
                      <li
                        key={kode}
                        className="flex items-center gap-1 rounded-full bg-zinc-800/80 py-1 pl-3 pr-1 text-[11px] text-zinc-200"
                      >
                        <span>
                          {BAHASA.find((b) => b.kode === kode)?.label ?? kode.toUpperCase()}
                          {info?.geserDetik ? ` · geser ${info.geserDetik}s` : ""}
                          {info ? ` · ${Math.round(info.bytes / 1024)} KB` : ""}
                        </span>
                        <button
                          type="button"
                          disabled={sibuk}
                          onClick={() => ubah(v, kode)}
                          className="rounded-full px-2 py-0.5 text-amber-300 transition hover:bg-white/10"
                        >
                          ubah
                        </button>
                        <button
                          type="button"
                          disabled={sibuk}
                          onClick={() => hapus(v.id, kode)}
                          aria-label={`Hapus subtitle ${kode}`}
                          className="rounded-full p-1 text-rose-300 transition hover:bg-white/10"
                        >
                          <Trash2 className="size-3.5" aria-hidden="true" />
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}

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

                  {/* CARI OTOMATIS. Hasilnya sengaja TIDAK langsung dipasang —
                      lihat alasan terukur di app/api/admin/playly/subtitle/cari:
                      pencarian judul bisa menaruh film lain di urutan atas. */}
                  <div className="rounded-lg border border-zinc-800 bg-zinc-950/60 p-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <Button
                        type="button"
                        variant="secondary"
                        disabled={mencari || sibuk}
                        onClick={() => cari(v)}
                        className="min-h-9 rounded-full px-4 text-xs font-semibold"
                      >
                        {mencari ? (
                          <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                        ) : (
                          <Search className="size-4" aria-hidden="true" />
                        )}
                        Cari subtitle otomatis
                      </Button>
                      <span className="text-[11px] text-zinc-500">
                        mencari: <strong className="text-zinc-400">{judulUntukCari(v)}</strong>
                        {imdb[v.id]?.imdbId ? " (pakai nomor IMDb)" : ""}
                      </span>
                    </div>

                    {kandidat !== null && kandidat.length === 0 && (
                      <div className="mt-3 space-y-2 text-xs text-zinc-400">
                        <p>
                          Belum ada subtitle{" "}
                          <strong className="text-zinc-300">
                            {BAHASA.find((b) => b.kode === lang)?.label ?? lang}
                          </strong>{" "}
                          untuk film ini — bukan berarti pencariannya gagal.
                        </p>

                        {/* Jalan yang TERBUKA, bukan sekadar kabar buntu. */}
                        {nihil.bahasaLain.length > 0 && (
                          <div className="flex flex-wrap items-center gap-2">
                            <span>Tapi ada bahasa lain:</span>
                            {nihil.bahasaLain.map((b) => (
                              <Button
                                key={b.kode}
                                type="button"
                                variant="outline"
                                disabled={mencari || sibuk}
                                onClick={() => cari(v, b.kode)}
                                className="min-h-7 rounded-full px-3 text-[11px]"
                              >
                                Cari {b.label} ({b.jumlah})
                              </Button>
                            ))}
                          </div>
                        )}

                        <p>
                          {nihil.pakaiImdb
                            ? // Film ini SUDAH dicocokkan ke IMDb, jadi menyarankannya lagi
                              // cuma saran kosong yang membuat admin mengira masih ada
                              // yang bisa diperbaiki.
                              "Pencarian sudah memakai nomor IMDb film ini, jadi hasilnya memang sudah seakurat mungkin. Sisanya: tunggu ada yang membuatnya, atau tempel sendiri di kotak bawah."
                            : "Film ini belum dicocokkan ke IMDb — mencocokkannya di menu IMDb biasanya membuat hasil pencarian jauh lebih tepat. Atau tempel sendiri di kotak bawah."}
                        </p>
                      </div>
                    )}

                    {kandidat !== null && kandidat.length > 0 && (
                      <div className="mt-3 space-y-2">
                        <p className="text-[11px] text-amber-300/90">
                          ⚠️ Periksa judulnya dulu. Pencarian bisa memulangkan film
                          lain yang judulnya mirip — yang memilih tetap Anda.
                        </p>
                        <ul className="space-y-1.5">
                          {kandidat.map((k) => (
                            <li
                              key={k.id}
                              className="flex flex-wrap items-center justify-between gap-2 rounded-md bg-zinc-900/70 px-2.5 py-2"
                            >
                              <div className="min-w-0 flex-1">
                                <p className="truncate font-mono text-[11px] text-zinc-200">
                                  {k.namaBerkas}
                                </p>
                                <p className="text-[11px] text-zinc-500">
                                  {k.judulFilm || "(judul tidak disebut)"}
                                  {k.tahun ? ` · ${k.tahun}` : ""}
                                  {" · "}
                                  {Math.round(k.bytes / 1024)} KB
                                  {" · "}
                                  <span
                                    className={
                                      k.skor >= 80
                                        ? "text-emerald-400"
                                        : k.skor >= 50
                                          ? "text-amber-400"
                                          : "text-zinc-500"
                                    }
                                  >
                                    cocok {k.skor}%
                                  </span>
                                  {k.episode ? (
                                    <span className="text-amber-400"> · episode serial</span>
                                  ) : null}
                                </p>
                              </div>
                              <Button
                                type="button"
                                variant="outline"
                                disabled={sibuk}
                                onClick={() => pakaiKandidat(k)}
                                className="min-h-8 shrink-0 rounded-full px-3 text-[11px]"
                              >
                                Pakai ini
                              </Button>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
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
                    {/* Tombol Hapus TIDAK di sini: penghapusan kini per-bahasa,
                        dan tempatnya di daftar bahasa di atas. Satu tombol
                        "Hapus" di kotak ini akan ambigu — bahasa yang mana? */}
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

/**
 * Kotak kesimpulan sesudah isi massal berhenti.
 *
 * Tiga nada, dan hanya SATU yang menuntut tindakan teknis:
 *   perhatian (merah)  — ada yang benar-benar gagal
 *   nihil (biru)       — penyedia tidak punya subtitlenya; BUKAN kerusakan
 *   berhasil (hijau)   — ada yang terisi
 *
 * Warna "nihil" sengaja BIRU, bukan kuning/merah: kuning menandakan ada yang
 * perlu dibereskan, dan di sini justru tidak ada. Memberi warna peringatan
 * pada keadaan yang sehat adalah cara paling cepat membuat orang berhenti
 * mempercayai warna di panel ini.
 */
function KesimpulanIsiMassal({
  hitungan,
  tanpaImdb,
  labelBahasa,
}: {
  hitungan: HitunganMassal;
  tanpaImdb: number;
  labelBahasa: string;
}) {
  const k = simpulkanIsiMassal(hitungan, { tanpaImdb, labelBahasa });
  const nada = {
    berhasil: {
      kotak: "border-emerald-500/40 bg-emerald-500/10",
      judul: "text-emerald-200",
      ikon: "✅",
    },
    nihil: {
      kotak: "border-sky-500/40 bg-sky-500/10",
      judul: "text-sky-200",
      ikon: "ℹ️",
    },
    perhatian: {
      kotak: "border-rose-500/40 bg-rose-500/10",
      judul: "text-rose-200",
      ikon: "⚠️",
    },
  }[k.nada];

  return (
    <div className={cn("mt-3 rounded-lg border p-3", nada.kotak)}>
      <p className={cn("text-xs font-semibold", nada.judul)}>
        {nada.ikon} {k.judul}
      </p>
      <p className="mt-1 text-[11px] leading-relaxed text-zinc-300">
        {k.penjelasan}
      </p>
      {k.langkah ? (
        <p className="mt-1.5 text-[11px] leading-relaxed text-zinc-400">
          {k.langkah}
        </p>
      ) : null}
    </div>
  );
}
