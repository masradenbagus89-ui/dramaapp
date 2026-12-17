# 17 Desember 2026 — Hasil menu Genre

## 1. Apa yang berubah dan kenapa

Menu Genre kini menyaring berdasarkan genre sinema. Sebelumnya film komedi bisa ikut masuk ke Kriminal jika kategori pilihan adminnya Kriminal. Kategori admin masih dipakai saat data genre kosong. Judul dengan beberapa genre tetap muncul di setiap pilihan yang cocok, dan kartu hasil menampilkan genre yang sedang dipilih.

## 2. Berkas yang disentuh

- `lib/nav-katalog.ts` mengatur tautan menu Genre di kepala katalog desktop dan HP.
- `lib/discover.ts` dan `lib/film-jelajah.ts` menyaring hasil drama dan video Playly di `/discover`.
- `app/components/DramaBrowser.tsx`, `app/components/beranda/CatalogCard.tsx`, dan `app/components/beranda/KartuVideo.tsx` menampilkan genre aktif pada kartu hasil `/discover`.
- `tests/film-jelajah.test.ts`, `tests/nav-katalog.test.ts`, dan `tests/nav-menu-lengkap.test.ts` menguji tautan dan hasil.

## 3. Migrasi SQL

Tidak.

## 4. Environment variable baru di Vercel

Tidak.

## 5. Bukti

Tes kasus Kriminal gagal sebelum perbaikan karena film uji Komedi ikut lolos. Setelah perbaikan, 3.385 tes lulus dan pemeriksaan ulang terkait menu, film, dan paginasi lulus 118 tes. Build Next.js beserta pemeriksaan TypeScript berhasil dalam mode data lokal `ALLOW_FILE_MODE=1`. Katalog Playly produksi belum diuji karena kunci API Playly tidak tersedia di lingkungan lokal.

## 6. Cara mencoba

Buka katalog, klik **Genre → Kriminal**, lalu periksa bahwa hasilnya memuat judul bergenre Kriminal, termasuk judul yang juga punya genre lain. Pilih **Komedi** untuk memastikan hasilnya mengikuti pilihan baru.
