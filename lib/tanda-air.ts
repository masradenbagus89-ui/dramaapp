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
 * Lebar logo mengikuti lebar VIDEO, dibatasi 100-150px (permintaan owner poin 4).
 *
 * ⚠️ Persennya sengaja relatif ke kotak induk, BUKAN ke lebar layar (`vw`).
 * Induknya adalah kotak seukuran gambar video yang benar-benar tampil, jadi di
 * laptop logo tidak melar 150px di atas video tegak yang cuma selebar kolom.
 *
 * KENAPA DUA KONSTANTA TAMPILAN INI TINGGAL DI BERKAS KONTRAK, bukan di
 * komponen pemutarnya: pratinjau di panel admin memakai keduanya juga. Kalau
 * angkanya ditulis dua kali, pratinjau yang dilihat owner perlahan menyimpang
 * dari yang dilihat penonton — dan pratinjau yang berbohong lebih buruk
 * daripada tidak ada pratinjau, karena owner menyetujui tampilan yang tidak
 * pernah tayang. Satu sumber = pratinjau TERBUKTI sama.
 */
export const LEBAR_LOGO_CSS = "clamp(100px, 28%, 150px)";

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
