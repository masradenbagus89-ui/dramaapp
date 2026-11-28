# 2026-11-28 — Layar penuh di HP memenuhi layar, bukan pita kecil di tengah

Commit: `74f66c1` di branch `fix/pemutar-hp` (remote `dramaku`), di atas `main` terbaru
(`5d146b4`) — 0 commit di belakang. Branch ini berisi DUA perbaikan pemutar HP: menu titik tiga
(`de4cda6`, lihat `2026-11-28-menu-pemutar-hp.md`) dan layar penuh (berkas ini).

## 1. Apa yang berubah + kenapa
Saat tombol layar penuh ditekan di HP, film lebar tampil sebagai pita kecil di tengah dengan
bingkai hitam besar di atas & bawah. Sebabnya: gambar selalu `object-contain` (dimuat utuh) dan
layar tidak pernah diputar.

Sekarang, saat masuk layar penuh:
- **Layar diputar mengikuti bentuk video** — film lebar → miring, video vertikal → tegak
  (`screen.orientation.lock`). Jalan di Chrome Android walau rotasi otomatis HP mati. iPhone
  menolak perintah ini (dan layar penuh pada elemen non-video) → di sana tidak ada yang berubah.
- **Gambar dipenuhkan** (`object-cover`) bila video & layar searah DAN potongan tepinya ≤ 25%
  (`MAKS_POTONG`). Film 1,85:1 di HP 20:9 terpotong ±17% → dipenuhkan; video 4:3 di HP yang sama
  akan kehilangan 40% → tetap utuh.
- Sudut membulat dihapus saat layar penuh. Keluar lewat tombol Kembali HP ikut melepas kunci layar.

## 2. Berkas yang disentuh
- `app/components/player/PlaylyPlayer.tsx` (kunci arah layar + pilih cover/contain)
- `lib/layar-penuh-pemutar.ts` (BARU — hitungan murni `orientasiKunci` & `isiPenuhLayak`)
- `tests/layar-penuh-pemutar.test.ts` (BARU — 9 tes)

`PlaylyPlayer` dipakai di `/tonton/[id]`, grid video Playly (`PlaylyVideoGrid`), dan Nonton Bareng
(`RuangNobar`) — ketiganya ikut mendapat perilaku baru. Di luar layar penuh tampilan tidak berubah.
Pemutar episode drama (`FeedPlayer`) TIDAK disentuh.

## 3. Butuh SQL migrasi?
Tidak.

## 4. Butuh env baru di Vercel?
Tidak.

## 5. Bukti
- `ALLOW_FILE_MODE=1 npm run gerbang` → **GERBANG LOLOS** (build sukses · `tsc` 0 error ·
  212 berkas / 2990 tes lulus · nol berkas env/kunci ter-stage). `ALLOW_FILE_MODE=1` karena
  komputer rekan tanpa kunci Supabase.
- Simulasi HP 412×915 di Chrome (lewat DevTools Protocol) dengan `PlaylyPlayer` asli + video uji
  lokal, masuk layar penuh lalu layar diputar:
  - film lebar 1280×692 → tegak `contain`, miring `cover` (memenuhi layar)
  - video vertikal 720×1280 → tegak `cover` (memenuhi layar), miring `contain`
  - video 4:3 960×720 → tegak & miring `contain` (tetap utuh)
- **BELUM terbukti:** putar layar OTOMATIS — Chrome desktop menolak `orientation.lock`, jadi di
  simulasi layar diputar manual. Wajib dicek di HP Android sungguhan sesudah tayang (langkah 6).
- Halaman uji `/coba-pemutar` + skrip video ujinya ada di komputer rekan saja, atas pilihan rekan
  **tidak** ikut commit.

## 6. Cara owner mencoba
1. Dari HP **Android** posisi tegak, buka satu film di `/tonton/...` lalu putar videonya.
2. Ketuk ikon layar penuh di kanan bawah.
3. Layar harus langsung miring sendiri dan gambar memenuhi layar (tanpa bingkai hitam besar di
   atas-bawah). Di iPhone perilakunya sama seperti sebelumnya — itu batas iPhone, bukan bug.
