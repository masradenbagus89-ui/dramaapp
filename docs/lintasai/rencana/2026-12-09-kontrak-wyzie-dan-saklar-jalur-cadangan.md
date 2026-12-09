# 2026-12-09 — Kontrak Wyzie dibaca resmi + saklar jalur cadangan

> Titik lanjut dari `HANDOFF.md` seksi `## 2026-12-08 (ke-5)` ("isi massal terhambat batas
> penyedia, LANJUT BESOK DARI SINI").
>
> **Bobot: SEDANG** — 4 berkas, >3 langkah, menyentuh route + lib bersama. Bukan titik-risiko
> (panel admin ber-login, nol skema DB, nol env baru).

---

## 1. Apa yang ditanyakan handoff, dan jawabannya

Langkah pertama yang dicatat kemarin: **"owner cek sisa kuota di dashboard Wyzie"** — karena dugaan
terkuatnya adalah jatah harian 1.000 permintaan sudah habis, dan catatannya menulis *"batas laju
Wyzie TIDAK dipublikasikan, `sub.wyzie.io/pricing` / `/docs` / `/api-reference` semuanya 404"*.

❌ **Kesimpulan "tidak dipublikasikan" itu KELIRU — dokumentasinya ADA, cuma alamatnya lain.**
Alamat yang dicoba kemarin memang 404, tapi nav situsnya sendiri menunjuk ke **`docs.wyzie.io`**
(bukan `sub.wyzie.io/docs`) dan dashboard di `dash.wyzie.io`. Diambil dari daftar `href` halaman
depannya, bukan ditebak.

✅ **Yang kini terbaca hitam-putih** (`docs.wyzie.io/subs/usage/api-keys`, `/usage/rate-limits`,
`/usage/direct`, dibaca 2026-12-09):

| Hal | Angka resmi |
|---|---|
| Paket gratis | **1.000 permintaan / hari UTC** |
| Pro | **$5,00 sekali bayar → 2.000.000 permintaan**, tidak kedaluwarsa |
| Bulanan | $1,00 per 1.000.000/bulan (minimal $10) |
| Ongkos pencarian | **1 permintaan per SUMBER** yang dijalankan (bawaan **1** sumber: `charlie`) |
| Ongkos unduhan | **1 permintaan** |
| Jatah gratis habis | **429** + pesan `Daily request limit reached` + `reset_at` + `Retry-After` |
| Reset | **tengah malam UTC** = 07.00 WIB |

⭐ **Jadi dugaan kemarin BENAR, dan sekarang ada dasarnya**: owner menjalankan tiga bahasa pada
2026-12-08 (Mandarin 702 + Indonesia 672 + English 701 ≈ **2.075 pencarian**) di atas jatah
**1.000/hari**. Dokumen penyedianya sendiri menyebut 429 sebagai gejala jatah gratis habis.

⚠️ **Tapi ada akibat yang kemarin belum terhitung, dan ini yang mengubah rencana:** satu bahasa
untuk 786 film = 786 pencarian + ±1 unduhan per film yang ketemu. **Satu bahasa saja sudah menembus
1.000/hari.** Rencana kemarin ("jalankan satu bahasa Indonesia saja") akan berhenti lagi di sekitar
film ke-700 — bukan karena rusak, tapi karena memang tidak cukup jatahnya.

## 2. Dugaan yang DIGUGURKAN (jangan diulang penelusurannya)

| Dugaan | Hasil pengukuran |
|---|---|
| Pembaca balasan Wyzie tidak cocok, jadi `lewatWyzie` selalu null | ❌ **Gugur.** Field alamatnya `url`, dan itu entri PERTAMA di `FIELD_ALAMAT`. Kontraknya ada di `/usage/direct`. |
| Alamat unduh Wyzie mengalihkan, jadi diam-diam jatuh ke jalur lama | ❌ **Gugur.** `/c/...` menjawab **401 JSON langsung**, nol `Location`. |
| `sub.wyzie.ru` mati / salah alamat | ❌ **Gugur, tapi ada temuan lain** — ia membalas **301** ke `.io` dengan query utuh. Jawabannya benar, tapi tiap pencarian jadi dua perjalanan jaringan. |

🪤 **Pelajaran: "dokumentasinya 404" bukan bukti dokumentasinya tidak ada.** Yang diuji kemarin
adalah tiga alamat TEBAKAN di host yang salah. Cara murahnya: ambil daftar `href` halaman depan
penyedia, lalu ikuti nav-nya. Satu perintah, dan ia menggugurkan sekaligus membenarkan dugaan yang
kalau tidak begitu harus ditunggu semalam untuk diuji.

## 3. Bug nyata yang ketemu dari pembacaan kode (bukan dari gejala)

**`lewatWyzie` memulangkan `null` untuk DUA keadaan yang berbeda:** "kunci tidak terpasang" dan
"Wyzie menjawab baik tapi film ini tidak ada di sana". Pemanggilnya memperlakukan keduanya sama —
jatuh ke jalur tanpa kunci (OpenSubtitles).

Akibatnya berantai: satu film yang kebetulan tidak ada di Wyzie menyeret pekerjaan ke OpenSubtitles
→ jatah harian OpenSubtitles cuma **~31 film** → `GalatKuota` → dan `GalatKuota`
**MENGHENTIKAN SELURUH giliran**. Jadi kunci Wyzie yang sehat dengan ratusan jatah tersisa bisa
dihentikan oleh jalur cadangan yang sudah mati. Nol error di layar; yang terlihat cuma "berhenti
di tengah".

**Perbaikannya**: `HasilWyzie` jadi **tiga** keadaan (`mati` / `nihil` / `isi`), lalu jalur cadangan
dipasangi **saklar** (`tanpaKunciHabis`) — pola "layanan luar rapuh" dari rak backend §2 butir 6.
Begitu OpenSubtitles menyatakan jatahnya habis sementara Wyzie masih sehat, jalur cadangannya
dimatikan untuk giliran itu dan pekerjaan **jalan terus**. Kalau kuncinya memang tidak terpasang,
perilaku lama dipertahankan (berhenti) — di situ tidak ada jalan lain lagi.

## 4. Yang diubah

| Berkas | Isi |
|---|---|
| `lib/subtitle-wyzie.ts` | `WYZIE_BASE` → `.io` (hemat 1 perjalanan/pencarian) · `headerWyzie()` baru · `bacaPenolakanWyzie()` baru · komentar kepala yang BASI dibetulkan |
| `app/api/admin/playly/subtitle/massal/route.ts` | `ambilWyzie()` + `GalatWyzie` + `HasilWyzie` 3 keadaan + saklar `tanpaKunciHabis` · pesan OpenSubtitles kini menyebut namanya |
| `tests/subtitle-wyzie.test.ts` | 11 penjaga |
| `tests/playly-subtitle-massal-route.test.ts` | 5 penjaga |

**Kenapa pesan wajib MENYEBUT NAMA penyedia.** Ada dua jalur di berkas itu, dan `cobaUlang`
dipakai bersama — sehingga pesan lama *"Layanan subtitle membalas 429 saat pencarian"* tidak bisa
menjawab pertanyaan paling dasar: **yang menolak itu Wyzie atau OpenSubtitles?** Kekaburan satu
kata itulah yang menghabiskan sesi 2026-12-08. Sekarang keenam penolakan Wyzie menyebut "Wyzie",
jalur lama menyebut "OpenSubtitles", dan ada tes yang merah kalau namanya hilang lagi.

**Kenapa `bacaPenolakanWyzie` memisahkan enam sebab**, bukan satu pesan: tiap sebab punya langkah
perbaikan yang BERBEDA — jatah harian ditunggu sampai 07.00 WIB, "terlalu rapat" diperlambat
jedanya, kunci ditahan dipulihkan lewat verifikasi domain, kunci salah diperiksa di env, saldo
habis diisi ulang. Satu pesan seragam = admin harus menebak lagi.

**Kenapa `ambilWyzie` tidak memakai `cobaUlang`:** kebijakan mengulangnya berbeda. Penolakan yang
sudah pasti adalah jawaban FINAL — dokumentasi resminya sendiri melarang terus mengetuk ("On a
429, wait for `Retry-After`"; mengulang justru memperdalam pembatasan). Yang diulang sekali hanya
galat jaringan & 5xx.

## 5. Bukti

- Gerbang **LOLOS 5/5**: build ✓ · `tsc` 0 error · **233 berkas / 3.360 tes** (3.344 + 16 penjaga
  baru, klop) · nol berkas rahasia di antrean.
- **Uji-balik 3 titik, semuanya MERAH lalu hijau lagi:**
  1. `WYZIE_BASE` dikembalikan ke `.ru` → **2 tes merah**.
  2. Saklar jalur cadangan dicabut (fallback tak bersyarat + `GalatKuota` menghentikan) →
     **1 tes merah** (yang persis mengunci bug §3).
  3. Pesan "jatah harian" & "terlalu sering" disamakan + nama penyedia dihapus → **2 tes merah**.
- Pengukuran langsung ke penyedia (tanpa kunci, jadi nol jatah owner terpakai):
  `.ru` → **301** ke `.io` (query utuh) · `.io` tanpa kunci → **401** · kunci palsu → **403
  `{"code":403,"message":"Invalid API key"}`** (jadi 403 ≠ 429, dua keadaan yang beda) ·
  `/c/...` tanpa `tok` → **401 JSON, tanpa pengalihan**.

## 6. Giliran owner — keputusan yang belum diambil

Jatah gratis **1.000/hari UTC** tidak cukup untuk satu bahasa sekalipun (786 film). Tiga jalan,
dan ini keputusan owner karena menyangkut uang:

1. **Bayar Pro $5 sekali** (±Rp80.000) → 2.000.000 permintaan, **tidak kedaluwarsa**. Seluruh
   katalog × 3 bahasa ≈ 3.500 permintaan, jadi $5 menutupinya ratusan kali. Ini **rekomendasi**:
   sekali bayar, masalahnya hilang permanen, dan nol kode tambahan.
2. **Tetap gratis, jalan bertahap** — ±1.000 permintaan/hari, jadi 3 bahasa selesai dalam ±4 hari.
   Nol biaya, tapi owner harus menekan tombolnya tiap hari sesudah 07.00 WIB.
3. **Tautkan akun Discord** → banner resmi di situsnya menjanjikan **+2.500 permintaan gratis**
   (sekali). Nol biaya, meringankan, tapi tidak menghilangkan batasnya.

⚠️ **Dua hal lain yang BELUM dikerjakan dan sengaja menunggu keputusan di atas** (keduanya
mengubah ongkos per film, jadi tak boleh dipasang diam-diam):

- **`language=id,en,zh` dalam SATU pencarian.** Dokumennya menerima beberapa bahasa sekaligus
  (`/search?id=..&language=en,es`). Artinya 3 bahasa bisa selesai dengan **786 pencarian**, bukan
  2.358 — hemat ±67%. Ini mengubah arti tombol "jalankan satu bahasa" di panel, jadi perlu
  persetujuan.
- **`source=all`.** Bawaannya cuma **1** sumber (`charlie`); `all` memakai semua sumber yang
  dijangkau kunci → kemungkinan ketemu jauh lebih besar, **tapi ongkosnya 1 permintaan per
  sumber**. Hanya masuk akal kalau jalan nomor 1 dipilih.
- **Verifikasi domain `layarindo.online` di `sub.wyzie.io/verify`** (DNS TXT atau meta tag, gratis).
  Bukan soal jatah, soal **ketahanan**: dokumennya menyebut kunci bisa ditahan otomatis karena
  volume tinggi dari **IP hosting**, dan server kita di Railway memang begitu. Kunci yang domainnya
  terverifikasi "never auto-paused again". Kalau owner mau, meta tag-nya bisa saya pasang di kode —
  tokennya harus owner ambil dari dashboard.
