# Pindah situs film ke `layarindo.online`, `layarindo.com` jadi shortlink

> 2026-11-30 · titik-risiko (rilis + SEO + seluruh pengunjung) · diminta atasan owner lewat chat:
> *"untuk domain layarindo.online tolong di aktifkan tampilan jadi web movie donk, karna yang
> layarindo.com itu mau di jadikan shorlink"*
>
> **Status: BELUM DIPUTUSKAN owner.** Yang sudah dikerjakan hanya persiapan kode yang aman
> dipasang lebih dulu (lihat §4). Perpindahan sungguhan menunggu konfirmasi.

## 1. Kondisi nyata kedua domain (diukur 2026-11-30, bukan dugaan)

| | `layarindo.com` | `layarindo.online` |
|---|---|---|
| Terdaftar | 24 Nov 2026 | **27 Nov 2026** |
| Kedaluwarsa | 24 Nov 2027 | 27 Nov 2027 |
| Registrar | Dynadot | Dynadot |
| Nameserver | **Cloudflare** (`JARRED`/`KEIRA.NS.CLOUDFLARE.COM`) | 🟡 **Dynadot bawaan** (`ns1`/`ns2.dyna-ns.net`) |
| Mengarah ke | Railway (situs film) | `185.53.179.149` — server parkir (Team Internet, Jerman) |
| Dibuka di browser | **200**, situs film | 🔴 **410 Gone**, halaman error `PC410NAML1` |

Sumber: RDAP (`rdap.radix.host` untuk `.online`, `rdap.verisign.com` untuk `.com`) + `nslookup`
ke 8.8.8.8 + `curl`.

**Kesimpulan:** domain `.online` **sudah sah dibeli dan aktif**, tapi belum diarahkan ke mana pun.
Yang kurang hanya pemindahan nameserver ke Cloudflare, lalu pendaftaran domain di hosting.

## 2. Temuan yang mengubah perhitungan SEO

Kekhawatiran awal — "pindah domain membuang peringatan Google yang sudah dikumpulkan" — **jauh
lebih kecil daripada dugaan**, karena `layarindo.com` sendiri **baru berumur 6 hari**. Domain
seumur itu praktis belum punya peringkat untuk dirugikan, dan perubahan identitas situs
(drama → film, rilis `ace893d`) baru 3 hari lalu sehingga Google kemungkinan besar belum selesai
merayapinya.

**Artinya: kalau memang jadi pindah, SEKARANG waktu paling murah.** Menunda berbulan-bulan
membuat ongkosnya naik, bukan turun.

## 3. Koreksi atas kekhawatiran yang sempat disampaikan ke owner

Sempat disampaikan bahwa aturan pengalihan di `next.config.ts` akan "melempar pengunjung situs
film ke shortlink". **Itu keliru** dan sudah diperiksa ulang di kodenya: `pengalihanDomainLama()`
mengalihkan host lama **MENUJU** `NEXT_PUBLIC_SITE_URL`, bukan sebaliknya. Jadi tidak ada
pengunjung yang akan dilempar ke shortlink oleh aturan itu.

Bahaya yang **nyata** ada di tempat lain, dan lebih senyap: `DEFAULT_SITE_URL` di `lib/site.ts:26`
yang masih `https://layarindo.com`. Itu nilai cadangan kalau env hilang/salah ketik. Setelah
`.com` jadi shortlink, cadangan itu berhenti menunjuk "alamat lama kita" dan mulai menunjuk
**situs milik orang lain** — canonical, sitemap, robots.txt, dan preview share ikut menyerahkan
situs ini ke sana, tanpa gejala di layar.

## 4. Yang SUDAH dikerjakan (aman dipasang sebelum keputusan)

| Berkas | Perubahan | Kenapa aman sekarang |
|---|---|---|
| `lib/pengalihan-domain.ts` | **BARU** — `ALAMAT_LAMA` + `pengalihanDomainLama()` dipindah keluar dari `next.config.ts` supaya bisa diuji | fungsi MURNI, nol perubahan perilaku |
| `next.config.ts` | mengimpor dari lib, mengoper `process.env.NEXT_PUBLIC_SITE_URL` | hasil akhirnya identik |
| `ALAMAT_LAMA` | ditambah `layarindo.com`, `layarindo.online`, `www.layarindo.online` | host yang **sedang** jadi alamat resmi otomatis disaring keluar — jadi selama env masih `.com`, `layarindo.com` **tidak** mengalihkan dirinya sendiri. Dikunci tes. |
| `lib/site.ts` | peringatan 🚨 bom waktu di atas `DEFAULT_SITE_URL` | hanya komentar |
| `tests/pengalihan-domain.test.ts` | **BARU** — 12 tes | menutup logika yang sebelumnya **nol penjaga** |

Efeknya: begitu owner mengubah satu variabel `NEXT_PUBLIC_SITE_URL` ke `https://layarindo.online`,
seluruh alamat lama (`layarindo.com`, `www`, alamat Railway) **langsung** mengalihkan 308 ke
alamat baru — tanpa menyentuh kode lagi.

## 5. Langkah perpindahan (kalau owner mengonfirmasi)

Urutan ini **tidak boleh dibalik** — langkah 1–3 harus selesai sebelum 4.

| # | Siapa | Langkah |
|---|---|---|
| 1 | 👤 owner | **Dynadot** → `layarindo.online` → ganti nameserver ke dua nameserver Cloudflare yang sama dengan `.com` |
| 2 | 👤 owner | **Cloudflare** → Add site `layarindo.online` → tunggu status Active (bisa sampai 24 jam) |
| 3 | 👤 owner | **Railway** → tambahkan `layarindo.online` + `www.layarindo.online` sebagai custom domain, pasang DNS yang diminta |
| 4 | 👤 owner | **Railway → Variables** → ubah `NEXT_PUBLIC_SITE_URL` jadi `https://layarindo.online` |

> 🔎 **Yang akan terlihat di antara langkah 3 dan 4 — jangan dikira gagal.** Begitu Railway
> menerima `layarindo.online` tapi env belum diubah, membuka `layarindo.online` akan
> **mengalihkan 308 ke `layarindo.com`**. Itu BENAR dan disengaja: `.online` belum jadi alamat
> resmi, jadi ia diperlakukan sebagai alamat lain yang harus menunjuk ke yang resmi. Justru
> inilah **bukti langkah 3 berhasil** — sebelum langkah 3, `layarindo.online` membalas `410 Gone`
> dari server parkir, bukan 308. Langkah 4 membalik arah panahnya.
> Diukur dari config sungguhan 2026-11-30, bukan dugaan.
| 5 | 🤖 AI | ubah `DEFAULT_SITE_URL` di `lib/site.ts` jadi `https://layarindo.online` + perbarui `scripts/e2e-tahap7.mjs:38` → commit + rilis |
| 6 | 👤 owner | **Google Search Console** → daftarkan `layarindo.online`, kirim sitemap barunya |
| 7 | 🤖+👤 | verifikasi: `curl -I https://layarindo.com/` harus **308** ke `.online`; `.online` harus **200** |

⚠️ **Jangan jalankan langkah 4 sebelum 3 selesai.** Kalau env diubah sementara Railway belum
melayani `.online`, seluruh canonical/sitemap menunjuk alamat yang belum hidup.

⚠️ **308 disimpan browser.** Sesudah `.com` mengalihkan ke `.online`, pengunjung yang terlanjur
dialihkan akan terus dialihkan sampai cache browsernya habis — walau aturannya dicabut. Jadi
langkah 4 sulit ditarik kembali; pastikan keputusannya final.

## 5b. Setelan DNS yang diminta rekan (2026-11-30)

> Rekan meminta *"setingan dns nya untuk domain layarindo.online biar di aktfkan"*.

✅ **SUDAH TERBIT 2026-11-30.** Owner menambahkan `layarindo.online` + `www.layarindo.online` di
Railway (Settings → Networking, port **8080** — sama dengan ketiga domain yang sudah jalan).
Keduanya berstatus ⚠️ *Waiting for DNS update*, yang memang benar: sisi Railway beres, sisi DNS
belum disentuh.

Railway menerbitkan target CNAME **unik per domain** — di `.com` apex memakai `an90twgu` dan `www`
memakai `u49yddbc`; di `.online` pun **dua nilai berbeda**. Tertukar = 404.

| Type | Name | Value | Proxy |
|---|---|---|---|
| CNAME | `@` | `6krm99bk.up.railway.app` | **ON (Proxied)** |
| CNAME | `www` | `xwxwf6b1.up.railway.app` | **ON (Proxied)** |
| TXT | `_railway-verify` | `railway-verify=a0228376…95aad` (64 hex) | **DNS only** |
| TXT | `_railway-verify.www` | `railway-verify=fd19e338…669b31` (64 hex) | **DNS only** |

> 🔒 Dua nilai TXT sengaja ditulis TERPOTONG di berkas ini — nilainya tidak rahasia (DNS itu
> publik), tapi tidak ada gunanya menyimpannya utuh di repo. Nilai lengkapnya ada di panel
> Railway, tombol **Show DNS records** pada masing-masing domain. Pola yang sama dipakai catatan
> `.com` (HANDOFF.md seksi 2026-11-26).

**Cara nilai di atas diverifikasi (bukan sekadar dibaca dari layar):**

- Kedua TXT: **64 karakter hex murni**, nol spasi/titik sisa, dan awalannya cocok dengan yang
  tampil di panel → utuh, bukan potongan.
- Kedua CNAME: dibuktikan lewat `nslookup` — `6krm99bk.up.railway.app` → `153.52.255.47`,
  `xwxwf6b1.up.railway.app` → `153.52.255.83`. Kalau satu huruf saja salah baca dari screenshot,
  nama itu tidak akan resolve sama sekali. Ini cara murah memeriksa salah-baca `1`/`l`, `0`/`O`.

Apex memakai CNAME (bukan ANAME) karena Cloudflare punya **CNAME flattening** dan Railway
menyatakannya didukung — alasan lengkapnya di HANDOFF.md seksi 2026-11-26.

**Urutan yang benar:**

1. 👤 **owner** — Railway → Settings → Networking → tambahkan `layarindo.online` **dan**
   `www.layarindo.online` → Railway menampilkan 4 nilai → **salin lengkap**, kirim ke rekan.
   (Boleh dikerjakan sekarang; tidak butuh DNS sudah benar lebih dulu.)
2. 👤 **rekan** — pindahkan nameserver `layarindo.online` di Dynadot ke **dua nameserver
   Cloudflare yang sama dengan `.com`** (`jarred.ns.cloudflare.com`, `keira.ns.cloudflare.com`),
   lalu Add site di Cloudflare. **Bisa dikerjakan PARALEL dengan langkah 1** — tidak menunggu
   nilai apa pun.
3. 👤 **rekan** — isi 4 record di Cloudflare sesuai tabel di atas.
4. 🤖 **verifikasi** — perintahnya di bawah.

🪤 **JEBAKAN YANG SUDAH PERNAH MEMAKAN SATU PUTARAN PENUH — jangan diulang.** Saat memasang
`layarindo.com`, daftar record dikirim ke rekan dengan dua nilai TXT yang ujungnya ditandai
`XXXX` (penanda "belum lengkap", karena terpotong di screenshot). Rekan menyalinnya **apa
adanya**, DNS terpasang berisi `…c8e77XXXX`, dan Railway menjawab `404 Application not found`
dengan header `x-railway-fallback: true` — terbaca seperti domain salah arah padahal yang gagal
cuma verifikasi kepemilikan. **Aturannya: jangan kirim record setengah jadi.** Tahan pesannya
sampai keempat nilainya lengkap, atau tulis tempat kosongnya sebagai kalimat Indonesia yang
jelas-jelas bukan nilai (bukan hex, bukan huruf acak).

**Cara memeriksa tanpa akses panel mana pun:**

```bash
nslookup -type=NS layarindo.online 8.8.8.8                       # harus Cloudflare, bukan dyna-ns
nslookup -type=TXT _railway-verify.layarindo.online 8.8.8.8      # harus cocok nilai Railway
curl -s -I https://layarindo.online | grep -i "x-railway\|HTTP/"
```

`x-railway-fallback: true` = Railway belum mengakui domainnya. Tanpa header itu + 200/308 = sudah
diakui. Per 2026-11-30 hasilnya masih `ns1/ns2.dyna-ns.net` + `410 Gone` = belum satu langkah pun
dikerjakan.

## 6. Yang BELUM dibahas dengan owner — perlu diputuskan sebelum langkah 1

1. **Shortlink-nya pakai layanan apa?** Kalau `layarindo.com` diarahkan ke layanan shortlink,
   DNS-nya tidak lagi menunjuk Railway — dan pengalihan 308 dari `.com` ke `.online` **tidak akan
   pernah berjalan**, karena permintaannya tak pernah sampai ke server kita. Nilai SEO `.com`
   hilang begitu saja, bukan berpindah.
   **Saran:** biarkan `.com` tetap menunjuk Railway selama ±1 bulan supaya 308-nya sempat
   dibaca Google, baru dialihkan ke shortlink.
2. **Apakah `www.layarindo.online` ikut dipakai?** Sudah dimasukkan ke `ALAMAT_LAMA` sehingga
   otomatis dialihkan ke versi tanpa `www`.
3. **E-mail di domain `.com`** (kalau ada) akan ikut terpengaruh saat nameserver/DNS diubah —
   belum diperiksa, owner yang tahu.

## 7. Yang TIDAK dikerjakan (sengaja)

- Mengubah `DEFAULT_SITE_URL` sekarang — `.online` masih 410, menunjuk ke sana hari ini membuat
  cadangannya mengarah ke ketiadaan.
- Menyentuh DNS/nameserver — AI tidak punya akses Dynadot, Cloudflare, maupun Railway.
- Memasang shortlink — di luar permintaan, dan belum diputuskan layanannya.
