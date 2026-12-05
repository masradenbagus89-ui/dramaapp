# Rencana — Halaman khusus "Nonton Bareng" (pilih film → langsung masuk Room)

> 2026-12-05 · bobot SEDANG (halaman baru + mengubah tujuan tombol beranda) · keputusan owner lewat popup

## Keluhan owner (2026-12-05)

*"ketika klik nonton bareng di beranda loncat ke film dan video dan kita klik film munculnya seperti katalog lagi jadi terlalu panjang untuk sampai ke nonton bareng"*

## Fakta dasar (✅ terverifikasi di kode, bukan dugaan)

- Tombol "NONTON BARENG" di beranda **bukan** pintu fitur Nonton Bareng. Ia tombol lama bernama *"Temukan tontonan favoritmu"* yang menuju `/film`; owner mengganti **namanya saja** 2026-11-27, tujuannya tidak ikut. Tercatat di `app/components/beranda/FeaturedRow.tsx:127-148`, termasuk kalimat *"JANGAN membacanya sebagai pintu fitur Nonton Bareng"*.
- `HREF_TOMBOL_UTAMA = "/film"` (`FeaturedRow.tsx:44`).
- Klik kartu di `/film` **tidak** pindah halaman — `PlaylyVideoGrid` memasang pemutar di tempat (`PlaylyVideoGrid.tsx:40,113`). Kotak aksinya cuma Download · Bagikan · Simpan · "Detail film ›"; **nol** jalan ke Nonton Bareng.
- Tombol Nonton Bareng hanya ada di `/tonton/[id]` (`app/tonton/[id]/page.tsx:253`), di bawah pemutar.
- Jadi alur nyata = **4 langkah**, dengan satu jalan buntu di tengah.
- `PlaylyVideoGrid` dipakai **6 berkas** (termasuk `PlaylyImdbPicker` di panel admin dan `DramaBrowser` di `/discover`) → mengubah perilaku kliknya = perubahan cakupan, bukan perbaikan.
- `TombolNobar.tsx` sudah memuat seluruh logika buat-Room: form nama → `POST /api/watch-room` → `router.push("/watch-room/<token>")`, dengan nama terisi otomatis dari `readUser()`.

## Keputusan owner (popup 2026-12-05)

Tiga opsi disajikan: (A) tambah tombol nobar di pemutar yang menempel, (B) klik film pindah ke `/tonton/<id>`, (C) halaman khusus. **Owner memilih C — "Halaman khusus Nonton Bareng"**, walau rekomendasi AI adalah A.

## Yang dibangun

1. `app/components/nobar/useBuatRoom.ts` — logika buat-Room diekstrak dari `TombolNobar` jadi hook bersama. Dipakai DUA tempat; aturannya ditulis sekali supaya tidak menyimpang.
2. `app/components/nobar/PilihFilmNobar.tsx` — grid film, klik kartu → panel nama → masuk Room. Paginasi 24/halaman memakai `pageOfCatalog` + `NomorHalaman` yang sudah ada.
3. `app/nonton-bareng/page.tsx` — server component; sumber film SAMA dengan `/film` (`getPlaylyVideosGabunganCached`).
4. `HREF_TOMBOL_UTAMA` → `/nonton-bareng`, komentar panjang di `FeaturedRow` diperbarui (kalimat "JANGAN membacanya sebagai pintu fitur Nonton Bareng" jadi TIDAK BENAR lagi dan wajib dicabut).

## Yang TIDAK dibangun (sengaja)

- `/film` **tidak disentuh sama sekali** — perilaku klik-lalu-putar di tempat tetap, begitu pula 6 pemakai `PlaylyVideoGrid`.
- Tidak ada pencarian/filter di halaman baru. Paginasi dulu; tambah kalau owner memintanya.
- Tidak ada daftar Room yang sedang berjalan (butuh endpoint baru + pertanyaan privasi yang belum dijawab).

## Pre-mortem

**Anggap semua ini sudah dikerjakan dan hasilnya NOL guna bagi owner — kenapa?**

Paling mungkin: tombol beranda mendarat di halaman **kosong atau mati**. Dua sebabnya nyata — (a) env `NOBAR_SECRET`/`NOBAR_PUBLIC_URL` tidak terbaca sehingga fiturnya mati, dan halaman jadi 404; (b) daftar filmnya gagal dimuat. Hasilnya alur yang baru justru LEBIH buruk daripada sebelumnya, karena dulu tombol itu setidaknya mendarat di daftar film yang berguna.

**Penangkal yang masuk ke rencana:** saat `nobarAktif()` false halaman **TIDAK** 404 — ia menampilkan pesan jujur + tombol "Lihat semua film" ke `/film`, jadi tombol beranda tak pernah jadi jalan buntu. Hal yang sama untuk daftar film kosong. Dijaga tes.

Kedua: owner harus mengetik nama tiap kali → terasa lambat, dan alur "pendek" jadi tidak pendek. Penangkal: nama terisi otomatis dari akun (`readUser()`), pola yang sudah dipakai `TombolNobar` dan `FormGabung`.

## Yang ikut tersenggol

| Yang memakai | Terdampak? | Penjaganya |
|---|---|---|
| Tombol di beranda (`FeaturedRow`) | **YA** — tujuannya berubah `/film` → `/nonton-bareng` | tes baru di `tests/nobar-pintu-beranda.test.ts` |
| `/film` + `PlaylyVideoGrid` (6 pemakai) | tidak — nol baris disentuh | `tests/nobar-posisi-tombol.test.ts` (sudah ada) |
| `TombolNobar` di `/tonton/[id]` | ya, isinya dipindah ke hook — **perilaku tidak berubah** | `tests/nobar-posisi-tombol.test.ts` + tes hook baru |

## Pembuktian

`npm run gerbang` (5 langkah) + uji di localhost oleh owner sebelum rilis.
