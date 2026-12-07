// KONTRAK TANDA AIR (watermark) — satu-satunya tempat yang menentukan bentuk
// setelannya + aturan URL logo yang sah.
//
// KENAPA berkas ini NOL dependency (tak satu pun `import`): ia dipakai komponen
// browser (`app/components/player/TandaAirLayarindo.tsx`) MAUPUN route server
// (`app/api/tanda-air`, `app/api/admin/tanda-air`) dan `lib/store.ts`. Menambah
// import `next/server` atau `node:fs` di sini akan menarik kode server masuk ke
// bundle browser. Alasan & pola yang sama dengan `lib/saklar-fitur.ts`.
//
// KENAPA ATURAN URL DITARUH DI SINI, bukan di route-nya: panel admin memeriksa
// URL saat owner mengetik (supaya salahnya ketahuan sebelum menekan Simpan) dan
// server memeriksanya lagi sebelum menulis ke database. Dua pemeriksaan, SATU
// aturan — kalau ditulis dua kali, keduanya pasti menyimpang dan yang di server
// (satu-satunya yang benar-benar menjaga) bukan yang dilihat owner.

/** Setelan tanda air yang disimpan di database. Bukan rahasia, bukan per-pengguna. */
export type SetelanTandaAir = {
  /** `false` = tidak ada logo di atas video, untuk SEMUA penonton. */
  aktif: boolean;
  /** Kosong = pakai logo Layarindo bawaan. Lihat `urlLogoTerpakai`. */
  urlLogo: string;
};

/**
 * Logo bawaan: PNG BERLATAR TRANSPARAN.
 *
 * ⚠️ Jangan ganti ke `logo-layarindo-ikon.svg` — berkas itu punya
 * `<rect fill="url(#emas)">` yang menutupi seluruh kanvas (ia ikon aplikasi),
 * jadi ditempel di atas video ia menjadi kotak oranye pekat, bukan tanda air.
 * Dijaga `tests/tanda-air-pemutar.test.ts`.
 */
export const URL_LOGO_BAWAAN = "/logo-layarindo.png";

/**
 * Keadaan saat setelannya BELUM PERNAH diisi owner.
 *
 * `aktif: true` adalah keputusan owner 2026-12-07 lewat popup ("tombol dulu,
 * rilis sekaligus" — tanda air menyala sejak menit pertama rilis).
 *
 * ⚠️ Jangan dibaca sebagai "kalau ragu, nyalakan". Keadaan "setelan tidak bisa
 * DIBACA sama sekali" (database mati, jaringan putus) adalah hal yang BERBEDA
 * dan di situ jawabannya tidak menggambar apa pun — lihat komentar gagal-AMAN
 * di `app/components/player/TandaAirLayarindo.tsx`.
 */
export const SETELAN_TANDA_AIR_BAWAAN: SetelanTandaAir = {
  aktif: true,
  urlLogo: "",
};

/** Alamat logo yang benar-benar dipasang: isian owner, atau logo bawaan kalau kosong. */
export function urlLogoTerpakai(setelan: SetelanTandaAir): string {
  return setelan.urlLogo.trim() || URL_LOGO_BAWAAN;
}

/**
 * UKURAN LOGO — tiga angka di bawah, lalu dirakit jadi satu nilai CSS.
 *
 * Lebarnya mengikuti lebar VIDEO, bukan lebar layar: persennya relatif ke kotak
 * induk, jadi di laptop logo tidak melar di atas video tegak yang cuma selebar
 * kolom.
 *
 * ⚠️ DIPERKECIL 2026-12-07 atas laporan owner ("ketika tes di layar HP logonya
 * terlihat besar"). Nilai lama `clamp(100px, 28%, 150px)` membuat logo memakan
 * proporsi yang JAUH BERBEDA antara HP dan laptop, dan itulah akar keluhannya —
 * bukan sekadar "kebesaran". Diukur sendiri lewat CDP di produksi, bukan dikira:
 *
 *   layar 360 → kotak video 360px → logo 100,8px = 28,0%
 *   layar 390 → kotak video 390px → logo 109,2px = 28,0%
 *   layar 768 → kotak video 705px → logo 150px   = 21,3%
 *   layar 1280 → kotak video 897px → logo 150px  = 16,7%
 *
 * Batas atas 150px hanya menggigit di layar besar, jadi di HP persennya jalan
 * penuh. Owner melihat versi laptop (16,7%) lebih dulu TANPA keberatan dan baru
 * mengeluh saat melihat HP (28%) — jadi angka yang dituju bukan karangan:
 * samakan semua layar ke proporsi yang sudah diterima itu.
 *
 * Sesudah perubahan (dihitung dari lebar kotak yang sama):
 *   layar 360 → 64px = 17,8%  ·  390 → 64,4px = 16,5%  ·  412 → 68px = 16,5%
 *   layar 768 → 116,3px = 16,5%  ·  1280 → 148px = 16,5%  ·  1920 → 150px = 16,4%
 *
 * Batas bawah 64px sengaja DIPERTAHANKAN (bukan persen murni): di bawah itu
 * tulisan "Layarindo" berhenti terbaca dan tanda airnya kehilangan gunanya
 * sebagai penanda merek. Ia hanya menggigit di HP lebih sempit dari ~388px.
 */
export const LEBAR_LOGO_MIN_PX = 64;
export const LEBAR_LOGO_PERSEN = 16.5;
export const LEBAR_LOGO_MAKS_PX = 150;

/** Nilai CSS-nya dirakit dari ketiga angka di atas supaya tak bisa menyimpang. */
export const LEBAR_LOGO_CSS = `clamp(${LEBAR_LOGO_MIN_PX}px, ${LEBAR_LOGO_PERSEN}%, ${LEBAR_LOGO_MAKS_PX}px)`;

/**
 * Lebar logo (piksel) untuk kotak video selebar `lebarKotakPx` — tiruan `clamp`
 * di atas, dipakai TES supaya proporsinya bisa dikunci angka.
 *
 * KENAPA DIHITUNG DARI KONSTANTA YANG SAMA, bukan ditulis ulang: kalau tes
 * menyalin angkanya sendiri, mengubah ukuran logo tetap membuat tes hijau dan
 * penjaganya jadi hiasan.
 */
export function lebarLogoUntuk(lebarKotakPx: number): number {
  const ideal = (lebarKotakPx * LEBAR_LOGO_PERSEN) / 100;
  return Math.min(Math.max(ideal, LEBAR_LOGO_MIN_PX), LEBAR_LOGO_MAKS_PX);
}

/**
 * Kepekatan logo. Cukup pudar supaya tidak merebut perhatian dari filmnya, masih
 * cukup pekat untuk terbaca. Bayangan tipis menemaninya karena logo terang akan
 * hilang di adegan yang terang — bayangan itu yang menjaganya tetap terbaca di
 * latar apa pun tanpa perlu kotak gelap di belakangnya.
 */
export const KELAS_TAMPILAN_LOGO =
  "opacity-70 drop-shadow-[0_1px_3px_rgba(0,0,0,0.85)]";

/**
 * Batas panjang URL. Bukan soal estetika: nilainya ditulis ke dokumen database
 * dan dikirim ke setiap penonton, jadi teks sepanjang novel di kolom ini
 * membebani semua orang tanpa ada gunanya. 2.000 karakter jauh di atas URL
 * terpanjang yang masuk akal.
 */
export const MAKS_PANJANG_URL_LOGO = 2000;

export type HasilPeriksaUrl =
  | { ok: true; nilai: string }
  | { ok: false; alasan: string };

/**
 * Periksa URL logo dari owner. Ditulis sebagai DAFTAR YANG BOLEH (allowlist):
 * hanya `https://…` dan berkas di situs sendiri (`/nama.png`) yang lolos,
 * sisanya ditolak dengan alasan bahasa awam.
 *
 * KENAPA allowlist, bukan daftar larangan: daftar larangan selalu ketinggalan
 * satu bentuk yang belum terpikir, dan bentuk yang lolos itu gagal SENYAP —
 * logonya cuma tidak muncul, tanpa pesan apa pun di layar owner.
 *
 * KENAPA `http://` DITOLAK padahal alamatnya mungkin benar: situs ini berjalan
 * di `https`, dan browser modern memblokir (atau memaksa-upgrade lalu gagal)
 * gambar `http` di halaman `https` — "mixed content". Akibatnya logo tak muncul
 * TANPA satu pun pesan error, dan owner akan menyimpulkan tombolnya rusak.
 * Menolaknya di sini menukar kegagalan senyap dengan kalimat yang bisa dibaca.
 */
export function periksaUrlLogo(teks: string): HasilPeriksaUrl {
  const nilai = teks.trim();

  // Kosong itu SAH dan artinya "pakai logo bawaan" — bukan "matikan logo".
  // Mematikan logo adalah saklar `aktif`; dua perintah berbeda jangan ditumpuk
  // di satu kolom, karena owner yang mengosongkan kolom demi mematikan logo
  // akan melihat logo Layarindo kembali dan mengira setelannya tidak tersimpan.
  if (!nilai) return { ok: true, nilai: "" };

  if (nilai.length > MAKS_PANJANG_URL_LOGO) {
    return {
      ok: false,
      alasan: `Alamat logo terlalu panjang (maksimal ${MAKS_PANJANG_URL_LOGO} karakter).`,
    };
  }

  // Spasi di tengah = hampir selalu alamat yang tersalin separuh atau dua
  // alamat yang tertempel menyatu. Ditolak lebih awal supaya pesannya tepat.
  if (/\s/.test(nilai)) {
    return {
      ok: false,
      alasan: "Alamat logo tidak boleh memuat spasi. Tempel ulang alamatnya.",
    };
  }

  // Berkas di situs sendiri, mis. /logo-layarindo.png
  if (nilai.startsWith("/")) {
    // `//contoh.com/x.png` BUKAN path lokal — browser membacanya sebagai
    // "pakai skema halaman ini" lalu pergi ke domain lain. Begitu pula `/\`.
    if (nilai.startsWith("//") || nilai.startsWith("/\\")) {
      return {
        ok: false,
        alasan:
          "Alamat dari situs lain harus ditulis lengkap dengan https:// di depannya.",
      };
    }
    return { ok: true, nilai };
  }

  if (nilai.toLowerCase().startsWith("http://")) {
    return {
      ok: false,
      alasan:
        "Alamat http:// akan diblokir browser karena situs ini https. Pakai https:// (biasanya alamat yang sama tinggal ditambah huruf s).",
    };
  }

  if (nilai.toLowerCase().startsWith("https://")) {
    // Harus ada nama domain sesudah `https://`, kalau tidak ia bukan alamat.
    const sisa = nilai.slice("https://".length);
    if (!sisa || sisa.startsWith("/")) {
      return { ok: false, alasan: "Alamat https:// belum memuat nama domain." };
    }
    return { ok: true, nilai };
  }

  return {
    ok: false,
    alasan:
      "Alamat logo harus diawali https:// (gambar dari internet) atau / (berkas di situs ini, mis. /logo-layarindo.png).",
  };
}

/**
 * Rapikan nilai mentah dari database/JSON menjadi setelan yang bentuknya pasti.
 *
 * KENAPA PERLU: isi dokumen database bertipe `jsonb` — bentuknya tidak dijamin
 * siapa pun. Dokumen yang separuh terisi (mis. ada `aktif` tapi `urlLogo`
 * hilang) tanpa fungsi ini menjadi `undefined` yang menyeberang ke komponen,
 * lalu `undefined.trim()` meledak DI DALAM pemutar — tanda air yang rusak
 * menjatuhkan halaman nonton. Di sini tiap field jatuh ke bawaannya
 * sendiri-sendiri, jadi dokumen separuh rusak tetap menghasilkan setelan utuh.
 *
 * ⚠️ URL yang tak lolos `periksaUrlLogo` DIBUANG (kembali ke logo bawaan),
 * bukan diteruskan. Alasannya: nilai itu mungkin ditulis versi kode lama atau
 * disunting langsung di database, dan meneruskannya ke `<img src>` berarti
 * aturan di atas bisa dilewati sepenuhnya lewat jalur belakang.
 */
export function rapikanSetelanTandaAir(nilai: unknown): SetelanTandaAir {
  if (!nilai || typeof nilai !== "object") return { ...SETELAN_TANDA_AIR_BAWAAN };

  const mentah = nilai as { aktif?: unknown; urlLogo?: unknown };

  // Sengaja HARUS boolean asli: teks "false" bernilai benar di JavaScript, jadi
  // menerimanya akan MENYALAKAN logo yang justru diminta mati.
  const aktif =
    typeof mentah.aktif === "boolean"
      ? mentah.aktif
      : SETELAN_TANDA_AIR_BAWAAN.aktif;

  const urlMentah = typeof mentah.urlLogo === "string" ? mentah.urlLogo : "";
  const periksa = periksaUrlLogo(urlMentah);

  return { aktif, urlLogo: periksa.ok ? periksa.nilai : "" };
}

/**
 * Rasio kotak pemutar FILM saat tidak layar penuh: `aspect-video` = 16/9
 * (`app/components/player/PlaylyPlayer.tsx:504`).
 *
 * ⚠️ Angka ini HARUS ikut berubah kalau kelas kotak pemutar diganti. Dijaga
 * `tests/tanda-air-setelan.test.ts`.
 */
export const RASIO_KOTAK_FILM = 16 / 9;

/** Jarak logo dari tepi GAMBAR video, dalam piksel (permintaan owner: 15-20px). */
export const JARAK_TEPI_LOGO_PX = 16;

export type OffsetTandaAir = {
  /** Lebar pita hitam KIRI, dalam persen dari lebar kotak pemutar. */
  kiriPersen: number;
  /** Tinggi pita hitam ATAS, dalam persen dari tinggi kotak pemutar. */
  atasPersen: number;
};

/**
 * Hitung lebar PITA HITAM (letterbox) di dalam kotak pemutar, supaya tanda air
 * bisa dipasang di tepi GAMBAR VIDEO — bukan di tepi kotaknya.
 *
 * MASALAH YANG DIPERBAIKI (dilaporkan owner 2026-12-07 lewat tangkapan layar,
 * sesudah rilis `3dd2cf3`): kotak pemutar film dipatok 16:9 sementara videonya
 * dipasang `object-contain` — gambar ditampilkan UTUH, jadi film yang lebih
 * lebar dari 16:9 (umumnya 2:1 atau 2.39:1 di bioskop) menyisakan pita hitam di
 * atas & bawah. Logo yang dipasang 16px dari tepi KOTAK mendarat di pita itu.
 *
 * KENAPA ITU BUKAN SEKADAR SOAL RAPI: tanda air gunanya ikut terbawa saat
 * videonya direkam ulang. Logo yang duduk di pita hitam cukup dipotong bersama
 * pitanya, dan rekamannya jadi bersih tanpa penanda — fiturnya terlihat jalan
 * tapi tidak mengerjakan tugas aslinya.
 *
 * KENAPA PERSEN, BUKAN PIKSEL: ukuran kotak pemutar tak perlu diukur sama
 * sekali. Rasio kotaknya sudah diketahui (16:9 di luar layar penuh, ukuran
 * layar saat layar penuh), jadi lebar pita bisa dihitung murni dari
 * perbandingan — tanpa `ResizeObserver`, tanpa menunggu tata letak selesai,
 * dan hasilnya tetap benar saat jendela diubah ukurannya.
 *
 * Pemutar DRAMA (`FeedPlayer`) tidak memakai ini dan memang tidak perlu:
 * panggungnya sudah disesuaikan ke rasio videonya sendiri lewat
 * `maxWidth: calc(100dvh * videoRatio)` (`app/components/FeedPlayer.tsx:851`),
 * jadi di sana tepi kotak SUDAH sama dengan tepi gambar.
 *
 * @param ukuranAsli  Resolusi berkas video. Sebelum metadata dimuat keduanya 0.
 * @param rasioKotak  Lebar/tinggi kotak pemutar.
 * @param isiPenuh    `true` kalau video dipasang `object-cover` (memenuhi kotak,
 *                    tepinya dipotong) — di situ tidak ada pita hitam sama sekali.
 */
export function hitungOffsetTandaAir(
  ukuranAsli: { lebar: number; tinggi: number },
  rasioKotak: number,
  isiPenuh: boolean,
): OffsetTandaAir {
  const NOL: OffsetTandaAir = { kiriPersen: 0, atasPersen: 0 };

  // `object-cover` memenuhi seluruh kotak: nol pita hitam.
  if (isiPenuh) return NOL;

  // Resolusi belum diketahui (metadata belum dimuat), atau rasio kotak tak
  // masuk akal (ukuran layar masih 0 saat baru masuk layar penuh). Jatuh ke
  // perilaku lama — logo di tepi kotak. Itu pilihan yang AMAN: salah sedikit
  // posisinya jauh lebih ringan daripada `NaN%` yang membuat logo lenyap atau
  // melayang di luar layar.
  if (
    !Number.isFinite(rasioKotak) ||
    rasioKotak <= 0 ||
    ukuranAsli.lebar <= 0 ||
    ukuranAsli.tinggi <= 0
  ) {
    return NOL;
  }

  const rasioVideo = ukuranAsli.lebar / ukuranAsli.tinggi;

  // Video lebih LEBAR dari kotak → lebarnya mentok, sisa ruang jadi pita
  // atas & bawah.
  if (rasioVideo > rasioKotak) {
    return { kiriPersen: 0, atasPersen: ((1 - rasioKotak / rasioVideo) / 2) * 100 };
  }

  // Video lebih TINGGI dari kotak → tingginya mentok, sisa ruang jadi pita
  // kiri & kanan.
  if (rasioVideo < rasioKotak) {
    return { kiriPersen: ((1 - rasioVideo / rasioKotak) / 2) * 100, atasPersen: 0 };
  }

  return NOL;
}
