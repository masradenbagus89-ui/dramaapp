# Edit judul video Playly — koreksi admin atas judul kiriman mitra

> 2026-12-14 · owner: "terkadang saya hanya perlu mengedit judul film yang diupload dari mitra playly,
> menurutmu apakah kita bisa untuk edit judul"

## Kondisi nyata sebelum perubahan (✅ terverifikasi)

- ✅ Judul video datang UTUH dari Playly: `lib/playly.ts:819`
  (`title: pickString(rec, TITLE_KEYS) ?? "Video N"`).
- ✅ Dipakai apa adanya ke penonton lewat KEDUA jalur: `lib/playly-gabungan.ts:143`
  (`title: v.title`) dan `lib/playly-publik.ts` (`rakitVideoPublik` memulangkan video mitra apa
  adanya di `tampil`).
- ✅ Enam kolom lain sudah punya isian manual (jenis, kategori, kualitas, rating, tahun, durasi);
  judul satu-satunya yang tidak bisa dikoreksi.
- ✅ Penyimpanan isian manual = dokumen JSON key-value (`playly:meta-manual`, `lib/store.ts:1478`),
  BUKAN tabel berkolom → **nol SQL, nol migrasi, owner tidak perlu membuka dashboard Supabase.**

## Keputusan bentuk (disetujui owner sebelum dikerjakan)

**Judul manual = lapisan TAMPILAN penonton saja.** Judul asli mitra tetap utuh dan tetap dipakai
di belakang layar.

Kenapa batas itu mengikat, bukan kehati-hatian berlebihan: `lib/playly-unduhan-cocok.ts:71-72`
membangun indeks pencocokan berkas unduhan dari `v.title`. Kalau judul manual ikut menimpa di sana,
berkas `Mercy.2026.1080p.mp4` berhenti cocok dengan videonya — **nol error, cuma hasil pencocokan
yang mendadak kosong.**

Akibatnya pada tata letak:

| Tempat | Judul yang tampil | Alasan |
|---|---|---|
| Kartu, halaman tonton, pencarian, sitemap, JSON-LD | judul **manual** (kalau ada) | itu yang penonton lihat |
| Tabel IMDb admin + kotak carinya | judul **asli Playly** | nama itulah yang dicari admin & dipakai pencocokan berkas |
| Panel "Isi manual" | kotak isian berisi judul manual | tempat mengetiknya |
| Panel detail (judul diklik) | satu kalimat penutup selisih | muncul HANYA kalau judul sudah dibetulkan |

## Yang dikerjakan

1. `lib/meta-video-manual.ts` — `parseJudulManual` + `JUDUL_MAKS = 200`. Membuang karakter kontrol,
   merapatkan spasi beruntun, menolak (bukan memotong) yang kelewat panjang. Kosong = hapus.
2. `lib/store.ts` — `PlaylyMetaManual` tambah `judul?`; `setPlaylyVideoMetaManual` menanganinya,
   entri dibuang kalau KETIGA fieldnya habis.
3. `app/api/admin/playly/meta/route.ts` — jalur satuan menerima `judul`.
4. `lib/isian-massal-video.ts` — kolom `judul` masuk `KOLOM_MASSAL` + tabel `PENYARING` +
   `terapkanIsianMassal`. Tidak ikut dinilai "kosong": Playly selalu mengirim judul, jadi
   pekerjaannya MEMBETULKAN, bukan mengisi.
5. `lib/judul-video.ts` (BARU) — `judulEfektif` (aturan tunggal "judul mana yang berlaku") +
   `terapkanJudulManual` (memasangnya ke seluruh daftar). Keduanya fungsi murni.
6. `lib/playly-gabungan.ts` — dipasang PALING LUAR di `rakitGabungan`, sesudah `tempelUnduhanPlayly`
   (lihat alasan urutan di atas). Satu titik perakitan → beranda, /film, /tonton, sitemap,
   nonton-bareng, /api/saran, /api/thumb semuanya ikut tanpa disentuh satu per satu.
7. `app/components/admin/PlaylyIsiCepat.tsx` — kolom Judul jadi kotak isian, menumpang kolom yang
   SUDAH ada (bukan kolom kesembilan: lebar tabel sudah mepet). Tooltip memuat judul asli.
8. `app/components/admin/PlaylyVisibilityManager.tsx` — kalimat "Penonton melihat judul X" di panel
   detail, hanya saat ada judul manual.

## Susulan hari yang sama — pencarian IMDb ikut memakai judul betulan

Ditawarkan sesudah bagian di atas terbukti, lalu owner: _"kamu kerjakan"_.

**Kenapa ini bukan hiasan:** judul mitra yang berantakan justru **penyebab tersering pencocokan
IMDb nihil**, dan membetulkan judul adalah satu-satunya cara admin menolong mesin. Kalau
pencariannya tetap memakai judul lama, kerja membetulkan itu tidak berbuah apa-apa — dan tidak ada
error yang memberi tahu: hasilnya cuma tetap nihil, persis seperti sebelum dibetulkan.

Dua jalur pencarian, dua-duanya ikut:

- `PlaylyVisibilityManager.tsx` → `judulVideo={judulEfektif(v.id, v.title, metaManual)}` (satuan);
- `PlaylyCocokkanSemua.tsx` → prop `metaManual` baru, dipakai sebelum `bersihkanJudulRilis`
  (massal). Baris tinjauannya ikut menggambar judul yang BENAR-BENAR dicari — kalau tidak, admin
  menilai tebakan sambil membaca judul yang tidak ikut dicari.

Aturannya ditulis SEKALI sebagai `judulEfektif` di `lib/judul-video.ts`, bukan tiga kali di tempat
pemakaiannya: tiga salinan aturan yang sama pasti menyimpang, dan yang menyimpang tidak melempar
error — ia cuma memakai judul yang salah.

⚠️ **Batas yang harus jujur disebut:** kalau judul dibetulkan ke judul INDONESIA sementara IMDb
memakai judul Inggris, pencarian bisa jadi lebih buruk, bukan lebih baik. Itu tetap pilihan admin,
dan hasilnya selalu ditinjau sebelum disimpan — tapi jangan dianggap selalu menang.

## Yang TIDAK dibangun (sengaja)

- **Tombol borongan untuk judul.** Judul unik tiap film; tombolnya cuma mengundang seluruh katalog
  diberi judul yang sama.
- **Kolom judul di tabel IMDb jadi kotak isian.** Lebarnya pernah tergencet sampai 78px; menambah
  kontrol di sana mengulang masalah yang sudah selesai.
- **Judul manual ikut mencocokkan BERKAS unduhan.** Ini yang justru dilarang — lihat alasan di
  bagian "Keputusan bentuk" di atas.

## Yang ikut tersenggol

| Fitur | Pemakai judul | Penjaganya |
|---|---|---|
| Pencocokan berkas unduhan | `v.title` asli | tidak tersentuh (judul manual dipasang sesudahnya) — `tests/judul-video.test.ts` |
| Pencarian penonton | daftar gabungan | ikut judul manual, otomatis (satu titik perakitan) |
| Panel QC | daftar `semua` dari gabungan | ikut judul manual — benar: QC memeriksa apa yang penonton lihat |
| Tahun & durasi manual | dokumen `meta` yang sama | `tests/isian-massal-video.test.ts` "menghapus judul TIDAK ikut menghapus tahun" |
| Pencarian IMDb (satuan & massal) | kini judul efektif | `tests/cocokkan-imdb-pakai-judul-betulan.test.ts` |
| Kotak cari di tabel IMDb | `v.title` asli | sengaja tidak diubah — admin mencari dengan nama yang ia lihat di tabel itu |

## Bukti (dijalankan, bukan dibaca)

- `npm run gerbang` → kelima pemeriksaan hijau: build sukses · `tsc --noEmit` 0 error ·
  **3529 tes di 243 berkas** hijau · nol berkas rahasia di antrean.
- Tes baru: `tests/judul-video.test.ts` (10), `parseJudulManual` di
  `tests/meta-video-manual.test.ts` (6), judul di `tests/isian-massal-video.test.ts` (3),
  judul di `tests/admin-playly-meta-route.test.ts` (4), judul manual terpasang di perakit di
  `tests/playly-gabungan.test.ts` (2), pencarian IMDb di
  `tests/cocokkan-imdb-pakai-judul-betulan.test.ts` (2).
- **Uji-balik dijalankan di 2 titik, dua-duanya MERAH lalu hijau lagi:**
  (a) pemasangan judul di `rakitGabungan` dilumpuhkan → 2 tes merah
  (`expected 'Katalog k1' to be 'Hanya Katalog'`);
  (b) pencarian IMDb dikembalikan ke `v.title` → tes merah dengan alamat yang benar-benar
  dipanggil terbaca `cari=Stolen%20Girl&tahun=2025`.

## Cara owner mencobanya

1. Buka **Admin → Video Playly → Isi manual**.
2. Cari filmnya, klik kotak **Judul**, ketik judul yang benar. Kotaknya menguning = belum disimpan.
3. Tekan **Simpan**. Buka halaman filmnya di situs — judul barunya sudah terpakai.
4. Mau batal? Kosongkan kotaknya lalu Simpan — judul kembali ikut Playly.
5. Film yang IMDb-nya belum ketemu: sesudah judulnya dibetulkan, buka tab **IMDb** lalu tekan
   tombol IMDb di baris film itu — pencariannya kini memakai judul betulan. Berlaku juga untuk
   **Cocokkan semua**.
