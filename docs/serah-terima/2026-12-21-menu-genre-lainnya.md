# 2026-12-21 — Menu Genre dirapikan, isi menu Populer pindah ke Lainnya

## 1. Apa yang berubah + kenapa
Permintaan langsung dari pemilik akun (dengan screenshot navbar):

- **Genre**: enam genre yang jarang dipakai (Kuis, Film Noir, Musikal, Berita, Film Pendek,
  Talk Show) tidak lagi digambar. Gantinya Dracin + kategori drama (CEO, Kerajaan,
  Lintas Waktu, Pahlawan Super, …) yang sebelumnya ada di menu Lainnya, ditaruh di
  belakang genre film. Keenam genre itu tetap terdaftar di `GENRE_FILM` (yang memilah
  genre film dari kategori drama), jadi alamat lamanya (`?genre=Short` dsb.) tetap hidup.
- **Populer → Lainnya**: menu Populer dihapus. Isinya (Terpopuler, Rating Tertinggi,
  Tahun Terbaru, Episode Terbanyak, Judul A-Z) pindah ke menu Lainnya, plus "Semua Judul".
  Navbar kini 5 tombol: Genre · Series · Negara · Tahun · Lainnya.

⚠️ **Ikut hilang dari navbar:** K-Drama, J-Drama, Drama Thailand, Drama Taiwan. Permintaannya
"ganti" isi menu Lainnya dan keempat baris ini tidak disebut. Selama kolom Negara serial
masih kosong, keempatnya memang memulangkan 0 judul. Kalau mau dibalikkan, cukup tambah
barisnya di `buildNavMenus`.

## 2. Berkas yang disentuh
- `lib/nav-katalog.ts` — `buildNavMenus` (dipakai header beranda, /discover, /katalog,
  halaman 404, menu HP). `DRAMA_ASIA` diganti satu konstanta `DRACIN`; konstanta baru
  `GENRE_TERSEMBUNYI`.
- `tests/nav-katalog.test.ts`, `tests/nav-menu-lengkap.test.ts`, `tests/strip-katalog.test.ts`:
  patokan lama (menu Populer ada, Dracin/K-Drama di Lainnya, Genre khusus film) diganti
  patokan baru. Yang dijaga tetap sama: nol urutan hilang, nol nilai genre salah ketik,
  dan Dracin tetap menolak film Hollywood.

## 3. Butuh SQL migrasi?
Tidak.

## 4. Butuh env baru di Vercel?
Tidak.

## 5. Bukti yang sudah dijalankan
- `npm test`: 245 berkas, **3551 tes lulus**
- `npx tsc --noEmit`: **0 error** (sesudah `next dev` membuat `.next/types`)
- `next dev` port 3020: HTML beranda dari data asli memuat Dracin/CEO/Kerajaan/Lintas Waktu
  + Judul A-Z/Episode Terbanyak; Kuis/Film Noir/Musikal/Berita/Film Pendek/Talk Show,
  tombol "Populer", dan K-Drama muncul **0 kali**.
- **Belum dijalankan:** `npm run gerbang` (termasuk `npm run build`). Itu gerbang owner
  sebelum rilis.
- ❓ Pahlawan Super, menu Negara, dan menu Tahun tidak terlihat di localhost karena kunci
  Playly di komputer rekan ditolak (401), jadi katalog film kosong. Di produksi ketiganya
  dihitung otomatis dari katalog film dan seharusnya tetap muncul.

## 6. Cara owner mencoba sendiri
1. Buka beranda, lalu klik **Genre**. Kuis, Film Noir, Musikal, Berita, Film Pendek, dan Talk
   Show tidak ada; di bagian bawah muncul Dracin, CEO, Kerajaan, Lintas Waktu, Pahlawan Super.
2. Klik **Lainnya**. Isinya Terpopuler, Rating Tertinggi, Tahun Terbaru, Episode Terbanyak,
   Judul A-Z, Semua Judul.
3. Tombol **Populer** sudah tidak ada di navbar.
