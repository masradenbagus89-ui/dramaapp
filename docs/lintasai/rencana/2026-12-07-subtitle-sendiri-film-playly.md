# Subtitle sendiri untuk film Playly — lepas dari ketergantungan mitra

> 2026-12-07 · permintaan owner: *"sebagian film di layarindo subtitlenya mati, kalau kita
> hidupkan subtitle sendiri gimana jadi tidak bergantung dengan mitra playly"*

## 0. Keputusan owner (lewat popup, 2026-12-07)

| Pertanyaan | Jawaban owner |
|---|---|
| Cara isi | **Tempel alamat atau teksnya** di panel admin (bukan unggah berkas) |
| Sumber teks subtitle | **Belum punya sama sekali** |
| Pakai subtitle kiriman Playly | **Ya**, punya mitra dipakai kalau ada; punya kita menang |

Jawaban kedua = risiko utama rencana ini, ditangani di PRE-MORTEM §3.

## 1. Laporan kondisi nyata

✅ **Terverifikasi** (dibuka berkasnya / dipanggil langsung hari ini):

1. Film Playly diputar elemen `<video>` MILIK KITA, bukan `<iframe>` mitra —
   `app/components/player/PlaylyPlayer.tsx:558-561`. Inilah yang membuat subtitle sendiri
   mungkin: kalau masih iframe, isi kotaknya beda domain dan mustahil disentuh dari luar.
2. Subtitle film **dipatok mati di kode untuk SEMUA film**, bukan sebagian:
   `PlaylyPlayer.tsx:70` (`SUBTITLE_MATI` hanya satu opsi) + `:831` (`onPilih: () => undefined`).
   Yang terlihat "ada subtitle" di sebagian film = **hardsub**, teks yang sudah menyatu ke
   gambar sejak dari sumbernya — tidak lewat menu dan tidak bisa dimatikan.
3. **Mesin subtitle sendiri SUDAH JALAN** di halaman drama: `app/api/subtitle/route.ts`,
   `lib/subtitles.ts`, pemasangan `<track>` + penggambaran cue sendiri di
   `app/components/FeedPlayer.tsx:362-395` & `:789-795`. 19 dari 34 drama memakainya.
   Jadi ini **menyambung mesin yang sudah terbukti**, bukan membangun dari nol.
4. Balasan Playly `/api/public-video` **sekarang membawa** `subtitleVtt`, `subtitleLang`,
   `subtitles`, `subtitleVersi`, `terimaKirimanSubtitle`, `subtitleStyle` — semuanya kosong
   pada sampel yang dicek, dan **belum pernah dibaca situs kita** (grep nol hasil).
   Komentar `PlaylyPlayer.tsx:66-67` ("Playly TIDAK mengirim subtitle, dicek 2026-09-09")
   sudah USANG dan ikut diperbaiki.
5. **Nol SQL, nol env baru.** Tabel `app_data` (key→value) sudah menampung 10+ dokumen
   `playly:*` (`lib/store.ts:1311-1736`). Menambah subtitle ikut pola yang sama.
6. Panel admin **belum punya satu pun jalur unggah berkas** (seluruh `app/api/admin`
   bertukar JSON) — alasan kuat kenapa "tempel" dipilih dan unggah tidak.

❓ **Belum terverifikasi:**

- Berapa film di katalog yang sudah punya nomor IMDb (kunci pencarian subtitle otomatis).
  Kunci API Playly tidak tersimpan lokal, jadi daftar lengkap tak bisa ditarik dari sini.
- Apakah `terimaKirimanSubtitle` bisa dinyalakan owner dari dashboard Playly.

## 2. Yang TIDAK dibangun (sengaja)

- **Unggah berkas dari komputer** — ditolak owner lewat popup; juga jalur baru yang menuntut
  pagar keamanan tersendiri.
- **Pembuat subtitle otomatis** (transkrip suara / terjemahan AI) — berbiaya jalan per film,
  ditawarkan terpisah sesudah fondasi ini terbukti.
- **Subtitle per episode** — film Playly satu video utuh tanpa episode.

## 3. PRE-MORTEM

> Anggap semua ini sudah jadi dan hasilnya NOL guna bagi owner. Penyebab paling mungkin?

**Owner tidak pernah mengisi satu pun subtitle** — kotaknya ada tapi kosong selamanya, karena
owner menjawab "belum punya teks sama sekali" dan mencari berkas per film terasa merepotkan
tanpa panduan. Penonton tak pernah melihat bedanya.

Tiga penangkal, masuk ke lingkup:

1. **Subtitle contoh siap-tempel** disertakan, supaya owner bisa membuktikan fiturnya bekerja
   di hari yang sama tanpa perlu mencari apa pun dulu.
2. **Panduan 3 langkah** cara mendapatkan berkas subtitle, ditulis di layar admin itu sendiri.
3. **Hitungan kemajuan** di panel admin ("x dari y film sudah ada subtitle") supaya terlihat
   mana yang belum.

Penyebab kedua: **subtitle tidak sinkron** dengan video (film sama, versi potongan beda) →
penonton justru terganggu. Penangkal: **penggeser waktu (offset)** dalam detik, bisa diubah
admin tanpa mengedit berkas.

## 4. Rancangan

### 4.1 Alamat diambil SEKALI saat Simpan, bukan tiap penonton

Keputusan terpenting. Saat admin menempel alamat, server mengambil isinya **sekali saat tombol
Simpan ditekan**, lalu menyimpan TEKS-nya. Penonton tidak pernah memicu pengambilan ke luar.

Tiga alasan:
- **Keamanan** (rak owasp, butir anti-SSRF): `fetch(alamat dari user)` adalah pola yang
  di-flag. Dengan cara ini permukaannya menyusut jadi satu titik, hanya bisa disentuh admin
  yang sudah login — bukan tiap penonton yang memutar film.
- **Tahan putus**: alamat subtitle di internet sering mati. Sekali tersimpan, subtitle tetap
  jalan selamanya.
- **Cepat**: penonton membaca dari database kita, bukan menunggu server orang lain.

Pagar SSRF di titik ambil itu: hanya `https`, tolak alamat yang menunjuk IP internal/localhost,
`redirect: "manual"` (302 tidak boleh membelokkan server kita ke dalam), timeout, dan batas
ukuran unduhan.

### 4.2 Penyimpanan — dua dokumen, bukan satu

- `playly:subtitle:<videoId>` → isi subtitle satu film (teks VTT + bahasa + offset).
- `playly:subtitle` → **indeks ringan**: `{ videoId: { lang, ukuran, diperbaruiPada } }`,
  tanpa teks.

Kenapa dipisah: subtitle film 2 jam ≈ 60-120 KB. Kalau semua ditumpuk di satu dokumen, 100 film
= belasan MB yang ikut tertarik **tiap kali** panel admin menghitung "sudah ada subtitle atau
belum". Indeks ringan membuat panel admin tetap cepat, dan isi berat hanya ditarik saat film
itu benar-benar diputar. Pola satu-dokumen-per-id sudah dipakai `rating:<id>` & `comments:<id>`.

### 4.3 SRT otomatis diubah jadi VTT

Berkas subtitle di internet mayoritas `.srt`; browser **hanya** mengerti `.vtt`. Pengubahnya
fungsi murni di `lib/playly-subtitle.ts` (tanpa jaringan/database) supaya bisa diuji sendiri —
dan aturan inilah yang paling rawan salah (koma vs titik pada milidetik).

### 4.4 Urutan sumber subtitle di pemutar

1. Subtitle milik kita (`playly:subtitle:<id>`) — **selalu menang**.
2. Kalau tidak ada: `subtitleVtt`/`subtitles` dari balasan Playly.
3. Kalau dua-duanya kosong: menu tetap menampilkan "Mati" + alasannya, seperti sekarang.

Mandirinya terjaga: Playly cuma cadangan, dan kalau mereka putus subtitle kita jalan terus.

### 4.5 Berkas yang disentuh

| Berkas | Status | Isi |
|---|---|---|
| `lib/playly-subtitle.ts` | BARU | fungsi murni: SRT→VTT, validasi, geser waktu, batas ukuran |
| `lib/store.ts` | ubah | baca/tulis dokumen subtitle + indeks |
| `app/api/admin/playly/subtitle/route.ts` | BARU | admin simpan/hapus (+ ambil dari alamat) |
| `app/api/playly/subtitle/route.ts` | BARU | penyalur ke pemutar, same-origin |
| `app/components/player/PlaylyPlayer.tsx` | ubah | `<track>` + render cue + menu subtitle hidup |
| panel admin Playly | ubah | kotak tempel + hitungan kemajuan + panduan |
| `tests/playly-subtitle*.test.ts` | BARU | penjaga aturan SRT→VTT & pagar SSRF |

### 4.6 Yang ikut tersenggol

- **Pemutar film** (/tonton, /film, Nonton Bareng) — ketiganya memakai `PlaylyPlayer`.
  Penjaganya ada: `tests/pemutar-playly-kontrol-hp.test.ts`, `tests/pemutar-layar-penuh.test.ts`,
  `tests/nobar-posisi-tombol.test.ts`.
- **Pemutar drama** (`FeedPlayer`) — TIDAK disentuh. Mesinnya ditiru polanya, bukan diubah,
  supaya subtitle drama yang sudah jalan di 19 judul tidak ikut berisiko.
- **Panel admin Playly** — penjaganya `tests/gerbang-pra-rilis.test.ts` menyebut daftar berkas.

## 4.7 TAMBAHAN — tombol "Cari subtitle otomatis" (owner, sore 2026-12-07)

Owner: *"kamu buatkan tombol Cari subtitle otomatis"*. Dikerjakan sesudah fondasi
di atas selesai, dan **kelayakannya diuji lebih dulu** karena tombol yang tidak
menghasilkan apa-apa lebih buruk daripada tidak ada tombol.

### Hasil uji kelayakan (dipanggil sungguhan 2026-12-07)

| Penyedia | Hasil |
|---|---|
| `api.opensubtitles.com` (v1) | **403** "You cannot consume this service" — butuh kunci berbayar |
| `rest.opensubtitles.org` (lama) | **200** ✅ jalan TANPA kunci, langsung ketemu subtitle Indonesia |
| `api.subdl.com` | **403** not_authorized |
| `sub.wyzie.io` | **401** API key required |

Hanya satu yang bisa dipakai → **owner tidak perlu mendaftar atau membayar apa pun**.
⚠️ Tapi ia layanan lama yang bisa dimatikan pemiliknya sewaktu-waktu; karena itu
kegagalannya dibuat **502 + pesan**, bukan daftar kosong (daftar kosong terbaca
sebagai "filmnya memang tak punya subtitle" dan menyesatkan diagnosa nanti).

### Dua temuan yang MENENTUKAN bentuknya

**1. Pencarian bisa memulangkan FILM LAIN.** Diukur: mencari `"The Runner"`
memulangkan **97 hasil**, tiga teratas *Maze Runner The Scorch Trials (2015)*,
*Blade Runner 2099 S01E08*, baru *The Runner 2026* yang benar. Memasang hasil
teratas otomatis = memasang subtitle film lain **tanpa satu pun error** — yang
melihat akibatnya cuma penonton, lewat dialog yang tidak nyambung.
→ **Hasilnya TIDAK PERNAH dipasang sendiri.** Tombol hanya menawarkan daftar
berisi nama berkas + judul + tahun + skor kecocokan; yang memilih tetap manusia.
Nomor IMDb dipakai kalau film sudah dicocokkan, karena ia menunjuk film TERTENTU
sementara judul cuma kata kunci.

**2. Semua berkas mengandung IKLAN.** 4 dari 4 berkas yang diunduh menyelipkan
cue promosi di detik ke-6 (`Watch Online Movies and Series for FREE` +
`www.osdb.link/lm`). Tanpa dibuang, **iklan situs lain tampil di pemutar
Layarindo** kepada seluruh penonton.
→ `buangIklan()` dipasang di `siapkanSubtitle`, yaitu **jalur simpan bersama** —
jadi berlaku untuk tempel manual, alamat, maupun pencarian otomatis. Daftar
penandanya SPESIFIK (`osdb.link`, `opensubtitles`, …), bukan "baris apa pun yang
memuat URL": dialog film sungguhan bisa menyebut alamat web, dan membuangnya
akan menghapus kalimat asli film tanpa ada yang tahu.

### Keamanan — permukaan SSRF dibuat NOL

Browser **tidak pernah mengirim alamat**. Ia mengirim `id` berupa **angka**, dan
server merakit sendiri `https://dl.opensubtitles.org/en/download/file/<id>.gz`
(dibuktikan hari itu: membalas 200 gzip tanpa perlu token `vrf-…` dari balasan).
Ditambah: pengalihan ditolak (bukan diikuti), timeout, batas ukuran, dan
**pagar zip bomb** lewat `maxOutputLength` — berkas gzip beberapa KB bisa
mengembang jadi ratusan MB dan menjatuhkan server.

**Diuji-balik 2 titik, keduanya MERAH lalu dipulihkan hijau:** melepas
`maxOutputLength` → tes zip bomb gagal; melonggarkan pola id → tes penolakan id
non-angka gagal.

### Berkas tambahan

| Berkas | Status |
|---|---|
| `lib/subtitle-cari.ts` | BARU — penilai & pengurut kandidat, fungsi murni |
| `lib/playly-subtitle.ts` | + `buangIklan()`, dipanggil dari `siapkanSubtitle` |
| `app/api/admin/playly/subtitle/cari/route.ts` | BARU — GET cari, POST ambil |
| `app/components/admin/PlaylySubtitleManager.tsx` | + tombol & daftar kandidat |
| `tests/subtitle-cari.test.ts`, `tests/playly-subtitle-cari-route.test.ts` | BARU |

## 5. Gerbang selesai

`npm run gerbang` (hapus `.next` → build → tsc → test → cek nol berkas env ter-stage) harus
hijau sebelum push. Lalu bukti mata: buka satu film, menu titik tiga → Subtitle → pilih
Indonesia → teks muncul di bawah gambar.
