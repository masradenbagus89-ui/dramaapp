"use client";

// Menu titik tiga di pemutar video: popup gelap di kanan bawah.
//
// KENAPA ADA: video Playly dulu diputar <iframe> milik mereka, jadi tombol
// titik tiga yang dilihat penonton adalah menu bawaan Chrome dan isinya cuma
// "Playback speed" + "Picture in picture". Menu di dalam iframe beda domain
// tidak bisa kita ubah, jadi satu-satunya jalan adalah memutar sendiri lalu
// menyediakan menu sendiri -- berkas ini bagian "menu sendiri"-nya.
//
// Berkas ini MURNI TAMPILAN: ia tidak menyentuh elemen <video> sama sekali.
// Semua nilai + aksi disuplai pemutar lewat prop (pola yang sama dipakai
// PlayerControls). Alasannya supaya menu ini bisa dipakai ulang pemutar lain
// tanpa menyeret ikut cara satu pemutar mengelola videonya.
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import {
  Captions,
  Check,
  ChevronLeft,
  ChevronRight,
  EllipsisVertical,
  Gauge,
  MonitorPlay,
  Sun,
  Timer,
  Type,
  Volume2,
} from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * Satu pilihan di dalam submenu (Subtitle / Kecepatan / Kualitas).
 *
 * `lencana` = teks kecil di kanan label, mis. "HD" pada 1080p/720p. Opsional
 * karena hanya daftar kualitas yang memakainya; submenu lain tidak berubah.
 */
export type OpsiMenu = { nilai: string; label: string; lencana?: string | null };

/**
 * Sakelar hidup-mati. `alasanMati` yang terisi berarti fitur ini TIDAK bisa
 * dipakai untuk video yang sedang diputar — barisnya tetap tampil supaya
 * penonton tahu fiturnya ada, tapi tidak bisa dinyalakan dan alasannya ditulis
 * apa adanya. Menyembunyikannya justru membingungkan: penonton yang pernah
 * melihatnya di video lain akan mengira menunya rusak.
 */
export type SakelarMenu = {
  aktif: boolean;
  onUbah: (aktif: boolean) => void;
  alasanMati?: string;
};

/**
 * Submenu berisi daftar pilihan. `catatan` dipakai saat pilihannya tinggal satu
 * (mis. sumber video tidak menyediakan varian resolusi) — supaya submenu yang
 * isinya cuma "Auto" tidak terbaca seperti fitur yang gagal dimuat.
 */
export type PilihanMenu = {
  nilai: string;
  opsi: OpsiMenu[];
  onPilih: (nilai: string) => void;
  catatan?: string;
};

/**
 * Subtitle + gayanya. `alasanMati` terisi = video ini tidak punya berkas
 * subtitle: halamannya tetap bisa dibuka supaya penonton membaca alasannya,
 * tapi "Gaya subtitle" dikunci — mengatur gaya teks yang tidak pernah tampil
 * sama saja tombol yang diklik lalu tidak terjadi apa-apa.
 */
export type SubtitleMenu = {
  bahasa: PilihanMenu;
  ukuran: PilihanMenu;
  latar: PilihanMenu;
  /**
   * Geser waktu subtitle (owner 2026-12-27). Ikut dikunci oleh `alasanMati`
   * dengan alasan yang sama seperti gaya: menggeser teks yang tidak pernah
   * tampil hanya menghasilkan tombol yang diklik lalu tidak terjadi apa-apa.
   */
  geser: PilihanMenu;
  alasanMati?: string;
};

// Susunan menu (permintaan 2026-11-06): Subtitle & Kecepatan KEMBALI masuk menu dan
// tombol langsungnya di baris kontrol dihapus — tetap satu jalan ke tiap
// pengaturan. Volume Stabil dikeluarkan dari menu (permintaan 2026-11-07);
// mesinnya di useOlahSuara tetap ada karena dipakai Penguat suara. PiP tetap
// tombol langsung, bukan di sini.
export type PlayerMenuProps = {
  subtitle: SubtitleMenu;
  kecepatan: PilihanMenu;
  penguatSuara: SakelarMenu;
  sinematik: SakelarMenu;
  kualitas: PilihanMenu;
  /**
   * Dipanggil tiap menu dibuka/ditutup. Pemutar memakainya untuk menahan baris
   * kontrol supaya tidak ikut menghilang otomatis sementara menu terbuka.
   */
  onTerbukaChange?: (terbuka: boolean) => void;
};

/** Halaman yang sedang ditampilkan di dalam popup. */
type Laman =
  | "utama"
  | "subtitle"
  | "gayaSubtitle"
  | "geserSubtitle"
  | "kecepatan"
  | "kualitas";

export default function PlayerMenu({
  subtitle,
  kecepatan,
  penguatSuara,
  sinematik,
  kualitas,
  onTerbukaChange,
}: PlayerMenuProps) {
  const [terbuka, setTerbuka] = useState(false);
  const [laman, setLaman] = useState<Laman>("utama");
  const wadahRef = useRef<HTMLDivElement | null>(null);

  const ubahTerbuka = (nilai: boolean) => {
    setTerbuka(nilai);
    if (!nilai) setLaman("utama"); // buka lagi selalu mulai dari halaman utama
    onTerbukaChange?.(nilai);
  };

  // Tutup saat menekan Escape atau menyentuh di luar popup. Tanpa ini menu
  // menempel di layar dan menutupi video — di HP tidak ada tombol "keluar".
  useEffect(() => {
    if (!terbuka) return;

    const padaTekan = (e: KeyboardEvent) => {
      if (e.key === "Escape") ubahTerbuka(false);
    };
    const padaSentuhLuar = (e: PointerEvent) => {
      if (!wadahRef.current?.contains(e.target as Node)) ubahTerbuka(false);
    };

    document.addEventListener("keydown", padaTekan);
    document.addEventListener("pointerdown", padaSentuhLuar);
    return () => {
      document.removeEventListener("keydown", padaTekan);
      document.removeEventListener("pointerdown", padaSentuhLuar);
    };
    // ubahTerbuka sengaja tidak jadi dependensi: isinya hanya setState +
    // callback prop, dan memasukkannya membuat listener dipasang ulang tiap
    // render tanpa manfaat.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [terbuka]);

  // Tinggi maksimum popup = ruang dari tombol ke tepi atas pemutar. Pemutar
  // memakai overflow-hidden, jadi popup yang lebih tinggi dari video (kasus di
  // HP: video ~200px) terpotong bagian atasnya. Diukur sekali saat dibuka —
  // berpindah layar penuh sambil menu terbuka tidak diukur ulang, tapi menu
  // tertutup sendiri begitu layar disentuh di luar popup.
  const [tinggiMaks, setTinggiMaks] = useState<number>();
  useLayoutEffect(() => {
    if (!terbuka) return;
    const wadah = wadahRef.current;
    const pemutar = wadah?.closest("[data-pemutar]");
    if (!wadah || !pemutar) return;
    const ruang = wadah.getBoundingClientRect().top - pemutar.getBoundingClientRect().top;
    setTinggiMaks(Math.max(ruang - JARAK_POPUP_PX, TINGGI_MIN_POPUP_PX));
  }, [terbuka]);

  const kembaliUtama = () => setLaman("utama");

  // Isi popup per halaman. Gaya subtitle kembali ke halaman Subtitle (asalnya),
  // bukan ke utama, supaya penonton tidak kehilangan jejak.
  const isiLaman: Record<Laman, React.ReactNode> = {
    utama: (
      <>
        <BarisSubmenu
          ikon={<Captions className="size-4" />}
          label="Subtitle"
          nilai={labelNilai(subtitle.bahasa)}
          onBuka={() => setLaman("subtitle")}
        />
        <BarisSubmenu
          ikon={<Gauge className="size-4" />}
          label="Kecepatan pemutar"
          nilai={labelNilai(kecepatan)}
          onBuka={() => setLaman("kecepatan")}
        />

        <div className="my-1 h-px bg-white/10" />

        <BarisSakelar
          ikon={<Volume2 className="size-4" />}
          label="Penguat suara"
          sakelar={penguatSuara}
        />
        <BarisSakelar
          ikon={<Sun className="size-4" />}
          label="Pencahayaan sinematik"
          sakelar={sinematik}
        />

        <div className="my-1 h-px bg-white/10" />

        <BarisSubmenu
          ikon={<MonitorPlay className="size-4" />}
          label="Kualitas video"
          nilai={labelNilai(kualitas)}
          onBuka={() => setLaman("kualitas")}
        />
      </>
    ),
    subtitle: (
      <>
        <KepalaLaman judul="Subtitle" onKembali={kembaliUtama} />
        <DaftarOpsi pilihan={subtitle.bahasa} />
        <Catatan teks={subtitle.alasanMati ?? subtitle.bahasa.catatan} />
        <div className="my-1 h-px bg-white/10" />
        <BarisSubmenu
          ikon={<Type className="size-4" />}
          label="Gaya subtitle"
          nilai={`${labelNilai(subtitle.ukuran)} · ${labelNilai(subtitle.latar)}`}
          onBuka={() => setLaman("gayaSubtitle")}
          alasanMati={subtitle.alasanMati && "terkunci — video ini tidak punya subtitle"}
        />
        {/* Label diganti dari "Geser waktu" atas permintaan owner 2026-12-27:
            "sinkronkan subtitle" lebih langsung menyebut masalah yang dicari
            penonton (teks tidak pas dengan suara) daripada menyebut caranya. */}
        <BarisSubmenu
          ikon={<Timer className="size-4" />}
          label="Sinkronkan subtitle"
          nilai={labelNilai(subtitle.geser)}
          onBuka={() => setLaman("geserSubtitle")}
          alasanMati={subtitle.alasanMati && "terkunci — video ini tidak punya subtitle"}
        />
      </>
    ),
    gayaSubtitle: (
      <>
        <KepalaLaman judul="Gaya subtitle" onKembali={() => setLaman("subtitle")} />
        <SubJudul teks="Ukuran teks" />
        <DaftarOpsi pilihan={subtitle.ukuran} />
        <SubJudul teks="Latar teks" />
        <DaftarOpsi pilihan={subtitle.latar} />
      </>
    ),
    geserSubtitle: (
      <>
        <KepalaLaman judul="Sinkronkan subtitle" onKembali={() => setLaman("subtitle")} />
        <DaftarOpsi pilihan={subtitle.geser} />
        <Catatan teks={subtitle.geser.catatan} />
      </>
    ),
    kecepatan: (
      <>
        <KepalaLaman judul="Kecepatan pemutar" onKembali={kembaliUtama} />
        <DaftarOpsi pilihan={kecepatan} />
      </>
    ),
    kualitas: (
      <>
        <KepalaLaman judul="Kualitas video" onKembali={kembaliUtama} />
        <DaftarOpsi pilihan={kualitas} />
        <Catatan teks={kualitas.catatan} />
      </>
    ),
  };

  return (
    <div ref={wadahRef} className="relative">
      <button
        type="button"
        onClick={() => ubahTerbuka(!terbuka)}
        aria-label="Menu pemutar"
        aria-haspopup="menu"
        aria-expanded={terbuka}
        className={cn(
          "flex size-9 items-center justify-center rounded-full transition-colors",
          terbuka ? "bg-white/25 text-white" : "text-white/90 hover:bg-white/15 hover:text-white",
        )}
      >
        <EllipsisVertical className="size-5" />
      </button>

      {terbuka && (
        <div
          role="menu"
          aria-label="Pengaturan pemutar"
          style={{ maxHeight: tinggiMaks }}
          // HP (< sm): popup lebih sempit & baris lebih rapat supaya tidak
          // menutupi video; sisa yang masih tak muat bisa digulir.
          className="absolute bottom-full right-0 z-40 mb-2 w-56 max-w-[calc(100vw-2rem)] origin-bottom-right overflow-y-auto overscroll-contain rounded-xl border border-white/10 bg-black/80 py-0.5 shadow-2xl ring-1 ring-black/40 backdrop-blur-md duration-150 animate-in fade-in-0 zoom-in-95 slide-in-from-bottom-2 sm:w-72 sm:rounded-2xl sm:py-1"
        >
          {isiLaman[laman]}
        </div>
      )}
    </div>
  );
}

/** Label yang ditampilkan di kanan baris submenu, mis. "Normal" / "Auto". */
function labelNilai(pilihan: PilihanMenu): string {
  return pilihan.opsi.find((o) => o.nilai === pilihan.nilai)?.label ?? "-";
}

/** Jarak popup ke tombol (mb-2) + ke tepi atas pemutar, dalam px. */
const JARAK_POPUP_PX = 16;
/** Batas bawah tinggi popup: tetap bisa digulir walau ruangnya sempit sekali. */
const TINGGI_MIN_POPUP_PX = 96;

// Ikon dikirim dengan size-4; di HP diperkecil lewat selektor anak supaya
// pemanggil tidak perlu tahu ukuran layar.
const KELAS_BARIS =
  "flex w-full items-center gap-2 px-2.5 py-1.5 text-left text-xs text-white/90 transition-colors [&_svg]:size-3.5 sm:gap-3 sm:px-3 sm:py-2.5 sm:text-[13px] sm:[&_svg]:size-4";

/** Teks kecil di bawah label yang menjelaskan kenapa sebuah baris dikunci. */
function Alasan({ teks }: { teks?: string }) {
  if (!teks) return null;
  return (
    <span className="mt-0.5 block whitespace-normal text-[10px] leading-tight text-white/40 sm:text-[11px]">
      {teks}
    </span>
  );
}

function BarisSakelar({
  ikon,
  label,
  sakelar,
}: {
  ikon: React.ReactNode;
  label: string;
  sakelar: SakelarMenu;
}) {
  const nonaktif = Boolean(sakelar.alasanMati);

  return (
    <button
      type="button"
      role="menuitemcheckbox"
      aria-checked={sakelar.aktif}
      disabled={nonaktif}
      onClick={() => sakelar.onUbah(!sakelar.aktif)}
      className={cn(KELAS_BARIS, nonaktif ? "opacity-40" : "hover:bg-white/10")}
    >
      <span className="shrink-0 text-white/70">{ikon}</span>
      <span className="flex-1 truncate">
        {label}
        <Alasan teks={sakelar.alasanMati} />
      </span>
      <Sakelar aktif={sakelar.aktif && !nonaktif} />
    </button>
  );
}

function BarisSubmenu({
  ikon,
  label,
  nilai,
  onBuka,
  alasanMati,
}: {
  ikon: React.ReactNode;
  label: string;
  nilai: string;
  onBuka: () => void;
  alasanMati?: string;
}) {
  const nonaktif = Boolean(alasanMati);

  return (
    <button
      type="button"
      role="menuitem"
      disabled={nonaktif}
      onClick={onBuka}
      className={cn(KELAS_BARIS, nonaktif ? "opacity-40" : "hover:bg-white/10")}
    >
      <span className="shrink-0 text-white/70">{ikon}</span>
      <span className="min-w-0 flex-1 truncate">
        {label}
        <Alasan teks={alasanMati} />
      </span>
      {/* Baris terkunci tidak menampilkan nilai: nilai yang tak bisa diubah
          cuma memakan tempat yang dibutuhkan teks alasannya.

          🪤 NILAI YANG MENGALAH, BUKAN LABEL (owner 2026-12-27: *"kotak merah
          kamu kecilkan agar tulisan gaya subtitle dan sinkronkan subtitle bisa
          muat"*). Dulu nilainya `shrink-0` — ia tak pernah mau mengecil,
          sehingga LABEL yang selalu dipotong: "Gaya subtitle" tampil sebagai
          "Gaya sub…". Itu prioritas terbalik; nama menu adalah satu-satunya
          petunjuk ke mana baris ini membawa penonton, sedangkan nilainya cuma
          ringkasan yang tetap terbaca lengkap di dalam.

          Terukur: lebar menu 288px dikurangi padding+ikon+panah+jarak menyisakan
          ±196px. "Sinkronkan subtitle" (13px) ±124px + "PAS (BAWAAN)" (11px,
          tracking lebar) ±84px = 208px — lewat 12px, jadi pasti terpotong.
          Batas 38% + huruf 10px menekan nilai ke ±74px sehingga label dapat
          ±122px dan muat utuh. */}
      {!nonaktif && (
        <span className="min-w-0 max-w-[38%] shrink truncate text-[10px] font-medium uppercase tracking-normal text-white/50">
          {nilai}
        </span>
      )}
      <ChevronRight className="size-4 shrink-0 text-white/40" />
    </button>
  );
}

function KepalaLaman({ judul, onKembali }: { judul: string; onKembali: () => void }) {
  return (
    <>
      <button
        type="button"
        onClick={onKembali}
        className={cn(KELAS_BARIS, "font-medium hover:bg-white/10")}
      >
        <ChevronLeft className="size-4 shrink-0 text-white/60" />
        <span className="flex-1">{judul}</span>
      </button>
      <div className="my-1 h-px bg-white/10" />
    </>
  );
}

function SubJudul({ teks }: { teks: string }) {
  return (
    <p className="px-3 pb-1 pt-2 text-[11px] font-medium uppercase tracking-wide text-white/40">
      {teks}
    </p>
  );
}

/** Daftar pilihan berbentuk radio; centang kuning = pilihan yang berlaku. */
function DaftarOpsi({ pilihan }: { pilihan: PilihanMenu }) {
  return (
    <>
      {pilihan.opsi.map((o) => (
        <button
          key={o.nilai}
          type="button"
          role="menuitemradio"
          aria-checked={o.nilai === pilihan.nilai}
          onClick={() => pilihan.onPilih(o.nilai)}
          className={cn(KELAS_BARIS, "hover:bg-white/10")}
        >
          <span className="size-4 shrink-0">
            {o.nilai === pilihan.nilai && <Check className="size-4 text-amber-400" />}
          </span>
          <span className="flex-1 truncate">{o.label}</span>
          {/* Lencana "HD" — penanda sekilas tanpa menambah baris, sama seperti
              pemutar video pada umumnya. `aria-hidden` karena pembaca layar
              sudah mengucapkan labelnya ("1080p"); mengeja "HD" sesudahnya
              hanya menambah bunyi tanpa menambah arti. */}
          {o.lencana && (
            <span
              aria-hidden="true"
              className="ml-1 shrink-0 rounded bg-amber-400/90 px-1 text-[9px] font-bold leading-4 text-black"
            >
              {o.lencana}
            </span>
          )}
        </button>
      ))}
    </>
  );
}

function Catatan({ teks }: { teks?: string }) {
  if (!teks) return null;
  return <p className="px-3 pb-2 pt-1 text-[11px] leading-snug text-white/40">{teks}</p>;
}

/** Sakelar kecil ala iOS. Sengaja bukan Radix Switch: di dalam popup pemutar
 *  yang dibutuhkan cuma penanda hidup/mati, bukan kontrol form. */
function Sakelar({ aktif }: { aktif: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "relative h-4 w-7 shrink-0 rounded-full transition-colors",
        aktif ? "bg-amber-400" : "bg-white/25",
      )}
    >
      <span
        className={cn(
          "absolute top-0.5 size-3 rounded-full bg-white transition-all",
          aktif ? "left-3.5" : "left-0.5",
        )}
      />
    </span>
  );
}
