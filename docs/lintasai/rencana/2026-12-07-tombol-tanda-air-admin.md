# Rencana: tombol aktif/non-aktif + ganti URL logo untuk tanda air video

- **Tanggal:** 2026-12-07
- **Diminta client:** *"tanda air logo Layarindo di atas video bisa kamu tayangkan tapi buatkan juga tombol untuk mengaktifkan/non aktifkan jadi sewaktu waktu mau di ganti logo nya tinggal saya add url logo/watermark dan ketika tidak mau di pakai logonya tinggal saya klik non aktif, gimana menurutmua"*
- **Keputusan owner lewat popup:** **"Tombol dulu, rilis sekaligus"** — tanda air (`9feb95f`, ditahan sejak 2026-12-05) dan tombolnya tayang dalam SATU rilis, dengan tanda air **default menyala**.

## Ringkasan

Tanda air logo di atas video sekarang sudah ada kodenya, tapi nilainya **dipatok di dalam kode**: menyalakan/mematikan atau mengganti logonya berarti mengubah kode, menjalankan gerbang pra-rilis, lalu menunggu deploy ±2 menit — dan itu hanya bisa dikerjakan AI, bukan owner. Rencana ini memindahkan dua keputusan itu ke **panel admin**: satu saklar *Aktif/Non-aktif* dan satu kolom *URL logo*. Hasil akhir bagi owner: logo bisa dimatikan atau diganti **sendiri, lewat browser, tanpa rilis** — berlaku untuk semua penonton sesudah mereka memuat ulang halaman.

Kenapa urutannya tombol-dulu: tanda air tanpa tombol berarti kalau tampilannya ternyata tidak cocok (**paling mungkin saat layar penuh — satu-satunya hal dari `9feb95f` yang belum pernah dibuktikan mata siapa pun**), satu-satunya jalan keluar adalah `git revert` + menunggu deploy. Tombolnya justru diciptakan untuk menghapus keadaan itu, jadi merilis tanda air lebih dulu berarti sengaja melewati satu-satunya rilis yang berisiko.

## ✅ Terverifikasi (sudah dibaca di kode, bukan ingatan)

- **Penyimpanan setelan sudah ada — nol SQL baru.** Project menyimpan dokumen JSON ke tabel `app_data` (pasangan `key` → `value jsonb`) saat Supabase hidup, dan ke berkas JSON di `data/` saat tidak — `lib/store.ts:1-24`. Saklarnya otomatis lewat `useSupabase`.
- **Pola "admin mengisi → penonton membaca" sudah terbukti jalan di fitur iklan:** `getAds`/`saveAds` menulis ke key `ads` (`lib/store.ts:728-739`) lewat helper privat `sbDocGet`/`sbDocSet` (`lib/store.ts:154`, `:165`); route publik `app/api/ads/route.ts` membacanya; browser penonton memanggilnya dengan `cache: "no-store"` di `app/components/AdBanner.tsx:102`.
- **Pola route admin yang mengubah tampilan SEMUA penonton:** `app/api/admin/playly/hidden/route.ts:40-53` — `guardMutation` (anti-CSRF + pembatas laju, `lib/request-guard.ts:90`) lalu identitas diambil dari **cookie sesi bertanda tangan**, bukan dari body.
- **Pola halaman admin terjaga:** `app/admin/settings/playly/page.tsx:36-44` — `dynamic = "force-dynamic"`, `verifyAdminSessionToken`, `AdminAccessDenied`, `AdminSidebar`; gerbang satu-pintu untuk seluruh `/admin/*` ada di `app/admin/layout.tsx`, dan cek di halaman adalah lapis kedua yang sengaja dibiarkan.
- **URL logo dari domain luar AMAN menurut aturan situs sendiri:** CSP `img-src 'self' data: blob: https:` (`next.config.ts:155`), dan header itu masih `Content-Security-Policy-Report-Only` (`next.config.ts:191`). Jadi gambar dari host `https` mana pun boleh — tapi `http://` memang sebaiknya ditolak di pintu masuk (lihat "Kalau gagal").
- **Saklar `<Switch>` sudah tersedia** di `components/ui/switch.tsx` — tak perlu merakit kontrol baru.
- **Kedua pemutar adalah komponen browser** (`"use client"` di `app/components/FeedPlayer.tsx:1` dan `app/components/player/PlaylyPlayer.tsx:1`), jadi komponen tanda air boleh memakai hook tanpa mengubah keduanya.
- **Penjaga tanda air yang sudah ada:** `tests/tanda-air-pemutar.test.ts`, 6 tes — terpasang di kedua pemutar · `pointer-events-none` · di dalam panggung pemutar drama · PNG transparan & berkasnya ada di disk · `aria-hidden` · fullscreen diminta pada kotak pembungkus.
- **Nama ikon `Stamp` benar-benar ada di `lucide-react` terpasang** (diperiksa dengan memuat paketnya, bukan dari ingatan).

## ❓ Asumsi (BELUM dikonfirmasi owner)

- **Satu saklar untuk KEDUA pemutar**, bukan saklar terpisah drama vs film. Dasarnya kalimat owner yang menyebut satu tombol; kalau nanti ingin dipisah, bentuk datanya sudah siap ditambah tanpa merombak.
- **Kolom URL dikosongkan = kembali ke logo Layarindo bawaan** (`/logo-layarindo.png`), bukan berarti "tidak ada logo". Mematikan logo = saklarnya, bukan mengosongkan URL — dua perintah yang berbeda jangan ditumpuk di satu kolom.
- **Ukuran & kepekatan logo TIDAK ikut bisa disetel** dari panel (lihat di bawah).

## Yang TIDAK dibangun (sengaja, biar tak salah harap)

- **Pengatur ukuran, kepekatan, dan posisi logo.** Owner meminta dua hal: nyala/mati + ganti URL. Menambah tiga kontrol lagi berarti tiga cara baru membuat tampilan rusak tanpa ada yang meminta (§3.9 — yang paling sederhana menang).
- **Unggah berkas logo dari komputer.** Yang dibangun kolom URL, sesuai kalimat owner (*"tinggal saya add url logo"*). Unggah berkas membuka bab keamanan sendiri (jenis berkas, ukuran, tempat simpan).
- **Tanda air pada berkas video yang diunduh penonton, Picture-in-Picture, dan cast ke TV.** Batasan browser, bukan pilihan — sudah tercatat di `9feb95f` dan tidak berubah oleh tombol ini.
- **Perubahan langsung tanpa muat ulang.** Penonton yang sedang menonton saat saklar diubah tetap melihat keadaan lama sampai halamannya dimuat ulang. Memaksanya berubah seketika butuh koneksi hidup (socket) ke tiap penonton — biaya besar untuk perubahan yang jarang.

## Yang ikut tersenggol

| Fitur/halaman lain yang memakai bagian ini | Sudah ada penjaganya? |
|---|---|
| Pemutar drama tegak `/feed` (tanda air sudah dipasang di dalam panggungnya) | ✅ `tests/tanda-air-pemutar.test.ts` + `tests/pemutar-panggung.test.ts` |
| Pemutar film `/tonton`, `/film`, `/discover`, Room Nonton Bareng (`PlaylyPlayer`) | ✅ tes yang sama (kedua pemutar dikunci bersamaan) |
| `lib/store.ts` — berkas bersama; yang ditambah **fungsi baru**, nol fungsi lama diubah | ✅ seluruh tes yang menyentuh store tetap jalan di gerbang |
| Menu samping admin `AdminSidebar` — satu baris menu baru | ⚠️ belum ada tes khusus daftar menu; perubahannya satu baris data, terlihat langsung di layar |

## Lima kepala bahasan

1. **Alur pengguna:** owner buka `/admin/settings/tanda-air` → lihat pratinjau logo di atas kotak gelap seukuran video → geser saklar *Aktif* atau tempel URL logo baru → klik **Simpan** → muncul konfirmasi → buka halaman nonton, muat ulang, logo mengikuti setelan.
2. **Data & siapa boleh lihat:** satu dokumen `{ aktif: boolean, urlLogo: string }` di key `tanda-air`. **Menulis**: hanya sesi admin terverifikasi (cookie bertanda tangan HMAC), lewat route ber-`guardMutation`. **Membaca**: siapa pun — isinya bukan rahasia, cuma "logo apa yang digambar di atas video"; nol data pribadi, nol secret.
3. **Kalau gagal:** (a) setelan tak terbaca (database/jaringan) → **tidak ada tanda air**, dan pemutar tetap jalan normal — gagal-AMAN (OWASP A10: default menolak, bukan menebak "mungkin nyala"); (b) URL logo salah/404 → gambar disembunyikan sendiri lewat `onError`, **bukan** ikon gambar-rusak melayang di atas film; (c) URL tak sah saat disimpan → ditolak di pintu masuk dengan alasan bahasa awam (termasuk `http://`, karena situs ini `https` dan browser akan memblokir gambar `http` **tanpa pesan apa pun**); (d) bukan admin → 401, dan halamannya sendiri sudah tidak terkirim.
4. **Batas/skala:** satu dokumen, dibaca satu kali per tab browser (jawabannya dibagi antar pemutar di tab yang sama, jadi membuka 10 pemutar tetap 1 permintaan). Pembatas laju penyimpanan 30 permintaan/menit per IP — jauh di atas kebutuhan nyata (menyimpan setelan itu hitungan kali per bulan), cukup untuk menahan banjir.
5. **Cara uji:** owner buka panel → matikan saklar → Simpan → buka film, muat ulang → logo hilang; nyalakan lagi → logo kembali. Tes otomatis: penjaga baru `tests/tanda-air-setelan.test.ts` (validasi URL dua arah, gagal-aman saat setelan tak terbaca, route admin wajib berpenjaga, komponen tak menggambar apa pun selama setelan belum diketahui) + 6 penjaga lama tetap hijau.

## Pre-mortem (1 kalimat, lalu jawabannya masuk rencana)

> Anggap semuanya sudah dikerjakan dan hasilnya **nol guna** bagi owner — apa penyebab paling mungkin?

**Owner menekan "Non-aktif", menyimpan, lalu logonya TETAP muncul di situs** — tombolnya ada tapi tidak berkuasa, dan itu lebih buruk daripada tidak ada tombol sama sekali karena owner berhenti mempercayainya. Dua penyebab yang mungkin, keduanya **sudah pernah terjadi di project ini**:

1. **Jawaban "fitur ini hidup atau mati" ikut dibekukan saat build.** Persis bug yang nyaris tayang 2026-12-05 (`nobarAktif()` beku di halaman statis). → Penangkal: setelan **tidak pernah** dibaca saat merakit halaman; ia dibaca browser saat berjalan, dari route ber-`dynamic = "force-dynamic"`, dengan `cache: "no-store"`.
2. **Balasan lama tersimpan di browser/CDN.** → Penangkal: `Cache-Control: no-store` di route publik, pola yang sama sudah dipakai `guardFitur` (`lib/request-guard.ts:38-44`) justru karena masalah ini.

Dan karena "terbukti" tidak boleh berarti "sudah dibaca": verifikasinya **mematikan saklar di produksi lalu mengambil HTML/JS halaman nonton dan memastikan logonya benar-benar tidak ada**, bukan sekadar melihat panel bilang "tersimpan".

## Tahapan

Tidak dipecah — satu tahap, karena ketiga bagiannya (simpan · baca · panel) tidak berguna sendiri-sendiri dan semuanya dibuktikan oleh satu gerbang + satu verifikasi produksi.

## Langkah kerja

1. `lib/tanda-air.ts` — kontrak murni tanpa dependency (tipe `SetelanTandaAir`, `URL_LOGO_BAWAAN`, setelan bawaan, `periksaUrlLogo`, `urlLogoTerpakai`). Nol import supaya boleh dipakai komponen browser **dan** route server, mengikuti alasan yang sama di `lib/saklar-fitur.ts`.
2. `lib/store.ts` — tambah `getSetelanTandaAir`/`saveSetelanTandaAir` (key `tanda-air`, cadangan lokal `data/tanda-air.json`), meniru `getAds`/`saveAds`. Nol fungsi lama disentuh.
3. `app/api/tanda-air/route.ts` — GET publik, `force-dynamic` + `no-store`; gagal → 503 (bukan 200 berisi kebohongan) dan penonton tetap tanpa tanda air.
4. `app/api/admin/tanda-air/route.ts` — GET (setelan sekarang) + POST (simpan) dengan `guardMutation` + `getAdminEmail`, validasi di boundary.
5. `app/components/player/TandaAirLayarindo.tsx` — baca setelan sekali per tab (promise dibagi), jangan gambar apa pun sebelum jawabannya tiba, sembunyikan sendiri kalau gambarnya gagal dimuat. `pointer-events-none`, `aria-hidden`, dan ukuran clamp **tidak** diubah.
6. `app/admin/settings/tanda-air/page.tsx` + `IsiTandaAir.tsx` — halaman terjaga + form (saklar, kolom URL, pratinjau di atas kotak gelap, tombol Simpan, pesan hasil).
7. `app/components/admin/AdminSidebar.tsx` — satu baris menu "Tanda air video" (ikon `Stamp`).
8. `tests/tanda-air-setelan.test.ts` — penjaga baru; `tests/tanda-air-pemutar.test.ts` tes ke-4 diperbarui **dengan sadar** (logo bawaan pindah ke `lib/tanda-air.ts`; yang dijaga tetap sama: bawaannya PNG transparan, berkasnya ada di disk, bukan SVG ikon emas).
9. Gerbang `npm run gerbang` (polos, tanpa redirect — jebakan exit 127 palsu 2026-12-05) + uji-balik: cabut penjaga gagal-aman → tes harus MERAH.
10. Push ke `origin` **dan** `dramaku`, lalu verifikasi di produksi dengan mematikan saklarnya sungguhan.
