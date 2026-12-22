-- ROOM PUBLIK NONTON BARENG + JADWAL (2026-12-22)
--
-- Jalankan SEBELUM me-redeploy nobar-server: versi barunya memilih kolom ini,
-- dan kolom yang belum ada = semua Room gagal dimuat.
--
-- token_publik = token undangan MENTAH, diisi HANYA kalau Host mencentang
-- "Tampilkan di Room Publik". Room publik memang sengaja bisa dimasuki siapa
-- saja dari daftar, jadi token-nya bukan lagi rahasia — tetapi Room privat
-- (NULL, bawaan, termasuk SEMUA Room lama) tetap hanya menyimpan hash-nya.
--
-- Aman diulang (IF NOT EXISTS) dan tidak menyentuh baris lama.

alter table dramaapp.watch_rooms
  add column if not exists token_publik text
  check (token_publik is null or token_publik ~ '^[A-Za-z0-9_-]{43}$');

-- jadwal_mulai = jam mulai Room TERJADWAL (tab "Terjadwal" di Room Publik).
-- NULL = langsung mulai. Hanya boleh untuk Room publik: jadwal ada supaya
-- Room ditemukan orang di tab Terjadwal — Room privat cukup dibagikan link-nya.
alter table dramaapp.watch_rooms
  add column if not exists jadwal_mulai timestamptz;

alter table dramaapp.watch_rooms
  drop constraint if exists watch_rooms_jadwal_hanya_publik;
alter table dramaapp.watch_rooms
  add constraint watch_rooms_jadwal_hanya_publik
  check (jadwal_mulai is null or token_publik is not null);

-- Daftar tab Terjadwal: Room publik aktif yang jam mulainya belum tiba.
create index if not exists watch_rooms_terjadwal_idx
  on dramaapp.watch_rooms (jadwal_mulai)
  where status = 'aktif' and token_publik is not null and jadwal_mulai is not null;

-- RLS & hak akses tabel ini sudah diatur di 2026-11-23_nonton_bareng.sql
-- (anon/authenticated dicabut, hanya service_role) — kolom baru ikut aturan itu.
