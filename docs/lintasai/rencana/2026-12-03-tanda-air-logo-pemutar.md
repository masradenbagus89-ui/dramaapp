# Rencana: Tanda air (watermark) logo Layarindo di atas video

- **Tanggal:** 2026-12-03
- **Tangga bobot:** BERAT — fitur BARU (AGENTS.md §4.0).
- **Diminta owner:** logo Layarindo di pemutar video — pojok kiri atas, jarak 15–20px, ukuran 100–150px menyesuaikan layar, tetap di tempatnya saat diputar/dijeda/fullscreen/di HP, tidak mengganggu tombol, menempel di atas video (bukan dibakar ke berkas video), **tanpa mengubah desain pemutar yang sudah ada**.
- **Status:** rencana DISETUJUI owner 2026-12-03 lewat popup 4 pertanyaan (semua jawaban = opsi rekomendasi).

---

## Keputusan owner (popup 2026-12-03)

| Pertanyaan | Jawaban owner |
|---|---|
| Pemutar mana? | **Keduanya** — pemutar drama (`/feed`) + pemutar film (`/tonton`, `/film`, nobar) |
| Aset logo? | **Lockup penuh** `public/logo-layarindo.png` (lambang + tulisan "Layarindo") |
| Pojok kiri atas pemutar drama sudah dipakai tombol Kembali | **Sejajar di kanan tombol** — tombol Kembali TIDAK digeser |
| Ukuran & kepekatan | **Menyesuaikan 100–150px**, kepekatan ±70% + bayangan tipis |

---

## Kenapa dikerjakan

Video Layarindo tayang polos tanpa identitas. Kalau seseorang merekam layar lalu menyebarkannya ulang, tidak ada apa pun di gambar itu yang menyebut asalnya.

Syarat nomor 7 owner ("di atas video, bukan bagian permanen dari file video") menentukan caranya: logo = **lapisan HTML di atas elemen `<video>`**, bukan dibakar ke `.mp4`. Tidak ada video yang perlu diproses ulang, nol biaya encoding, dan logonya bisa diganti cukup dengan mengganti satu berkas gambar.

---

## ✅ Terverifikasi (dibaca langsung di kode, bukan ingatan)

**Situs ini punya DUA pemutar video asli, bukan satu** — fakta yang paling mengubah bentuk pekerjaan:

| Pemutar | Berkas | Halaman | Bentuk |
|---|---|---|---|
| Pemutar drama | `app/components/FeedPlayer.tsx` | `/feed/[id]` (tujuan redirect `/watch/[id]/[ep]`) | video tegak ala TikTok, geser ke atas = episode berikutnya |
| Pemutar film | `app/components/player/PlaylyPlayer.tsx` | `/tonton/[id]`, `/film`, nobar `/watch-room/[token]` | layar lebar 16:9 |

- Keduanya elemen `<video>` asli milik kita, bukan iframe orang lain — `FeedPlayer.tsx:783`, `PlaylyPlayer.tsx:552`.
- Kontrol video semuanya buatan sendiri: `PlaylyPlayer.tsx:576` menulis `controls={false}` dengan alasan tertulis; `FeedPlayer` tidak memakai atribut `controls` sama sekali. Tidak ada tombol browser tersembunyi yang bisa bertabrakan dengan logo.
- **Ketentuan nomor 5 (fullscreen) aman secara struktural.** Tombol layar-penuh di kedua pemutar memanggil `requestFullscreen()` pada **kotak pembungkusnya**, bukan pada elemen videonya: `FeedPlayer.tsx:562` (`containerRef`) dan `PlaylyPlayer.tsx:408` (`wadahRef`). Kalau yang di-fullscreen elemen `<video>`-nya, semua lapisan HTML di atasnya **pasti lenyap** — tidak ada tambalan yang mungkin. Tidak ada `webkitEnterFullscreen` di repo ini.
- `public/logo-layarindo.png` — 423×96 piksel, latar **benar-benar transparan** (gambarnya dibuka, bukan ditebak dari nama berkas).
- **SVG yang ada TIDAK cocok untuk watermark.** `public/logo-layarindo-ikon.svg` punya `<rect ... fill="url(#emas)">` — kotak latar emas pekat menutupi seluruh kanvas. Itu ikon aplikasi; ditempel di video jadi kotak oranye solid. Ketentuan nomor 1 karena itu dipenuhi lewat **PNG transparan**, bukan SVG.
- Pojok kiri atas pemutar film **kosong total**.
- Pojok kiri atas pemutar drama **sudah dipakai tombol "Kembali"** — `FeedPlayer.tsx:855-861`, `left-3 top-3`, 36×36 piksel.
- **"Panggung" wajib dipakai di pemutar drama.** `FeedPlayer.tsx:847-853` = kotak tak terlihat seukuran gambar video yang benar-benar tampil. Komentarnya (`:833-846`) mencatat bug yang **pernah tayang di produksi** (diperbaiki 2026-10-01, rilis `585cfaa`): overlay yang menempel ke tepi *layar* mendarat di pita hitam samping saat dibuka di laptop, dan tak terlihat sama sekali di HP sehingga lolos lama.
- Tes penjaga yang harus tetap hijau: `tests/pemutar-panggung.test.ts` (5 pemeriksaan) dan `tests/nama-dan-logo-layarindo.test.ts:59-69` (melarang kode menyebut `/logo.png` / `/logo-mark.png` — logo kita `/logo-layarindo.png`, aman).
- **Jebakan tersembunyi di tes panggung:** `belahPanggung()` (`tests/pemutar-panggung.test.ts:62-81`) menghitung kedalaman dengan mencacah `<div` versus `</div>`. Menulis `<div ... />` menutup-sendiri di dalam panggung **menaikkan hitungan tanpa penutup** dan merusak tes itu. Karena itu logo dipasang sebagai **komponen React bernama kapital**.
- Pola logo di proyek ini memakai `<img>` biasa + `eslint-disable`, bukan `next/image` — `TopNav.tsx:208-214`, `KepalaKatalog.tsx:106-113`, `login/page.tsx:29`.
- `cn()` di `lib/utils.ts:4`; komponen `app/components/player/` memakai `export default function` (`PlayerControls.tsx:10`).
- **Temuan sampingan:** `next.config.ts:201` masih mendaftarkan nama logo **lama** (`/logo.png`, `/logo-mark.png`) untuk cache gambar browser. Logo aktif tidak ada di daftar → dikirim `max-age=0` (komentar `:196-197` mengukur ~0,27 detik per berkas di produksi).

## ❓ Asumsi (angka yang belum dilihat mata owner)

- Kepekatan **70%** + bayangan tipis. Satu konstanta, digeser satu baris.
- Lebar **28% dari lebar video**, dibatasi 100–150px. Satu konstanta.
- Logo **selalu tampil**, tidak ikut memudar bersama tombol saat kontrol disembunyikan — bacaan atas ketentuan 5 ("tetap di posisi yang sama ketika video diputar"); watermark yang hilang saat kontrol memudar tidak lagi berfungsi sebagai cap kepemilikan.

---

## Yang TIDAK dibangun (sengaja)

1. **Logo tidak ikut ke berkas video yang diunduh.** Pemutar drama punya tombol unduh (`onDownload`); berkas `.mp4` yang terunduh adalah berkas asli dari server — polos. Membuatnya ber-logo berarti re-encode setiap video = pekerjaan server berjam-jam, yang justru ditolak ketentuan 7 owner.
2. **Logo tidak muncul di Picture-in-Picture.** `PlaylyPlayer.tsx:395` menyerahkan video mentah ke browser; jendela PiP hanya menampilkan gambar video, tidak bisa menampung lapisan HTML. Batasan browser, bukan pilihan kita. Tombolnya hanya ada di layar lebar.
3. **Logo tidak muncul saat video di-cast ke TV** — alasan sama dengan nomor 2.
4. **Pemutar video eksternal tidak dipasangi.** `app/components/EmbedPlayer.tsx:55` = `<iframe>` milik situs lain (`/video-eksternal`, pratinjau admin). Kita tidak bisa menulis ke dalam bingkai milik orang, dan logo yang ditempel di atasnya lenyap begitu penonton menekan fullscreen penyedia itu — memasangnya hanya memberi rasa aman palsu.
5. **Pratinjau poster saat kursor lewat** (`Poster.tsx:120`) dan **video latar halaman detail drama** (`HeroDramaMedia.tsx`) tidak dipasangi — cuplikan bisu tanpa kontrol, bukan tontonan.
6. **Perekaman layar tetap membawa logo** — itu gunanya. Yang tidak terlindungi hanya tiga hal di atas.

---

## Yang ikut tersenggol

| Fitur/halaman lain | Sudah ada penjaganya? |
|---|---|
| `/feed/[id]` — tombol Kembali, gerigi, rail Suka/Komentar, panel bawah | ✅ `tests/pemutar-panggung.test.ts` (5 hal tata letak) |
| `/tonton/[id]` | ⚠️ belum → ditutup `tests/tanda-air-pemutar.test.ts` (baru) |
| `/film` (pemutar tertanam di atas daftar) | ⚠️ sama, ikut tertutup tes baru |
| Nobar `/watch-room/[token]` | ⚠️ belum; tombol "ketuk untuk nyalakan suara" di **tengah atas** (`RuangNobar.tsx:175`), logo di **kiri atas** → dicek tidak bertabrakan |
| Logo header situs, halaman masuk & daftar | ✅ `tests/nama-dan-logo-layarindo.test.ts` — hanya tersenggol kalau langkah 7 (cache) diambil |

---

## Lima kepala bahasan

1. **Alur pengguna:** penonton membuka drama/film → video mulai → logo sudah ada di sudut kiri atas → jeda, putar lagi, layar penuh, HP diputar tidur → logo tetap di sudut yang sama, ukurannya menyesuaikan sendiri.
2. **Data & siapa boleh lihat:** `n/a` — nol data disimpan, nol kiriman ke server, tidak menyentuh database maupun akun.
3. **Kalau gagal:** satu-satunya kegagalan = berkas gambar tidak termuat. Akibatnya logo tidak tampil, **video tetap berjalan normal**; karena `alt=""` + `aria-hidden`, browser tidak menampilkan ikon gambar rusak. Tidak ada yang bisa membuat video berhenti.
4. **Batas/skala:** `n/a` — satu PNG 32 KB yang disimpan browser dan dipakai ulang di semua video.
5. **Cara uji:** tes otomatis + 3 langkah klik di situs asli (bagian Verifikasi).

---

## Pre-mortem

> Anggap semua sudah dikerjakan dan hasilnya nol guna bagi owner — penyebab paling mungkin?

**Logo terpasang tapi owner tidak melihatnya di tempat dia menonton.** Dua jalur nyata, dua-duanya sudah ditutup di rencana ini:

- Logo mendarat di **pita hitam** samping video saat dibuka di laptop — persis bug yang sudah pernah tayang 2026-10-01. Ditutup: logo wajib di dalam panggung + **tes yang merah kalau ia keluar lagi** (langkah 5).
- Owner mengujinya di `localhost`, dan di sana video memang tidak diputar — bukan bug, tapi terbaca seperti gagal. Ditutup: verifikasi disusun untuk **situs asli**, dan tangkapan layar persetujuan diambil dengan catatan jelas bahwa gambar videonya boleh hitam.

---

## Tahapan

Satu putaran kode, dengan **satu gerbang persetujuan di tengah** — supaya tidak terulang kejadian lama: persetujuan lewat popup, lalu dibatalkan setelah melihat layarnya.

1. **Tahap 1 — kode + tes + tangkapan layar.** Belum ada yang tayang. Kalau ukuran/kepekatan/letaknya belum pas, yang digeser cuma angka konstanta.
2. **Tahap 2 — rilis.** `npm run gerbang`, lalu owner menekan tombol rilis dan mengecek di situs sungguhan.

---

## Langkah kerja

1. **Simpan rencana ini** + 1 baris penunjuk di `docs/lintasai/INDEX.md`.
2. **Komponen bersama BARU** `app/components/player/TandaAirLayarindo.tsx` — satu berkas dipakai dua pemutar supaya ukuran/kepekatan/aset mustahil menyimpang (§3.3). Isi: `<img src="/logo-layarindo.png" alt="" aria-hidden>` + konstanta `LEBAR_LOGO = "clamp(100px, 28%, 150px)"` (**persennya mengacu ke kotak induk = lebar video, bukan lebar layar** — kalau memakai satuan layar, di laptop logo melar 150px di atas video tegak yang cuma selebar kolom) + `pointer-events-none` berkomentar-kenapa + `opacity-70` + bayangan tipis. Posisi lewat prop `className`.
3. **Pasang di pemutar film** `PlaylyPlayer.tsx` — di dalam `{videoUrl && (...)}`, sesudah tombol putar tengah (`:614-625`), `className="left-4 top-4 z-10"`. `left-4 top-4` = **16 piksel**, tepat di tengah rentang 15–20px. `z-10` sengaja: di atas video dan lapisan tombol putar transparan, **di bawah** panel "Coba lagi" (`z-20`, `:537`) dan gerbang usia 18+ (`z-30`, `:517`) → logo tidak pernah melayang di atas pesan error.
4. **Pasang di pemutar drama** `FeedPlayer.tsx` — **di dalam panggung** (`:847-977`), sesudah tombol Kembali, `className="left-14 top-3 z-20 flex h-9 items-center"`. `left-14` = 56px (tombol Kembali berakhir di 48px, sisa jarak 8px). `flex h-9 items-center` memusatkan logo sejajar tombol Kembali berapa pun tingginya nanti; konsekuensi angkanya, jujur: jarak tepi atas jadi **13–18 piksel**, bukan persis 15–20 — sejajar rapi dinilai lebih penting daripada selisih 2 piksel. Dipasang sebagai **komponen**, bukan `<div>`, karena pencacah `<div` di tes panggung.
5. **Penjaga permanen BARU** `tests/tanda-air-pemutar.test.ts` — pola baca-berkas-sumber seperti `tests/pemutar-panggung.test.ts`. Mengunci 6 hal yang kalau rusak **tidak menimbulkan error apa pun**: (1) terpasang di kedua pemutar · (2) `pointer-events-none` masih ada · (3) di `FeedPlayer` berada **di dalam panggung** · (4) aset `/logo-layarindo.png` dirujuk **dan berkasnya ada** · (5) `aria-hidden` masih ada · (6) **ketentuan 5 owner dikunci**: `requestFullscreen()` di kedua pemutar masih dipanggil pada kotak pembungkus, **bukan** pada `videoRef`.
6. **Tunjukkan dulu, baru rilis** — tangkapan layar kedua pemutar ke owner, dengan catatan tegas: gambar videonya boleh hitam karena video memang tidak berjalan di localhost; yang dinilai letak, ukuran, kepekatan.
7. **(Opsional, owner boleh menolak)** Betulkan daftar cache logo `next.config.ts:201` — masih menyebut dua nama lama yang bahkan dilarang `tests/nama-dan-logo-layarindo.test.ts`. Risikonya satu, sudah tertulis di `:199-200`: mengganti logo dengan **nama berkas yang sama** membuat sebagian penonton melihat versi lama sampai 1 hari.

---

## Verifikasi

```
npm run gerbang
```

Menjalankan berurutan: hapus `.next` → `npm run build` → `npx tsc --noEmit` → `npm test` → periksa nol berkas env/kunci ter-stage. Urutan tidak boleh dibalik (`build` wajib sebelum `tsc`).

🪤 Hentikan `next dev`/`next start` lokal dulu — langkah pertama menghapus folder yang sedang dipakai server itu.

**Uji-balik penjaganya** (membuktikan tesnya bisa merah, bukan hijau palsu): hapus sementara `pointer-events-none` → harus MERAH; kembalikan → hijau. Ulangi dengan memindahkan watermark ke luar panggung.

**Cara owner mencoba sendiri — situs asli, bukan localhost:**

1. Buka situs → pilih satu **film** → logo muncul di pojok kiri atas gambar.
2. Tekan **jeda**, lalu **layar penuh** → logo tetap di pojok kiri atas, ukurannya ikut membesar.
3. Buka satu **drama** dari HP → logo duduk di sebelah kanan tanda panah "kembali", keduanya utuh. Ketuk tepat di atas logo → video tetap jeda/putar seperti biasa (logo tidak menelan ketukan).

---

## Giliran owner

1. Menilai tangkapan layar langkah 6 — ukuran, kepekatan, letak.
2. Memutuskan langkah 7 (perbaikan cache logo) diambil atau dilewati.
3. Menekan tombol rilis: `git push` ke `origin main` (izin milik owner, AGENTS.md §5.5).
4. Mengecek di situs sungguhan dengan 3 langkah di atas.

Nol SQL, nol env baru — fitur ini murni tampilan.
