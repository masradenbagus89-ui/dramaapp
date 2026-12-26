# 2026-12-26 — Terpopuler maksimal 20 film

## 1. Perubahan

Seksi Terpopuler di `/` dan `/beranda` menampilkan maksimal 20 film. Pemilihan memakai seluruh katalog dan menerapkan batas setelah pengurutan IMDb, sehingga film berperingkat tetap bisa masuk dari bagian mana pun di katalog.

Kartu mengikuti aturan poster di `main` terbaru. Poster katalog tampil ketika tersedia. Kartu menampilkan label **No poster** ketika poster katalog kosong.

## 2. Berkas yang disentuh

- `lib/film-imdb-populer.ts` membatasi daftar setelah pengurutan.
- `app/components/beranda/TabKatalogTampilan.tsx`, `SeksiKatalog.tsx`, dan `BarisGeser.tsx` menghapus pemuatan kartu tambahan khusus untuk seksi Terpopuler.
- `tests/film-seksi.test.ts` memastikan film berperingkat dipilih lebih dulu dan jumlahnya berhenti di 20.

## 3. Migrasi SQL

Tidak diperlukan.

## 4. Environment variable baru di Vercel

Tidak diperlukan.

## 5. Bukti

- 76 tes terkait lulus di enam berkas setelah fitur diterapkan pada `main` terbaru.
- Build dan pemeriksaan TypeScript lulus pada preview lokal.
- `/` dan `/beranda` mengembalikan HTTP 200 dengan 20 kartu film. Di Chrome, jumlah kartu tetap 20 setelah carousel digeser sampai ujung.

## 6. Cara mencoba

1. Buka `http://localhost:3061/#seksi-terpopuler`.
2. Geser ke kanan sampai kartu terakhir. Jumlah film berhenti pada 20.
3. Pilih **Semua** untuk membuka katalog film Layarindo.
