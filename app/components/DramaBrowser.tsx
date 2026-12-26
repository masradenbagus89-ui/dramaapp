"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { type Category, type Drama } from "@/lib/types";
import { labelNegara } from "@/lib/negara";
import { labelGenre } from "@/lib/genre";
import {
  FILTER_KOSONG,
  bacaFilter,
  filterAndSortDramas,
  filterOptions,
  tulisFilter,
  type CatalogFilter,
} from "@/lib/discover";
import { STRIP_KATALOG, buildNavMenus, TUJUAN_CARI } from "@/lib/nav-katalog";
import { rakitIndeksSaran } from "@/lib/saran-cari";
import type { PlaylyVideoPublik } from "@/lib/playly-publik";
import CatalogCard from "./beranda/CatalogCard";
import StripKatalog from "./beranda/StripKatalog";
import { chromeKatalog } from "./beranda/KepalaKatalog";
import { cariVideoPlayly } from "./beranda/HasilPlayly";
import KartuVideo from "./beranda/KartuVideo";
import { saringFilm } from "@/lib/film-jelajah";
import SearchBar, { KELAS_MENEMPEL_KEPALA } from "./beranda/SearchBar";
import FilterKatalog from "./beranda/FilterKatalog";
import {
  BADAN_SITUS,
  GRID_CLASS,
  IKON_KOSONG,
  SHELL,
  TEKS_SEKUNDER,
} from "./beranda/shell";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Loader2, Search, X } from "lucide-react";
import {
  JEDA_MUAT_MS,
  LANGKAH_MUAT,
  jumlahSesudahMuat,
} from "@/lib/muat-bertahap";
import { dramaIkutDiJelajah, judulJelajah } from "@/lib/jelajah-isi";

/**
 * Bentuk penyaring, pembacaan & penulisan alamat semuanya ada di
 * lib/discover.ts — SATU tempat yang dipakai bersama penyusun menu
 * (lib/nav-katalog.ts). Kalau nama parameternya ditulis ulang di sini, menu
 * bisa mengirim "?negara=" sementara halaman ini membaca nama lain, dan
 * tautannya mati tanpa pesan error.
 */

/** Alamat halaman ini beserta penyaringnya, siap diberikan ke router. */
function alamatDenganFilter(f: CatalogFilter): string {
  const query = tulisFilter(f);
  const path = window.location.pathname;
  return query ? `${path}?${query}` : path;
}

/**
 * Label pendek untuk judul halaman, mis. " — serial, sudah tamat".
 * Tanpa ini penonton yang datang dari menu melihat jumlah judul menyusut tanpa
 * tahu penyaring mana yang sedang bekerja.
 */
function keteranganFilter(f: CatalogFilter): string {
  const bagian: string[] = [];
  if (f.cat !== "Semua") bagian.push(`genre ${labelGenre(f.cat)}`);
  if (f.kind !== "all") bagian.push(f.kind === "movie" ? "film" : "serial");
  if (f.status !== "all")
    bagian.push(f.status === "completed" ? "sudah tamat" : "masih tayang");
  if (f.akses !== "all") bagian.push(f.akses === "koin" ? "pakai koin" : "gratis");
  if (f.sub !== "all") bagian.push("sub Indo");
  // labelNegara: alamatnya menyimpan nama asli OMDb ("China"), tapi yang
  // dibaca penonton harus bahasa Indonesia ("Cina").
  if (f.negara !== "all") bagian.push(labelNegara(f.negara));
  if (f.genre !== "all") bagian.push(`genre ${labelGenre(f.genre)}`);
  if (f.year !== "all") bagian.push(`tahun ${f.year}`);
  return bagian.length ? ` — ${bagian.join(", ")}` : "";
}

export default function DramaBrowser({
  dramas,
  /**
   * Video Playly untuk bagian hasil di bawah grid. Sebelum 2026-09-12 bagian
   * ini digambar app/discover/page.tsx SENDIRI, di luar komponen ini —
   * dipindah ke dalam supaya ia bisa ikut tersaring oleh kotak cari, yang
   * ketikannya cuma ada di sini. Kalau dibiarkan di luar, /discover punya DUA
   * bagian Playly begitu penonton mengetik.
   */
  playlyVideos = [],
}: {
  dramas: Drama[];
  playlyVideos?: PlaylyVideoPublik[];
}) {
  const searchParams = useSearchParams();
  const router = useRouter();

  const [filter, setFilter] = useState<CatalogFilter>(() => bacaFilter(searchParams));
  const genreTampil = filter.genre === "all" ? undefined : filter.genre;
  const hasilRef = useRef<HTMLDivElement>(null);

  /**
   * Tombol cari / Enter. Halaman ini menyaring langsung saat diketik, jadi
   * tombolnya tidak mengambil data apa pun — tugasnya MENGANTAR penonton ke
   * hasilnya, yang sering sudah di luar layar saat kursor masih di bar atas.
   *
   * Sampai 2026-10-16 `onSubmit` tidak dioper sama sekali di sini maupun di
   * /beranda, jadi menekan tombolnya benar-benar tidak melakukan apa pun.
   * Owner melaporkannya untuk /beranda; halaman ini punya cacat yang SAMA dan
   * ikut dibetulkan — menambal satu pemanggil saja akan meninggalkan yang
   * lain rusak dengan bentuk persis sama.
   */
  const lompatKeHasil = () => {
    hasilRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  /**
   * Sinkronkan penyaring tiap alamat berubah dari LUAR komponen ini: tombol
   * Back browser, dan tautan menu/pintasan yang menunjuk halaman ini juga.
   * Next.js tidak memasang ulang komponen untuk perpindahan di rute yang sama,
   * jadi tanpa ini menu akan mengubah alamat tapi grid-nya diam — persis
   * kegagalan senyap yang paling mungkin terjadi di fitur ini.
   */
  useEffect(() => {
    setFilter(bacaFilter(searchParams));
  }, [searchParams]);

  const menus = useMemo(
    () => buildNavMenus(dramas, playlyVideos),
    [dramas, playlyVideos],
  );

  /**
   * Indeks saran dirakit DI BROWSER, bukan dikirim server.
   *
   * Halaman ini sudah menerima katalog penuhnya sebagai prop untuk menggambar
   * grid, jadi merakit indeksnya di sini menambah NOL byte kiriman. Halaman
   * yang katalognya tidak ada di browser (mis. /beranda) merakitnya di server.
   * Fungsinya sama persis, jadi hasilnya tak bisa menyimpang.
   */
  const indeksSaran = useMemo(
    () => rakitIndeksSaran(dramas, playlyVideos),
    [dramas, playlyVideos],
  );

  /**
   * Ketikan pencarian & urutan sengaja TIDAK dihitung sebagai "filter aktif":
   * kotak cari punya tombol hapus sendiri, dan tombol "Hapus filter" yang ikut
   * mengosongkan ketikan terasa seperti kehilangan yang baru saja diketik.
   */
  const adaFilterAktif = useMemo(
    () =>
      (Object.keys(FILTER_KOSONG) as (keyof CatalogFilter)[]).some(
        (k) => k !== "q" && k !== "sort" && filter[k] !== FILTER_KOSONG[k],
      ),
    [filter],
  );

  const terapkan = useCallback(
    (ubahan: Partial<CatalogFilter>) => {
      const berikutnya = { ...filter, ...ubahan };
      setFilter(berikutnya);
      router.replace(alamatDenganFilter(berikutnya), { scroll: false });
    },
    [filter, router],
  );

  // Ketikan ditulis ke alamat setelah jeda singkat — kalau tiap huruf langsung
  // menulis alamat, riwayat browser penuh dan halaman tersendat.
  useEffect(() => {
    const t = setTimeout(() => {
      const dariUrl = bacaFilter(searchParams);
      if (dariUrl.q === filter.q) return;
      router.replace(alamatDenganFilter({ ...dariUrl, q: filter.q }), {
        scroll: false,
      });
    }, 250);
    return () => clearTimeout(t);
  }, [filter.q, searchParams, router]);

  const filtered = useMemo(
    () => filterAndSortDramas(dramas, filterOptions(filter)),
    [dramas, filter],
  );

  /**
   * Film yang cocok dengan penyaring yang SEDANG AKTIF — bukan cuma ketikan.
   *
   * KENAPA BERUBAH (owner 2026-10-31: "ketika klik genre misal komedi harus
   * muncul hasilnya jadi tidak monoton drama saja karena kita ada film"):
   * sampai hari ini baris ini hanya memakai `filter.q`, sehingga genre/negara/
   * tahun TIDAK pernah berlaku untuk film. Akibatnya dua-duanya salah
   * sekaligus — penonton yang mengklik "Anime" melihat halaman "0 judul"
   * padahal ada film beranimasi, DAN pesan di bawah menyebut "443 video cocok"
   * untuk genre apa pun, karena 443 itu jumlah SELURUH film.
   *
   * Urutannya: saring dulu dengan penyaring (lib/film-jelajah.ts), baru dengan
   * ketikan. `filterOptions(filter)` yang SAMA dipakai katalog drama di atas —
   * satu sumber kebenaran, jadi drama dan film mustahil menyaring dengan
   * aturan yang berbeda.
   */
  const videoPlayly = useMemo(
    () => cariVideoPlayly(saringFilm(playlyVideos, filterOptions(filter)), filter.q),
    [playlyVideos, filter],
  );

  /**
   * SATU daftar hasil, digambar di grid yang sama.
   *
   * 🎬 HANYA FILM sejak 2026-12-26 (owner: *"di menu Discover yang kamu
   * tampilkan cukup film saja ga usah kamu tampilkan film drama episode"*).
   *
   * Drama berepisode ikut HANYA saat penonton memilih Series. Pengecualian itu
   * WAJIB, bukan selera: seluruh menu atas situs bermuara ke halaman INI
   * (konstanta `TUJUAN`, lib/nav-katalog.ts:216), jadi membuang drama tanpa
   * syarat membuat menu "Series" menggambar halaman KOSONG — rusak tanpa satu
   * pun error, dan 40 drama jadi tak bisa ditemukan lewat menu mana pun.
   *
   * Pasangannya sudah ada di sisi film: `saringFilm` memulangkan daftar kosong
   * saat `kind === "series"` (lib/film-jelajah.ts:174). Jadi kedua jenis TAK
   * PERNAH tercampur — Series = drama saja, selain itu = film saja.
   *
   * SEJARAH yang masih berlaku (owner 2026-11-14): halaman ini dulu memisahkan
   * grid drama di atas dan "Film & Video Lainnya" di bawah, sehingga mengklik
   * genre terasa "halamannya sama" — grid atas sering cuma 0-1 judul sementara
   * ratusan film yang cocok duduk di bawah. Satu grid memperbaikinya, dan
   * bentuk kartunya memang sudah sama (poster 2:3).
   */
  const hasil = useMemo(
    () => [
      ...(dramaIkutDiJelajah(filter.kind)
        ? filtered.map((d) => ({ jenis: "drama" as const, id: d.id, drama: d }))
        : []),
      ...videoPlayly.map((v) => ({ jenis: "video" as const, id: v.id, video: v })),
    ],
    [filtered, videoPlayly, filter.kind],
  );

  /**
   * INFINITE SCROLL (2026-12-26, menggantikan pagination 2026-11-28):
   * tampil 50 dulu, lalu bertambah 50 tiap kali penanda di bawah grid
   * mendekati layar — sampai semua hasil habis.
   *
   * Yang tampil SELALU awal daftar (`slice(0, n)`), jadi film yang sudah
   * tampil tidak pernah hilang dan posisi gulir tidak disentuh — kartu baru
   * cuma menempel di bawah. Data seluruhnya sudah ada di prop, jadi
   * "memuat" di sini = menggambar lebih banyak, tanpa permintaan ke server.
   */
  const [jumlahTampil, setJumlahTampil] = useState(LANGKAH_MUAT);
  const hasilTampil = hasil.slice(0, jumlahTampil);
  const masihAda = jumlahTampil < hasil.length;
  const penandaRef = useRef<HTMLDivElement>(null);

  // Penyaring / kata kunci berubah -> mulai lagi dari 50 pertama. Tanpa ini
  // daftar baru langsung menggambar ratusan kartu warisan daftar lama.
  // `filter` aman jadi dependency: ia state, identitasnya hanya berubah saat
  // `setFilter` benar-benar dipanggil — bukan tiap render.
  useEffect(() => {
    setJumlahTampil(LANGKAH_MUAT);
  }, [filter]);

  // Dipicu saat penanda BENAR-BENAR masuk layar, lalu ditahan JEDA_MUAT_MS
  // supaya penanda sempat terlihat. Dipasang ulang tiap `jumlahTampil`
  // berubah: kalau layar tinggi sehingga penanda MASIH terlihat sesudah satu
  // tambahan, observer baru langsung melapor lagi dan berlanjut sampai habis.
  useEffect(() => {
    const penanda = penandaRef.current;
    if (!penanda || !masihAda) return;
    let jeda: ReturnType<typeof setTimeout> | undefined;
    const io = new IntersectionObserver(([entry]) => {
      clearTimeout(jeda);
      if (!entry.isIntersecting) return;
      jeda = setTimeout(
        () => setJumlahTampil((n) => jumlahSesudahMuat(n, hasil.length)),
        JEDA_MUAT_MS,
      );
    });
    io.observe(penanda);
    return () => {
      clearTimeout(jeda);
      io.disconnect();
    };
  }, [jumlahTampil, masihAda, hasil.length]);

  // Ketikan pencarian DIPERTAHANKAN — alasannya sama dengan `adaFilterAktif`.
  const resetFilters = () => terapkan({ ...FILTER_KOSONG, q: filter.q });

  /**
   * Alamat yang mewakili penyaring saat ini, dipakai strip untuk menyorot chip
   * yang sedang bekerja. Dirakit dari `tulisFilter` — BUKAN dari
   * `alamatDenganFilter`, yang membaca `window.location` dan karena itu tidak
   * bisa dipakai saat komponen ini dirender di server (mis. di tes).
   */
  const alamatAktif = useMemo(() => {
    const query = tulisFilter(filter);
    return query ? `/discover?${query}` : "/discover";
  }, [filter]);

  return (
    <>
      {/* Bar cari + strip genre: komponen yang SAMA dengan halaman depan &
          /beranda, supaya penonton tak merasa pindah situs. Yang beda cuma
          artinya — di sini genre menyaring grid di halaman ini juga, DAN
          ikut ditulis ke alamat URL (?cat=) supaya hasilnya bisa dibagikan. */}
      <SearchBar
        value={filter.q}
        onValueChange={(v) => setFilter((f) => ({ ...f, q: v }))}
        onSubmit={lompatKeHasil}
        /* Susunannya dipakai BERSAMA dengan kerangka pemuatan halaman ini
           (KerangkaKepalaKatalog) — lihat alasannya di chromeKatalog(). */
        chrome={chromeKatalog(menus)}
        className={KELAS_MENEMPEL_KEPALA}
        /* Tombol, seragam dengan seluruh situs (owner 2026-10-29: *"di bagian
           discover pun berlaku hal yang sama untuk search"*).

           ⚠️ `bukaAwal` WAJIB ikut. Ini halaman HASIL pencarian: kalau
           penonton tiba lewat `?q=naruto`, kata kunci itu harus TERLIHAT —
           tersembunyi di balik tombol, ia tak tahu apa yang sedang dicari dan
           tak bisa menyuntingnya. Jadi kotaknya terbuka sendiri HANYA saat
           memang ada kata kunci; tanpa itu tampilannya seragam dengan halaman
           lain. */
        /* ⚠️ TANPA tombol filter di bar atas — JANGAN dipasang lagi.
           Sempat ditambahkan 2026-11-23 (`filters={<FilterKatalog …/>}`) untuk
           menambal tab "Filter" di bar bawah yang mengantar ke halaman tanpa
           penyaring. Owner menolaknya di hari yang sama: *"saya tidak minta
           filter di atas"*. Penggantinya pop up "Filter Film" yang dibuka
           langsung dari bar bawah — lihat `FilterFilmPopup.tsx`. */
        modeTombol
        bukaAwal={Boolean(filter.q)}
        indeksSaran={indeksSaran}
        /* Seragam dengan KepalaBeranda & KerangkaKepalaKatalog.

           ⚠️ BATAS JUJUR (diukur 2026-11-07): di `modeTombol`, formnya BELUM
           tergambar sampai kotaknya dibuka — jadi ini BUKAN penyelamat untuk
           jendela sebelum JavaScript aktif, seperti yang berlaku di kotak cari
           biasa. Gunanya di sini dua: (a) begitu kotak terbuka, Enter tetap
           mencari walau JS belakangan gagal, dan (b) keempat pemakai SearchBar
           memakai prop yang sama — sebelumnya hanya KERANGKA pemuatan yang
           punya, sementara bar sungguhannya telanjang, dan perbedaan diam-diam
           seperti itulah yang membuat dua bar "sama" berperilaku beda. */
        action={TUJUAN_CARI}
        namaKolom="q"
      />
      {/* activeHref: chip yang alamatnya PERSIS sama dengan penyaring yang
          sedang berlaku akan disorot. Cocok karena tiap chip memasang satu
          penyaring saja — begitu penonton menambah penyaring lain lewat
          dropdown, sorotannya lepas dengan sendirinya, dan itu memang jujur. */}
      <StripKatalog items={STRIP_KATALOG} activeHref={alamatAktif} />

      {/* BADAN TERANG (owner 2026-11-05: "aku mau semua seragam backgroundnya
          jadi sama dengan beranda"). Bar cari & strip genre sengaja TETAP di
          luar: keduanya memang berwarna (merah + kuning) dan sudah seragam
          dengan beranda apa adanya.

          `min-h-screen` bukan hiasan: tanpa itu, hasil pencarian yang cuma
          beberapa judul meninggalkan pita HITAM di bawah halaman — latar
          <body> menembus dari belakang, dan hasilnya justru terbaca lebih
          belang daripada sebelum diseragamkan. */}
      <div className={cn(BADAN_SITUS, "min-h-screen")}>
      <div ref={hasilRef} className={cn(SHELL, "scroll-mt-32 pb-10")}>
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-800 terang:border-zinc-300 py-3">
          {/* Hitungannya menyebut DUA jenis sejak 2026-10-31 (owner: "tidak
              monoton drama saja karena kita ada film"). Sebelumnya judul ini
              hanya menghitung drama, sehingga halaman berbunyi "0 judul"
              padahal ada belasan film cocok tepat di bawahnya — terbaca
              seperti pencarian yang gagal. Bagian film hilang sendiri saat
              nol, supaya tidak ada "0 film" yang cuma menambah bacaan. */}
          <h1 className={`text-sm ${TEKS_SEKUNDER}`}>
            {/* Judulnya IKUT isi grid (2026-12-26): halaman ini kini film saja,
                kecuali saat Series dipilih. Judul tetap "Jelajah Drama & Film"
                akan berbohong — penonton membaca "Drama" lalu menggulir 747
                film tanpa menemukan satu pun drama.

                Tetap berawalan "Jelajah ..." dan BUKAN "Jelajah" polos: teks
                `>Jelajah<` dipakai penjaga tests/strip-katalog.test.ts untuk
                memastikan chip pintasan lama yang dibuang owner tidak kembali.
                Judul ini bukan chip itu, tapi menamainya persis sama membuat
                penjaga tersebut menyala tanpa ada yang salah — dan penjaga
                yang berbunyi palsu cepat dimatikan orang. */}
            <span className="font-bold text-white terang:text-zinc-900">{judulJelajah(filter.kind)}</span>{" "}
            &mdash;{" "}
            {/* SATU angka sejak 2026-11-14 (owner: "jangan dipisah antara
                drama dan film, kamu jadikan satu"). Sebelumnya berbunyi
                "1 drama · 123 film" di atas DUA daftar terpisah, dan hasil
                yang cocok paling banyak justru ada di daftar bawah yang
                mudah dikira bagian lain halaman. */}
            {hasil.length} judul
            {keteranganFilter(filter)}
            {filter.q ? ` untuk "${filter.q}"` : ""}
          </h1>
          {(adaFilterAktif || filter.q) && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={resetFilters}
              className={`h-8 gap-1 rounded-sm text-xs ${TEKS_SEKUNDER} hover:text-emas-300 terang:hover:text-zinc-900`}
            >
              <X className="size-3.5" />
              Hapus filter
            </Button>
          )}
        </div>

        {hasil.length === 0 ? (
          <div className="flex flex-col items-center gap-3 py-16 text-center">
            <Search className={`size-8 ${IKON_KOSONG}`} />
            <p className={`text-sm ${TEKS_SEKUNDER}`}>
              Tidak ada judul yang cocok.
            </p>
            {adaFilterAktif && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={resetFilters}
                className="rounded-sm border-zinc-700 terang:border-zinc-300 bg-transparent text-xs text-white terang:text-zinc-700 hover:border-amber-400 hover:text-amber-400 terang:hover:text-amber-700"
              >
                Hapus filter
              </Button>
            )}
          </div>
        ) : (
          <div className={GRID_CLASS}>
            {hasilTampil.map((item) =>
              item.jenis === "drama" ? (
                <CatalogCard key={`d-${item.id}`} drama={item.drama} genreTampil={genreTampil} />
              ) : (
                <KartuVideo
                  key={`v-${item.id}`}
                  video={item.video}
                  genreTampil={genreTampil}
                />
              ),
            )}
          </div>
        )}

        {/* Penanda ujung daftar: saat ia mendekati layar, 50 film
            berikutnya digambar. Teksnya juga memberi tahu penonton bahwa
            daftar masih berlanjut — bukan katalog yang habis. */}
        {masihAda && (
          <div
            ref={penandaRef}
            data-penanda-muat
            className={`flex items-center justify-center gap-2 py-8 text-sm ${TEKS_SEKUNDER}`}
          >
            <Loader2 className="size-4 animate-spin" aria-hidden="true" />
            Memuat film lainnya…
          </div>
        )}
      </div>
      </div>
    </>
  );
}
