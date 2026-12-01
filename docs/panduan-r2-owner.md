> # 🛑 DIBATALKAN OWNER — 2026-12-01. JANGAN DIIKUTI LANGKAHNYA.
>
> Owner: *"kerja R2 itu tidak perlu karena kedepannya semua penyimpanan video akan di upload
> dari mitra playly."*
>
> Panduan di bawah menyuruh owner **membuat akun Cloudflare, bucket R2, dan kunci API**. Semua
> langkah itu **tidak perlu dikerjakan** — mengikutinya berarti membuat kredensial baru untuk
> layanan yang tidak jadi dipakai, dan kredensial yang menganggur adalah risiko keamanan yang
> tidak dibayar manfaat apa pun.
>
> Jalan yang dipilih sekarang: **seluruh video di-upload lewat mitra Playly**, jadi penyimpanan
> ada di sisi mitra dan PC owner tidak lagi jadi syarat video bisa ditonton.
>
> Kodenya diarsipkan di branch `arsip/r2-dibatalkan-2026-12-01` (`7ec8352`), tidak digabung ke
> `main`.

---

# Panduan owner — pindahkan video drama ke Cloudflare R2

> Supaya drama China tetap bisa ditonton **walau PC kamu mati**.
> Dibuat 2026-11-30 atas permintaan owner. Ditujukan untuk dikerjakan sendiri tanpa bantuan programmer.

---

## Kenapa ini perlu

Sekarang video drama mengalir **langsung dari PC kamu** ke penonton lewat terowongan
(quick tunnel). PC mati = 40 drama tidak bisa diputar. Film Playly tidak terpengaruh karena
videonya disimpan di server mitra.

Setelah panduan ini selesai, video drama hidup di penyimpanan Cloudflare yang tidak pernah
tidur, dan **PC kamu boleh dimatikan selamanya**.

## Berapa biayanya

| Hal | Angka |
|---|---|
| Video yang dipindah | ~2.494 episode, **36–57 GB** |
| 10 GB pertama | **GRATIS** selamanya |
| Sisanya | $0,015 per GB per bulan |
| **Perkiraan tagihan untuk 50 GB** | **sekitar $0,60/bulan (± Rp 10.000)** |
| Biaya saat ditonton orang | **Rp 0** — Cloudflare tidak menagih data keluar |

Angka itu diambil dari halaman harga resmi Cloudflare pada 30 November 2026. Yang membuat R2
dipilih adalah baris terakhir: situs boleh seramai apa pun, tagihannya tidak ikut naik.

## Waktu yang dibutuhkan

- Langkah A–E (setel-setel): **sekitar 20 menit**
- Langkah F (unggah): **berjam-jam**, tergantung kecepatan internet di PC kamu.
  Pada upload 10 Mbps, 50 GB butuh sekitar **11 jam**. Boleh dihentikan dan dilanjutkan
  kapan saja — ini **sekali seumur hidup**.

---

## Langkah A — Buat tempat penyimpanan (bucket)

1. Buka `dash.cloudflare.com`, masuk dengan akun yang sama yang kamu pakai untuk domain
   `layarindo.com`. (Akunnya sudah ada — domainmu memang sudah berjalan di Cloudflare.)
2. Di menu kiri pilih **R2 object storage**.
3. Klik **Create bucket**.
4. Isi namanya: **`dramaapp-video`**
5. Lokasi: pilih **Asia-Pacific (APAC)** supaya dekat dengan penonton Indonesia.
6. Klik **Create bucket**.

> "Bucket" = satu kotak penyimpanan besar. Isinya nanti folder per drama, persis seperti di PC kamu.

## Langkah B — Buat kunci (API token)

1. Masih di halaman **R2 object storage**, lihat bagian **Account Details** di kanan.
2. Di sebelah **API Tokens**, klik **Manage**.
3. Klik **Create Account API token**.
4. Di bagian **Permissions**, pilih **Object Read & Write**.
5. Di bagian bucket, pilih **`dramaapp-video`** saja (jangan "all buckets").
   Kenapa: kalau kunci ini bocor, yang bisa disentuh hanya bucket video — bukan seluruh akunmu.
6. Klik **Create Account API token**.

Sekarang layar menampilkan tiga nilai. **Salin ketiganya sekarang juga** — Secret Access Key
hanya ditampilkan SEKALI dan tidak bisa dilihat lagi:

- **Access Key ID**
- **Secret Access Key**
- **Account ID** (ada di bagian Account Details, berupa 32 huruf/angka)

> 🔒 Jangan kirim ketiga nilai ini lewat chat, WhatsApp, atau email. Siapa pun yang memegangnya
> bisa menghapus seluruh videomu.

## Langkah C — Isi 4 pengaturan di panel hosting (Railway)

1. Buka panel Railway, pilih project dramaapp → tab **Variables**.
2. Tambahkan 4 baris berikut:

```
R2_ACCOUNT_ID         = (Account ID dari langkah B)
R2_ACCESS_KEY_ID      = (Access Key ID dari langkah B)
R2_SECRET_ACCESS_KEY  = (Secret Access Key dari langkah B)
R2_BUCKET             = dramaapp-video
```

3. Simpan. Railway akan men-deploy ulang sendiri (sekitar 2 menit).

> Selama keempat nilai ini belum diisi, situs **tetap berjalan seperti biasa** dari PC kamu.
> Tidak ada yang rusak kalau langkah ini ditunda.

## Langkah D — Pasang rclone di PC yang menyimpan video

Buka PowerShell **di PC yang menyimpan video drama**, lalu jalankan:

```powershell
winget install Rclone.Rclone
```

Kalau `winget` tidak ada, unduh `rclone.exe` dari `https://rclone.org/downloads/` lalu taruh
di folder `pc-backup-agent`.

> rclone = alat pemindah berkas. Dipakai karena ia bisa **melanjutkan** unggahan yang putus —
> dan unggahan 50 GB pasti putus di tengah.

## Langkah E — Simpan kunci di PC

Di folder `pc-backup-agent`, buat berkas bernama **`.env.r2`** (perhatikan titik di depan),
isinya 4 baris:

```
R2_ACCOUNT_ID=isi-dengan-account-id-kamu
R2_ACCESS_KEY_ID=isi-dengan-access-key-id-kamu
R2_SECRET_ACCESS_KEY=isi-dengan-secret-access-key-kamu
R2_BUCKET=dramaapp-video
```

Berkas ini sudah otomatis dikecualikan dari git, jadi kuncinya **tidak akan ikut ter-upload**
ke GitHub. (Sudah diperiksa: aturan `.env*` di baris 92 `.gitignore` menangkapnya.)

## Langkah F — Unggah videonya

Buka PowerShell di folder `pc-backup-agent`, lalu:

**Lihat dulu kondisinya** (tidak mengunggah apa pun, aman dicoba):

```powershell
.\unggah-ke-r2.ps1 -CekSaja
```

Hasilnya daftar 40 drama dengan tanda:
- 🟢 `AMAN` — sudah lengkap di R2, PC boleh mati
- 🟡 `SETGH` — baru sebagian terunggah
- 🔴 `BELUM` — belum diunggah sama sekali

**Unggah 10 drama pertama** (sesuai rencana bertahap):

```powershell
.\unggah-ke-r2.ps1 -Sepuluh
```

**Kalau sudah terbukti jalan, unggah sisanya:**

```powershell
.\unggah-ke-r2.ps1 -Semua
```

Boleh ditekan Ctrl+C kapan saja. Menjalankan ulang akan **melanjutkan**, bukan mengulang
dari nol.

## Langkah G — Buktikan sendiri (ini langkah paling penting)

1. Jalankan `.\unggah-ke-r2.ps1 -CekSaja` → catat satu drama yang tandanya 🟢 `AMAN`.
2. **MATIKAN PC itu** (benar-benar shutdown, bukan sleep).
3. Dari **HP, pakai data seluler** (bukan WiFi rumah), buka `layarindo.com`.
4. Cari drama yang tadi bertanda AMAN → tekan play.

**Kalau videonya jalan padahal PC mati — berhasil.**

Drama yang masih 🔴 BELUM memang akan tetap mati saat PC dimatikan. Itu normal dan
disengaja: situs memakai R2 kalau ada, PC kalau belum. Unggah sisanya untuk menyelesaikannya.

---

## Kalau ada masalah

| Yang kamu lihat | Artinya | Yang harus dilakukan |
|---|---|---|
| `rclone belum terpasang` | Langkah D terlewat | Jalankan `winget install Rclone.Rclone` |
| `Berkas kredensial tidak ada` | Langkah E terlewat | Buat berkas `.env.r2` sesuai langkah E |
| `Folder video tidak ada` | Skrip dijalankan di PC yang salah | Jalankan di PC yang menyimpan video, atau tambahkan `-VideoRoot "D:\folder\video"` |
| Semua drama tetap 🔴 BELUM padahal sudah diunggah | Nama bucket beda | Pastikan `R2_BUCKET` di `.env.r2` sama persis dengan nama bucket di Cloudflare |
| Drama AMAN tapi di situs tetap mati | Langkah C terlewat atau salah | Periksa 4 variabel di Railway, pastikan tidak ada spasi di awal/akhir nilainya |
| Video jalan tapi lambat | Lokasi bucket jauh | Normal di awal; Cloudflare menyimpan salinan dekat penonton setelah beberapa kali diputar |

## Yang TIDAK berubah

- Film Playly — tetap dari server mitra, tidak tersentuh.
- Tombol unduh — tetap jalan, otomatis ikut ke R2.
- Paywall koin — tetap ditegakkan. Alamat video tetap ber-tanda-tangan dan kedaluwarsa
  dalam 6 jam, sama seperti sebelumnya.
- PC kamu — boleh tetap nyala sebagai cadangan. Situs memakai R2 lebih dulu.

## Catatan teknis (untuk sesi AI berikutnya)

- Kode pemilih sumber: lib/video-sumber.ts — R2 dulu, tunnel PC belakangan.
- Klien R2 + presign: lib/r2.ts (server-only, tidak pernah masuk bundle browser).
- Penjaga: tests/video-sumber.test.ts (12 tes, sudah diuji-balik 2 titik).
- Rencana lengkap + pre-mortem: docs/lintasai/rencana/2026-11-30-video-drama-ke-cloudflare-r2.md
- Struktur kunci di R2 **wajib** sama dengan folder di PC: `<dramaId>/<ep>.mp4`.
