# 2026-12-23 — Carousel film rating 7.8–10

## 1. Perubahan

Carousel memuat semua film dengan rating 7.8–10 dari katalog gabungan dan mengurutkannya dari rating tertinggi ke terendah. Rating yang sama mengikuti urutan katalog.

## 2. Berkas yang disentuh

- `lib/baris-atas.ts` mengatur carousel untuk `/` dan `/beranda` serta pemisahan film di seksi bawah.
- `tests/baris-atas-rating.test.ts`, `tests/gabung-baris-atas.test.ts`, dan `tests/film-seksi.test.ts` memeriksa batas, urutan, dan pembagian film.

## 3. Migrasi SQL

Tidak diperlukan.

## 4. Environment variable baru di Vercel

Tidak diperlukan.

## 5. Bukti

26 tes terkait lulus. `/` dan `/beranda` merespons HTTP 200 di port 3055 dan menampilkan 29 kartu, dari rating 8.7 hingga 7.8. Data preview berasal dari salinan halaman publik.

## 6. Cara mencoba

1. Buka `http://localhost:3055`.
2. Geser deretan poster di bawah menu dengan panah kanan.
3. Cek bahwa rating di kiri atas poster berurutan dari yang tertinggi hingga 7.8.
