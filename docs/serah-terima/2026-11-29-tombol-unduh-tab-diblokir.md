# 2026-11-29 — Tombol provider unduhan tetap jalan saat Chrome memblokir tab baru

Branch: `fix/tombol-unduh-tab-diblokir` (dari `main` terbaru, `e6a3578`).

## 1. Apa yang berubah + kenapa

Laporan: di popup "Pilih provider download", **tidak satu pun** tombol (Google Share,
Telegram, Mega, Playly) yang terbuka saat diklik di Chrome/Edge komputer. Yang muncul hanya
notifikasi kecil **"Pop-up diblokir"** di kanan atas.

Penyebab: tiap tombol membuka link di **tab baru** (`<a target="_blank">`), dan browser
penonton itu **menolak semua tab baru dari layarindo.com**, termasuk dari klik sungguhan.
Kodenya sendiri tidak rusak. Di Chrome bersih, kelima tombol terbukti membuka tab baru ke
URL yang benar, baik desktop maupun HP. Itulah sebabnya masalah ini tidak terlihat dari
sisi kita.

Perbaikan: klik kiri kini lewat `bukaTautanLuar`. Fungsi ini mencoba membuka tab baru;
kalau browser menolak, link dibuka **di tab yang sama** (navigasi di tab sendiri tidak
pernah diblokir pemblokir pop-up). Kalau tidak diblokir, perilakunya **sama persis seperti
sebelumnya**. Tampilan tombol tidak diubah sama sekali.

❓ **Kenapa browser itu memblokir: belum terverifikasi.** Penyebab di sisi situs sudah
diperiksa dan disingkirkan: halaman `/tonton` tidak memuat skrip iklan atau `window.open`
apa pun, dan pengaturan pop-up/ekstensi browser di komputer rekan bersih. Dugaan terkuat
adalah intervensi **"Abusive Experience"** Chrome, yang memblokir semua tab baru dari
situs yang ditandai Google pernah memasang iklan pop-up (`NEXT_PUBLIC_AD_BANNER_HTML`
pernah disiapkan untuk Adsterra/Monetag). **Owner mohon cek:** Google Search Console →
*Abusive Experience Report* untuk layarindo.com. Kalau benar ditandai, perbaikan ini
menambal gejalanya, tetapi penandaannya sendiri hanya hilang lewat peninjauan ulang di
sana.

## 2. Berkas yang disentuh

- `lib/buka-tautan-luar.ts` (baru): coba tab baru, kalau ditolak buka di tab ini.
  `opener` diputus manual supaya situs provider tetap tidak bisa menyetir tab kita.
- `app/components/player/ModalProviderPlayly.tsx`: klik kiri tiap tombol (baris provider
  admin + baris Playly) lewat fungsi di atas. `href`/`target`/`rel` tetap dipasang, jadi
  klik tengah, Ctrl+klik, dan klik kanan "buka di tab baru" tetap bekerja seperti biasa.
- `tests/buka-tautan-luar.test.ts` (baru, 3 tes) · `tests/playly-modal-provider.test.ts` (+2 tes).

Popup ini dipakai **tiga** halaman lewat `InfoVideoPlayly`: `/tonton/[id]`, grid `/film`,
dan baris Playly di `/discover`. Ketiganya ikut terperbaiki.

Batas yang disengaja: dibanding `rel="noreferrer"`, alamat asal kini ikut terkirim sebagai
referrer, dibatasi Referrer-Policy bawaan browser (hanya domain, bukan jalur halaman).
**TIDAK disentuh:** `DownloadModal` (popup unduhan **drama**). Polanya sama
(`target="_blank"`), jadi kemungkinan besar terkena masalah yang sama, tetapi itu fitur lain
dan menunggu keputusan owner.

## 3. Butuh SQL migrasi?

Tidak.

## 4. Butuh env baru di Vercel?

Tidak.

## 5. Bukti

`npm run gerbang` di branch ini (komputer rekan, tanpa kunci Supabase → dijalankan dengan
`ALLOW_FILE_MODE=1`, jalan resmi yang disebut pesan error build untuk komputer tanpa
database):

- `npm run build`: sukses
- `npx tsc --noEmit`: 0 error
- `npm test`: **3029 lulus / 3029** (214 berkas). Catatan jujur: di putaran gerbang
  pertama 1 tes gagal (`kepala-situs` → `/coba-pemutar — navigasinya jelas`). Penyebabnya
  folder `app/coba-pemutar/` yang belum di-commit di komputer rekan dan **tidak ikut**
  branch ini. Tanpa folder itu, seluruh tes lulus. Gerbang di komputer owner tidak akan
  melihat folder itu.

Uji klik di Chrome sungguhan (CDP), komponen asli + link asli "Demon City":

| Provider | Normal | Tab baru diblokir (`window.open` → `null`) |
|---|---|---|
| Google Share | tab baru ✓ | tab ini pindah ke Drive ✓ |
| Telegram | tab baru ✓ | tab ini pindah ke `t.me/DownloadFilmPlayly/271` ✓ |
| Mega | tab baru ✓ | tab ini pindah ke `mega.nz/file/VrIgADzA…` ✓ |

Batas bukti: pemblokiran persis seperti di browser pelapor **tidak bisa** dibuat ulang di
Chrome tanpa layar (saklar `--block-new-web-contents` tidak berlaku di headless).
Simulasinya memakai perilaku standar browser saat memblokir tab baru, yaitu
`window.open` mengembalikan `null`.

**Temuan terpisah (bukan kode, tidak diperbaiki di sini):** 323 dari 324 link Google
Drive di katalog **terkunci** di pengaturan berbagi Drive, jadi penonton dibawa ke halaman
login Google. Pembandingnya, link "Madame Web (2024)" yang dibagikan publik, terbuka normal
dari alat uji yang sama. Pemilik berkas Drive perlu mengubah akses ke **"Siapa saja yang
memiliki link — Pelihat"** (paling cepat di folder induknya).

## 6. Cara owner mencoba

1. Sesudah tayang, buka film mana pun di `/tonton/...` di Chrome yang memblokir pop-up
   layarindo.com (atau kondisi pelapor) → klik **DOWNLOAD** → klik **DOWNLOAD 480p**
   (Telegram).
2. Harus terbuka halaman Telegram: di tab baru kalau browser mengizinkan, atau di tab yang
   sama kalau browser memblokir. **Tidak boleh lagi "diam saja".**
3. Di Chrome biasa, Ctrl+klik tombol yang sama → tab baru terbuka di latar belakang dan
   halaman Layarindo tetap di depan (perilaku lama tetap ada).
