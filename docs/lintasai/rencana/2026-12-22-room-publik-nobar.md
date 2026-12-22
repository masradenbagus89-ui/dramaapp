# 2026-12-22 — Room Publik Nonton Bareng (tahap 1: tab Live)

**Bobot:** BERAT (fitur baru · skema DB · 3 subsistem: navbar, nobar-server, halaman situs).
**Keputusan pemilik akun (popup 2026-12-22):** Room tampil di daftar HANYA kalau host memilih
"publik" saat membuat Room. Room lama tetap privat. Tab "Terjadwal" = tahap 2, tidak dibangun sekarang.

## Kondisi nyata (✅ dibaca dari kode)
- ✅ Room hanya bisa dimasuki lewat token undangan 256-bit; DB menyimpan HASH-nya saja
  (`watch_rooms.invite_token_hash`, `supabase_migrations/2026-11-23_nonton_bareng.sql`).
  → Daftar publik TIDAK bisa membuat link dari DB lama. Room publik perlu menyimpan token-nya.
- ✅ nobar-server memegang Room yang sedang dibuka + siapa online di memori (`ruangAktif`,
  `RuangAktif.jumlahOnline()`), jadi hitungan "room aktif / sedang menonton" tak butuh query DB.
- ✅ `/watch-room/[token]` sudah menangani: kotak nama (terisi otomatis untuk member login,
  `RuangNobar.tsx:77`), gabung (`/api/watch-room/[token]/gabung`), pemutar, chat, sinkron Host.

## Rancangan
1. **SQL** `supabase_migrations/2026-12-22_nobar_room_publik.sql`: kolom `watch_rooms.token_publik`
   (nullable, format token 43 huruf). NULL = privat (default, termasuk semua Room lama).
2. **nobar-server**: `/internal/ruang` menerima `publik` → simpan token di `token_publik`.
   Jalur baru `/internal/publik` → Room publik yang SEDANG ada orang online + total.
   Isi tiap Room: token, judul, videoId, nama Host, jumlah online, jumlah peserta, waktu dibuat.
   TIDAK ada email.
3. **Situs**: `/nonton-bareng` jadi halaman Room Publik; pemilih film lama pindah ke
   `/nonton-bareng/pilih` (tujuan tombol "Jelajahi judul"). GABUNG = link ke `/watch-room/<token>`.
4. **Buat Room** (`useBuatRoom` + 2 form): kotak centang "Tampilkan di Room Publik" (default mati).
5. **Navbar**: tautan langsung "Nonton Bareng" di antara Tahun dan Lainnya (desktop + HP).

## Tambahan putaran 2 (hari yang sama): tab Terjadwal
Pemilik akun meminta tab Terjadwal sesudah melihat localhost. Kolom `jadwal_mulai` (hanya Room
publik), rentang 5 menit–7 hari, jam selalu WIB, pembersih Room diam melewati Room yang belum
mulai (`belumMulai` di penyimpanan.ts). Tombol "Lihat room" = halaman Room yang sama.

## Yang TIDAK dibangun
Pemutar/chat/sinkron baru · wajib login untuk gabung (alur gabung lama dipakai apa
adanya) · ubah Room jadi publik/privat SESUDAH dibuat · filter "Semua judul" & "Bonus koin".

## Pre-mortem
Kalau hasilnya nol guna, sebab paling mungkin: **daftar selalu kosong** karena (a) nobar-server
tidak di-redeploy / SQL belum dijalankan, atau (b) tak ada host yang mencentang "publik".
Penangkal: urutan rilis ditulis tegas di serah-terima (SQL → nobar-server → situs); halaman kosong
menjelaskan cara membuat Room publik + tombol langsung ke pemilih film.

## Urutan rilis (WAJIB, tak boleh dibalik)
1. Jalankan SQL. 2. Redeploy service **nobar-server** (Railway). 3. Push situs.
nobar-server baru yang memilih kolom `token_publik` SEBELUM SQL dijalankan = semua Room gagal dimuat.
