# 2026-12-26 — Terpopuler tanpa label peringkat

## 1. Perubahan

Bagian Terpopuler menampilkan judul dan baris poster tanpa keterangan jumlah film berperingkat dan tanpa lencana nomor IMDb. Data peringkat dipakai untuk memilih urutan hingga 20 judul. Kartu menampilkan rating bintang dan kualitas video saat data tersebut tersedia.

## 2. Berkas yang disentuh

- `app/components/beranda/TabKatalogTampilan.tsx` dan `SeksiKatalog.tsx` melepas keterangan di bawah judul untuk `/` dan `/beranda`.
- `app/components/beranda/KartuVideo.tsx` melepas lencana nomor IMDb dari poster.
- `lib/film-imdb-populer.ts` menghapus alamat IMDb yang sebelumnya dipakai pada keterangan.
- `tests/film-seksi.test.ts` menguji urutan kartu, batas 20, dan tampilan lencana yang diminta.

## 3. Migrasi SQL

Tidak diperlukan.

## 4. Environment variable baru di Vercel

Tidak diperlukan.

## 5. Bukti

- 62 tes terkait lulus di enam berkas setelah perubahan diterapkan pada `main` terbaru.
- Build dan pemeriksaan TypeScript lulus pada preview lokal.
- `/` dan `/beranda` memberi HTTP 200 dengan 20 film tanpa keterangan atau nomor peringkat IMDb. Chrome menggeser carousel sampai ujung dan menghitung 20 kartu.

## 6. Cara mencoba

1. Buka `http://localhost:3061/#seksi-terpopuler`.
2. Lihat area di bawah judul dan pojok kanan poster. Keterangan dan nomor IMDb sudah hilang.
