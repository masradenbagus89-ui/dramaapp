"use client";

// Pemutar DramaKu untuk video Playly.
//
// KENAPA ADA (2026-09-09): halaman /playly dulu memakai <iframe> milik Playly
// (EmbedPlayer). Akibatnya tombol-tombol yang dilihat penonton adalah milik
// pemutar mereka, dan menu titik tiga yang muncul cuma menu bawaan Chrome
// berisi "Playback speed" + "Picture in picture". Isi iframe beda domain, jadi
// menu itu MUSTAHIL diganti dari luar (same-origin policy). Owner memutuskan
// video Playly diputar pemutar sendiri supaya menunya bisa kita isi.
//
// KONSEKUENSI yang disetujui owner: video tidak lagi lewat pemutar resmi
// Playly, jadi hitungan tayang di dashboard mereka bisa berhenti bertambah.
//
// Berbeda dari FeedPlayer (pemutar episode drama: episode, koin, komentar,
// paywall), berkas ini sengaja hanya mengurus SATU video utuh tanpa episode.
// FeedPlayer tidak dipakai ulang di sini karena hampir seluruh isinya tidak
// berlaku untuk video Playly, dan menyeretnya masuk justru menambah jalan yang
// tak pernah dilewati.
import { useCallback, useEffect, useRef, useState } from "react";
import {
  AlertTriangle,
  LoaderCircle,
  Maximize2,
  Minimize2,
  PictureInPicture2,
  Pause,
  Play,
  RotateCcw,
  RotateCw,
  ShieldAlert,
  Volume2,
  VolumeX,
} from "lucide-react";
import { fmtTime } from "@/lib/format";
import { cn } from "@/lib/utils";
import { useOlahSuara } from "./useOlahSuara";
import {
  alasanMatiUntuk,
  seOrigin,
  type IzinSuara,
} from "@/lib/olah-suara";
import {
  KUNCI_KONFIRMASI_USIA,
  bacaUsiaDinyatakan,
  teksGerbang,
} from "@/lib/gerbang-usia";
import PlayerMenu, { type OpsiMenu } from "./PlayerMenu";
import TandaAirLayarindo from "./TandaAirLayarindo";
import {
  hitungOffsetTandaAir,
  JARAK_TEPI_LOGO_PX,
  RASIO_KOTAK_FILM,
} from "@/lib/tanda-air";
import { daftarKualitas } from "@/lib/kualitas-pemutar";
import { initialSubtitle, OFF, writeSubtitlePref } from "@/lib/subtitles";
import {
  bacaGeserSubtitle,
  labelGeser,
  PILIHAN_GESER_DETIK,
  tulisGeserSubtitle,
  waktuCueTergeser,
} from "@/lib/subtitle-geser";
import {
  bacaLatarSubtitle,
  bacaUkuranSubtitle,
  kelasLatarSubtitle,
  kelasUkuranSubtitle,
  LATAR_BAWAAN,
  OPSI_LATAR,
  OPSI_UKURAN,
  tulisLatarSubtitle,
  tulisUkuranSubtitle,
  UKURAN_BAWAAN,
  type LatarSubtitle,
  type UkuranSubtitle,
} from "@/lib/subtitle-gaya";
import { subtitleLabel } from "@/lib/types";
import { isiPenuhLayak, orientasiKunci } from "@/lib/layar-penuh-pemutar";

const KECEPATAN: OpsiMenu[] = [
  { nilai: "0.5", label: "0,5×" },
  { nilai: "1", label: "Normal" },
  { nilai: "1.25", label: "1,25×" },
  { nilai: "1.5", label: "1,5×" },
  { nilai: "2", label: "2×" },
];

// Subtitle (DIUBAH 2026-12-07, permintaan owner "hidupkan subtitle sendiri
// supaya tidak bergantung mitra Playly").
//
// Sebelumnya menu ini dipatok "Mati" untuk SEMUA film, karena saat diperiksa
// 2026-09-09 Playly memang tak pernah mengirim berkas subtitle (kosong di 9
// dari 9 video). Dua hal berubah:
//   - situs kini menyimpan subtitlenya SENDIRI (lib/playly-subtitle.ts), jadi
//     film yang sudah diisi admin tidak lagi menunggu siapa pun;
//   - diperiksa ulang 2026-12-07, balasan Playly SEKARANG punya tempat subtitle
//     (`subtitleVtt`, `subtitles`, `terimaKirimanSubtitle`) — masih kosong di
//     video yang bisa dicek, tapi dipakai sebagai cadangan kalau suatu saat
//     mereka mengisinya.
//
// Daftar di bawah tinggal dipakai untuk film yang BELUM punya subtitle sama
// sekali: satu pilihan "Mati" + alasannya, persis seperti dulu.
const SUBTITLE_MATI: OpsiMenu[] = [{ nilai: "mati", label: "Mati" }];
/* Daftar opsi gaya datang dari lib/subtitle-gaya.ts — satu sumber bersama kelas
   CSS-nya dan penyimpanannya, jadi label di menu mustahil menyimpang dari apa
   yang benar-benar diterapkan ke layar. */
const UKURAN_SUBTITLE: OpsiMenu[] = OPSI_UKURAN.map((o) => ({ nilai: o.nilai, label: o.label }));
const LATAR_SUBTITLE: OpsiMenu[] = OPSI_LATAR.map((o) => ({ nilai: o.nilai, label: o.label }));
/* Pilihan geser waktu subtitle. Dirakit sekali di luar komponen: isinya tetap,
   jadi tak ada gunanya dibangun ulang tiap render. */
const GESER_SUBTITLE: OpsiMenu[] = PILIHAN_GESER_DETIK.map((detik) => ({
  nilai: String(detik),
  label: labelGeser(detik),
}));
const CATATAN_GESER =
  "Pakai ini kalau teksnya muncul lebih dulu atau terlambat dari suaranya. Pilihanmu diingat untuk film ini.";
const ALASAN_SUBTITLE_MATI =
  "Sumber video ini tidak menyertakan berkas subtitle, jadi belum ada yang bisa ditampilkan.";

// Pencahayaan sinematik = penyetelan tampilan (kontras/warna) seperti mode
// bioskop di TV. Dikerjakan filter CSS, jadi tidak menyentuh isi videonya dan
// tidak menambah data yang diunduh. Angkanya sengaja cukup kuat supaya bedanya
// TERLIHAT saat disalakan — efek yang terlalu halus akan dikira tidak jalan.
const FILTER_SINEMATIK = "contrast(1.18) saturate(1.35) brightness(1.06)";

// TypeScript 5.9 sudah membuang `lock()` dari tipe bawaan ScreenOrientation
// (belum didukung semua browser), padahal Chrome Android masih menjalankannya.
// Tipe sempit ini cukup untuk satu pemakaian di bawah, tanpa `any`.
type OrientasiBisaDikunci = ScreenOrientation & {
  lock?: (arah: "landscape" | "portrait") => Promise<void>;
};

/** Kunci arah layar; browser yang tak mendukung (iPhone, desktop) melempar/abaikan. */
async function kunciLayar(arah: "landscape" | "portrait") {
  const o = screen.orientation as OrientasiBisaDikunci | undefined;
  await o?.lock?.(arah);
}

function bukaKunciLayar() {
  try {
    screen.orientation?.unlock();
  } catch {
    // Tidak pernah dikunci / tak didukung — tidak ada yang perlu dilepas.
  }
}

/** Detik kontrol tetap terlihat setelah penonton berhenti menggerakkan kursor. */
const KONTROL_HILANG_MS = 3000;

/** Detik yang dilompati tombol maju/mundur. 10 detik = pola yang sudah dikenali penonton. */
const LONCAT_DETIK = 10;

/**
 * Posisi video sesudah tombol loncat ditekan, dijaga tetap di dalam durasi.
 *
 * Dipisah dari komponen supaya bisa diuji tanpa merakit pemutar. Yang mudah
 * salah di sini bukan menggambar tombolnya, melainkan penjagaan tepinya:
 * mundur saat baru berjalan 3 detik tidak boleh menghasilkan angka negatif,
 * dan maju di ujung video tidak boleh melewati durasi — browser menganggap
 * posisi melewati durasi sebagai "selesai" lalu memicu 'ended'.
 *
 * Durasi 0/NaN terjadi sebelum metadata video terbaca; di situ tepi atas
 * belum diketahui, jadi cukup dijaga agar tidak negatif.
 */
export function posisiSesudahLoncat(
  sekarang: number,
  delta: number,
  durasi: number,
): number {
  const maju = sekarang + delta;
  if (!Number.isFinite(durasi) || durasi <= 0) return Math.max(0, maju);
  return Math.min(Math.max(maju, 0), durasi);
}

/**
 * Mode Nonton Bareng (app/watch-room). Tanpa prop ini pemutar berperilaku
 * PERSIS seperti di /tonton & /film — kedua halaman itu tidak mengirimnya.
 */
export type ModeNobar = {
  /** true = penonton: putar/jeda/geser dikunci, video mengikuti Host. */
  terkunci: boolean;
  /** Elemen <video> diserahkan ke pengendali sinkron; null saat dilepas. Wajib stabil (mis. setter useState). */
  onVideo: (el: HTMLVideoElement | null) => void;
};

/** Di Room, kecepatan dikunci Normal: rumus sinkron menganggap video berjalan 1 detik per detik. */
const KECEPATAN_NOBAR: OpsiMenu[] = [{ nilai: "1", label: "Normal" }];

export default function PlaylyPlayer({
  videoId,
  title,
  poster,
  nobar,
}: {
  videoId: string;
  title: string;
  poster?: string | null;
  nobar?: ModeNobar;
}) {
  const terkunci = nobar?.terkunci ?? false;
  const onVideoNobar = nobar?.onVideo;
  const wadahRef = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const seekRef = useRef<HTMLDivElement | null>(null);

  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [gagal, setGagal] = useState<string | null>(null);
  const [percobaan, setPercobaan] = useState(0);

  /* GERBANG USIA (2026-12-01). Angka = usia yang disyaratkan film ini (18/21)
     dan layar gerbang sedang tampil; null = tidak ada gerbang. */
  const [gerbangUsia, setGerbangUsia] = useState<number | null>(null);
  /* Usia yang sudah dinyatakan penonton, berlaku sepanjang sesi browser —
     supaya tidak ditanya ulang di tiap film dewasa. */
  const [usiaDisetujui, setUsiaDisetujui] = useState<number | null>(null);
  /* sessionStorage TIDAK boleh dibaca saat render: hasilnya beda antara server
     dan browser, dan React membuang seluruh isi pemutar (hydration mismatch).
     Penanda ini menahan permintaan pertama sampai pembacaannya selesai. */
  const [usiaSiap, setUsiaSiap] = useState(false);

  const [paused, setPaused] = useState(true);
  const [curTime, setCurTime] = useState(0);
  const [dur, setDur] = useState(0);
  const [volume, setVolume] = useState(1);
  const [muted, setMuted] = useState(false);
  const [speed, setSpeed] = useState("1");
  const [sinematik, setSinematik] = useState(false);
  /* SUBTITLE (owner 2026-12-07). `subTersedia` = kode bahasa yang benar-benar
     punya isi untuk film ini (dari balasan /api/playly/video); daftar kosong =
     menu tetap "Mati" + alasannya, persis perilaku sebelum fitur ini ada.
     `cueTeks` = kalimat yang sedang tampil, digambar elemen kita sendiri. */
  const [subTersedia, setSubTersedia] = useState<string[]>([]);
  const [subLang, setSubLang] = useState<string>(OFF);
  const [cueTeks, setCueTeks] = useState("");
  /* GESER WAKTU SUBTITLE (owner 2026-12-27). Angka detik; + = subtitle tampil
     lebih cepat. Aturannya di lib/subtitle-geser.ts. */
  const [geserSub, setGeserSub] = useState(0);
  /* Waktu ASLI tiap kalimat, dipakai sebagai titik hitung yang tidak pernah
     bergerak. Tanpa ini, menggeser dua kali akan menumpuk kesalahannya karena
     geseran kedua dihitung dari waktu yang SUDAH tergeser. WeakMap: begitu
     cue-nya dibuang browser (ganti film/bahasa), catatannya ikut hilang
     sendiri — tak ada yang perlu dibersihkan manual. */
  const waktuAsliCue = useRef(
    new WeakMap<TextTrackCue, { mulai: number; selesai: number }>(),
  );
  /* GAYA SUBTITLE (owner 2026-12-27) — ukuran teks & latarnya. Dimulai dari
     nilai BAWAAN, bukan langsung dari penyimpanan: server tidak punya
     localStorage, jadi membacanya saat render pertama membuat HTML server dan
     browser berbeda (hydration mismatch) dan React membuang seluruh isi
     pemutar. Nilai tersimpan dipasang sesudah render pertama, sama seperti
     pola yang sudah dipakai bahasa subtitle di bawah. */
  const [ukuranSub, setUkuranSub] = useState<UkuranSubtitle>(UKURAN_BAWAAN);
  const [latarSub, setLatarSub] = useState<LatarSubtitle>(LATAR_BAWAAN);
  const [penguatSuara, setPenguatSuara] = useState(false);
  const [izinSuara, setIzinSuara] = useState<IzinSuara>("memeriksa");
  const [pipDidukung, setPipDidukung] = useState(false);
  const [pipAktif, setPipAktif] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);
  const [kontrolTampil, setKontrolTampil] = useState(true);
  const [menuTerbuka, setMenuTerbuka] = useState(false);
  /* Ukuran gambar video yang SEBENARNYA, dibaca dari metadata berkasnya.
     Satu-satunya sumber jujur soal resolusi: balasan Playly tidak menyebutnya
     sama sekali (diperiksa 2026-11-13, 10 dari 10 film). 0×0 = belum dimuat. */
  const [ukuranAsli, setUkuranAsli] = useState({ lebar: 0, tinggi: 0 });
  // Ukuran layar saat layar penuh — berubah tiap HP diputar.
  const [ukuranLayar, setUkuranLayar] = useState({ lebar: 0, tinggi: 0 });
  const [kualitas, setKualitas] = useState<string | null>(null);

  // Alamat berkas diambil SAAT DIPUTAR, bukan saat halaman dirender: alamatnya
  // bertanda tangan dan hanya berlaku ~6 jam, sedangkan halaman /playly
  // disimpan 300 detik. Kalau ikut dibakar ke halaman, suatu saat penonton
  // menerima alamat yang sudah kedaluwarsa.
  useEffect(() => {
    // Ditahan sampai konfirmasi usia yang tersimpan sempat dibaca. Tanpa
    // penahan ini permintaan pertama selalu berangkat tanpa pernyataan usia,
    // dan penonton yang SUDAH menyetujui tetap dikedipi layar gerbang.
    if (!usiaSiap) return;

    let dibatalkan = false;
    setVideoUrl(null);
    setGagal(null);
    setGerbangUsia(null);
    setSubTersedia([]);
    setIzinSuara("memeriksa");

    (async () => {
      let res: Response;
      try {
        const bagianUsia = usiaDisetujui ? `&usia=${usiaDisetujui}` : "";
        res = await fetch(
          `/api/playly/video?id=${encodeURIComponent(videoId)}${bagianUsia}`,
        );
      } catch {
        // HANYA DI SINI koneksi penonton benar-benar tersangka: fetch melempar
        // ketika permintaannya tak pernah sampai. Dulu seluruh blok ini satu
        // try/catch, sehingga server yang MENJAWAB tapi badannya bukan JSON
        // ikut dituduh "cek koneksi" — persis yang dialami film 18+:
        // Cloudflare mengganti badan 5xx jadi teks polos `error code: 502`,
        // `res.json()` melempar, dan penonton disuruh memeriksa koneksinya
        // yang sebenarnya sehat.
        if (!dibatalkan) setGagal("Gagal menghubungi server. Cek koneksi lalu coba lagi.");
        return;
      }

      // `catch(() => null)` disengaja: badan yang bukan JSON BUKAN alasan
      // menyembunyikan status aslinya — statusnya justru yang masih berguna.
      const data = await res.json().catch(() => null);
      if (dibatalkan) return;

      // Film bertanda dewasa: Playly menahan alamat berkasnya sampai usia
      // dinyatakan, dan route kita meneruskan syarat itu lewat `perluUsia`.
      if (res.status === 403 && typeof data?.perluUsia === "number" && data.perluUsia > 0) {
        setGerbangUsia(data.perluUsia);
        return;
      }

      if (!res.ok || !data?.videoUrl) {
        setGagal(data?.error ?? pesanDariStatus(res.status));
        return;
      }

      const url = data.videoUrl as string;

      // GERBANG OLAH-SUARA, diperiksa SEBELUM video dirender.
        //
      // Kenapa sebelum, bukan sesudah: `crossOrigin` harus sudah menempel
      // saat berkas mulai dimuat. Memasangnya belakangan memaksa video
      // dimuat ULANG di tengah tontonan, dan memasangnya "untuk berjaga-jaga"
      // justru membuat video GAGAL TOTAL saat sumbernya tidak mengizinkan.
      //
      // Kenapa diuji dari BROWSER, bukan dari server kita: inilah satu-satunya
      // tempat yang jawabannya benar — izin CORS dinilai per-origin peminta,
      // dan server kita bukan penonton. Sekalian menghindari server kita
      // menembak alamat dari pihak luar (SSRF).
      //
      // Biayanya 1 byte (`Range: bytes=0-0`), bukan seluruh berkas.
      // Tidak dibungkus try: periksaIzinSuara menangani galatnya sendiri dan
      // selalu memulangkan jawaban (gagal = "tidak").
      setIzinSuara(await periksaIzinSuara(url));
      if (dibatalkan) return;
      // Bahasa subtitle ikut di balasan yang SAMA (app/api/playly/video),
      // jadi menu bisa menyala tanpa satu pun perjalanan jaringan tambahan.
      setSubTersedia(
        Array.isArray(data.subtitleBahasa)
          ? (data.subtitleBahasa as unknown[]).filter(
              (x): x is string => typeof x === "string",
            )
          : [],
      );
      setVideoUrl(url);
    })();

    return () => {
      dibatalkan = true;
    };
  }, [videoId, percobaan, usiaSiap, usiaDisetujui]);

  // Konfirmasi usia yang tersimpan dibaca SEKALI di browser, lalu permintaan
  // alamat video dibuka. Urutannya penting — lihat komentar `usiaSiap`.
  useEffect(() => {
    setUsiaDisetujui(bacaKonfirmasiUsia());
    setUsiaSiap(true);
  }, []);

  const setujuiUsia = useCallback(() => {
    if (!gerbangUsia) return;
    simpanKonfirmasiUsia(gerbangUsia);
    setUsiaDisetujui(gerbangUsia);
    // Dinaikkan juga, bukan cuma mengandalkan berubahnya `usiaDisetujui`:
    // kalau nilainya kebetulan SAMA dengan yang sudah tersimpan, React tidak
    // menganggapnya perubahan dan permintaan tak pernah diulang — tombolnya
    // jadi tombol yang tidak melakukan apa-apa.
    setPercobaan((n) => n + 1);
  }, [gerbangUsia]);

  // document/window HANYA disentuh sesudah komponen tampil di browser. Dibaca
  // saat render, hasilnya akan beda antara server dan browser dan React
  // membuang seluruh isi pemutar (hydration mismatch).
  useEffect(() => {
    setPipDidukung(typeof document !== "undefined" && document.pictureInPictureEnabled);
  }, []);

  useEffect(() => {
    const padaUbah = () => {
      const aktif = Boolean(document.fullscreenElement);
      setFullscreen(aktif);
      // Keluar lewat tombol Kembali HP juga harus melepas kunci arah layar,
      // kalau tidak halaman biasa ikut terkunci miring.
      if (!aktif) bukaKunciLayar();
    };
    document.addEventListener("fullscreenchange", padaUbah);
    return () => document.removeEventListener("fullscreenchange", padaUbah);
  }, []);

  // Ukuran layar hanya dibutuhkan saat layar penuh (memilih utuh vs memenuhi).
  useEffect(() => {
    if (!fullscreen) return;
    const ukur = () =>
      setUkuranLayar({ lebar: window.innerWidth, tinggi: window.innerHeight });
    ukur();
    window.addEventListener("resize", ukur);
    return () => window.removeEventListener("resize", ukur);
  }, [fullscreen]);

  // Masuk/keluar PiP dipantau lewat addEventListener, BUKAN prop onEnter...
  // di JSX: React tidak mengenali kedua event itu sebagai prop (ditolak
  // typecheck). Perlu dipantau karena penonton bisa menutup jendela PiP lewat
  // tombol milik browser, dan label menu harus ikut berubah.
  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    const masuk = () => setPipAktif(true);
    const keluar = () => setPipAktif(false);
    v.addEventListener("enterpictureinpicture", masuk);
    v.addEventListener("leavepictureinpicture", keluar);
    return () => {
      v.removeEventListener("enterpictureinpicture", masuk);
      v.removeEventListener("leavepictureinpicture", keluar);
    };
  }, [videoUrl]);

  // Kontrol menghilang sendiri saat video berjalan supaya tidak menutupi
  // gambar. Ditahan selama menu terbuka — menu yang lenyap saat sedang dibaca
  // membuat penonton mengira menunya rusak.
  useEffect(() => {
    if (paused || menuTerbuka || !kontrolTampil) return;
    const t = setTimeout(() => setKontrolTampil(false), KONTROL_HILANG_MS);
    return () => clearTimeout(t);
  }, [paused, menuTerbuka, kontrolTampil]);

  const bangunkanKontrol = useCallback(() => setKontrolTampil(true), []);
  const kontrolTerlihat = kontrolTampil || paused || menuTerbuka;

  // Serahkan elemen video ke pengendali Nonton Bareng tiap kali elemennya
  // lahir ulang (alamat berganti / "Coba lagi"), dan tarik kembali saat lepas.
  useEffect(() => {
    if (!onVideoNobar) return;
    onVideoNobar(videoRef.current);
    return () => onVideoNobar(null);
  }, [videoUrl, onVideoNobar]);

  const togglePlay = useCallback(() => {
    const v = videoRef.current;
    if (!v || terkunci) return;
    if (v.paused) void v.play().catch(() => undefined);
    else v.pause();
  }, [terkunci]);

  // Sentuhan jari saat kontrol tersembunyi = "tampilkan kontrol", BUKAN jeda
  // (permintaan owner 2026-11-28, pola pemutar video di HP pada umumnya).
  // Dicatat saat pointerdown karena pointermove sesudahnya sudah memunculkan
  // kontrol duluan — kalau dibaca saat click, kontrol selalu tampak terlihat.
  const sentuhMembangunkan = useRef(false);
  const padaTekanVideo = (e: React.PointerEvent<HTMLVideoElement>) => {
    sentuhMembangunkan.current = e.pointerType === "touch" && !kontrolTerlihat;
  };
  const padaKlikVideo = () => {
    if (sentuhMembangunkan.current) {
      sentuhMembangunkan.current = false;
      setKontrolTampil(true);
      return;
    }
    togglePlay();
  };

  const togglePip = useCallback(async () => {
    const v = videoRef.current;
    if (!v) return;
    try {
      if (document.pictureInPictureElement) await document.exitPictureInPicture();
      else await v.requestPictureInPicture();
    } catch {
      // Browser boleh menolak (mis. video belum siap). Bukan alasan merusak
      // pemutar — cukup tidak terjadi apa-apa.
    }
  }, []);

  const toggleFullscreen = useCallback(async () => {
    const wadah = wadahRef.current;
    if (!wadah) return;
    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
        return;
      }
      await wadah.requestFullscreen();
      // Putar layar mengikuti bentuk video: film lebar langsung miring tanpa
      // menunggu penonton memutar HP (dan tetap jalan walau rotasi otomatis
      // HP dimatikan). Hanya sah SESUDAH masuk layar penuh.
      const arah = orientasiKunci(ukuranAsli);
      if (arah) await kunciLayar(arah);
    } catch {
      // Sebagian browser HP menolak layar penuh pada elemen non-video, dan
      // iPhone/desktop menolak kunci arah layar — gambar tetap tampil utuh.
    }
  }, [ukuranAsli]);

  const loncat = (delta: number) => {
    const v = videoRef.current;
    if (!v || terkunci) return;
    const baru = posisiSesudahLoncat(v.currentTime, delta, v.duration);
    v.currentTime = baru;
    setCurTime(baru);
  };

  const geserKe = (e: React.PointerEvent<HTMLDivElement>) => {
    const bar = seekRef.current;
    const v = videoRef.current;
    if (!bar || !v || !dur || terkunci) return;
    const kotak = bar.getBoundingClientRect();
    const rasio = Math.min(Math.max((e.clientX - kotak.left) / kotak.width, 0), 1);
    v.currentTime = rasio * dur;
    setCurTime(v.currentTime);
  };

  const ubahSpeed = (nilai: string) => {
    setSpeed(nilai);
    if (videoRef.current) videoRef.current.playbackRate = Number(nilai);
  };

  const ubahVolume = (nilai: number) => {
    setVolume(nilai);
    setMuted(nilai === 0);
    const v = videoRef.current;
    if (v) {
      v.volume = nilai;
      v.muted = nilai === 0;
    }
  };

  const toggleMute = () => {
    const v = videoRef.current;
    if (!v) return;
    const baru = !muted;
    v.muted = baru;
    setMuted(baru);
  };

  const olahSuaraBisa = izinSuara === "boleh";
  const alasanSuaraMati = alasanMatiUntuk(izinSuara);

  // Rantai Web Audio-nya sendiri ada di useOlahSuara. Hook itu TIDAK pernah
  /* Bahasa subtitle awal: hormati pilihan terakhir penonton kalau film ini
     punya bahasa itu, kalau tidak ambil yang tersedia. Dijalankan SESUDAH
     mount (bukan saat render) karena nilainya dibaca dari localStorage —
     membacanya saat render membuat hasil server & browser berbeda, dan React
     membuang seluruh isi pemutar (hydration mismatch). */
  useEffect(() => {
    setSubLang(subTersedia.length ? initialSubtitle(subTersedia) : OFF);
  }, [subTersedia]);

  /* Subtitle DIGAMBAR SENDIRI, bukan oleh browser: track disetel "hidden"
     (teksnya tidak digambar, tapi cue tetap berjalan) lalu kalimat yang sedang
     aktif ditampilkan elemen kita. Alasannya sama dengan pemutar drama
     (FeedPlayer.tsx:362-364): subtitle bawaan browser diletakkan di dasar
     video, tepat di belakang baris kontrol & tombol — saling menimpa begitu
     kontrol muncul. */
  useEffect(() => {
    const v = videoRef.current;
    setCueTeks("");
    if (!v) return;

    let aktif: TextTrack | null = null;
    for (const t of Array.from(v.textTracks)) {
      if (subLang !== OFF && t.language === subLang) {
        t.mode = "hidden";
        aktif = t;
      } else {
        t.mode = "disabled";
      }
    }
    if (!aktif) return;

    const padaCue = () => {
      const cues = aktif?.activeCues;
      setCueTeks(
        cues && cues.length
          ? Array.from(cues)
              .map((c) => (c as VTTCue).text ?? "")
              .join("\n")
              // Tag gaya VTT (<i>, <c.warna>) dibuang: teksnya ditampilkan
              // sebagai TEKS BIASA oleh React, jadi tag yang tertinggal akan
              // terbaca penonton apa adanya, bukan jadi miring.
              .replace(/<[^>]+>/g, "")
          : "",
      );
    };
    aktif.addEventListener("cuechange", padaCue);
    padaCue();
    return () => aktif?.removeEventListener("cuechange", padaCue);
  }, [subLang, videoUrl]);

  /**
   * Terapkan geseran ke SEMUA kalimat di track yang terbaca.
   *
   * Selalu dihitung dari waktu ASLI (lihat `waktuAsliCue`), jadi menggeser
   * berkali-kali tidak pernah menumpuk. Dipanggil dari dua tempat karena ada
   * dua jalur yang sama-sama bisa terjadi lebih dulu: penonton mengubah
   * setelannya, ATAU berkas subtitlenya baru selesai diunduh.
   */
  const terapkanGeser = useCallback((detik: number) => {
    const v = videoRef.current;
    if (!v) return;
    for (const t of Array.from(v.textTracks)) {
      // `cues` null selama track masih "disabled" atau berkasnya belum terbaca
      // — bukan error, cuma belum waktunya.
      const cues = t.cues;
      if (!cues) continue;
      for (const c of Array.from(cues)) {
        let asli = waktuAsliCue.current.get(c);
        if (!asli) {
          asli = { mulai: c.startTime, selesai: c.endTime };
          waktuAsliCue.current.set(c, asli);
        }
        c.startTime = waktuCueTergeser(asli.mulai, detik);
        c.endTime = waktuCueTergeser(asli.selesai, detik);
      }
    }
  }, []);

  /* Film berganti -> pakai geseran yang tersimpan untuk film ITU (owner memilih
     "diingat per film"). Film lain tidak boleh ikut tergeser. */
  useEffect(() => {
    setGeserSub(bacaGeserSubtitle(videoId));
  }, [videoId]);

  /* Setelan berubah / bahasa berganti / video berganti -> pasang ulang. */
  useEffect(() => {
    terapkanGeser(geserSub);
  }, [geserSub, subLang, videoUrl, terapkanGeser]);

  const pilihGeser = useCallback(
    (nilai: string) => {
      const detik = Number(nilai);
      setGeserSub(detik);
      tulisGeserSubtitle(videoId, detik);
    },
    [videoId],
  );

  /* Gaya tersimpan dipasang SESUDAH render pertama — alasannya di deklarasi
     state di atas. Tanpa dependency: ini preferensi penonton yang berlaku untuk
     SEMUA film, jadi tidak perlu dibaca ulang tiap ganti film. */
  useEffect(() => {
    setUkuranSub(bacaUkuranSubtitle());
    setLatarSub(bacaLatarSubtitle());
  }, []);

  const pilihUkuranSub = useCallback((nilai: string) => {
    const n = nilai as UkuranSubtitle;
    setUkuranSub(n);
    tulisUkuranSubtitle(n);
  }, []);

  const pilihLatarSub = useCallback((nilai: string) => {
    const n = nilai as LatarSubtitle;
    setLatarSub(n);
    tulisLatarSubtitle(n);
  }, []);

  /** Film ini punya subtitle yang bisa ditampilkan? Penentu seluruh menu Subtitle. */
  const adaSubtitle = subTersedia.length > 0;

  /** Isi submenu Subtitle: "Mati" selalu paling atas, lalu tiap bahasa yang ada. */
  const opsiSubtitle: OpsiMenu[] = [
    { nilai: OFF, label: "Mati" },
    ...subTersedia.map((kode) => ({ nilai: kode, label: subtitleLabel(kode) })),
  ];

  const pilihSubtitle = useCallback((kode: string) => {
    setSubLang(kode);
    // Diingat lintas film & lintas kunjungan: penonton yang sudah memilih
    // Indonesia tidak perlu memilih ulang tiap membuka film baru.
    writeSubtitlePref(kode);
  }, []);

  // menebak gerbangnya — `bisa` diputuskan di sini.
  //
  // volumeStabil dipaku `false`: barisnya dikeluarkan dari menu (permintaan
  // 2026-11-07). Mesinnya di useOlahSuara SENGAJA dibiarkan — Penguat suara
  // memakai rantai yang sama, dan memunculkan Volume Stabil lagi cukup dengan
  // mengembalikan state + baris menunya.
  useOlahSuara(videoRef, {
    bisa: olahSuaraBisa,
    volumeStabil: false,
    penguatSuara,
  });

  // Gerbang usia ikut mematikan spinner: tanpa itu lingkaran berputar terus di
  // belakang layar gerbang, dan penonton membaca "sedang memuat" padahal yang
  // ditunggu justru keputusannya sendiri.
  const sedangMemuat = !videoUrl && !gagal && !gerbangUsia;

  /* Daftar kualitas lahir dari ukuran berkasnya, bukan dari daftar tetap:
     film 720p tidak boleh menawarkan 1080p. Aturannya fungsi murni supaya
     bisa diuji tanpa browser (lib/kualitas-pemutar.ts). */
  const opsiKualitas = daftarKualitas(ukuranAsli.lebar, ukuranAsli.tinggi);

  return (
    <div
      ref={wadahRef}
      // Penanda batas pemutar: PlayerMenu mengukur ruang di atas tombolnya
      // sampai tepi ini supaya popup tidak terpotong overflow-hidden.
      data-pemutar
      onPointerMove={bangunkanKontrol}
      // Khusus mouse: di HP pointerleave ikut terpicu tiap jari diangkat, dan
      // itu langsung menyembunyikan kontrol yang baru dimunculkan sentuhan.
      onPointerLeave={(e) =>
        e.pointerType === "mouse" && !paused && !menuTerbuka && setKontrolTampil(false)
      }
      className={cn(
        "relative w-full overflow-hidden bg-black",
        // Saat layar penuh wadah mengikuti ukuran layar (diatur browser);
        // sudut membulat di situ hanya menyisakan celah hitam di pojok.
        fullscreen ? "h-full" : "aspect-video rounded-xl",
      )}
    >
      {sedangMemuat && (
        <div className="absolute inset-0 z-10 flex items-center justify-center bg-zinc-900">
          <LoaderCircle className="size-8 animate-spin text-amber-400" />
          <span className="sr-only">Memuat video…</span>
        </div>
      )}

      {/* GERBANG USIA — tampil menutupi pemutar sampai penonton menyatakan
          usianya. Ditaruh di z-30, di atas layar gagal, supaya tak pernah ada
          dua lapis pesan sekaligus. */}
      {gerbangUsia !== null && (
        <div
          data-gerbang-usia={gerbangUsia}
          className="absolute inset-0 z-30 flex flex-col items-center justify-center gap-3 bg-zinc-900 px-6 text-center"
        >
          <ShieldAlert className="size-8 text-amber-300" aria-hidden="true" />
          <p className="text-base font-semibold text-zinc-100">
            {teksGerbang(gerbangUsia).judul}
          </p>
          <p className="max-w-md text-sm text-zinc-300">{teksGerbang(gerbangUsia).isi}</p>
          <button
            type="button"
            onClick={setujuiUsia}
            className="rounded-full bg-rose-600 px-5 py-2 text-sm font-semibold text-white transition hover:bg-rose-500"
          >
            {teksGerbang(gerbangUsia).tombol}
          </button>
        </div>
      )}

      {gagal && (
        <div className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-3 bg-zinc-900 px-6 text-center">
          <AlertTriangle className="size-8 text-rose-300" aria-hidden="true" />
          <p className="text-sm text-rose-200">{gagal}</p>
          <button
            type="button"
            onClick={() => setPercobaan((n) => n + 1)}
            className="flex items-center gap-2 rounded-full border border-zinc-600 px-4 py-2 text-sm font-semibold text-zinc-100 transition hover:border-zinc-400"
          >
            <RotateCcw className="size-4" />
            Coba lagi
          </button>
        </div>
      )}

      {videoUrl && (
        <video
          ref={videoRef}
          key={videoUrl}
          src={videoUrl}
          /* Dipasang HANYA saat sumbernya sudah terbukti mengizinkan
             (periksaIzinSuara di bawah) — itu syarat Web Audio boleh menyentuh
             suaranya. Memasangnya pada sumber yang TIDAK mengizinkan membuat
             video gagal dimuat sama sekali, jadi nilainya tidak pernah ditebak.
             Tidak dipasang untuk sumber se-origin: di sana izin tak diperlukan,
             dan atribut ini justru menambah syarat yang tak perlu. */
          crossOrigin={
            olahSuaraBisa && !seOrigin(videoUrl, window.location.href)
              ? "anonymous"
              : undefined
          }
          poster={poster ?? undefined}
          title={title}
          /* Di Room yang memutuskan kapan mulai adalah pengendali sinkron,
             bukan atribut ini — kalau tidak, penonton mulai sendiri dari 0. */
          autoPlay={!nobar}
          playsInline
          // controls bawaan SENGAJA dimatikan: justru dari situ menu titik tiga
          // Chrome ("Playback speed" + "Picture in picture") muncul, dan itu
          // yang digantikan menu kita di kanan bawah.
          controls={false}
          preload="metadata"
          className={cn(
            "absolute inset-0 h-full w-full bg-black transition-[filter] duration-300",
            // Memenuhi layar hanya saat layar penuh & potongan tepinya kecil
            // (lib/layar-penuh-pemutar.ts); selain itu gambar utuh.
            fullscreen && isiPenuhLayak(ukuranAsli, ukuranLayar)
              ? "object-cover"
              : "object-contain",
          )}
          style={{ filter: sinematik ? FILTER_SINEMATIK : undefined }}
          onPointerDown={padaTekanVideo}
          onClick={padaKlikVideo}
          onPlay={() => setPaused(false)}
          onPause={() => setPaused(true)}
          onTimeUpdate={(e) => setCurTime(e.currentTarget.currentTime)}
          onDurationChange={(e) => setDur(e.currentTarget.duration || 0)}
          /* Resolusi berkas baru diketahui SESUDAH metadata dimuat — sebelum
             itu videoWidth/videoHeight keduanya 0. Daftar kualitas di menu
             menunggu angka ini, bukan menebaknya. */
          onLoadedMetadata={(e) =>
            setUkuranAsli({
              lebar: e.currentTarget.videoWidth,
              tinggi: e.currentTarget.videoHeight,
            })
          }
          onVolumeChange={(e) => {
            setVolume(e.currentTarget.volume);
            setMuted(e.currentTarget.muted);
          }}
          onError={() =>
            setGagal(
              "Video gagal diputar. Alamatnya mungkin sudah kedaluwarsa — coba lagi.",
            )
          }
        >
          {/* Subtitle disalurkan lewat alamat KITA (/api/playly/subtitle), bukan
              alamat aslinya: <track> tunduk aturan CORS, jadi berkas dari domain
              lain ditolak browser tanpa pesan apa pun di layar. Karena
              se-origin, <video> juga tidak perlu `crossOrigin` — atribut itu
              punya syarat sendiri dan bisa membuat VIDEONYA gagal dimuat. */}
          {subTersedia.map((kode) => (
            <track
              key={kode}
              kind="subtitles"
              srcLang={kode}
              label={subtitleLabel(kode)}
              src={`/api/playly/subtitle?id=${encodeURIComponent(videoId)}&lang=${encodeURIComponent(kode)}`}
              /* Kalimatnya baru ADA sesudah berkas ini selesai diunduh. Tanpa
                 pemasangan ulang di sini, geseran yang tersimpan tidak berlaku
                 pada film yang subtitlenya telat terbaca — penonton membuka
                 film yang sudah pernah disetel, lalu mengira setelannya hilang. */
              onLoad={() => terapkanGeser(geserSub)}
            />
          ))}
        </video>
      )}

      {/* Kalimat subtitle, digambar sendiri supaya posisinya naik saat kontrol
          muncul — subtitle bawaan browser duduk di dasar video dan tertimpa
          baris kontrol. `pointer-events-none` supaya klik tetap tembus ke video
          (klik di gambar = putar/jeda). */}
      {cueTeks && (
        <div
          className={cn(
            "pointer-events-none absolute inset-x-0 z-10 flex justify-center px-4 transition-[bottom] duration-200",
            kontrolTampil ? "bottom-24 sm:bottom-28" : "bottom-10 sm:bottom-12",
          )}
        >
          {/* Ukuran & latar datang dari pilihan penonton (lib/subtitle-gaya.ts).
              Nilai bawaannya "sedang" + "tipis" = PERSIS tampilan sebelum
              submenu ini dihidupkan, jadi penonton yang tak pernah menyetel
              apa pun tidak melihat perubahan. */}
          <p
            className={cn(
              "max-w-[92%] whitespace-pre-line rounded-md px-3 py-1.5 text-center font-medium leading-snug text-white",
              kelasUkuranSubtitle(ukuranSub),
              kelasLatarSubtitle(latarSub),
            )}
          >
            {cueTeks}
          </p>
        </div>
      )}

      {videoUrl && paused && !terkunci && (
        <button
          type="button"
          onClick={togglePlay}
          aria-label="Putar"
          className="absolute inset-0 z-10 flex items-center justify-center"
        >
          <span className="flex size-16 items-center justify-center rounded-full bg-black/55 backdrop-blur-sm transition hover:bg-black/70">
            <Play className="ml-1 size-7 fill-white text-white" strokeWidth={0} />
          </span>
        </button>
      )}

      {/* Tanda air Layarindo — sudut kiri atas (permintaan owner 2026-12-03).
          `left-4 top-4` = 16px dari kiri & atas, tepat di tengah rentang 15-20px
          yang diminta. Sudut ini memang kosong di pemutar film, jadi tak ada
          tombol yang perlu digeser.
          z-10 DIPILIH, bukan kebetulan: cukup untuk berada di atas video dan di
          atas lapisan tombol putar yang transparan, tapi tetap DI BAWAH panel
          "Coba lagi" (z-20) dan gerbang usia (z-30) — kalau lebih tinggi, logo
          akan melayang di atas pesan error, seolah video masih berjalan.
          Ikut dirender saat video sedang dijeda: watermark yang hilang waktu
          jeda tak lagi menjadi cap kepemilikan (permintaan owner poin 5). */}
      {videoUrl && (
        <TandaAirLayarindo
          className="z-10"
          /* Posisi dihitung dari lebar PITA HITAM, bukan dipatok ke tepi kotak.
             Kotak pemutar ini 16:9 sementara videonya object-contain, jadi film
             yang lebih lebar (2:1, 2.39:1) menyisakan pita di atas & bawah —
             dan logo yang dipasang 16px dari tepi KOTAK mendarat di pita itu.
             Owner melaporkannya lewat tangkapan layar 2026-12-07 sesudah rilis
             3dd2cf3. Itu bukan sekadar kurang rapi: tanda air di pita hitam
             ikut terbuang begitu perekam memotong pitanya, jadi rekamannya
             bersih tanpa penanda. Rumus + alasan lengkap di lib/tanda-air.ts. */
          gaya={(() => {
            const offset = hitungOffsetTandaAir(
              ukuranAsli,
              fullscreen
                ? ukuranLayar.lebar / ukuranLayar.tinggi
                : RASIO_KOTAK_FILM,
              fullscreen && isiPenuhLayak(ukuranAsli, ukuranLayar),
            );
            return {
              left: `calc(${offset.kiriPersen}% + ${JARAK_TEPI_LOGO_PX}px)`,
              top: `calc(${offset.atasPersen}% + ${JARAK_TEPI_LOGO_PX}px)`,
            };
          })()}
        />
      )}

      {videoUrl && (
        <div
          className={cn(
            "absolute inset-x-0 bottom-0 z-30 bg-gradient-to-t from-black/90 via-black/45 to-transparent px-3 pb-2.5 pt-10 transition-opacity duration-300",
            kontrolTerlihat
              ? "opacity-100"
              : "pointer-events-none opacity-0",
          )}
        >
          <div
            ref={seekRef}
            role="slider"
            aria-label="Posisi video"
            aria-valuemin={0}
            aria-valuemax={Math.round(dur)}
            aria-valuenow={Math.round(curTime)}
            aria-disabled={terkunci || undefined}
            tabIndex={0}
            onPointerDown={(e) => {
              e.currentTarget.setPointerCapture(e.pointerId);
              geserKe(e);
            }}
            onPointerMove={(e) => {
              if (e.currentTarget.hasPointerCapture(e.pointerId)) geserKe(e);
            }}
            className={cn(
              "mb-1.5 flex h-5 touch-none select-none items-center",
              terkunci ? "cursor-default" : "cursor-pointer",
            )}
          >
            <div className="relative h-1 w-full rounded-full bg-white/25">
              <div
                className="absolute inset-y-0 left-0 rounded-full bg-amber-400"
                style={{ width: dur ? `${(curTime / dur) * 100}%` : "0%" }}
              />
              <div
                className="absolute top-1/2 size-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-amber-400 shadow"
                style={{ left: dur ? `${(curTime / dur) * 100}%` : "0%" }}
              />
            </div>
          </div>

          <div className="flex items-center gap-1">
            {/* Penonton di Room tak melihat tombol yang tak boleh ia pakai —
                tombol yang ada tapi tak bereaksi terbaca sebagai "rusak". */}
            {!terkunci && (<>
            <button
              type="button"
              onClick={togglePlay}
              aria-label={paused ? "Putar" : "Jeda"}
              className="flex size-9 items-center justify-center rounded-full text-white transition hover:bg-white/15"
            >
              {paused ? (
                <Play className="size-5 fill-white" strokeWidth={0} />
              ) : (
                <Pause className="size-5 fill-white" strokeWidth={0} />
              )}
            </button>

            <button
              type="button"
              onClick={() => loncat(-LONCAT_DETIK)}
              aria-label={`Mundur ${LONCAT_DETIK} detik`}
              className="relative flex size-9 items-center justify-center rounded-full text-white transition hover:bg-white/15"
            >
              <RotateCcw className="size-5" />
              <span className="absolute text-[8px] font-bold tabular-nums">
                {LONCAT_DETIK}
              </span>
            </button>

            <button
              type="button"
              onClick={() => loncat(LONCAT_DETIK)}
              aria-label={`Maju ${LONCAT_DETIK} detik`}
              className="relative flex size-9 items-center justify-center rounded-full text-white transition hover:bg-white/15"
            >
              <RotateCw className="size-5" />
              <span className="absolute text-[8px] font-bold tabular-nums">
                {LONCAT_DETIK}
              </span>
            </button>
            </>)}

            {/* Volume: tombolnya di kiri bersama kontrol putar, garis
                pengaturnya MUNCUL KE ATAS saat disentuh (owner 2026-09-28).
                Dulu garis itu memanjang ke samping dan memakan lebar baris
                kontrol — di layar sempit ia mendorong tombol lain keluar.
                focus-within ikut dipakai supaya bisa dijangkau lewat tombol
                Tab, bukan cuma kursor. */}
            <div className="group/vol relative flex items-center">
              <button
                type="button"
                onClick={toggleMute}
                aria-label={muted || volume === 0 ? "Nyalakan suara" : "Bisukan"}
                className="flex size-9 items-center justify-center rounded-full text-white transition hover:bg-white/15"
              >
                {muted || volume === 0 ? (
                  <VolumeX className="size-5" />
                ) : (
                  <Volume2 className="size-5" />
                )}
              </button>

              <div className="pointer-events-none absolute bottom-full left-1/2 -translate-x-1/2 pb-2 opacity-0 transition-opacity group-focus-within/vol:pointer-events-auto group-focus-within/vol:opacity-100 group-hover/vol:pointer-events-auto group-hover/vol:opacity-100">
                <div className="flex h-24 w-9 items-center justify-center rounded-full bg-black/85 ring-1 ring-white/10">
                  <input
                    type="range"
                    min={0}
                    max={1}
                    step={0.05}
                    value={muted ? 0 : volume}
                    onChange={(e) => ubahVolume(Number(e.target.value))}
                    aria-label="Volume"
                    className="h-1 w-20 -rotate-90 cursor-pointer accent-amber-400"
                  />
                </div>
              </div>
            </div>

            <span className="ml-2 text-[11px] tabular-nums text-white/80">
              {fmtTime(curTime)} / {fmtTime(dur)}
            </span>

            {/* Sisi kanan: Subtitle & Kecepatan TIDAK lagi jadi tombol langsung
                (permintaan 2026-11-06) — keduanya pindah ke menu titik tiga,
                dan tombolnya di sini dihapus supaya tetap satu jalan ke tiap
                pengaturan. PiP & layar penuh tetap tombol langsung. */}
            <div className="ml-auto flex items-center gap-1">
              {pipDidukung && (
                <button
                  type="button"
                  onClick={togglePip}
                  aria-label={pipAktif ? "Keluar dari Pop-up" : "Putar di Pop-up"}
                  /* `hidden sm:flex` — PiP TIDAK digambar di layar HP (owner
                     2026-11-26). Baris ini satu jalur lurus yang tak boleh
                     patah dan tombolnya tak bisa menyusut: 7 tombol 36px +
                     angka durasi melebihi lebar layar HP, jadi yang paling
                     kanan terdorong keluar — layar penuh & menu titik tiga
                     HILANG, menyisakan PiP di tepi (dilaporkan owner dengan
                     dua tangkapan layar: utuh di laptop, terpotong di HP).
                     Yang dikorbankan PiP karena ia paling jarang dipakai di
                     HP; layar penuh dipakai hampir tiap kali menonton.
                     ⚠️ `flex` diganti, BUKAN ditambahi `hidden`: dua kelas
                     display di satu elemen saling menimpa tergantung urutan
                     CSS, dan itu bergantung pada hal yang tak terlihat di
                     berkas ini. */
                  className={cn(
                    "hidden size-9 items-center justify-center rounded-full transition hover:bg-white/15 sm:flex",
                    pipAktif ? "text-amber-400" : "text-white",
                  )}
                >
                  <PictureInPicture2 className="size-5" />
                </button>
              )}

              <PlayerMenu
                onTerbukaChange={setMenuTerbuka}
                // Film yang BELUM punya subtitle tetap berperilaku seperti dulu:
                // satu pilihan "Mati" + alasannya, dan gaya terkunci. Begitu
                // ada isinya, daftar bahasa muncul dan aksinya hidup.
                subtitle={{
                  bahasa: adaSubtitle
                    ? { nilai: subLang, opsi: opsiSubtitle, onPilih: pilihSubtitle }
                    : { nilai: "mati", opsi: SUBTITLE_MATI, onPilih: () => undefined },
                  ukuran: adaSubtitle
                    ? { nilai: ukuranSub, opsi: UKURAN_SUBTITLE, onPilih: pilihUkuranSub }
                    : { nilai: ukuranSub, opsi: UKURAN_SUBTITLE, onPilih: () => undefined },
                  latar: adaSubtitle
                    ? { nilai: latarSub, opsi: LATAR_SUBTITLE, onPilih: pilihLatarSub }
                    : { nilai: latarSub, opsi: LATAR_SUBTITLE, onPilih: () => undefined },
                  geser: adaSubtitle
                    ? {
                        nilai: String(geserSub),
                        opsi: GESER_SUBTITLE,
                        onPilih: pilihGeser,
                        catatan: CATATAN_GESER,
                      }
                    : { nilai: "0", opsi: GESER_SUBTITLE, onPilih: () => undefined },
                  alasanMati: adaSubtitle ? undefined : ALASAN_SUBTITLE_MATI,
                }}
                kecepatan={
                  nobar
                    ? { nilai: "1", opsi: KECEPATAN_NOBAR, onPilih: () => undefined }
                    : { nilai: speed, opsi: KECEPATAN, onPilih: ubahSpeed }
                }
                penguatSuara={{
                  aktif: penguatSuara,
                  onUbah: setPenguatSuara,
                  alasanMati: alasanSuaraMati,
                }}
                sinematik={{ aktif: sinematik, onUbah: setSinematik }}
                /* KUALITAS — keputusan owner 2026-11-13 (menggantikan keputusan
                   2026-09-09 yang hanya menampilkan "Auto").

                   ⚠️ UTANG TEKNIS YANG DISENGAJA: memilih kualitas di sini
                   TIDAK mengganti berkas yang diputar — Playly memang hanya
                   mengirim satu berkas (`variants` kosong di 10 dari 10 film
                   yang diukur 2026-11-13). Owner tahu konsekuensinya dan tetap
                   memilih menampilkan tangganya. Cara melunasi + alasan
                   lengkapnya di lib/kualitas-pemutar.ts.

                   Yang tetap dijaga jujur: angka tertinggi di daftar tidak
                   pernah melebihi resolusi berkasnya, dan catatan di bawah
                   daftar menyebut apa adanya supaya penonton yang memilih
                   kualitas rendah demi kuota tidak salah mengira.

                   Baris "Auto" tetap ada dan jadi pilihan bawaan (owner
                   2026-11-13, putaran kedua: "auto jangan dihilangkan") —
                   daftarnya dibentuk di lib/kualitas-pemutar.ts. */
                kualitas={{
                  nilai: kualitas ?? opsiKualitas[0]?.nilai ?? "auto",
                  opsi: opsiKualitas.length ? opsiKualitas : [{ nilai: "auto", label: "Auto" }],
                  onPilih: setKualitas,
                  catatan: opsiKualitas.length
                    ? "Sumber film ini satu berkas, jadi pilihan di atas tidak mengubah ukuran datanya."
                    : "Kualitas terbaca setelah video mulai dimuat.",
                }}
              />

              <button
                type="button"
                onClick={toggleFullscreen}
                aria-label={fullscreen ? "Keluar layar penuh" : "Layar penuh"}
                className="flex size-9 items-center justify-center rounded-full text-white transition hover:bg-white/15"
              >
                {fullscreen ? <Minimize2 className="size-5" /> : <Maximize2 className="size-5" />}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/**
 * Kalimat untuk penonton saat server MENJAWAB tapi gagal — bukan saat jaringan
 * putus. Dipisah karena beda sebab berarti beda langkah bagi penonton:
 * "cek koneksi" pada server yang sebenarnya menjawab adalah tuduhan salah
 * alamat, dan penonton akan sibuk memeriksa WiFi-nya yang baik-baik saja.
 *
 * Dipakai sebagai cadangan saat badan balasan tidak bisa dibaca sebagai JSON —
 * yang di produksi terjadi pada SEMUA balasan 5xx, karena Cloudflare mengganti
 * badannya dengan teks polos `error code: 502` (diukur 2026-12-01).
 */
function pesanDariStatus(status: number): string {
  if (status >= 500) return "Server video sedang bermasalah. Coba lagi sebentar lagi.";
  if (status === 404) return "Video ini sudah tidak tersedia.";
  return "Video tidak bisa dimuat.";
}

/**
 * Usia yang sudah dinyatakan penonton di sesi browser ini. 0 = belum ada.
 *
 * sessionStorage (bukan localStorage): pernyataan usia sewajarnya berumur satu
 * sesi, dan itu juga yang dipakai gerbang Playly sendiri. Dibungkus try/catch
 * karena mode privasi sebagian browser MELEMPAR saat penyimpanan disentuh,
 * bukan sekadar memulangkan null.
 *
 * Nilainya tetap dilewatkan `bacaUsiaDinyatakan`: isi penyimpanan bisa diubah
 * siapa saja, jadi diperlakukan sebagai data tak-tepercaya seperti input lain.
 */
function bacaKonfirmasiUsia(): number | null {
  if (typeof window === "undefined") return null;
  try {
    return bacaUsiaDinyatakan(window.sessionStorage.getItem(KUNCI_KONFIRMASI_USIA));
  } catch {
    return null;
  }
}

/** Simpan pernyataan usia. Gagal menyimpan = gerbang muncul lagi, bukan rusak. */
function simpanKonfirmasiUsia(usia: number): void {
  try {
    window.sessionStorage.setItem(KUNCI_KONFIRMASI_USIA, String(usia));
  } catch {
    // Penyimpanan diblokir (mode privasi). Dibiarkan: penonton cukup menekan
    // tombolnya lagi di film berikutnya.
  }
}

/**
 * Apakah sumber video ini boleh diolah suaranya?
 *
 * Dua jalur, dan yang pertama tanpa menyentuh jaringan sama sekali:
 *
 * 1. Se-origin → boleh. Berkas dari domain sendiri tidak butuh izin apa pun.
 * 2. Lintas domain → DIUJI, bukan diasumsikan. Diambil 1 byte dengan
 *    `mode: "cors"`; kalau servernya tidak mengirim izin, browser menolak
 *    sendiri dan kita dapat jawaban "tidak" tanpa pernah membuat video bisu.
 *
 * ⚠️ JANGAN diganti jadi `mode: "no-cors"` supaya "lebih mudah lolos" —
 * permintaan seperti itu SELALU terlihat berhasil (opaque response) padahal
 * izinnya tidak ada, dan hasilnya persis bencana yang dihindari fungsi ini:
 * video yang gambarnya jalan tapi suaranya hilang total.
 *
 * Batas waktu 1,2 detik: pemeriksaan ini menahan tampilnya video, jadi sumber
 * yang menggantung harus menyerah cepat. Gagal/timeout = "tidak" (gagal-aman).
 */
async function periksaIzinSuara(url: string): Promise<IzinSuara> {
  if (typeof window === "undefined") return "tidak";
  if (seOrigin(url, window.location.href)) return "boleh";
  try {
    const batal = new AbortController();
    const waktu = setTimeout(() => batal.abort(), 1200);
    const res = await fetch(url, {
      method: "GET",
      mode: "cors",
      headers: { Range: "bytes=0-0" },
      signal: batal.signal,
    });
    clearTimeout(waktu);
    return res.ok || res.status === 206 ? "boleh" : "tidak";
  } catch {
    return "tidak";
  }
}
