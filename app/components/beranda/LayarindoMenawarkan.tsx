import Link from "next/link";
import { Award, CalendarDays, Flame, Sparkles, ThumbsUp } from "lucide-react";

import { SITE_NAME } from "@/lib/site";
import { cn } from "@/lib/utils";
import { CHIP_BARIS_DIAM, KELAS_CHIP_BARIS } from "./shell";

/**
 * Strip "Layarindo Menawarkan" — tiga pintasan cepat ke katalog, menggantikan
 * panel "Lanjutkan Menonton" di `/beranda` (owner 2026-11-23, dengan gambar
 * acuan: judul di tengah + tiga chip di bawahnya).
 *
 * ⚠️ APA YANG HILANG DARI /beranda, supaya tak ada yang mengira ini kelalaian:
 * panel lama berisi baris "Lanjut Menonton" — satu-satunya pintasan MENERUSKAN
 * episode yang tertinggal di tengah, dari halaman ini. Jalannya TIDAK putus:
 * `/history` tetap bisa dibuka dari menu akun di bar atas
 * (`MenuAkun.tsx` → TUJUAN_AKUN). Yang hilang cuma jalan pintasnya dari
 * beranda. Diperiksa sebelum ditukar, bukan sesudah.
 *
 * Panel lama itu juga sebagian besar KOSONG bagi pengunjung: akun penonton
 * dimatikan (`AKUN_PENONTON_ENABLED = false` di lib/saklar-fitur.ts), jadi
 * riwayatnya cuma yang tersimpan di perangkat masing-masing. Pengunjung baru
 * mengklik "Lanjutkan Menonton" lalu mendapat panel hampa — strip ini selalu
 * punya isi.
 *
 * KENAPA KOMPONEN SENDIRI, bukan ditulis di `app/beranda/page.tsx`: halaman
 * depan `/` punya slot yang sama dan suatu saat mungkin diminta memakai strip
 * ini juga (hari ini slot itu kosong karena akun penonton mati). Markup yang
 * ditulis langsung di halaman harus disalin saat itu, dan salinan pasti
 * menyimpang.
 *
 * SENGAJA tanpa "use client": isinya cuma tautan — nol state, nol hook. Jadi
 * ia nol JavaScript di browser dan tetap berfungsi penuh tanpa JS.
 */

/**
 * Ambang rating chip "Kualitas Terbaik" — nilai kunci alamat `?rating=`, yang
 * hanya mengenal "7" / "8" / "9" (`RatingKey` di lib/discover.ts).
 *
 * 7 dipilih dari pengukuran di kolam produksi 2026-11-29, bukan selera: dengan
 * batas dua tahun terbaru, rating ≥ 7 memulangkan **29 film** — cukup mengisi
 * halaman; ≥ 8 tinggal **3**, dan chip yang memulangkan 3 judul terbaca seperti
 * chip rusak.
 */
const AMBANG_RATING_KUALITAS = "7";

/** Berapa tahun rilis terakhir yang dihitung "baru" (owner: "2026 sampai 2025"). */
export const TAHUN_KUALITAS_TERBAIK = 2;

type Tawaran = {
  label: string;
  /**
   * Alamat tujuan. WAJIB benar-benar menyaring sesuatu: nilai `sort` dipakai
   * apa adanya oleh `parseSort` (lib/discover.ts), dan nilai yang tidak
   * dikenal diam-diam jatuh ke "relevance" — chip-nya akan terlihat bekerja
   * sambil menampilkan katalog apa adanya. Semua nilai di bawah dicocokkan ke
   * `SORT_OPTIONS` & `RATING_OPTIONS`, bukan ditebak.
   */
  href: string;
  Ikon: typeof Flame;
};

/**
 * Isi ketiga chip (owner 2026-11-29: *"yang saya kasih tulisan itu yang kamu
 * rubah"* — yang diminta berubah adalah HASIL KLIKNYA, bukan seksi di bawah).
 *
 * `tahunBaru` = nilai penyaring tahun untuk dua tahun rilis terbaru, mis.
 * "2025-2026", dihitung dari katalog oleh pemanggil (`BadanKatalog`). `null` =
 * katalognya tak punya tahun sama sekali → batas tahun dilepas, chipnya tetap
 * berisi. Lebih baik daftar yang lebih luas daripada chip yang memulangkan nol
 * judul.
 */
function daftarTawaran(
  tahunBaru: string | null,
  tahunTeratas: string | null,
): Tawaran[] {
  // Dirakit lewat URLSearchParams, bukan disambung sendiri dengan "?" dan "&":
  // satu tanda sambung yang salah menghasilkan alamat rusak yang gejalanya
  // cuma "chip diklik, hasilnya katalog apa adanya" — tanpa satu pun error.
  //
  // ⚠️ `kind: "movie"` IKUT DI SEMUA CHIP (owner 2026-11-29 sore, menunjuk
  // tangkapan layar: *"ketika saya klik update terbaru dracin nya ga usah
  // kamu masukan, terpopuler, rekomendasi sama dracin nya ga usah kamu
  // masukan juga cukup film2 saja"*).
  //
  // Memakai penyaring `kind` yang SUDAH ADA, bukan membangun yang baru:
  // `cocokKind` (lib/discover.ts) meloloskan drama hanya bila `kind ===
  // "movie"`, dan terukur di katalog produksi 2026-11-29 **nol dari 40** drama
  // punya penanda itu — jadi hasilnya persis "film saja". `saringFilm` pun
  // sudah mengenalnya (hanya `kind: "series"` yang mengosongkan daftar film).
  const alamat = (isi: Record<string, string>) =>
    `/discover?${new URLSearchParams({ ...isi, kind: "movie" }).toString()}`;

  return [
    {
      // Owner: *"film yang memiliki kualitas bagus, cerita menarik, dan rating
      // tinggi. tahun 2026 sampai 2025"*. Dari ketiganya hanya RATING yang
      // benar-benar ada sebagai data — "kualitas bagus" & "cerita menarik"
      // tidak tersimpan di mana pun, dan menebaknya dari durasi/genre sama
      // dengan mengaku menilai film yang tak pernah dinilai siapa pun (§2.2).
      // Jadi chip ini menyaring dua hal yang nyata: RATING dan TAHUN.
      label: "Kualitas Terbaik",
      href: alamat({
        sort: "rating",
        rating: AMBANG_RATING_KUALITAS,
        ...(tahunBaru ? { year: tahunBaru } : {}),
      }),
      Ikon: Award,
    },
    {
      // Owner: *"film seris yang paling terbaru. Semua genre boleh masuk"* —
      // jadi SENGAJA tanpa penyaring genre apa pun, cuma urutan.
      // "terbaru" = Terbaru Ditambah (urut masuk katalog, bukan tahun rilis).
      label: "Update Terbaru",
      href: alamat({ sort: "terbaru" }),
      Ikon: Sparkles,
    },
    {
      // Owner: *"paling banyak ditonton. Urutkan dari jumlah penonton
      // terbanyak"*. "populer" = Paling Banyak Ditonton.
      //
      // ❓ BATAS JUJUR: jumlah penonton hanya ada pada katalog DRAMA. Video
      // dari penyedia luar tidak mengirim angka penonton sama sekali, jadi
      // urutan ini nyata untuk drama dan tidak berlaku untuk film. Mengarang
      // peringkat film = mengaku menghitung yang tak pernah dihitung.
      label: "Terpopuler",
      href: alamat({ sort: "populer" }),
      Ikon: Flame,
    },
    {
      // Owner: *"film pilihan yang menarik untuk ditonton"*.
      //
      // ⚠️ PINDAH DARI TOMBOL TAB JADI CHIP (owner 2026-11-29 sore). Sebelumnya
      // "REKOMENDASI" adalah tombol tab yang menunjuk `/?tab=rekomendasi` —
      // ia TIDAK pindah halaman, cuma menaikkan seksi Rekomendasi ke atas
      // sementara seksi "Drama Asia" di bawahnya TETAP memperlihatkan dracin.
      // Dari layar owner itu terbaca sebagai "sudah diklik, dracin-nya masih
      // ada". Sebagai chip ia mendarat di daftar yang benar-benar film saja.
      //
      // Tombol tabnya dilepas lewat `TAB_TANPA_TOMBOL` (BadanKatalog.tsx) —
      // kalau tidak, ada DUA tombol bertulisan sama persis bersebelahan.
      // Tab-nya SENDIRI tetap hidup di `daftarTab`, jadi
      // `/katalog?tab=rekomendasi` tetap mendarat benar.
      //
      // Bedanya dengan "Kualitas Terbaik" yang juga urut rating: chip ini
      // TANPA batas tahun & tanpa ambang — ia "yang terbaik sepanjang masa",
      // sedangkan Kualitas Terbaik "yang bagus DAN baru".
      label: "Rekomendasi",
      href: alamat({ sort: "rating" }),
      Ikon: ThumbsUp,
    },
    // Chip TAHUN TERBARU (mis. "2026") — owner 2026-11-29 menandai kotak
    // kosong tepat di sebelah "Rekomendasi" dan meminta chip itu ada di sana.
    //
    // 🪤 CHIP INI DULU ADA TAPI HILANG-MUNCUL SENDIRI, dan itu bug yang baru
    // ketahuan hari ini. Ia dulu lahir sebagai TOMBOL TAB dari `daftarTab`,
    // yang hanya menambahkan tab tahun kalau `tahunTerbaru(dramas)` menemukan
    // tahun 4-angka di katalog DRAMA. Saat halaman dibangun, katalog dibaca
    // dari berkas cadangan `data/dramas.json` — dan di sana **0 dari 34**
    // judul punya tahun. Jadi: HTML hasil build nol chip tahun, lalu chipnya
    // MUNCUL sendiri sesudah halaman disegarkan dari database 60 detik
    // kemudian. Nol error, cuma tombol yang kadang ada kadang tidak.
    //
    // Sekarang tahunnya dihitung dari sumber yang sama dengan chip lain —
    // FILM + drama (lihat `BadanKatalog`) — dan film tahunnya lengkap, jadi
    // chipnya stabil di kedua keadaan. Tombol tab tahunnya dilepas lewat
    // `TAB_TANPA_TOMBOL`; kalau tidak, sesudah penyegaran akan ada DUA tombol
    // bertulisan "2026" bersebelahan.
    ...(tahunTeratas
      ? [
          {
            label: tahunTeratas,
            href: alamat({ year: tahunTeratas }),
            Ikon: CalendarDays,
          },
        ]
      : []),
  ];
}

/** Id judul — dipakai `aria-labelledby` pada kisi chip di TabKatalogTampilan. */
export const ID_JUDUL_TAWARAN = "judul-tawaran";

/**
 * JUDUL strip, DI TENGAH dan di BARIS SENDIRI (owner 2026-11-24:
 * *"ubah layarindo menawarkan, letakan ditengah"*).
 *
 * ⚠️ INI MEMBATALKAN permintaan owner 2026-11-23 (*"judul + chip disederetkan
 * jadi satu baris"*, commit `e2b4edb`) — dan itu DISENGAJA, bukan kemunduran
 * yang terlewat. Jangan "kembalikan" ke sebaris karena menemukan catatan lama
 * itu; yang berlaku permintaan yang lebih baru.
 *
 * Dipisah dari chipnya supaya kelima chip (tiga dari sini + REKOMENDASI &
 * <tahun> dari deret tab) bisa jadi anak LANGSUNG satu kisi — itulah yang
 * membuat lebarnya bisa benar-benar seragam. Lihat `slotJudulBaris` dan
 * `slotBarisTab` di TabKatalogTampilan.tsx.
 */
export function JudulMenawarkan() {
  return (
    /* DIAPIT GARIS kiri-kanan (owner 2026-11-24, menunjuk gambar acuan:
       *"jadikan layarindo di antara garis"*). Garisnya `flex-1` supaya
       panjangnya mengikuti sisa ruang — judul tetap di tengah di lebar layar
       berapa pun, tanpa satu pun angka lebar yang harus disetel per layar.

       Garisnya `<span>` kosong ber-`aria-hidden`, BUKAN `<hr>`: ini hiasan,
       dan `<hr>` berarti "pergantian topik" bagi pembaca layar — ia akan
       mengumumkan dua pemisah yang tidak ada artinya di sini. */
    <div className="mb-2 flex items-center gap-3">
      <span className="h-px flex-1 bg-emas-700/45" aria-hidden="true" />
      <h2
        id={ID_JUDUL_TAWARAN}
        className="shrink-0 text-center text-sm font-bold text-white"
      >
        {SITE_NAME} Menawarkan
      </h2>
      <span className="h-px flex-1 bg-emas-700/45" aria-hidden="true" />
    </div>
  );
}

/**
 * TIGA CHIP PINTASAN — sengaja TANPA pembungkus apa pun (Fragment).
 *
 * Pembungkus `<div>`/`<ul>` yang dulu ada DIHAPUS 2026-11-24: selama chip-chip
 * ini bersarang di dalam pembungkusnya sendiri, mereka membungkus baris
 * terpisah dari REKOMENDASI & <tahun> — dan itu yang terlihat owner sebagai
 * "tidak seragam". Sebagai anak langsung kisi, kelimanya mendapat kolom yang
 * sama persis.
 *
 * Nama kelompoknya untuk pembaca layar tidak hilang: `role="group"` +
 * `aria-labelledby` pindah ke kisinya di TabKatalogTampilan.tsx.
 */
export default function LayarindoMenawarkan({
  /**
   * Dua tahun rilis terbaru sebagai nilai penyaring ("2025-2026"), dihitung
   * dari katalog oleh pemanggil. Bawaannya `null` supaya pemanggil lama tetap
   * berlaku apa adanya — chipnya cuma kehilangan batas tahunnya, tidak rusak.
   */
  tahunBaru = null,
  /**
   * SATU tahun rilis terbaru (mis. "2026") — isi chip terakhir. `null` =
   * katalognya tak punya tahun sama sekali → chipnya tidak digambar, bukan
   * digambar kosong.
   */
  tahunTeratas = null,
}: {
  tahunBaru?: string | null;
  tahunTeratas?: string | null;
}) {
  return (
    <>
      {daftarTawaran(tahunBaru, tahunTeratas).map(({ label, href, Ikon }) => (
        <Link key={href} href={href} className={cn(KELAS_CHIP_BARIS, CHIP_BARIS_DIAM)}>
          <Ikon className="size-3.5 shrink-0" aria-hidden="true" />
          {label}
        </Link>
      ))}
    </>
  );
}
