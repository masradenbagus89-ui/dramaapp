# 2026-11-28 — Menu titik tiga ringkas di HP + sentuhan pertama tidak menjeda video

Commit: `de4cda6` di branch `fix/pemutar-hp` (remote `dramaku`). Aslinya `7efa417` di
`feat/live-chat-laporan-video`; hash berubah karena di-rebase ke `main` terbaru.

## 1. Apa yang berubah + kenapa
**Menu titik tiga terpotong di HP.** Popup-nya lebar 288px dengan baris ~44px, sedangkan area
video di HP cuma ~200px dan pemutar memakai `overflow-hidden` — bagian atas menu (Subtitle,
Kecepatan) hilang di luar video. Sekarang di layar < 640px popup lebih sempit (224px), baris
lebih rapat (~28px), huruf & ikon sedikit lebih kecil. Tinggi popup juga dibatasi sebesar ruang
dari tombol ⋮ ke tepi atas pemutar; kalau masih tak muat, isinya bisa digulir. Tablet/laptop
tampil seperti sebelumnya.

**Sentuhan di video langsung menjeda.** Di HP, ketukan pertama saat kontrol tersembunyi kini
hanya memunculkan baris kontrol; ketukan kedua (kontrol sudah tampil) baru jeda/putar. Sekaligus
diperbaiki: `pointerleave` ikut terpicu tiap jari diangkat sehingga kontrol yang baru muncul
langsung disembunyikan lagi — kini hanya berlaku untuk mouse. Klik mouse di laptop tidak berubah.

## 2. Berkas yang disentuh
- `app/components/player/PlayerMenu.tsx` (ukuran HP + batas tinggi popup)
- `app/components/player/PlaylyPlayer.tsx` (atribut `data-pemutar` + logika sentuhan)

`PlaylyPlayer` dipakai di: `/tonton/[id]`, grid video Playly (`PlaylyVideoGrid`), dan Nonton Bareng
(`RuangNobar`). Ketiganya ikut mendapat perilaku baru; di Nonton Bareng mode penonton (`terkunci`)
tetap tidak bisa menjeda — sentuhan kedua memanggil `togglePlay` yang sudah menolak saat terkunci.

## 3. Butuh SQL migrasi?
Tidak.

## 4. Butuh env baru di Vercel?
Tidak.

## 5. Bukti
- `npm test` → 205 berkas, 2917 tes lulus
- `npx tsc --noEmit` → 0 error
- `npm run build` → sukses (lokal dengan `ALLOW_FILE_MODE=1` karena komputer rekan tanpa kunci Supabase)
- Dicoba di localhost (mode HP DevTools) memakai `PlaylyPlayer` asli + video lokal; halaman contohnya
  sudah dihapus, tidak ikut commit.
- Catatan: ada 3 tes penjaga sentuhan HP di `tests/pemutar-playly-kontrol.test.ts` (sudah diuji-balik:
  merah dengan kode lama). Atas pilihan rekan, berkas tes itu **belum** ikut commit.

## 6. Cara owner mencoba
1. Buka satu film di `/tonton/...` dari HP, lalu putar videonya.
2. Ketuk ⋮ di kanan bawah → menu harus ramping dan seluruhnya di dalam area video (tidak terpotong).
3. Tutup menu, tunggu 3 detik sampai kontrol hilang, ketuk sekali di tengah video → kontrol muncul
   dan video **tetap berjalan**; ketuk sekali lagi → video berhenti.
