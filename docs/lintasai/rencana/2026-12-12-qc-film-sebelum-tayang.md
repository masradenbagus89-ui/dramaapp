# QC Film sebelum tayang — gerbang pemeriksaan manusia

> 2026-12-12 · permintaan owner · ✅ **TAYANG `21300b1`** (diverifikasi di produksi)
> Bobot: BERAT (fitur baru + menyentuh gerbang penayangan).

## Permintaan asli (verbatim)

> "pada halaman admin layarindo/dramaku, aku perlu fitur QC film. dimana fitur
> tersebut berisikan checklist yang harus di penuhi sebelum film tayang setelah
> di upload melalui dashboard playly. tambahkan status belum di QC dan sudah
> tayang pada video yang sudah di tayangkan. tujuannya adalah memastikan judul,
> poster, film, subtitle sesuai dengan yang sebenar-benarnya"

## Tiga keputusan owner (popup 2026-12-12)

| Pertanyaan | Pilihan owner |
|---|---|
| Film belum lolos QC — penonton lihat? | **Tahan SEMUA, termasuk yang sudah tayang** |
| 763 film yang sudah tayang | **Semua ditandai "Belum di-QC"** |
| Isi checklist | **4 centang: judul · poster · film · subtitle** |

Owner memilih opsi paling ketat setelah akibatnya disebut di muka ("763 film
hilang dari beranda sampai dicentang, ±4 jam kerja non-stop").

## Kondisi nyata yang diukur SEBELUM membangun (bukan ditebak)

Diukur langsung dari `app_data` produksi, 2026-12-12:

| Fakta | Angka |
|---|---|
| Film tayang ke penonton (`playly:cadangan`, disimpan 05:55 UTC) | **763** |
| Sengaja disembunyikan owner (`playly:hidden`) | 76 |
| Dari 763: punya entri IMDb / poster / subtitle | 695 / 682 / 663 |
| Lengkap bertiga | 656 |
| Belum lengkap | 107 |

⚠️ **76 id di `playly:hidden` NOL yang ada di `playly:cadangan`** — karena
cadangan disimpan dari daftar yang SUDAH tersaring hidden. Jangan salah baca
angka itu sebagai "76 film hilang dari 763".

## Inti rancangan

**Mesin tahu data ADA; cuma manusia yang tahu data BENAR.** Poster film lain
yang terpasang di film ini lolos tiap pemeriksaan otomatis. Karena itu keempat
centang ditekan ORANG; mesin hanya dipakai MENOLAK centang yang mustahil benar
(mencentang "poster benar" pada film tanpa poster).

### Berkas baru

| Berkas | Isi |
|---|---|
| `lib/qc-video.ts` | Aturan MURNI: 4 item, status, ringkasan, gerbang, penolak centang |
| `lib/qc-gerbang.ts` | Saklar `QC_GERBANG` (server-only) |
| `app/api/admin/playly/qc/route.ts` | GET fakta 1 film · POST centang 1 item |
| `app/components/admin/PlaylyQcManager.tsx` | Daftar kerja + saringan + paginasi |
| `app/components/admin/PlaylyQcKartu.tsx` | Kartu pemeriksaan 1 film (poster + pemutar + 4 centang) |
| `tests/qc-video.test.ts` · `tests/qc-gerbang.test.ts` | 44 tes |

### Berkas yang diubah

- `lib/store.ts` — dokumen `playly:qc` di tabel `app_data` (**nol migrasi SQL**)
- `lib/playly-gabungan.ts` — gerbang dipasang di `rakitGabungan`, + field `semua`
- `app/api/playly/video/route.ts` — pratinjau admin + salinan pakai `semua`
- `app/admin/videos/playly/IsiPanelPlayly.tsx` — panel QC + fallback pakai `semua`
- `app/components/admin/PlaylyVisibilityManager.tsx` — lencana status di daftar
- `lib/bagian-playly.ts` · `AdminSidebar.tsx` · `PlaylyBagianAktif.tsx` — menu "QC Film"

## Keputusan yang mengikat (jangan dibalik tanpa membaca ini)

1. **`videos` vs `semua`.** `videos` sudah lewat gerbang (penonton); `semua`
   belum (panel QC admin + penyimpan salinan). Saat `QC_GERBANG=0` keduanya
   IDENTIK — jadi pemakaian yang keliru **tidak ketahuan selama saklar mati**.

2. **Salinan menyimpan `semua`, bukan `videos`.** Kalau `videos`, hari pertama
   gerbang menyala (nol film lolos) salinan 763 film tertimpa daftar KOSONG —
   jaring pengaman gangguan Playly lenyap sebelum sempat dipakai.

3. **Syarat pakai salinan diuji dengan `semua.length === 0`.** Kalau `videos`,
   katalog segar yang semuanya ditahan QC terbaca "kosong" lalu salinan LAMA
   menggantikannya — melanggar "salinan tidak boleh menggeser data lebih baru"
   DAN membocorkan film belum-QC lewat pintu cadangan.

4. **Gerbang pemutar beda daftar per PERAN.** Penonton `videos`, admin `semua`.
   Tanpa ini QC mengunci dirinya sendiri: film tak bisa diloloskan tanpa
   diputar, tak bisa diputar sebelum diloloskan.

5. **Catatan QC tak terbaca = SEMUA ditahan** (gagal-aman, rak owasp A10).

6. **Browser menerima RINGKASAN (videoId → jumlah centang), bukan catatan
   penuh.** Audit-trail 4 centang ±300 byte/film = ±229 KB untuk 763 film,
   dibayar ulang tiap panel dibuka. Pola meniru `ringkasImdbUntukAdmin`.

7. **Poster diambil PER FILM lewat GET, tidak dikirim lewat props.** ±110
   karakter × 763 = ±100 KB. `FIELD_IMDB_ADMIN` sengaja MEMBUANG `poster` dari
   data admin — penghematan itu dijaga, bukan dilanggar.

8. **Lencana QC = IKON, bukan kolom ketujuh.** Kolom judul pernah tergencet
   sampai 78px. Komponennya di DASAR `PlaylyVisibilityManager.tsx`, bukan
   inline — `tests/paginasi.test.ts` memeriksa `truncate` dalam 900 karakter
   pertama sesudah tombol judul, dan komentar panjang di sana menjebolnya.

## Bukti (dijalankan, bukan dibaca)

- Gerbang lengkap `npm run gerbang` — **5/5 lolos**, 3427 tes di 237 berkas.
- Server lokal `next start`, film nyata `1794973967245` ("Mercy (2026)"):

| Keadaan | Hasil |
|---|---|
| Penonton · gerbang AKTIF · belum di-QC | **404** "Video tidak tersedia" |
| Penonton · gerbang MATI (`QC_GERBANG=0`) | 403 gerbang usia (= lolos QC) |
| **Admin** · gerbang AKTIF · belum di-QC | **200 + videoUrl** (pratinjau jalan) |
| Sesudah 4 centang · penonton · gerbang AKTIF | 403 gerbang usia (= dilepas) |
| Sesudah centang dibatalkan | **404** kembali ditahan |
| GET fakta tanpa cookie admin | **401** |

- Dokumen uji `playly:qc` di produksi **sudah dihapus** — kembali ke keadaan
  sebelum uji (dokumen belum pernah ada).

## Tambahan hari yang sama — jejak "siapa yang QC"

Owner: *"untuk admin kan ada beberapa orang bisa kamu masukan juga admin siapa
yang melakukan qc di film tersebut agar tidak terjadi saling menyalahkan"*
(repo ini punya **7 akun admin**).

Sebagian sudah tercatat sejak awal (tiap centang membawa `oleh` + `pada`), tapi
dua lubang nyata ditutup:

1. **Nama tidak terlihat di DAFTAR** — harus membuka tiap film satu per satu.
   Pertanyaan "siapa yang mengerjakan ini?" muncul justru saat sudah ada yang
   salah, persis ketika orang paling tidak sabar membuka 668 kartu. Sekarang
   `RingkasQc` membawa `{ n, oleh[] }`, dan barisnya berbunyi
   *"dikerjakan admin, mas.radenbagus89"* (email penuh di tooltip — dua admin
   berawalan sama mustahil dibedakan dari nama pendeknya saja).
   Ongkosnya ±25 byte/film (±19 KB katalog penuh), jauh di bawah ±229 KB kalau
   audit-trail penuh ikut diseberangkan.

2. 🕳️ **SIAPA YANG MEMBATALKAN centang tidak tercatat sama sekali** — dan ini
   lubang yang paling mungkin memicu saling menyalahkan. Membatalkan centang
   berarti MENGHAPUS entrinya dari `centang`, jadi orang yang **menarik sebuah
   film dari situs** dulu tidak meninggalkan bekas apa pun. Ditutup dengan
   `QcVideo.diubahOleh` + `diubahPada`, ditulis untuk centang MAUPUN
   pembatalan.

**Dua baris berbeda di kartu, dan bedanya mengikat:**
`Diloloskan X` = yang menyatakan film siap tayang · `Terakhir diubah Y` = yang
paling akhir menyentuhnya, termasuk yang mencabutnya.

⚠️ **Entri film yang PERNAH lolos sengaja TIDAK dihapus** walau centangnya
dicabut semua (syarat `!entri.lolosPada` di `setPlaylyQcCentang`) — itulah yang
menjaga jejak sengketa tetap ada. Yang dibuang hanya film yang tak pernah
sampai ke penonton; di situ memang tidak ada yang bisa disalahkan.

**Bukti dua admin sungguhan** (server lokal, film `1794973967245`):

```
admin@dramaku.com        -> centang judul + poster
mas.radenbagus89@gmail   -> centang film + subtitle  => status LOLOS
pemeriksa                : ["admin@dramaku.com","mas.radenbagus89@gmail.com"]
diloloskan oleh          : mas.radenbagus89@gmail.com
admin@dramaku.com membatalkan centang "film":
  terakhir diubah        : admin@dramaku.com      <- jejak pembatalan
  diloloskan oleh        : mas.radenbagus89...    <- jejak lama TETAP ada
```

🪤 **Jebakan yang sempat menipu saya sendiri:** memeriksa nama lewat HTML render
pertama SELALU nihil — saringan bawaan panel "Belum di-QC", sedangkan film yang
sudah dicentang berstatus "sebagian"/"lolos" dan memang tersaring keluar. Nihil
itu terbaca seperti "fiturnya tidak jalan". Penjaganya (`tests/qc-panel-pemeriksa.test.ts`,
8 tes) karena itu **benar-benar menjalankan panelnya** (`createRoot` + `act`) dan
mengklik saringannya, bukan membaca teks. Diuji-balik: nama dihapus → 2 tes merah.

## Yang SENGAJA tidak dibangun

- **Tombol "loloskan semua yang lengkap"** — melawan pilihan owner (semua 763
  diperiksa mata). Kalau kelak diminta, 656 film bisa diloloskan sekaligus.
- **Kolom QC di tabel IMDb** — lihat keputusan 8.
- **Centang otomatis dari kelengkapan data** — melawan seluruh tujuan fitur.

## Giliran owner

1. **Mulai meng-QC** di https://layarindo.online/admin/videos/playly#qc —
   tiap film yang lolos langsung muncul kembali di situs.
2. **Kalau situs kosong terasa terlalu berat:** isi env `QC_GERBANG=0` di Railway
   → semua film kembali dalam hitungan menit, tanpa rilis ulang. Pekerjaan QC
   yang sudah dicentang TIDAK hilang; begitu saklarnya dinyalakan lagi, film
   yang sudah lolos tetap lolos.
3. Urutan kerja yang paling cepat: saring **Belum di-QC**, kerjakan dari atas.
