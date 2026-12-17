# 2026-12-16 — Poster katalog Playly (2:3) menggantikan thumb di kartu film

## 1. Apa yang berubah + kenapa

Playly memberi tahu (2026-12-16) bahwa mereka kini mengirim **poster katalog tegak 2:3** di field
`poster`, terpisah dari `thumb` (16:9, sampul pemutar). Selama ini kartu film Layarindo memotong
`thumb` menjadi tegak. Playly meminta: poster ada → tampilkan; poster `null` → tulis **"No poster"**;
`thumb` **tidak boleh** dijadikan poster dalam keadaan apa pun.

Keputusan owner/rekan di sesi ini:
- Urutan gambar kartu: **poster IMDb pilihan admin → poster Playly → "No poster"**
  (aturan IMDb-menang 2026-10-08 tetap berlaku).
- Poster kosong → tulisan "No poster", **bukan** thumb.

Perilaku baru:
- Kartu film tegak (beranda, /film, saran pencarian, panel "film terkait", QC admin) memakai `poster`.
- `thumbnail` tetap ada untuk hal yang memang 16:9: sampul pemutar, gambar pratinjau
  bagikan (`/api/thumb/[id]`, OG, JSON-LD), daftar 16:9 (`PlaylyVideoGrid`, pilih film Nobar,
  picker admin).
- Webhook menyimpan `video.poster` sebagai `posterUrl` (lewat penyaring https/gambar raster yang sama
  dengan thumb — SVG/`javascript:` ditolak).
- **`video.updated` sekarang ditangani** (dulu diabaikan 200). Hanya MEMPERBARUI baris yang sudah ada;
  `status` & `receivedAt` dipertahankan, jadi video yang sudah ditarik **tidak** tampil lagi dan
  urutan tidak melompat. Video tak dikenal → 200 `updated:false`, tidak dibuat baris.

**Skrip isi-ulang Playly (`ambil-poster-playly.mjs`) + SQL `UPDATE drama SET poster_url…` TIDAK
dipakai**: Layarindo tak punya tabel/kolom itu. Katalog diambil ulang dari Playly tiap 5 menit, jadi
poster ikut terbawa otomatis; baris webhook lama mendapat posternya saat Playly mengirim
`video.updated`/`video.published` berikutnya.

⚠️ **Dampak yang terlihat penonton:** seksi film beranda hanya memuat film yang punya gambar
(`lib/baris-atas.ts`) — kini artinya "punya poster". Film tanpa poster IMDb maupun poster Playly
**hilang dari seksi beranda** (tetap ada di /film & pencarian, kartunya bertuliskan "No poster")
sampai kreator memasang poster di Playly.

## 2. Berkas yang disentuh

- `lib/playly.ts` — `POSTER_KEYS` baru; `"poster"` dikeluarkan dari `THUMB_KEYS`; `PlaylyVideo.poster`
- `lib/poster-kartu.ts` (baru) — `pilihPosterKartu`, satu-satunya tempat aturan prioritas poster
- `lib/playly-publik.ts`, `lib/playly-gabungan.ts` — field `poster` di `PlaylyVideoPublik`; `thumbnail` kembali = thumb asli
- `lib/playly-webhook.ts` — baca `posterUrl`; event `video.updated`
- `lib/store.ts` — `PlaylyWebhookVideo.posterUrl?`; fungsi baru `perbaruiPlaylyWebhookVideo`
- `app/api/webhooks/playly/route.ts` — simpan `posterUrl`; cabang `video.updated`
- `app/components/beranda/KartuVideo.tsx` — gambar dari `poster`, tulisan "No poster"
- `lib/baris-atas.ts` — saringan seksi beranda memakai `poster` (dipakai `app/page.tsx` & `app/beranda/page.tsx`)
- `lib/saran-cari.ts` — saran pencarian memakai `poster`
- `app/tonton/[id]/page.tsx` — panel film terkait memakai `poster` (sampul pemutar & OG tetap thumb)
- `app/api/admin/playly/qc/route.ts` — QC Film memeriksa `poster` (tampil "Belum ada poster" kalau kosong)
- 23 berkas `tests/` — fixture ditambah `poster`; 14 tes baru (parser katalog, parser webhook, route `video.updated`, aturan prioritas, kartu "No poster")

## 3. Butuh SQL migrasi?

**Tidak.** Baris webhook disimpan sebagai dokumen JSON (`sbDocGet/sbDocSet`); field baru opsional.

## 4. Butuh env baru di Vercel?

**Tidak.**

## 5. Bukti yang sudah dijalankan

- `ALLOW_FILE_MODE=1 npm run gerbang` → **GERBANG LOLOS** (build sukses · `tsc` 0 error · 243 berkas / **3544 tes** lulus · nol berkas env ter-stage)
- Uji-balik: memasang lagi "thumb jadi cadangan poster" + `"poster"` di `THUMB_KEYS` → 2 tes penjaga MERAH; dikembalikan → hijau.
- Diperiksa langsung ke Playly 2026-12-16: `GET /api/public-video?id=1796705460188` membawa `poster` terisi;
  `id=1790839777840` membawa `poster: null`.
- ❓ **BELUM terverifikasi:** apakah `GET /api/videos` (sumber utama daftar) juga membawa `poster`.
  Kunci di komputer rekan ditolak 401. Pesan Playly hanya menyebut `/api/public-video` dan `/api/catalog`.
  **Owner wajib cek sebelum rilis** (langkah 6.1) — kalau `/api/videos` tidak membawa `poster`, hampir
  semua film tanpa poster IMDb akan bertuliskan "No poster" dan hilang dari beranda.

## 6. Cara owner mencoba sendiri

1. **Sebelum rilis** — dengan kunci produksi:
   `curl -s -H "X-Playly-Key: <kunci>" "https://playly-hosting-video.up.railway.app/api/videos?limit=5"`
   → tiap video harus punya field `poster` (boleh `null`). Kalau field itu tidak ada sama sekali,
   **jangan rilis**; kabari rekan/Playly dulu.
2. Sesudah tayang, buka beranda → kartu film memperlihatkan poster tegak yang tidak terpotong;
   film yang dicocokkan IMDb tetap memakai poster IMDb.
3. Buka `/film` → cari film yang belum punya poster (mis. "28 Years Later The Bone Temple") →
   kartunya bertuliskan **"No poster"**; klik → halaman tonton tetap memperlihatkan sampul pemutar (thumb).
