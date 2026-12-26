import { Suspense, type ReactNode } from "react";
import type { Drama } from "@/lib/types";
import type { PlaylyVideoPublik } from "@/lib/playly-publik";
import type { KartuKatalog } from "@/lib/beranda-video";
import { susunFilmPopulerImdb } from "@/lib/film-imdb-populer";
import FeaturedRow from "./FeaturedRow";
import FooterSitus from "./FooterSitus";
import TabKatalog from "./TabKatalog";
import TabKatalogTampilan from "./TabKatalogTampilan";
import LayarindoMenawarkan, {
  JudulMenawarkan,
  TAHUN_KUALITAS_TERBAIK,
} from "./LayarindoMenawarkan";
import { rentangTahunTerbaru } from "@/lib/discover";
import { TAB_BAWAAN, type TabKey } from "@/lib/tab-katalog";
import { BADAN_SITUS, HERO_CARD_CLASS } from "./shell";

/**
 * Tab yang TOMBOLNYA dilepas dari baris atas di halaman depan & /beranda
 * (owner 2026-11-23: *"series terbaru, unggulan, update kamu hapus saja
 * karena sudah ada, biar bisa sejajar"*). Isinya TETAP tergambar sebagai
 * seksi di bawah, dan menu "Series" di bar atas tetap bisa membukanya lewat
 * /katalog?tab=… — itulah "sudah ada" yang owner maksud.
 *
 * ⚠️ DITULIS SEKALI di sini karena dipakai DUA tempat di berkas ini: isi
 * `<Suspense fallback>` dan versi browsernya. Kalau disalin, salah satu pasti
 * tertinggal saat diubah — dan akibatnya barisnya BERGANTI TOMBOL tepat saat
 * halaman selesai dimuat, yang terbaca seperti layar berkedip rusak.
 */
export const TAB_TANPA_TOMBOL: TabKey[] = [
  "terbaru",
  "unggulan",
  "update",
  // "rekomendasi" menyusul 2026-11-29 sore. Owner meminta klik "Rekomendasi"
  // memulangkan FILM SAJA; sebagai tombol TAB ia tak bisa melakukan itu —
  // tab cuma menaikkan seksi Rekomendasi ke atas, sementara seksi "Drama
  // Asia" di bawahnya TETAP memperlihatkan dracin. Jadi perannya diambil
  // alih chip bernama sama di `LayarindoMenawarkan` yang mendarat di
  // /discover?kind=movie. Tombol tabnya dilepas supaya tidak ada DUA tombol
  // bertulisan sama persis bersebelahan — itu terbaca seperti salah cetak.
  //
  // ⚠️ Yang dilepas CUMA TOMBOLNYA. Tab "rekomendasi" tetap hidup di
  // `daftarTab` & `parseTab`, seksinya tetap digambar di beranda, dan
  // `/katalog?tab=rekomendasi` tetap mendarat benar.
  "rekomendasi",
  // "terpopuler" menyusul 2026-11-23 putaran kedua: owner menyederetkan judul
  // + tiga chip dengan tombol tab, dan di kotak merah sketsanya ia SENGAJA
  // hanya melingkari REKOMENDASI & 2026 — TERPOPULER ditinggalkan karena chip
  // "Terpopuler" di sebelahnya sudah memakai nama yang sama. Dua tombol
  // bersebelahan bertulisan sama persis terbaca seperti salah cetak.
  //
  // ⚠️ TUJUANNYA TIDAK SAMA, dan ini perlu diketahui: chip "Terpopuler" pergi
  // ke /discover?sort=populer (halaman lain), sedangkan tab "TERPOPULER" dulu
  // membuka seksi di halaman ini. Seksinya SENDIRI tetap tergambar di bawah —
  // yang hilang cuma tombol pintasnya.
  "terpopuler",
  // "tahun" menyusul 2026-11-29. Chip "2026" sekarang digambar
  // `LayarindoMenawarkan` dari sumber yang ANDAL (film + drama); tombol tab
  // tahun harus dilepas, kalau tidak akan ada DUA tombol bertulisan "2026"
  // bersebelahan setiap kali halaman disegarkan dari database.
  //
  // ⚠️ Tombolnya saja. Tab "tahun" tetap hidup di `daftarTab` & `parseTab`,
  // dan `/katalog?tab=tahun` tetap mendarat benar.
  "tahun",
];

/**
 * BADAN BERSAMA halaman katalog utama — dipakai `/` (landing, untuk yang belum
 * login) DAN `/beranda` (sesudah login).
 *
 * KENAPA ADA (owner 2026-10-28: "tampilan beranda sama dengan landing page"):
 * sampai hari ini kedua halaman merakit susunannya SENDIRI-SENDIRI, dan diam-diam
 * jadi berbeda — `/` menggambar isi tiap tab sebagai seksi bertumpuk, sementara
 * `/beranda` memakai deret tab sebagai menu lalu menampilkan baris kategori.
 * Disamakan lewat komponen bersama, BUKAN dengan menyalin susunannya: dua salinan
 * pasti melenceng lagi begitu salah satunya diubah, dan itulah yang sudah terjadi.
 *
 * Yang BOLEH berbeda antar halaman dioper lewat prop — semuanya punya alasan:
 *   - `slotAtas`  : `/` memasang bar "Lanjutkan Menonton" (pintu Masuk/Daftar),
 *                   `/beranda` memasang baris "Lanjut Menonton" dari riwayat.
 *   - `basePath`  : tujuan klik tab. WAJIB beda, lihat peringatan di bawah.
 */
export default function BadanKatalog({
  dramas,
  heroItems,
  filmDiDepan,
  seriesTerbaru = [],
  filmSeksi = [],
  filmKatalog = filmSeksi,
  genres,
  basePath,
  heroHref,
  denganKaki = true,
  slotAtas,
}: {
  dramas: Drama[];
  /**
   * Isi baris hitam paling atas: campuran film, drama katalog, dan series
   * (lib/baris-atas.ts). Bentuk kartu campuran supaya film tidak dipaksa
   * jadi objek drama palsu.
   */
  heroItems: KartuKatalog[];
  /**
   * Film untuk seksi putih "Film Terbaru". Halaman pemanggil sudah
   * membuang film yang ada di baris hitam, supaya dua deretan tidak kembar.
   * Kosong = seksi tak digambar.
   */
  filmDiDepan: PlaylyVideoPublik[];
  /**
   * SERIAL dari penyedia luar, untuk seksi "Series Terbaru" (owner 2026-11-05).
   *
   * Terpisah dari `filmDiDepan` dan sudah dipisah+dipotong oleh halaman
   * pemanggil, bukan di sini: potongannya harus terjadi SESUDAH pemisahan,
   * kalau tidak seksi Film menyusut tiap ada serial di deretan teratas
   * (alasan lengkapnya di app/page.tsx).
   *
   * Bawaannya kosong supaya halaman yang belum mengirimnya tetap berlaku
   * apa adanya — seksi Series cuma berisi drama katalog, persis seperti dulu.
   */
  seriesTerbaru?: PlaylyVideoPublik[];
  /**
   * SELURUH film dari penyedia luar — sumber seksi "Top Bulan Ini" &
   * "Rekomendasi" (owner 2026-11-24). BEDA dari `filmDiDepan` yang sudah
   * dipotong 20 untuk seksi "Film Terbaru": memakai yang sama untuk
   * ketiganya membuat ketiga seksi menampilkan judul yang sama persis.
   */
  filmSeksi?: PlaylyVideoPublik[];
  filmKatalog?: PlaylyVideoPublik[];
  /** Daftar genre untuk kaki situs. */
  genres: string[];
  /**
   * Alamat dasar deret tab. Kosong = `/`.
   *
   * ⚠️ `/beranda` WAJIB mengisi `"/beranda"` dan JANGAN dibiarkan menunjuk `/`:
   * `app/components/RedirectIfAuthed.tsx` memantulkan penonton yang sudah login
   * dari `/` kembali ke `/beranda`, sehingga tabnya terlihat MATI — diklik, tak
   * terjadi apa-apa. Peringatan ini dipindahkan ke sini dari
   * `app/beranda/page.tsx` supaya ikut terbaca oleh pemakai komponen berikutnya.
   */
  basePath?: string;
  /** Tujuan tombol "Temukan tontonan favoritmu". */
  heroHref?: string;
  /**
   * Gambar kaki situs 4 kolom di bawah halaman. Bawaannya `true`.
   *
   * `/beranda` mematikannya atas permintaan owner (2026-10-28): di halaman yang
   * dibuka penonton yang SUDAH login, blok itu cuma memanjangkan halaman —
   * isinya (tentang situs, tautan jelajah, genre, disclaimer) berguna untuk
   * pengunjung baru yang mendarat di landing page, bukan untuk orang yang
   * memang datang untuk menonton.
   */
  denganKaki?: boolean;
  /** Diselipkan antara hero dan badan terang. */
  slotAtas?: ReactNode;
}) {
  // Ambil daftar utuh agar film tanpa poster dan judul di carousel atas tetap terjangkau.
  const filmPopuler = susunFilmPopulerImdb(filmKatalog, dramas);

  /**
   * Dua tahun rilis TERBARU di katalog, sebagai nilai penyaring ("2025-2026").
   * Dipakai chip "Kualitas Terbaik" (owner 2026-11-29: *"tahun 2026 sampai
   * 2025"*).
   *
   * Dihitung dari FILM dan DRAMA sekaligus, sebab halaman tujuan chip
   * (`/discover`) menampilkan keduanya — menghitungnya dari satu sisi saja
   * membuat sisi yang lain tersaring oleh jendela tahun yang bukan miliknya.
   *
   * ⚠️ DIHITUNG, bukan diketik tetap: chip yang membawa "2025-2026" mati-matian
   * akan jadi bohong sendiri begitu katalog berisi judul 2027, tanpa satu pun
   * error yang memberi tahu. Alasan lengkap di `rentangTahunTerbaru`.
   */
  const sumberTahun = [
    ...filmSeksi,
    ...filmDiDepan,
    ...seriesTerbaru,
    ...dramas,
  ];
  const tahunBaru = rentangTahunTerbaru(sumberTahun, TAHUN_KUALITAS_TERBAIK);
  /**
   * SATU tahun rilis terbaru ("2026") — isi chip terakhir di baris pintasan.
   *
   * 🪤 DIHITUNG DARI SUMBER YANG SAMA (film + drama), bukan dari katalog drama
   * saja — dan itu yang memperbaiki bug chip hilang-muncul. Chip tahun dulu
   * lahir sebagai tombol TAB lewat `tahunTerbaru(dramas)`; saat halaman
   * dibangun, katalog drama dibaca dari cadangan `data/dramas.json` yang
   * **0 dari 34** judulnya punya tahun, jadi chipnya tidak digambar — lalu
   * MUNCUL sendiri 60 detik kemudian saat halaman disegarkan dari database.
   * Film tahunnya lengkap, jadi dengan sumber gabungan ini chipnya stabil.
   */
  const tahunTeratas = rentangTahunTerbaru(sumberTahun, 1);

  return (
    <>
      {/* HERO — SATU baris poster unggulan berlatar HITAM (owner 2026-10-09).
          Latarnya gelap karena berada DI LUAR pembungkus tema-terang di bawah. */}
      <FeaturedRow
        items={heroItems}
        href={heroHref}
        cardClass={HERO_CARD_CLASS}
        panahSelalu
      />

      {/* SLOT ATAS — pengisinya yang membawa pemisahnya sendiri.
          Sejak 2026-10-29 kedua pengisi (`LanjutMenonton` di `/`, `PanelLipat`
          berisi `PersonalRows` di `/beranda`) sama-sama berbentuk bar lipat
          ber-`border-y`. Pembungkus tambahan di sini akan menumpuk dua garis
          sekaligus, jadi sengaja TIDAK ada.

          Owner sempat mencoba versi "dipisah tapi tetap terbuka" dan menolaknya
          — *"kalau dipisah masih terlihat sama"* — lalu memilih disembunyikan
          sampai diklik. */}
      {slotAtas}

      {/* BADAN TERANG — dari sini ke bawah berlatar putih-abu, di HP MAUPUN di
          layar komputer. Pembungkus inilah SATU-SATUNYA saklar tema terang
          (lihat @custom-variant terang di app/globals.css).

          ⚠️ Sempat dibuat GELAP khusus HP pada 2026-11-21 lewat
          `BADAN_SITUS_MD`; dikembalikan pada hari yang sama atas permintaan
          owner (*"cuma bagian atas yang diubah, sisanya kembalikan ke
          dramaku"*). Jangan digelapkan lagi tanpa permintaan baru. */}
      <div className={BADAN_SITUS}>
        {/* DERET TAB KATALOG (owner 2026-09-22, meniru situs katalog pembanding):
            TERBARU · SERIES UNGGULAN · SERIES UPDATE · TERPOPULER · REKOMENDASI ·
            <tahun>, plus tombol FILTER di ujung kanan. `seksiLengkap` membuat isi
            tiap tab digambar sebagai seksi bertumpuk, bukan sekadar menu.

            <Suspense> WAJIB: isinya membaca alamat lewat `useSearchParams()`, dan
            tanpa pembungkus ini `next build` GAGAL. Katalognya dioper sebagai prop
            (bukan dibaca ulang di browser) supaya halaman pemanggil TETAP statis —
            menaruh `searchParams` di halamannya akan memaksa Next membangun ulang
            seluruh halaman untuk tiap pengunjung dan `revalidate` jadi percuma.

            Isi fallback sengaja berbentuk SAMA (tab bawaan) supaya halaman tidak
            melompat saat bagian yang membaca alamat menyusul. */}
        <Suspense
          fallback={
            <TabKatalogTampilan
              dramas={dramas}
              tab={TAB_BAWAAN}
              semua={false}
              seksiLengkap
              tabDisembunyikan={TAB_TANPA_TOMBOL}
              slotBarisTab={<LayarindoMenawarkan tahunBaru={tahunBaru} tahunTeratas={tahunTeratas} />}
              slotJudulBaris={<JudulMenawarkan />}
              videos={filmDiDepan}
              videoSeries={seriesTerbaru}
              filmSeksi={filmSeksi}
              filmPopuler={filmPopuler}
              basePath={basePath}
            />
          }
        >
          <TabKatalog
            dramas={dramas}
            seksiLengkap
            tabDisembunyikan={TAB_TANPA_TOMBOL}
            slotBarisTab={<LayarindoMenawarkan tahunBaru={tahunBaru} tahunTeratas={tahunTeratas} />}
              slotJudulBaris={<JudulMenawarkan />}
            videos={filmDiDepan}
            videoSeries={seriesTerbaru}
              filmSeksi={filmSeksi}
            filmPopuler={filmPopuler}
            basePath={basePath}
          />
        </Suspense>
      </div>

      {/* KAKI SITUS — empat kolom (owner 2026-10-10). Sengaja tetap gelap,
          menutup halaman dengan warna yang sama seperti hero di atas.
          Dimatikan di /beranda sejak 2026-10-28 — lihat `denganKaki`. */}
      {denganKaki && <FooterSitus genres={genres} />}
    </>
  );
}
