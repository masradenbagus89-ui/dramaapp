# 2026-12-26 — /discover: pagination diganti infinite scroll

Branch: `fix/label-load-more-discover` (dari `main` 37bb321).

## 1. Apa yang berubah + kenapa
Permintaan user (2026-12-26): di /discover, kotak "Baris:" + nomor halaman + Sebelumnya/Berikutnya
diganti **infinite scroll**: tampil 50 dulu, saat penonton menggulir sampai ujung daftar muncul
"⟳ Memuat film lainnya…", lalu 50 berikutnya ditempel di bawah — tanpa melompat ke atas, film
lama tidak hilang, berlanjut sampai semua habis. Ganti genre/filter → mulai lagi dari 50 pertama.

Seluruh katalog memang sudah dikirim ke browser sejak awal, jadi "memuat" = menggambar kartu
tambahan (tanpa permintaan baru ke server). Ada jeda 0,6 detik (`JEDA_MUAT_MS`) supaya penanda
sempat terlihat — tanpa jeda, tambahannya muncul seketika dan penonton mengira semua film
tampil sekaligus.

⚠️ **Keputusan owner diperlukan:** pagination di /discover dulu dibuat atas permintaan owner
(2026-11-28, "seperti di admin biar seragam"). Perubahan ini membatalkannya untuk /discover saja.
Panel admin TIDAK berubah (`PaginasiDaftar.tsx` tidak disentuh). Prop `varian="gelap"` di
`PaginasiDaftar` kini tak punya pemakai — sengaja dibiarkan, bisa dibersihkan kalau owner setuju.

## 2. Berkas yang disentuh
- `lib/muat-bertahap.ts` (baru) — aturan "tambah 50, berhenti di total, tak pernah berkurang"
- `app/components/DramaBrowser.tsx` — dipakai HANYA halaman /discover
- `tests/infinite-scroll-discover.test.ts` (baru, 10 tes) menggantikan
  `tests/paginasi-discover.test.ts` (dihapus — tes itu mewajibkan pagination di /discover)

## 3. Butuh SQL migrasi?
Tidak.

## 4. Butuh env baru di Vercel?
Tidak.

## 5. Bukti yang sudah dijalankan
- `npx vitest run`: 247 berkas, 3596 tes lulus
- `npx tsc --noEmit`: 0 error
- Chrome headless di localhost (katalog diisi 154 judul contoh sementara, sudah dikembalikan):
  tergambar 50 kartu + penanda "Memuat film lainnya…" di bawahnya
- `npm run build` BELUM dijalankan di sini — jalankan lewat `npm run gerbang`
- ❓ Satu catatan: di browser user, /discover sempat hanya menampilkan ±22 judul (data
  berbeda dari yang diterima Chrome headless dari server yang sama). Penyebab belum
  terverifikasi; dugaan tab lama. Mohon dicek di produksi dengan katalog asli.

## 6. Cara owner mencoba sendiri
1. Buka `/discover` (tanpa filter) → gulir ke bawah sampai kartu ke-50.
2. Harus muncul "⟳ Memuat film lainnya…" sebentar, lalu 50 film berikutnya menempel di bawah,
   posisi gulir tidak melompat ke atas.
3. Terus gulir sampai habis → penanda hilang. Klik satu genre → daftar mulai lagi dari 50 pertama.
