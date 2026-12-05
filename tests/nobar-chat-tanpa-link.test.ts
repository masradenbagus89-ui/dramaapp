// Penjaga penyaring link di LIVE CHAT Nonton Bareng (owner 2026-12-05:
// *"pastikan di live chatnya tidak ada yang bisa kirim link"*).
//
// DUA ARAH, dan arah kedua yang lebih penting:
//   1. Link memang terblokir.
//   2. Pesan WAJAR tidak ikut terblokir. Penyaring yang kelewat galak merusak
//      lebih banyak daripada yang diperbaikinya: penonton yang pesannya ditolak
//      tanpa sebab yang masuk akal berhenti memakai chat sama sekali, dan tak
//      ada satu pun error yang muncul untuk memberi tahu kita.
//
// Kasus di blok "harus LOLOS" bukan karangan — semuanya bentuk yang benar-benar
// diketik orang Indonesia di chat: rating berkoma, jam, kalimat berakhir titik
// lalu lanjut kata, dan salah ketik spasi yang hilang sesudah titik.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { mengandungLink, rapikanNama } from "../nobar-server/src/kontrak";

describe("mengandungLink — yang HARUS diblokir", () => {
  const contoh = [
    ["alamat lengkap", "cek https://contoh.com/film ya"],
    ["tanpa https", "http://bit.ly/abc123"],
    ["skema lain", "ftp://server-rahasia/berkas"],
    ["diawali www", "buka www.google.com dong"],
    ["domain polos", "nonton gratis di netflix.com"],
    ["pemendek Telegram", "gabung t.me/grupnya"],
    ["pemendek WhatsApp", "chat wa.me/628123456789"],
    ["pemendek YouTube", "youtu.be/dQw4w9WgXcQ"],
    ["HURUF BESAR", "SITUSKU.COM SEKARANG"],
    ["domain murah", "promo di judi-online.xyz"],
    ["alamat IP mentah", "sambung ke 192.168.1.100 ya"],
    // Tiga ini LOLOS pada percobaan pertama (diukur 2026-12-05, bukan dugaan)
    // — akhiran domain murah yang belum masuk daftar. Dikunci di sini supaya
    // tidak diam-diam terbuka lagi kalau daftarnya kelak dirapikan.
    ["akhiran murah .space", "nonton di situsku.space"],
    ["akhiran murah .website", "buka web.website ya"],
    ["akhiran murah .fyi", "cek ini.fyi"],
    // Jaring kedua: akhiran APA PUN asal diikuti garis miring. Daftar tertutup
    // mustahil memuat ribuan akhiran yang ada; begitu ada path, maksudnya jelas.
    ["akhiran tak dikenal tapi berpath", "promo di situsku.apapunaneh/diskon"],
  ];
  for (const [nama, teks] of contoh) {
    it(nama, () => expect(mengandungLink(teks)).toBe(true));
  }
});

describe("mengandungLink — penyamaran yang lazim dipakai penembus penyaring", () => {
  // Tanpa blok ini, penyaringnya cuma menahan orang yang tidak berusaha.
  const contoh = [
    ["kurung (dot)", "google(dot)com"],
    ["kurung siku titik", "bit[.]ly/spam"],
    ["kurawal titik Indonesia", "situs{titik}com"],
    ["kata dot berspasi", "buka bit dot ly slash abc"],
    ["kata titik berspasi", "situsku titik com"],
  ];
  for (const [nama, teks] of contoh) {
    it(nama, () => expect(mengandungLink(teks)).toBe(true));
  }
});

describe("mengandungLink — UJI-BALIK: pesan wajar WAJIB lolos", () => {
  const contoh = [
    ["rating berkoma", "film ini 8.5/10 sih menurutku"],
    ["judul bernomor", "Spider-Man 2.0 lebih bagus"],
    ["jam", "mulai jam 19.30 ya semua"],
    ["kalimat berakhir titik lalu kata", "Beres. Id kamu apa?"],
    ["titik lalu kata pendek lain", "Udah selesai. Co coba lagi deh"],
    ["kata 'titik' dalam kalimat biasa", "sampai titik ini ceritanya bagus"],
    ["salah ketik spasi hilang", "oke.nanti aku nyusul"],
    ["titik berulang", "wkwkwk...lucu banget sih"],
    ["kalimat polos", "halo semua, filmnya seru!"],
    ["angka versi", "pakai versi 1.2.3 yang baru"],
    // Penjaga khusus jaring-berpath: akhirannya wajib HURUF, jadi angka
    // berpembagi tidak boleh ikut tertangkap.
    ["jam dengan garis miring", "mulai jam 19.30/sesi ya"],
    ["rating dengan garis miring", "nilainya 8.5/10 menurutku"],
  ];
  for (const [nama, teks] of contoh) {
    it(nama, () => expect(mengandungLink(teks)).toBe(false));
  }
});

describe("penegakan ADA DI SERVER, bukan cuma di browser", () => {
  // Inti keamanannya. Penyaring yang hidup hanya di ChatNobar.tsx bisa
  // dilewati siapa pun yang membuka DevTools dan memanggil socket.emit
  // sendiri — dan kalau itu terjadi, tidak ada gejala apa pun di layar kita.
  // Tes nobar-server/test/ TIDAK ikut dijalankan gerbang pra-rilis (vitest
  // cuma memuat tests/), jadi penjaga inilah yang menahan baris itu.
  const server = () => readFileSync("nobar-server/src/server.ts", "utf-8");

  it("handler chat memanggil mengandungLink SEBELUM pesan disimpan & disiarkan", () => {
    const isi = server();
    const iHandler = isi.indexOf('pada(EVENT.chat');
    expect(iHandler).toBeGreaterThan(-1);

    const iSaring = isi.indexOf("mengandungLink(teks)", iHandler);
    const iSimpan = isi.indexOf("simpanPesan", iHandler);
    expect(iSaring).toBeGreaterThan(-1);
    expect(iSimpan).toBeGreaterThan(-1);
    // Urutannya yang menentukan: menyaring SESUDAH menyimpan berarti pesannya
    // sudah terlanjur masuk database dan tersiar ke penonton lain.
    expect(iSaring).toBeLessThan(iSimpan);
  });

  it("mengandungLink diimpor dari kontrak bersama, bukan disalin ulang di server", () => {
    // Disalin ulang = dua aturan yang pelan-pelan menyimpang, dan cermin di
    // browser mulai memberi jawaban berbeda dari penegaknya.
    expect(server()).toMatch(/^\s*mengandungLink,$/m);
  });
});

describe("NAMA peserta ikut disaring — kalau tidak, penyaring chat bisa dilewati", () => {
  // Celah yang hampir terlewat: nama pengirim tergambar di SETIAP pesan chat
  // dan di daftar penonton. Masuk Room dengan nama "bit.ly/spam" membuat
  // link-nya terpampang berulang kali — lebih sering daripada satu pesan biasa,
  // dan penyaring chat tidak pernah tersentuh sama sekali.
  it("menolak nama yang memuat link", () => {
    expect(rapikanNama("bit.ly/spam")).toBeNull();
    expect(rapikanNama("www.judi.xyz")).toBeNull();
    expect(rapikanNama("situs(dot)com")).toBeNull();
  });

  it("UJI-BALIK: nama orang biasa tetap diterima", () => {
    // Tanpa pasangan ini, tes di atas sama saja dengan rapikanNama yang
    // menolak SEMUA nama — dan tak seorang pun bisa masuk Room.
    expect(rapikanNama("Mas radenbagus89")).toBe("Mas radenbagus89");
    expect(rapikanNama("Budi")).toBe("Budi");
    expect(rapikanNama("Siti N.")).toBe("Siti N.");
  });

  it("aturan lama tidak ikut hilang: terlalu panjang & pembalik arah teks tetap ditolak", () => {
    // rapikanNama dipakai 6 tempat; menambah satu aturan tidak boleh diam-diam
    // membuang yang sudah ada.
    expect(rapikanNama("x".repeat(25))).toBeNull();
    expect(rapikanNama("Budi‮HOST")).toBe("Budi HOST");
  });
});

describe("cermin di browser memakai aturan yang SAMA", () => {
  const chat = () => readFileSync("app/components/nobar/ChatNobar.tsx", "utf-8");

  it("ChatNobar mengimpor mengandungLink dari kontrak, tidak membuat polanya sendiri", () => {
    expect(chat()).toMatch(/import \{[^}]*mengandungLink[^}]*\} from "@\/nobar-server\/src\/kontrak"/);
  });

  it("tombol kirim ikut mati saat draf memuat link", () => {
    // Kalau `adaLink` tidak masuk ke `sah`, tombolnya tetap menyala, penonton
    // menekannya, lalu pesannya ditolak server — terbaca seperti chat rusak.
    expect(chat()).toMatch(/const sah = rapi !== null && !adaLink;/);
  });
});
