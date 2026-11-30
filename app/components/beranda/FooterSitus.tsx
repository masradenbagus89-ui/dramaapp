import Link from "next/link";
import { SITE_NAME } from "@/lib/site";
import { labelGenre } from "@/lib/genre";

/**
 * Kaki situs halaman depan — empat kolom: tentang, jelajahi, genre populer,
 * dan disclaimer (owner 2026-10-10, mencontoh situs katalog pembanding).
 *
 * Menggantikan kaki lama yang isinya cuma satu baris "© 2026 DramaKu ·
 * Prototype". Fungsinya bukan hiasan: penonton yang sudah menggulir sampai
 * dasar halaman kehabisan jalan, dan daftar tautan di sini mengembalikannya ke
 * katalog alih-alih menutup tab.
 *
 * Latarnya SENGAJA tetap gelap. Ia berada DI LUAR pembungkus `tema-terang`
 * milik badan halaman (app/page.tsx), jadi halaman ditutup dengan warna yang
 * sama seperti hero di puncaknya.
 *
 * Komponen SERVER tanpa state: isinya tautan statis + daftar genre yang
 * dihitung halaman. Tak ada alasan mengirimkan JavaScript apa pun untuk ini.
 */

/**
 * Berapa genre yang dipajang. Lebih dari ini kolomnya jadi daftar panjang yang
 * justru menenggelamkan tiga kolom lain; sisanya tetap terjangkau lewat tombol
 * FILTER dan /discover.
 */
const MAKS_GENRE = 6;

/**
 * Tahun di baris hak cipta. Ditulis TETAP, bukan `new Date().getFullYear()`:
 * halaman ini disimpan hasil render-nya (`revalidate = 60`), jadi angka yang
 * dihitung saat build akan membeku di tahun itu juga — tapi dengan tampilan
 * seolah-olah selalu benar. Lebih jujur satu angka yang jelas terlihat kalau
 * basi daripada angka yang salah diam-diam tiap pergantian tahun.
 */
const TAHUN_RILIS = 2026;

/**
 * Isi kolom "Jelajahi". Ditulis sebagai data, bukan deretan <li> di markup,
 * supaya menambah/menghapus satu tautan tidak menyentuh tata letaknya sama
 * sekali — dan supaya alamatnya bisa dibaca sekali pandang saat ada halaman
 * yang pindah alamat.
 */
const TAUTAN_JELAJAHI: { label: string; href: string }[] = [
  { label: "Beranda", href: "/" },
  { label: "Film & Video", href: "/film" },
  { label: "Series Update", href: "/katalog?tab=update" },
  { label: "Terpopuler", href: "/katalog?tab=terpopuler" },
  { label: "Rekomendasi", href: "/katalog?tab=rekomendasi" },
  { label: "Cari & Saring", href: "/discover" },
];

/**
 * Kelas satu tautan di kolom kaki situs.
 *
 * `min-h-11` (±44px) hanya berlaku di HP: itu batas target sentuh yang masih
 * nyaman ditekan jari (skills/a11y). Di layar lebar penunjuknya mouse yang
 * jauh lebih presisi, jadi daftarnya dirapatkan — kalau tidak, empat kolom
 * kaki situs saja sudah setinggi satu layar penuh.
 */
const KELAS_TAUTAN =
  "flex min-h-11 items-center text-zinc-400 transition-colors hover:text-emas-400 md:min-h-0 md:py-1";

/**
 * Paragraf kolom "Tentang" untuk halaman yang TIDAK mengirim keterangannya
 * sendiri (landing `/` dan katalog). Ditarik keluar dari markup supaya
 * kalimatnya bisa disunting tanpa menyentuh tata letak — dan supaya ada tempat
 * mencatat kenapa ia berbunyi begini.
 *
 * Ditulis ulang 2026-11-30 atas permintaan owner. Kalimat lama membuka dengan
 * "katalog nonton drama China", padahal isi situs sekarang condong ke FILM —
 * jadi paragraf penutup halaman menjanjikan sesuatu yang bukan lagi daya tarik
 * utamanya.
 *
 * Frasa "Nonton Film Online Subtitle Indonesia" sengaja ditulis UTUH dan apa
 * adanya: itu rangkaian kata yang diketik orang di mesin pencari, jadi
 * memperhalusnya jadi kalimat yang lebih enak dibaca ("tontonan film
 * berbahasa Indonesia") justru membuang gunanya.
 *
 * Drama & serial TETAP disebut, bukan dihapus. Katalognya memang masih memuat
 * keduanya — kolom "Series Update" tepat di sebelah paragraf ini mengantar ke
 * sana. Kalimat yang menjanjikan "cuma film" akan berbohong pada pengunjung
 * yang mendarat di tab Series.
 */
const TENTANG_SITUS = `${SITE_NAME} adalah tempat Nonton Film Online Subtitle Indonesia — gratis, langsung diputar di HP maupun komputer, tanpa aplikasi tambahan. Koleksinya mulai dari film layar lebar, film pendek, sampai serial dan drama yang masih berjalan: aksi, romantis, horor, komedi, dan genre lainnya. Semua dilengkapi pencarian dan penyaring genre di satu tempat.`;

export default function FooterSitus({
  genres,
  tentang,
}: {
  genres: string[];
  /**
   * Isi kolom pertama, menggantikan keterangan situs yang umum.
   *
   * Dipakai halaman FILM (owner 2026-10-29, mencontoh kaki situs pembanding):
   * di sana kolom pertama memuat keterangan JUDUL YANG SEDANG DIBUKA, bukan
   * keterangan situs — jadi tiap halaman menutup dengan teks yang benar-benar
   * berkaitan dengan isinya, dan mesin pencari membaca kalimat berbeda di tiap
   * halaman alih-alih paragraf yang sama persis berulang kali.
   *
   * Kosong = perilaku lama: keterangan situs yang umum (dipakai landing `/`).
   */
  tentang?: { judul: string; teks: string };
}) {
  const genrePopuler = genres.slice(0, MAKS_GENRE);

  return (
    <footer className="border-t border-gelap-700 bg-gelap-950">
      <div className="shell-wide mx-auto px-4 py-10 md:px-6">
        <div className="grid gap-8 text-sm sm:grid-cols-2 lg:grid-cols-4">
          {/* ---- 1. Tentang ---- */}
          <section>
            <JudulKolom>
              {tentang ? tentang.judul : `Tentang ${SITE_NAME}`}
            </JudulKolom>
            <p className="mt-3 leading-relaxed text-zinc-400">
              {tentang ? tentang.teks : TENTANG_SITUS}
            </p>
          </section>

          {/* ---- 2. Jelajahi ---- */}
          <nav aria-label="Jelajahi">
            <JudulKolom>Jelajahi</JudulKolom>
            <ul className="mt-2">
              {TAUTAN_JELAJAHI.map((t) => (
                <li key={t.href}>
                  <Link href={t.href} className={KELAS_TAUTAN}>
                    {t.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* ---- 3. Genre populer ----
                 Dihitung dari katalog NYATA, bukan daftar genre tetap: genre
                 kosong yang diklik memulangkan halaman hampa, dan itu terbaca
                 seperti situs rusak. Katalog belum berisi apa pun -> kolomnya
                 tidak digambar sama sekali, bukan dipajang kosong. */}
          {genrePopuler.length > 0 && (
            <nav aria-label="Genre populer">
              <JudulKolom>Genre Populer</JudulKolom>
              <ul className="mt-2">
                {genrePopuler.map((g) => (
                  <li key={g}>
                    <Link
                      href={`/discover?cat=${encodeURIComponent(g)}`}
                      className={KELAS_TAUTAN}
                    >
                      {labelGenre(g)}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          )}

          {/* ---- 4. Disclaimer ----
                 Sengaja TIDAK memuat klaim hukum yang belum diperiksa owner
                 (mis. "kami tidak menyimpan berkas video"). Yang ditulis di
                 sini hanya yang terbukti dari cara situs ini bekerja: video
                 ditayangkan lewat penyedia pihak ketiga. Owner tinggal
                 menyunting paragraf ini kalau perlu kalimat resmi. */}
          <section>
            <JudulKolom>Disclaimer</JudulKolom>
            <p className="mt-3 leading-relaxed text-zinc-400">
              {SITE_NAME} menayangkan video dari penyedia pihak ketiga. Hak
              cipta tiap judul, sampul, dan cuplikan tetap milik pemiliknya
              masing-masing. Situs ini dipakai untuk keperluan hiburan dan
              katalog.
            </p>
          </section>
        </div>

        <div className="mt-8 flex flex-col items-center gap-2 border-t border-gelap-700 pt-5 text-center text-xs text-zinc-500">
          <p>
            © {TAHUN_RILIS} {SITE_NAME}. Seluruh hak cipta judul ada pada
            pemiliknya.
          </p>

          {/* JALAN MASUK PENGELOLA — dipasang 2026-10-29 sesudah owner melapor
              *"login daftar khusus viewer saja yang dihilangkan, kenapa admin
              juga ikut nggak ada, gimana aku edit dashboard-ku"*.

              KESALAHAN YANG DIPERBAIKI: saat tombol Masuk/Daftar dijeda untuk
              penonton, SELURUH tautan ke /login ikut hilang — termasuk jalan
              owner sendiri ke panel admin. Halamannya tidak pernah dihapus
              (tes "halaman /login & /daftar TETAP hidup" selalu hijau), tapi
              satu-satunya cara mencapainya jadi mengetik alamat manual. Itu
              keputusan yang diambil AI sendiri tanpa menanyakan owner, dan
              merepotkan orang yang justru paling sering memakainya.

              ⚠️ Menampilkan tautan ini TIDAK melemahkan keamanan apa pun —
              `skills/auth/SKILL.md`: *"menyembunyikan tombol di layar BUKAN
              kontrol izin"*. Penjagaan yang sesungguhnya tetap di server:
              halaman login meminta password, punya pembatas laju percobaan,
              dan /admin digerbangi cookie sesi admin bertanda tangan. Yang
              berubah cuma: pengelola tak perlu lagi menghafal alamat.

              SENGAJA TIDAK digerbangi `AKUN_PENONTON_ENABLED`: justru saat
              saklar itu MATI-lah tautan ini paling dibutuhkan. */}
          <p>
            <Link
              href="/login"
              className="text-zinc-500 underline-offset-2 transition-colors hover:text-emas-400 hover:underline"
            >
              Masuk sebagai pengelola
            </Link>
          </p>
        </div>
      </div>
    </footer>
  );
}

/** Judul kolom — bergaris bawah pendek, pola yang sama di keempat kolom. */
function JudulKolom({ children }: { children: React.ReactNode }) {
  return (
    <h2 className="relative pb-2 text-sm font-bold uppercase tracking-wide text-white">
      {children}
      <span
        aria-hidden="true"
        className="absolute bottom-0 left-0 h-0.5 w-10 bg-emas-400"
      />
    </h2>
  );
}
