# Rencana: empat kategori beranda — Kualitas Terbaik · Update Terbaru · Terpopuler · Rekomendasi

- **Tanggal:** 2026-11-29
- **Diminta owner:** "1. KUALITAS TERBAIK Tampilkan isi film nya yang memiliki kualitas bagus, cerita
  menarik, dan rating tinggi.tahun 2026 sampai 2025 / Action Comedy Romance · 2. UPADE TERBARU
  Tampilkan film seris yang paling terbaru. Semua genre boleh masuk, termasuk: Action Comedy Romance
  Thriller · 3. TERPOPULER Tampilkan film seris yang paling banyak ditonton. Urutkan dari jumlah
  penonton terbanyak. Dracin Drakor Film China Film India · 4. REKOMENDASI Tampilkan isi film pilihan
  yang menarik untuk ditonton Action Comedy Romance horror dll · Buat tampilannya rapi, modern, dan
  nyaman dilihat. Urutan kategori di halaman beranda: 1.Kualitas Terbaik 2.Update Terbaru
  3.Terpopuler 4.Rekomendasi"
- **Tangga bobot:** BERAT — ada SEKSI BARU ("Kualitas Terbaik") di halaman paling ramai, dan
  perubahannya menyentuh berkas aturan bersama (`lib/tab-katalog.ts`) yang juga dipakai `/katalog`.

## Ringkasan

Beranda hari ini punya empat seksi: **Film Terbaru · Drama Asia · Terpopuler · Rekomendasi**. Owner
meminta empat seksi dengan nama & urutan berbeda: **Kualitas Terbaik · Update Terbaru · Terpopuler ·
Rekomendasi**. Jadi yang dikerjakan: satu seksi BARU dibangun di posisi paling atas, satu seksi
berganti nama, satu seksi ("Drama Asia") keluar dari beranda, dua seksi terakhir tetap.

Hasil akhir bagi owner: membuka beranda → baris poster hitam di atas (tetap), lalu empat baris
berurutan persis seperti daftarnya, masing-masing 20 poster, tanpa satu pun judul kembar antar baris.

## ✅ Terverifikasi (diukur, bukan diingat)

Semua angka di bawah diambil 2026-11-29 dari **produksi** (`layarindo.com`), bukan dari
`data/dramas.json` yang cuma cadangan (AGENTS.local.md §4).

- Urutan seksi beranda sekarang dikunci di satu tempat: `URUTAN_SEKSI_BERANDA` —
  `lib/tab-katalog.ts:233`, isinya `[SEKSI_FILM, "update", "terpopuler", "rekomendasi"]`.
- Beranda produksi memang menggambar keempatnya: `>Drama Asia<`, `>Film Terbaru<`, `>Terpopuler<`,
  `>Rekomendasi<` semuanya ada di HTML `layarindo.com/`.
- **Kolam film** (penyedia luar / Playly): **634 film**, **623 bersampul**.
- Tahun film: 2026 → 80 judul · 2025 → 129 judul. Jadi **209 film bertahun 2025/2026**, 203 di
  antaranya punya rating, **209 punya sampul**.
- Rating film yang cukup tinggi DAN bertahun 2025/2026: **rating ≥ 7 → 29 film**; ≥ 6,5 → 50 film.
  Seksi butuh 20 kartu → ambang 7 masih menyisakan cadangan 9 judul.
- **Katalog drama cuma 40 judul**, dan hanya **4** bertahun 2025/2026 (2025→3, 2026→1). Semua 40
  punya `views`, semua punya `imdbRating`.
- `country` (negara produksi) katalog drama: **0 dari 40 terisi**.
- Video Playly yang ditandai serial: **NOL** (`jenis` terbaca `film` di 623 video, `series` nol).
- `JUDUL_BARIS_VIDEO = "Film Terbaru"` — `lib/beranda-video.ts:47`. Pemakai lain satu-satunya,
  `app/components/beranda/CatalogBrowser.tsx`, **tidak diimpor halaman mana pun** (dicek dengan
  `grep "from.*CatalogBrowser"` → nol hasil), jadi menggantinya tidak mengubah halaman lain.

## ❓ Asumsi (menyetir hasil — owner boleh membalik)

1. **Daftar genre di tiap seksi = contoh variasi, BUKAN saringan tertutup.** Diukur: kalau "Kualitas
   Terbaik" disaring keras hanya Action/Comedy/Romance, isinya tinggal **17 kartu** (kurang dari 20 →
   baris bolong), dan yang terbuang justru film ber-rating TERTINGGI: *Contamination* 8,6 (Horror) dan
   *Dhurandhar* 8,2 (Crime). Jadi seksi ini disaring **rating + tahun**, genre dibiarkan bebas.
2. **"tahun 2026 sampai 2025" diartikan "dua tahun terbaru yang ada di katalog"**, dihitung sendiri —
   bukan angka 2025/2026 yang diketik tetap. Hari ini hasilnya sama persis (2026 & 2025); bedanya,
   tahun depan ia ikut maju sendiri, tidak jadi bohong seperti tab bertulis "2026" yang pernah
   diperingatkan di `tahunTerbaru` (`lib/tab-katalog.ts:62`).
3. **"Update Terbaru" = seksi "Film Terbaru" yang sekarang, berganti nama.** Isinya film paling baru,
   semua genre — persis bunyi permintaan nomor 2.

## Yang TIDAK dibangun (sengaja, biar tak salah harap)

- **Seksi "Drama Asia" HILANG dari beranda.** Daftar owner tepat empat seksi dan nama itu tak ada di
  sana. Akibatnya: dari 40 drama katalog, yang tampil di beranda cuma lewat seksi "Terpopuler" (20
  kartu). Drama tetap lengkap di halaman `/katalog` — tak ada yang terhapus.
- **Dracin · Drakor · Film China · Film India belum bisa jadi saringan.** Keempatnya soal NEGARA asal,
  dan kolom `country` katalog drama **0 dari 40 terisi** — menyaringnya sekarang menghasilkan baris
  kosong. Yang dibangun: "Terpopuler" tetap urut jumlah penonton terbanyak, apa adanya.
- **"cerita menarik" tidak bisa diukur mesin.** Yang ada di data cuma rating. Jadi "kualitas bagus +
  cerita menarik + rating tinggi" ketiganya diwakili satu hal yang memang terukur: rating.
- Tidak menambah tab/halaman baru. "Kualitas Terbaik" cuma seksi di beranda; tombol **SEMUA**-nya
  mengantar ke `/film` yang sudah ada.

## Yang ikut tersenggol

| Fitur/halaman lain yang memakai bagian ini | Sudah ada penjaganya? |
|---|---|
| Halaman depan `/` (pengunjung belum login) | ✅ `tests/urutan-seksi-beranda.test.ts` |
| Halaman `/beranda` (sesudah login) — kembar dengan `/` lewat `BadanKatalog` | ✅ tes yang sama |
| Halaman `/katalog` (deret tab + daftar drama) | ✅ `tests/tab-katalog-*.test.ts` — **tidak diubah**: tab tetap utuh, cuma seksi di beranda yang berubah |
| Baris "Film Terbaru" versi lama di `CatalogBrowser` | ⚠️ komponennya **sudah tak dipakai halaman mana pun** (dicek: nol import) |
| Serial Playly yang dulu numpang di "Drama Asia" | ⚠️ rumahnya pindah ke "Update Terbaru" — nol efek hari ini (nol video ditandai serial), tapi tanpa pindah ini ia tak punya tempat sama sekali |

## Lima kepala bahasan (seksi BARU "Kualitas Terbaik")

1. **Alur pengguna:** buka beranda → baris pertama di bawah poster hitam bertulis "Kualitas Terbaik"
   → 20 poster film rating tinggi terbitan dua tahun terakhir, urut rating tertinggi → klik poster =
   halaman tonton film itu; klik **SEMUA** = `/film`.
2. **Data & siapa boleh lihat:** nol data baru disimpan, nol data pribadi tersentuh. Isinya dihitung
   dari daftar film publik yang sudah diambil halaman itu — tak ada pembacaan tambahan ke database
   maupun ke penyedia luar, jadi halaman tidak jadi lebih lambat.
3. **Kalau gagal:** penyedia film mati → kolamnya kosong → seksinya **tidak digambar** (bukan baris
   hampa), sisa halaman utuh. Kalau kolam ada tapi tak satu pun lolos ambang rating, ada jaring
   pengaman berlapis: turun ke "dua tahun terbaru tanpa ambang", lalu ke "rating tertinggi apa pun
   tahunnya" — baris paling atas beranda tidak boleh bolong.
4. **Batas/skala:** 20 kartu per seksi (`TAB_GRID_ITEMS`), kolam terukur 623 film bersampul. Semua
   perhitungan jalan di server atas data yang sudah di tangan.
5. **Cara uji:** owner buka `layarindo.com` → empat judul baris harus berurutan Kualitas Terbaik →
   Update Terbaru → Terpopuler → Rekomendasi. Tes otomatis: `tests/urutan-seksi-beranda.test.ts`
   (urutan + nama) dan `tests/film-seksi.test.ts` (isi + larangan judul kembar).

## Pre-mortem (1 kalimat, wajib >3 langkah)

Anggap semuanya sudah dikerjakan dan hasilnya nol guna bagi owner — penyebab paling mungkin:
**"Kualitas Terbaik" dan "Rekomendasi" menampilkan judul yang sama**, sebab keduanya mengurut rating
dari SATU kolam, sehingga owner melihat dua baris kembar dan menyimpulkan tak ada yang berubah.
Terukur: **3 dari 20** judul Rekomendasi hari ini juga masuk Kualitas Terbaik (*Contamination*,
*Dhurandhar*, *Kantara - A Legend: Chapter 1*). Jawabannya masuk rencana → Rekomendasi WAJIB
mengecualikan judul yang sudah diambil Kualitas Terbaik, dan larangan itu dijaga tes.

## Langkah kerja

1. `lib/film-seksi.ts` — tambah `filmSeksiKualitasTerbaik` (dua tahun terbaru + ambang rating, urut
   rating) + jaring pengaman berlapis; beri `filmSeksiRekomendasi` parameter `kecuali` supaya tak
   mengulang judul seksi di atasnya.
2. `lib/tab-katalog.ts` — tambah penanda seksi `SEKSI_KUALITAS` + judulnya; `URUTAN_SEKSI_BERANDA`
   jadi `[SEKSI_KUALITAS, SEKSI_FILM, "terpopuler", "rekomendasi"]`.
3. `lib/beranda-video.ts` — `JUDUL_BARIS_VIDEO` "Film Terbaru" → "Update Terbaru".
4. `app/components/beranda/TabKatalogTampilan.tsx` — gambar seksi baru; serial Playly pindah numpang
   ke "Update Terbaru"; Rekomendasi menerima daftar `kecuali`.
5. Perbarui penjaga yang ikut berubah artinya: `tests/urutan-seksi-beranda.test.ts`,
   `tests/jenis-video.test.ts`, `tests/seksi-film-depan.test.ts`, `tests/film-seksi.test.ts`.
6. Gerbang pra-rilis `npm run gerbang` (hapus `.next` → build → tsc → test), lalu laporkan ke owner
   dengan langkah klik yang bisa dia coba sendiri. `git push` ke `origin main` **menunggu izin owner**
   (AGENTS.md §5.5).
