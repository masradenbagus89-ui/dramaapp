# Rencana: video yang disembunyikan dikelompokkan jadi satu saringan sendiri

- **Tanggal:** 2026-12-07
- **Diminta client:** *"bisa tidak video yang sudah di hide kamu filter jadi satu jadi filter belum ada IMDB tidak lagi muncul video yang sudah di hide"* (disertai tangkapan layar `/admin/videos/playly`: sembilan baris bercoret — video yang sudah di-hide — menumpuk di dalam saringan **"Belum ada IMDb (76)"**)

## Ringkasan

Di panel admin, video yang sudah disembunyikan **tetap ikut muncul** di saringan "Belum ada IMDb" (dicoret, tapi tetap memakan baris). Akibatnya daftar pekerjaan admin tercampur: judul yang sudah sengaja dibuang bercampur dengan judul yang benar-benar masih perlu dicocokkan ke IMDb, dan angka di saringannya ikut menghitung keduanya. Sesudah perubahan ini, video yang disembunyikan **keluar dari semua saringan biasa** dan punya barisnya sendiri di dropdown: **"🚫 Disembunyikan (N)"**.

## ✅ Terverifikasi (dibaca di kode)

- Saringan IMDb bekerja atas `videoBiasa`, yang **hanya** mengeluarkan video "belum siap" — bukan yang disembunyikan (`PlaylyVisibilityManager.tsx:831`: `videoTerpilih.filter((v) => !belumSiap.has(v.id))`).
- Angka di dropdown dihitung dari daftar yang sama (`:832` `hitungImdb(videoBiasa, imdb)`), jadi begitu daftarnya dibetulkan angkanya ikut betul **tanpa dihitung ulang di tempat lain**.
- Status hide sudah ada sebagai `Set` di state (`:360` `const [hidden, setHidden] = useState<Set<string>>(...)`) dan sudah dipakai menggambar baris bercoret (`:863`).
- **Polanya sudah ada di berkas yang sama:** video "belum siap" dikeluarkan dari daftar biasa lalu diberi barisnya sendiri di dropdown lewat `PILIH_PERLU_DICEK` + state `lihatPeringatan` (`:104`, `:462`, `:1484`). Perubahan ini **meniru pola itu**, bukan membuat mekanisme baru.
- `saringVideoImdb` & `hitungImdb` **hanya** dipakai berkas ini (dicek ke seluruh `app/` + `lib/`), jadi mengubah daftar yang dioper ke keduanya tidak menyentuh halaman lain.
- ⚠️ `tests/paginasi.test.ts:197-205` mengunci **urutan**: `!belumSiap.has` wajib muncul SEBELUM `saringVideoImdb(`, dan `saringVideoImdb(` sebelum `potongHalaman(videoTampil`. Pemisahan baru disisipkan di titik yang sama supaya urutan itu tetap.

## ❓ Asumsi (default masuk akal, bukan hasil tanya)

- **Video yang disembunyikan keluar dari KETIGA saringan biasa** (Semua · Sudah ada IMDb · Belum ada IMDb), bukan cuma dari "Belum". Dasarnya kalimat owner *"filter jadi satu"* + pola "Perlu dicek" yang memang sudah bekerja begitu. Artinya angka **"Semua"** kini berarti "semua yang masih tampil di situs".
- **Video yang disembunyikan DAN berkasnya belum siap muncul di "Disembunyikan" saja**, tidak dobel di "Perlu dicek" — menyembunyikan adalah keputusan sadar owner, dan "Perlu dicek" daftar pekerjaan yang masih harus dikerjakan.

## Yang TIDAK dibangun (sengaja)

- Tidak mengubah cara menyembunyikan/menampilkan video (tombol mata tetap seperti sekarang).
- Tidak menyentuh halaman penonton — daftar sembunyi sudah dipakai menyaring `/film` & `/discover` (`lib/playly-publik.ts:207`), dan itu tidak berubah sedikit pun.
- Tidak mengubah empat kartu ringkasan di kepala panel (544 dari IMDb · 180 kamu ketik · dst). Owner tidak memintanya, dan angka ringkasan menjawab pertanyaan lain ("dari mana datanya"), bukan "apa yang harus saya kerjakan".

## Yang ikut tersenggol

| Bagian lain yang memakai ini | Sudah ada penjaganya? |
|---|---|
| Daftar "Perlu dicek" (dropdown yang sama, tabel yang sama) | ✅ `tests/daftar-perlu-cek.test.ts` |
| Paginasi daftar admin (urutan saring → potong) | ✅ `tests/paginasi.test.ts` |
| Aturan saringan IMDb murni | ✅ `tests/saring-video-admin.test.ts` |
| Halaman penonton `/film` & `/discover` | ✅ tidak disentuh — daftar sembunyi dibaca di server, berkas lain |

## Pre-mortem

> Sudah dikerjakan, hasilnya nol guna bagi owner — kenapa?

**Angkanya tidak ikut dibetulkan.** Dropdown tetap menulis "Belum ada IMDb (76)" sementara daftarnya cuma berisi 67 baris — dua angka yang sama-sama "benar" di layar yang sama, dan tak ada yang memberi tahu mana yang sedang dibaca. Berkas ini sudah pernah kena persis itu (komentar di `:834`). → **Penangkal: angka WAJIB dihitung dari daftar yang sama dengan yang digambar**, dan itu dikunci tes, bukan diandalkan pada ingatan.

Kemungkinan kedua: owner membuka "Disembunyikan", menampilkan kembali video terakhir, lalu barisnya hilang dan dropdown menunjuk pilihan yang sudah tidak ada → layar tampak rusak. → **Penangkal: baris dropdown tetap dirender selama saringan itu sedang dipilih**, walau isinya sudah nol.

## Langkah kerja

1. `lib/saring-video-admin.ts` — tambah `pisahkanTersembunyi(videos, hidden)` → `{ terlihat, tersembunyi }`. Fungsi murni supaya bisa diuji tanpa DOM.
2. `PlaylyVisibilityManager.tsx` — pisahkan dulu yang tersembunyi, baru pemisahan "belum siap" yang sudah ada; tambah `PILIH_DISEMBUNYIKAN` + state `lihatTersembunyi`; sambungkan ke paginasi & pesan daftar kosong.
3. Tes: penjaga pemisahan murni + penjaga TAMPILAN (video tersembunyi tidak muncul di "Belum ada IMDb", muncul di "Disembunyikan", dan **angka dropdown cocok dengan jumlah baris**).
4. `npm run gerbang` polos + uji-balik, lalu rilis ke kedua remote.
