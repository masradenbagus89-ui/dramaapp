# Rename `bolehTampilKePenonton` → `berkasTerbuktiHilang`

> 2026-12-03 · keputusan owner (*"Ya, kerjakan sekarang"*) · nol perubahan perilaku
> Menutup sisa terbuka dari rilis `2bf0a19` (ralat komentar 2026-12-02).

## Kenapa ini dikerjakan

Nama `bolehTampilKePenonton` **berbohong**, dan kebohongannya sudah menular ke dua
pembaca berturut-turut dengan **nol error dan nol tes merah**:

1. Rekan (Yusup) menulis di `docs/serah-terima/2026-12-02-cek-berkas-gerbang-usia.md`
   bahwa fungsi ini adalah *"penyaring video yang tampil ke penonton"*.
2. Sesi 2026-12-02 ikut memercayainya dan menulis klaim dampak yang salah
   (*"63 film disembunyikan dari penonton"*) ke catatan rilis `f0b57da`.

Namanya memang **dulu benar** — sampai `676ad0d` (2026-10-06) mencabutnya dari jalur
publik atas pilihan owner, sebab halaman penonton memanggil `/api/public-video`
**172 kali serentak** hanya demi status ini dan justru panggilan itu yang mengosongkan
seluruh poster. Nama + docblock-nya tertinggal basi ~2 bulan.

Rilis `2bf0a19` sudah memasang **peringatan** di docblock-nya, tapi itu menambal gejala:
pembaca yang cuma melihat nama fungsinya tanpa membuka docblock masih bisa tertipu.
Ini yang menutup akarnya.

## Yang diubah

| Berkas | Perubahan |
|---|---|
| `lib/playly-publik.ts` | definisi: nama + **arah jawaban dibalik** + docblock ditulis ulang (sejarah nama ditahan sebagai peringatan) |
| `lib/playly-berkas-siap.ts` | import + pemanggilan; tanda `!` hilang |
| `tests/playly-publik.test.ts` | import + 3 tes unit, nilai harapannya dibalik + nama tesnya dijujurkan |
| `tests/playly-berkas-siap.test.ts` | mock: `=== true` → `=== false` (lihat "mock yang bohong" di bawah) |
| `tests/playly-berkas-siap-warisan.test.ts` | mock, sama |

### Arahnya DIBALIK, bukan cuma namanya diganti

| | Sebelum | Sesudah |
|---|---|---|
| Definisi | `detail?.punyaFile !== false` | `detail?.punyaFile === false` |
| Pemanggil | `belumSiap: !bolehTampilKePenonton(detail)` | `belumSiap: berkasTerbuktiHilang(detail)` |

Negasi persis untuk **semua** nilai termasuk `undefined` (`undefined !== false` → `true`;
`undefined === false` → `false`), jadi perilakunya identik.

**Kenapa dibalik, bukan rename murni.** Nama yang menjaga arah lama DAN jujur akan
berbunyi seperti `berkasTidakTerbuktiHilang`, dan pemanggilnya jadi
`belumSiap: !berkasTidakTerbuktiHilang(...)` — negasi ganda yang lebih sulit dibaca
daripada masalah yang kita berangkat perbaiki. Membalik arahnya menghapus `!` sekaligus
menyejajarkan namanya dengan nama field yang diisinya (`belumSiap`).

**Kenapa BUKAN `punyaBerkasSiapDiputar`** (nama yang sempat saya usulkan sendiri ke owner):
nama itu **berbohong lagi**. Fungsi ini menjawab "aman" juga saat pertanyaannya TIDAK
TERJAWAB (`punyaFile === null`: Playly mati, timeout, bentuk balasan berubah). "Punya
berkas siap diputar" menjanjikan kepastian yang tidak dimilikinya. Yang dipakai sekarang
menyebut **"TERBUKTI hilang"** — `true` hanya kalau Playly benar-benar MENJAWAB "tidak
ada berkas"; ketidaktahuan bukan tuduhan.

### Mock yang ternyata bohong (ikut dibereskan)

Kedua berkas tes memalsukan fungsi ini sebagai `punyaFile === true`, padahal aslinya
`!== false` — **beda di kasus `null`**. Tidak pernah menimbulkan gejala karena pemanggil
(`periksaSatu`) keluar lebih awal saat `punyaFile === null`, jadi kasus itu tak pernah
sampai ke fungsinya. Sesudah arahnya dibalik, mock jadi `=== false` = **identik** dengan
aslinya. Ini bukan kerapian kosmetik: rantai bukti di bawah bergantung padanya.

## Bukti

- **Gerbang pra-rilis LOLOS 5/5**: build ✓ · `tsc` **0 error** · **219 berkas / 3091 tes**
  — angka **sama persis** seperti sebelum rename (nol tes ditambah/dibuang).
- **Jangkar arah, dan ia BUKAN tes yang disentuh.** `tests/playly-berkas-siap.test.ts:73-77`
  menyebut id hasil yang diharapkan: `{a:true, b:false, c:true}` → daftar belum-siap harus
  **tepat `["b"]`**. Tanda yang terbalik menghasilkan `["a","c"]` → MERAH. Tes itu tidak
  diubah sebaris pun dan tetap hijau.
- **Uji-balik:** tanda di definisi dibalik → **3 tes MERAH** di `tests/playly-publik.test.ts`;
  dipulihkan → **46 hijau**.
- ⚠️ **Batas jujur:** saat disabotase, tes ujung-ke-ujung di `playly-berkas-siap.test.ts`
  tetap **hijau** — ia memalsukan `playly-publik`, jadi tidak menyentuh fungsi aslinya.
  Rantai buktinya butuh **keduanya**: tes ujung-ke-ujung membuktikan pemanggilnya benar
  (tanpa `!`), tes unit membuktikan fungsinya benar — dan keduanya baru nyambung karena
  mock-nya kini identik dengan aslinya.

## Yang ikut tersenggol

- `POST /api/admin/playly/belum-siap` → penanda **"Perlu dicek"** + penghitung "N tampil"
  di `/admin/videos/playly`. Penjaganya ada (`playly-berkas-siap.test.ts` + `-warisan`).
- **Halaman penonton: NOL.** Sudah dibuktikan 2026-12-02 (nol kemunculan `punyaFile` di
  jalur publik; penyaring penonton cuma daftar sembunyi admin, `lib/playly-publik.ts:207`).

## Yang TIDAK dikerjakan

- **Tidak** menjadikannya penyaring penonton lagi — itu mengembalikan masalah 172
  panggilan serentak, dan itu keputusan owner, bukan perapian kode.
- **Tidak** menyentuh label terpisah "dibatasi pemilik" untuk film `pemutarWajib`
  (owner 2026-12-02: *"biarkan dulu"*).
- Nama lama **sengaja ditahan sebagai teks** di docblock `lib/playly-publik.ts` dan di
  komentar `tests/playly-berkas-siap.test.ts` — supaya sesi berikutnya yang menemukan nama
  itu di catatan lama tahu ke mana ia pergi dan kenapa.

## Pelajaran yang berlaku umum

**Nama fungsi yang menjanjikan lebih dari yang ia kerjakan adalah bug dokumentasi yang
menular, dan peringatan di docblock saja tidak menyembuhkannya** — pembaca yang cuma
melihat nama tak pernah membuka docblock-nya. Yang menyembuhkan cuma menggantinya.
Pasangannya: **mock yang tidak setia pada aslinya adalah tes yang berbohong** — di sini
bedanya tidak bergejala selama ~2 bulan karena pemanggilnya kebetulan menyaring kasus itu
lebih awal.
