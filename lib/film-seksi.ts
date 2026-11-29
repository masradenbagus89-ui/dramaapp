// Isi baris-baris FILM di halaman depan, dari SATU kolam bersama.
//
// Owner 2026-11-24: *"nonton bareng, rekomendasi kamu isi dengan film saja
// jangan drama lagi"*. Sejak itu beranda punya beberapa seksi film berturut-turut
// — dan beberapa seksi yang menarik dari satu daftar yang sama adalah cara paling
// mudah membuat beranda terbaca rusak tanpa satu pun error muncul.
//
// Per owner 2026-11-29 seksi filmnya: **Kualitas Terbaik** (paling atas) ·
// **Update Terbaru** · **Rekomendasi**. Masing-masing WAJIB memakai aturan
// pemilihan yang berbeda — lihat tiap fungsi di bawah untuk "siapa dapat apa".
//
// Dua kerusakan senyap yang sudah TERUKUR terjadi saat ketiga seksi menarik
// langsung dari daftar film mentah (diukur di server lokal 2026-11-24, build
// sebelum berkas ini ada):
//   • 11 dari 20 kartu seksi itu TANPA sampul — kotak hitam berjejer,
//     karena daftar mentah ikut memuat film yang belum punya thumbnail.
//   • 9 dari 20 judulnya SAMA dengan baris poster paling atas — persis keluhan
//     owner 2026-11-17 yang dulu melahirkan `filmDiLuarBarisAtas`.
//
// Makanya aturan pemilihannya ditaruh di berkas sendiri, bukan di dalam JSX:
// di sini ia bisa diuji tanpa browser, dan satu tempat memegang jawaban "baris
// mana dapat film mana".
//
// Yang MENYIAPKAN kolamnya = `siapkanTampilanDepan` di lib/baris-atas.ts
// (`filmSeksi`): film bersampul saja, judul baris atas sudah dibuang, urutan
// tahun rilis terbaru di depan. Berkas ini TIDAK menyaring ulang — ia cuma
// memilih potongan.

import { parseRating } from "./format";

/** Pembulatan permintaan jumlah kartu; nilai aneh (NaN, negatif) jadi 0. */
function batasWajar(jumlah: number): number {
  return Number.isFinite(jumlah) ? Math.max(0, Math.floor(jumlah)) : 0;
}

/**
 * Film untuk seksi "Top Bulan Ini" — JENDELA KEDUA kolam, bukan yang pertama.
 *
 * Kenapa bukan dari depan: seksi "Film Terbaru" di bawahnya mengambil jendela
 * PERTAMA. Kalau keduanya mengambil dari depan, satu layar beranda menampilkan
 * dua puluh judul yang sama dua kali.
 *
 * Kenapa yang mengalah "Top Bulan Ini", bukan "Film Terbaru": nama + keterangan
 * di layar seksi Film Terbaru BERJANJI tahun rilis terbaru lebih dulu. Menggeser
 * seksi itu ke jendela kedua membuat janji di layarnya jadi bohong. "Nonton
 * Bulan Ini" tidak menjanjikan apa pun soal tahun, jadi ia yang pindah.
 *
 * Kolam lebih pendek dari satu jendela (penyedia luar sepi atau sedang mati) →
 * jatuh ke jendela pertama. Judul terulang satu baris masih jauh lebih baik
 * daripada lubang kosong di seksi paling atas beranda. Jendela kedua yang ADA
 * tapi pendek dibiarkan pendek apa adanya — barisnya tetap jujur berisi "film
 * selain yang terbaru", dan memaksanya penuh hanya bisa dengan mengambil ulang
 * judul yang sudah tampil di bawahnya.
 */
export function filmSeksiTopBulanIni<F>(kolam: F[], jumlah: number): F[] {
  const batas = batasWajar(jumlah);
  if (batas === 0) return [];
  const jendelaKedua = kolam.slice(batas, batas * 2);
  return jendelaKedua.length > 0 ? jendelaKedua : kolam.slice(0, batas);
}

/**
 * Film untuk seksi "Rekomendasi" — rating tertinggi lebih dulu.
 *
 * Mengurut, bukan menggeser jendela: "rekomendasi" sejak awal berarti yang
 * dinilai paling bagus (tab dengan nama sama di /katalog juga begitu). Film
 * bagus yang kebetulan juga baru BOLEH muncul di dua seksi — itu benar, bukan
 * pengulangan yang keliru. Terukur 2026-11-24: nol judul yang sama dengan seksi
 * Film Terbaru, sebab film ber-rating tinggi di katalog ini kebanyakan lama.
 *
 * Rating kosong = 0 (lihat `parseRating`), jadi film yang belum dikaitkan admin
 * ke drama jatuh ke ekor — bukan hilang. Urutan aslinya (tahun) tetap jadi
 * pemutus untuk rating yang sama, karena `Array.sort` di V8 stabil.
 *
 * Salinan dulu (`[...kolam]`): `sort` mengubah array di tempat, dan kolamnya
 * dipakai bersama dua seksi lain yang bergantung pada urutan tahun.
 *
 * ⚠️ `kecuali` WAJIB diisi sejak seksi "Kualitas Terbaik" ada (owner
 * 2026-11-29). Kedua seksi mengurut rating dari SATU kolam, jadi tanpa
 * pengecualian ini judul teratas pasti muncul di keduanya — terukur di
 * produksi hari itu: **3 dari 20** kartu Rekomendasi juga ada di Kualitas
 * Terbaik (*Contamination*, *Dhurandhar*, *Kantara - A Legend: Chapter 1*).
 * Dua baris kembar bersebelahan terbaca seperti halaman rusak, dan rusaknya
 * SENYAP: nol error, cuma owner yang menyimpulkan tak ada yang berubah.
 *
 * Bawaannya kosong supaya pemanggil & tes lama tetap berlaku apa adanya.
 */
export function filmSeksiRekomendasi<F extends { id?: string; rating?: string | null }>(
  kolam: F[],
  jumlah: number,
  kecuali: ReadonlySet<string> = new Set(),
): F[] {
  const batas = batasWajar(jumlah);
  if (batas === 0) return [];
  const tersedia = kecuali.size
    ? kolam.filter((v) => !(v.id !== undefined && kecuali.has(v.id)))
    : kolam;
  return [...tersedia]
    .sort((a, b) => parseRating(b.rating ?? undefined) - parseRating(a.rating ?? undefined))
    .slice(0, batas);
}

// ------------------------------------------------- seksi Kualitas Terbaik ---
// Owner 2026-11-29: *"KUALITAS TERBAIK — Tampilkan isi film nya yang memiliki
// kualitas bagus, cerita menarik, dan rating tinggi. tahun 2026 sampai 2025"*.
//
// ❓ BATAS JUJUR yang sudah disampaikan ke owner: dari tiga hal yang ia sebut,
// hanya RATING yang benar-benar ada sebagai data. "Kualitas bagus" dan "cerita
// menarik" tidak terukur oleh mesin mana pun di project ini — tidak ada kolom
// yang menyimpannya, dan menebaknya dari durasi/genre sama dengan mengaku
// menilai film yang tak pernah dinilai siapa pun (§2.2). Jadi seksi ini
// menyaring dua hal yang nyata: TAHUN RILIS dan RATING.

/**
 * Ambang rating untuk masuk seksi "Kualitas Terbaik".
 *
 * Kenapa 7,0 dan bukan angka lain — DIUKUR di kolam produksi 2026-11-29 (623
 * film bersampul), bukan ditebak:
 *   - rating ≥ 7 + dua tahun terbaru → **29 film**; seksi butuh 20, jadi masih
 *     bersisa 9 judul sebagai cadangan.
 *   - rating ≥ 7,5 → tinggal **11 film** → barisnya bolong separuh.
 *   - rating ≥ 6,5 → 50 film, cukup, tapi mulai memasukkan film yang ratingnya
 *     di bawah rata-rata situs film mana pun; nama seksinya jadi kurang jujur.
 *
 * Lebih tinggi dari `AMBANG_RATING_BARIS_ATAS` (6,0 di lib/baris-atas.ts) dengan
 * sengaja: baris atas menjanjikan "film terbaru", seksi ini menjanjikan
 * "kualitas terbaik" — janji yang lebih berat butuh ambang yang lebih berat.
 */
export const AMBANG_RATING_KUALITAS = 7.0;

/**
 * Berapa tahun rilis terakhir yang dihitung "baru" untuk seksi ini.
 *
 * 2 = owner meminta "tahun 2026 sampai 2025". ⚠️ Yang disimpan ANGKA JUMLAHNYA,
 * bukan "2025" dan "2026" yang diketik tetap — tahunnya dihitung dari kolam
 * (lihat `tahunTerbaruKolam`). Alasannya persis peringatan yang sudah ada di
 * `tahunTerbaru` (lib/tab-katalog.ts): nama/batas tahun yang diketik tetap akan
 * menjadi bohong sendiri begitu katalog berisi judul tahun berikutnya, dan tak
 * ada satu pun error yang memberi tahu.
 */
export const JUMLAH_TAHUN_KUALITAS = 2;

/**
 * Tahun rilis sebagai angka, dari teks bebas katalog.
 *
 * Mengambil kelompok 4 angka PERTAMA, bukan menuntut teksnya persis 4 angka.
 * Alasannya terukur di produksi 2026-11-29: sembilan film menyimpan RENTANG
 * ("2025–", "2024–2027", "2014–2026"). Pembacaan yang menuntut 4 angka persis
 * membuang kesembilan judul itu diam-diam, dan yang tahun awalnya 2025 justru
 * yang paling berhak masuk seksi ini.
 */
function tahunAngka(nilai: string | null | undefined): number | null {
  const cocok = /\d{4}/.exec(nilai ?? "");
  return cocok ? Number(cocok[0]) : null;
}

/**
 * `berapa` tahun rilis TERBARU yang benar-benar ADA di kolam.
 *
 * ⚠️ Mengambil tahun-tahun TERATAS yang ada isinya, BUKAN "tahun tertinggi
 * dikurangi 1". Bedanya baru terasa saat ada satu judul yang tahunnya salah
 * ketik: dengan pengurangan, satu film bertahun 2030 menggeser jendela ke
 * 2029-2030 dan seksinya tinggal 1 kartu — baris paling atas beranda yang
 * praktis kosong, tanpa satu pun error. Dengan cara ini jendelanya jadi
 * {2030, 2026} dan seksinya tetap berisi 80+ film.
 */
export function tahunTerbaruKolam(
  kolam: readonly { year?: string | null }[],
  berapa: number,
): ReadonlySet<number> {
  const batas = batasWajar(berapa);
  if (batas === 0) return new Set();
  const adaIsinya = new Set<number>();
  for (const v of kolam) {
    const th = tahunAngka(v.year);
    if (th !== null) adaIsinya.add(th);
  }
  return new Set([...adaIsinya].sort((a, b) => b - a).slice(0, batas));
}

/**
 * Film untuk seksi "Kualitas Terbaik" — dua tahun rilis terbaru, rating di atas
 * ambang, urut rating tertinggi lebih dulu.
 *
 * GENRE SENGAJA TIDAK DISARING, walau owner menyebut Action/Comedy/Romance.
 * Diukur 2026-11-29 sebelum diputuskan: menyaring keras ketiga genre itu
 * menyisakan **17 kartu** dari 20 yang dibutuhkan, DAN yang terbuang justru dua
 * film ber-rating tertinggi di kolam — *Contamination* (8,6 · Horror) dan
 * *Dhurandhar* (8,2 · Crime). Seksi bernama "Kualitas Terbaik" yang membuang
 * film terbaiknya sendiri bukan yang diminta owner. Daftar genre itu dibaca
 * sebagai contoh variasi yang diharapkan, bukan daftar tertutup.
 *
 * JARING PENGAMAN BERLAPIS, dan masing-masing cuma menyala saat lapis di
 * atasnya menghasilkan NOL — bukan saat hasilnya "kurang dari 20":
 *   1. dua tahun terbaru + ambang rating (yang diminta owner);
 *   2. nol? → dua tahun terbaru, ambang dilepas (kolom rating belum terisi);
 *   3. masih nol? → rating tertinggi apa pun tahunnya (kolam sedang sepi).
 * Barisnya BOLEH lebih pendek dari 20 dan itu dibiarkan apa adanya: 17 kartu
 * yang benar-benar berkualitas lebih jujur daripada 20 kartu yang 3 di antaranya
 * dipaksa masuk. Yang tidak boleh cuma satu — baris PALING ATAS beranda kosong,
 * sebab itu membuat seluruh halaman terbaca rusak.
 *
 * ⚠️ `kecuali` = judul yang sudah dipakai seksi "Update Terbaru" tepat di
 * BAWAHNYA, dan mengisinya itu WAJIB. Dua seksi ini BERSEBELAHAN dan menarik
 * dari satu kolam, jadi tanpa pengecualian ini mereka bisa kembar total —
 * bukan dugaan: di data contoh `tests/film-seksi.test.ts` (tahun seragam,
 * rating menurun seiring urutan) keduanya menghasilkan **20 judul yang sama
 * persis**. Di kolam produksi 2026-11-29 kebetulan nol kembar, tapi kebetulan
 * bukan jaminan — dan dua baris identik yang menempel terbaca seperti halaman
 * rusak, tanpa satu pun error.
 *
 * Kenapa yang MENGALAH seksi ini, bukan "Update Terbaru": diukur di produksi
 * hari itu, NOL dari 20 judul pilihan seksi ini berada di 20 teratas kolam —
 * jadi pengecualian ini hari ini nol biaya. Sebaliknya, memaksa "Update
 * Terbaru" melepas judulnya akan membuang film yang PALING baru dari seksi
 * yang namanya justru menjanjikan itu.
 */
export function filmSeksiKualitasTerbaik<
  F extends { id?: string; year?: string | null; rating?: string | null },
>(kolam: F[], jumlah: number, kecuali: ReadonlySet<string> = new Set()): F[] {
  const batas = batasWajar(jumlah);
  if (batas === 0) return [];

  const tersedia = kecuali.size
    ? kolam.filter((v) => !(v.id !== undefined && kecuali.has(v.id)))
    : kolam;
  // Jendela tahun dihitung dari kolam UTUH, bukan dari `tersedia`: kalau
  // seluruh film tahun terbaru kebetulan sudah dipakai seksi di bawah,
  // menghitungnya dari sisa akan menggeser jendela ke tahun yang lebih tua dan
  // seksi ini diam-diam berhenti menjadi "dua tahun terbaru".
  const tahunBaru = tahunTerbaruKolam(kolam, JUMLAH_TAHUN_KUALITAS);
  const terbaru = tersedia.filter((v) => {
    const th = tahunAngka(v.year);
    return th !== null && tahunBaru.has(th);
  });
  const urutRating = (daftar: F[]) =>
    [...daftar].sort(
      (a, b) => parseRating(b.rating ?? undefined) - parseRating(a.rating ?? undefined),
    );

  const lolosAmbang = terbaru.filter(
    (v) => parseRating(v.rating ?? undefined) >= AMBANG_RATING_KUALITAS,
  );
  if (lolosAmbang.length) return urutRating(lolosAmbang).slice(0, batas);
  if (terbaru.length) return urutRating(terbaru).slice(0, batas);
  // Lapis terakhir memakai `tersedia`, bukan `kolam`: jaring pengaman ini ada
  // supaya barisnya tidak kosong, bukan supaya ia boleh mengulang seksi
  // tetangganya.
  return urutRating(tersedia).slice(0, batas);
}
