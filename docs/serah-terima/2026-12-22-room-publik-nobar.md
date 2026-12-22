# 2026-12-22 — Room Publik Nonton Bareng (tab Live + Terjadwal)

## 1. Apa yang berubah + kenapa
Permintaan pemilik akun (contoh: halaman "Room publik" IDLIX): menu **Nonton Bareng** di navbar
yang membuka daftar room yang sedang berjalan, dan siapa saja bisa bergabung.

- **Navbar**: tautan langsung "Nonton Bareng" di antara Tahun dan Lainnya (desktop + panel HP).
- **`/nonton-bareng` = halaman Room Publik**: jumlah room aktif, jumlah yang sedang menonton,
  tombol "Jelajahi judul" (→ **beranda**, permintaan pemilik akun), kotak cari judul, dan kartu room (poster, Host, dimulai kapan,
  kapasitas, tombol Gabung/Penuh). Halaman memuat ulang sendiri tiap 30 detik.
- **Pemilih film pindah** ke `/nonton-bareng/pilih` — dibuka tombol **"Buat room"** di kotak
  "belum ada room". Isinya tidak berubah. Tombol besar di beranda tetap ke `/nonton-bareng`.
- **Buat Room**: kotak centang baru "Tampilkan di Room Publik" (bawaan MATI) di kedua form.
  Kalau dicentang, muncul pilihan **Mulai sekarang / Jadwalkan** (5 menit – 7 hari ke depan).
- **Tab Terjadwal**: Room publik yang jamnya belum tiba — judul, Host, jam mulai (selalu WIB),
  hitung mundur, tombol "Lihat room". Begitu jamnya tiba & ada yang menonton → pindah ke Live.
  Halaman Room menampilkan "Dijadwalkan mulai …" selama jamnya belum tiba.
- **Pembersih Room otomatis** (tutup Room yang 6 jam diam) kini MELEWATI Room terjadwal sampai
  jamnya + 6 jam lewat. Tanpa ini, Room yang dijadwalkan besok ditutup sebelum sempat dimulai.
- **GABUNG** = tautan ke `/watch-room/<token>` yang sudah ada. Pemutar, chat, sinkron Host, login,
  dan link undangan TIDAK disentuh.

Keputusan pemilik akun (2026-12-22): room tampil HANYA kalau Host mencentang publik. Room lama
tetap privat. Tab "Terjadwal" sempat ditunda, lalu diminta di putaran yang sama hari itu.
Jadwal hanya untuk Room publik (server & DB menolak Room privat berjadwal).

**Keamanan:** Room privat tetap hanya menyimpan hash token. `token_publik` diisi hanya untuk
Room yang dicentang publik (server menerima `publik === true` persis). Daftar publik tidak
memuat email/kunci peserta. Server gangguan = halaman bilang "belum bisa dimuat", bukan "0 room".

**Tambahan — film contoh khusus localhost** (`lib/film-contoh-lokal.ts`): 4 film buatan sendiri
berawalan `[Contoh]` supaya rekan bisa mencoba beranda & Nonton Bareng tanpa Playly. **Owner: tidak
ada yang perlu dilakukan.** Mode ini butuh `FILM_CONTOH_LOKAL=1` DAN mati sendiri saat
`NODE_ENV=production` (build/start situs asli), hanya menyentuh daftar tampilan (tidak pernah
`semua` yang disalin ke cadangan DB), dan berkas videonya di-.gitignore. Dijaga
`tests/film-contoh-lokal.test.ts` (9 tes). Cara pakai: `docs/panduan-lokal-rekan.md` §3.

## 2. Berkas yang disentuh
- `supabase_migrations/2026-12-22_nobar_room_publik.sql` (BARU)
- nobar-server: `src/kontrak.ts`, `src/penyimpanan.ts`, `src/penyimpanan-supabase.ts`,
  `src/ruang.ts`, `src/server.ts` (jalur baru `/internal/publik`), `test/server.test.ts`
- Situs: `app/nonton-bareng/page.tsx` (BARU, Room Publik), `app/nonton-bareng/pilih/page.tsx`
  (dipindah), `app/api/watch-room/route.ts`, `lib/nobar.ts`, `lib/room-publik.ts` (BARU),
  `lib/nav-katalog.ts` (`TAUTAN_NOBAR`, `isiBarMenu`)
- Komponen: `NavMenus.tsx`, `MenuKatalogHp.tsx` (dipakai header SEMUA halaman berkatalog),
  `nobar/useBuatRoom.ts`, `nobar/TombolNobar.tsx` (halaman /tonton), `nobar/PilihFilmNobar.tsx`,
  BARU: `nobar/DaftarRoomPublik.tsx`, `nobar/PilihanRoomPublik.tsx`, `nobar/KotakKosongNobar.tsx`
- Tes: `tests/nobar-room-publik.test.ts` (BARU), `tests/nobar-kontrak.test.ts`,
  `tests/nobar-pintu-beranda.test.ts`
- Rencana: `docs/lintasai/rencana/2026-12-22-room-publik-nobar.md`

## 3. Butuh SQL migrasi?
**YA** — `supabase_migrations/2026-12-22_nobar_room_publik.sql`: 2 kolom nullable
(`token_publik`, `jadwal_mulai`) + 1 aturan CHECK + 1 indeks parsial. Aman diulang, tidak
menyentuh baris lama.

⚠️ **URUTAN RILIS WAJIB — tidak boleh dibalik:**
1. Jalankan SQL di Supabase.
2. **Redeploy service nobar-server** di Railway. Service ini TERPISAH dari situs; push ke main
   saja mungkin tidak me-redeploy-nya. Cek tanggal deploy-nya.
3. Baru push situs.

Kalau nobar-server baru jalan SEBELUM SQL: semua Room (termasuk yang lama) gagal dimuat, karena
server memilih kolom `token_publik` & `jadwal_mulai` yang belum ada. Kalau situs baru jalan tapi nobar-server
masih lama: aman, halaman Room Publik menampilkan "Daftar room belum bisa dimuat", dan Room
baru tetap privat.

## 4. Butuh env baru di Vercel?
Tidak. Memakai `NOBAR_SECRET` / `NOBAR_PUBLIC_URL` yang sudah ada.

## 5. Bukti yang sudah dijalankan
- `ALLOW_FILE_MODE=1 npm run gerbang`: **LOLOS** (rm .next → build sukses → `tsc` 0 error →
  **3579 tes lulus**, 246 berkas → 0 berkas rahasia)
- nobar-server `npm test`: **14/14 lulus** (termasuk: Room terjadwal tak tampil Live, jadwal di luar
  rentang & Room privat berjadwal ditolak, pembersih tak menutup Room sebelum jadwalnya), `tsc` 0 error
- Format jam diuji: 13.00 UTC tertulis "Min, 27 Des, 20.00 WIB".
- **Uji-balik**: server sengaja dirusak supaya SEMUA Room jadi publik → 2 tes langsung merah
  (Room privat bocor). Dipulihkan → hijau.
- **Localhost end-to-end** (nobar-server sungguhan mode memori + `next dev`, 3 Room dengan
  penonton socket sungguhan: 2 publik, 1 privat): halaman menampilkan Room aktif **2**, Sedang
  menonton **4**, kedua Room publik + Host-nya. Judul, Host, dan token Room privat muncul
  **0 kali** di HTML. Gabung → `/watch-room/<token>` HTTP 200 dengan form gabung lama.
  Navbar: `Genre | Series | Nonton Bareng | Lainnya`. Putaran 2 (+2 Room terjadwal 3 jam & 2 hari
  lagi): keduanya terkirim ke tab Terjadwal, angka Live tetap 2/4, halaman Room terjadwal
  menampilkan "Dijadwalkan mulai Sel, 22 Des, 18.14 WIB".
- ❓ Belum diuji: membuat Room lewat form situs di localhost (katalog film lokal kosong karena
  kunci Playly komputer rekan ditolak 401). Jalur `publik` di API dijaga tes kode.

## 6. Cara owner mencoba sendiri (sesudah ketiga langkah rilis)
1. Buka situs, lalu klik **Nonton Bareng** di navbar. Muncul halaman "Room publik" dengan angka
   Room aktif / Sedang menonton.
2. Klik **Jelajahi judul** → beranda. Buka satu film, klik tombol **Nonton Bareng** di halaman
   filmnya, isi nama, **centang "Tampilkan di Room Publik"**, lalu buat Room.
3. Dari HP/browser lain buka **Nonton Bareng**. Room tadi muncul dengan nama Host. Klik
   **Gabung**: masuk ke Room yang sama dan videonya mengikuti Host.
4. Buat Room lagi, centang publik, pilih **Jadwalkan** (mis. 1 jam lagi). Buka tab
   **Terjadwal**: Room muncul dengan jam WIB & "dalam 1 jam".
