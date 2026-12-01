> # 🛑 DIBATALKAN OWNER — 2026-12-01. JANGAN DIKERJAKAN.
>
> Owner: *"kerja R2 itu tidak perlu karena kedepannya semua penyimpanan video akan di upload
> dari mitra playly."*
>
> **Yang dibatalkan cara kerjanya, BUKAN masalahnya.** Masalah di bawah ini nyata dan tetap
> berlaku: video drama mati begitu PC owner mati. Yang berubah, jalan keluarnya bukan lagi
> Cloudflare R2 melainkan **seluruh video di-upload lewat mitra Playly** — penyimpanan pindah ke
> sisi mitra, jadi PC owner tidak lagi jadi syarat video bisa ditonton.
>
> **Kodenya sudah ditulis dan TIDAK hilang** — diarsipkan di branch
> `arsip/r2-dibatalkan-2026-12-01` (commit `7ec8352`, 10 berkas / 1.234 baris: `lib/r2.ts`,
> `lib/video-sumber.ts`, `pc-backup-agent/unggah-ke-r2.ps1`, tesnya, plus sambungan ke 3 route
> API). Branch itu **tidak digabung ke `main`** dan hanya dipanggil kembali kalau ada keputusan
> baru dari owner.
>
> 📌 **Untuk sesi berikutnya:** baca dokumen ini sebagai RIWAYAT — pengukuran & alasannya masih
> berharga kalau topik "video mati saat PC mati" muncul lagi. Tapi jangan menjalankan langkahnya,
> jangan memasang `@aws-sdk/*`, dan jangan meminta owner membuat kredensial R2.

---

# Video drama pindah ke Cloudflare R2 — supaya tetap tayang saat PC owner mati

> 2026-11-30 · titik-risiko (pemutaran + paywall + kredensial baru) · diminta owner:
> *"tolong kamu sambungkan drama china biar tetap online seperti nomor 2 walaupun PC saya mati"*

## 1. Masalah yang dipecahkan (diukur, bukan dugaan)

Byte video drama mengalir **langsung dari PC owner** ke penonton lewat Cloudflare quick
tunnel. PC mati → tunnel mati → **seluruh 40 drama tak bisa diputar**, sementara situs,
login, katalog, dan ~650 film Playly tetap jalan (Playly disimpan di sisi mitra).

Bukti yang diambil dari produksi 2026-11-30:

| Yang diukur | Hasil |
|---|---|
| Alamat video drama ep 1 | `https://fundamentals-evaluating-scsi-boats.trycloudflare.com/<id>/1.mp4` |
| Tarik 200 KB pertama | `206` · `video/mp4` · 0,87 dtk → tunnel HIDUP saat diukur |
| Film Playly | alamat ke penyimpanan Playly — **tidak** lewat PC |
| Folder video | `C:\Users\USER\Downloads\video` (start-video-services.ps1:39) |
| Folder itu di mesin kerja ini? | **TIDAK ADA** (5 lokasi dicek) |
| Dukungan cloud di kode | **NOL** (dicari R2/S3/Bunny/aws-sdk → nihil) |

Ukuran yang harus dipindah:

| Besaran | Angka | Dasar |
|---|---|---|
| Judul drama | 40 | katalog produksi |
| Total episode | 2.494 | dijumlah dari katalog |
| Ukuran per episode | 9,5–289 MB · tengah **14,7 MB** | 39 episode diukur lewat tunnel |
| **Perkiraan total** | **36–57 GB** | 2.494 × nilai tengah / rata-rata |

## 2. Keputusan owner (popup 2026-11-30)

1. **Penyimpanan: Cloudflare R2** — $0,015/GB-bulan, **egress GRATIS**, 10 GB pertama gratis
   (diverifikasi di developers.cloudflare.com/r2/pricing). Untuk 50 GB ≈ **$0,60/bulan**.
   Egress gratis itu alasan utamanya: tagihan tidak ikut naik saat situs ramai.
   Akun Cloudflare owner **sudah ada** — `layarindo.com` menjawab `Server: cloudflare`.
2. **Bertahap** — 10 drama dulu (~3–6 GB), dibuktikan dengan PC dimatikan, sisanya menyusul.
3. **PC tetap jadi cadangan** — situs cek R2 dulu, kalau berkasnya belum ada di sana jatuh
   balik ke tunnel seperti sekarang. Nol drama mati selama masa pindahan.

## 3. PRE-MORTEM (wajib sebelum menulis kode)

> Anggap semuanya sudah dikerjakan dan hasilnya **nol guna** bagi owner. Penyebab paling mungkin?

**Owner tidak pernah menyelesaikan unggahan 36–57 GB** — prosesnya putus di tengah (listrik,
internet, PC restart) lalu harus mulai dari nol, atau dia tidak pernah tahu sudah sampai mana
dan menyerah.

Yang masuk rencana karena jawaban ini:
- Skrip unggah **wajib bisa dilanjutkan** (resume) — memakai `rclone copy` yang melewati
  berkas yang sudah sama, bukan mengunggah ulang.
- Wajib ada perintah **`-CekSaja`** yang menjawab "drama mana yang sudah aman di R2"
  tanpa owner membaca log.
- Unggahan **per-drama**, bukan satu blok 50 GB — tiap drama yang selesai langsung berguna.

## 4. Bentuk teknis

### 4.1 Kenapa presigned URL, bukan bucket publik atau Cloudflare Worker

- **Bucket publik ditolak**: alamat tanpa tanda tangan = episode berbayar bisa ditonton siapa
  pun yang tahu alamatnya. Itu persis kebocoran yang ditutup 2026-10-27
  (`lib/video-signature.ts`), jadi melakukannya = menghidupkan ulang bug lama (§5.3).
- **Worker ditolak**: menambah satu titik yang bisa rusak, dan jatah gratisnya 100.000
  request/hari sementara satu pemutaran video memicu banyak Range request (seek/buffer).
- **Presigned URL dipilih**: fitur bawaan R2, byte mengalir langsung R2 → penonton, nol kode
  kita di jalur panas, egress gratis.

Paket (ejaan + versi dicek ke npm, bukan ingatan): `@aws-sdk/client-s3` **3.1180.0** dan
`@aws-sdk/s3-request-presigner` **3.1180.0**. Keduanya server-only.

### 4.2 Struktur kunci di R2 = sama persis dengan di PC

`<dramaId>/<ep>.mp4` · `<dramaId>/<ep>.<res>.mp4` · `<dramaId>/trailer.mp4`

Disengaja: skrip unggah tinggal menyalin struktur folder apa adanya, dan fungsi perakit alamat
yang sudah ada (`videoSrc`, lib/video.ts) tidak perlu diubah sama sekali.

### 4.3 Berkas yang disentuh

| Berkas | Perubahan |
|---|---|
| `lib/r2.ts` | **BARU** — klien R2, `r2Aktif()`, `adaDiR2()` (HeadObject + cache), `presignR2()` |
| `lib/video-sumber.ts` | **BARU** — satu pemutus sumber: R2 kalau ada, tunnel kalau tidak |
| `app/api/video-url/route.ts` | pakai pemutus sumber (pemutar) |
| `app/api/teaser/route.ts` | pakai pemutus sumber (hero + cuplikan kartu) |
| `app/api/download/route.ts` | pakai pemutus sumber (tombol unduh) |
| `pc-backup-agent/unggah-ke-r2.ps1` | **BARU** — skrip unggah untuk PC owner |
| `docs/panduan-r2-owner.md` | **BARU** — langkah yang owner kerjakan sendiri |
| `tests/video-sumber.test.ts` | **BARU** — penjaga pemilihan sumber + gagal-aman |

`/api/subtitle` **sengaja tidak disentuh** di tahap ini: ia mengambil berkas `.vtt` yang
ukurannya kilobyte dan jalurnya berbeda. Dicatat sebagai sisa, bukan dilupakan.

### 4.4 Env baru (diisi owner di panel Railway, TANPA `NEXT_PUBLIC_`)

`R2_ACCOUNT_ID` · `R2_ACCESS_KEY_ID` · `R2_SECRET_ACCESS_KEY` · `R2_BUCKET`

Kalau keempatnya kosong → `r2Aktif()` false → perilaku **persis seperti sekarang**, nol
latensi tambahan. Artinya kode ini aman dirilis sebelum owner menyentuh apa pun.

### 4.5 Gagal-AMAN (rak owasp A10:2025)

- R2 error/timeout → **jatuh ke tunnel**, bukan membuka akses tanpa tanda tangan.
- Tidak ada sumber sama sekali → `null` → route balas 404, bukan menebak alamat.
- Gerbang paywall (`periksaAksesEpisode`) tetap dijalankan **sebelum** alamat lahir — urutan
  tidak berubah di satu route pun.
- Kredensial R2 tidak pernah menyentuh bundle browser (tidak ada awalan `NEXT_PUBLIC_`).

## 5. Pembagian kerja

| Siapa | Pekerjaan |
|---|---|
| 🤖 AI | kode + tes + skrip unggah + panduan + gerbang pra-rilis |
| 👤 Owner | aktifkan R2 · buat API token · isi 4 env di Railway · jalankan skrip unggah di PC-nya |

Unggahan **harus** dari PC owner: videonya ada di sana, bukan di mesin kerja ini. ~11 jam untuk
50 GB di internet upload 10 Mbps, sekali seumur hidup.

## 6. Yang TIDAK dibangun (sengaja)

- Transkoding/kompresi video — di luar permintaan.
- Pemindahan film Playly — sudah di cloud mitra, tidak bermasalah.
- Penghapusan jalur tunnel — owner memilih tunnel tetap jadi cadangan.
- Unggah otomatis untuk drama baru — dicatat sebagai pekerjaan lanjutan.

## 7. Yang ikut tersenggol

| Fitur yang owner kenal | Penjaganya |
|---|---|
| Pemutar drama `/watch` `/feed` | `tests/video-url-route.test.ts`, `tests/paywall-route-gate.test.ts` |
| Cuplikan di kartu + hero beranda | `tests/teaser-redirect.test.ts` |
| Tombol unduh | `tests/download-redirect.test.ts`, `tests/download-button.test.ts` |
| Tanda tangan tunnel | `tests/video-signature.test.ts`, `tests/video-signature-cocok.test.ts` |
| Alamat tunnel dari DB | `tests/video-base-baca.test.ts` |

Semua penjaga itu **sudah ada** sebelum pekerjaan ini. Keempatnya harus tetap hijau — itulah
bukti bahwa jalur PC lama tidak ikut rusak.
