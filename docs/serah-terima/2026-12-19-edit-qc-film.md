# 2026-12-19 — Edit QC Film dan film terbaru Playly

## 1. Apa yang berubah

Setiap baris QC punya tombol Edit. Admin bisa memperbaiki judul dan URL poster HTTPS dari kartu QC. Centang item yang diubah dicabut dalam penyimpanan yang sama sehingga film diperiksa lagi sebelum tayang saat gerbang aktif. Untuk video yang keliru, tandai berkas film untuk diperiksa ulang lalu ganti berkas dari dashboard Playly. Subtitle dikelola melalui panel Subtitle.

Daftar QC mengurutkan waktu unggahan terbaru lebih dulu. Tombol Film terbaru dari Playly di atas panel membuka halaman pertama tanpa saringan dan film tanpa waktu unggahan diletakkan di bawah.

## 2. Berkas yang disentuh

- `app/admin/videos/playly/IsiPanelPlayly.tsx` dan `app/components/admin/PlaylyQc{Manager,Kartu,Edit}.tsx` merakit daftar, formulir dan umpan balik.
- `app/api/admin/playly/qc/route.ts`, `lib/qc-video.ts`, dan `lib/store.ts` menangani koreksi, status QC, dan penolakan edit yang sudah usang.
- `lib/playly-gabungan.ts` menerapkan koreksi pada katalog dan salinannya. Beranda, daftar film, pencarian, dan halaman tonton memakai katalog gabungan.
- `tests/qc-koreksi{,-route}.test.ts` memeriksa urutan, penerapan koreksi, dan penyimpanan.

## 3. SQL migrasi

Owner perlu menerapkan `supabase_migrations/2026-12-19_edit_qc_film.sql` sebelum deploy. Fungsi Postgres tersebut menolak tulisan yang memakai versi lama dan menjaga perubahan admin lain pada film yang berbeda.

## 4. Env baru

Tidak ada.

## 5. Bukti

- Build Next.js dengan mode berkas lokal selesai dan TypeScript lulus.
- Vitest lulus 3.551 tes di 245 berkas pada cabang berbasis main repo cermin di `35253c3`.
- Patch lolos pemeriksaan penerapan pada salinan `origin/main` lokal di `eece1ed`. Patch kemudian diterapkan tanpa konflik ke main terbaru dari repo cermin.
- Migrasi Supabase dan alur admin dengan katalog Playly langsung belum dijalankan.

## 6. Cara mencoba

1. Buka **Admin → QC Film**, lalu klik **Film terbaru dari Playly**. Film dengan waktu unggahan terbaru muncul di awal.
2. Klik **Edit** pada satu film dan isi URL poster HTTPS baru. Klik **Simpan perubahan**.
3. Periksa poster baru dan centang Poster yang terbuka kembali. Centang ulang setelah memeriksa poster.
