# Gerbang usia untuk film Playly 18+ — 2026-12-01

> **Keluhan owner:** *"sebagian film tidak bisa di play di layarindo tapi di playly bisa,
> contohnya film mission imposible"*. Bukti dari layarnya: pemutar layarindo menampilkan
> *"Gagal menghubungi server. Cek koneksi lalu coba lagi."*, sementara dashboard Playly
> memutar film yang sama (status **Siap**, 915,2 MB, berjalan di menit 31:52).

## 1. Laporan Kondisi Nyata

### ✅ Terverifikasi (diukur hari ini, bukan dugaan)

| Fakta | Bukti |
|---|---|
| Playly menahan `videoUrl` untuk film bertanda dewasa | `/api/public-video?id=1794971306244` → `videoUrl: null`, `variants: []`, `perluUsia: true`, `ratingUsia: 18`, `dewasa: true` |
| Header `X-Playly-Usia` membuka tahanan itu | Permintaan yang sama + `X-Playly-Usia: 18` → `videoUrl` terisi, `perluUsia: false` |
| Alamat yang keluar benar-benar video | `curl -r 0-1048575` → `206` · `video/mp4` · 1.048.576 byte masuk |
| Nama header bukan tebakan | Diambil dari skrip Playly sendiri: `legacy/gerbang-usia.min.js` → `header(){ return usia>0 ? {"X-Playly-Usia": String(usia)} : {} }` |
| Aturan usianya juga dari skrip itu | `usiaDari(meta) = meta.dewasa===true ? (Number(meta.ratingUsia)===21 ? 21 : 18) : 0` |
| Polanya mutlak pada sampel 95 film | 90 normal + 5 mati; **kelima yang mati `perluUsia:true`**, nol film 18+ yang alamatnya ada, nol film non-18+ yang alamatnya kosong |
| Kelima film mati pulih dengan header | SLITHER · Heart of the Hunter · Ashiap Man · Scream (2022) · The Ritual (2025) → semua `videoUrl` terisi |
| Kode kita belum mengenal penanda ini | `grep -rn "perluUsia\|ratingUsia\|dewasa" lib app components` → **nol** hasil |
| `fetchPlaylyVideoUrl` hanya punya 1 pemanggil nyata | `app/api/playly/video/route.ts:84` (+ 1 mock di tes) |

### ✅ Terverifikasi — kenapa pesannya menyesatkan

Rantai lengkapnya:

1. Playly balas `videoUrl: null` → `fetchPlaylyVideoUrl` pulang `null` (`lib/playly.ts:1758`)
2. Route balas **502** + pesan jelas *"Alamat video sedang tidak bisa diambil dari Playly."*
   (`app/api/playly/video/route.ts:86`)
3. **Cloudflare membuang badan balasan 5xx**, diganti teks polos `error code: 502`.
   Dibuktikan dengan pembanding: ID palsu → `404` + JSON **utuh**; ID ini → `502` + teks polos.
4. Di browser `res.json()` gagal membaca teks itu → lompat ke `catch` → tampil
   *"Gagal menghubungi server. Cek koneksi lalu coba lagi."* (`PlaylyPlayer.tsx:222`)

Jadi pesan itu **menuduh koneksi penonton** padahal koneksinya sehat.

### ❌ Kesimpulan lama yang KELIRU — dikoreksi di sini

`antrean-deploy.md:64` menyimpulkan *"~8% film Playly mati karena videonya sudah tidak ada
di sisi mitra — bukan kerusakan kita"*. **Salah.** Berkasnya ada (915,2 MB, bisa diunduh
sekarang juga). Yang terjadi: kita tidak pernah menyatakan usia, jadi Playly menahannya.

### ❓ Belum diverifikasi

- Jumlah pasti film terdampak dari 663 — pemindaian penuh sedang berjalan saat rencana ini ditulis.
- Sebagian film ditandai 18+ **kemungkinan salah label di sisi Playly** (Mission Impossible,
  Ashiap Man bukan film dewasa). Label itu milik Playly; hanya mereka yang bisa mengubahnya.

## 2. Keputusan owner

Disajikan 4 pilihan lewat popup; owner memilih **"Tanya penonton dulu"** — munculkan layar
konfirmasi usia sebelum film 18+ diputar, persis cara Playly sendiri.

Yang **tidak** dibangun (sengaja):
- Verifikasi usia sungguhan (KTP/akun). Gerbang usia di seluruh industri adalah **pernyataan**,
  bukan pembuktian — termasuk milik Playly. Mengaku memverifikasi = berbohong ke owner.
- Penyaringan film 18+ dari katalog. Owner memilih menampilkannya dengan gerbang.
- Penanda usia di tipe `PlaylyVideo`. Butuh menyentuh 3 sumber (parser, webhook, cadangan DB)
  padahal informasinya sudah tersedia saat video diklik. Jangan bangun yang belum dibutuhkan.

## 3. PRE-MORTEM

> Anggap semuanya sudah dikerjakan dan hasilnya **nol guna**. Penyebab paling mungkin?

**Penonton menekan "Saya 18+" lalu video TETAP gagal**, karena balasan Playly yang pertama
(tanpa header, `videoUrl: null`) tersimpan di cache Next `next: { revalidate: 300 }`
(`lib/playly.ts:1745`). Permintaan kedua — yang membawa header usia — dilayani dari cache
basi itu, dan gerbangnya jadi tombol yang tidak melakukan apa-apa selama 5 menit.

➡️ **Masuk rencana sebagai syarat wajib:** permintaan yang membawa pernyataan usia WAJIB
`cache: "no-store"`. Bonus benar: alamat bertanda tangan memang tidak boleh ikut tersimpan.

## 4. Langkah

| # | Berkas | Yang dikerjakan |
|---|---|---|
| 1 | `lib/gerbang-usia.ts` (**baru**) | Aturan murni, tanpa jaringan/DOM: `usiaDiperlukanDari(meta)` (cermin rumus Playly), `bacaUsiaDinyatakan(raw)` (validasi ketat, hanya 18/21 — selain itu ditolak), `cukupUmur(a,b)`, teks gerbang. Dipisah supaya bisa diuji. |
| 2 | `lib/playly.ts` | `fetchPlaylyVideoUrl` → `ambilBerkasVideoPlayly`, pulang `{ videoUrl, usiaDiperlukan }`. Kirim `X-Playly-Usia` HANYA kalau usia dinyatakan & sah. Permintaan ber-usia pakai `cache: "no-store"` (PRE-MORTEM). Nama diganti karena kontraknya berubah — fungsi tidak boleh berbohong (§3.7). |
| 3 | `app/api/playly/video/route.ts` | Baca `?usia=` di boundary. Film 18+ tanpa pernyataan cukup → **403** + `{ perluUsia: 18 }` (bukan 5xx: 4xx lolos Cloudflare utuh, sudah dibuktikan). Gerbang anti-IDOR **tidak disentuh**. |
| 4 | `app/components/player/PlaylyPlayer.tsx` | Layar gerbang + tombol "Saya 18+, putar film". Konfirmasi disimpan `sessionStorage` → tidak ditanya ulang tiap film. `sedangMemuat` harus ikut mati saat gerbang tampil, kalau tidak spinner berputar di belakangnya. |
| 5 | `app/components/player/PlaylyPlayer.tsx` | Perbaiki pesan menyesatkan: `fetch` yang GAGAL beneran → "cek koneksi"; server yang MENJAWAB tapi badannya bukan JSON → pesan dari status-nya. Berlaku untuk semua kegagalan, bukan cuma 18+. |
| 6 | `tests/gerbang-usia.test.ts` (**baru**) + `tests/playly-video-route.test.ts` | Penjaga permanen. Diuji-balik sampai MERAH dulu. |

## 5. Yang ikut tersenggol

| Fitur yang client kenal | Kenapa tersenggol | Penjaganya |
|---|---|---|
| Pemutar film `/tonton/[id]` | Pemakai utama `PlaylyPlayer` | `tests/pemutar-playly-kontrol.test.ts` (sudah ada) |
| Grid film `/film` & baris `/discover` | Memakai `PlaylyVideoGrid` → `PlaylyPlayer` | ada |
| **Nonton Bareng** (`/watch-room`) | `RuangNobar` memakai `PlaylyPlayer` juga → gerbang ikut muncul di sana. **Benar**, bukan efek samping: film 18+ tetap 18+ walau ditonton beramai-ramai. | ditambah di langkah 6 |
| Popup unduhan Playly | `/api/playly/unduh` endpoint terpisah; field `unduh` memang selalu `null` (200 dari 200 video, `lib/playly-unduh-langsung.ts:27`) | tidak berubah |

## 6. Batas yang jujur

Konfirmasi usia **tidak memverifikasi apa pun** — penonton tinggal mengklik, dan siapa pun bisa
memanggil `/api/playly/video?id=…&usia=18` langsung. Itu **sama kuatnya** dengan gerbang Playly
sendiri (header yang juga diisi browser), jadi kita tidak melemahkan pengaman mitra, hanya
mengikutinya. Yang TIDAK dilonggarkan: daftar video yang boleh diminta tetap daftar tertutup
kurasi kita (gerbang anti-IDOR `route.ts:52`) — endpoint ini tidak berubah jadi pintu belakang
ke katalog Playly.
