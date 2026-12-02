# 2026-12-02 — Film 18+ tidak lagi dicap "video belum siap"

## 1. Apa yang berubah + kenapa
Panel admin Video Playly (Perlu dicek) menandai ~78 film sebagai "video belum siap / upload putus",
lalu menyembunyikannya dari penonton. Sebagian besar keliru: Playly MENAHAN alamat berkas film
bertanda dewasa (`videoUrl: null`, `variants: []`, `perluUsia: true`) sampai peminta menyatakan usia
lewat header `X-Playly-Usia`. Rilis `2fade7b` sudah membetulkan PEMUTAR-nya, tapi pengecek berkas
(`punyaFileVideo`) belum mengenal `perluUsia`, jadi film-film itu tetap dicap tanpa berkas.

Sekarang `perluUsia: true` = berkas ADA (bergerbang usia). Penonton melihat film itu lagi, dan
pemutar menampilkan layar "Khusus penonton dewasa" yang sudah tayang sejak `2fade7b`.

Dipilih cara "baca `perluUsia`", bukan "kirim header usia saat mengecek": permintaan ke Playly
tidak berubah sama sekali (fungsi yang sama dipakai halaman penonton untuk sampul).

Diukur langsung ke Playly hari ini, `/api/public-video?id=…` tanpa header:
- 1794971306244 Mission Impossible → `perluUsia: true`, `videoUrl: null`; dengan `X-Playly-Usia: 18` → `videoUrl` terisi.
- 1793174736266 Alien: Rubicon → `perluUsia: false`, `pemutarWajib: true`,
  "Pemilik video ini membatasi penyematan". **Koreksi catatan `2fade7b`:** film ini bukan
  "benar-benar tanpa berkas" — `unduh` masih ada; pemiliknya melarang diputar di luar Playly.

## 2. Berkas yang disentuh
- lib/playly.ts — `punyaFileVideo` (+1 aturan)
- tests/playly-publik.test.ts — 3 tes baru

`punyaFileVideo` dipakai `fetchPlaylyDetailPublik` → (a) penanda "belum siap" di
/admin/videos/playly (`lib/playly-berkas-siap.ts`) dan (b) penyaring video yang tampil ke penonton
(`lib/playly-publik.ts:274`, grid /film & /discover). Keduanya memang yang ingin diubah.

**SENGAJA TIDAK diubah:** video `pemutarWajib: true` tetap dianggap tak bisa diputar. Berkasnya ada,
tapi pemutar kita butuh `videoUrl` dan embed juga dilarang (`allowEmbed: false`) — menampilkannya ke
penonton = film yang pasti gagal saat diklik. Yang salah hanya KALIMAT penjelasnya ("upload putus").
Keputusan owner: perlu label terpisah ("dibatasi pemilik") atau dibiarkan?

## 3. Butuh SQL migrasi?
Tidak.

## 4. Butuh env baru di Vercel?
Tidak.

## 5. Bukti
- Uji-balik: aturan baru dicabut → 1 tes merah; dipasang lagi → hijau.
- Balasan Playly asli yang disimpan hari ini: Mission Impossible → `true`, Alien → `false`.
- `npm run gerbang` (dari main `10072b2` + perubahan ini): build sukses · tsc 0 error ·
  219 berkas / 3092 tes lulus · 0 berkas rahasia ter-stage.

## 6. Cara owner mencoba
1. Sesudah tayang, buka `/admin/videos/playly` → klik **Perlu dicek**.
2. Angka "N video belum siap" harus turun jauh (penanda disegarkan paling lambat 5 menit);
   Mission Impossible - The Reckoning tidak boleh ada di daftar itu.
3. Buka film itu di situs sebagai penonton → muncul "Khusus penonton dewasa" → klik
   "Saya 18+, putar film" → video berputar.
