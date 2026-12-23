# Plafon katalog Playly: 5.000 → 20.000 (23 Des 2026)

> Pemicu: laporan mitra Playly bahwa bug #1230 di sisi MEREKA sudah diperbaiki — katalog
> kini mengirim seluruh video, bukan cuma 2.000 terbaru. Mereka meminta sisi kita
> menaikkan `PLAYLY_MAKS_VIDEO`. Owner menyetujui pengerjaan 23 Des 2026.

## 1. Kondisi nyata — DIUKUR, bukan dikutip dari pesan mitra

Semua angka di bawah diukur langsung ke `https://playly-hosting-video.up.railway.app`
pada 23 Des 2026 memakai kunci mitra produksi (`.env.railway.local`).

| Jalur | Dilayani per panggilan | Total yang Playly punya | Plafon kita (lama) |
|---|---|---|---|
| `/api/catalog` (semua kreator) | 100 | **8.608** | 5.000 → ❌ terpotong |
| `/api/videos` (akun mitra kita) | 50 | **1.082** | 5.000 → ✅ aman |

Telusur penuh katalog: **86 panggilan, 67,7 detik**, rata-rata 0,79 detik/panggilan,
panggilan terlama 3,1 detik.

### Dampak sebenarnya (ini yang menentukan, bukan angka 8.608 itu sendiri)

Video milik 3 akun kita di dalam katalog: **1.079** (ayy 622, tbchairulm 367, coklat 90).
Posisinya tersebar dari urutan **534 sampai 8.363** — dan **824 dari 1.079 ada di atas
posisi 5.000**.

Artinya pada skenario "kunci mitra ditolak" (TERBUKTI pernah terjadi 2026-08-26), situs
turun ke jalur katalog, berhenti di 5.000, lalu menyaring kreator kita — dan yang tersisa
cuma ±255 dari 1.079 video. **76% katalog kita hilang dari halaman penonton, tanpa satu
pun error.** Persis jenis kerusakan senyap yang sudah dua kali menimpa project ini
(bug 20-dari-42 pada 2026-09-14, bug tembok-500 pada 2026-12-01).

Jalur normal (kunci sehat) TIDAK terdampak: 1.082 video, jauh di bawah plafon.

### Yang sudah dicek dan TIDAK bisa menolong

- Menyaring di sisi Playly: `?creator=`, `?creators=`, `?q=`, `?search=`, `?username=`,
  `?channel=` semuanya **diabaikan** server mereka (`total` tetap 8.608). Jadi telusur
  penuh memang satu-satunya jalan untuk jalur katalog.
- Saran mitra "ikuti `hasMore`" **sudah dikerjakan sejak 2026-09-14** (`lib/playly.ts`
  baris 1192). Yang menghentikan di 5.000 adalah plafon pengaman kita sendiri, bukan
  ketidaktahuan soal `hasMore`.

## 2. Yang dikerjakan

1. **`lib/playly.ts` — `PLAYLY_MAKS_VIDEO` 5.000 → 20.000.** Ruang tumbuh ±2,3x dari
   8.608 terukur.
2. **`lib/playly.ts` — pengaman panggilan tidak boleh lagi jadi plafon isi tersembunyi.**
   `PLAYLY_MAKS_PANGGILAN = 150` diam-diam berarti 7.500 video di jalur mitra (50/halaman)
   dan 15.000 di katalog (100/halaman) — persis penyakit "satuan yang ditentukan server
   lawan" dari pelajaran 2026-12-01. Angkanya kini **diturunkan dari** plafon video ÷
   ukuran halaman terkecil yang pernah diukur (50) = **400**, jadi ia mustahil menggigit
   sebelum plafon video.
3. **`lib/playly.ts` — pengaman BARU berbasis WAKTU (`PLAYLY_ANGGARAN_MS = 180.000`).**
   Melonggarkan pengaman panggilan ke 400 menghapus satu-satunya hal yang menjaga server
   kita tidak menelusuri berjam-jam. Satuan yang benar untuk "jangan menggantung" memang
   DETIK, bukan jumlah panggilan. 180 detik = 2,6x waktu telusur terukur (67,7 detik),
   sengaja longgar: tugasnya jaring anti-menggantung-selamanya, BUKAN pengatur kecepatan.
   Memotong data yang sah adalah kerusakan senyap; menggantung di jalur fallback yang
   jarang itu terlihat dan masih ditopang salinan cadangan di database.
4. **`app/components/admin/PlaylyVideoPicker.tsx` — plafon kembar disamakan** (20.000 /
   400). Tanpa ini panel admin tetap mentok di 5.000 dan perbaikannya terbaca gagal.
5. **Tes penjaga** di `tests/playly-paginasi.test.ts`: angka plafon lama disesuaikan +
   penjaga baru bahwa pengaman panggilan tidak boleh lebih ketat dari plafon video, +
   penjaga anggaran waktu.

## 3. Yang TIDAK dibangun (sadar, bukan lupa)

- **Paginasi paralel.** Akan memangkas 68 detik jadi ±15 detik, tapi menambah beban ke
  server mitra dan kompleksitas dedup/urutan. Jalur yang lambat ini hanya aktif saat
  kunci ditolak + panel admin, dan panel admin sudah menampilkan film secara bertahap
  (`PlaylyVideoPicker.tsx:160`). Ditawarkan ke owner sebagai langkah berikutnya, tidak
  dikerjakan diam-diam.
- **Ambil-ulang penuh manual** yang diminta mitra: sisi kita tidak menyimpan katalog
  permanen yang perlu di-sinkron-ulang — `PLAYLY_PUBLIK_TTL_SECONDS = 300`, jadi daftar
  menyegarkan diri sendiri paling lama 5 menit setelah rilis. Tidak ada tombol yang perlu
  ditekan.

## 4. Yang ikut tersenggol

| Yang client kenal | Dipakai lewat | Penjaganya |
|---|---|---|
| Halaman penonton (beranda, katalog film) | `fetchPlaylyVideosKita` | `tests/playly-paginasi.test.ts`, `tests/playly-publik.test.ts` |
| Panel admin "Video Playly" + panel IMDb | `fetchPlaylyVideosHalaman` + picker | `tests/playly-daftar-admin.test.ts`, `tests/daftar-playly-bertahap.test.ts` |
| Salinan cadangan di database | `getPlaylyCadanganCached` | `tests/playly-cadangan.test.ts` |

## 5. Pre-mortem

*Anggap ini sudah dikerjakan dan hasilnya nol guna bagi owner — kenapa?*
Karena yang dinaikkan cuma angka di server, sementara plafon kembar di browser tetap 5.000
→ panel admin tidak berubah sama sekali dan owner menyimpulkan perbaikannya gagal. Itulah
sebabnya butir 4 wajib ikut, bukan opsional.
