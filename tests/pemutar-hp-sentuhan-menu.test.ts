// Penjaga DUA PERBAIKAN PEMUTAR DI HP (kerja rekan, branch `fix/pemutar-hp`,
// ditarik owner 2026-11-28).
//
// ⚠️ KENAPA BERKAS INI DITULIS OWNER, BUKAN REKAN. Catatan serah-terima
// `docs/serah-terima/2026-11-28-menu-pemutar-hp.md` menyebut sendiri:
// *"ada 3 tes penjaga sentuhan HP ... Atas pilihan rekan, berkas tes itu
// **belum** ikut commit"*. Jadi perbaikan `de4cda6` masuk TANPA satu pun
// penjaga — diperiksa sebelum ditarik, `tests/pemutar-playly-kontrol.test.ts`
// memang nol tes sentuhan. Perbaikan layar penuh (`74f66c1`) sudah punya
// 9 tes sendiri di tests/layar-penuh-pemutar.test.ts; yang ini pelengkapnya.
//
// ⚠️ DIBACA DARI SUMBER, bukan dari render — dan itu keterbatasan yang
// disadari. `PlaylyPlayer` mengambil alamat video lewat jaringan saat diputar,
// dan video Playly menolak `localhost` (domain tak terdaftar di mitra), jadi
// elemen <video>-nya TIDAK PERNAH tergambar di luar produksi. Terbukti
// 2026-11-28: membuka /tonton/<id> di Chrome layar HP hanya memunculkan panel
// "Alamat video sedang tidak bisa diambil dari Playly" + tombol "Coba lagi",
// nol tombol ⋮. Yang dijaga di sini karena itu adalah KEPUTUSAN STRUKTURNYA;
// bukti matanya tetap milik owner di HP Android sungguhan.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";

const PEMUTAR = readFileSync(
  "app/components/player/PlaylyPlayer.tsx",
  "utf-8",
);
const MENU = readFileSync("app/components/player/PlayerMenu.tsx", "utf-8");

/** Buang komentar: tiap patokan "tidak boleh ada" bisa lulus palsu karena
 *  menemukan kalimatnya di komentar yang justru menerangkannya. */
const buang = (s: string) =>
  s.replace(/\/\*[\s\S]*?\*\//g, "").replace(/\/\/.*$/gm, "");
const PEMUTAR_KODE = buang(PEMUTAR);
const MENU_KODE = buang(MENU);

describe("sentuhan pertama di video hanya memunculkan kontrol", () => {
  it("klik ELEMEN VIDEO tidak lagi langsung memanggil togglePlay", () => {
    // Bentuk lama: onClick={togglePlay} menempel langsung di <video>.
    // Kembalinya bentuk itu = sentuhan pertama menjeda lagi, persis keluhan
    // yang diperbaiki — dan tidak ada error apa pun yang memberi tahu.
    //
    // ⚠️ Diperiksa HANYA di dalam tag <video>, bukan seluruh berkas. Tombol
    // Putar besar di tengah dan tombol putar/jeda di baris kontrol tetap
    // memanggil `togglePlay` langsung, dan itu MEMANG benar — keduanya
    // tombol, bukan permukaan video. Patokan seluruh-berkas sempat ditulis
    // dan langsung merah karena keduanya.
    const mulai = PEMUTAR_KODE.indexOf("<video");
    expect(mulai, "elemen <video> hilang dari pemutar").toBeGreaterThan(-1);
    const tutup = PEMUTAR_KODE.indexOf("/>", mulai);
    expect(tutup, "tag <video> tidak punya penutup").toBeGreaterThan(mulai);
    const tagVideo = PEMUTAR_KODE.slice(mulai, tutup);

    expect(
      tagVideo,
      "video kembali memanggil togglePlay langsung — sentuhan pertama menjeda lagi",
    ).not.toMatch(/onClick=\{togglePlay\}/);
    // Pagar supaya potongan di atas tidak lulus hanya karena meleset.
    expect(tagVideo).toContain("onClick=");
  });

  it("jenis pointer dibedakan, bukan semua sentuhan diperlakukan sama", () => {
    // Inti perbaikannya: hanya `touch` yang mendapat perlakuan
    // "ketukan pertama = bangunkan kontrol". Mouse di laptop tidak berubah.
    expect(PEMUTAR_KODE).toMatch(/pointerType === "touch"/);
  });

  it("keadaan dicatat saat pointerdown, bukan saat click", () => {
    // Alasannya ditulis rekan dan memang menentukan: `pointermove` yang
    // menyusul sudah memunculkan kontrol duluan, jadi membacanya saat click
    // selalu melaporkan "kontrol sudah terlihat" dan perbaikannya mati total
    // — tanpa error, tanpa tes merah.
    expect(PEMUTAR_KODE).toMatch(/onPointerDown=\{/);
    expect(PEMUTAR_KODE).toMatch(/onClick=\{padaKlikVideo\}/);
  });

  it("pointerleave hanya berlaku untuk MOUSE", () => {
    // Di HP `pointerleave` ikut terpicu tiap jari diangkat. Tanpa saringan
    // ini, kontrol yang baru muncul langsung disembunyikan lagi — penonton
    // melihat kontrol berkedip lalu hilang, dan mengira ketukannya tak jalan.
    const i = PEMUTAR_KODE.indexOf("onPointerLeave");
    expect(i, "onPointerLeave hilang dari pemutar").toBeGreaterThan(-1);
    const blok = PEMUTAR_KODE.slice(i, i + 220);
    expect(
      blok,
      "pointerleave tidak lagi menyaring mouse — kontrol di HP berkedip lalu hilang",
    ).toMatch(/pointerType === "mouse"/);
  });
});

describe("menu titik tiga tidak terpotong di HP", () => {
  it("pemutar membawa penanda yang dipakai menu untuk mengukur", () => {
    // PAGAR TERPENTING di blok ini. `PlayerMenu` mencari `[data-pemutar]`
    // untuk tahu seberapa tinggi popup boleh tumbuh. Kalau penanda itu
    // hilang, `useLayoutEffect`-nya ber-`return` lebih awal, `maxHeight`
    // tetap undefined, dan popup kembali terpotong overflow-hidden —
    // SENYAP: tanpa error, tanpa tes lain yang merah.
    expect(
      PEMUTAR_KODE,
      "penanda data-pemutar hilang — menu kembali bisa terpotong di HP",
    ).toMatch(/data-pemutar/);
    expect(MENU_KODE).toMatch(/closest\("\[data-pemutar\]"\)/);
  });

  it("tinggi popup dibatasi dan sisanya bisa digulir", () => {
    // Dua-duanya perlu: batas tinggi saja akan MEMOTONG isi menu, dan
    // gulir saja tidak menolong kalau popupnya memang lebih tinggi dari video.
    expect(MENU_KODE).toMatch(/maxHeight: tinggiMaks/);
    expect(MENU_KODE).toMatch(/overflow-y-auto/);
  });

  it("popup lebih sempit di HP, tetap lebar di layar besar", () => {
    // Terukur oleh rekan: popup 288px di atas area video ~200px. Versi HP
    // 224px (w-56), tablet ke atas kembali 288px (sm:w-72).
    expect(MENU_KODE).toMatch(/\bw-56\b/);
    expect(
      MENU_KODE,
      "ukuran layar besar ikut mengecil — tablet & laptop tidak diminta berubah",
    ).toMatch(/sm:w-72/);
  });

  it("baris menu dirapatkan di HP saja", () => {
    // Pola yang sama: nilai kecil sebagai bawaan, nilai lama dikembalikan
    // lewat `sm:`. Kalau `sm:` hilang, laptop ikut memakai ukuran HP.
    expect(MENU_KODE).toMatch(/sm:py-2\.5/);
    expect(MENU_KODE).toMatch(/sm:text-\[13px\]/);
  });

  it("ada batas bawah tinggi popup, supaya tak pernah jadi 0", () => {
    // Ruang di atas tombol bisa saja negatif (pemutar sangat pendek).
    // Tanpa penjepit, maxHeight 0 = menu tampak tidak terbuka sama sekali.
    expect(MENU_KODE).toMatch(/TINGGI_MIN_POPUP_PX/);
    expect(MENU_KODE).toMatch(/Math\.max\(/);
  });
});
