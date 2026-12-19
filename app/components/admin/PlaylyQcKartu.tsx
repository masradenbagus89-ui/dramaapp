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
import { useCallback, useEffect, useRef, useState } from "react";
import {
  AlertTriangle,
  Captions,
  Check,
  Gauge,
  Loader2,
  Play,
  RotateCw,
  ShieldCheck,
  SkipForward,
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

import PlaylyQcEdit, { type PerubahanQc } from "./PlaylyQcEdit";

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

/**
 * Berapa lama menunggu server sebelum menyerah.
 *
 * 30 detik, bukan tanpa batas: fetch yang menggantung selamanya membuat tombol
 * terkunci dan admin menatap layar yang tidak pernah berubah — gejala yang
 * terbaca jauh lebih parah daripada kegagalan yang mengaku jujur. Diukur
 * 2026-12-12 di produksi, jalur ini menjawab 0,2–0,9 detik; 30 detik memberi
 * ruang besar untuk gangguan jaringan tanpa menggantung.
 */
const BATAS_TUNGGU_MS = 30_000;

/**
 * Pilihan kecepatan putar untuk PEMERIKSAAN (owner 2026-12-12: "kamu tambahkan
 * tombol dipercepat").
 *
 * KENAPA ADA: centang "Film" menuntut filmnya benar-benar diputar, tapi yang
 * diperiksa cuma "yang keluar benar film ini, bukan trailer/salah film" —
 * pertanyaan yang terjawab dalam hitungan detik, bukan 1 jam 40 menit. Tanpa
 * pengatur kecepatan, satu-satunya cara memeriksa isi di tengah film adalah
 * menyeret garis waktu dan menunggu tiap loncatan termuat.
 *
 * Berhenti di 4×, bukan 8× atau 16×: di atas 4× browser umumnya MEMBISUKAN
 * audio, sedangkan salah satu centang QC justru menilai subtitle cocok dengan
 * suaranya. Kecepatan yang mematikan alat ukurnya sendiri bukan kecepatan yang
 * berguna.
 *
 * Ditulis sebagai pasangan [angka, label] supaya labelnya memakai koma desimal
 * Indonesia ("1,5×") tanpa perlu memformat angka saat menggambar.
 */
const KECEPATAN: readonly (readonly [number, string])[] = [
  [1, "1×"],
  [1.5, "1,5×"],
  [2, "2×"],
  [4, "4×"],
] as const;

/**
 * Terjemahkan kegagalan jadi kalimat yang bisa DITINDAK admin.
 *
 * KENAPA ADA (owner 2026-12-12, disertai tangkapan layar): panel menampilkan
 * **"Failed to fetch"** — teks mentah bawaan browser, bahasa Inggris, dan tidak
 * memberi tahu apa yang terjadi maupun apa yang harus dilakukan. Owner
 * menanyakannya dengan kalimat "ini apa maksudnya", dan pertanyaan itu sendiri
 * sudah membuktikan pesannya gagal sebagai pesan (AGENTS.md §1.7).
 *
 * Yang dibedakan di sini cuma SATU hal, tapi itu yang menentukan langkahnya:
 *   - `TypeError` = permintaannya TIDAK PERNAH SAMPAI ke server (internet
 *     putus, atau server sedang dinyalakan ulang karena rilis baru). Tiap
 *     browser memberinya nama berbeda — Chrome "Failed to fetch", Firefox
 *     "NetworkError...", Safari "Load failed" — jadi menerjemahkan dari
 *     TEKS-nya pasti meleset di salah satu browser. Yang dicocokkan jenis
 *     errornya, bukan kalimatnya.
 *   - `TimeoutError` = sampai, tapi kelamaan dijawab.
 *   - Selain itu = pesan dari server kita SENDIRI, yang sudah berbahasa
 *     Indonesia dan sudah menyebut langkahnya. Diteruskan apa adanya —
 *     menimpanya dengan kalimat umum justru membuang keterangan yang berguna.
 */
export function jelaskanGagal(err: unknown, cadangan: string): string {
  if (err instanceof TypeError) {
    return "Sambungan ke server terputus — permintaannya tidak sampai. Biasanya internet sedang tersendat, atau situs baru saja diperbarui dan menyala ulang beberapa detik. Coba lagi sebentar.";
  }
  if (err instanceof DOMException && err.name === "TimeoutError") {
    return "Server terlalu lama menjawab (lebih dari 30 detik). Coba lagi; kalau terus begini, mungkin sumber videonya sedang bermasalah.";
  }
  // JARING TERAKHIR untuk balasan yang mengaku JSON tapi isinya bukan.
  // Gejalanya di layar: `Unexpected token '<', "<!DOCTYPE "... is not valid
  // JSON` — teks mesin yang tidak berarti apa-apa bagi admin. `bacaJson` di
  // bawah sudah menutup jalur yang umum (content-type bukan JSON); ini untuk
  // sisanya, mis. balasan terpotong di tengah.
  if (err instanceof SyntaxError) {
    return PESAN_BUKAN_DATA;
  }
  return err instanceof Error && err.message ? err.message : cadangan;
}

/**
 * Pesan untuk "server membalas HALAMAN, bukan data".
 *
 * Satu teks, dipakai dua penjaga (pemeriksa content-type + jaring SyntaxError)
 * supaya admin tidak menerima dua kalimat berbeda untuk satu keadaan yang sama.
 */
const PESAN_BUKAN_DATA =
  "Situs sedang dinyalakan ulang — server membalas halaman, bukan data. Biasanya ini terjadi beberapa detik sesudah pembaruan. Tunggu sebentar lalu klik Coba lagi.";

/**
 * Baca balasan sebagai JSON, dengan DUA pemeriksaan yang gampang terlupa.
 *
 * KENAPA ADA (owner 2026-12-12, tangkapan layar kedua): panel menampilkan
 * `Unexpected token '<', "<!DOCTYPE "... is not valid JSON`. Itu bukan
 * kerusakan server — diukur hari itu, endpointnya menjawab 200 JSON dalam 0,8
 * detik, empat kali berturut-turut. Yang terjadi: Railway sedang membangun
 * ulang, dan gerbangnya membalas HALAMAN HTML. Kode lama memanggil `r.json()`
 * apa adanya, jadi HTML itu diurai sebagai JSON dan pesan mesinnya bocor utuh
 * ke layar admin.
 *
 * ⚠️ PELAJARANNYA, dan ini kesalahan yang sama dua kali: memeriksa "apakah
 * permintaannya SAMPAI" (TypeError) tidak sama dengan memeriksa "apakah yang
 * datang itu benar-benar DATA". Perbaikan "Failed to fetch" sebelumnya cuma
 * menutup yang pertama.
 *
 * Urutan pemeriksaannya disengaja: content-type DULU, baru `r.ok`. Balasan
 * gagal dari server KITA selalu JSON ber-`error` (pesannya sudah bahasa
 * Indonesia dan sudah menyebut langkahnya); balasan gagal dari GERBANG di
 * depannya berupa HTML. Membalik urutannya membuat halaman error gateway
 * dicoba-urai lebih dulu — persis bug yang sedang ditutup.
 */
async function bacaJson<T>(r: Response, cadangan: string): Promise<T> {
  if (!(r.headers.get("content-type") ?? "").includes("application/json")) {
    throw new Error(PESAN_BUKAN_DATA);
  }
  const data = (await r.json()) as T & { error?: string };
  if (!r.ok) throw new Error(data.error ?? cadangan);
  return data;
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
  mulaiEdit = false,
  onJudul,
  onTutup,
  onRingkas,
}: {
  videoId: string;
  mulaiEdit?: boolean;
  onJudul?: (id: string, judul: string) => void;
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
  const [edit, setEdit] = useState(mulaiEdit);
  const [simpanEdit, setSimpanEdit] = useState(false);
  const [pesanEdit, setPesanEdit] = useState("");

  // Pemutar pratinjau. Alamat video bertanda tangan & berumur pendek, jadi
  // diambil saat tombol ditekan — bukan saat kartu dibuka. Membukanya duluan
  // berarti tiap film yang cuma dilewati tetap menembak Playly sekali.
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [memuatVideo, setMemuatVideo] = useState(false);
  const [galatVideo, setGalatVideo] = useState<string | null>(null);

  /**
   * Kecepatan putar pilihan admin.
   *
   * Disimpan di SINI, bukan dibaca dari elemen videonya, karena elemen itu
   * lahir-dan-mati: ia baru dibuat sesudah alamat videonya tiba, dan tiap
   * elemen baru selalu mulai dari 1×. Kalau pilihannya ikut hidup di elemen,
   * kecepatan diam-diam kembali normal tiap kali film berikutnya dibuka —
   * tanpa tombolnya ikut berubah, sehingga layar menunjukkan "4×" sementara
   * filmnya berjalan 1×.
   */
  const [kecepatan, setKecepatan] = useState(1);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  /**
   * Bahasa subtitle yang sedang DITAMPILKAN di pemutar; null = dimatikan.
   *
   * KENAPA ADA (owner 2026-12-14): kartu ini dulu cuma menulis "Subtitle
   * terpasang: Inggris, Indonesia, Tionghoa" — sebuah DAFTAR NAMA. Dengan itu,
   * centang "subtitle-nya jalan, bahasanya cocok, dan tidak meleset dari
   * suaranya" mustahil dibuktikan: yang terlihat cuma bahwa berkasnya ADA.
   * Owner mencentangnya, lalu menemukan sub Indonesia TIDAK COCOK sesudah film
   * tayang — persis kebohongan yang fitur QC ini dibuat untuk mencegah.
   *
   * Jadi subtitlenya sekarang benar-benar DIPUTAR di sini.
   */
  const [subAktif, setSubAktif] = useState<string | null>(null);

  /**
   * Berapa baris dialog yang BERHASIL dimuat untuk bahasa yang aktif.
   * null = belum diketahui (berkasnya masih diambil).
   *
   * KENAPA ADA (owner 2026-12-14, laporan kedua): owner menyalakan Indonesia,
   * layarnya tetap kosong, lalu melapor "subtitle ga keluar". Ditelusuri ke
   * datanya — subtitlenya BENAR, 1.052 baris, dan baris di sekitar menit itu
   * ada. Yang terjadi: posisinya (28:21) jatuh tepat di JEDA SUNYI; dialog
   * terakhir berakhir 28:03, berikutnya baru mulai 28:32. Film itu punya 50
   * jeda lebih dari 20 detik.
   *
   * ⭐ Jadi layar sedang benar, tapi diam — dan diam tidak bisa dibedakan dari
   * rusak. Angka ini yang membedakannya: "1.052 baris termuat" membuktikan
   * berkasnya hidup walau tak ada teks yang sedang tergambar.
   */
  const [jumlahBaris, setJumlahBaris] = useState<number | null>(null);

  /** Pasang kecepatan ke elemen video — dipakai tombol DAN saat video baru siap. */
  const pasangKecepatan = useCallback((nilai: number) => {
    setKecepatan(nilai);
    if (videoRef.current) videoRef.current.playbackRate = nilai;
  }, []);

  /**
   * Nyalakan satu bahasa subtitle, matikan sisanya.
   *
   * ⚠️ Atribut `default` pada <track> TIDAK cukup: ia hanya berlaku sekali saat
   * track pertama dimuat, jadi berpindah bahasa sesudahnya tidak terjadi
   * apa-apa. Yang benar-benar menentukan adalah `mode` milik TextTrack.
   *
   * "disabled", bukan "hidden": `hidden` tetap memuat & memproses cue-nya
   * diam-diam, dan di layar QC itu berarti dua bahasa bisa tergambar bertumpuk
   * tanpa ada yang menyadari dari mana yang kedua datang.
   */
  /**
   * Terapkan pilihan bahasa ke elemen video: nyalakan satu, matikan sisanya,
   * lalu laporkan berapa baris yang berhasil dimuat.
   *
   * ⚠️ SATU FUNGSI, TIGA PEMANGGIL (tombol · metadata video siap · berkas
   * subtitle selesai dimuat) — dan itu memperbaiki bug yang dilaporkan owner
   * 2026-12-14: dulu penghitung barisnya hanya hidup di dalam penangan TOMBOL,
   * sementara bahasa BAWAAN disetel lewat `setSubAktif` biasa saat kartu
   * dibuka. Akibatnya admin yang tidak menyentuh tombol apa pun — keadaan yang
   * justru paling umum, karena Indonesia sudah menyala sendiri — melihat
   * "memuat…" SELAMANYA. Dua jalur untuk satu pekerjaan, dan yang satu
   * tertinggal: persis pola "satu state untuk dua tempat" yang sudah tercatat
   * 2026-12-09.
   */
  const terapkanSubtitle = useCallback((kode: string | null) => {
    const v = videoRef.current;
    if (!v) return;
    for (const t of Array.from(v.textTracks)) {
      t.mode = kode && t.language === kode ? "showing" : "disabled";
    }
    if (!kode) {
      setJumlahBaris(null);
      return;
    }
    // Cue baru ada SESUDAH berkasnya selesai diambil, dan tidak ada event yang
    // dijamin menyala di semua browser untuk track yang sudah pernah dimuat.
    // Dibaca ulang beberapa kali, berhenti begitu ketemu — lebih jujur
    // daripada menampilkan "0 baris" yang belum tentu benar.
    let sisa = 20;
    const lihat = () => {
      const t = Array.from(v.textTracks).find((x) => x.language === kode);
      const n = t?.cues?.length ?? 0;
      if (n > 0 || sisa-- <= 0) setJumlahBaris(n);
      else setTimeout(lihat, 250);
    };
    lihat();
  }, []);

  /** Dipakai tombol bahasa: ubah pilihannya, lalu terapkan. */
  const pasangSubtitle = useCallback(
    (kode: string | null) => {
      setSubAktif(kode);
      setJumlahBaris(null);
      terapkanSubtitle(kode);
    },
    [terapkanSubtitle],
  );

  /**
   * Lompat ke dialog BERIKUTNYA.
   *
   * KENAPA ADA: tanpa ini, memeriksa subtitle berarti menunggu — dan di film
   * dengan 50 jeda panjang, menunggu di tempat yang salah terbaca seperti
   * "subtitlenya tidak jalan". Dengan 800+ film yang harus diperiksa, menunggu
   * bukan cara yang bisa diselesaikan siapa pun.
   */
  const lompatKeDialog = useCallback(() => {
    const v = videoRef.current;
    if (!v) return;
    const t = Array.from(v.textTracks).find((x) => x.language === subAktif);
    const cues = t?.cues;
    if (!cues?.length) return;
    for (let i = 0; i < cues.length; i++) {
      const c = cues[i] as TextTrackCue;
      // +0,05 detik supaya mendarat DI DALAM dialognya, bukan tepat di
      // batasnya — tepat di batas, sebagian browser belum menggambar apa pun.
      if (c.startTime > v.currentTime + 0.1) {
        v.currentTime = c.startTime + 0.05;
        void v.play().catch(() => {});
        return;
      }
    }
  }, [subAktif]);

  /**
   * Penghitung "Coba lagi" — dinaikkan tombolnya, dibaca efek di bawah.
   *
   * KENAPA SEBUAH ANGKA, bukan memanggil ulang fungsi pemuatnya: pemuatan
   * kartu juga harus jalan saat filmnya BARU dibuka, dan dua jalur berbeda
   * untuk satu pekerjaan yang sama cepat atau lambat akan menyimpang. Satu
   * efek, dua pemicu.
   */
  const [percobaan, setPercobaan] = useState(0);

  useEffect(() => {
    let batal = false;
    setMemuat(true);
    setGalat(null);
    setIsi(null);
    setVideoUrl(null);
    setGalatVideo(null);

    fetch(`/api/admin/playly/qc?id=${encodeURIComponent(videoId)}`, {
      signal: AbortSignal.timeout(BATAS_TUNGGU_MS),
    })
      .then((r) => bacaJson<Isi>(r, "Data film tidak terbaca."))
      .then((data) => {
        if (batal) return;
        setIsi(data);
        setMemuat(false);
        // Bahasa yang akan dinyalakan begitu filmnya diputar. Indonesia
        // didahulukan: itu bahasa yang dipakai penonton, jadi itu yang paling
        // perlu diperiksa. Menuntut admin mencari tombolnya dulu berarti
        // sebagian besar film akan dicentang tanpa subtitlenya pernah terlihat.
        //
        // Ditetapkan DI SINI — sekali per film, saat kartunya dibuka — bukan
        // di efek yang bergantung pada `isi`: `isi` ikut berubah tiap centang
        // tersimpan, dan di situ pilihan bahasa admin akan dipaksa kembali ke
        // Indonesia tanpa ia menyentuh apa pun.
        const b = data.fakta.bahasaSubtitle;
        setSubAktif(b.includes("id") ? "id" : (b[0] ?? null));
      })
      .catch((err: unknown) => {
        if (batal) return;
        setGalat(jelaskanGagal(err, "Data film tidak terbaca."));
        setMemuat(false);
      });

    return () => {
      batal = true;
    };
  }, [videoId, percobaan]);

  const putar = useCallback(() => {
    setMemuatVideo(true);
    setGalatVideo(null);
    // `usia=21` disertakan supaya film bertanda dewasa ikut bisa diperiksa.
    // Gerbang usia itu dibuat untuk PENONTON; admin yang sedang memeriksa
    // katalognya sendiri justru wajib bisa melihat semuanya — kalau tidak,
    // film 18+ tidak akan pernah bisa di-QC dan tertahan selamanya.
    fetch(`/api/playly/video?id=${encodeURIComponent(videoId)}&usia=21`, {
      signal: AbortSignal.timeout(BATAS_TUNGGU_MS),
    })
      .then(async (r) => {
        const data = await bacaJson<{ videoUrl?: string }>(
          r,
          "Alamat video tidak bisa diambil.",
        );
        // 200 TANPA alamat tetap dihitung GAGAL: pemutar yang diberi alamat
        // kosong menggambar kotak hitam diam — rusak yang tidak mengaku rusak,
        // dan admin akan menyangka filmnya yang bermasalah.
        if (!data.videoUrl) throw new Error("Alamat video tidak bisa diambil.");
        return data.videoUrl;
      })
      .then((url) => {
        setVideoUrl(url);
        setMemuatVideo(false);
      })
      .catch((err: unknown) => {
        setGalatVideo(jelaskanGagal(err, "Video tidak bisa diputar."));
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
        body: JSON.stringify({ videoId, item, dicentang, revisi: isi?.diubahPada ?? null }),
        signal: AbortSignal.timeout(BATAS_TUNGGU_MS),
      })
        .then((r) =>
          bacaJson<{
            centang?: Partial<Record<ItemQc, CentangQc>>;
            pemeriksa?: string[];
            diubahOleh?: string | null;
            diubahPada?: string | null;
          }>(r, "Centang gagal disimpan."),
        )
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
          // ⚠️ Centangnya SENGAJA tidak dinyalakan di layar saat penyimpanan
          // gagal. Menyalakannya dulu lalu "memperbaiki belakangan" membuat
          // admin melihat film tercentang padahal server tidak pernah
          // menerimanya — dan QC yang mengaku selesai padahal tidak adalah
          // kebohongan yang persis fitur ini dibuat untuk mencegahnya.
          setGalat(jelaskanGagal(err, "Centang gagal disimpan."));
          setMenyimpan(null);
        });
    },
    [videoId, onRingkas, isi?.diubahPada],
  );

  async function simpanPerubahan(perubahan: PerubahanQc) {
    if (!isi || simpanEdit) return;
    setSimpanEdit(true);
    setGalat(null);
    setPesanEdit("");
    try {
      const r = await fetch("/api/admin/playly/qc", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ videoId, revisi: isi.diubahPada, ...perubahan }),
        signal: AbortSignal.timeout(BATAS_TUNGGU_MS),
      });
      const data = await bacaJson<Pick<Isi, "centang" | "diubahPada" | "diubahOleh"> & {
        judul: string;
        poster: string;
        pemeriksa: string[];
      }>(r, "Perubahan QC belum tersimpan.");
      setIsi({
        ...isi,
        centang: data.centang,
        diubahPada: data.diubahPada,
        diubahOleh: data.diubahOleh,
        fakta: { ...isi.fakta, judul: data.judul, poster: data.poster },
      });
      if (perubahan.ulangiFilm || perubahan.ulangiSubtitle) setVideoUrl(null);
      onJudul?.(videoId, data.judul);
      onRingkas(videoId, {
        n: ITEM_QC.filter((item) => Boolean(data.centang[item])).length,
        oleh: data.pemeriksa,
      });
      setEdit(false);
      setPesanEdit("Perubahan tersimpan. Periksa kembali item yang dibuka.");
    } catch (err) {
      setGalat(jelaskanGagal(err, "Perubahan QC belum tersimpan."));
    } finally {
      setSimpanEdit(false);
    }
  }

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
        {/* "Coba lagi" DIDAHULUKAN dan jadi tombol utama (owner 2026-12-12).
            Sebelumnya satu-satunya tombol di sini "Tutup" — artinya tiap
            gangguan jaringan sekejap memaksa admin menutup kartu, mencari
            judulnya lagi dari daftar 677 film, lalu mengklik Periksa ulang.
            Kegagalan yang paling sering terjadi justru yang paling sementara,
            jadi jalan keluarnya harus satu klik. */}
        <div className="mt-3 flex flex-wrap gap-2">
          <Button
            onClick={() => setPercobaan((n) => n + 1)}
            className="min-h-11 rounded-full px-5 text-sm font-semibold"
          >
            <RotateCw className="size-4" aria-hidden="true" />
            Coba lagi
          </Button>
          <Button
            variant="outline"
            onClick={onTutup}
            className="min-h-11 rounded-full px-4 text-sm"
          >
            Tutup
          </Button>
        </div>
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

      {edit ? (
        <PlaylyQcEdit
          awalJudul={fakta.judul}
          awalPoster={fakta.poster}
          menyimpan={simpanEdit}
          onSimpan={simpanPerubahan}
          onBatal={() => { setEdit(false); setGalat(null); }}
        />
      ) : (
        <Button variant="outline" disabled={menyimpan !== null} onClick={() => setEdit(true)}>
          Edit film
        </Button>
      )}
      {pesanEdit ? <p role="status" className="text-sm text-emerald-300">{pesanEdit}</p> : null}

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
            <div className="space-y-2">
              <video
                ref={videoRef}
                src={videoUrl}
                controls
                // Kecepatan dipasang ULANG tiap video siap. `playbackRate`
                // milik ELEMEN, dan elemen yang baru selalu mulai dari 1× —
                // tanpa baris ini, membuka film berikutnya diam-diam kembali
                // ke kecepatan normal sementara tombolnya masih menyala "4×".
                //
                // Subtitle juga dinyalakan di sini, dengan alasan yang sama:
                // `mode` milik TextTrack, dan track yang baru dimuat selalu
                // mulai "disabled". Tanpa ini, tombol bahasa menyala tapi
                // layarnya diam — dan QC subtitle jadi mustahil lagi.
                onLoadedMetadata={(e) => {
                  e.currentTarget.playbackRate = kecepatan;
                  terapkanSubtitle(subAktif);
                }}
                className="aspect-video w-full rounded-xl border border-zinc-700 bg-black"
              >
                {/* Disalurkan lewat alamat KITA (/api/playly/subtitle), bukan
                    alamat aslinya — pola yang sama persis dengan pemutar
                    penonton (PlaylyPlayer): <track> tunduk aturan CORS, jadi
                    berkas dari domain lain ditolak browser TANPA pesan apa pun
                    di layar. Karena se-origin, <video> juga tidak perlu
                    `crossOrigin` — atribut itu punya syarat sendiri dan bisa
                    membuat VIDEONYA gagal dimuat.
                    ⚠️ Yang dipakai endpoint PENONTON, bukan jalur admin
                    tersendiri: QC harus menilai teks yang BENAR-BENAR dilihat
                    penonton. Jalur sendiri berarti suatu saat keduanya bisa
                    menyajikan teks berbeda, dan QC-nya memeriksa yang salah. */}
                {fakta.bahasaSubtitle.map((kode) => (
                  <track
                    key={kode}
                    kind="subtitles"
                    srcLang={kode}
                    label={namaBahasa(kode)}
                    src={`/api/playly/subtitle?id=${encodeURIComponent(videoId)}&lang=${encodeURIComponent(kode)}`}
                    // Titik PALING ANDAL: di sini berkasnya benar-benar sudah
                    // diurai, jadi `mode` pasti menempel dan cue-nya pasti bisa
                    // dihitung. `onLoadedMetadata` di atas menyala saat VIDEO
                    // siap — yang bisa terjadi sebelum subtitlenya selesai
                    // diambil, dan di situ hitungannya masih nol.
                    onLoad={() => terapkanSubtitle(subAktif)}
                    // Berkas yang gagal diambil harus MENGAKU. Tanpa ini ia
                    // diam, dan diam terbaca persis seperti "sedang sunyi".
                    onError={() => {
                      if (subAktif === kode) setJumlahBaris(0);
                    }}
                  />
                ))}
              </video>
              {/* PENGATUR KECEPATAN (owner 2026-12-12: "tombol dipercepat").
                  Ditaruh DI LUAR pemutar, bukan mengandalkan menu titik-tiga
                  bawaan browser: menu itu berbeda di tiap browser, sebagian
                  tidak punya sama sekali, dan yang punya menyembunyikannya dua
                  klik dalam — terlalu jauh untuk sesuatu yang dipakai di
                  SETIAP film. */}
              <div className="flex flex-wrap items-center gap-1.5 text-xs">
                <span className="flex items-center gap-1.5 text-zinc-400">
                  <Gauge className="size-3.5 shrink-0" aria-hidden="true" />
                  Kecepatan:
                </span>
                {KECEPATAN.map(([nilai, label]) => (
                  <button
                    key={nilai}
                    type="button"
                    onClick={() => pasangKecepatan(nilai)}
                    aria-pressed={kecepatan === nilai}
                    className={cn(
                      "min-w-11 rounded-full border px-2.5 py-1 font-semibold transition",
                      kecepatan === nilai
                        ? "border-amber-500 bg-amber-500/15 text-amber-200"
                        : "border-zinc-700 text-zinc-300 hover:border-zinc-500",
                    )}
                  >
                    {label}
                  </button>
                ))}
                <span className="text-zinc-500">
                  — untuk memeriksa isi film tanpa menonton penuh
                </span>
              </div>
            </div>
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

          {/* PEMILIH SUBTITLE — menggantikan daftar nama yang pasif.
              Daftar nama cuma membuktikan berkasnya ADA; ia tidak bisa
              membuktikan teksnya COCOK, padahal itu persis yang dicentang.
              Tombol ini menyalakan subtitlenya di pemutar, jadi admin menilai
              dari yang dilihatnya sendiri. Hanya muncul saat filmnya sedang
              diputar — tombol yang diklik lalu tidak terjadi apa-apa lebih
              membingungkan daripada tidak ada tombol. */}
          {videoUrl && fakta.bahasaSubtitle.length > 0 ? (
            <div className="flex flex-wrap items-center gap-1.5 text-xs">
              <span className="flex items-center gap-1.5 text-zinc-400">
                <Captions className="size-3.5 shrink-0" aria-hidden="true" />
                Subtitle:
              </span>
              {fakta.bahasaSubtitle.map((kode) => (
                <button
                  key={kode}
                  type="button"
                  onClick={() => pasangSubtitle(kode)}
                  aria-pressed={subAktif === kode}
                  className={cn(
                    "rounded-full border px-2.5 py-1 font-semibold transition",
                    subAktif === kode
                      ? "border-amber-500 bg-amber-500/15 text-amber-200"
                      : "border-zinc-700 text-zinc-300 hover:border-zinc-500",
                  )}
                >
                  {namaBahasa(kode)}
                </button>
              ))}
              <button
                type="button"
                onClick={() => pasangSubtitle(null)}
                aria-pressed={subAktif === null}
                className={cn(
                  "rounded-full border px-2.5 py-1 transition",
                  subAktif === null
                    ? "border-zinc-500 bg-zinc-700/40 text-zinc-200"
                    : "border-zinc-700 text-zinc-400 hover:border-zinc-500",
                )}
              >
                Mati
              </button>
              {/* BUKTI BERKASNYA HIDUP. Tanpa angka ini, layar yang sedang
                  sunyi tidak bisa dibedakan dari subtitle yang rusak — dan
                  itu persis yang membuat owner melapor "subtitle ga keluar"
                  padahal berkasnya benar (posisinya kebetulan di jeda 29
                  detik tanpa dialog). */}
              {subAktif ? (
                jumlahBaris === null ? (
                  <span className="text-zinc-500">memuat…</span>
                ) : jumlahBaris > 0 ? (
                  <>
                    <span className="text-emerald-300">
                      {jumlahBaris.toLocaleString("id-ID")} baris termuat
                    </span>
                    <button
                      type="button"
                      onClick={lompatKeDialog}
                      className="rounded-full border border-zinc-700 px-2.5 py-1 text-zinc-300 transition hover:border-zinc-500"
                    >
                      <SkipForward
                        className="mr-1 inline size-3.5"
                        aria-hidden="true"
                      />
                      Lompat ke dialog
                    </button>
                    <span className="text-zinc-500">
                      — layar kosong bukan berarti rusak; film ini banyak jeda
                      sunyi
                    </span>
                  </>
                ) : (
                  <span className="text-rose-300">
                    0 baris — berkasnya gagal dimuat atau memang kosong. Periksa
                    di menu Subtitle.
                  </span>
                )
              ) : (
                <span className="text-zinc-500">
                  — nyalakan Indonesia, lalu lihat apakah teksnya cocok dengan
                  suaranya
                </span>
              )}
            </div>
          ) : (
            <p className="text-xs text-zinc-400">
              Subtitle terpasang:{" "}
              {fakta.bahasaSubtitle.length ? (
                <span className="text-zinc-200">
                  {fakta.bahasaSubtitle.map(namaBahasa).join(", ")} — tekan{" "}
                  <strong className="text-zinc-300">Putar filmnya</strong> untuk
                  mengujinya
                </span>
              ) : (
                <span className="text-amber-300">belum ada</span>
              )}
            </p>
          )}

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
                  disabled={terkunci || menyimpan !== null || edit}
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
        <div className="flex flex-wrap items-center gap-2">
          <p role="alert" className="text-sm text-rose-300">{galat}</p>
          <Button variant="outline" onClick={() => setPercobaan((n) => n + 1)}>
            Muat ulang kartu
          </Button>
        </div>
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
