# Perkakas video dokumentasi (seri per-menu)

Skrip dan naskah untuk membuat seri 12 video dokumentasi panel admin — satu
video per menu, format Tutorial → Issue → Solusi (permintaan Kang Dedi,
5 Okt 2026; dipecah per-menu atas permintaan owner, 2 Jan 2027).

**Isi folder ini CADANGAN, bukan tempat menjalankannya.** Folder kerjanya ada
di `E:\WebMovie\2-video\dramaku-video` — di luar repo, karena memuat
`node_modules`, rekaman mentah, berkas suara, dan video jadi (ratusan MB).
Path di dalam skrip menunjuk ke folder kerja itu, jadi menyalinnya kembali ke
sana dulu sebelum dijalankan.

Yang disimpan di sini cuma yang tidak bisa dibuat ulang tanpa mengulang
seluruh pekerjaan: logika perkakasnya dan naskah narasinya.

## Alur kerja, urut

| # | Skrip | Gunanya |
|---|---|---|
| 1 | `daftar-sasaran-kursor.mjs` | Mendaftar elemen yang BENAR-BENAR ada di halaman, supaya naskah tidak menyasar elemen karangan |
| 2 | `potret-halaman.mjs` | Memotret halaman untuk diperiksa mata saat daftar teks saja tidak cukup |
| 3 | — | Tulis naskah `.json` (lihat `naskah/`) |
| 4 | `cek-selector-layarindo.mjs` | **Gerbang**: semua sasaran kursor wajib ADA dan TERLIHAT sebelum merekam |
| 5 | `buat-suara-google.mjs` | Narasi → suara perempuan + catatan durasi per adegan |
| 6 | `rekam-layarindo-tajam.mjs` | Merekam layar mengikuti naskah; durasi adegan mengikuti panjang suaranya |
| 7 | `rakit-video-v2.mjs` | Menempel suara + menulis subtitle dari penanda yang sama |
| 8 | `siapkan-kiriman-elevenlabs.mjs` | Mengekstrak audio + naskah teks untuk ganti suara di ElevenLabs |
| 9 | `terima-suara-elevenlabs.mjs` | Menempel suara balikan ElevenLabs tanpa menyentuh gambar |
| 10 | `bakar-subtitle-seri.mjs` | Membakar subtitle menyatu ke gambar |

Pembantu: `aksi.mjs` (gerakan kursor & sorotan), `potong-suara-dila-per-adegan.mjs`
(memecah suara dari video lama supaya bisa dipakai ulang),
`buat-durasi-dari-manifes.mjs`, `ukur-kecepatan-tangkap.mjs` (mengukur batas
nyata penangkapan layar).

## Pelajaran yang sudah dibayar mahal

Tiap skrip memuat catatannya sendiri. Yang paling sering menjebak:

- **Penangkap frame mematikan animasi browser.** `page.screenshot({ animations: "disabled" })`
  melompatkan CSS transition ke keadaan akhir, jadi gerakan kursor yang
  diserahkan ke CSS TIDAK PERNAH terekam. Akibatnya video terbaca sebagai
  screenshot bersuara — 51 gambar berbeda dalam 2 menit. Gerakan harus
  digambar dari JavaScript langkah demi langkah (`napasSorotan` di `aksi.mjs`).
- **Ada di DOM ≠ bisa disorot.** Halaman `/admin` merender semua bagiannya
  sekaligus; gerbang yang cuma menghitung `.count()` meloloskan elemen
  tersembunyi, dan kursornya diam sepanjang kalimat itu. Gerbang sekarang
  memeriksa `boundingBox()`.
- **Jalur audio selalu lebih pendek dari gambarnya** (1–5 detik di seri ini).
  Pagar durasi yang membandingkan kiriman ke panjang VIDEO akan menolak
  kiriman yang justru benar.
- **`.srt` harus diubah ke `.ass` sebelum dibakar.** Filter `subtitles`
  memakai kanvas acuan 288 px kalau berkasnya tidak menyebut resolusi, jadi
  semua angka gaya terskala 3,75×.
- **Angka di panel produksi berubah sepanjang hari.** Sasaran kursor tidak
  boleh memakai angka atau judul film tertentu.

## Naskah

`naskah/` memuat naskah narasi + catatan durasi per adegan, dan
`slide-kartu-judul.json` (19 kartu judul).

Naskah v3 dipecah tiga berkas menurut dari mana direkam:

- `naskah-v3-lokal.json` — 6 video dari salinan peraga (tanpa kunci database)
- `naskah-v3-playly.json` — 4 video panel Playly, dari **produksi**, nol klik
- `naskah-v3-qc.json` — QC Film, dari **produksi**, nol klik
- `naskah-v3-02-tambah-drama.json` — Tambah Drama, contoh pertama

Yang direkam dari produksi hanya membuka halaman dan menggerakkan kursor:
tidak ada `klik`, `ketik`, atau `pilih` sama sekali. Diperiksa otomatis
sebelum merekam.
