# HANDOFF — lanjut di sini

> **Cara pakai:** buka tab chat baru, ketik **`lanjut dari handoff`**.
> AI wajib baca berkas ini **pertama**, lalu `antrean-deploy.md`.
>
> **AI:** tiap kali ada perbaikan / deploy / keputusan — **perbarui berkas ini di langkah terakhir**, sebelum bilang selesai. Jangan tumpuk sejarah panjang di sini; pindahkan yang lama ke `NEXT-SESSION.md`.
>
> **⚠️ Cara menyisipkan catatan baru (dibetulkan 2026-09-21).** Sisipkan **satu** judul `## ` saja, lalu isinya, lalu `---`. JANGAN menulis ulang judul seksi lama sebagai penanda posisi — itu menghasilkan **judul kembar/yatim**, dan sesi 2026-09-21 meninggalkan **4 judul yatim + 2 judul kembar** sebelum ketahuan. Kalau satu topik perlu dua blok (status rilis + rincian), beri judul kedua akhiran **` — rincian`**.
>
> **📦 UKURAN — sudah dirapikan 2026-11-05.** Berkas ini pernah membengkak jadi **10.509 baris (807 KB)**, dan ia dibaca PALING AWAL tiap sesi — jadi ukurannya memakan jatah konteks AI sebelum sempat menyentuh kode. Atas keputusan owner, catatan **sebelum 2026-10-15** dipindah ke `NEXT-SESSION.md` (nol baris dibuang, cuma pindah) sehingga berkas ini turun ke **~4.683 baris — hemat 56%**. ⚠️ **Kalau nanti membengkak lagi, JANGAN dipotong buta**: *"Utang teknis yang DISENGAJA"*, *"Jangan dilakukan"*, *"Performance /beranda: SUDAH SEHAT — jangan diulang"*, dan *"Berkas terkait"* adalah **aturan permanen**, bukan sejarah — keempatnya ada di DASAR berkas ini dan sengaja ditahan. Begitu pula pengingat aktif **MATIKAN dramaapp.vercel.app** yang syaratnya belum terpenuhi. Cara merapikannya: potong di batas seksi tanggal, tahan kepala + blok aturan di ekor, lalu VERIFIKASI jumlah baris lama = baru + yang dipindah.

> ✅ **KONDISI PRODUKSI 2026-11-09 — SUPABASE & PLAYLY SUDAH PULIH. Dua blok peringatan merah
> 2026-11-07 (Supabase 402 + Playly 500) DIHAPUS dari sini** karena syarat penghapusannya
> ("200 = sudah pulih") sudah terpenuhi. Isi aslinya diturunkan ke seksi `## 2026-11-09` di bawah
> sebagai riwayat — nol baris dibuang, cuma pindah.
>
> **Yang diukur sendiri 2026-11-09, bukan ditebak:**
> - Supabase REST `dramas?select=id&limit=1` + header `Accept-Profile: dramaapp` → **200**
>   (2026-11-07 masih **402**). Pembatasan kuota egress **sudah lepas**.
> - `/api/dramas` di produksi → **200**, **41 judul** terbaca (2026-11-07 masih **500**).
> - `/film` → **200** dengan **369 judul** + poster dari Playly (2026-11-07: 200 tapi **nol film**).
> - Halaman nonton `/drama/<id>` & `/feed/<id>` → **200** (2026-11-07 masih **500**); di HTML-nya
>   ada 2 tag `<video>` + tombol **Jeda · Pengaturan · Posisi video**.
> - Server Playly `/api/public-video`: videoId `1788929757376` → **200 `ok:true`**
>   (2026-11-07 **500 `galat_database`**). ⚠️ videoId `1788933611579` → **404 `not_found`** — itu
>   video yang memang sudah tidak ada di sisi mitra, **bukan** gejala server mati. Jangan dipakai
>   lagi sebagai sampel uji.
> - Delapan alamat: `/` `/beranda` `/film` `/discover` `/katalog` `/api/dramas` `/my-list`
>   `/profile` → semua **200**.
>
> 🔓 **Akibatnya dua rilis yang dulu tercatat "BELUM bisa dilihat siapa pun" kini BISA diuji
> owner:** `6b65e0a` (tombol Putar/Jeda di TENGAH video + klik 2x sisi kanan/kiri = maju/mundur
> 10 detik, di `/feed/<id>`) dan `eeb339e` (baris **Volume Stabil** keluar dari menu titik tiga
> pemutar Playly, di `/film`). ⚠️ Keduanya butuh **mata manusia** — menu titik tiga dan posisi
> tombol baru tergambar SESUDAH diklik di browser, jadi HTML dari server tidak bisa
> membuktikannya. Jangan klaim terbukti tanpa itu.
>
> 🪤 **PELAJARAN — jangan ulangi arah kesimpulan ini.** Catatan 2026-11-07 menyimpulkan
> *"memulihkan Supabase saja TIDAK akan memunculkan kembali film"* karena Playly ikut mati, lalu
> mendaftar "empat lapis daftar film mati SEMUA". Ternyata **dua-duanya pulih sendiri** tanpa satu
> baris kode diubah. Gangguan di sisi penyedia (kuota, database mitra) itu **berbatas waktu** —
> **ukur ulang dulu** sebelum membangun jalan pintas untuk mengatasinya; kalau tidak, kita
> menambah kode permanen untuk masalah sementara.

> ✅ **DITUTUP — `dramaku.com` BUKAN MASALAH PRODUKSI. Domain itu TIDAK PERNAH MILIK KITA.**
> ❌ **RALAT atas catatan 2026-11-07 DAN atas kesimpulan awal saya sendiri 2026-11-09.**
>
> Sejak 2026-11-07 catatan membawa baris *"`dramaku.com` TIDAK MENJAWAB"* seolah-olah itu gangguan
> situs. **Itu alarm palsu.** Owner menanyakannya 2026-11-09 (*"seingat saya belum minta ada yang
> diganti"*) — pertanyaan itu benar, dan penelusurannya membuktikan: tidak ada yang pernah diganti,
> karena **tidak pernah ada yang dipasang**.
>
> **Bukti (lima, saling menguatkan):**
> 1. `docs/pengajuan-domain-sendiri.md` (dibuat 2026-10-15) adalah **proposal MEMBELI domain**, dan
>    `dramaku.com` disebut di sana hanya sebagai **contoh nama**: *"Satu nama domain, misalnya
>    `dramaku.com` atau `dramaku.id`"*. Langkah pertama kalau disetujui: *"Owner **membeli** domain
>    di registrar pilihan (Rumahweb / Niagahoster / Domainesia)."*
> 2. `docs/migrasi-railway-tahap6-pindah-domain.md:7` — *"Tahap ini **BELUM dimulai** dan sengaja
>    ditahan."*
> 3. `NEXT_PUBLIC_SITE_URL` **tidak diisi** di `.env.local`, jadi situs memakai alamat cadangan
>    Railway. Produksi membuktikannya: `canonical`, `og:url`, dan `sitemap.xml` semuanya
>    `https://dramaapp-production-9e88.up.railway.app`, **nol** rujukan ke `dramaku.com`.
> 4. Di seluruh kode, `dramaku.com` muncul **satu kali saja** — sebagai contoh di pesan error
>    `lib/site.ts:61`. Bukan alamat yang dipakai.
> 5. RDAP Verisign: `dramaku.com` terdaftar **2024-11-03** di registrar **Dynadot** — hampir **dua
>    tahun SEBELUM** proposal beli domain ditulis. Nameserver-nya `ns3/ns4.afternic.com` (Afternic =
>    pasar jual-beli domain milik GoDaddy), A record ke parkir `awsglobalaccelerator.com` yang tidak
>    menjawab di port 80 maupun 443.
>
> **Artinya:** `dramaku.com` milik **orang lain**, terdaftar 2024, dan diparkir di marketplace.
> Wajar ia tidak menjawab — ia memang bukan situs kita dan tidak pernah menunjuk ke aplikasi kita.
> Tiga domain serumpun juga sudah dimiliki orang lain (`dramaku.id` & `dramaku.net` → nameserver
> Cloudflare, `dramaku.org` → siteprotect).
>
> ❌ **JANGAN ikuti saran yang sempat saya tulis 2026-11-09 pagi** ("masuk panel registrar Dynadot,
> ganti nameserver `afternic`"). **Itu keliru** — owner tidak punya dan tidak bisa punya akses ke
> panel domain milik orang lain. Saran itu lahir dari asumsi tak teruji bahwa domainnya milik kita.
>
> 🪤 **PELAJARAN (ini yang berharga, bukan domainnya):** sebuah nama yang cuma **contoh** di
> dokumen proposal ikut terbawa ke blok peringatan produksi, lalu diukur dengan `curl`, lalu
> `http=000`-nya dicatat sebagai gangguan — dan bertahan **dua hari di tiga berkas catatan**
> sebelum owner menangkapnya dengan satu kalimat ingatan. **Sebelum menaruh alamat apa pun di blok
> peringatan, buktikan dulu alamat itu memang MILIK project ini** (ada di `NEXT_PUBLIC_SITE_URL`,
> atau di panel hosting), bukan sekadar muncul di dokumen.
>
> ⏳ **Status sebenarnya: tidak ada yang rusak, tidak ada yang perlu dikerjakan.** Yang menggantung
> cuma keputusan bisnis lama yang memang sengaja ditahan: **beli domain sendiri atau tidak**
> (±Rp200.000/tahun, bukan hal mendesak, situs jalan normal tanpanya — `docs/pengajuan-domain-sendiri.md`).
> ⚠️ Kalau nanti owner memang menginginkan nama `dramaku.com` secara spesifik, itu **pembelian
> aftermarket** dari pemilik sekarang, harganya **jauh di atas** Rp200.000 dan belum pernah dicek.
> Nama lain yang masih bebas jauh lebih murah.

**Terakhir diisi:** 2026-12-02 — ✅ **RILIS `f0b57da` TAYANG, antrean KOSONG** (`main` = `origin` = `dramaku` = `f0b57da`). Owner: *"tarik brand yang yusup kerjakan"* — "brand" = cara owner menyebut **branch** (pola sama di baris 109 & 1183 berkas ini). Branch rekan **`fix/cek-berkas-gerbang-usia`** ditarik fast-forward, **1 baris kode + 3 tes**: `punyaFileVideo` kini mengenal tanda `perluUsia`, jadi panel admin berhenti mencap 63 film 18+ sebagai "upload putus". ❌ **KOREKSI — catatan rekan DAN komentar kode yang baru tayang salah menyebut film itu "disembunyikan dari penonton".** Rantainya berhenti di admin: `idVideoBelumSiap` cuma dipakai `POST /api/admin/playly/belum-siap` + penghitung di `PlaylyVisibilityManager.tsx:852`; grid `/film` & `/discover` menyaring **hanya** dari daftar sembunyi admin (`lib/playly-publik.ts:207`). 🎯 Dibuktikan dengan pengukuran, bukan pembacaan: HTML `/film` diambil **SEBELUM** deploy ternyata **sudah** memuat *Mission Impossible - The Reckoning (2025)* + id `1794971306244`. Perbaikannya tetap sah — cuma kalimat dampaknya yang dibesarkan. Gerbang **LOLOS 5/5** (219 berkas / **3091** tes — rekan menulis 3092, keliru 1), **uji-balik dikerjakan sendiri** → 1 tes merah saat baris perbaikannya dicabut. Tayang terbukti: `/api/health` `mulai` **07:03:36Z → 11:22:03Z**, 7 alamat penonton **200**, gerbang usia utuh (403 `perluUsia:18` / `usia=18` → 200 + alamat R2), admin **401**. **Nol SQL, nol env.** 🔴 Sisa owner: buka `/admin/videos/playly` → **Perlu dicek**, angkanya harus turun jauh. ⏸️ Owner memutuskan label "dibatasi pemilik" untuk film `pemutarWajib` **tidak** dikerjakan dulu. ✅ **PUTARAN 2 (owner: *"rilis"*) — ralat 4 berkas DIRILIS `2bf0a19` dan TAYANG** (`/api/health` `mulai` → **11:44:19Z**): kalimat keliru *"disembunyikan dari penonton"* dibetulkan di komentar kode + docblock + 2 dokumen, **nol kode berjalan berubah** (dibuktikan mesin: nol baris non-komentar di seluruh diff `.ts`), tes tetap **3091**. ⭐ Akarnya ketemu: komentarnya **BASI, bukan ngawur** — penyaring penonton itu dicabut `676ad0d` (2026-10-06) **atas pilihan owner** demi menghentikan 172 panggilan serentak yang mengosongkan poster. ❓ Sisa: mengganti nama `bolehTampilKePenonton` (perubahan kode, ditahan). ⬇️ Rincian di seksi `## 2026-12-02`.

**Sebelumnya:** 2026-12-01 — 🛑 **KERJA CLOUDFLARE R2 DIBATALKAN OWNER; pohon kerja bersih lagi.** Owner: *"kerja R2 itu tidak perlu karena kedepannya semua penyimpanan video akan di upload dari mitra playly."* ⭐ **Yang dibatalkan CARA KERJANYA, bukan masalahnya** — masalah aslinya nyata dan tetap berlaku (video drama mati begitu PC owner mati, permintaan owner 2026-11-30 *"biar tetap online walaupun PC saya mati"*); yang berubah: jalan keluarnya bukan lagi R2 melainkan **seluruh video di-upload lewat mitra Playly**, jadi penyimpanan pindah ke sisi mitra. 📦 **KODENYA TIDAK DIHAPUS — diarsipkan di branch `arsip/r2-dibatalkan-2026-12-01` (`7ec8352`)**: 10 berkas / 1.234 baris (`lib/r2.ts`, `lib/video-sumber.ts`, `pc-backup-agent/unggah-ke-r2.ps1`, `tests/video-sumber.test.ts`, sambungan ke 3 route API + `lib/video.ts`, dan `@aws-sdk/client-s3` + `s3-request-presigner` di `package.json`). Branch itu **tidak digabung ke main** dan hanya dipanggil kembali atas keputusan baru owner. 🚩 **Dua dokumen R2 yang SUDAH ter-commit (`c152534`) diberi penanda DIBATALKAN di kepalanya** — `docs/lintasai/rencana/2026-11-30-video-drama-ke-cloudflare-r2.md` & `docs/panduan-r2-owner.md`. Penting karena panduan itu menyuruh owner **membuat akun Cloudflare + bucket + kunci API**: mengikutinya berarti membuat kredensial untuk layanan yang tidak jadi dipakai, dan kredensial menganggur itu risiko keamanan tanpa manfaat. Isi lamanya **tidak dihapus** (+22/−0 dan +18/−0) — pengukurannya masih berharga kalau topik "video mati saat PC mati" muncul lagi. ⚠️ **HAMPIR SALAH BUANG, dan ini pelajarannya:** perubahan `HANDOFF.md` di pohon kerja ternyata **BUKAN soal R2** — isinya catatan **video dokumentasi Layarindo yang sudah JADI** (12:48, milik sesi lain, nol berkas repo disentuh). Kalau saya menyapu pohon kerja dengan satu perintah, rekaman kerja selesai itu ikut hilang. ⭐ **ATURAN: sebelum membuang perubahan yang belum di-commit, PERIKSA ISI tiap berkas satu per satu — di repo yang dipakai beberapa sesi, berkas yang "kelihatan menggantung bersama" sering milik pekerjaan yang BERBEDA.** Catatan video itu ikut di-commit di sini supaya tidak hilang. ✅ Diperiksa sesudah dibersihkan: nol berkas R2 di disk, nol rujukan `aws-sdk`/`videoSumber` di kode ter-commit, pohon kerja `main` bersih.

**Sebelumnya:** 2026-11-29 (malam, ke-2) — 🔗 **BRANCH REKAN `fix/tombol-unduh-tab-diblokir` (`05e14ec`) SUDAH DITARIK & DIPERIKSA, tergabung dan ✅ SUDAH TAYANG (rilis `e32004c`, 2026-11-29 malam).** Isinya: tombol provider unduhan (Google Share · Telegram · Mega · Playly) tetap jalan saat browser **memblokir tab baru**. Penonton melapor tak satu pun tombol terbuka di Chrome/Edge, hanya muncul notifikasi *"Pop-up diblokir"* — kodenya **tidak rusak**, browser penonton itu menolak SEMUA tab baru dari layarindo.com. Perbaikannya `lib/buka-tautan-luar.ts` (baru): coba tab baru, kalau ditolak buka **di tab yang sama** (navigasi di tab sendiri tak pernah diblokir pemblokir pop-up). ✅ **GERBANG MANUAL SAYA KERJAKAN SENDIRI** — robot `ai-review.yml` memang **tidak jalan** untuk kerja rekan: (a) branch berbasis `e6a3578` (rilis hari ini) jadi **tidak tertinggal jauh**, nol bentrok saat merge; (b) ada `docs/serah-terima/2026-11-29-tombol-unduh-tab-diblokir.md` sesuai AGENTS.local.md #1; (c) **keamanan diperiksa, bukan diterima begitu saja**: jalan cadangan memakai `location.assign`, dan alamat provider sudah WAJIB `https://` + menolak `javascript:`/`data:` di `lib/playly-unduhan.ts:145`, jadi **nol lubang baru**; (d) `opener` diputus manual sesudah tab dibuka → tabnabbing tetap tertutup; (e) hanya klik kiri tanpa modifier yang diambil alih — Ctrl+klik, klik tengah, klik kanan "buka di tab baru" tetap perilaku bawaan, dan `href`/`target`/`rel` tetap dipasang sehingga tanpa JavaScript pun tombolnya berfungsi. ✅ **Gerbang LOLOS 5/5** di komputer owner (build · `tsc` 0 error · **3026 tes / 214 berkas** · nol berkas rahasia). **Hitungan tes klop: 3021 (main kita) + 5 tes baru rekan = 3026** — nol tes hilang. ⚠️ Rekan melaporkan **3029** di komputernya; selisih 3 itu dari folder `app/coba-pemutar/` yang belum di-commit di sana dan memang tidak ikut branch ini — bukan tes yang hilang. ✅ **Uji-balik 2 titik**: pemutus `opener` dimatikan → **2 tes merah**; `window.open` dipaksa gagal → **2 tes merah**; berkas dipulihkan & dibandingkan **identik**. 🔴 **TEMUAN REKAN YANG BELUM SAYA VERIFIKASI SENDIRI — jangan diteruskan sebagai fakta:** ia melaporkan **323 dari 324 link Google Drive di katalog TERKUNCI** (penonton dibawa ke halaman login Google). Saya coba membuktikannya lewat jalur publik dan **gagal**: `/api/playly/unduh` cuma memulangkan link Playly sendiri (bukan link provider), dan halaman `/tonton` yang saya ambil nol link Drive. Membuktikannya butuh menelusuri simpanan `playly:link-unduhan` dari sisi admin. **Status: BELUM TERVERIFIKASI**, bukan salah dan bukan benar. ❓ Rekan juga minta owner cek **Google Search Console → Abusive Experience Report** untuk layarindo.com: dugaannya Chrome menandai situs ini karena iklan pop-up (`NEXT_PUBLIC_AD_BANNER_HTML` pernah disiapkan untuk Adsterra/Monetag). Kalau benar ditandai, perbaikan ini **menambal gejalanya**, tapi penandaannya sendiri hanya hilang lewat peninjauan ulang di sana — ini pekerjaan owner, bukan kode. ⚠️ **TIDAK disentuh: `DownloadModal` (popup unduhan DRAMA).** Polanya sama (`target="_blank"`), jadi kemungkinan besar kena masalah yang sama — rekan sengaja menahannya menunggu keputusan owner. 🪤 Identitas git branch ini **masih ber-author `masradenbagus89-ui`**, bukan rekan — masalah yang sudah tercatat di AGENTS.local.md #7, jadi riwayat git tetap tak bisa menjawab "siapa mengerjakan ini". ✅ **DIVERIFIKASI TAYANG 2026-11-30 dini hari** — bukan sekadar "deploy sukses": berkas statis produksi berubah (tanda build baru), delapan alamat **200** (`/` `/beranda` `/film` `/discover` `/katalog` `/api/dramas` `/tonton/…`), dan **jalan cadangannya dibaca langsung di bundel yang dikirim ke penonton** — `/_next/static/chunks/0bg4ecttdzeef.js` memuat `0!==e.button||e.ctrlKey||…||(e.preventDefault(),(e,t)=>{let a=t.open(e,"_blank");if(a){try{a.opener=null}catch{}return}t.location.assign(e)})`. Ketiga bagiannya terbukti ada: penjaga tombol modifier · pemutus `opener` · cadangan `location.assign`. 🪤 Nama fungsinya HILANG saat dipadatkan, jadi memverifikasi lewat nama (`bukaTautanLuar`) akan **selalu gagal dan terbaca seperti fitur tak tayang** — cari BENTUK kodenya, bukan namanya.

**Sebelumnya:** 2026-11-29 (malam) — ✅ **RILIS `6aacfe9` TERKIRIM, antrean KOSONG** (`main` = `origin` = `dramaku` = `e6a3578` (commit catatan menyusul di atas rilisnya)). Owner memberi izin: *"sekarang kamu push bro"*. Urutan ditaati: gerbang → `dramaku` (cermin) → `origin` (tombol rilis). **10 commit · 15 berkas.** 🎬 **Isinya: baris pintasan beranda jadi 5 chip yang semuanya FILM SAJA, plus seksi Terpopuler diisi film.** Rinciannya di lima seksi `## 2026-11-29` di bawah. Ringkasnya: `Kualitas Terbaik` → `?sort=rating&rating=7&year=2025-2026&kind=movie` · `Update Terbaru` → `?sort=terbaru&kind=movie` · `Terpopuler` → `?sort=populer&kind=movie` · `Rekomendasi` → `?sort=rating&kind=movie` · `2026` → `?year=2026&kind=movie`; nol tombol tab tersisa di beranda. Seksi badan halaman: Film Terbaru (film) · Drama Asia (**drama**, satu-satunya tempat dracin) · Terpopuler (film) · Rekomendasi (film), nol judul kembar. 🔴 **TEMUAN BARU SAAT PUSH — TIGA TES FLAKY, DAN GERBANG SEMPAT MERAH KARENANYA.** Gerbang pertama berhenti di langkah 4 dengan **3 gagal / 3018 lolos**: `tests/admin-bootstrap-default.test.ts` · `tests/jeda-akun-penonton.test.ts` · `tests/jeda-koin-iklan.test.ts`. Ketiganya **TIDAK disentuh** commit mana pun hari ini. Diperiksa: `git status` **bersih**, HEAD sama persis. Ketiganya **LOLOS** saat dijalankan sendiri (41 tes), dan seluruh suite **LOLOS** saat diulang (3021/3021) tanpa satu baris pun diubah. Jadi penyebabnya **saling-ganggu antar berkas tes saat jalan paralel** (ketiganya membaca env/saklar fitur), bukan kode rusak. ⚠️ **AKIBATNYA BERBAHAYA DAN PERLU DIBERESKAN: gerbang bisa MERAH PALSU, dan sesi berikutnya bisa membuang waktu memburu "kerusakan" yang tidak ada — atau lebih buruk, mulai terbiasa mengabaikan gerbang merah.** Yang BENAR dilakukan saat gerbang merah: jangan push, jalankan ulang berkas yang merah sendirian + seluruh suite, dan bandingkan. Kalau hijau semua dengan kode yang sama → flaky, catat; kalau tetap merah → kode rusak. **Belum diperbaiki** — perlu keputusan owner (menyetel isolasi env antar berkas tes di `vitest.config.ts`). ✅ Gerbang terakhir sebelum push **LOLOS 5/5** (build · `tsc` 0 error · **3021 tes / 213 berkas** · nol berkas rahasia), dan push-nya *fast-forward* (nol commit remote yang belum ada di lokal — tak ada pekerjaan siapa pun tertimpa). ❓ **Dua hal yang masih menunggu keputusan owner:** (1) "Terpopuler" tidak punya dasar peringkat untuk film — **tidak ada data penonton untuk film sama sekali** (diperiksa di tiga tempat); (2) film belum ikut **DIURUTKAN** di `/discover` — `saringFilm` cuma menyaring, dan mengubahnya mengenai semua pemakai. 🧹 **Catatan hari ini ikut DISAPU dari klaim basi (2026-11-29 malam):** tujuh baris yang masih berbunyi *"SIAP RILIS, belum di-push"* / *"MENUNGGU IZIN OWNER: N commit belum di-push"* diralat jadi **SUDAH TAYANG**. Riwayatnya TIDAK dihapus — cuma statusnya dibetulkan, dan jumlah baris berkas diperiksa SAMA sebelum/sesudah (12.176) supaya nol isi hilang. Kenapa repot: pelajaran 2026-11-23 mencatat catatan yang berbohong dipercaya **tiga sesi berturut-turut**. ⭐ **Aturan: sesudah rilis, sapu dulu kata "belum di-push" di HANDOFF & antrean sebelum menutup sesi.**

**Sebelumnya:** 2026-11-29 (sore, putaran 5) — 📅 **Chip tahun "2026" kembali di baris pintasan, kini ANDAL (`02e9436`). Owner bilang susunan beranda "sudah oke". ✅ SUDAH TAYANG (rilis `6aacfe9` → `e6a3578`, 2026-11-29 malam).** Owner menandai kotak KOSONG tepat di sebelah chip "Rekomendasi" dan meminta chip itu ada di sana. 🔴 **BUG YANG KETEMU SAAT MENGERJAKANNYA — chip itu DULU ADA tapi HILANG-MUNCUL SENDIRI.** Ia lahir sebagai tombol TAB dari `daftarTab`, yang menambahkan tab tahun **hanya** kalau `tahunTerbaru(dramas)` menemukan tahun 4-angka di katalog DRAMA. Saat halaman dibangun, katalog dibaca dari cadangan `data/dramas.json` — dan di sana **NOL dari 34** judul punya tahun. Jadi HTML hasil build nol chip tahun, lalu chipnya **muncul sendiri 60 detik kemudian** saat halaman disegarkan dari database (`revalidate = 60`). Nol error, cuma tombol yang kadang ada kadang tidak. 🔧 Perbaikannya: tahun dihitung dari sumber yang **SAMA** dengan chip lain — **film + drama** (`BadanKatalog`) — dan film tahunnya lengkap, jadi chipnya stabil di kedua keadaan. Tombol tab tahun dilepas lewat `TAB_TANPA_TOMBOL`; tanpa itu, sesudah penyegaran akan ada **DUA** tombol bertulisan "2026" bersebelahan. Tab "tahun" sendiri tetap hidup, `/katalog?tab=tahun` tetap mendarat benar. 📋 **Baris pintasan beranda sekarang = 5 chip, semuanya film saja:** `Kualitas Terbaik` → `?sort=rating&rating=7&year=2025-2026&kind=movie` · `Update Terbaru` → `?sort=terbaru&kind=movie` · `Terpopuler` → `?sort=populer&kind=movie` · `Rekomendasi` → `?sort=rating&kind=movie` · `2026` → `?year=2026&kind=movie`. **Nol tombol tab tersisa** di beranda — semuanya digantikan chip. ⚠️ **Dua penjaga lama ikut disesuaikan di `tests/baris-tab-sejajar.test.ts`:** (1) "tombolnya tidak tergambar" kini memeriksa **TAUTANNYA** (`?tab=…`), bukan teks label — sejak tab tahun ikut disembunyikan, pola `>2026<` mencocoki hal lain sama sekali: **angka tahun di kartu poster**, jadi tesnya merah di atas kode yang benar (alat ukur lagi, bukan halamannya); (2) "tab yang TIDAK disembunyikan tetap tergambar" **DIBALIK** jadi "baris tab beranda kini NOL tombol" — premisnya gugur atas keputusan owner. Arah sebaliknya tetap dijaga tes `/katalog` (tanpa daftar sembunyi, SELURUH tombol wajib kembali). ✅ Gerbang **LOLOS 5/5** (build · `tsc` 0 error · **3021 tes / 213 berkas** · nol berkas rahasia); diperiksa di halaman yang benar-benar tergambar: 5 chip berurutan, nol tombol tab sisa, keempat seksi tetap (Film Terbaru · Drama Asia · Terpopuler · Rekomendasi) dengan **nol judul kembar**. ✅ **SUDAH TAYANG** dalam rilis `6aacfe9` → `e6a3578` (2026-11-29 malam).

**Sebelumnya:** 2026-11-29 (sore, putaran 4) — 🎬 **SEKSI "TERPOPULER" di beranda kini berisi FILM, bukan dracin (`8cdb180`). ✅ SUDAH TAYANG (rilis `6aacfe9` → `e6a3578`, 2026-11-29 malam).** Owner menandai **judul seksinya** di tangkapan layar (bukan chip-nya): *"yang terpopuler yang saya kasih tanda merah di bawah kamu kasih film2 saja jangan dracin"*. 🔧 `"terpopuler"` ditambahkan ke `SEKSI_BERISI_FILM`, jadi isinya diambil dari kolam film lewat **`filmSeksiTopBulanIni`** (jendela KEDUA kolam) — fungsi yang memang sudah ada dan **sengaja dipertahankan** sejak seksinya dicabut 2026-11-28, persis untuk keperluan begini. Jendela kedua dipilih, bukan urut rating, karena dua seksi film lain sudah memakai jendela pertama (Film Terbaru) dan urutan rating (Rekomendasi) → **terbukti nol judul kembar** antar keempat seksi. 📋 **Susunan beranda sekarang:** Film Terbaru (film) · Drama Asia (drama) · Terpopuler (**film**) · Rekomendasi (film) — jadi dracin kini hanya ada di "Drama Asia". 🔴 **BATAS JUJUR YANG WAJIB DIBACA SEBELUM "MEMPERBAIKI" URUTAN SEKSI INI: kita TIDAK punya data popularitas untuk film sama sekali.** Diperiksa 2026-11-29 di **tiga** tempat — `PlaylyVideo` (lib/playly.ts) tidak punya field penonton & Playly memang tidak mengirimnya · `/api/likes` menyimpan like per `dramaId` saja dan **menolak** id yang bukan drama · tidak ada penghitung tontonan video di mana pun. Jadi sejak drama keluar dari seksi ini, urutannya **tidak bisa lagi berarti "paling banyak ditonton"**. Owner memilih tetap begini sesudah diberi tahu. Kalau kelak diminta benar-benar peringkat, yang harus ditambah lebih dulu adalah **SUMBER DATANYA**, bukan urutannya — alasan ini sudah ditulis di `SEKSI_BERISI_FILM` supaya tak hilang. ✅ Gerbang **LOLOS 5/5** (build · `tsc` 0 error · **3016 tes / 213 berkas** · nol berkas rahasia); diperiksa juga di halaman yang benar-benar tergambar lewat `next start`. ✅ **SUDAH TAYANG** dalam rilis `6aacfe9` → `e6a3578` (2026-11-29 malam) (`1055718` · `b7ea506` · `b60ffea` · `7fceb85` · `70e8be5` · `08132e1` · `8cdb180`).

**Sebelumnya:** 2026-11-29 (sore, putaran 3) — 🎬 **KEEMPAT CHIP BERANDA KINI FILM SAJA, dracin tidak ikut (`70e8be5`). ✅ SUDAH TAYANG (rilis `6aacfe9` → `e6a3578`, 2026-11-29 malam).** Owner mengirim tangkapan layar dengan tiga chip dikotaki merah: *"ketika saya klik update terbaru dracin nya ga usah kamu masukan, terpopuler, rekomendasi sama dracin nya ga usah kamu masukan juga cukup film2 saja"*. 🔧 Dipakai penyaring `kind` yang **SUDAH ADA**, bukan bangun baru: `cocokKind` meloloskan drama hanya bila `kind === "movie"`, dan terukur **NOL dari 40** drama produksi punya penanda itu → hasilnya persis "film saja". 📊 **Terukur, berapa dracin yang ikut sebelum → sesudah:** Kualitas Terbaik **4 → 0** · Update Terbaru **40 → 0** · Terpopuler **40 → 0** · Rekomendasi **40 → 0** (kolam 634 film + 40 drama). 🔀 **"Rekomendasi" PINDAH dari tombol tab jadi chip.** Sebagai tab ia menunjuk `/?tab=rekomendasi` — tidak pindah halaman, cuma menaikkan seksi Rekomendasi ke atas sementara seksi "Drama Asia" di bawahnya **tetap** memperlihatkan dracin; dari layar owner itu terbaca *"sudah diklik, dracin-nya masih ada"*. Tombol tabnya dilepas lewat `TAB_TANPA_TOMBOL` supaya tak ada DUA tombol bertulisan sama bersebelahan; tabnya sendiri tetap hidup & `/katalog?tab=rekomendasi` tetap mendarat benar. ⚠️ **"Kualitas Terbaik" ikut diberi `kind=movie` walau owner TIDAK mengotakinya** — bukan perluasan diam-diam: pesan owner yang pertama menulis *"KUALITAS TERBAIK Tampilkan isi **film** nya"*, jadi 4 drama yang masih nyangkut di sana bertentangan dengan kalimatnya sendiri. Sudah disampaikan terbuka; membatalkannya cukup satu kata. 🔴 **AKIBAT YANG TIDAK DITUTUPI — "Terpopuler" kehilangan dasar peringkatnya.** Jumlah penonton **HANYA** ada pada katalog drama; video penyedia luar tidak mengirimnya sama sekali. Jadi sesudah drama dibuang, chip itu memulangkan 634 film dalam **urutan bawaan**, bukan benar-benar "terbanyak ditonton". Tiga pilihan sudah disodorkan ke owner (biarkan · kembalikan drama khusus chip itu · cari sumber data penonton film) — **belum dijawab**. ✅ Gerbang **LOLOS 5/5** (build · `tsc` 0 error · **3012 tes / 213 berkas** · nol berkas rahasia); alamat keempat chip diperiksa dari halaman yang benar-benar tergambar, dan seksi beranda dipastikan **TETAP seperti semula** (Film Terbaru · Drama Asia · Terpopuler · Rekomendasi). 🪤 **Jebakan yang terulang & wajib diingat:** `npm run gerbang` MENGHAPUS `.next` yang sedang dipakai pratinjau — sesudah gerbang, server lama menyajikan sisa build yang sudah tidak ada. Hari ini itu sempat membuat alamat chip terbaca LAMA tiga kali berturut-turut padahal hasil build di disk sudah BENAR. **Matikan pratinjau lewat PID sebelum gerbang, lalu nyalakan di port yang BELUM pernah dipakai** — pemeriksaan "port kosong" saja pernah lolos lalu direbut proses lain. ✅ **SUDAH TAYANG** dalam rilis `6aacfe9` → `e6a3578` (2026-11-29 malam) (`1055718` · `b7ea506` · `b60ffea` · `7fceb85` · `70e8be5`). Rencana + ketiga putarannya: `docs/lintasai/rencana/2026-11-29-empat-kategori-beranda.md`.

**Sebelumnya:** 2026-11-29 (sore) — ❌ **RALAT atas catatan 2026-11-29 pagi di bawah: SEKSI BERANDA TIDAK JADI DIUBAH, sudah DIKEMBALIKAN.** Owner melihat pratinjau lokal lalu mengirim tangkapan layar beranotasi: kotak merah di **baris chip paling atas** (*"bagian ini yang dirubah"*) dan di **seksi-seksi di bawahnya** (*"ini jangan dirubah kembalikan ke semula"*). Jadi catatan pagi ini yang menyebut beranda jadi "Kualitas Terbaik · Update Terbaru · Terpopuler · Rekomendasi" **sudah tidak berlaku** — beranda kembali: **Film Terbaru · Drama Asia · Terpopuler · Rekomendasi**. Kedelapan berkas commit `1055718` di-`checkout` ulang dari `225a3ea` dan **diperiksa identik**; `JUDUL_BARIS_VIDEO` kembali "Film Terbaru", `SEKSI_KUALITAS` & `filmSeksiKualitasTerbaik` dibuang, `KUNCI_SEKSI_DRAMA` hidup lagi. ⭐ **PELAJARAN PALING MAHAL HARI INI: empat kategori yang owner sebut TERNYATA SUDAH ADA namanya persis** sebagai chip di baris atas (`LayarindoMenawarkan`) — yang kurang bukan namanya, melainkan **penyaringnya**. Aturannya: **sebelum membangun sesuatu yang "belum ada", cari dulu apakah NAMANYA sudah dipakai di layar; nama yang sudah ada di UI hampir selalu berarti owner menunjuk yang itu.** 🔧 **Yang DIKERJAKAN sebagai gantinya (`b60ffea`): isi hasil klik tiap chip.** Dua cacat SENYAP ketemu — (a) **penyaring rating TIDAK berlaku untuk film**: `saringFilm` sengaja melewati `minRating` dengan alasan tertulis *"datanya memang tidak ada"*, padahal terukur **552 dari 634 film PUNYA rating** → bar filter "IMDb ≥ 7.0" selama ini membohongi penonton (34 drama tersaring, 554 film lewat); (b) **penyaring tahun cocok-persis**, jadi "2026 sampai 2025" mustahil ditulis di alamat DAN sembilan film bertahun rentang ("2025–", "2024–2027") tak pernah lolos penyaring tahun apa pun. Perbaikannya: `cocokTahun` menerima angka MAUPUN rentang · `rentangTahunTerbaru` menghitung dua tahun terbaru dari katalog (bukan diketik tetap, supaya tak jadi bohong di 2027) · `minRating` diterapkan ke film · alamat chip dirakit lewat `URLSearchParams`. 🎯 **Terukur atas data produksi (634 film + 40 drama), klik "Kualitas Terbaik": SEBELUM = 634 film lewat tanpa tersaring, 5 teratas memuat tahun 1991 & 2014–2026; SESUDAH = 33 judul (29 film + 4 drama), semua rating ≥ 7 DAN tahun 2025/2026.** Ambang 7 diukur: ≥7 → 29 film, ≥8 → tinggal 3 (chip yang memulangkan 3 judul terbaca rusak). ✅ Gerbang **LOLOS 5/5** (build · `tsc` 0 error · **3007 tes** · nol berkas rahasia). ❓ **Batas jujur yang TIDAK ditutupi:** "Terpopuler" hanya nyata untuk DRAMA (film tak punya angka penonton sama sekali), dan **film belum ikut DIURUTKAN** di halaman tujuan — mengurutkannya mengubah perilaku `/discover` & `/film` untuk semua pemakai, jadi sengaja **tidak** dikerjakan diam-diam; tawarkan ke owner. 🪤 **Dua jebakan baru, keduanya menipu sesi ini sendiri:** (1) **`EADDRINUSE` tersembunyi** — pratinjau di port 3100 memulangkan alamat chip LAMA tiga kali berturut-turut padahal `.next/server/app/index.html` di disk sudah BENAR; penyebabnya proses `next start` lama yang masih memegang port, dan pemeriksaan "port kosong" pun sempat lolos karena proses lain merebutnya kembali → **buktikan dari ISI yang dilayani, dan kalau meragukan pindah ke port yang belum pernah dipakai**; (2) **`renderToStaticMarkup` meng-escape `&` jadi `&amp;`** di atribut, jadi tes yang membaca `href` lewat `URLSearchParams` melihat parameter bernama `amp;rating` dan melaporkan "batas rating hilang" pada alamat yang BENAR. ✅ **SUDAH TAYANG** dalam rilis `6aacfe9` → `e6a3578` (2026-11-29 malam) (`1055718` + `b7ea506` + `b60ffea`; dua yang pertama sudah dibatalkan isinya oleh yang ketiga, tapi riwayatnya sengaja ditahan utuh). Rencana + kedua putarannya: `docs/lintasai/rencana/2026-11-29-empat-kategori-beranda.md`.

**Sebelumnya:** 2026-11-29 — 🗂️ **BERANDA jadi EMPAT kategori baru, 1 seksi BARU, ✅ SUDAH TAYANG (rilis `6aacfe9` → `e6a3578`, 2026-11-29 malam).** Owner mendaftar bernomor: *"Urutan kategori di halaman beranda: 1.Kualitas Terbaik 2.Update Terbaru 3.Terpopuler 4.Rekomendasi"*. Yang berubah: **"Kualitas Terbaik" seksi BARU di puncak** (film dua tahun rilis terbaru + rating ≥ 7, urut rating) · **"Film Terbaru" → "Update Terbaru"** (nama saja) · **"Drama Asia" DICABUT** dari beranda · Terpopuler & Rekomendasi tetap. **Gerbang LOLOS 5/5:** build sukses · `tsc` **0 error** · **3011 tes** hijau (213 berkas) · nol berkas rahasia. 🎯 **Dibuktikan di halaman yang benar-benar tergambar** (`next start` lokal, bukan cuma tes): keempat seksi berisi **20 kartu** masing-masing, dan **nol judul kembar** di semua 6 pasangan seksi + nol kembar dengan baris poster hitam (14 kartu). ⚠️ **Ambang & jendela tahun DIUKUR, bukan ditebak** — di kolam produksi 623 film bersampul: rating ≥ 7 + dua tahun terbaru = **29 film** (butuh 20, sisa 9); ambang 7,5 tinggal 11 = baris bolong. ❓ **Tiga batas jujur yang sudah disampaikan ke owner:** (1) genre Action/Comedy/Romance **TIDAK** dijadikan saringan keras — kalau disaring, isinya tinggal **17 kartu** DAN dua film ber-rating tertinggi justru terbuang (*Contamination* 8,6 Horror · *Dhurandhar* 8,2 Crime); (2) **Dracin/Drakor/Film China/Film India belum bisa jadi saringan** — kolom `country` katalog drama **0 dari 40 terisi**; (3) "cerita menarik" tak terukur mesin, yang ada cuma rating. 🪤 **Jebakan yang menipu sesi ini sendiri DUA KALI: alat ukurnya yang salah, bukan halamannya.** Pertama regex `id="seksi-[a-z_]+"` tak memuat tanda hubung → `seksi-video-terbaru` tak tercocok dan beranda terbaca "cuma 3 seksi". Kedua penghitung kartu memakai `alt="…"` → tiga seksi yang penuh terbaca **"0 kartu"**. Keduanya nol error — kalau dipercaya, sesi ini akan "memperbaiki" halaman yang sudah benar. ⭐ **`npm run gerbang` menangkap error tipe yang 3011 tes LEWATKAN** (`TS2339` di `TabKatalogTampilan.tsx`: `daftar.includes(t)` tidak menyempitkan tipe, perlu type guard `t is …`) — vitest tidak memeriksa tipe, jadi langkah `build` itu bukan formalitas. ✅ **SUDAH TAYANG** dalam rilis `6aacfe9` → `e6a3578` (2026-11-29 malam) (push ke origin main = TOMBOL RILIS, §5.5). Rencana lengkap: `docs/lintasai/rencana/2026-11-29-empat-kategori-beranda.md`.

**Sebelumnya:** 2026-11-28 (malam) — ✅ **RILIS `8b6e3e6` TAYANG, antrean KOSONG** (`main` = `origin` = `dramaku`). Owner: *"kamu tarik brand yang yusup kerjakan"* lalu *"commit dan push sekarang"*. **5 commit · 7 berkas**: empat dari rekan (branch `fix/pemutar-hp`, fast-forward bersih — nol commit tertinggal, nol konflik, **nol SQL/env**) + satu dari owner. Isi rekan: **menu titik tiga ringkas di HP** (`de4cda6`) dan **layar penuh memenuhi layar HP, film lebar → HP miring sendiri** (`74f66c1`). 🔴 **Lubang yang ditutup:** catatan serah-terima rekan menulis sendiri bahwa 3 tes penjaga sentuhan *"belum ikut commit"* — diperiksa, `tests/pemutar-playly-kontrol.test.ts` memang **nol tes sentuhan**, jadi `de4cda6` tayang tanpa satu pun pelindung. Diganti `tests/pemutar-hp-sentuhan-menu.test.ts` (**9 tes, diuji-balik** → 2 merah saat dirusak), **nol baris kode rekan diubah**. 🎯 **Bukti di PRODUKSI, Chrome layar HP 390px, video yang BENAR-BENAR jalan** (`the-brink-of-war`, readyState 4): popup menu **224px, terpotong 0 px**, `max-height` 157px + bisa digulir, **5 baris menu nol hilang**; kontrol tersembunyi sesudah 800 ms, lalu **ketukan 1 → video TIDAK jeda & kontrol muncul**, **ketukan 2 → video jeda**. Gerbang **LOLOS 5/5** exit 0 · 213 berkas / **2996 tes**. 🔴 **BELUM terbukti — perlu HP Android owner:** putar layar OTOMATIS saat layar penuh (Chrome desktop menolak `screen.orientation.lock`; rekan sendiri sudah mencatatnya). Di iPhone memang tidak berubah — bukan bug. 🪤 **Empat jebakan baru**, dua terpenting: **`fetch` bawaan Node gagal TOTAL ke `layarindo.com`** (18 percobaan `fetch failed` berturut-turut selama 6 menit, sementara `curl` ke alamat SAMA membalas 200 — skrip penunggu saya karena itu salah menyimpulkan "belum tayang"); dan **uji sentuhan pertama saya TIDAK SAH** karena menunggu sekian detik lalu MENGASUMSIKAN kontrol sudah hilang — yang benar menunggu sampai `opacity ≤ 0,05`, dan kalau tak pernah hilang laporkan "uji tidak sah", bukan "perbaikan gagal".

**Sebelumnya hari ini:** 2026-11-28 — ✅ **RILIS `45ef121` TAYANG, antrean KOSONG** (`main` = `origin` = `dramaku`). Owner: *"commit dan push"*. **5 commit**, dua di antaranya tertahan semalaman (`de906cc` logo pulang ke home + tombol "NONTON BARENG"). Empat permintaan owner hari ini: **(1)** ikon kompas → **garis-tiga di ujung KIRI** bar (membalik pilihan owner sehari sebelumnya); **(2)** susunan seksi beranda, lalu dicabut separuh di hari yang sama (*"TOP BULAN INI kamu hilangkan saja"*) → **EMPAT seksi**: Film Terbaru · Drama Asia · Terpopuler · Rekomendasi; **(3)** baris poster paling atas disaring **rating ≥ 6.0** (owner memilih "terbaru + rating bagus" sesudah diberi tahu kita TIDAK punya data box office; ambangnya DIUKUR: 41 dari 60 lolos, barisnya butuh 14); **(4)** **pagination di `/discover?sort=populer`** memakai komponen panel admin, bukan komponen baru. ⚠️ **Dua kerusakan ikut ketemu saat mengukur, bukan dilaporkan owner:** tombol garis-tiga memotong tulisan kotak cari **29px di layar 360px** (keluhan yang sudah TIGA kali diperbaiki — kini tombolnya menyingkir saat cari dibuka), dan komponen pagination admin dirancang untuk latar PUTIH sehingga kontrasnya **3,28:1 & 2,37:1** di `/discover` yang gelap (ditambah prop `varian`, admin nol berubah → **10,7:1 & 7,68:1**). 🪤 **Temuan terpenting:** aturan lama *"tab aktif naik ke urutan pertama"* membuat urutan seksi yang diminta owner **MUSTAHIL** terwujud — tab bawaan selalu menyerobot posisi satu. Dikecualikan untuk tab BAWAAN saja; tab yang diklik tetap naik. 🎯 **Bukti tayang di situs sungguhan:** 9 alamat **200** · seksi beranda persis 4 · rating baris atas **nol di bawah 6.0** · tombol garis-tiga x=16 ikon `lucide-menu` 3 garis, diketuk → panel **133 tautan** · `/discover` **683 judul** 50/halaman nomor 1-6…14, klik Berikutnya → halaman 2 · kontras 5 elemen **7,68–13,96**. Railway menayangkan dalam **43 detik**. Gerbang `npm run gerbang` **LOLOS 5/5** exit 0 · 211 berkas / **2978 tes** · nol berkas rahasia. 🛡️ **22 penjaga baru** (2 berkas baru), **dua diuji-balik**; `tests/urutan-seksi-beranda.test.ts` yang menangkap serobotan tab di atas — sebelum ia ada, urutan seksi beranda **NOL dijaga**. 🪤 Empat jebakan baru, dua terpenting: **port 3000 di mesin ini dipegang penyewa LAIN** (itu sebab "localhost tidak bisa dibuka" — preview sesi ini di **port 3177**), dan **pengukur kontras berbasis regex `rgb()` gagal total** di Tailwind v4 (warnanya `oklch`) lalu melaporkan "nol masalah" padahal nol yang terukur. 🔴 **Belum dijawab owner:** tombol besar beranda masih bertuliskan "NONTON BARENG" padahal tak ada lagi seksi bernama itu.

**Sebelumnya:** 2026-11-27 (tutup sesi) — ⏸️ **`de906cc` SIAP RILIS tapi SENGAJA BELUM DI-PUSH.** Owner menutup sesi (*"besok aja kita lanjutkan sudah lelah bro"*) sebelum memberi izin; pekerjaannya sendiri SUDAH selesai & terbukti. 🔴 **JANGAN push apa pun sebelum owner bilang "rilis"** — commit catatan mana pun duduk DI ATAS `de906cc`, jadi mendorong "cuma catatan" akan ikut merilis perubahan tampilannya. Isinya DUA permintaan owner hari itu: **(1) logo kembali jadi tautan ke home** (*"ketika diklik logo layarindo bukan menu genre yang muncul, tapi menu awal/home"*) — ini **MEMBALIK keputusan owner sendiri 2026-11-21**, pembalikan yang DISENGAJA, jangan "dibetulkan" balik; panelnya tidak dihapus melainkan pindah ke **tombol ikon kompas** khusus HP (owner memilih *"beri tombol ikon sendiri"*), dikendalikan state supaya `SheetContent` yang sudah tiga kali dikoreksi tidak perlu dipindah. **(2) tombol besar jadi "NONTON BARENG"** dengan tujuan pindah `/discover` → `/film` — bukan selera: seksi bernama sama tepat di bawahnya juga menuju `/film` sebab isinya FILM, dan dua tombol senama yang mendarat di daftar berbeda menipu penonton. 🎯 **Bukti di Chrome sungguhan layar HP 390px:** tombol menu kategori terlihat (36px, x=294) · diklik → panel muncul dengan Genre 28 · Series 6 · Populer 4 · Negara 61 · Tahun 20 · Lainnya 10 (**nol menu hilang**) · logo `<a href="/">` tidak dibungkus `<button>` · tombol besar → `/film`. Gerbang: build exit 0 · tsc 0 · **208 berkas / 2950 tes hijau**. 🛡️ **4 penjaga baru (2 diuji-balik)** + **2 penjaga LAMA diperbarui bukan dihapus**; yang terpenting berbunyi kalau pemicu panel hilang TANPA pengganti — kerusakan senyap yang melenyapkan seluruh menu kategori di HP. 🪤 Dua jebakan baru: ukur layar HP WAJIB lewat CDP `Emulation.setDeviceMetricsOverride` (bukan `--window-size`), dan jangan beri nama `aria-label` yang sudah dipakai elemen lain — `querySelector` saya sempat menemukan `<nav>` deretan menu komputer lalu melaporkan tombol barunya "berukuran 0". 🔴 **Besok:** izin rilis · owner lihat sendiri di HP · dua tawaran lama belum dijawab (ikon ringkas dipersempit ke `/admin` saja? nama *"Masuk sebagai …"* di dalam menu dihapus?).

**Sebelumnya hari ini:** 2026-11-27 (malam) — ✅ **RILIS `0cc6b9e` TAYANG, antrean KOSONG** (`main` = `origin` = `dramaku`). Owner: *"hilangkan saja radenbagus89, buat seragamkan saja Ikon Dashboard"*. ⭐ **Bentuk ringkasnya BUKAN dibuat baru** — sudah ada sejak 2026-11-25 dan dipakai /beranda & /discover; yang tertinggal justru **navbar hitam** (`TopNav`) yang masih memakai lingkaran berinisial + nama. Jadi "seragamkan" = satu wajah di seluruh situs, satu prop, nol komponen baru. **Terdampak semua halaman bernavbar hitam:** `/admin` `/profile` `/history` `/my-list` `/shorts` — perubahan yang DILIHAT penonton, bukan cuma admin. Isi menunya **nol berkurang** (Profile · Riwayat · Favorit · Admin · Keluar), penting sebab di layar komputer itulah satu-satunya jalan ke Admin & Keluar sejak tombol garis-tiga dilepas 14 Nov. 🛡️ **Penjaga baru (3 tes) + DIUJI-BALIK:** `TopNav` & `KepalaKatalog` wajib `pemicu="ringkas"`, `<MenuAkun />` polos ditolak; dikembalikan ke bentuk lama → **2 tes merah**, dipasang lagi → hijau. Kemundurannya senyap, jadi mesin yang mengingat. 🎯 **Bukti tayang:** penanda `pemicu:"ringkas"` di bundel JS produksi **naik 1 → 2** sesudah deploy; sembilan alamat **200**; gerbang build exit 0 · tsc 0 · **2945 tes hijau**. ⚠️ **Batas kejujuran:** chip itu hanya tergambar **sesudah login** dan dirender di browser, jadi tak bisa dibuktikan dari HTML server — bukti matanya tetap milik owner (buka `/admin` sambil login). 🪤 Jangan ulangi: login otomatis dari komputer ini GAGAL (200 tapi tetap di `/login`, dokumen `admins` terbaca kosong), dan jangan memanggil endpoint yang tidak ada lalu mencetak balasannya (`/api/auth/me` tidak ada → tercetak halaman 404 utuh, ribuan karakter sia-sia). 🔴 **Dua tawaran belum dijawab owner:** (1) mau dipersempit ke panel admin saja? (2) nama masih muncul di DALAM menu sebagai *"Masuk sebagai …"* — dihapus juga atau tidak?

**Sebelumnya hari ini:** 2026-11-27 (sore) — ✅ **RILIS `b082924` TAYANG, antrean KOSONG** (`main` = `origin` = `dramaku`). Owner mengirim tangkapan layar tujuh poster film dan meminta dihapus; yang ditemukan jauh lebih besar dari poster: **8 judul itu tidak ada di database, kartunya bisa diklik, dan SEMUANYA 404** (diuji 8 dari 8 di produksi). ⭐ **Kenapa bisa tampil:** `next build` SENGAJA membaca `data/dramas.json` (jaring pengaman supaya build tak mati saat Supabase bermasalah — TIDAK disentuh), dan berkas itu sudah melenceng (**42 lokal vs 40 database**). Halaman prerender membawa judul hantu **sampai menyegarkan diri 1 menit kemudian** — itulah kenapa owner melihatnya persis beberapa menit sesudah rilis sebelumnya. 🛡️ **Dua keputusan yang menahan kerusakan:** daftar id **tidak ditulis tangan** (dihitung dari selisih lokal vs produksi, batal kalau katalog <30 judul atau buangan >12), dan **TIDAK menimpa berkas dengan isi `/api/dramas`** sebab keluaran API tak memuat 10 field (`kind`, `imdbId`, `genre`, `director`, …) — "menyegarkan" lewat API justru menghapus data. Hasil: **201 baris dihapus, nol baris lain berubah**. ✅ **Yang hampir terlewat & sudah diperiksa:** apakah ada baris jadi kosong? Tidak — `dramas?kind=eq.movie` di Supabase memulangkan **`[]`**, produksi memang nol film, jadi berkas cadangan kini SAMA dengan kenyataan. ⚠️ `avengers-doomsday` yang masih muncul itu **film Playly ASLI** (`/tonton/avengers-doomsday-1795277615240`), bukan hantu — jangan ikut dihapus. 🎯 **Bukti:** `origin/main:data/dramas.json` **34 judul · 0 hantu · 0 movie**; produksi **0 tautan hantu di 4 halaman** (`/katalog` `/shorts` `/beranda` `/discover`); enam alamat **200**; gerbang build exit 0 · tsc 0 · **2942 tes hijau**. ⚠️ **Batas kejujuran:** perubahan ini **data saja, nol kode**, jadi nama berkas JS produksi tak berubah dan **tidak ada penanda dari luar** untuk memastikan build mana yang tayang — konfirmasi `success` di panel Railway tetap perlu mata owner. 🔴 **Masih melenceng:** **6 drama HIDUP belum ada di berkas cadangan** (kalau Supabase mati, keenamnya hilang dari jaring pengaman) — perbaikannya harus baca tabel Supabase langsung, bukan `/api/dramas`. 💡 Penjaga drift (robot terjadwal pembanding berkas vs `/api/dramas`) belum dipasang.

**Sebelumnya hari ini:** 2026-11-27 — ✅ **RILIS `7a916c4` → `c900feb` TAYANG.** Owner memberi izin *"rilis sekarang"*; antrean kini **KOSONG** (`main` = `origin` = `dramaku` = `c900feb`). **4 commit · 9 berkas.** 🎬 **Yang paling penting: pemutar drama tak lagi DIAM.** Owner melapor dua kali hari ini — layar hitam, `0:00 / 0:00`, tanpa satu pun pesan. Sebabnya ketemu: panel *"Video sedang tidak bisa diputar + Coba lagi"* **hanya** digambar kalau `<video>` melempar event `error`; saat sumbernya cuma LAMBAT atau alamat tunnelnya basi, error itu **tidak pernah** dilempar sehingga pemutar menunggu selamanya. Kini: lewat **12 detik** tanpa metadata → **minta alamat BARU sendiri** (alamat quick tunnel berganti acak tiap PC backup restart); masih nihil → panel + tombol. Kalimat panel diralat dari *"sumber videonya sedang mati"* jadi *"bermasalah atau sangat lambat"* — hari ini sumbernya memang **pulih sendiri**, dan kata "mati" membuat penonton pergi. 🎯 **Dibuktikan di Chrome SUNGGUHAN atas PRODUKSI, dua keadaan:** normal → `readyState 4`, durasi 139 dtk, **nol panel**, alamat diminta 1×; menggantung (gejala owner) → alamat ep aktif diminta **2×** lalu panel + tombol muncul. Plus 10 alamat **200**, halaman nonton drama & film **200**. 🪤 **Gerbang: `npm run gerbang` MATI lagi dengan exit 127 PALSU di langkah 4** (jebakan npm bersarang, sudah tercatat) — langkah 1-3 lolos di dalamnya, langkah 4 dijalankan langsung tanpa npm bersarang: **208 berkas / 2942 tes hijau**, nol berkas rahasia. 🪤 **Dua jebakan uji yang menipu saya hari ini:** (a) **memblokir** host video TIDAK menguji perbaikan ini — blokir memicu `error` sehingga yang teruji jalur LAMA; tiruan yang benar = CDP `Fetch` menahan permintaan tanpa pernah menjawab; (b) **server lokal tak bisa memutar video drama sama sekali** (kunci penanda tangan hanya di Railway → tunnel balas **403**), jadi uji "jalur sehat" wajib membelokkan permintaan ke alamat PRODUKSI. 📋 Ikut tayang: **pindai TUNTAS 651 film Playly → 70 (10,8%) berkasnya hilang** di mitra (daftar judul di `docs/film-playly-tanpa-berkas-2026-11-27.txt`), alat diagnosa `pc-backup-agent/cek-jalur-kirim.ps1`, dan ralat `nobar-server/README.md`. 🔴 **TIGA hal terbuka:** (1) **akar masalah video drama TIDAK tersentuh** — selama disiarkan dari PC backup lewat quick tunnel gratis, kejadian ini AKAN terulang; jalan keluar permanen = named tunnel (`pc-backup-agent/README.md` Bagian B) atau pindahkan video drama ke R2 seperti film (terukur 1.517 KB/dtk vs 21-85 KB/dtk hari ini); (2) **Tahap B menyembunyikan 70 film mati** menunggu keputusan owner; (3) **BUG BARU belum diperbaiki** — Cloudflare mengganti badan balasan 5xx, sehingga penonton film yang videonya hilang melihat *"Gagal menghubungi server. Cek koneksi lalu coba lagi."* padahal koneksinya sehat.

**Sebelumnya:** 2026-11-25 (sore) — ✅ **RILIS `358d099` TAYANG.** Owner memberi izin *"commit lalu push"*; antrean kini **KOSONG** (`main` = `origin` = `dramaku` = `358d099`). **29 berkas** berisi lima permintaan owner hari ini: profil pojok kanan diganti **ikon kotak-kotak pejal** · **5 baris keterangan seksi** dibuang · **31 titik teks pudar** diseragamkan jadi putih lewat token `TEKS_SEKUNDER`/`IKON_KOSONG` · **negara & tahun keluar dari strip kuning** · menu **Negara memuat SEMUA negara (57) dikelompokkan per benua** + nama kembar `USA`/`United States` disatukan. 🎯 **Bukti tayang diukur di situs sungguhan** (bukan localhost): tujuh alamat `/` `/beranda` `/discover` `/film` `/katalog` `/my-list` `/shorts` semua **200** · tautan negara/tahun di strip **0** · judul kelompok benua **7** · kelas pudar di /beranda, /film, /katalog **0** · label "Amerika Serikat" **ada** · baris keterangan seksi **0**. ⚠️ **Gerbang:** `npm run gerbang` MATI di langkah 4 dengan **exit 127 PALSU** (jebakan npm bersarang yang sudah tercatat) — langkah 1-3 lolos di dalamnya, langkah **4 & 5 dijalankan manual** dengan pemeriksaan yang sama: **204 berkas / 2898 tes hijau**, **nol** berkas rahasia di antrean. 🔴 **Sisa milik owner:** ikon kotak-kotak di pojok kanan hanya tergambar untuk akun **admin** dan dirender di browser, jadi **tidak bisa dibuktikan dari HTML server** — wajib dilihat sendiri sambil login. ⚠️ **12 berkas sesi lain** (login + panel IMDb + `data/viewers.json`) sengaja TIDAK ikut; nol di antaranya tayang. 💡 Sisa teks pudar yang memang DIKECUALIKAN (bukan terlewat): kaki situs & panel pemutar punya latar gelap sendiri — `zinc-400` di sana **7,37:1**, lolos ambang. Yang masih di bawah ambang cuma baris hak cipta kaki situs (`zinc-500` = **3,91:1**), belum diminta owner.

**Sebelumnya hari ini:** 2026-11-25 — 🎬 **NONTON BARENG AKTIF DI PRODUKSI.** Owner menyelesaikan langkah 3 & 4 di panel Railway (Generate Domain + 2 env di service situs + Redeploy); AI memandu & memverifikasi. **Nol kode diubah, nol commit, nol push** — antrean ke `origin` tetap 1 commit catatan (`8263355`). Alamat server nobar (bukan rahasia): `https://athletic-unity-production-4fea9c30.up.railway.app`. 🎯 **Enam bukti diukur dari luar:** `/health` **200 `ok:true`** · `POST /api/watch-room` **404 → 400** (env terbaca) · tombol **Nonton Bareng tergambar** di HTML `/tonton/<id>` · CSP halaman itu memuat **`https://` + `wss://`** ke host nobar (= situs benar-benar di-build ulang) · token undangan acak dibalas **404**, bukan **401** (= `NOBAR_SECRET` di dua service **COCOK**, nol data ditulis) · handshake `/socket.io/` **200 untuk Origin situs, 403 untuk Origin asing** (= `NOBAR_ALLOWED_ORIGINS` memang menyaring). ✏️ **RALAT: alasan "tanpa Redeploy browser MEMBLOKIR" itu KELIRU** — CSP produksi berjalan `Report-Only` (tidak memblokir apa pun); alasan Redeploy yang benar adalah simpanan halaman ISR 300 detik. 🔴 **Sisa: hanya mata manusia** — buat Room, buka undangan di HP kedua, cek sinkron ±2 detik + chat tanpa muat ulang. 🧹 Hapus `Downloads/env-nobar-server.txt` (rahasianya sudah di Railway) dan betulkan `nobar-server/README.md:72` yang masih memuat alasan keliru itu.

**Sebelumnya:** 2026-11-24 (malam) — ✅ **RILIS `6de869d` → `72fb308` TAYANG.** Owner memberi izin *"push dan rilis"*; perintah tahan *"jangan tayang dulu"* sejak 2026-11-23 **DICABUT**, antrean kini **KOSONG** (`main` = `origin` = `dramaku` = `72fb308`). **35 commit · 115 berkas** seharian ini: nama situs jadi **Layarindo** · logo diwarnai emas · tema **anggur + amber** diukur dari mockup owner · cahaya latar di pojok · kartu membulat + tombol kapsul · chip pintasan seragam & satu baris digeser + panah (HP). Gerbang dijalankan **ULANG tepat sebelum push**: 5/5 hijau, 201 berkas / **2828 tes**, nol berkas rahasia. **Nol prasyarat SQL/env** (diperiksa, bukan diasumsikan). 🎯 **Bukti tayang diukur di situs sungguhan:** `DramaKu` **0×** & `Layarindo` **24×** di HTML produksi · warna emas lama `f5a524` **0×** di CSS · `latar-bercahaya` 4× · ketiga berkas gambar baru **200** · delapan alamat **200** · katalog **66 judul** · halaman nonton **200**. 🪤 Railway butuh ±1 menit: dua pemeriksaan pertama masih build lama — **jangan simpulkan gagal sebelum ±3 menit**. 🪤 Poster baris kedua sempat tergambar kotak warna polos di potret uji — itu gambar yang belum selesai dimuat, BUKAN rusak (diuji: 200, 90 KB). 🔴 **Sisa milik owner:** pastikan deployment `72fb308` **success** di panel Railway, lalu lihat sendiri di HP — tema, judul berpagar garis, dan panah geser chip hanya bisa dinilai mata. ⚠️ Lima berkas kerja sesi lain (login + panel IMDb) masih menggantung belum di-commit, jadi **nol** di antaranya ikut tayang.

**Sebelumnya hari ini:** 2026-11-24 (sore) — 🍷 **TEMA ANGGUR + AMBER tayang di LOKAL saja (`c9b7a5a`).** Owner mengirim mockup jadi dan meminta *"sama persis dengan image yang saya kirim"*. Warnanya **DIUKUR dari berkas gambarnya** (modus/median per bagian), lalu diperiksa balik dengan membandingkan potret situs vs mockup di 5 titik — jarak warna **4 · 9 · 7 · 4 · 7** dari skala 441 (di bawah 12 = tak terbedakan mata). ⚠️ **Temuan terpenting: mengganti 11 token tema TIDAK CUKUP** — badan halaman tetap HITAM karena 8 tempat memakai warna netral MENTAH (`bg-black`, `bg-zinc-950/80`) yang tak ikut token; ketemu dengan **bertanya ke browser** (`elementFromPoint` + computed style), bukan membaca kode. Penjaganya dipasang. ⚠️ **Aturan BERUBAH:** `emas-700` kini TIDAK lagi sanggup menanggung teks putih (3,79:1, dulu 4,73:1) — nol nada aksen boleh berteks putih. 🔴 **Satu beda masih ada:** latar mockup punya cahaya oranye menyala, punya kita anggur rata — menunggu keputusan owner. Gerbang **LOLOS kelima langkah** (200 berkas / **2814 tes**). ⏸️ **20 commit belum ke `origin`, 7 belum ke `dramaku`** — nol push hari ini. Rincian di seksi `## 2026-11-24 (sore)`.

**Sebelumnya hari ini:** 2026-11-24 (pagi) — 🏷️ **SATU NAMA + LOGO EMAS, 2 commit baru, MASIH BELUM TAYANG.** Dua dari empat keputusan yang menggantung semalam sudah dijawab owner setelah melihat potret layarnya: (1) logo dipilih varian **"lambang emas, tulisan krem"** → `b321537`; (2) nama situs **disamakan jadi "Layarindo"** → `0691e03` (`SITE_NAME` + 68 teks di 41 berkas; `NAMA_TAMPIL` dihapus, `LogoDramaKu` → `LogoSitus`). **Gerbang LOLOS kelima langkah:** build sukses (23 halaman) · `tsc` exit 0 · **200 berkas / 2813 tes** hijau · nol berkas rahasia. HTML build produksi: **"DramaKu" 0×, "Layarindo" 24×**. ⚠️ **18 commit belum ke `origin`** (DITAHAN, perintah *"jangan tayang dulu"* belum dicabut), **5 belum ke `dramaku`** — saya TIDAK push ke mana pun hari ini, menunggu izin. 🔴 **Dua keputusan masih menggantung:** `PersonalRows.tsx` nol pemanggil (hapus/simpan?) dan perilaku chip "Terpopuler". 🪤 **Tiga jebakan baru** — yang terpenting: `--window-size` Chrome headless **TIDAK** menentukan `innerWidth` (minta 390, dapat 500), jadi pengukuran "muat di HP" bisa bohong tanpa `Emulation.setDeviceMetricsOverride`. Rincian di seksi `## 2026-11-24`.

**Sebelumnya:** 2026-11-23 (malam) — 🎨 **TEMA GELAP + EMAS tayang di LOKAL saja, 4 commit baru, SENGAJA BELUM TAYANG.** Owner menutup sesi: *"ok kamu update handoff kita lanjut besok"*; perintah **"jangan tayang dulu karena masih banyak yang mau rubah"** MASIH BERLAKU. Empat commit: `4c5149e` tema gelap+emas (menggantikan soft sage `25957c7`) · `90c90f1` strip **"Layarindo Menawarkan"** ganti panel "Lanjutkan Menonton" · `332e784` FILTER baris tab jadi khusus komputer + isinya disamakan dengan filter bar bawah + 3 tab terpanjang dilepas · `e2b4edb` judul + chip **disederetkan** jadi satu baris dengan tombol tab. **Gerbang HIJAU penuh:** 200 berkas / **2812 tes** · `npm run build` sukses (23 halaman) · `tsc` **0 error**; tombol FILTER **diklik sungguhan** di build produksi (1440px → pop up 6 dropdown terbuka; 390px → tidak ada di baris tab). ⚠️ **15 commit lokal belum terdorong ke `origin`, 2 belum ke `dramaku`** — jangan push "sekalian". 🔴 **Empat keputusan menunggu owner besok:** (1) logo masih HIJAU di atas tema emas, bertabrakan — ganti/warnai/biarkan? (2) nama situs masih DUA: logo "Layarindo" tapi `SITE_NAME` = "DramaKu" (disengaja sejak 2026-11-22, bukan terlewat); (3) `PersonalRows.tsx` kini **nol pemanggil** — hapus atau simpan? (4) chip "Terpopuler" pergi ke `/discover`, beda dari tab "TERPOPULER" yang tombolnya sudah dilepas. 🪤 **Enam jebakan baru dicatat** — yang terpenting: penjaga tes bisa **MATI diam-diam** karena `\b` tertulis sebagai karakter BACKSPACE sungguhan (satu penjaga empat putaran koreksi owner ternyata hijau tanpa memeriksa apa pun), dan uji interaktif di `next dev` menghasilkan "rusak" yang KELIRU. Rincian + cara memeriksa di seksi `## 2026-11-23 (malam)`. Sebelumnya: 🎨 **`25957c7` DI-COMMIT, SENGAJA BELUM TAYANG** — tema **soft sage** + **logo Layarindo** + pop up **Filter Film** + menu bawah 4 tab penonton + panel menu katalog HP (33 berkas, 2.259 baris, nol perubahan di produksi); temanya kini DITIMPA gelap+emas di atas, titik pulang tetap `25957c7`. Sebelumnya: 🔐 ✅ **RILIS `13b8937` → `6de869d` TAYANG.** 5 perbaikan audit keamanan 14 Nov ternyata **HILANG dari kode** (kena `git reset --hard` ±15 Nov; catatan lama yang bilang "SEMUA diperbaiki" sudah DIRALAT) — dipulihkan + SEC-007 ditulis ulang dari nol. **Blokir rilis yang berlaku sejak 14 Nov HILANG:** `next build` sukses & `npx tsc --noEmit` **0 error**. Next lokal 16.4.3 → **16.4.6**. 🎯 **Terbukti tayang dengan cara terkuat: SEC-001 diukur HIDUP lalu MATI di produksi** — alamat `/api/comments` yang sama membalas **500** dengan cookie cacat sebelum deploy, **200** sesudahnya. SEC-006 diperiksa **nol video hilang**. ✅ **SEC-003 ikut terbukti dari luar** — `guardAsal` berjalan sebelum cek login, jadi 401 vs 403 memisahkan "lolos penjaga" dari "ditolak penjaga": `drama`/`durasi`/`hardlink` semua **asal sah 401 · asal asing 403**, nol data berubah. ⏸️ Dua risiko sengaja TIDAK disentuh atas keputusan owner (repo `origin` **PUBLIK** sementara laporan audit 85 KB duduk di akar repo; `data/viewers.json` tak diabaikan `.gitignore`) — rinciannya di seksi `## 2026-11-23`. Riwayat lebih lama: lihat seksi-seksi bertanggal di bawah.

**Rincian kontrol volume (putaran KETIGA):** owner menolak bentuk tombol `+` / `−` dan mengirim contoh gambar, jadi pengatur volume kini **garis geser tegak berbentuk kapsul** (jalur kuning + bulatan penggeser). Diukur di Chrome headless layar 393px: kapsul `x=345..381` **utuh di dalam layar**, geser jari atas→100% / tengah→50% / bawah→bisu, nol elemen diputar. Gerbang lolos 5/5 (2383 tes hijau). ✅ **Sudah TAYANG** dalam rilis `53fbc5c → a9ae869` malam itu juga.

**Sebelumnya hari ini:** ✅ **`2ad015b` + `8d8c1ba` TAYANG.** Tata letak pemutar beres dalam tiga putaran permintaan owner: tombol **Eps turun ke baris paling bawah**, tombol **volume pindah ke sebelah angka durasi**, rail ikon kanan **diperkecil & dirapatkan** (36px/20px/jarak 8px), dan garis volume tegak **diganti tombol + / −** karena terukur berdiri di **x=391 pada layar 393px = di luar layar HP**. Rinciannya di seksi `## 2026-11-13` di bawah.

---

## 2026-12-02 — ✅ TAYANG `f0b57da`: pengecek berkas kenal gerbang usia · ❌ koreksi "disembunyikan dari penonton"

**Perintah owner:** *"Commit: f0b57da — fix(playly): film 18+ tidak lagi dicap 'video belum siap' · Push: branch fix/cek-berkas-gerbang-usia tarik brand yang yusup kerjakan"*. **"brand" = "branch"** — pola yang sama sudah tercatat di baris 109 & 1183 berkas ini, jadi jangan lagi dicari sebagai pekerjaan merek/logo.

**Ini kerja REKAN (Yusup), bukan kerja owner**, walau `git log` menunjukkan nama owner. Tiga sidik jarinya: (a) ter-push **hanya** ke `dramaku` — rekan tak punya akses tulis ke `origin`; (b) author memakai identitas owner, jebakan yang sudah tertulis di `AGENTS.local.md` #7; (c) membawa `docs/serah-terima/2026-12-02-cek-berkas-gerbang-usia.md`, berkas yang memang wajib dibuat rekan. Ditarik **fast-forward** dari `10072b2` → nol commit tertinggal, nol bentrok, **1 baris kode + 3 tes**.

**Isi perbaikannya.** `punyaFileVideo` (`lib/playly.ts:1587`) adalah pengecek "berkas video film ini masih ada, atau upload-nya putus". Ia belum mengenal tanda `perluUsia`, jadi film 18+ yang berkasnya ADA ikut dicap rusak. Sekarang `perluUsia === true` dibaca sebagai "berkas ada tapi alamatnya sedang ditahan gerbang usia".

### ❌ KOREKSI PENTING — dampaknya jauh lebih kecil dari yang ditulis

Catatan serah-terima rekan §2 menyebut perubahan ini mengenai *"(b) penyaring video yang tampil ke penonton (`lib/playly-publik.ts:274`, grid /film & /discover)"*, dan komentar yang **kini sudah tayang** di `lib/playly.ts:1591` menulis *"63 film yang berkasnya ADA dicap 'upload putus' lalu disembunyikan dari penonton"*. **Keduanya KELIRU.** Rantai sebenarnya berhenti di admin:

`punyaFileVideo` → `punyaFile` → `bolehTampilKePenonton` (`lib/playly-publik.ts:273`) → `idVideoBelumSiap` → **hanya** `POST /api/admin/playly/belum-siap` + penghitung `jumlahTampil` di `app/components/admin/PlaylyVisibilityManager.tsx:852`.

Halaman penonton menyaring **cuma** pakai daftar sembunyi yang diatur admin: `lib/playly-publik.ts:207` → `videosMitra.filter((v) => !disembunyikan.has(v.id))`. Nol kemunculan `punyaFile` di jalur publik.

🎯 **Dibuktikan dengan pengukuran, bukan pembacaan kode saja:** HTML `/film` diambil dari produksi **SEBELUM** deploy ini → *Mission Impossible - The Reckoning (2025)* dan id `1794971306244` **sudah ada di dalamnya**. Film itu tidak pernah hilang dari grid penonton.

**Yang benar-benar diperbaiki:** panel admin berhenti menuduh 63 film rusak. Kerusakan yang penonton rasakan ada di **pemutar**, dan itu sudah dibereskan `2fade7b` sehari sebelumnya. **Perbaikan ini tetap sah dan layak tayang** — hanya kalimat dampaknya yang dibesarkan.

⭐ **Pelajaran yang berlaku umum: klaim "fitur X menyembunyikan dari penonton" wajib dilacak sampai pemanggil TERAKHIR.** Di sini tiga lapisan fungsi terlihat seperti penyaring publik, padahal pemakainya cuma satu endpoint admin.

### Dua koreksi fakta lain
- Catatan rekan menulis **3092 tes**; terukur **3091** (3088 pada `2fade7b` + 3 tes baru = klop).
- *Alien: Rubicon* (`1793174736266`) **bukan** "satu-satunya film yang benar-benar tanpa berkas" seperti tertulis di seksi `## 2026-12-01 (ke-3)` dan `antrean-deploy.md`. Berkasnya ADA; tandanya `pemutarWajib: true` — pemiliknya melarang video disematkan di luar Playly. Sengaja **tetap** dianggap tak bisa diputar, sebab pemutar kita butuh `videoUrl` dan embed pun dilarang: menampilkannya = film yang pasti gagal saat diklik.

### Bukti
- **Gerbang pra-rilis LOLOS 5/5** — wajib dikerjakan manual karena robot `ai-review.yml` memang dilewati untuk kerja rekan (`AGENTS.local.md` #6): build ✓ · `tsc` **0 error** · **219 berkas / 3091 tes** · 3 berkas di antrean, **nol berkas rahasia**.
- **Uji-balik dikerjakan SENDIRI**, bukan dipercaya dari catatan rekan: baris `if (rec.perluUsia === true) return true;` dicabut → **1 tes MERAH** (*"film 18+ yang alamatnya DITAHAN gerbang usia"*, `expected false to be true`); dipulihkan → **46 tes hijau**.
- Berkas pulih **identik**: 79.682 byte − 1.853 CR = **77.829** = ukuran persis blob di commit, dan `git diff` kosong.
- 🪤 **JEBAKAN BARU — jangan membandingkan `md5sum` berkas kerja dengan `git show …|md5sum` di Windows.** Keduanya **selalu** beda (CRLF di pohon kerja vs LF di dalam repo) dan itu terbaca seperti pemulihan yang gagal. Cara sahih: `git diff` kosong, atau bandingkan `ukuran byte − jumlah CR` dengan `git cat-file -s`.
- **Tayang diverifikasi di situs sungguhan:** `/api/health` `mulai` **07:03:36Z → 11:22:03Z** — endpoint ini sengaja **tidak** memuat SHA commit (alasan keamanannya di `app/api/health/route.ts:28`), jadi penanda mendaratnya adalah waktu proses berganti. 7 alamat penonton **200** (`/` `/beranda` `/film` `/discover` `/katalog` `/api/dramas` `/tonton/1794971306244`). Gerbang usia utuh: tanpa usia **403** `{"perluUsia":18}`, `usia=18` **200** + alamat R2 bertanda tangan. `POST /api/admin/playly/belum-siap` tanpa sesi **401**.

**Nol SQL migrasi, nol env baru** (diperiksa: 3 berkas di antrean, nol `.sql`/`.env`). **Rollback 1 baris:** `git revert f0b57da && git push origin main`.

🔴 **Sisa milik owner — tidak bisa dibuktikan dari terminal karena butuh sesi admin:** buka `/admin/videos/playly` → klik **Perlu dicek**; angka "N video belum siap" harus turun jauh dan *Mission Impossible - The Reckoning* tidak boleh ada di daftar itu (penandanya disegarkan paling lambat 5 menit).

⏸️ **Keputusan owner 2026-12-02:** label terpisah **"dibatasi pemilik"** untuk film `pemutarWajib` **TIDAK dikerjakan** (owner memilih *"biarkan dulu"*). Akibat yang diterima sadar: panel admin masih menyebut "upload putus" untuk film yang sebenarnya dilarang pemiliknya — menyesatkan saat dibaca, tapi keputusan menyembunyikannya dari penonton tetap **benar**.

### ✅ Putaran 2 (owner: *"rilis"*) — ralat klaim itu dikerjakan di 4 berkas, nol kode berjalan berubah

Owner menyetujui tawaran membetulkan komentar yang keliru. Sisiran `grep` menemukan **4** tempat, bukan 2 seperti yang sempat saya perkirakan:

| Berkas | Yang diralat |
|---|---|
| `lib/playly.ts` | komentar `perluUsia` milik rekan — *"disembunyikan dari penonton"* → diganti "dicap upload putus di PANEL ADMIN" + rujukan `676ad0d` |
| `lib/playly-publik.ts` | docblock `bolehTampilKePenonton`: kalimat *"inilah aturan yang menentukan sebuah video hilang atau tidak dari situs"* + peringatan **namanya sudah tidak akurat** |
| `docs/serah-terima/2026-12-02-cek-berkas-gerbang-usia.md` | blok ralat di kepala; **kalimat asli rekan TIDAK dihapus** supaya jelas apa yang diralat |
| `docs/lintasai/rencana/2026-08-29-playly-video-tanpa-berkas.md` | penanda "sebagian sudah tidak berlaku sejak 2026-10-06" |

⭐ **AKAR MASALAHNYA KETEMU, dan ternyata bukan rekan yang ngawur — komentarnya BASI.** `bolehTampilKePenonton` **dulu memang** penyaring penonton (rencana 2026-08-29 + commit `c2da792`). Lalu **`676ad0d` (2026-10-06) mencabutnya dari jalur publik ATAS PILIHAN OWNER**, dan pesan commit-nya menuliskannya terang-terangan: *"KONSEKUENSI YANG DISENGAJA (pilihan owner 2026-10-06): penyaring 'berkas video belum ada' hilang dari daftar penonton… Penandanya tetap ada di halaman admin."* Sebabnya halaman penonton memanggil `/api/public-video` **172 kali serentak** hanya demi status ini, dan panggilan itulah yang justru **mengosongkan seluruh poster**. Nama fungsi + docblock-nya tertinggal basi selama ~2 bulan, lalu menyesatkan sesi ini.

⭐ **PELAJARAN: nama fungsi yang menjanjikan lebih dari yang ia kerjakan adalah bug dokumentasi yang menular.** `bolehTampilKePenonton` sudah dibaca sebagai penyaring penonton oleh (a) rekan, (b) sesi ini. Nol error, nol tes merah — kerusakannya cuma di kepala orang yang membacanya. Karena itu peringatan dipasang **di docblock-nya**, bukan hanya di catatan rilis.

**Bukti:** nol kode berjalan berubah — dibuktikan mesin, bukan diklaim: seluruh baris `+`/`−` di kedua berkas `.ts` disaring, dan **nol** di antaranya baris non-komentar. Gerbang **LOLOS 5/5**, **219 berkas / 3091 tes** — angka **sama persis** seperti sebelum ralat, sesuai harapan. 🪤 Gerbang dijalankan **dua kali** dengan sengaja: putaran pertama dikerjakan sebelum commit sehingga langkah 5 cuma melihat "0 berkas di antrean" (hijau tanpa memeriksa apa pun — jebakan yang sudah tercatat di seksi `## 2026-11-30 (ke-3)`); diulang sesudah commit supaya langkah itu benar-benar menyisir berkasnya.

✅ **DIRILIS & TERBUKTI TAYANG — `2bf0a19`.** Urutan ditaati: gerbang → `git push dramaku main` (cermin) → `git push origin main` (tombol rilis, izin owner *"rilis"*). Ketiga titik sama: `main` = `origin/main` = `dramaku/main` = `2bf0a19`, selisih **0 commit**, pohon kerja bersih. **Bukti tayang:** `/api/health` `mulai` → **`2026-12-02T11:44:19.887Z`**. 7 alamat penonton **200**. Gerbang usia diuji ulang dan tetap **gagal-mengunci**: tanpa usia **403**, `usia=18` **200** + alamat R2, **`usia=17` tetap 403**. `POST /api/admin/playly/belum-siap` tanpa sesi **401**. Isi ralat ikut diverifikasi dari commit di `origin` (bukan dari berkas lokal): keempat berkas membawa penanda ralat, dan kalimat keliru `dicap "upload putus" lalu` **nol kemunculan** di kode.

🪤 **JEBAKAN BARU — penunggu deploy bisa melaporkan "MENDARAT" untuk deploy yang SALAH.** Penanda mendarat di project ini adalah `mulai` di `/api/health` (waktu proses server hidup) **berubah** dari nilai lama. Tapi kalau ada deploy LAIN yang masih menyusul di tengah jalan, angkanya berubah karena deploy itu — bukan karena punya kita. Terjadi persis begitu hari ini: penunggu berpatokan `11:22:03Z` lalu melaporkan `11:33:54Z` sebagai "mendarat", padahal push `2bf0a19` baru terjadi ~11:44. ⭐ **Cara menangkapnya: bandingkan `mulai` dengan WAKTU PUSH kita.** `mulai` yang lebih AWAL dari waktu push = itu deploy orang/commit lain, bukan bukti. Patokan penunggu lalu disetel ulang ke `11:33:54Z`, dan hasil keduanya (`11:44:19Z`) baru sah.

❓ **Sisa yang SENGAJA tidak dikerjakan (butuh keputusan owner):** mengganti nama `bolehTampilKePenonton` jadi nama yang jujur (mis. `punyaBerkasSiapDiputar`). Itu perubahan **kode**, menyentuh 2 berkas lib + 4 berkas tes, nol perubahan perilaku. Ditahan supaya rilis ralat ini tetap nol risiko. **Ini akar masalah yang sebenarnya** — selama namanya masih berjanji "boleh tampil ke penonton", pembaca berikutnya tetap bisa tertipu walau docblock-nya sudah diralat.

ℹ️ Catatan video dokumentasi Layarindo (4 video terpisah, milik sesi lain) ikut di-commit bersama catatan ini supaya tidak hilang — pola yang sama dengan `## 2026-12-01`.

---

## 2026-12-01 (ke-3) — 🔞 Film 18+ MATI karena gerbang usia Playly, bukan karena berkasnya hilang · ✅ TAYANG `2fade7b`

**Keluhan owner:** *"sebagian film tidak bisa di play di layarindo tapi di playly bisa contohnya film mission imposoble"*.
Layarindo menampilkan *"Gagal menghubungi server. Cek koneksi lalu coba lagi."*; dashboard Playly memutar
film yang sama (status **Siap**, 915,2 MB, berjalan di menit 31:52).

### ❌ KOREKSI: kesimpulan lama di `antrean-deploy.md:64` KELIRU

Di sana tertulis *"~8% film Playly mati karena videonya sudah tidak ada di sisi mitra — bukan kerusakan kita"*.
**Salah.** Berkasnya ada dan bisa diunduh sekarang juga. Yang terjadi: **Playly MENAHAN alamat berkas film
bertanda dewasa sampai peminta menyatakan usianya** lewat header `X-Playly-Usia` — dan kode kita tidak pernah
menyatakannya (nol kemunculan `perluUsia`/`ratingUsia`/`dewasa` di seluruh repo sebelum hari ini).

### 📊 Angka nyata — SELURUH 663 film dipindai (bukan sampel)

| | jumlah |
|---|---|
| alamat video ADA (normal) | **599** |
| alamat video KOSONG | **64** |
| ├─ karena gerbang usia 18+ | **63** |
| ├─ karena gerbang usia 21+ | 0 |
| └─ benar-benar tak punya berkas | **1** — `1793174736266` *Alien: Rubicon (2024)* |

Jadi perbaikan ini memulihkan **63 dari 64** film mati. Yang satu itu memang kosong di sisi Playly
(dugaan lama benar untuk 1 film, bukan ~50).

### 🔬 Bukti yang dipakai (diukur, bukan ditebak)

- `/api/public-video?id=1794971306244` tanpa header → `videoUrl: null`, `variants: []`, `perluUsia: true`, `dewasa: true`, `ratingUsia: 18`
- permintaan sama + `X-Playly-Usia: 18` → `videoUrl` terisi, `perluUsia: false`
- alamat itu diuji unduh: **`206` · `video/mp4` · 1.048.576 byte masuk**
- nama header **bukan tebakan** — dibaca dari skrip Playly sendiri `legacy/gerbang-usia.min.js`:
  `header(){ return usia>0 ? {"X-Playly-Usia": String(usia)} : {} }`
- rumus usianya juga dari situ: `dewasa===true ? (ratingUsia===21 ? 21 : 18) : 0`

### 🪤 Masalah KEDUA: pesannya menuduh koneksi penonton yang sehat

Rantainya: Playly balas `videoUrl: null` → route kita balas **502** + pesan jelas → **Cloudflare MEMBUANG
badan balasan 5xx** dan menggantinya teks polos `error code: 502` → `res.json()` di browser melempar →
masuk `catch` → tampil *"cek koneksi"*. Dibuktikan dengan pembanding: balasan **404** route yang sama lolos
utuh sebagai JSON, hanya 5xx yang dibuang.

⭐ **ATURAN YANG LAHIR: jangan pakai status 5xx untuk kegagalan yang pesannya ingin sampai ke penonton** —
di produksi badannya tidak akan pernah tiba. Pakai 4xx, atau siapkan pesan cadangan dari status-nya.

### 🔧 Yang dikerjakan (keputusan owner lewat popup: *"Tanya penonton dulu"*)

| Berkas | Isi |
|---|---|
| `lib/gerbang-usia.ts` (**baru**) | Aturan murni: `usiaDiperlukanDari` (cermin rumus Playly), `bacaUsiaDinyatakan` (daftar TERTUTUP 18/21, digit polos, **tanpa `trim`**), `cukupUmur`, `teksGerbang` |
| `lib/playly.ts` | `fetchPlaylyVideoUrl` → **`ambilBerkasVideoPlayly`**, pulang `{videoUrl, usiaDiperlukan}`. Header dikirim HANYA saat usia dinyatakan |
| `app/api/playly/video/route.ts` | Baca `?usia=` di boundary → film 18+ tanpa pernyataan = **403** + `{perluUsia:18}`. Gerbang anti-IDOR **tidak disentuh** |
| `app/components/player/PlaylyPlayer.tsx` | Layar gerbang + tombol "Saya 18+, putar film"; konfirmasi disimpan `sessionStorage` (sekali per sesi, bukan per film). Pesan gagal dipisah: `fetch` gagal ≠ server menjawab tapi badannya bukan JSON |

⭐ **PRE-MORTEM yang menyelamatkan fitur ini:** permintaan ber-usia WAJIB `cache: "no-store"`. Kalau ikut
`next: { revalidate: 300 }`, balasan pertama (tanpa header, `videoUrl` null) dipakai ulang **5 menit**,
sehingga tombol "Saya 18+" tidak melakukan apa-apa — gerbang yang terlihat jalan tapi mati.

### ✅ Bukti

- **219 berkas / 3.088 tes LOLOS** · build ✓ · `tsc` **0 error** · nol berkas rahasia
- **22 penjaga baru** (`tests/gerbang-usia.test.ts` 15 + 7 di `tests/playly-video-route.test.ts`)
- **Uji-balik 3 titik, semuanya MERAH lalu dipulihkan identik:** (1) gerbang di route dilumpuhkan → 4 merah ·
  (2) rumus bersandar `perluUsia` bukan `dewasa` → 3 merah · (3) penjaga digit dicabut → 2 merah
- 🪤 `npm run gerbang` memberi **exit 127 PALSU** di langkah 4 (npm bersarang). Build & `tsc` benar lolos;
  tesnya dijalankan ulang langsung lewat `npx vitest run` — **jangan baca 127 itu sebagai hijau**

### ⚠️ Batas yang harus tetap jujur

Gerbang usia = **PERNYATAAN**, bukan pembuktian. Penonton tinggal mengklik, dan siapa pun bisa memanggil
`/api/playly/video?id=…&usia=18` langsung. Itu **sama kuatnya** dengan gerbang Playly sendiri (header yang
juga diisi browser) — kita mengikuti pengaman mitra, tidak melemahkannya. Satu tes sengaja **merah kalau ada
yang menulis kata "verifikasi"** di teks gerbang.

### 🔴 Sisa untuk owner

1. ✅ **SUDAH TAYANG** — owner memberi izin *"sekarang commit lalu push bro"*; urutan ditaati: gerbang → `dramaku` (cermin) → `origin` (rilis) → verifikasi di situs sungguhan. `8433fbe..3e078bd`, fast-forward kedua remote. Deploy mendarat ditandai berubahnya `mulai` di `/api/health` (`02:53:24` → `13:16:10`). Diverifikasi dengan Chrome yang MENGKLIK tombolnya di `layarindo.online`: gerbang muncul → sebelum klik video nol alamat → sesudah klik `<video>` `readyState=4` durasi **7.416 detik (2:03:36)** · film 18+ kedua langsung jalan tanpa ditanya lagi · `usia=17`/`usia=18.0` tetap **403** · 7 alamat penonton **200**. **Rollback 1 baris:** `git revert 2fade7b && git push origin main`.
2. **Sebagian film 18+ kemungkinan SALAH LABEL di sisi Playly** — *Mission Impossible*, *Ashiap Man (2022)*,
   *Transformers Battle in Jakarta* bukan film dewasa. Label itu milik Playly; minta mereka membetulkannya
   kalau tak ingin penonton dikedipi gerbang untuk film biasa.
3. `1793174736266` *Alien: Rubicon (2024)* tetap mati — berkasnya memang tidak ada di Playly.

Rincian: `docs/lintasai/rencana/2026-12-01-gerbang-usia-film-playly.md`.

---

## 2026-12-01 (ke-2) — 🔴 Tembok "500 video" di panel IMDb KETEMU & diperbaiki · ⏸️ BELUM di-push

**Keluhan owner:** *"dari awal film yang ada tetap 500 padahal sudah banyak yang diupload dari playly"*.

**Sebabnya — diukur langsung ke Playly, bukan ditebak** (skrip sekali-pakai, kunci mitra dari `.env.railway.local`):

| Endpoint | Playly punya | Dilayani per panggilan | Pengaman lama | Terambil |
|---|---|---|---|---|
| `/api/videos` (panel IMDb + halaman penonton) | **697** | **50** (walau diminta `limit=100`) | 10 **halaman** | **500** 🔴 |
| `/api/catalog` | 1.997 | 100 | 10 halaman | 1.000 |

`PLAYLY_MAKS_HALAMAN = 10` dikalikan 50 = tembok **500** yang tak pernah bergerak. **197 video hilang** — dan karena Playly mengurut **terlama dulu**, yang hilang justru yang **baru diunggah**.

⚠️ **KOREKSI atas dugaan awal sesi ini** (ditulis supaya sesi berikutnya tidak mewarisi kesimpulan yang salah): sempat disimpulkan 197 video itu "tidak tayang ke penonton sama sekali". **Itu keliru.** Halaman penonton memakai `getPlaylyVideosGabunganCached`, yang menggabungkan katalog (kena tembok) **dengan video dari webhook** yang Playly dorong langsung ke database kita (`lib/playly-gabungan.ts`, dua sumber). Terukur saat itu: `/film` menampilkan **618–671 judul**, jauh di atas 500 — jadi jalur webhook sudah menambal sebagian besar. Yang **pasti** terkena tembok adalah **panel admin IMDb**, yang menarik murni dari Playly lewat `ambilDaftarPlaylyAdmin`. Berapa tepatnya yang hilang di sisi penonton **belum diukur** — jangan dikutip sebagai angka.

**Perbaikannya** — satuan pengaman diganti dari HALAMAN → VIDEO (akar masalahnya: isi tiap halaman ditentukan Playly, bukan kita):
- `lib/playly.ts` — `PLAYLY_MAKS_VIDEO = 5.000` + `PLAYLY_MAKS_PANGGILAN = 150` (pengaman kedua: halaman kelewat kecil tak boleh bikin server menggantung).
- `app/components/admin/PlaylyVideoPicker.tsx` — plafon kembar di sisi browser (10 halaman di sana = tembok 500 yang sama).
- `tests/playly-paginasi.test.ts` — **4 tes penjaga**, merah kalau satuannya dikembalikan ke halaman.

**Gerbang pra-rilis: LOLOS** (dijalankan langkah-demi-langkah, bukan `npm run gerbang` — lihat jebakan di bawah). `.next` dihapus → `next build` **exit 0** → `tsc --noEmit` **0 error** → **3.062 tes / 218 berkas LOLOS** → nol berkas env ter-stage. Berubah: 3 berkas kode + 2 berkas catatan.

✅ **TERKIRIM `d1bfe65`** atas izin owner — push ke **kedua** repo, dan keduanya diverifikasi lewat `gh api` menunjuk `d1bfe65` di `main` (`origin` = produksi, `dramaku` = cermin). Push ini ikut membawa `cceb5bb` ("batas waktu 20 detik") milik sesi paralel yang belum pernah terkirim; commit itu dibuat 08:48:46 dan suite 3.062 tes dijalankan 08:53:18, jadi **sudah termasuk** dalam gerbang.

⏳ **BELUM terverifikasi TAYANG.** Deploy Railway dipantau ~18 menit, belum terbukti mendarat. 🪤 **Jebakan alat ukur (yang KEEMPAT di repo ini) — jangan ulangi:** dipakai sidik jari nama chunk JS di `/film` sebagai penanda versi, lalu "sidik tidak berubah" nyaris disimpulkan sebagai deploy gagal. **Alat itu buta terhadap perubahan ini**: yang diubah cuma kode SERVER (`lib/playly.ts`) + komponen yang **hanya dimuat di panel admin** — tak satu pun ikut termuat di `/film`, jadi sidiknya memang tidak akan bergerak walau deploy sukses. Jumlah film di `/film` juga **bukan** alat ukur: angkanya naik-turun sendiri (541/618/671 dalam hitungan menit) karena webhook terus menambah + cache Cloudflare per-edge. **Satu-satunya pembuktian yang sah untuk perbaikan ini: buka panel admin IMDb dan lihat kartu "Total video" — harus 697, bukan 500.** Butuh login admin, jadi owner yang mengerjakannya.

🪤 **Jebakan baru yang terbukti hari ini: `npm run gerbang` keluar dengan exit 127 PALSU** walau dijalankan di foreground tanpa pipa (output terputus di tengah `next build` yang sebenarnya sukses). Ini perluasan catatan lama "npm bersarang exit 127 palsu" — ternyata **bukan cuma di pipa dan di latar**. Jalan keluarnya: jalankan keempat langkahnya langsung (`rm -rf .next`, `npx next build`, `npx tsc --noEmit`, `npx vitest run`), urutan **build sebelum tsc** tetap wajib.

---

## 2026-12-01 — 🛑 Kerja Cloudflare R2 DIBATALKAN owner; pohon kerja bersih lagi

**Owner:** *"kerja R2 itu tidak perlu karena kedepannya semua penyimpanan video akan di upload
dari mitra playly."*

### Yang dibatalkan: CARANYA, bukan masalahnya

Rencana R2 lahir dari permintaan owner 2026-11-30: *"tolong kamu sambungkan drama china biar tetap
online seperti nomor 2 walaupun PC saya mati"*. **Masalah itu nyata dan tetap berlaku** — video
drama mati begitu PC owner mati.

Yang berubah adalah jalan keluarnya: bukan lagi Cloudflare R2, melainkan **seluruh video
di-upload lewat mitra Playly**, sehingga penyimpanan ada di sisi mitra dan PC owner tidak lagi
jadi syarat video bisa ditonton.

### 📦 Kodenya TIDAK dihapus — diarsipkan

Branch **`arsip/r2-dibatalkan-2026-12-01`** (commit `7ec8352`), **tidak digabung ke `main`**:

| Berkas | |
|---|---|
| `lib/r2.ts` | baru — klien S3 + presigned URL |
| `lib/video-sumber.ts` | baru — memilih sumber video: tunnel PC atau R2 |
| `pc-backup-agent/unggah-ke-r2.ps1` | baru — pengunggah dari PC owner |
| `tests/video-sumber.test.ts` | baru |
| 3 route API + `lib/video.ts` | disambungkan ke pemilih sumber |
| `package.json` | `@aws-sdk/client-s3` + `@aws-sdk/s3-request-presigner` |

Total 10 berkas / 1.234 baris. Dipanggil kembali hanya atas keputusan baru owner.

Diperiksa sebelum diarsipkan: seluruh perubahan di 4 berkas lama memang **murni perancah R2** —
termasuk pemisahan `namaBerkasVideo()` di `lib/video.ts`, yang lahir supaya tunnel dan R2 memakai
aturan penamaan berkas yang sama. **Nol perbaikan lain yang ikut terbawa.**

### 🚩 Dua dokumen R2 yang SUDAH ter-commit diberi penanda DIBATALKAN

`docs/lintasai/rencana/2026-11-30-video-drama-ke-cloudflare-r2.md` dan `docs/panduan-r2-owner.md`
sudah masuk repo lewat `c152534`. Tanpa penanda, keduanya terbaca sebagai rencana yang masih
berlaku — persis "catatan yang berbohong" yang sudah mahal di repo ini.

Yang paling mendesak: **panduan itu menyuruh owner membuat akun Cloudflare, bucket R2, dan kunci
API.** Mengikutinya berarti membuat kredensial untuk layanan yang tidak jadi dipakai — dan
kredensial menganggur adalah risiko keamanan yang tidak dibayar manfaat apa pun.

Isi lamanya **tidak dihapus** (+22/−0 dan +18/−0): pengukuran & alasannya masih berharga kalau
topik "video mati saat PC mati" muncul lagi.

### ⚠️ Hampir salah buang — ini pelajarannya

Pohon kerja memuat 11 berkas menggantung, dan sekilas semuanya terlihat "kerja R2 sesi lain".
**Ternyata tidak.** Perubahan `HANDOFF.md` di antaranya sama sekali bukan soal R2 — isinya catatan
**video dokumentasi Layarindo yang sudah JADI** (12:48 · 1920×1080 · 92 MB), lengkap dengan
buktinya, dan di situ tertulis sendiri *"Nol berkas repo disentuh selain catatan ini"*.

Kalau pohon kerja disapu dengan satu perintah (`git checkout -- .` / `git clean -fd`), **rekaman
kerja selesai itu ikut hilang** tanpa satu pun peringatan.

> ⭐ **ATURAN: sebelum membuang perubahan yang belum di-commit, PERIKSA ISI tiap berkas satu per
> satu.** Di repo yang dipakai beberapa sesi sekaligus, berkas yang "menggantung bersama" sering
> milik pekerjaan yang BERBEDA. Yang dipakai di sini: baca `git diff` tiap berkas, hitung berapa
> barisnya menyebut topik yang dibatalkan, dan baca sendiri yang tidak menyebutnya.

Catatan video itu ikut di-commit bersama seksi ini supaya tidak hilang — **isinya milik sesi
lain**, saya hanya menyelamatkannya.

### Bukti sesudah dibersihkan

- nol berkas R2 di disk (`lib/r2.ts`, `lib/video-sumber.ts`, `tests/video-sumber.test.ts`,
  `pc-backup-agent/unggah-ke-r2.ps1` — keempatnya hilang dari `main`)
- nol rujukan `aws-sdk` / `videoSumber` / `R2_BUCKET` di kode yang ter-commit
- pohon kerja `main` bersih

---

## 2026-11-30 → 01-12 — 🎬 VIDEO DOKUMENTASI LAYARINDO **SELESAI** · versi 3, 13:22, tajam

> ### 📌 KEADAAN AKHIR — 2 Des 2026: EMPAT VIDEO TERPISAH (baca ini saja kalau buru-buru)
> Susunan SATU-VIDEO sudah **digantikan**. Owner (2 Des): *"video kamu buat per 5 menit dan setiap
> kamu menjelaskan fitur kamu sertakan juga teknisnya (jadi jangan dibuat akhir video) semua video
> ke pointnya langsung"* + contoh dokumentasi rekan (folder Drive **"sosmed auto post"**).
>
> **Yang berlaku, di `D:\Users\user18\3-VIDEO-DOKUMENTASI-LAYARINDO\`:**
> `Dokumentasi Dashboard - 2 Desember 2026.mp4` **2:00** ·
> `Dokumentasi Tambah Drama & IMDb - …` **2:18** ·
> `Dokumentasi Video Playly - …` **2:36** ·
> `Dokumentasi Pemutaran & Unduhan - …` **2:24** — masing-masing + `.srt`.
> Semua 1920×1080 · 12 fps · suara mesin. Versi satu-video ada di `arsip-satu-video/`.
>
> **Tiap video: kartu judul (Tutorial · Why · How+Teknis) → isi.** Teknisnya **menyatu di tiap
> fitur**, tidak lagi ditumpuk di akhir. **Kursor peraga** digambar dan digerakkan ke tombol
> sebelum diklik (perekam tidak bisa menangkap kursor Windows).
>
> 🆕 **Potongan ElevenLabs TIDAK diperlukan lagi** — tiap video sudah di bawah 5 menit, jadi bisa
> diunggah langsung satu per satu. Folder `potongan-untuk-elevenlabs/` ikut diarsipkan.
>
> ### 📌 Catatan tahap sebelumnya (susunan satu-video, sudah digantikan)
> **BERKAS YANG DIKIRIM KE ATASAN:** `D:\Users\user18\3-VIDEO-DOKUMENTASI-LAYARINDO\`
> **`layarindo-documentation-SUARA-BARU.mp4`** — **13:22 · 1920×1080 · 12 fps · SUARA ELEVENLABS**,
> plus `.srt`-nya (41 cue, sudah diselaraskan ke suara baru).
> Berkas `layarindo-documentation-01-des-2026.mp4` = versi SUARA MESIN, simpan sebagai pembanding.
> Seluruh versi lama ada di `arsip-v1/`, **jangan ikut diunggah**.
>
> **Isinya:** katalog drama 3:57 · **Video Playly 2:48** · Why/How 3:34 · Teknis 2:39 · penutup 0:36.
> Tanpa pembuka, tanpa adegan login — keduanya dibuang atas permintaan owner.
>
> **Yang masih di tangan owner:** unggah ke Drive + ganti nama folder Drive
> "dramaku tutorial" → "layarindo tutorial".
>
> **Nol berkas repo disentuh** selain catatan ini — nol kode, nol rilis, nol SQL. Seluruh pekerjaan
> video hidup di luar repo (`D:\Users\user18\dramaku-video` + folder hasil di atas).
>
> ⚠️ **Sisa seksi ini KRONOLOGIS** — angka di blok-blok awal (12:48, 14:10) sudah kedaluwarsa dan
> ditahan sebagai riwayat. Yang berlaku hanya kotak ini dan blok *"VERSI 3"*.

**Pemicu:** owner — *"video tutorial yang kemarin bisa kamu update karena atasan saya minta"* →
*"sekarang kan dramaku sudah berubah jadi layarindo jadi kamu update video tutorialnya"*, lalu
mengirim tangkapan layar aturan dari atasannya, lalu *"coba kamu pelajari video rekan saya, saya
maunya kamu buat seperti itu jadi begitu admin lain buka layarindo mereka langsung paham dimana
add drama dimana cek imdb"*.

### Di mana video lama itu (jangan dicari ulang)

Google Drive folder **"dramaku tutorial"**
(`https://drive.google.com/drive/folders/1NVJWkCtgopgbJ_6ScNp7tl_udoOH52hh`) — dibuka tanpa login,
HTTP 200. Isinya 2 sub-folder, **dan salinan lokalnya ADA di mesin ini**:

| Lokal | Isi |
|---|---|
| `D:\Users\user18\1-VIDEO-TUTORIAL-ADMIN` | `NASKAH.md` (592 baris) + **8 mp4** (ep01–ep08, total 23:40) |
| `D:\Users\user18\2-VIDEO-DEMO-DRAMAKU` | `NASKAH.md` + `dramaku-untuk-penonton.mp4` (4:01, 61 MB) |

Keduanya dibuat **4 Okt 2026**, pola 3 babak: TUTORIAL → PROBLEM → SOLUSI. **Keduanya SENGAJA
tidak ditimpa** — merekalah satu-satunya dokumentasi dari mp4 yang sekarang beredar.

### Aturan baru dari atasan (dari tangkapan layar owner)

Maks **10–15 menit** · babak 1 **Tutorial penggunaan tools (3 menit)** · babak 2 **Why (issue) →
How (problem solving)** · babak 3 **Teknis** (boleh screenshot di babak 2 & 3) · nada *"seperti
menjelaskan product ini kepada client"* · *"sama seperti dokumentasi sebelumnya, cuma yang ini
ada tambahan teknis (lebih detail)"* · **Reset Password DICORET = tidak usah dibahas**.

### Hasil tahap 1 — naskah tulis (SUDAH DIGANTIKAN naskah mesin, lihat di bawah)

**`3-VIDEO-DOKUMENTASI-LAYARINDO\NASKAH.md`** — naskah 14:30, 50 adegan, 3 lampiran.
⚠️ **Ini versi bergaya presentasi investor.** Sesudah owner mengirim video rekan, bentuknya digeser
jadi **onboarding admin**, dan naskah yang BENAR-BENAR direkam adalah
`dramaku-video/naskah-layarindo.json` (+ `NASKAH-BERWAKTU.md` hasil mesin). Berkas `NASKAH.md`
ditahan sebagai riwayat, **jangan dipakai sebagai acuan**.

### Bukti tahap 1

- ✅ **Durasi terukur, bukan ditebak:** 1.850 kata narasi → **12,3–14,2 menit** (130–150 kata/menit).
  Perkiraan ini terbukti akurat: video jadinya **12:48**.
- ✅ **Nol cap waktu mundur · nol narasi tanpa teks layar** (diperiksa skrip, 50 adegan).
- ✅ Tiap klaim naskah punya blok *Sumber klaim* (`berkas:baris` atau hasil ukur produksi).

### 🪤 Angka yang HAMPIR salah masuk dokumen atasan

`playly:berkas-siap` berisi **360 kunci**, dan itu nyaris ditulis sebagai *"360 film siap
tayang"*. Setelah isinya dibuka: `belumSiap:false` **318**, `belumSiap:true` **42** — dan dokumen
itu **ingatan sementara ber-`kedaluwarsa`**, bukan hitungan tetap katalog. Angka yang benar sudah
dipakai + batasnya ditulis di naskah. Pelajaran lama terulang: jumlah kunci ≠ jumlah yang "siap".

### Fakta produksi yang diukur hari ini (dipakai di naskah, berguna lagi nanti)

Drama **40 judul · 2.494 episode** (100% berposter/bertahun/ber-IMDb, dari `/api/dramas`) ·
Film **625 masuk** (`playly:webhook`), **16 disembunyikan** (`playly:hidden`) ·
Hosting **Railway** (`x-railway-edge: sin1`) di belakang **Cloudflare** — bukan Vercel lagi ·
**218 berkas tes** · `/katalog` sekarang berjudul **"Top Bulan Ini"** (deskripsi "5 tab" di naskah
lama sudah basi) · menu admin: **2FA DIBUANG** (`AdminSidebar.tsx:107`), **Laporan & Chat** BARU.

### ⚠️ RALAT PENTING — "AI tidak bisa bikin video" itu SALAH

Sesi ini sempat menulis *"AI tidak bisa merekam video, ffmpeg tidak terpasang"*. **Keduanya
keliru**, dan owner yang menangkapnya (*"ko naskah bukan video"*). Faktanya:

**PABRIK VIDEONYA ADA DAN MASIH JALAN: `D:\Users\user18\dramaku-video`**
(sengaja di luar repo supaya `package.json` produksi tak tersentuh — `package.json:3`).

| Bagian | Keadaan 30 Nov 2026 |
|---|---|
| `ffmpeg` | **ADA** — bukan di PATH, tapi lewat `node_modules/ffmpeg-static/ffmpeg.exe` |
| Playwright | **1.63.0** + `chromium-1243` terpasang di `AppData/Local/ms-playwright` |
| Suara | **Microsoft Andika (id-ID)**, dipanggil lewat WinRT, **offline** — naskah tak keluar dari mesin |
| Petunjuk | `dramaku-video/BACA-INI.md` — alur lengkap buat-suara → rekam → gabung |
| `zz-salinan-app` | salinan app 4 Okt (BASI), `node_modules`-nya cuma **junction** ke repo → murah disegarkan |

**Alur yang terbukti jalan hari ini** (dari pembuka 52 detik):
`buat-suara-episode.ps1` → `rekam-layarindo.mjs` → `gabung-layarindo.mjs`.

**Berkas baru yang dibuat sesi ini** (nol berkas lama ditimpa):
`naskah-layarindo.json` · `durasi-layarindo.json` · `zz-suara-layarindo/` ·
`zz-rekaman-layarindo/` · `zz-skrip/rekam-layarindo.mjs` · `zz-skrip/gabung-layarindo.mjs`
(dua skrip terakhir = salinan versi admin dengan jalur keluaran diganti + babak `PEMBUKA`/`TEKNIS`).

🔑 **Alamat dasar perekam bisa diarahkan lewat env `DRAMAKU_BASIS`** — itu kunci kenapa bagian
produk bisa direkam dari **layarindo.com produksi** (branding benar, nol login, nol data pribadi
terekam), bukan dari salinan basi.

### Bukti potongan pertama

`D:\Users\user18\3-VIDEO-DOKUMENTASI-LAYARINDO\bagian-0-pembuka.mp4` —
**51,76 detik · 1920×1080 · H.264 25 fps · audio AAC 48 kHz** (26 MB), diperiksa dengan `ffmpeg -i`.
Narasi TTS 44,3 detik, **cocok dengan perkiraan naskah (0:45)** — jadi estimasi 130–150 kata/menit
itu terbukti akurat, bukan tebakan.

### ✅ VIDEONYA JADI — `layarindo-documentation-30-nov-2026.mp4`

Owner mengirim video rekan (ManageDay, 14:52) sebagai contoh gaya + aturan atasan, lalu minta:
*"begitu admin lain buka layarindo mereka langsung paham dimana add drama dimana cek imdb"*.

**Hasil di `D:\Users\user18\3-VIDEO-DOKUMENTASI-LAYARINDO\`:**
`layarindo-documentation-30-nov-2026.mp4` (**12:48 · 1920×1080 · H.264 25fps · audio AAC** · 92 MB)
+ `.srt`-nya + 5 berkas per-bagian + `NASKAH-BERWAKTU.md`.

**Gaya meniru video rekan (dibedah dari 45 frame, bukan ditebak):** babak 1 = rekaman layar +
caption bawah + **bingkai kuning** pada tombol yang dibicarakan; babak 2 & 3 = **kartu slide gelap**
(Why merah · How hijau · Teknis biru, badge bernomor, chip tech-stack, diagram kotak-berpanah).
Kartu slide dibuat sendiri di `dramaku-video/zz-slide/` (HTML + server mungil) lalu direkam seperti
halaman biasa.

**Bukti:** perekaman exit 0 dengan *"Semua langkah tutorial berjalan"* (nol selector meleset dari
21 target) · penggabungan *"Semua narasi masuk utuh"* · jumlah bagian **768,4s = berkas utuh 768,4s**
(nol yang hilang) · subtitle terakhir berakhir 12:47,57 di video 12:48,38 · lembar kontak video final
diperiksa dengan mata: Dashboard menampilkan **40 / 2494 / 40:40** sesuai narasi, dan tarikan IMDb
benar-benar memulangkan data *Furiosa*.

### 🪤 Empat jebakan mahal yang ditemukan hari ini

1. **`next dev` + `node_modules` junction = halaman TIDAK PERNAH hydrate.** Panel admin berhenti di
   *"Memeriksa akses…"* selamanya; nol error JS, server balas 200 — jadi terlihat seperti naskah yang
   salah. Dibuktikan dengan memeriksa properti `__react` pada elemen DOM (nol = React tak hidup).
   **Obatnya: `next build --webpack` lalu `next start`.** Turbopack TIDAK BISA (menolak menyeberangi
   junction, bahkan sesudah `turbopack.root` ditunjuk) — webpack bisa.
2. **Mode berkas di produksi butuh `ALLOW_FILE_MODE=1`** (`lib/supabase.ts:102`), kalau tidak
   `next start` mati saat start dengan pesan setelan Supabase.
3. **Satu video Playly tanpa judul = halaman depan 500.** `slugJudul` (`lib/tonton.ts:45`) tidak
   punya penjaga untuk judul kosong, dan `rakitIndeksSaran` (`lib/saran-cari.ts:82`) mengopernya apa
   adanya. Diukur: **0 dari 625** video produksi tanpa judul, jadi ini **lubang yang menunggu**, bukan
   bug yang sedang terjadi. Penjaga 1 baris akan menutupnya — **belum dikerjakan, menunggu owner.**
4. **Jalan masuk admin SUDAH BERUBAH.** Tombol "Admin" kuning di halaman depan **tidak ada lagi** —
   diukur: nol tautan `/admin` di `/` maupun `/beranda`. Sekarang lewat **halaman Profil**. Tautan
   login di halaman depan pun berbunyi **"Masuk sebagai pengelola"**, bukan "Masuk". Dokumentasi lama
   salah soal ini, dan video baru sudah memakai yang benar.

### 🎙️ Tahap lanjutan: suara mesin diganti di ElevenLabs (owner, 30 Nov sore)

Owner menonton videonya lalu memutuskan menggantinya dengan suara ElevenLabs —
**batas unggah di sana 5 menit**, sementara video 12:48. Maka dipotong **3 bagian**:
`potongan-untuk-elevenlabs/potongan-0{1,2,3}-dari-3.mp4` (**4:21 · 4:21 · 4:07**).

🔑 **Potongannya di JEDA ANTAR KALIMAT, bukan per angka bulat.** Titik potong hanya boleh di awal
sebuah adegan (dibaca dari `zz-rekaman-layarindo/*.penanda.json`), lalu digeser **0,35 detik lebih
awal** supaya potongan berikutnya punya jeda pembuka. Diukur `volumedetect`: ketiga sambungan
**-91 dB = senyap total**. Total potongan **768,4s = asli 768,4s**.

🪤 **Dua jebakan pengukuran yang sempat menipu di sini** — keduanya salah UKUR, bukan salah potong:
(a) `ffmpeg -af volumedetect` menulis hasil ke **stderr lalu keluar dengan kode 0**, jadi menangkap
stderr hanya di blok `catch` memulangkan kosong dan semuanya terbaca "ada suara";
(b) jendela ukur 0,6 detik lebih panjang dari jeda 0,35 detik yang sengaja dipasang, jadi suara
kalimat pertama ikut terukur. Sesudah dibetulkan: ✅ ketiganya senyap.

**Penyatu sudah ada DAN sudah diuji:** `zz-skrip/satukan-suara-baru.mjs`. Menerima kiriman berupa
video (hasil Dubbing) maupun suara saja (hasil Voice Changer) — dideteksi dari ekstensi, dicocokkan
lewat **nomor di nama berkas** (bukan urutan abjad). Beda panjang ditangani: suara pendek di-`apad`,
suara panjang membuat gambar diperpanjang dengan `tpad` frame beku. **Diuji end-to-end** dengan
tiruan kiriman (2 mp3 + 1 mp4) → hasil **768,5s** vs asli 768,4s; berkas uji sudah dibersihkan.

Petunjuk untuk owner ada di `potongan-untuk-elevenlabs/BACA-DULU.txt`; hasil unduhan ditaruh di
`potongan-untuk-elevenlabs/suara-baru/`. Hasil akhir ditulis sebagai berkas BARU
(`layarindo-documentation-SUARA-BARU.mp4`) — video lama tidak ditimpa.

### 🔴 TABRAKAN JADWAL: domain dirilis saat video sedang direkam

Sesi LAIN di folder yang sama merilis **3 commit** selama sesi video ini berjalan — ketahuan dari
`git status` yang menyusut sendiri, bukan dari pemberitahuan apa pun:
`464a0ae` (catatan rilis tombol unduh) · **`c152534` feat(domain): layarindo.online jadi alamat
resmi, .com dialihkan 308** · `658e00f` (catatan rilisnya).

Diukur sesudahnya: `https://layarindo.com/` → **308** → `https://layarindo.online/` (200).
Penonton tetap sampai, jadi ini **bukan kerusakan**.

**Dampak ke video:** dua tempat menyebut alamat lama —
(1) pembuka adegan 3, teks layar *"dramaapp.vercel.app → layarindo.com"*;
(2) penutup adegan 2, narasi *"bisa dibuka di layarindo titik com"* + teks layarnya.
✅ **URL bar tidak ikut terekam** (Playwright merekam viewport saja), jadi tidak ada alamat lama
yang tergambar di layar selain dua teks di atas.

✅ **KEPUTUSAN OWNER 30 Nov: DIBIARKAN, tidak direkam ulang** (*"Biarkan, langsung unggah"*).
Alasan yang diterima: `.com` tetap mengantar penonton lewat 308, jadi isinya tidak salah — hanya
menyebut alamat lama. **JANGAN merekam ulang dua adegan itu atas inisiatif sendiri di sesi
berikutnya.** Kalau nanti owner berubah pikiran, perbaikannya murah: keduanya ber-`basis: utama`
(direkam dari produksi), jadi cukup buat ulang suara 2 adegan itu → rekam ulang
`bagian-0-pembuka` + `bagian-4-penutup` → gabung → satukan → potong ulang; nol server lokal.

🪤 **Pelajaran prosedur:** di folder yang dipakai beberapa sesi sekaligus, fakta produksi yang
diukur di awal pekerjaan bisa **basi sebelum pekerjaan selesai**. Untuk pekerjaan panjang
(perekaman 13 menit), ukur ulang fakta yang dinarasikan **tepat sebelum merekam**, bukan di awal
sesi.

### ✅ 1 Des 2026 — SUARA ELEVENLABS SUDAH MASUK, video utuh dirakit ulang

Owner mengirim **3 berkas `.mp3`** ke `suara-baru/` → disatukan jadi
**`layarindo-documentation-SUARA-BARU.mp4`** (**12:48,46** · 1920×1080 · H.264 25fps · AAC · 45 MB)
+ `layarindo-documentation-SUARA-BARU.srt` (40 cue, cue terakhir tutup di 12:46,27).
Video bersuara mesin yang lama **tetap ada** dan tidak ditimpa.

**Bukti suaranya benar-benar berganti** (bukan sekadar berkas baru): jendela 20 detik yang sama
diukur di kedua berkas → mean **-20,0 dB → -16,0 dB**, puncak **-0,5 → -1,1 dB**.

**Kesejajaran suara-gambar diukur, bukan diasumsikan:** tiap awal kalimat di suara baru mendarat
**rata-rata 0,49–0,65 detik** dari posisi aslinya, **terburuk 1,51 detik** di ekor potongan 3 —
sebatas selisih panjang berkasnya sendiri (−0,74 / −0,79 / −2,23 detik), jadi **tidak menumpuk**.
Subtitle disesuaikan: **34 dari 40 cue dilekatkan ke awal kalimat sungguhan** di suara baru
(`silencedetect`), 6 sisanya lewat penskalaan linear; pergeseran terbesar 1,73 detik.

### ✅ 1 Des 2026 (ke-2) — VERSI 2: login dibuang, Video Playly jadi babak sendiri

Owner: *"bagian ini bisa diskip tidak karena terlalu lama dan kamu fokus jelaskan bagian admin
terutama video playly"* (mengirim tangkapan layar halaman login + grup Video Playly dikotaki merah).
Dua keputusan owner: **buang adegan login saja** (pembuka tetap), dan **rekam Video Playly dari
panel PRODUKSI**.

**Hasil: `layarindo-documentation-01-des-2026.mp4` — 14:10.** Versi lama dipindah ke
`arsip-v1/` supaya tidak tertukar.

| Bagian | v1 | v2 |
|---|---|---|
| Pembuka | 0:49 | 0:49 |
| Panel admin — katalog drama | 5:12 (termasuk 3 adegan login) | **3:57** (login dibuang) |
| **Video Playly** | 20 detik, 1 adegan | **2:37, 8 adegan** |
| Why/How · Teknis · Penutup | 3:34 · 2:39 · 0:33 | sama |
| **TOTAL** | 12:48 | **14:10** |

⚠️ **Totalnya NAIK, bukan turun** — potongan login menghemat 42 detik, Video Playly menambah 2:17.
Masih di dalam batas 10–15 menit atasan. Kalau nanti harus dipendekkan, yang paling aman dipangkas
bagian Why/How (3:34), bukan Video Playly.

### ✅ 1 Des 2026 (ke-3) — VERSI 3: pembuka dibuang + TULISAN TIDAK BURAM LAGI

Dua permintaan owner: *"kita mulai dari bagian ini saja karena yang sebelum menu ini sepertinya
tidak perlu"* (pembuka dibuang) dan *"perbaiki juga hasil videonya karena tulisannya blur tidak
jelas"*.

**Hasil: `layarindo-documentation-01-des-2026.mp4` — 13:22** (dari 14:10). Versi buram dipindah ke
`arsip-v1/`. Pembuka **tidak dihapus** — naskahnya disimpan di `meta.pembuka_dikeluarkan` pada
`naskah-layarindo.json`, jadi memasangnya kembali tidak perlu merekam ulang.

### ✅ 2 Des 2026 — DIROMBAK: empat video per fitur, teknis menyatu, ada kursor

Owner mengirim folder contoh **"sosmed auto post"** (Drive). Dibedah: isinya **satu video pendek
per fitur** dalam folder bernomor (`1. Overview`, `2. Notifikasi Masalah`, …), tiap berkas bernama
`Dokumentasi <Fitur> - <tanggal>.mp4`, contoh Overview **5:18 · 1600×900**. Ciri khasnya: **kartu
judul** di awal dengan tiga chip bernomor (Tutorial · Why (issue) · How (problem solving)),
**kursor terlihat** bergerak ke tombol, bingkai kuning, caption satu baris. Teknis **tidak ada** di
contoh — justru itu yang owner minta ditambahkan, dan disisipkan di tiap fitur.

**Yang dibangun untuk ini:**
1. **Kursor peraga** (`rekam-layarindo-tajam.mjs`): panah digambar DI DALAM halaman lewat
   `addInitScript` (supaya ikut tertanam tiap halaman baru), lalu digeser ke tengah elemen sasaran
   sebelum langkahnya jalan; klik memunculkan lingkaran denyut. **Kursor Windows asli mustahil
   ditangkap** — screenshot tidak memuatnya.
2. **Kartu judul** (`zz-slide/`, `jenis: "judul"`): label kecil, judul besar, tiga chip bernomor.
3. **Alamat dasar per ADEGAN** (`adegan.basis`): satu video kini bisa memuat kartu judul (server
   slide) + isi (panel admin/produksi) tanpa dipecah jadi dua episode lalu disambung.

**Hasil:** 4 video, 2:00 · 2:18 · 2:36 · 2:24 (total 9:18 — dari 13:22, karena pengulangan dibuang
dan tiap video langsung ke inti). Semua di bawah batas 5 menit.

⚠️ **Konsekuensi:** suara ElevenLabs lama **tidak bisa dipakai** — isi dan pembagiannya berubah
total. Tapi sekarang **tidak perlu dipotong lagi**: tiap video langsung muat di ElevenLabs.

### ✅ 1 Des 2026 (ke-4) — suara ElevenLabs versi 3 masuk (susunan satu-video, sudah digantikan)

Owner menaruh 3 `.mp3` di `suara-baru/` → disatukan jadi
**`layarindo-documentation-SUARA-BARU.mp4`** (13:22 · **12 fps dipertahankan** · audio AAC).
Bukti suara berganti: jendela 20 detik yang sama diukur di kedua berkas → mean **-19,4 → -15,7 dB**.
Subtitle: 41 cue, **32 dilekatkan ke awal kalimat sungguhan** di suara baru, pergeseran terbesar
1,85 detik. Kesejajaran suara-gambar: rata-rata **0,09–0,65 detik**, terburuk 1,57 detik di ekor
potongan 3 — sebatas selisih panjang berkasnya sendiri, tidak menumpuk.

🪤 **Cacat yang nyaris menghapus hasil kerja ketajaman.** Versi pertama `satukan-suara-baru.mjs`
meng-encode ulang gambar dengan `-c:v libx264 -crf 23 -r 25` untuk SEMUA potongan — padahal
mengganti suara **tidak mengubah satu piksel pun**. Itu menggerus hasil perekam tajam DAN memaksa
12 fps jadi 25 fps (frame kembar, berkas membengkak, nol manfaat). Diperbaiki: `-c:v copy` kalau
gambar tidak perlu disentuh, dan `crf 18 preset slow` hanya saat frame memang harus dibekukan
(suara baru lebih panjang dari gambarnya). **Pelajaran: sebelum menempelkan audio, tanya dulu —
apakah gambarnya benar-benar perlu di-encode ulang?**

### 🔑 AKAR MASALAH BURAM — perekam bawaan Playwright, bukan encoding akhir

Diukur, bukan ditebak: rekaman mentah **614–889 kb/s** untuk 1080p penuh tulisan kecil (patokan
teks 1080p tajam: 3.000–8.000 kb/s), dan frame dari rekaman mentah sama buramnya dengan hasil akhir
— jadi penggabung (`crf 18 preset slow`) **bukan** penyebabnya. Sesi 4 Okt sudah pernah
menyimpulkan hal yang sama di `zz-skrip/uji-ketajaman2.mjs` baris 1: *"Metode A (recordVideo
bawaan) sudah terbukti rendah"*.

**Obatnya: `zz-skrip/rekam-layarindo-tajam.mjs`** — menangkap screenshot JPEG q90 berurutan lalu
dialirkan ke ffmpeg (`-f image2pipe` → x264 crf 18). Sumber naik ke **2.290 kb/s**. Bedanya paling
kelihatan **saat layar menggulir**: pada versi lama wajah di poster dan teks jadi lembek, pada versi
baru tetap tajam (dibandingkan berdampingan, diperbesar 2×).

⚖️ **Harga yang dibayar:** gerakan jadi **12 fps** (sebelumnya 25). Untuk video dokumentasi yang
dibaca, teks tajam lebih berharga daripada gulir mulus. **Perekam lama tidak dihapus** — kalau suatu
saat gerak mulus lebih penting, `rekam-layarindo.mjs` masih ada dan `gabung-layarindo.mjs`
mendahulukan `.mp4` (tajam) kalau ada, jatuh ke `.webm` (lama) kalau tidak.

### 🪤 BUG YANG HAMPIR LOLOS: adegan pertama HILANG dari video

Versi pertama perekam tajam menangkap dan menulis frame di SATU loop. `page.screenshot()` menunggu
halaman tenang, dan di halaman katalog yang berat satu panggilan menggantung belasan detik → nol
frame ditulis → lalu seluruh jeda diisi MUNDUR memakai frame yang baru tertangkap, yang isinya sudah
adegan BERIKUTNYA. Akibatnya **adegan 1 (14 detik) lenyap**, dan narasinya berjalan di atas gambar
adegan 2.

🔴 **Yang membuatnya berbahaya: jumlah frame totalnya BENAR** (2843 frame = 236,9 dtk untuk episode
237 dtk), jadi nol tanda di log. Ketahuan hanya karena frame video diperiksa dengan mata di
beberapa cap waktu. **Pelajaran: untuk perekaman, "panjangnya pas" BUKAN bukti isinya benar — ambil
frame di beberapa detik dan baca caption-nya.**

Perbaikan: penangkap dan penulis dipisah jadi dua loop; penulis mengikuti jam dinding dan selalu
punya frame; screenshot diberi `timeout: 4000` + `animations: "disabled"`.

### 🔴 Kenapa Video Playly WAJIB dari produksi (jangan coba dari salinan lagi)

Daftar filmnya **tidak disimpan di situs kita** — diambil dari layanan Playly memakai kunci API.
Di salinan lokal yang tampil cuma *"Kunci API Playly belum dipasang"* dan *"Belum ada video di akun
Playly kita"*. Kuncinya **tidak ada di database** (65 entri `app_data` disapu, nol cocok) dan
**tidak ada di `.env.local`** — halaman Kunci menyebut sendiri tempatnya: **Environment Variable
`PLAYLY_API_KEY` di server**, jadi hanya ada di panel Railway.

**Pagar yang dipegang saat merekam produksi** (owner mengizinkan 1 Des 2026): hanya grup Video
Playly + Webhook + Kunci yang dibuka · **Kelola Admin dan Laporan & Chat TIDAK disentuh** (data
pribadi) · nol tombol Simpan/Hapus/Uji ditekan · disapu otomatis: **nol email tergambar** di 4 dari
5 halaman. Halaman Kunci memang memuat baris *"Masuk sebagai admin@dramaku.com"* → **diburamkan**
lewat field `samar` yang baru ditambahkan ke perekam (pola yang sama dipakai video rekan).
Kunci API-nya sendiri sudah tersensor oleh panel (`plyk_••••••••4zhl`), aman direkam.

### 🪤 Tiga jebakan BARU di tahap ini

1. **`String.replace` dengan regex tanpa flag `g` cuma mengganti yang PERTAMA.** Tambalan sandi
   mengenai 1 dari 2 tempat; perekaman mati di episode 1 dengan `sandi is not defined` — sesudah
   menunggu 80 detik. Periksa SEMUA kemunculan sesudah menambal, jangan cuma yang pertama.
2. **Penanda peran di browser harus bernilai `admin`, bukan nama kunci akun.** Akun produksi
   dinamai `adminProd`, dan nilai itu ikut masuk ke `localStorage` → aplikasi membacanya sebagai
   penonton dan menggambar **bilah merah "sesinya masih penonton"** di sepanjang babak. Tidak
   terlihat dari log mana pun; ketahuan hanya karena frame video diperiksa dengan mata. Sekarang
   AKUN punya field `peran` tersendiri.
3. **Panel Video Playly MENGGANTI bagian yang tampil tiap menu sidebar diklik.** Judul *"Video yang
   tampil di halaman penonton"* ada di bagian bawaan (IMDb), BUKAN di bagian "Daftar video Playly" —
   jadi menyorotnya sesudah pindah menu pasti gagal. Urutan adegan harus mengikuti bagian mana yang
   sedang tampil. Diukur, bukan ditebak: sesudah klik Daftar, yang tampak hanya "Video dari Playly",
   "Daftar video Playly", "Video yang sudah terpasang di Layarindo".

### 🪤 Dua kesalahan UKUR di tahap ini — jangan diulang

1. **Membandingkan kalimat ke-i lama dengan kalimat ke-i baru itu SALAH** begitu jumlah jeda yang
   terdeteksi berbeda (54 vs 35, karena jeda di suara baru lebih pendek dari ambang 0,45 dtk).
   Hasilnya "suara lari 80 detik" — padahal yang dibandingkan dua kalimat yang berlainan.
   **Cara yang sah: tetangga terdekat**, bukan nomor urut. Sesudah dibetulkan: selisih ≤1,5 detik.
   Pelajaran umum: kalau sebuah pengukuran memulangkan angka yang mustahil besar, curigai
   ALAT UKURNYA dulu sebelum menyimpulkan barangnya rusak.
2. **Pencocok nama berkas kena nama berkasnya sendiri.** Pola angka sederhana membuat
   `potongan-01-dari-3.mp3` ikut terbaca sebagai calon potongan **ke-3** (angka 3 di akhiran
   "dari-3"), sehingga ketiganya cocok untuk nomor 3. Diperbaiki: cocokkan nama persis dulu, dan
   buang akhiran `dari-\d+` sebelum mencari angka.

### Sisa yang menunggu owner

- ⬅️ **TITIK LANJUT:** tonton **keempat video 2 Desember** (suara mesin). Kalau susunannya sudah
  pas, kirim **satu per satu** ke ElevenLabs — tidak perlu dipotong, semuanya di bawah 5 menit.
  Hasilnya ditaruh di `suara-baru/`, lalu `node zz-skrip/satukan-suara-baru.mjs`.
  ⚠️ Penyatu itu masih mengharapkan susunan POTONGAN; untuk 4 video terpisah lebih sederhana:
  tempel audio per video (`-c:v copy`), tidak perlu manifes.
- Seluruh berkas susunan lama ada di `arsip-satu-video/` dan `arsip-v1/` — **jangan** ikut
  diunggah ke Drive.
- Di Drive, tiru susunan rekan: satu folder bernomor per fitur, berkasnya di dalamnya.
- Ganti nama folder Drive **"dramaku tutorial" → "layarindo tutorial"**; putuskan nasib 9 video lama.
- Putuskan apakah penjaga judul-kosong (jebakan 3) dikerjakan.
- ℹ️ Porsi babak sekarang: katalog drama **3:57** · Video Playly **2:48** · Why/How **3:34** ·
  Teknis **2:39** · penutup **0:36**. Atasan menulis "Tutorial penggunaan tools (3 menit)";
  gabungan dua babak panel jadi 6:45 karena owner minta Tambah Drama, IMDb, dan Video Playly
  ditonjolkan. Kalau harus dipendekkan, pangkas Why/How — bukan Video Playly.

### Cara merekam ulang (kalau naskah diubah)

```
# 1. salinan app: sudah ada di dramaku-video/zz-salinan-layarindo (build produksi)
node node_modules/next/dist/bin/next start -p 3191      # dari folder salinan
node zz-slide/server.mjs                                 # server kartu slide (3192)
# 2. dari D:\Users\user18\dramaku-video
powershell -File zz-skrip/buat-suara-episode.ps1 -Naskah naskah-layarindo.json -FolderSuara zz-suara-layarindo -Keluaran durasi-layarindo.json -PersenCepat 30
DRAMAKU_BASIS=https://layarindo.com DRAMAKU_BASIS_SALINAN=http://127.0.0.1:3191 DRAMAKU_BASIS_SLIDE=http://127.0.0.1:3192 node zz-skrip/cek-selector-layarindo.mjs naskah-layarindo.json
#    ^ jalankan INI dulu; perekaman penuh makan ~13 menit, selector salah baru ketahuan di ujung
DRAMAKU_BASIS=... node zz-skrip/rekam-layarindo.mjs semua naskah-layarindo.json
node zz-skrip/gabung-layarindo.mjs && node zz-skrip/gabung-penuh-layarindo.mjs
node zz-skrip/buat-dokumen-layarindo.mjs && node zz-skrip/gabung-subtitle-layarindo.mjs
```

---

## 2026-11-30 (ke-5) — 🌐 Persiapan pindah domain ke `layarindo.online` (`.com` → shortlink)

> ✅ **STATUS: SUDAH TAYANG — `c152534` dirilis 2026-11-30, diverifikasi di situs sungguhan.**
> `layarindo.online` kini **alamat resmi** situs film; `layarindo.com` mengalihkan 308 ke sana.
>
> **Urutan yang dipakai, dan kenapa DIBALIK dari rencana semula:** owner mengubah
> `NEXT_PUBLIC_SITE_URL` di Railway **LEBIH DULU**, baru commit ini dirilis. Kalau terbalik,
> ada jendela waktu saat `layarindo.online` justru **berhenti menampilkan situs** dan melompat
> ke `.com` — sebab selama env masih `.com`, `.online` dianggap alamat non-resmi. Jendela itu
> tertutup penuh: nol detik mundur.
>
> 🎯 **Bukti TAYANG (diukur di produksi sesudah push, bukan 'deploy sukses'):**
> `layarindo.com` **308** → `.online` (sebelumnya 200) · `www.layarindo.com` **308** ·
> `www.layarindo.online` **308** → apex (sebelumnya 200) · alamat Railway lama **308** ·
> `layarindo.online` **200**. Sepuluh halaman penonton **200** (`/` `/beranda` `/film`
> `/discover` `/shorts` `/katalog` `/login` `/my-list` `/sitemap.xml` `/robots.txt`),
> `/api/health` + `/api/dramas` **200**. `canonical` & `og:url` → `https://layarindo.online`.
> **Sitemap: 674 tautan `.online`, NOL `.com`.** Video drama tetap jalan (**206**, `video/mp4`).
>
> 🔒 **Pengecualian `/api/*` TERBUKTI bekerja di produksi:** `layarindo.com/api/dramas` dan
> `/api/health` membalas **200 tanpa redirect**. Ini bukan detail sepele — webhook Playly,
> robot keep-db-awake, dan agent PC backup memanggil alamat lama langsung dan belum tentu
> mengikuti pengalihan. Kalau suatu hari pengecualian ini hilang, ketiganya mati SENYAP.

**Pemicu:** atasan owner lewat chat — *"untuk domain layarindo.online tolong di aktifkan tampilan
jadi web movie donk, karna yang layarindo.com itu mau di jadikan shorlink"*.

### Status kedua domain (RDAP + nslookup + curl, 2026-11-30)

| | `layarindo.com` | `layarindo.online` |
|---|---|---|
| Terdaftar | 24 Nov 2026 | **27 Nov 2026** (3 hari lalu) |
| Registrar | Dynadot | Dynadot |
| Nameserver | **Cloudflare** | 🟡 **Dynadot bawaan** (`ns1`/`ns2.dyna-ns.net`) |
| Mengarah ke | Railway (situs film) | `185.53.179.149` — server parkir (Team Internet, Jerman) |
| Dibuka | **200** | 🔴 **410 Gone** (`PC410NAML1`) |

Domain `.online` **sudah sah dibeli & aktif**, isinya masih kosong. Yang kurang: nameserver pindah
ke Cloudflare, lalu didaftarkan sebagai custom domain di Railway.

⭐ **Nilai env produksi terjawab dari luar:** `NEXT_PUBLIC_SITE_URL` = `https://layarindo.com`
(buktinya `www.layarindo.com` **dan** alamat Railway sama-sama **308** ke `https://layarindo.com/`).
Catatan lama yang bilang *"env sengaja tetap alamat Railway"* (`5bec168`) **sudah usang** — jangan
dipakai lagi sebagai dasar keputusan.

⭐ **SEO: ongkos pindah jauh lebih kecil dari dugaan.** `layarindo.com` sendiri **baru 6 hari**,
jadi praktis belum punya peringkat untuk dirugikan. Kalau jadi pindah, **sekarang waktu
termurah** — menunda menaikkan ongkosnya, bukan menurunkan.

### 🔴 Koreksi atas kekhawatiran yang sempat disampaikan ke owner

Sempat disampaikan bahwa aturan di `next.config.ts` akan *"melempar pengunjung situs film ke
shortlink"*. **Itu KELIRU**, sudah diperiksa ulang di kodenya: `pengalihanDomainLama()`
mengalihkan host lama **MENUJU** `NEXT_PUBLIC_SITE_URL`, bukan sebaliknya.

Bahaya yang **nyata** ada di tempat lain dan lebih senyap: `DEFAULT_SITE_URL` (`lib/site.ts:26`)
masih `https://layarindo.com`. Sesudah `.com` jadi shortlink, nilai cadangan itu berhenti
menunjuk "alamat lama kita" dan mulai menunjuk **situs milik orang lain** — kalau env hilang/salah
ketik, canonical + sitemap + robots.txt + preview share menyerahkan situs ini ke shortlink tanpa
gejala apa pun. Sudah ditandai 🚨 di komentarnya; **wajib diubah di commit yang SAMA** dengan
saat env dipindah.

### Yang dikerjakan

| Berkas | Perubahan |
|---|---|
| `lib/pengalihan-domain.ts` | **BARU** — `ALAMAT_LAMA` + `pengalihanDomainLama()` dipindah keluar dari `next.config.ts` supaya **bisa diuji** (sebelumnya **nol penjaga** untuk logika yang mengalihkan SELURUH pengunjung) |
| `next.config.ts` | mengimpor dari lib, mengoper `process.env.NEXT_PUBLIC_SITE_URL` (fungsi jadi MURNI) |
| `ALAMAT_LAMA` | ditambah `layarindo.com`, `layarindo.online`, `www.layarindo.online` |
| `lib/site.ts` | peringatan 🚨 bom waktu di atas `DEFAULT_SITE_URL` (komentar saja) |
| `tests/pengalihan-domain.test.ts` | **BARU** — 12 tes |

**Kenapa aman dipasang sekarang:** host yang **sedang** jadi alamat resmi otomatis disaring keluar
(`filter(host => host !== hostResmi)`), jadi selama env masih `.com`, `layarindo.com` **tidak**
mengalihkan dirinya sendiri. Begitu owner mengubah satu variabel, seluruh alamat lama langsung
menunjuk ke alamat baru — **tanpa sentuh kode lagi**.

### Bukti

- ✅ **Gerbang LOLOS 5/5** — build · `tsc` 0 error · **218 berkas / 3.067 tes** · nol berkas rahasia.
- ✅ **Uji-balik:** `layarindo.com` dicabut dari daftar → **1 merah**; dipulihkan **identik**
  (md5 `bd486a39b53eae27278cdef6396ad676`).
- ✅ **Rantai PENUH dibuktikan, bukan cuma fungsi lib-nya.** `next.config.ts` dimuat sungguhan
  lewat jiti dengan env disetel → **9 pemeriksaan otomatis lolos**:
  env `.com` → 4 pengalihan, `layarindo.com` **tidak** mengalihkan dirinya, `www` + Railway tetap
  jalan · env `.online` → semua termasuk `layarindo.com` menunjuk ke `.online` · env kosong → nol ·
  `/api/` tetap dikecualikan di semua aturan.
- 🪴 **Jangan salah baca `routes-manifest.json`:** build lokal menghasilkan **0** pengalihan host,
  dan itu BENAR — `.env.local` memang tidak punya `NEXT_PUBLIC_SITE_URL`. Jangan disimpulkan
  sebagai "aturannya hilang".

### 🔎 Yang akan terlihat di antara langkah 3 dan 4 — jangan dikira gagal

Begitu Railway menerima `layarindo.online` tapi env belum diubah, membuka `layarindo.online` akan
**308 ke `layarindo.com`**. Itu benar & disengaja, dan justru **bukti langkah 3 berhasil** —
sebelumnya `.online` membalas `410 Gone` dari server parkir.

### ❓ Tiga hal yang HARUS diputuskan owner sebelum mulai

1. **Shortlink-nya pakai layanan apa?** Kalau DNS `layarindo.com` dialihkan ke layanan shortlink,
   permintaannya **tak pernah sampai ke server kita** — jadi 308 `.com` → `.online` tidak pernah
   berjalan dan nilai SEO `.com` **hilang**, bukan berpindah.
   **Saran: biarkan `.com` tetap menunjuk Railway ±1 bulan** supaya Google sempat membaca 308-nya.
2. Apakah `www.layarindo.online` dipakai? (sudah diurus — otomatis dialihkan ke versi tanpa `www`)
3. E-mail di domain `.com` (kalau ada) ikut terpengaruh saat DNS diubah — belum diperiksa.

⚠️ **308 DISIMPAN BROWSER** — sesudah `.com` mengalihkan ke `.online`, pengunjung yang terlanjur
dialihkan tetap dialihkan sampai cache browsernya habis, walau aturannya dicabut. Langkah 4 sulit
ditarik kembali.

Langkah 1–7 lengkap + urutan yang tak boleh dibalik:
`docs/lintasai/rencana/2026-11-30-pindah-domain-ke-layarindo-online.md`

---

## 2026-11-30 (ke-4) — ☁️ Video drama bisa lepas dari PC owner: Cloudflare R2 + PC jadi cadangan

> ⏸️ **STATUS: DITAHAN OWNER 2026-11-30** (*"push dan rilis 1. Pindah domain, yang nomor 2
> tidak usah"*). Kode R2 **TIDAK ikut** rilis `c152534` — ia masih ada sebagai perubahan
> belum-ter-commit di komputer owner, **BUKAN di repo**. Sesi berikutnya: jangan heran kalau
> `lib/r2.ts` & `lib/video-sumber.ts` tidak ditemukan lewat `git log`; cek `git status` dulu.
>
> 📄 **Yang IKUT ke repo di `c152534` hanya DOKUMENnya** (`docs/panduan-r2-owner.md` +
> rencananya), supaya rujukan dari catatan ini tidak putus. Kode, tes, skrip unggah, dan
> `@aws-sdk` di `package.json` semuanya tertinggal di luar repo.
>
> ⭐ **Cara merilisnya nanti:** `git stash` sudah di-pop, jadi berkasnya ada di working tree.
> Jalankan `npm run gerbang` ULANG sebelum commit — gerbang 5/5 yang tercatat di bawah diukur
> saat kode domain masih bercampur, jadi bukan bukti untuk commit R2 yang berdiri sendiri.
>
> Pekerjaan ini tetap **belum berguna sampai owner menjalankan bagiannya** — lihat
> "Giliran owner" di bawah.

**Pemicu (owner):** *"tolong kamu sambungkan drama china biar tetap online seperti nomor 2
walaupun PC saya mati"*. "Nomor 2" = film Playly, yang memang tetap jalan saat PC mati.

### Masalahnya, diukur bukan ditebak

Byte video drama mengalir **langsung dari PC owner** lewat Cloudflare quick tunnel. Diukur dari
produksi 2026-11-30: `/api/video-url` memulangkan
`https://fundamentals-evaluating-scsi-boats.trycloudflare.com/<id>/1.mp4`, dan menariknya memberi
**206 · video/mp4 · 0,87 dtk** (tunnel hidup saat diukur). Film Playly menunjuk ke penyimpanan
mitra — **tidak** lewat PC. Itulah kenapa PC mati hanya membunuh drama.

**Ukuran yang harus dipindah:** 40 judul · **2.494 episode** · **36–57 GB**
(39 episode disampel lewat tunnel: 9,5–289 MB, nilai tengah 14,7 MB).

🔴 **Video TIDAK ADA di mesin kerja ini** — 5 lokasi dicek, nihil. Folder aslinya
`C:\Users\USER\Downloads\video` di PC owner (start-video-services.ps1:39). Karena itu unggahan
**wajib** dijalankan owner di PC-nya; AI tidak bisa menggantikannya.

### Keputusan owner (popup, 3 pertanyaan)

1. **Cloudflare R2** — $0,015/GB-bulan, 10 GB pertama gratis, **egress GRATIS** (diverifikasi di
   halaman harga resmi). ~50 GB ≈ **$0,60/bulan**. Egress gratis itu alasan utamanya: tagihan tidak
   ikut naik saat situs ramai. Akun Cloudflare owner **sudah ada** (`layarindo.com` menjawab
   `Server: cloudflare`).
2. **Bertahap** — 10 drama dulu, dibuktikan dengan PC dimatikan, sisanya menyusul.
3. **PC tetap cadangan** — R2 dulu, tunnel belakangan. Nol drama mati selama masa pindahan.

### Yang dikerjakan

| Berkas | Isi |
|---|---|
| `lib/r2.ts` | BARU — klien R2, `r2Aktif()`, `adaDiR2()` (HeadObject + cache 10 mnt/1 mnt), `presignR2()` |
| `lib/video-sumber.ts` | BARU — **satu** pemutus sumber untuk ketiga route |
| `app/api/video-url` `teaser` `download` | masing-masing berhenti merakit alamat sendiri |
| `lib/video.ts` | `namaBerkasVideo(ep,res)` dipisah dari `videoSrc` — aturan nama berkas kini di satu tempat |
| `pc-backup-agent/unggah-ke-r2.ps1` | BARU — skrip unggah (rclone, bisa dilanjutkan, punya `-CekSaja`) |
| `docs/panduan-r2-owner.md` | BARU — langkah A–G yang owner kerjakan sendiri |
| `tests/video-sumber.test.ts` | BARU — 12 tes |

**Kenapa presigned URL, bukan bucket publik:** alamat tanpa tanda tangan = episode berbayar bisa
ditonton siapa pun yang tahu alamatnya — persis kebocoran yang ditutup 2026-10-27. **Kenapa bukan
Cloudflare Worker:** menambah titik rusak baru, dan jatah gratisnya 100.000 request/hari sementara
satu pemutaran memicu banyak Range request.

### Bukti

- ✅ **Gerbang LOLOS 5/5** — build · `tsc` 0 error · **217 berkas / 3.055 tes** · nol berkas rahasia.
- ✅ **Hitungan klop:** 3.039 (catatan `ace893d`) + 4 (`67489ad`) + 12 (baru) = **3.055**. Nol tes hilang.
- ✅ **Uji-balik 2 titik:** cabang R2 dimatikan → **4 merah**; pagar jatuh-ke-tunnel dilepas → **1 merah**.
  Berkas dipulihkan **identik** (md5 `1d2006eb3a0f48ecdd34a15a5cc277d1`, diff kosong).
- ✅ **9 penjaga lama tetap hijau** (115 tes): video-url · teaser · download · signature ·
  signature-cocok · video-base-baca · video · paywall-route-gate · download-button.
- ✅ **Kredensial tertutup git** — `git check-ignore` membuktikan `pc-backup-agent/.env.r2` ditangkap
  pola `.env*` (.gitignore:92).
- ✅ **`npm audit --omit=dev`:** AWS SDK **tidak** menambah kerentanan (2 temuan produksi yang ada
  berasal dari `tailwind/postcss`, sudah ada sebelum hari ini).

🔴 **YANG BELUM TERBUKTI, jangan diteruskan sebagai fakta:** presign ke bucket R2 **sungguhan**
belum pernah dijalankan — AI tidak punya akun/kredensial R2. Yang terbukti hanya logikanya (lewat
mock) dan bahwa perilaku **tanpa** R2 identik dengan sekarang.

### 🪴 Jebakan yang menipu hari ini — catat, mahal diulang

**Skrip `.ps1` WAJIB ASCII murni.** `unggah-ke-r2.ps1` ditulis dengan em-dash (`—`) di komentar dan
PowerShell menolaknya dengan **5 error sintaks yang menunjuk ke baris yang SAMA SEKALI tidak
bersalah** (baris 199 `Unexpected token 'MB'`, padahal `MB` ada di dalam string). Sebabnya: berkas
UTF-8 **tanpa BOM** dibaca PowerShell 5.1 sebagai ANSI, sehingga em-dash (3 byte) pecah jadi 3
karakter — salah satunya `”`, yang **diperlakukan PowerShell sebagai tanda kutip pembuka**. Satu
komentar membuka string yang tak pernah tertutup, dan error muncul 10 baris kemudian.
Cara menemukannya: `Parser::ParseFile` lalu cari token string yang `EndLineNumber > StartLineNumber`.
Pola yang benar sudah ada di repo — `penjaga-berkas.ps1` nol non-ASCII. `start-video-services.ps1`
punya 4 non-ASCII tapi kebetulan selamat; **jangan dijadikan contoh.**

### 👤 Giliran owner — tanpa ini pekerjaan di atas nol guna

Langkah A–G lengkap ada di `docs/panduan-r2-owner.md`. Ringkasnya: buat bucket `dramaapp-video` →
buat API token **Object Read & Write** → isi 4 env di Railway (`R2_ACCOUNT_ID`, `R2_ACCESS_KEY_ID`,
`R2_SECRET_ACCESS_KEY`, `R2_BUCKET`) → pasang rclone di PC → buat `pc-backup-agent/.env.r2` →
`.\unggah-ke-r2.ps1 -Sepuluh` → **matikan PC, lalu putar drama dari HP pakai data seluler.**

✅ **Aman dirilis lebih dulu:** selama 4 env itu kosong, `r2Aktif()` false dan perilaku situs
**persis seperti sekarang**, nol latensi tambahan. Jadi urutan AGENTS.local.md #3 (DB/env dulu)
tidak mengikat di sini — tidak ada SQL, dan env-nya opsional.

### Sisa yang sengaja ditinggal

- `/api/subtitle` belum ikut ke R2 (berkas `.vtt` berukuran kilobyte, jalurnya berbeda).
- Unggah otomatis untuk drama BARU belum ada — sekarang manual lewat skrip.
- 2 kerentanan `npm audit` produksi dari `tailwind/postcss` — **temuan terpisah**, belum disentuh
  karena `npm audit fix` menggeser versi paket lain di tengah pekerjaan ini.

Rencana + pre-mortem: `docs/lintasai/rencana/2026-11-30-video-drama-ke-cloudflare-r2.md`

---

## 2026-11-30 (ke-3) — 👥 Tombol "Nonton Bareng" naik ke bawah pemutar ✅ TAYANG `67489ad`

Owner (dengan tangkapan layar beranda): *"begitu klik nonton bareng seharusnya langsung ke list
film lalu pilih film dan langsung ada tulisan nonton bareng tidak perlu klik/scroll lagi"*.

**Langkah pertama ternyata SUDAH benar** — tombol "NONTON BARENG" di beranda memang sudah menuju
`/film` (diperiksa di HTML produksi: `href="/film"`). Yang rusak langkah SESUDAH memilih film.

🔍 **Diukur, bukan ditebak** — halaman film produksi dipotret lewat Chrome headless:
- **Layar 1570x730** (ukuran layar owner): tombol "Nonton Bareng" jatuh di **±924px**, sementara
  layar berhenti di **730px**. Bahkan tombol **DOWNLOAD** pun masih di bawah lipatan — yang
  terlihat cuma pemutar + judul film.
- **HP 393px: jauh lebih parah.** Di layar sempit panel "Film Terkait" turun ke bawah pemutar,
  jadi SELURUH kotak keterangan (judul, Download, Report, Nonton Bareng) terdorong ke bawah
  seluruh daftar film terkait.

**Perbaikan:** `TombolNobar` dipindah dari kotak keterangan bawah (baris ketiga, sesudah
Download/Bagikan/Simpan lalu Report/Live Chat) ke **dalam kolom pemutar, menempel di bawah video**.
⚠️ **Kenapa posisi itu, bukan sekadar "dinaikkan satu baris":** menaikkannya ke baris "Kembali ke
beranda" membuat desktop lolos tapi **HP tetap gagal** — yang mendorongnya di HP adalah panel Film
Terkait, bukan urutan tombol. Hanya di dalam kolom pemutar ia terlihat tanpa scroll di KEDUA
ukuran.

**Warna ikut diubah, dan itu wajib bukan selera:** tombol kini duduk di atas bingkai **hitam**,
bukan kotak putih. Gaya lama (`text-rose-700`, panel `bg-zinc-50`) praktis tak terbaca di sana —
tombol yang sengaja dipindah agar terlihat justru kembali tak terlihat, dengan cara berbeda.
Sekarang solid `bg-rose-600` + teks putih, form isi-nama bergaya gelap, pesan galat `rose-300`.

**Penjaga baru:** tests/nobar-posisi-tombol.test.ts (4 tes) — tombol digambar TEPAT SEKALI (bukan
dua setelah dipindah), posisinya SESUDAH `<PlaylyPlayer>` tapi SEBELUM "Kembali ke beranda",
gerbang `nobarAktif()` tidak ikut hilang, dan gaya latar-terang tidak kembali. **Diuji-balik:**
tombol kedua disisipkan → tes **MERAH** di baris yang tepat, lalu dipulihkan.

🪤 **Tes flaky muncul lagi — dan prosedurnya bekerja.** Gerbang pertama BERHENTI di langkah 4:
`tests/jeda-koin-iklan.test.ts` merah, durasi **5010ms** (pola timeout, bukan salah hasil).
Berkas itu salah satu dari tiga flaky yang sudah tercatat 2026-11-29. Prosedur ditaati: **tidak
push** → berkas dijalankan sendirian → **7 lolos** → seluruh suite diulang **tanpa mengubah satu
baris** (`git status` identik) → **3043 lolos / 216 berkas** → gerbang diulang dari awal →
**LOLOS 5/5**. Penyebab akarnya (isolasi env antar berkas tes) masih menunggu keputusan owner.

⚠️ **TIDAK bisa diverifikasi secara visual di komputer ini.** Kunci Playly hanya ada di hosting,
jadi lokal nol film dan `/tonton/<id>` tak bisa dibuka. Yang sudah dibuktikan: struktur (tes),
build, tipe, dan seluruh suite. **Tampilan akhirnya baru bisa dilihat sesudah tayang** — itu akan
dipotret ulang di layar desktop DAN HP sesudah rilis.

✅ **DIRILIS `67489ad` & TERVERIFIKASI DENGAN MATA** (owner: *"boleh"*). Gerbang **LOLOS 5/5** →
cermin → produksi. Tayang ~45 detik sesudah push.

🎯 **Dipotret ulang di situs sungguhan sesudah tayang, dua ukuran layar:**
- **Desktop 1570x730** — tombol merah "Nonton Bareng" tergambar tepat di bawah pemutar, **di
  dalam layar**, tanpa scroll sama sekali (sebelumnya ±924px, di luar layar).
- **HP 393x852** — tombol tergambar **sebelum** "FILM TERKAIT", bukan sesudah seluruh daftar itu.
- Empat alamat + halaman film tetap **200** selama deploy berlangsung.

⚠️ **BATAS JUJUR — yang terbukti itu TAMPILAN, bukan pembuatan Room.** Yang diukur: tombolnya ada,
terlihat tanpa menggulir, dan terbaca di atas bingkai hitam. Membuat Room sungguhan TIDAK diuji —
itu menulis data nyata ke server nobar. Logikanya memang tidak disentuh (yang berubah cuma posisi
JSX + `className`), tapi "tidak disentuh" bukan "sudah dibuktikan". Kalau owner ingin yakin:
klik tombolnya di situs, isi nama, lalu lihat apakah pindah ke halaman Room.

🪤 **Prosedur gerbang yang nyaris terlewat — catat supaya tidak terulang.** Gerbang pertama
dijalankan SEBELUM `git commit`, jadi langkah 5 (periksa berkas rahasia di antrean push) cuma
melihat **"0 berkas"** — hijau tanpa memeriksa apa pun. Gerbang diulang SESUDAH commit dan baru
berbunyi **"4 berkas di antrean push, nol di antaranya berkas rahasia"**. **Urutan benar:
commit DULU, baru `npm run gerbang`** — kalau tidak, pemeriksa rahasianya kosong melompong dan
rasa amannya palsu.

---

## 2026-11-30 — 🎬 Paragraf "Tentang Layarindo" di kaki situs: dari drama ke FILM

Owner (dengan tangkapan layar kaki situs): *"tentang layarindo masih menampilkan drama, kamu ganti
dengan Nonton Film Online Subtitle Indonesia dan kamu tambahkan lagi dengan kata kata yang pas
karena sekarang layarindo cenderung ke film"*.

**Yang diubah — satu berkas:** app/components/beranda/FooterSitus.tsx. Kalimat lama
(*"katalog nonton drama China dan film sub Indo…"*) diganti, dan sekalian **ditarik keluar dari
markup jadi konstanta `TENTANG_SITUS`** — mengikuti pola yang sudah dipakai berkas yang sama
(`TAHUN_RILIS`, `TAUTAN_JELAJAHI`), supaya ada tempat mencatat KENAPA kalimatnya berbunyi begitu.

Bunyi barunya: *"Layarindo adalah tempat Nonton Film Online Subtitle Indonesia — gratis, langsung
diputar di HP maupun komputer, tanpa aplikasi tambahan. Koleksinya mulai dari film layar lebar,
film pendek, sampai serial dan drama yang masih berjalan: aksi, romantis, horor, komedi, dan genre
lainnya. Semua dilengkapi pencarian dan penyaring genre di satu tempat."*

**Dua keputusan yang sengaja diambil, jangan dibalik tanpa alasan:**
- Frasa **"Nonton Film Online Subtitle Indonesia" ditulis UTUH apa adanya**, bukan diperhalus jadi
  kalimat yang lebih enak dibaca. Itu rangkaian kata yang diketik orang di mesin pencari —
  memparafrasekannya membuang gunanya.
- **Drama & serial TETAP disebut**, tidak dihapus. Katalognya memang masih memuat keduanya, dan
  kolom "Series Update" tepat di sebelah paragraf itu mengantar ke sana. Kalimat yang menjanjikan
  "cuma film" akan berbohong pada pengunjung yang mendarat di tab Series.

**Yang TIDAK tersenggol:** kaki situs halaman **/film** punya teksnya sendiri lewat prop `tentang`
(app/components/film/KakiFilm.tsx) — paragraf ini hanya dipakai halaman yang tidak mengirim
keterangan sendiri, yaitu landing `/` dan katalog.

**Bukti (bukan "harusnya jalan"):** tes `npx vitest run tests/footer-situs.test.ts
tests/genre-label.test.ts tests/komentar-lengkap.test.ts` → **37 lolos**; `npx tsc --noEmit` →
**exit 0** (dijalankan tanpa pipa, jadi angkanya memang milik tsc). Ditambah **penjaga permanen
baru** di tests/footer-situs.test.ts: *"kolom Tentang menjual film, bukan lagi dibuka sebagai
katalog drama"* — memastikan frasa kunci ADA dan kalimat lama TIDAK kembali. Penjaga itu
**diuji-balik**: frasanya dirusak sementara → tes **MERAH**, lalu dikembalikan dan dicocokkan
**md5 byte-per-byte** (`f147c128…`) untuk membuktikan nol sisa kerusakan.

🪤 **Jebakan kecil yang terbukti hari ini:** `sed -i` di mesin ini menulis ulang berkas dengan akhir
baris **LF**, padahal salinan kerja repo ini banyak yang **CRLF** — md5 langsung berubah walau isi
teksnya sama persis. Diff git tetap bersih (git menyimpan LF), tapi kalau sedang memverifikasi
dengan checksum, perbedaan itu akan terlihat seperti kerusakan yang sebenarnya tidak ada.

**BELUM dirilis** — menunggu izin owner (`git push` ke `origin main` = tombol rilis). Gerbang
pra-rilis `npm run gerbang` belum dijalankan.

**Sisa teks SEO** yang dulu tercatat di sini sebagai "belum dikerjakan" **SUDAH dikerjakan** pada
hari yang sama — owner menjawab *"kerjakan"*. Lihat seksi berikutnya.

---

## 2026-11-30 (lanjutan) — 🔍 Identitas situs di Google digeser dari "drama China" ke FILM

Owner: *"kerjakan"* (menjawab tawaran di akhir putaran sebelumnya). Lanjutan langsung dari kaki
situs: paragraf footer saja tidak menggeser apa yang Google **tampilkan** tentang situs ini.

⚠️ **Sapuan menemukan LEBIH BANYAK dari enam tempat yang sempat saya sebut ke owner** — termasuk
dua yang justru paling berpengaruh dan sebelumnya terlewat: **judul situs di hasil Google**
(app/layout.tsx `title.default`) dan **`<h1>` tersembunyi** di halaman depan (app/page.tsx). Pelajarannya:
daftar yang disusun dari ingatan satu putaran sebelumnya itu tebakan — `grep` dulu sebelum
menjanjikan jumlah berkas ke owner.

**Tujuh berkas diubah** (semua teks yang sampai ke publik):
| Berkas | Dari | Jadi |
|---|---|---|
| app/layout.tsx | judul+deskripsi "Nonton Drama China Sub Indo Gratis" | "Nonton Film Online Subtitle Indonesia Gratis" |
| app/page.tsx | `<h1>` "Nonton Drama China Sub Indo Gratis" | frasa film |
| app/beranda/page.tsx | "Beranda — Nonton Drama China Terbaru" | "Beranda — Film & Serial Terbaru Sub Indo" |
| app/discover/page.tsx | "Jelajahi Drama China" | "Jelajahi Film & Serial" |
| app/opengraph-image.tsx | alt + teks gambar "Drama China Sub Indo" | "Film Online Subtitle Indonesia" |
| app/components/AdBanner.tsx | "Nonton ratusan drama China" | "Nonton ratusan film & serial" |
| app/shorts/page.tsx | "Cuplikan Drama China Pendek" | "Cuplikan Video Pendek" (NETRAL) |

**Empat keputusan yang sengaja diambil — jangan dibalik tanpa membaca alasannya:**

1. **`/shorts` TIDAK ikut diklaim film.** Isinya `homeCatalogRows` dari katalog Supabase —
   cuplikan pendek, sebagian besar bukan film layar lebar. Kata "Drama China" dilepas (supaya
   situs tak dipaku ke pencarian itu) **tanpa** diganti klaim baru yang belum tentu benar.
   Pengunjung Google yang mendarat di halaman berisi hal lain = kerugian, bukan kemenangan SEO.
2. **Serial & drama tetap disebut** di deskripsi situs dan kaki situs. Katalognya memang masih
   memuat keduanya. Deskripsi yang menjanjikan "cuma film" membuat pengunjung merasa tertipu
   begitu membuka tab Series.
3. **Judul & deskripsi situs dijadikan konstanta** `JUDUL_SITUS` + `DESKRIPSI_SITUS` di
   app/layout.tsx. Sebelumnya kalimat yang sama ditulis ULANG di `title` dan di `openGraph` — dua
   salinan satu kalimat pasti melenceng begitu salah satunya disunting, dan melencengnya nol
   gejala: Google dan WhatsApp sekadar membaca dua pesan berbeda tentang situs yang sama.
4. **Label menu "Dracin"** (lib/nav-katalog.ts:197) **TIDAK diubah** — itu penyaring negara yang
   benar-benar berfungsi, bukan kalimat pemasaran. Mengubahnya akan merusak fitur.

**Bukti:** `npm run build` → **exit 0**; `npx tsc --noEmit` → **exit 0** (dijalankan SESUDAH build,
urutan wajib); `npm test` → **3039 tes / 215 berkas, exit 0**. Ketiganya tanpa pipa, jadi angka
exit-nya memang milik perintahnya sendiri. ⚠️ `.next` **tidak** dihapus lebih dulu (beda dari
`npm run gerbang`): mesin ini dipakai banyak penyewa dan command-line proses node tak terbaca, jadi
tak bisa dipastikan ada/tidaknya `next dev` yang sedang memakai folder itu.

**Penjaga permanen baru:** tests/seo-identitas-film.test.ts (12 tes) — memeriksa ketujuh berkas
publik tak lagi memuat "drama China" (komentar kode **dikecualikan**, supaya catatan sejarah justru
boleh ada), frasa kunci hadir, konstanta tidak kembali jadi dua salinan, dan **dua pagar arah
sebaliknya**: kata "serial" tidak boleh hilang dari kaki situs, dan `/shorts` tidak boleh ikut
mengklaim film. **Diuji-balik**: judul `/discover` dikembalikan sementara ke "Drama China" → tes
**MERAH** di baris yang tepat, lalu dipulihkan.

🪤 **Peringatan untuk sesi berikutnya — jangan salah menyimpulkan "gagal".** Mengubah teks ini
**tidak** langsung mengubah hasil pencarian Google; perayapan ulang butuh hari sampai minggu.
Yang bisa dibuktikan segera cuma HTML-nya (`curl -s <situs> | grep -i "<title>"`). Kalau owner
melapor *"di Google masih drama"* beberapa hari lagi, **jangan** bongkar kodenya — periksa dulu
HTML-nya; kalau HTML sudah benar, yang kurang itu waktu, bukan perbaikan.

✅ **SUDAH DIRILIS & TERVERIFIKASI TAYANG — `ace893d`.** Owner: *"jalankan gerbang pra-rilis lalu
kirim ke produksi"*. Urutan ditaati: gerbang **LOLOS 5/5** → `git push dramaku main` (cermin) →
`git push origin main` (tombol rilis). Kaki situs + teks SEO tayang bersamaan dalam satu commit,
`7099a8b..ace893d`, 10 berkas.

🎯 **Diverifikasi di situs SUNGGUHAN sesudah tayang, bukan cuma "push sukses"** (muncul ~45 detik
sesudah push):
- Judul `/` → `Layarindo — Nonton Film Online Subtitle Indonesia Gratis`
- Judul `/beranda` → `Beranda — Film & Serial Terbaru Sub Indo` · `/discover` → `Jelajahi Film &
  Serial` · `/shorts` → `Shorts — Cuplikan Video Pendek`
- `<h1>` halaman depan + paragraf kaki situs sudah berbunyi film
- `og:title` & `og:description` (teks preview share WhatsApp/FB) ikut berganti
- **Nol** kemunculan "drama china" tersisa di HTML halaman depan
- Delapan alamat → semua **200**: `/` `/film` `/discover` `/beranda` `/shorts` `/api/dramas`
  `/my-list` `/login`. Diperiksa juga SELAMA deploy berlangsung — nol halaman jatuh.

**Rollback 1 baris** kalau kelak perlu: `git revert ace893d && git push origin main`. Aman penuh —
murni perubahan teks, nol migrasi SQL dan nol env baru, jadi owner tak perlu menyentuh panel
hosting.

---

## 2026-11-29 (malam, ke-2) — 🔗 Branch rekan `fix/tombol-unduh-tab-diblokir` ditarik & diperiksa

Owner: *"tarik branch yusup kerjakan — Branch: fix/tombol-unduh-tab-diblokir, Commit: 05e14ec"*.
Ditarik dari remote `dramaku`, digabung ke `main` lokal sebagai **merge commit** (gaya yang sama
dengan branch rekan sebelumnya). ✅ **SUDAH di-push & TAYANG** (`e32004c`).

### Apa yang diperbaiki

Penonton melapor: di popup **"Pilih provider download"**, tak satu pun tombol (Google Share ·
Telegram · Mega · Playly) terbuka di Chrome/Edge komputer — hanya muncul notifikasi kecil
**"Pop-up diblokir"**.

**Kodenya tidak rusak.** Tiap tombol membuka link di tab baru (`<a target="_blank">`), dan browser
penonton itu **menolak semua tab baru dari layarindo.com**. Di Chrome bersih kelima tombol terbukti
membuka tab baru ke URL yang benar — itulah sebabnya masalah ini tak terlihat dari sisi kita.

Perbaikan: klik kiri lewat **`bukaTautanLuar`** (`lib/buka-tautan-luar.ts`, baru) — coba tab baru,
kalau browser menolak buka **di tab yang sama**. Navigasi di tab sendiri tidak pernah diblokir
pemblokir pop-up, jadi penonton tetap sampai ke filmnya alih-alih "diam tanpa penjelasan". Kalau
tidak diblokir, perilakunya **sama persis seperti sebelumnya**.

Popup ini dipakai **tiga** halaman lewat `InfoVideoPlayly`: `/tonton/[id]`, grid `/film`, dan baris
Playly di `/discover` — ketiganya ikut terperbaiki.

### ✅ Gerbang manual — dikerjakan sendiri, bukan menerima laporan rekan

Robot `ai-review.yml` **tidak jalan** untuk kerja rekan (berkas itu sengaja melewati PR dari repo
lain), jadi pemeriksaan ini penggantinya:

| Yang diperiksa | Hasil |
|---|---|
| Branch tertinggal jauh dari `main`? | **Tidak** — berbasis `e6a3578` (rilis hari ini); nol bentrok |
| Berkas serah-terima ada? (AGENTS.local.md #1) | ✅ `docs/serah-terima/2026-11-29-tombol-unduh-tab-diblokir.md` |
| Keamanan: jalan cadangan `location.assign` membuka lubang? | **Tidak** — alamat provider sudah WAJIB `https://` dan menolak `javascript:`/`data:` (`lib/playly-unduhan.ts:145`) |
| Tabnabbing | ✅ `opener` diputus manual sesudah tab dibuka |
| Perilaku lama rusak? | **Tidak** — hanya klik kiri tanpa modifier yang diambil alih; Ctrl+klik, klik tengah, klik kanan tetap bawaan, dan `href`/`target`/`rel` tetap dipasang (tanpa JavaScript pun jalan) |
| SQL migrasi / env baru | **Tidak ada** keduanya |

`npm run gerbang` **LOLOS 5/5** di komputer owner: build · `tsc` **0 error** · **3026 tes / 214
berkas** · nol berkas rahasia.

🔢 **Hitungan tes klop:** 3021 (main kita sebelum merge) + 5 tes baru rekan (3 di
`buka-tautan-luar` + 2 di `playly-modal-provider`) = **3026**. Nol tes hilang.
⚠️ Rekan melaporkan **3029** di komputernya — selisih 3 itu dari folder `app/coba-pemutar/` yang
belum di-commit di sana dan memang **tidak ikut** branch ini. Bukan tes yang hilang.

**Uji-balik 2 titik** (rusak sengaja, pastikan penjaganya bisa merah, lalu pulihkan):

- pemutus `opener` dimatikan → **2 tes merah** (unit + komponen)
- `window.open` dipaksa selalu gagal → **2 tes merah**
- berkas dipulihkan dan dibandingkan **identik** dengan aslinya

### 🔴 Temuan rekan yang BELUM saya verifikasi sendiri

Rekan melaporkan **323 dari 324 link Google Drive di katalog TERKUNCI** di pengaturan berbagi Drive,
sehingga penonton dibawa ke halaman login Google. Ia menyarankan pemilik berkas mengubah akses ke
*"Siapa saja yang memiliki link — Pelihat"*.

**Saya mencoba membuktikannya sendiri dan GAGAL lewat jalur publik:**
`/api/playly/unduh` cuma memulangkan link Playly sendiri (bukan link provider), dan halaman `/tonton`
yang saya ambil nol link Drive. Membuktikannya butuh menelusuri simpanan `playly:link-unduhan` dari
sisi admin.

⭐ **Statusnya: BELUM TERVERIFIKASI — bukan salah, bukan juga terbukti benar.** Jangan diteruskan
sebagai fakta di catatan berikutnya tanpa mengukurnya dulu.

### ❓ Dua hal yang jadi pekerjaan OWNER, bukan kode

1. **Google Search Console → Abusive Experience Report** untuk layarindo.com. Dugaan rekan: Chrome
   menandai situs ini karena iklan pop-up (`NEXT_PUBLIC_AD_BANNER_HTML` pernah disiapkan untuk
   Adsterra/Monetag), dan penandaan itulah yang memblokir semua tab baru. Kalau benar, perbaikan ini
   **menambal gejalanya** — penandaannya sendiri hanya hilang lewat peninjauan ulang di sana.
2. **`DownloadModal` (popup unduhan DRAMA) TIDAK disentuh.** Polanya sama (`target="_blank"`), jadi
   kemungkinan besar kena masalah yang sama. Rekan sengaja menahannya menunggu keputusan owner.

### 🪤 Catatan proses

Identitas git branch ini **masih ber-author `masradenbagus89-ui <zyyherlambang@gmail.com>`**, bukan
rekan — masalah yang sudah tercatat di AGENTS.local.md #7. Riwayat git tetap tak bisa menjawab
"siapa mengerjakan ini", jadi berkas serah-terima itulah satu-satunya jejak kepengarangan.

---

## 2026-11-29 (malam) — ✅ RILIS `6aacfe9` TERKIRIM, antrean KOSONG

Owner: *"sekarang kamu push bro"*. Urutan AGENTS.local.md §6 ditaati — gerbang → `git push dramaku main`
(cermin, tidak merilis apa pun) → `git push origin main` (**tombol rilis**).

`main` = `origin/main` = `dramaku/main` = **`6aacfe9`**. **10 commit · 15 berkas.**

Push-nya *fast-forward*: diperiksa lebih dulu, **nol** commit di remote yang belum ada di lokal —
jadi tidak ada pekerjaan siapa pun yang tertimpa.

### Yang tayang

**Baris pintasan beranda = 5 chip, semuanya FILM SAJA (`kind=movie`):**

```
Kualitas Terbaik → /discover?sort=rating&rating=7&year=2025-2026&kind=movie
Update Terbaru   → /discover?sort=terbaru&kind=movie
Terpopuler       → /discover?sort=populer&kind=movie
Rekomendasi      → /discover?sort=rating&kind=movie
2026             → /discover?year=2026&kind=movie
```

Nol tombol tab tersisa di beranda — semuanya digantikan chip.

**Seksi badan halaman:** Film Terbaru (film) · Drama Asia (**drama** — satu-satunya tempat dracin) ·
Terpopuler (film) · Rekomendasi (film). Nol judul kembar.

Perjalanan lengkapnya ada di lima seksi `## 2026-11-29` di bawah — termasuk **putaran 1 yang salah
sasaran dan dikembalikan seluruhnya** (seksi beranda sempat dirombak, padahal owner menunjuk baris
chip).

### 🔴 TEMUAN BARU: tiga tes FLAKY — gerbang sempat MERAH PALSU

Gerbang pertama sebelum push berhenti di langkah 4 dengan **3 gagal / 3018 lolos**:

- `tests/admin-bootstrap-default.test.ts`
- `tests/jeda-akun-penonton.test.ts`
- `tests/jeda-koin-iklan.test.ts`

**Ketiganya tidak disentuh commit mana pun hari ini.** Yang diperiksa sebelum menyimpulkan:

| Pemeriksaan | Hasil |
|---|---|
| `git status` | **bersih** — nol berkas berubah |
| HEAD | sama persis (`6aacfe9`) |
| Ketiga berkas dijalankan SENDIRI | **41 tes LOLOS** |
| Seluruh suite diulang, nol baris diubah | **3021/3021 LOLOS** |
| Gerbang diulang | **LOLOS 5/5** |

Jadi penyebabnya **saling-ganggu antar berkas tes saat jalan paralel** — ketiganya membaca env /
saklar fitur — bukan kode yang rusak.

⚠️ **KENAPA INI BERBAHAYA, bukan sekadar gangguan kecil:** gerbang bisa merah palsu, dan dua akibat
buruknya berlawanan arah — sesi berikutnya bisa **membuang waktu memburu kerusakan yang tidak ada**,
atau lebih buruk, mulai **terbiasa mengabaikan gerbang merah**. Yang kedua itu menghapus gunanya
gerbang.

⭐ **CARA BENAR MENGHADAPI GERBANG MERAH (pakai ini, jangan menebak):**
1. **JANGAN push.**
2. Jalankan berkas yang merah **sendirian**.
3. Jalankan **seluruh suite** sekali lagi, tanpa mengubah satu baris pun.
4. Hijau semua pada kode yang sama → **flaky**, catat di sini. Tetap merah → **kode rusak**,
   perbaiki.

**BELUM DIPERBAIKI** — butuh keputusan owner: menyetel isolasi env antar berkas tes di
`vitest.config.ts` (mis. `pool`/`isolate`, atau memaksa ketiga berkas itu jalan berurutan). Jangan
diperbaiki dengan menghapus/melewati tesnya; ketiganya menjaga hal nyata (admin bawaan, jeda akun
penonton, jeda koin & iklan).

### ❓ Dua hal yang masih menunggu keputusan owner

1. **"Terpopuler" tidak punya dasar peringkat untuk film.** Tidak ada data penonton untuk film sama
   sekali — diperiksa di tiga tempat (`PlaylyVideo` tak punya fieldnya; `/api/likes` per `dramaId`
   saja dan menolak id non-drama; nol penghitung tontonan video). Pilihan yang sudah disodorkan:
   biarkan · kembalikan drama khusus chip/seksi itu · cari sumber data penonton film.
2. **Film belum ikut DIURUTKAN di `/discover`.** `saringFilm` cuma menyaring; `sort` hanya mengenai
   katalog drama. Mengubahnya mengenai semua pemakai `/discover` & `/film`, jadi sengaja tidak
   dikerjakan diam-diam.

---

## 2026-11-29 (sore, putaran 5) — 📅 Chip tahun "2026" kembali, kini ANDAL

Owner menandai kotak **kosong** tepat di sebelah chip "Rekomendasi" dan meminta chip "2026" ada di
sana. Sekaligus menyatakan susunan beranda **"sudah oke"**.

### 🔴 Bug yang ketemu saat mengerjakannya: chip itu HILANG-MUNCUL SENDIRI

Chip tahun dulu lahir sebagai **tombol TAB** dari `daftarTab`, yang menambahkan tab tahun hanya
kalau `tahunTerbaru(dramas)` menemukan tahun 4-angka **di katalog DRAMA**.

Saat halaman dibangun, katalog dibaca dari cadangan `data/dramas.json` — dan di sana **nol dari 34**
judul punya tahun. Akibatnya:

- HTML hasil `next build` → **nol** chip tahun;
- 60 detik kemudian (`revalidate = 60`) halaman disegarkan dari database yang tahunnya lengkap →
  chipnya **muncul sendiri**.

Nol error, nol tes merah. Cuma tombol yang kadang ada kadang tidak — dan itu sebabnya owner
melihatnya hilang hari ini padahal kemarin ada.

### Perbaikannya

Tahun dihitung dari sumber yang **sama dengan chip lain**: FILM + drama (`BadanKatalog` →
`rentangTahunTerbaru(sumberTahun, 1)`). Film tahunnya lengkap, jadi chipnya stabil di kedua keadaan.

Tombol tab tahun dilepas lewat `TAB_TANPA_TOMBOL` — tanpa itu, sesudah penyegaran akan ada **DUA**
tombol bertulisan "2026" bersebelahan. ⚠️ Tab "tahun" sendiri tetap hidup di `daftarTab` &
`parseTab`, jadi `/katalog?tab=tahun` tetap mendarat benar.

### Baris pintasan beranda sekarang — 5 chip, semuanya FILM saja

```
Kualitas Terbaik → /discover?sort=rating&rating=7&year=2025-2026&kind=movie
Update Terbaru   → /discover?sort=terbaru&kind=movie
Terpopuler       → /discover?sort=populer&kind=movie
Rekomendasi      → /discover?sort=rating&kind=movie
2026             → /discover?year=2026&kind=movie
```

**Nol tombol tab tersisa** di beranda — semuanya digantikan chip.

Seksi di badan halaman TIDAK berubah: Film Terbaru (film) · Drama Asia (drama) · Terpopuler (film) ·
Rekomendasi (film), **nol judul kembar**.

### ⚠️ Dua penjaga lama yang ikut disesuaikan

Di `tests/baris-tab-sejajar.test.ts`:

1. **"tombolnya tidak tergambar saat disembunyikan"** kini memeriksa **TAUTANNYA** (`?tab=…`), bukan
   teks labelnya. 🪤 Sejak tab tahun ikut disembunyikan, pola `>2026<` mencocoki hal yang sama
   sekali lain: **angka tahun di kartu poster**. Tesnya merah di atas kode yang BENAR — keluarga
   jebakan yang sama dengan yang sudah tiga kali terjadi hari ini: **alat ukurnya yang salah, bukan
   halamannya.**
2. **"tab yang TIDAK disembunyikan tetap tergambar"** DIBALIK jadi **"baris tab beranda kini NOL
   tombol"**. Premisnya ("baris tab kosong = kerusakan senyap") gugur atas keputusan owner: semua
   pintasan pindah ke chip. Barisnya tidak kosong — isinya chip. Arah sebaliknya tetap dijaga tes
   `/katalog` (tanpa daftar sembunyi, SELURUH tombol wajib kembali) dan oleh enam penjaga chip di
   `tests/layarindo-menawarkan.test.ts`.

### Bukti

`npm run gerbang` **LOLOS 5/5**: build · `tsc` **0 error** · **3021 tes / 213 berkas** · nol berkas
rahasia. Diperiksa juga di halaman yang benar-benar tergambar (`next start` port 3100, port lama
yang diminta owner): 5 chip berurutan dengan alamat di atas, **nol** `href="/?tab=`, dan keempat
seksi utuh.

---

## 2026-11-29 (sore, putaran 4) — 🎬 Seksi TERPOPULER di beranda kini berisi FILM, bukan dracin

**Permintaan owner** (tangkapan layar, kotak merah pada **judul seksinya**, bukan chip):
*"yang terpopuler yang saya kasih tanda merah di bawah kamu kasih film2 saja jangan dracin"*.

### Yang dikerjakan (`8cdb180`)

`"terpopuler"` ditambahkan ke `SEKSI_BERISI_FILM` (`lib/tab-katalog.ts`). Isinya otomatis diambil
dari kolam film lewat **`filmSeksiTopBulanIni`** — jendela **KEDUA** kolam.

Fungsi itu **sudah ada** dan sengaja dipertahankan sejak seksi "Top Bulan Ini" dicabut 2026-11-28;
catatan di `URUTAN_SEKSI_BERANDA` waktu itu menulis alasannya persis: *"aturan jendela KEDUA kolam
di dalamnya adalah yang mencegah dua baris film menampilkan judul yang sama"*. Hari ini alasan itu
terbayar — nol baris kode aturan baru.

Jendela kedua dipilih, bukan urut rating, karena dua seksi film lain sudah memakai jendela pertama
(**Film Terbaru**) dan urutan rating (**Rekomendasi**).

**Susunan beranda sekarang:**

| # | Seksi | Isi |
|---|---|---|
| 1 | Film Terbaru | film (jendela 1 kolam) |
| 2 | Drama Asia | **drama** — satu-satunya tempat dracin sekarang |
| 3 | Terpopuler | **film** (jendela 2 kolam) |
| 4 | Rekomendasi | film (urut rating) |

Terbukti di halaman yang benar-benar tergambar: Terpopuler **20 kartu film**, Drama Asia tetap
drama, dan **nol judul kembar** antar keempat seksi.

### 🔴 BATAS JUJUR — baca ini sebelum "memperbaiki" urutan seksi Terpopuler

**Kita TIDAK punya data popularitas untuk film sama sekali.** Diperiksa 2026-11-29 di tiga tempat,
bukan diduga:

1. `PlaylyVideo` (`lib/playly.ts:486`) tidak punya field penonton — Playly memang tidak mengirimnya.
2. `/api/likes` menyimpan like per **`dramaId`** saja, dan sejak audit 2026-10-24 ia **menolak** id
   yang bukan drama.
3. Tidak ada penghitung tontonan video di mana pun di kode.

Artinya: sejak drama keluar dari seksi ini, urutannya **tidak bisa lagi berarti "paling banyak
ditonton"**. Owner sudah diberi tahu dan memilih tetap begini. Alasannya ditulis langsung di
`SEKSI_BERISI_FILM` supaya tidak hilang.

⭐ **Kalau kelak diminta seksi ini benar-benar jadi peringkat, yang harus ditambah lebih dulu adalah
SUMBER DATANYA — bukan urutannya.** Mengurutkannya dengan angka karangan = mengaku menghitung yang
tak pernah dihitung (§2.2).

Sisa yang juga belum beres & sengaja tidak dikerjakan diam-diam: **film belum ikut DIURUTKAN** di
`/discover` (`saringFilm` cuma menyaring) — mengurutkannya mengubah perilaku `/discover` & `/film`
untuk semua pemakai, jadi butuh izin owner.

### Penjaga

Tiga tes baru di `tests/film-seksi.test.ts`: "terpopuler" wajib terdaftar di `SEKSI_BERISI_FILM` ·
seksinya wajib berisi film & **nol** "Drama Katalog" · tidak boleh mengulang judul seksi Film
Terbaru di atasnya.

Satu penjaga lama ikut disesuaikan: `tests/seksi-film-depan.test.ts` dulu menuntut ada seksi LAIN
sesudah "Drama Asia", dengan anggapan "Terpopuler" selalu menyusul. Anggapan itu **gugur** — seksi
film tidak digambar saat kolamnya kosong, jadi Drama Asia sah menjadi yang terakhir.

`npm run gerbang` **LOLOS 5/5**: build · `tsc` **0 error** · **3016 tes / 213 berkas** · nol berkas
rahasia.

---

## 2026-11-29 (sore, putaran 3) — 🎬 Keempat chip beranda kini FILM SAJA, dracin tidak ikut

**Permintaan owner (tangkapan layar, tiga chip dikotaki merah):** *"ketika saya klik update terbaru
dracin nya ga usah kamu masukan, terpopuler, rekomendasi sama dracin nya ga usah kamu masukan juga
cukup film2 saja"*.

### Yang dikerjakan (`70e8be5`)

Penyaring `kind` yang **SUDAH ADA** dipakai, bukan membangun mekanisme baru: `cocokKind`
(`lib/discover.ts`) meloloskan drama hanya bila `kind === "movie"`, dan terukur **nol dari 40**
drama di katalog produksi punya penanda itu → hasilnya persis "film saja". `saringFilm` pun sudah
mengenalnya (hanya `kind: "series"` yang mengosongkan daftar film).

| Chip | dracin ikut SEBELUM | SESUDAH |
|---|---|---|
| Kualitas Terbaik | 4 | **0** (29 film) |
| Update Terbaru | 40 | **0** (634 film) |
| Terpopuler | 40 | **0** (634 film) |
| Rekomendasi | 40 | **0** (634 film) |

Alamat akhir keempatnya (dibaca dari halaman yang benar-benar tergambar):

```
Kualitas Terbaik → /discover?sort=rating&rating=7&year=2025-2026&kind=movie
Update Terbaru   → /discover?sort=terbaru&kind=movie
Terpopuler       → /discover?sort=populer&kind=movie
Rekomendasi      → /discover?sort=rating&kind=movie
```

### "Rekomendasi" pindah dari tombol TAB jadi CHIP

Sebagai tab ia menunjuk `/?tab=rekomendasi` — **tidak pindah halaman**, cuma menaikkan seksi
Rekomendasi ke atas, sementara seksi "Drama Asia" di bawahnya **tetap** memperlihatkan dracin. Dari
layar owner itu terbaca *"sudah diklik, dracin-nya masih ada"*. Sebagai chip ia mendarat di daftar
yang benar-benar film saja.

Tombol tabnya dilepas lewat `TAB_TANPA_TOMBOL` (`BadanKatalog.tsx`) — kalau tidak, ada **dua tombol
bertulisan "REKOMENDASI" bersebelahan**, terbaca seperti salah cetak. ⚠️ Yang dilepas **cuma
tombolnya**: tab "rekomendasi" tetap hidup di `daftarTab` & `parseTab`, seksinya tetap digambar di
beranda, dan `/katalog?tab=rekomendasi` tetap mendarat benar.

### ⚠️ "Kualitas Terbaik" ikut diubah walau TIDAK dikotaki owner

Bukan perluasan diam-diam. Pesan owner yang **pertama** menulis *"KUALITAS TERBAIK Tampilkan isi
**film** nya"*, jadi 4 drama yang masih nyangkut di sana bertentangan dengan kalimatnya sendiri.
Disampaikan terbuka ke owner beserta angkanya; membatalkannya cukup satu kata.

### 🔴 AKIBAT YANG TIDAK DITUTUPI — "Terpopuler" kehilangan dasar peringkatnya

Jumlah penonton **HANYA** ada pada katalog DRAMA. Video penyedia luar tidak mengirim angka penonton
sama sekali (sudah tercatat sejak chip ini dibetulkan pagi tadi). Jadi begitu drama dibuang, chip
"Terpopuler" memulangkan 634 film dalam **urutan bawaan** — bukan benar-benar "terbanyak ditonton".

Tiga pilihan sudah disodorkan ke owner, **belum dijawab**:
1. biarkan apa adanya (film saja, urutan bawaan);
2. kembalikan drama **khusus chip itu** — satu-satunya yang punya angka penonton sungguhan;
3. cari sumber data penonton untuk film (pekerjaan tersendiri, perlu disepakati dulu).

Sisa yang juga belum beres & sengaja tidak dikerjakan diam-diam: **film belum ikut DIURUTKAN** di
`/discover` (`saringFilm` cuma menyaring; `sort` hanya mengenai katalog drama). Mengurutkannya
mengubah perilaku `/discover` & `/film` untuk semua pemakai → butuh izin owner.

### Bukti

`npm run gerbang` **LOLOS 5/5**: build sukses · `tsc` **0 error** · **3012 tes / 213 berkas** · nol
berkas rahasia. Keempat alamat chip dibaca dari halaman yang **benar-benar tergambar** (`next start`),
dan seksi beranda dipastikan **TETAP seperti semula**: Film Terbaru · Drama Asia · Terpopuler ·
Rekomendasi.

Penjaga baru di `tests/layarindo-menawarkan.test.ts` (17 tes): keempat chip wajib membawa
`kind=movie`, nilainya wajib dikenal `parseKind`, `kind=movie` diuji benar-benar membuang drama
berseri lewat `filterAndSortDramas` **dan** tidak ikut membuang film lewat `saringFilm`, serta
tombol tab "rekomendasi" wajib tetap dilepas.

### 🪤 Jebakan yang TERULANG hari ini — tulis sekali lagi supaya tidak ketiga kalinya

**`npm run gerbang` MENGHAPUS `.next` yang sedang dipakai pratinjau.** Sesudah gerbang, server
`next start` lama menyajikan sisa build yang sudah tidak ada di disk — dan hasilnya terbaca persis
seperti "kode saya tidak masuk". Hari ini itu membuat alamat chip terbaca LAMA **tiga kali
berturut-turut** padahal `.next/server/app/index.html` sudah BENAR.

⭐ **Urutan yang benar: matikan pratinjau lewat PID → jalankan gerbang → nyalakan lagi di port yang
BELUM pernah dipakai.** Jangan percaya pemeriksaan "port kosong" saja: hari ini port yang sudah
dinyatakan kosong pun direbut kembali oleh proses lain, dan `curl` dijawab server lama.

---

## 2026-11-29 (sore) — ❌ RALAT: seksi beranda DIKEMBALIKAN, yang dibetulkan isi hasil klik CHIP

**Baca ini sebelum seksi `## 2026-11-29` di bawahnya** — seksi itu menjelaskan pekerjaan yang
**sudah dibatalkan** sore ini.

### Apa yang terjadi

Owner membuka pratinjau lokal, lalu mengirim tangkapan layar dengan dua kotak merah:

- **baris chip paling atas** → *"bagian ini yang dirubah"*
- **seksi-seksi di bawahnya** → *"ini jangan dirubah kembalikan ke semula"*

lalu menegaskan: *"yang saya kasih tulisan itu yang kamu rubah sedangkan bagian bawah kembalikan
seperti semula"*.

Pekerjaan pagi (`1055718`: seksi "Kualitas Terbaik" baru, "Film Terbaru" → "Update Terbaru",
"Drama Asia" dicabut) **salah sasaran dan sudah dikembalikan seluruhnya** — delapan berkasnya
di-`git checkout 225a3ea --` lalu **diperiksa identik** dengan keadaan sebelum disentuh.
Beranda kembali: **Film Terbaru · Drama Asia · Terpopuler · Rekomendasi**.

### ⭐ Pelajaran paling mahal hari ini

Empat kategori yang owner sebut — Kualitas Terbaik · Update Terbaru · Terpopuler · Rekomendasi —
**SUDAH ADA namanya persis** sebagai chip di baris atas (`LayarindoMenawarkan`), lengkap dengan
urutan 1-2-3-4. Yang kurang bukan namanya, melainkan **penyaringnya**.

> **ATURAN: sebelum membangun sesuatu yang "belum ada", cari dulu apakah NAMANYA sudah dipakai di
> layar. Nama yang sudah ada di UI hampir selalu berarti owner sedang menunjuk yang itu, bukan
> meminta yang baru.**

Aturan 2026-11-21 (*"kerjakan satu bagian kecil dulu lalu minta owner melihatnya"*) **dipatuhi, dan
itulah yang menyelamatkan** — owner melihat pratinjau sebelum apa pun tayang. Yang terlewat cuma
langkah memeriksa nama di UI lebih dulu.

### Yang dikerjakan sebagai gantinya (`b60ffea`)

Owner memilih: **isi hasil klik tiap chip** yang dibetulkan — chip tetap pindah ke halaman daftar.

**Dua cacat SENYAP yang ditemukan saat mengerjakannya:**

1. **Penyaring rating TIDAK berlaku untuk film.** `saringFilm` (`lib/film-jelajah.ts`) sengaja
   melewati `minRating`, alasan tertulis *"datanya memang tidak ada"*. **Basi** — terukur
   **552 dari 634 film punya rating**. Akibatnya bar filter "IMDb ≥ 7.0" **membohongi penonton**:
   34 drama tersaring, 554 film lewat begitu saja, dan filmlah yang memenuhi layar. Ini juga sebab
   tercatat kenapa tombol IMDb dibuang dari navbar 2026-11-14 (*"tombol yang bekerja dengan benar
   terlihat seperti tombol mati"*) — jadi memperbaikinya **sejalan** dengan keputusan itu, bukan
   membatalkannya. Tes `nav-katalog` yang melarang label "IMDb" di navbar tetap hijau.
2. **Penyaring tahun cocok-persis** (`d.year === year`), jadi "2026 sampai 2025" mustahil ditulis
   di alamat. Ikutannya: sembilan film yang tahunnya tersimpan sebagai **rentang** ("2025–",
   "2024–2027", "2014–2026") tak pernah lolos penyaring tahun apa pun.

**Perbaikannya:** `cocokTahun` menerima satu angka MAUPUN rentang ("2025-2026") · `tahunAngka`
membaca 4 angka pertama · `rentangTahunTerbaru` menghitung dua tahun terbaru **dari katalog**
(bukan diketik tetap — chip ber-"2025-2026" mati-matian akan jadi bohong sendiri di 2027) ·
`minRating` diterapkan ke film · alamat chip dirakit lewat `URLSearchParams`, dan batas tahunnya
dioper ke **KEDUA** pemasangan chip di `BadanKatalog` (fallback Suspense + versi browser).

### Bukti

| Klik "Kualitas Terbaik" | Hasil, diukur atas data produksi (634 film + 40 drama) |
|---|---|
| **sebelum** | **634 film** lewat tanpa tersaring; 5 teratas memuat tahun **1991**, **2014–2026**, 2023 |
| **sesudah** | **33 judul** (29 film + 4 drama), semua rating ≥ 7 **dan** tahun 2025/2026 |

Ambang 7 **diukur**, bukan dipilih: ≥7 → 29 film (cukup); ≥8 → tinggal **3**, dan chip yang
memulangkan 3 judul terbaca seperti chip rusak.

`npm run gerbang` **LOLOS 5/5**: build sukses · `tsc` **0 error** · **3007 tes / 213 berkas** ·
nol berkas rahasia. Alamat chip diperiksa dari halaman yang **benar-benar tergambar** lewat
`next start`, bukan cuma dari tes.

### ❓ Batas jujur yang TIDAK ditutupi

- **"Terpopuler" hanya nyata untuk DRAMA.** Video penyedia luar tidak mengirim angka penonton sama
  sekali. Mengarang peringkat film = mengaku menghitung yang tak pernah dihitung.
- **Film belum ikut DIURUTKAN** di halaman tujuan — `saringFilm` hanya menyaring; `sort` hanya
  mengenai katalog drama. Untuk "Kualitas Terbaik" dampaknya kecil (isinya sudah disaring rating
  ≥ 7). **Sengaja tidak dikerjakan diam-diam**: mengurutkan film mengubah perilaku `/discover` &
  `/film` untuk semua pemakai → butuh persetujuan owner.
- **Dracin/Drakor/Film China/Film India** tetap belum bisa jadi saringan: `country` katalog drama
  **0 dari 40 terisi**.

### 🪤 Dua jebakan baru — keduanya menipu sesi ini sendiri

**1. `EADDRINUSE` tersembunyi: server LAMA menjawab curl, dan hasilnya terbaca seperti kode yang
tidak masuk.** Pratinjau di port 3100 memulangkan alamat chip **LAMA** tiga kali berturut-turut,
padahal `.next/server/app/index.html` di disk **sudah memuat alamat yang BENAR**. Penyebabnya
proses `next start` lama yang masih memegang port — dan pemeriksaan "port kosong" pun sempat
lolos karena proses lain merebutnya kembali sesudah itu.
⭐ **Buktikan dari ISI yang dilayani; kalau meragukan, pindah ke port yang belum pernah dipakai.**
Sudah tercatat di `docs/panduan-lokal-rekan.md` §4b — terulang hari ini, jadi jangan dianggap
jebakan yang "sudah lewat".

**2. `renderToStaticMarkup` meng-escape `&` jadi `&amp;` di atribut.** Tes yang membaca `href` lalu
memakainya di `URLSearchParams` akan melihat parameter bernama **`amp;rating`** dan melaporkan
"batas rating hilang" pada alamat yang **BENAR**. Kembalikan `&amp;` → `&` dulu.

Pola yang sama juga memakan dua pemeriksaan lain hari ini (regex `[a-z_]+` tanpa tanda hubung;
penghitung kartu yang memakai `alt=`). Semuanya satu keluarga:
**alat ukurnya yang salah, bukan halamannya.**

### Berkas yang disentuh

`lib/discover.ts` (`tahunAngka` · `cocokTahun` · `rentangTahunTerbaru`) · `lib/film-jelajah.ts`
(`cocokRatingFilm`, tahun pakai aturan bersama) · `app/components/beranda/LayarindoMenawarkan.tsx`
(`daftarTawaran` + prop `tahunBaru`) · `app/components/beranda/BadanKatalog.tsx` · empat berkas tes
(`layarindo-menawarkan` +6 penjaga baru · `film-jelajah` +6 · `cari-popup-dan-film-terang`), plus
delapan berkas yang dikembalikan ke `225a3ea`.

✅ **SUDAH TAYANG 2026-11-29 malam (rilis `6aacfe9` → `e6a3578`). Kalimat di bawah ini ditulis SEBELUM rilis:** `git push dramaku main` lalu `git push origin main` — push ke `origin main`
= **TOMBOL RILIS** (AGENTS.md §5.5). **3 commit** tertahan: `1055718` + `b7ea506` (isinya sudah
dibatalkan `b60ffea`, riwayatnya sengaja ditahan utuh) + `b60ffea`.

---

## 2026-11-29 — 🗂️ BERANDA EMPAT KATEGORI: seksi BARU "Kualitas Terbaik", SIAP RILIS belum di-push

**Permintaan owner (apa adanya):** empat kategori bernomor dengan isi & urutannya — *"1. KUALITAS TERBAIK Tampilkan isi film nya yang memiliki kualitas bagus, cerita menarik, dan rating tinggi. tahun 2026 sampai 2025 … 2. UPADE TERBARU Tampilkan film seris yang paling terbaru. Semua genre boleh masuk … 3. TERPOPULER Tampilkan film seris yang paling banyak ditonton. Urutkan dari jumlah penonton terbanyak … 4. REKOMENDASI Tampilkan isi film pilihan yang menarik untuk ditonton … Buat tampilannya rapi, modern, dan nyaman dilihat. Urutan kategori di halaman beranda: 1.Kualitas Terbaik 2.Update Terbaru 3.Terpopuler 4.Rekomendasi"*.

### Apa yang berubah di layar

| # | Seksi | Isinya | Status |
|---|---|---|---|
| 1 | **Kualitas Terbaik** | Film, **dua tahun rilis terbaru** + rating ≥ 7, urut rating tertinggi | 🆕 **BARU** |
| 2 | **Update Terbaru** | Film terbaru, semua genre (+ serial Playly di depan kalau ada) | nama ganti dari "Film Terbaru" |
| 3 | **Terpopuler** | Drama katalog, urut jumlah penonton | tetap |
| 4 | **Rekomendasi** | Film, urut rating, **mengecualikan** judul Kualitas Terbaik | tetap + penjaga baru |

**"Drama Asia" DICABUT** dari beranda — nama itu tidak ada di daftar owner. Dramanya **tidak hilang dari situs**: `/katalog` tetap memuat 40 judul dan tab `update` tetap hidup, jadi `/katalog?tab=update` tetap mendarat benar. Di beranda, drama kini tampil lewat "Terpopuler".

**Serial Playly PINDAH RUMAH** dari "Drama Asia" ke "Update Terbaru". Nol efek hari ini (terukur: **nol dari 623** video ditandai serial), tapi tanpa pemindahan ini serial yang ditandai admin akan hilang dari beranda **tanpa satu pun error**. Ini **membalik aturan 2026-11-05** — dan itu disengaja, atas kata owner sendiri: seksi nomor 2 ia sebut *"film **seris** yang paling terbaru"*, dan nama seksinya tak lagi menjanjikan "Film".

### Angka yang DIUKUR (bukan ditebak) — kolam produksi 2026-11-29

- Kolam film: **634 video, 623 bersampul**. Tahun 2026 → 80 · 2025 → 129 ⇒ **209 film** dua tahun terbaru, 203 punya rating.
- Ambang rating: **≥ 7 + dua tahun terbaru = 29 film** (seksi butuh 20 → sisa 9). Ambang 7,5 → tinggal **11** = baris bolong. Ambang 6,5 → 50, cukup tapi nama seksinya jadi kurang jujur. **7,0 dipilih.**
- Katalog drama: **40 judul**, hanya **4** bertahun 2025/2026 → itu sebabnya "Kualitas Terbaik" WAJIB dari kolam film, bukan dari katalog.
- `country` katalog drama: **0 dari 40 terisi**.

### Tiga batas jujur yang sudah disampaikan ke owner

1. **Genre Action/Comedy/Romance TIDAK dijadikan saringan keras.** Diukur: menyaring keras menyisakan **17 kartu** dari 20 yang dibutuhkan, DAN membuang dua film ber-rating tertinggi di kolam — *Contamination* (8,6 · Horror) dan *Dhurandhar* (8,2 · Crime). Seksi bernama "Kualitas Terbaik" yang membuang film terbaiknya sendiri bukan yang diminta. Daftar genre dibaca sebagai contoh variasi. **Kalau owner memang mau saringan keras, itu satu baris** di `filmSeksiKualitasTerbaik`.
2. **Dracin · Drakor · Film China · Film India belum bisa jadi saringan.** Keempatnya soal NEGARA asal, dan `country` katalog **0 dari 40 terisi** — menyaringnya sekarang menghasilkan baris kosong.
3. **"kualitas bagus" & "cerita menarik" tidak terukur mesin.** Tidak ada kolom yang menyimpannya; menebaknya dari durasi/genre = mengaku menilai film yang tak pernah dinilai siapa pun. Yang nyata cuma rating + tahun.

### Bukti (gerbang + halaman sungguhan)

- `npm run gerbang` **LOLOS 5/5**: hapus `.next` → `npm run build` sukses → `npx tsc --noEmit` **0 error** → **3011 tes / 213 berkas** hijau → nol berkas rahasia di antrean.
- **Diuji di halaman yang benar-benar tergambar**, bukan cuma lewat tes: `next start` lokal port 3457 → `GET /` **200**. Urutan id seksi persis `seksi-__kualitas__` → `seksi-video-terbaru` → `seksi-terpopuler` → `seksi-rekomendasi`, masing-masing **20 kartu**.
- **Nol judul kembar** di keenam pasangan seksi, dan **nol kembar** dengan baris poster hitam paling atas (14 kartu).
- **Uji-balik 3 titik** (merusak sengaja lalu memastikan MERAH, lalu dipulihkan & dibandingkan identik dengan cadangan): matikan penjaga judul kembar → **4 tes merah** · tukar urutan seksi → **2 tes merah** · kembalikan nama "Film Terbaru" → **1 tes merah**.

### 🪤 Jebakan baru (keduanya menipu sesi ini sendiri)

**⭐ ALAT UKURNYA YANG SALAH, BUKAN HALAMANNYA — dua kali dalam satu sesi, keduanya nol error.**

1. **Regex `id="seksi-[a-z_]+"` tidak memuat tanda hubung** → `seksi-video-terbaru` tak tercocok, dan beranda terbaca *"cuma 3 seksi, Update Terbaru hilang"*. Padahal keempatnya ada. Pakai `[a-z_-]+`.
2. **Penghitung kartu memakai `alt="…"`** → tiga seksi yang isinya penuh terbaca **"0 kartu"**, padahal blok HTML-nya 69 KB. Kartu film dikenali dari **tautannya** (`/tonton/…`), bukan dari atribut gambar.

Kalau salah satu dipercaya, sesi ini akan "memperbaiki" halaman yang sudah benar. Aturan yang berlaku: **sebelum menyimpulkan halaman rusak, buktikan dulu alat ukurnya menemukan yang SUDAH PASTI ada.**

**⭐ `npm run gerbang` menangkap error tipe yang 3011 tes LEWATKAN.** `TS2339: Property 'key' does not exist on type '"__film__"'` di `TabKatalogTampilan.tsx` — sebabnya `daftar.includes(t)` **tidak menyempitkan tipe** di TypeScript, jadi `t.key` di cabang sebelah gagal typecheck; perbaikannya type guard `(t): t is … =>`. **Vitest tidak memeriksa tipe**, jadi langkah `build` di gerbang bukan formalitas — ia satu-satunya yang menangkap ini.

### Berkas yang disentuh

`lib/film-seksi.ts` (fungsi `filmSeksiKualitasTerbaik` + `tahunTerbaruKolam` + parameter `kecuali` di `filmSeksiRekomendasi`) · `lib/tab-katalog.ts` (`SEKSI_KUALITAS`, `JUDUL_SEKSI_KUALITAS`, `URUTAN_SEKSI_BERANDA`; `KUNCI_SEKSI_DRAMA` dihapus) · `lib/beranda-video.ts` (`JUDUL_BARIS_VIDEO` → "Update Terbaru") · `app/components/beranda/TabKatalogTampilan.tsx` · empat berkas tes: `urutan-seksi-beranda` · `film-seksi` (+13 penjaga baru) · `jenis-video` · `seksi-film-depan`.

✅ **SUDAH TAYANG 2026-11-29 malam (rilis `6aacfe9` → `e6a3578`). Kalimat di bawah ini ditulis SEBELUM rilis:** `git push dramaku main` lalu `git push origin main` — push ke `origin main` = **TOMBOL RILIS** (AGENTS.md §5.5). Sesudah tayang: smoke test di situs sungguhan, bukan localhost.

Rencana lengkap + pre-mortem: `docs/lintasai/rencana/2026-11-29-empat-kategori-beranda.md`.

---

## 2026-11-28 (malam) — ✅ RILIS `8b6e3e6` TAYANG: dua perbaikan pemutar HP dari rekan

> Owner: *"kamu tarik brand yang yusup kerjakan"* lalu *"commit dan push sekarang"*. Antrean
> **KOSONG** (`main` = `origin` = `dramaku` = `8b6e3e6`). **5 commit · 7 berkas.**

### Yang tayang

| Commit | Isi |
|---|---|
| `de4cda6` | menu titik tiga ringkas di HP + sentuhan pertama tidak menjeda (rekan) |
| `74f66c1` | layar penuh memenuhi layar HP, film lebar → HP miring sendiri (rekan) |
| `7e557e5` · `79a8820` | dua catatan serah-terima (rekan) |
| `8b6e3e6` | **9 penjaga yang rekan sengaja tidak commit** (owner) |

Branch `fix/pemutar-hp` di remote `dramaku`. **Fast-forward bersih** — rekan sudah rebase, nol
commit tertinggal, nol konflik. **Nol SQL, nol env.**

### 🔴 Lubang yang ditutup: kerja rekan masuk TANPA penjaga

Catatan serah-terima rekan menulis sendiri *"ada 3 tes penjaga sentuhan HP … Atas pilihan rekan,
berkas tes itu **belum** ikut commit"*. Diperiksa sebelum ditarik: `tests/pemutar-playly-kontrol.test.ts`
memang **nol tes sentuhan**. Jadi `de4cda6` tayang tanpa satu pun pelindung.

`tests/pemutar-hp-sentuhan-menu.test.ts` (9 tes) menggantikannya, **diuji-balik**: penanda
`data-pemutar` dibuang + saringan mouse dilepas → **2 merah**; dipulihkan → 9 hijau. **Nol baris
kode rekan diubah.**

⭐ Penjaga terpenting di situ: keberadaan atribut `data-pemutar`. `PlayerMenu` memakainya untuk
mengukur seberapa tinggi popup boleh tumbuh; kalau penanda itu hilang, `useLayoutEffect`-nya
ber-`return` lebih awal, `maxHeight` tetap undefined, dan menu **terpotong lagi** — tanpa error,
tanpa tes lain yang merah.

### Bukti tayang — di PRODUKSI, Chrome layar HP 390px, video yang benar-benar jalan

| Yang diuji | Hasil |
|---|---|
| Penanda `data-pemutar` di HTML produksi | **ADA** (sebelum rilis: tidak ada sama sekali) |
| Popup menu titik tiga | lebar **224px**, tinggi 157px di pemutar 219px |
| **Pucuk popup terpotong** | **0 px** ✅ (inti keluhannya) |
| `max-height` + gulir | **157,375px** · `overflow-y: auto` ✅ |
| Isi menu terbaca | Subtitle · Kecepatan pemutar · Penguat suara · Pencahayaan sinematik · Kualitas video — **5 baris, nol hilang** |
| Kontrol tersembunyi sesudah | 800 ms |
| **Ketukan 1** (kontrol tersembunyi) | video **TIDAK jeda**, kontrol **muncul** (opacity 1) ✅ |
| **Ketukan 2** | video **jeda** ✅ |
| Gerbang | `npm run gerbang` **LOLOS 5/5** exit 0 · 213 berkas / **2996 tes** · nol berkas rahasia |

### 🔴 BELUM terbukti — perlu mata owner di HP Android

**Putar layar otomatis saat layar penuh.** Rekan sendiri sudah jujur mencatatnya: Chrome desktop
menolak `screen.orientation.lock`, jadi di simulasinya layar diputar manual. Logikanya punya 9 tes
sendiri (`tests/layar-penuh-pemutar.test.ts`), tapi perilaku browsernya tidak. ⚠️ Di **iPhone**
memang tidak akan berubah — iPhone menolak perintah itu; bukan bug.

Cara mencoba: HP Android tegak → buka film → ketuk ikon layar penuh → layar harus miring sendiri
dan gambar memenuhi layar tanpa bingkai hitam besar atas-bawah.

### 🪤 Empat jebakan baru

1. **`fetch` bawaan Node GAGAL TOTAL ke `layarindo.com`** — 18 percobaan berturut-turut membalas
   `fetch failed`, selama 6 menit, sementara `curl` ke alamat yang SAMA membalas **200**. Skrip
   penunggu-tayang saya karena itu menyimpulkan "belum tayang" padahal sudah. **Untuk memeriksa
   produksi, pakai `curl`** — jangan `fetch` Node, dan jangan baca kegagalannya sebagai situs mati.
2. **Film pertama yang dicoba videonya MATI.** `/tonton/mercy-2026-…` membalas *"Gagal menghubungi
   server. Cek koneksi lalu coba lagi."* di produksi — itu gabungan dua masalah lama yang sudah
   tercatat (Cloudflare mengganti badan balasan 5xx + 70 film Playly tanpa berkas). **Untuk menguji
   pemutar, coba beberapa film dulu sampai `<video>` benar-benar tergambar**; `the-brink-of-war-2026-1793841963228`
   terbukti hidup (`readyState 4`, durasi 119:06).
3. **Uji sentuhan pertama saya TIDAK SAH, dan hampir saya laporkan sebagai temuan.** Hasilnya
   "ketukan pertama menjeda" — tapi pengukurannya sendiri menunjukkan kontrol masih terlihat
   (`opacity 1`) saat diketuk, padahal perbaikannya cuma berlaku ketika kontrol TERSEMBUNYI.
   Sebabnya saya menunggu sekian detik lalu MENGASUMSIKAN kontrol hilang. Cara benar: **tunggu
   sampai opacity benar-benar ≤ 0,05**, dan kalau tak pernah hilang, laporkan "uji tidak sah" —
   bukan "perbaikan gagal".
4. **Nama kontrol pemutar beda antara tombol dan popupnya**: tombolnya `aria-label="Menu pemutar"`,
   popupnya `aria-label="Pengaturan pemutar"`. Mencari "pengaturan" saja tidak menemukan tombolnya.

### 🔴 Masih terbuka

Tombol besar beranda masih bertuliskan **"NONTON BARENG"** padahal tak ada lagi seksi bernama itu
(sudah ditanyakan dua kali, belum dijawab) · ikon ringkas dipersempit ke `/admin`? · nama *"Masuk
sebagai …"* dihapus? · akar masalah video drama (quick tunnel gratis PC backup) · Tahap B
menyembunyikan 70 film Playly tanpa berkas · Cloudflare mengganti badan balasan 5xx · 6 drama
HIDUP belum ada di `data/dramas.json`.

---

## 2026-11-28 — ✅ RILIS `45ef121` TAYANG: lima commit tertahan akhirnya keluar

> Owner: *"commit dan push"*. Antrean yang tertahan sejak 27 Nov malam **KOSONG** sekarang
> (`main` = `origin` = `dramaku` = `45ef121`). **5 commit**, dua di antaranya sudah menunggu
> semalaman.

### Yang tayang

| Commit | Isi |
|---|---|
| `de906cc` | logo pulang ke home · tombol besar jadi "NONTON BARENG" → `/film` (dibuat 27 Nov, DITAHAN) |
| `51560da` | catatan penutup 27 Nov |
| `5b090d3` | pemicu menu HP: ikon kompas → **garis-tiga di ujung KIRI** |
| `da0b4a1` | susunan seksi beranda (lima seksi, "Top Bulan Ini") |
| `45ef121` | **Top Bulan Ini dibuang** · ambang rating baris atas · **pagination `/discover`** |

### Permintaan owner hari ini, berurutan

**1. Ikon kompas → garis-tiga di kiri** (*"ikon kompas hilangkan saja ganti dengan 3 garis atau
berger letakan nya ada di sebelah kiri"*). Ini MEMBALIK pilihan owner sendiri sehari sebelumnya
(kompas di kelompok kanan). Nama `aria-label="Menu kategori"` + `md:hidden` + `setMenuHpTerbuka`
sengaja DIPERTAHANKAN supaya tiga penjaga lama tetap berlaku.

⚠️ **Kerusakan yang ikut ketemu saat mengukur, bukan dilaporkan owner:** tombol 36px + jarak 12px
memakan ruang kotak cari sehingga tulisan *"Cari film di Layarindo"* **TERPOTONG 29px di layar
360px** (produksi tanpa tombol itu menyisakan +19px). Itu keluhan yang sudah TIGA KALI diperbaiki
owner. Tombolnya kini menyingkir selagi kotak cari dibuka di HP — pola yang sama dipakai koin &
avatar. ❓ Belum diukur: apakah `de906cc` (kompas di kanan) juga sudah memotongnya. Dari membaca
kode ia memakan 44px, jadi kemungkinan besar IYA — cuma 4px lebih ringan. Yang pasti: sekarang
tidak lagi.

**2. Susunan seksi beranda**, lalu **dicabut separuh di hari yang sama.** Owner pertama meminta
lima seksi (Film Terbaru · Top Bulan Ini · Drama Asia · Terpopuler · Rekomendasi), beberapa jam
kemudian: *"TOP BULAN INI kamu hilangkan saja"*. Hasil akhir **EMPAT seksi**.

🪤 **Temuan yang menahan kerusakan senyap:** ada aturan lama *"tab yang sedang aktif naik ke
urutan pertama"* (owner 2026-10-09), dan tab bawaan beranda adalah seksi yang sempat bernama
"Top Bulan Ini" — jadi ia SELALU menyerobot posisi satu dan "Film Terbaru" **mustahil** di puncak,
berapa kali pun urutannya ditulis ulang. Aturan itu kini dikecualikan untuk tab BAWAAN saja (itu
keadaan awal halaman, bukan sebuah klik); tab yang benar-benar diklik TETAP naik, dijaga tes
tersendiri.

**3. Baris poster paling atas** (*"film yang muncul paling atas film-film terbaru/box office"*).
Owner diberi tahu lebih dulu bahwa kita **TIDAK punya data pendapatan box office** — yang ada cuma
rating IMDb — lalu memilih opsi *"terbaru + rating bagus"* dari tiga opsi. Ambang **6.0**,
**DIUKUR bukan dikarang**: dari 60 kartu film beranda produksi yang ratingnya terbaca, median 6.4
dan **41 lolos 6.0** sementara barisnya cuma butuh 14. Film tanpa rating ikut tersaring dari baris
atas tapi TIDAK hilang dari situs. Jaring pengaman: kalau NOL film lolos, baris atas jatuh ke
perilaku lama alih-alih kosong.

**4. Pagination `/discover?sort=populer`** (*"seperti yang diadmin/imdb biar seragam"*). Halaman
itu dulu menggambar SELURUH hasil dalam satu gulungan — terukur **683 judul** di produksi. Kini
memakai `PaginasiDaftar` milik panel admin, **bukan komponen baru**, supaya tampilannya mustahil
menyimpang. Ganti penyaring memulangkan ke halaman 1; kontrolnya disembunyikan kalau hasilnya
cuma satu halaman.

⚠️ **Masalah kontras yang ikut ketemu:** komponen itu dirancang untuk panel admin berlatar
**PUTIH**. Dipasang apa adanya di `/discover` yang berlatar anggur tua, kontrasnya **3,28:1**
(tulisan "Baris:") dan **2,37:1** (nomor halaman aktif) — di bawah ambang WCAG AA 4,5:1. Ditambah
prop `varian`; bawaannya `"terang"` sehingga **panel admin tidak berubah sedikit pun** (dikunci
tes atas kelima pemakainya). Sesudahnya **10,7:1** dan **7,68:1**.

### Bukti tayang — diukur di situs sungguhan, bukan localhost

| Yang diukur | Hasil |
|---|---|
| Sembilan alamat | semua **200** |
| Seksi beranda | **Film Terbaru · Drama Asia · Terpopuler · Rekomendasi** (4, "Top Bulan Ini" nol) |
| Rating baris atas | 6.3 · 6.2 · 6.0 · 6.3 · 7.4 · 7.2 · 6.4 · 6.0 · 6.4 · 6.8 · 7.6 · 6.7 · 6.2 · 6.2 — **nol di bawah 6.0** |
| Tombol garis-tiga (HP 390px) | x=16, 36×36, ikon `lucide-menu` **3 garis**, logo baru mulai x=64 |
| Diketuk → panel | muncul, **133 tautan**, nol menu hilang |
| `/discover?sort=populer` | **683 judul**, 50/halaman, nomor 1-6 … **14** |
| Klik Berikutnya | halaman 1 → **2**, kartu pertama berganti |
| Dari halaman 3, ganti penyaring | balik ke **halaman 1** |
| Kontras 5 elemen kontrol | 7,68 – 13,96 — **nol di bawah AA** |
| Gerbang | `npm run gerbang` **LOLOS 5/5**, exit 0 · 211 berkas / **2978 tes** · nol berkas rahasia |

Railway menayangkannya dalam **43 detik** (dua pemeriksaan pertama masih membalas build lama —
itu wajar, jangan simpulkan gagal sebelum ±3 menit).

### Penjaga baru — 22 tes, 2 berkas baru

- `tests/baris-atas-rating.test.ts` (7) — **diuji-balik**: `>=` diubah jadi `>` → 2 merah.
- `tests/paginasi-discover.test.ts` (12) — termasuk pagar "panel admin tidak boleh ikut berubah".
- `tests/urutan-seksi-beranda.test.ts` (6, dibuat hari ini) — **diuji-balik** lewat versi lama
  berkas → 2 merah. ⭐ **Penjaga inilah yang menangkap serobotan tab bawaan di atas.** Sebelum ia
  ada, urutan seksi beranda **NOL dijaga**: diubah total pun 2.953 tes tetap hijau.
- `tests/menu-katalog-hp.test.ts` +3 (ikon garis-tiga · posisi kiri logo · menyingkir saat cari).
- `tests/film-seksi.test.ts` disesuaikan supaya **mengikuti daftar seksi yang benar-benar
  digambar**, bukan nama yang dipaku — susunan beranda sudah berubah tiga kali dalam lima hari.

### 🪤 Jebakan baru hari ini

1. **Port 3000 di mesin ini dipegang penyewa LAIN** (aplikasi berjudul *"AksesRoket"*, sesi RDP
   lain, 1,6 GB RAM). Itu sebabnya owner melapor *"localhost tidak bisa dibuka"* — bukan situs kita
   yang rusak. Preview lokal sesi ini dijalankan di **port 3177**. Port debug Chrome **9333 juga
   sudah dipakai sesi lain**; Chrome yang gagal bind TIDAK melapor error, ia cuma tidak punya
   endpoint debug lalu skrip gagal dengan *"Chrome tidak pernah siap"* yang menyesatkan.
2. **Pengukur kontras berbasis regex `rgb()` GAGAL TOTAL** di situs ini — Tailwind v4 memulangkan
   warna sebagai `oklch()`/`lab()`. Hasilnya `null` untuk semua elemen, dan laporannya berbunyi
   *"nol di bawah ambang"* — terbaca seperti LULUS padahal nol yang terukur. Pakai canvas 1×1
   (`ctx.fillStyle` → `getImageData`) yang mengubah format apa pun jadi RGBA, dan **komposit
   alpha berlapis** untuk latar semi-transparan (`bg-emas-500/25`). Pengukurnya sekarang
   berteriak kalau nol elemen terbaca.
3. **Jebakan backtick terulang** — `node -e "…"` berisi template string membuat bash menjalankan
   isi backtick-nya (`seksi: command not found`). Sudah tercatat di memori, tetap kena. Teks
   panjang/ber-backtick: tulis skrip ke BERKAS lalu jalankan.
4. **`grep -c` + pencocokan multi-baris meleset di berkas CRLF.** Penggantian teks multi-baris
   lewat `includes()` gagal diam-diam; pecah per baris dan deteksi `\r\n` dulu.

### 🔴 Yang masih terbuka

1. **Tombol besar beranda masih bertuliskan "NONTON BARENG"** — sudah ditanyakan dua kali, owner
   belum menjawab. Kini agak ganjil: tidak ada lagi seksi bernama itu (nama itu kini HANYA milik
   fitur room tonton-bersama).
2. Dua tawaran lama belum dijawab: ikon ringkas dipersempit ke `/admin` saja? Nama *"Masuk sebagai
   …"* di dalam menu dihapus?
3. ❓ **"TOP BULAN INI" sempat tayang beberapa jam** di build lokal saja — tidak pernah sampai
   produksi, jadi penonton tak pernah melihatnya.
4. Empat hal lama tak berubah: akar masalah video drama (quick tunnel gratis PC backup) · Tahap B
   menyembunyikan 70 film Playly tanpa berkas · Cloudflare mengganti badan balasan 5xx · 6 drama
   HIDUP belum ada di `data/dramas.json`.

---

## 2026-11-27 (tutup sesi) — ⏸️ `de906cc` SIAP RILIS, SENGAJA BELUM DI-PUSH

> **TITIK LANJUT BESOK.** Owner menutup sesi: *"besok aja kita lanjutkan sudah lelah bro"*.
> Pekerjaannya SUDAH SELESAI & TERBUKTI, yang kurang cuma izin rilis.
>
> ⚠️ **JANGAN push apa pun sebelum owner bilang "rilis"** — dan perhatikan ini: commit catatan
> mana pun yang dibuat sesudahnya duduk DI ATAS `de906cc`, jadi mendorong "cuma catatan" akan
> ikut merilis perubahan tampilan ini. Satu-satunya cara aman: tahan dua-duanya.

### Isi `de906cc` — dua permintaan owner hari itu

**1. Logo kembali jadi tautan ke home.** Owner: *"ketika diklik logo layarindo bukan menu genre
yang muncul, tapi menu awal/home"*. Ini **MEMBALIK keputusan owner sendiri 2026-11-21** (logo =
pemicu panel menu di HP) — pembalikan yang **disengaja**. Sesi berikutnya yang menemukan komentar
11-21 jangan "membetulkannya" balik.

Panelnya TIDAK dihapus. Owner memilih opsi *"beri tombol ikon sendiri"*, jadi pemicunya pindah ke
**tombol ikon kompas** di kelompok kanan bar (khusus HP). Panel kini dikendalikan state
(`menuHpTerbuka`), BUKAN `SheetTrigger` — supaya `SheetContent` yang memuat ~100 baris aturan
ukuran & animasi (sudah tiga kali dikoreksi owner) tidak perlu dipindah sama sekali.

Ikut dibuang karena jadi kode mati: prop `brandHp` (`SearchBarChrome`) dan `tanpaTautan`
(`LogoSitus`). Keduanya ditinggali nisan + cara menghidupkannya kembali — keduanya syarat HTML
sah (`<a>` tak boleh di dalam `<button>`) kalau logo kelak jadi tombol lagi.

🪤 Nama tombol barunya **"Menu kategori"**, bukan "Menu katalog": nama kedua itu sudah dipakai
`<nav>` deretan menu komputer (`NavMenus.tsx:72`), dan dua kontrol bernama sama membuat pembaca
layar menyebut keduanya persis sama. Ketahuan justru karena uji otomatis saya sendiri salah
sasaran — `querySelector` menemukan `<nav>`-nya lebih dulu dan melaporkan tombolnya "berukuran 0".

**2. Tombol besar jadi "NONTON BARENG", tujuannya pindah `/discover` → `/film`.** Owner: *"menu
temukan tontonan favoritmu jadikan menu nonton bareng"*. Tujuannya ikut berpindah bukan karena
selera: seksi "Nonton Bareng" tepat di bawah tombol itu tombol **SEMUA**-nya juga menuju `/film`,
sebab isinya FILM bukan drama (`SEKSI_BERISI_FILM`, lib/tab-katalog.ts). Dua tombol bernama sama
yang mendarat di daftar berbeda = penonton tertipu. Tujuannya kini ditulis **sekali**
(`HREF_TOMBOL_UTAMA`); sebelumnya `app/page.tsx` menulis sendiri sementara `/beranda` memakai
bawaan.

⚠️ **Owner SUDAH diberi tahu sebelum memilih:** seksi bernama "Nonton Bareng" itu **bukan** fitur
nonton bareng (room tonton bersama) — ia label tab `terbaru`, hasil penggantian nama 2026-11-24.
Fitur room tetap dimulai dari dalam pemutar film.

### Bukti (Chrome sungguhan, layar HP 390px)

| Yang diuji | Hasil |
|---|---|
| Tombol menu kategori di HP | **terlihat**, 36px, x=294 (kiri kaca pembesar) ✅ |
| Diklik → panel | **muncul**: Genre 28 · Series 6 · Populer 4 · Negara 61 · Tahun 20 · Lainnya 10 — **nol menu hilang** ✅ |
| Logo | `<a href="/">`, **tidak** dibungkus `<button>` ✅ |
| Tombol besar | **"NONTON BARENG" → /film** ✅ |
| Gerbang | build exit 0 · tsc 0 error · 208 berkas / **2950 tes hijau** ✅ |

🪤 Ukuran layar dipaksa lewat CDP `Emulation.setDeviceMetricsOverride`, **bukan** `--window-size`
(pelajaran 2026-11-24: window-size tidak menentukan `innerWidth`, jadi uji "muat di HP" bisa
lolos palsu).

### Penjaga

**4 tes baru**, 2 di antaranya **diuji-balik** (dirusak → merah, dikembalikan → hijau). Yang
terpenting berbunyi kalau pemicu panel hilang **TANPA pengganti** — itu kerusakan senyap yang
melenyapkan seluruh menu kategori di HP tanpa satu pun error.

**Dua penjaga LAMA diperbarui, bukan dihapus** (keduanya mengunci rancangan yang owner balik):
`tests/menu-katalog-hp` (syarat "pemicu wajib `md:hidden`" tetap, cuma kini memeriksa tombol
baru) dan `tests/kerangka-discover` (`brandHp` dilepas dari pemeriksaan karena prop-nya memang
sudah tiada; `menusHp` tetap dijaga).

### 🔴 Yang menunggu owner besok

1. **Izin rilis `de906cc`** — satu kata "rilis".
2. Lihat sendiri di HP: ketuk logo (harus pulang ke home), ketuk ikon kompas (panel menu harus
   muncul), tombol NONTON BARENG (harus membuka halaman film).
3. Dua tawaran dari rilis sebelumnya yang belum dijawab: ikon ringkas dipersempit ke `/admin`
   saja atau tidak, dan nama di DALAM menu (*"Masuk sebagai …"*) dihapus atau tidak.

---

## 2026-11-27 (malam) — ✅ `0cc6b9e` TAYANG: pojok kanan jadi ikon saja, nama penonton dilepas

Owner melihat panel admin dan meminta: *"ada di sebelah kanan M radenbagus89 — kamu hilangkan
saja radenbagus89, buat seragamkan saja Ikon Dashboard"*.

⭐ **Bentuk ringkasnya BUKAN dibuat baru.** Ia sudah ada sejak 2026-11-25 dan sudah dipakai
`/beranda` & `/discover`; yang tertinggal justru **navbar hitam** (`TopNav`), yang masih memakai
bentuk `avatar` — lingkaran berinisial + nama. Jadi permintaan "seragamkan" dikerjakan sebagai
**satu wajah di seluruh situs**, bukan dengan menggambar ikon baru. Satu prop, nol komponen baru.

**Terdampak semua halaman bernavbar hitam:** `/admin` `/profile` `/history` `/my-list` `/shorts`.
Disebut terang-terangan karena ini perubahan yang DILIHAT penonton, bukan cuma admin.

**Yang hilang cuma yang terlihat sebelum diklik.** Isi menunya nol berkurang: Profile · Riwayat ·
Favorit · Admin · Keluar tetap di balik ikon yang sama — penting, sebab di layar komputer menu
itulah satu-satunya jalan ke **Admin** dan **Keluar** sejak tombol garis-tiga dilepas 2026-11-14.

### Penjaga baru (3 tes) + diuji-balik

`tests/menu-akun.test.ts` kini mengunci: `TopNav` **dan** `KepalaKatalog` wajib memakai
`pemicu="ringkas"`, dan `<MenuAkun />` polos **ditolak** (bawaannya `avatar`). Kemundurannya
SENYAP — melepas satu prop tidak membuat apa pun error, tesnya tetap hijau, dan namanya diam-diam
muncul lagi di pojok kanan. **Diuji-balik:** dikembalikan ke `<MenuAkun />` → **2 tes merah**;
dipasang lagi → hijau.

### Bukti tayang

| Yang diukur | Hasil |
|---|---|
| Penanda `pemicu:"ringkas"` di bundel JS produksi | **1 → 2** sesudah deploy ✅ |
| Sembilan alamat (`/` `/beranda` `/katalog` `/shorts` `/film` `/profile` `/my-list` `/admin` `/api/health`) | **200** |
| Gerbang | build exit 0 · tsc 0 error · 208 berkas / **2945 tes hijau** |

⚠️ **BATAS KEJUJURAN — bagian ini TIDAK terbukti dari terminal.** Chip itu hanya tergambar
**sesudah login** dan dirender di browser, jadi mustahil dibaca dari HTML server (batas yang sama
sudah tercatat 2026-11-25). Yang terbukti: kode pemanggilnya sudah berubah di bundel produksi.
Yang masih perlu mata owner: buka `/admin` sambil login, pastikan pojok kanan tinggal ikon dan
menunya tetap lengkap saat diklik.

🪤 **Jangan ulangi:** percobaan login otomatis dari komputer ini **gagal** — `/api/auth/login`
membalas 200 tapi halaman tetap di `/login`, dan dokumen `admins` di `app_data` terbaca kosong
dari sini, jadi sesi yang terbentuk bukan admin. Jangan habiskan waktu mengulanginya; dan
JANGAN memanggil endpoint yang tidak ada lalu mencetak balasannya (`/api/auth/me` tidak ada —
yang tercetak halaman 404 utuh, ribuan karakter sia-sia).

### 🔴 Dua hal yang ditawarkan ke owner & BELUM dijawab

1. Perubahan ini berlaku **di semua halaman bernavbar hitam**, bukan hanya `/admin`. Kalau owner
   mau khusus panel admin, tinggal dipersempit (prop-nya per-pemanggil).
2. Nama masih muncul **di dalam** menunya sebagai baris *"Masuk sebagai Mas radenbagus89"* (baru
   terlihat sesudah diklik). Sengaja dipertahankan supaya jelas sedang masuk sebagai siapa.

---

## 2026-11-27 (sore) — ✅ `b082924` TAYANG: 8 film HANTU dibuang dari katalog

Owner mengirim tangkapan layar berisi tujuh poster film dan meminta *"hapus poster film ini"*.
Penelusurannya menemukan masalah yang lebih besar daripada poster: **kedelapan judul itu tidak
ada di database, kartunya bisa diklik, dan SEMUANYA membalas 404** (diukur 8 dari 8 di produksi).

### Kenapa kartunya bisa muncul padahal tidak ada di database

`getAllDramasCached()` SENGAJA membaca `data/dramas.json` saat `next build`
(`lib/dramas.ts`, `NEXT_PHASE === "phase-production-build"`) supaya build tidak ikut mati kalau
Supabase bermasalah — pengaman yang benar, lahir dari insiden 2026-11-17, dan **tidak disentuh**.
Masalahnya berkas cadangan itu sudah melenceng: **42 judul lokal vs 40 di Supabase**.

Akibatnya `/katalog` & `/shorts` yang di-prerender ikut membawa 8 judul hantu **sampai halaman
itu menyegarkan diri (revalidate 1 menit)**. ⭐ **Itu sebabnya tangkapan layar owner memuatnya
justru beberapa menit sesudah rilis** — ada jendela pendek tiap habis deploy di mana katalog
menampilkan isi berkas cadangan, bukan isi database. Siapa pun yang mengukur di luar jendela itu
akan melihat katalog bersih dan menyimpulkan tidak ada masalah.

Yang dibuang: `over-your-dead-body` · `transformers-the-last-knight` · `spider-man-brand-new-day` ·
`avengers-doomsday` · `predator-badlands` · `28-years-later-the-bone-temple` ·
`fireworks-wednesday` · `the-dark-knight`.

### Dua keputusan yang menahan kerusakan

1. **Daftar id TIDAK ditulis tangan** — skrip pembuangnya menghitung selisih berkas lokal vs
   katalog produksi, dengan dua pagar: batal kalau katalog produksi terbaca <30 judul (tanda
   database sedang bermasalah), batal kalau yang akan dibuang >12 judul.
2. **TIDAK menimpa berkas dengan isi `/api/dramas`.** Keluaran API itu tidak memuat **10 field**
   yang ada di berkas lokal (`kind`, `imdbId`, `genre`, `director`, `writer`, `stars`, `country`,
   `language`, `contentRating`, `imdbVotes`), jadi "menyegarkan" dengan cara itu justru menghapus
   data. Hasil akhirnya: **201 baris dihapus, NOL baris lain berubah.**

### Yang diperiksa sebelum dihapus — dan hampir terlewat

❓ "Kalau ketujuh kartu itu satu-satunya isi barisnya, apakah barisnya jadi kosong?"
✅ **Tidak.** Diperiksa langsung ke Supabase: `dramas?kind=eq.movie` memulangkan **`[]`** — produksi
memang punya **nol** drama bertipe film. Jadi membuang kedelapannya membuat berkas cadangan
**sama dengan kenyataan**, bukan mengosongkan sesuatu yang hidup.
⚠️ `avengers-doomsday` masih muncul di halaman, dan itu **BENAR**: yang tersisa adalah film Playly
asli di `/tonton/avengers-doomsday-1795277615240` — judul hidup dengan id angka, beda dari slug
hantu. Jangan ikut dihapus.

### Bukti

| Yang diukur | Hasil |
|---|---|
| Build ulang lokal → tautan `/drama/<hantu>` di semua halaman prerender | **0** |
| `origin/main:data/dramas.json` (yang dipakai Railway saat build) | **34 judul · 0 hantu · 0 movie** |
| Produksi sesudah rilis: `/katalog` `/shorts` `/beranda` `/discover` | **0 tautan hantu** (4 dari 4 halaman) |
| Enam alamat utama | **200** |
| Gerbang | build exit 0 · tsc 0 error · 208 berkas / **2942 tes hijau** · nol berkas rahasia |

⚠️ **BATAS KEJUJURAN pengukuran ini:** perubahannya **data saja, nol kode**, sehingga nama berkas
JS produksi TIDAK berubah — artinya **tidak ada penanda dari luar** yang bisa membuktikan build
mana yang sedang tayang. Yang terbukti: berkas penyebabnya sudah bersih di `origin/main` (jadi
build mana pun sesudah ini mustahil memuatnya) dan produksi saat ini nol tautan hantu. Memastikan
deployment-nya `success` tetap perlu mata owner di panel Railway.

🪤 `tests/jeda-koin-iklan.test.ts` merah LAGI karena batas waktu 5 detik (2 dari 3 jalan penuh
hari ini), lalu hijau saat diulang dan lulus 7/7 saat dijalankan sendirian. Frekuensinya naik —
kalau mengganggu lagi, naikkan `testTimeout` khusus berkas itu; ia mengimpor 9 modul route
sekaligus, jadi lambat karena pemuatan, bukan karena logika.

### 🔴 Masih melenceng, belum disentuh

Kebalikannya juga ada: **6 drama yang HIDUP di produksi belum ada di berkas cadangan**
(`master-pedang-yang-diremehkan`, `diremehkan-istana-bangkit-sebagai-dewa-abadi`,
`putrinya-disakiti-dewa-perang-akhirnya-bangkit`, `dikira-sopir-lemah-ternyata-raja-perang`,
`satu-pukulan-menantu-lemah-jadi-legenda`, `suami-mengkhianatinya-setelah-7-tahun`). Artinya kalau
Supabase mati, keenamnya tidak ikut tampil di jaring pengaman. Membetulkannya harus membaca
langsung tabel Supabase (`dramas?select=*`), BUKAN `/api/dramas`, supaya 10 field itu tidak hilang.

💡 **Penjaga yang belum dipasang:** drift ini tak bisa ditangkap tes offline. Yang cocok adalah
robot terjadwal seperti `.github/workflows/keep-db-awake.yml` yang membandingkan
`data/dramas.json` dengan `/api/dramas` lalu gagal kalau berbeda — belum diusulkan ke owner.

---

## 2026-11-27 — 🎬 Pemutar drama tak lagi DIAM saat sumber videonya bermasalah + 📋 70 film Playly tanpa berkas

### Yang dilaporkan owner & apa yang sebenarnya terjadi

Owner mengirim dua tangkapan layar (judul berbeda, dua-duanya Eps 2): layar hitam,
`0:00 / 0:00`, tombol play, **tanpa satu pun pesan**. Penelusurannya menemukan DUA hal
yang berbeda — satu gangguan sementara, satu cacat kode yang nyata.

**(1) Gangguan sementara — bukan kode kita.** Terowongan video `morgan-gorgeous-bent-ashley`
turun ke **21–85 KB/detik** (diukur 5 sampel + satu sapuan 2 MB) padahal satu episode 2 menit
berukuran 27,2 MB **butuh 231 KB/detik** — angka itu dihitung dari `moov` berkasnya sendiri,
bukan dikira-kira. Lalu terowongannya **mati total**; agent PC backup baru melaporkan alamat
pengganti (`tries-priced-aurora-sacred`) pada **06:50 UTC**, 13 menit kemudian. Sesudah itu
kecepatannya **393–564 KB/detik** dan video jalan normal — dibuktikan di Chrome sungguhan
(`readyState 4`, durasi 139 detik, maju sampai detik ke-20).

🪤 **RALAT atas kesimpulan saya sendiri pagi ini.** Saya sempat menyimpulkan "jalur kirim PC
backup mentok" dari uji 8 aliran paralel yang justru lebih lambat (26 KB/dtk) daripada 1 aliran
(52 KB/dtk). Itu **keliru**: begitu terowongan berganti, mesin yang sama menarik 564 KB/detik.
Yang mentok adalah **sesi terowongan yang sedang sekarat**, bukan jatah internet PC-nya.
⭐ Pelajarannya: sebelum menyimpulkan "jalur mentok", **ukur ulang sesudah sesi terowongan
berganti** — satu sesi yang sakit menyamar sempurna sebagai jaringan yang sempit.

**(2) Cacat kode yang nyata — sudah diperbaiki.** Panel *"Video sedang tidak bisa diputar +
Coba lagi"* **hanya** digambar kalau elemen `<video>` melempar event `error`. Saat sumbernya
cuma LAMBAT atau alamatnya basi, error itu **tidak pernah** dilempar — pemutar menunggu
selamanya, diam. Penonton melihat situs rusak tanpa satu tombol pun.

Perbaikannya 2 langkah, **hanya di episode aktif**:
1. lewat **12 detik** tanpa metadata → buang alamat yang dipegang halaman, **minta alamat BARU**.
   Alamat quick tunnel berganti acak tiap PC backup restart, jadi "alamat di tangan sudah basi"
   adalah tebakan pertama yang paling mungkin benar — dan sembuh tanpa penonton menyentuh apa pun.
2. alamat baru pun nihil → panel + tombol Coba lagi.

Kalimat panelnya ikut dibetulkan: dulu *"sumber videonya sedang mati"* (membuat penonton pergi),
kini *"sedang bermasalah atau sangat lambat — tekan Coba lagi"*.

Keputusannya di fungsi MURNI `decideVideoStuck` (`lib/video.ts`), bersebelahan dengan
`decideVideoError` yang polanya sama. Ambang 12 detik berbasis ukuran: `moov` ±137 KB tiba
<1 detik pada sumber sehat, ±7 detik pada sumber sekarat 21 KB/dtk.

🎯 **Dibuktikan di Chrome SUNGGUHAN atas build produksi lokal, 3 skenario:**

| Keadaan | Panel | Permintaan alamat ep aktif |
|---|---|---|
| Sehat (kontrol) | tidak muncul ✅ | 1× — penjaga diam ✅ |
| **Menggantung** (gejala owner, tanpa error) | muncul ✅ | **2×** — sembuh sendiri dulu ✅ |
| Terputus (memicu error) | muncul ✅ | 1× — jalur lama utuh ✅ |

🪤 **Memblokir host TIDAK cukup untuk menguji ini** — blokir memicu `error`, jadi yang teruji
malah jalur LAMA (percobaan pertama saya tertipu begini). Tiruan yang benar: CDP `Fetch` menahan
permintaan dan **tak pernah menjawabnya**.

🪤 **Server lokal TIDAK bisa memutar video drama** — kunci penanda tangan hanya ada di Railway,
jadi alamat buatan lokal ditolak tunnel **403**. Uji jalur sehat harus membelokkan permintaan ke
alamat PRODUKSI yang tanda tangannya sah; tanpa itu "kontrol"-nya gagal palsu.

🔴 **Yang TIDAK diperbaiki (di luar kode):** ini tidak membuat sumbernya lebih cepat. Selama
video drama disiarkan dari PC backup lewat **quick tunnel gratis** (alamat acak, berganti tiap
restart), kejadian ini **akan terulang** — bedanya penonton kini diberi tahu dan sebagian kasus
sembuh sendiri. Dua jalan keluar permanen: **named tunnel** (`pc-backup-agent/README.md` Bagian B)
atau **pindahkan video drama ke tempat yang sama dengan film** (R2, terukur 1.517 KB/detik).

### 📋 Pindai TUNTAS film Playly: 70 dari 651 (10,8%) berkasnya hilang

Catatan 26 Nov memperkirakan "~8% dari 2 dari 25 sampel". Hasil pindai menyeluruh: **70 mati,
581 sehat, nol "tidak tahu"**. Daftar id + judul: `docs/film-playly-tanpa-berkas-2026-11-27.txt`.
Rencana + cara mengulang: `docs/lintasai/rencana/2026-11-27-film-playly-tanpa-berkas.md`.

🪤 **Jebakan paling mahal: "tidak tahu" yang BERKELOMPOK BERURUTAN = alat ukurnya terlalu cepat,
bukan datanya aneh.** Putaran 1 (2 pekerja, jeda 0,4 dtk) menyisakan 139 "tidak tahu" dalam 4 blok
berurutan; putaran 2 (1 pekerja, jeda 0,7 dtk, ulang 3×) membereskannya jadi 118 sehat +
**21 mati tambahan**. Berhenti di putaran 1 = melewatkan 21 film.

🔴 **BUG BARU yang ikut ketemu, BELUM diperbaiki:** Cloudflare **mengganti** badan balasan 5xx
dengan halaman errornya sendiri (`error code: 502` teks polos) sedangkan **4xx diteruskan utuh**.
Akibatnya `res.json()` di `app/components/player/PlaylyPlayer.tsx:173` melempar dan penonton film
mati melihat **"Gagal menghubungi server. Cek koneksi lalu coba lagi."** — menyalahkan koneksinya
sendiri. Regresi dari pindah domain 26 Nov, bukan dari kode. Usul perbaikan ada di berkas rencana
(410 Gone + parse defensif).

⏸️ **Tahap B (menyembunyikan 70 film itu) MENUNGGU keputusan owner** — belum dikerjakan.

### Sisa kerapian

- `nobar-server/README.md:72` diralat: alasan Redeploy yang benar adalah simpanan ISR 300 detik,
  bukan "browser memblokir" — CSP produksi terukur `Report-Only` (`next.config.ts:213`).
- `pc-backup-agent/cek-jalur-kirim.ps1` BARU: alat diagnosa "kenapa video tersendat", hanya
  membaca. Lolos parse PowerShell 5.1, nol byte non-ASCII, dijalankan penuh exit 0.
- 🧹 `Downloads/env-nobar-server.txt` (berisi `NOBAR_SECRET`) **masih ada** — owner belum memutuskan
  hapus/simpan.

---

## 2026-11-26 — ✅ `db8180b` TAYANG: pengalihan 308 AKTIF & terbukti aman · rail landscape DITUNDA owner

### Pengalihan 308 sudah hidup — diukur di produksi, bukan dibaca dari kode

🔴 **Titik paling berbahaya diuji lebih dulu: `/api` TIDAK ikut dialihkan.** Kalau sampai ikut,
video baru dari Playly berhenti masuk dan robot penjaga database gagal — **dua-duanya tanpa satu
pun gejala di layar**.

| Dipanggil di alamat Railway lama | Hasil |
|---|---|
| `/api/dramas` (robot keep-db-awake) | **200**, bukan 308 ✅ |
| `/api/webhooks/playly` (webhook mitra) | **405** — route hidup, hanya menolak GET ✅ |
| `/api/health` | **200** ✅ |
| `/api/teaser?id=…&ep=1` (agent PC backup) | **307 ke tunnel Cloudflare** — itu pengalihan ASLI milik endpoint-nya, bukan pengalihan domain ✅ |

| Halaman penonton | Hasil |
|---|---|
| `/` · `/beranda` · `/film` · `/drama/<id>` · `/sitemap.xml` | **308 → `layarindo.com<path>`**, path utuh ✅ |
| `www.layarindo.com/film?ref=uji` | **308 → `layarindo.com/film?ref=uji`** — query ikut terbawa ✅ |
| Rantai dari alamat Railway lama | **1 lompatan**, berakhir **200** ✅ |
| Rantai dari `dramaapp.vercel.app` | **2 lompatan**, berakhir **200** — masih lewat Railway dulu ✅ |
| 7 alamat di `layarindo.com` (termasuk `/tonton/<id>` & `/admin/bantuan`) | semua **200** ✅ |

📌 **Sisa kerapian, bukan kerusakan:** Vercel masih menunjuk alamat Railway, jadi pengunjung lama
dari sana lewat 2 lompatan. Rapikan jadi langsung ke `https://layarindo.com` saat menyentuh
Vercel lagi.

### 🔴 Rail `/feed` saat HP dimiringkan — DITUNDA atas keputusan owner

Owner 2026-11-26: *"catat aja dulu"*. **Tidak dikerjakan, tidak ada kode yang disentuh.**

Temuan lengkapnya — angka hasil ukur, arah perbaikan yang mungkin, dan **cara mengulang
pengukuran tanpa mulai dari nol** — disimpan di
`docs/lintasai/rencana/2026-11-26-rail-feed-terpotong-landscape.md`, dengan penunjuk di
`docs/lintasai/INDEX.md`.

Ringkasnya: rail keluar layar **82–134px saat HP dimiringkan** (avatar + Suka hilang, Komen
separuh, dan tombol yang tak terlihat **tak bisa diketuk**); di HP **tegak aman** (jarak 102px di
360×640). Lapor & Chat memperparah dari ~24px jadi 134px — **bukan** menciptakan masalahnya.

🪤 Tiga jebakan yang akan memakan waktu sesi berikutnya kalau tak dibaca dulu: **(1)** ukur pakai
CDP `Emulation.setDeviceMetricsOverride`, BUKAN `--window-size` (lolos palsu); **(2)** localhost
tak bisa dipakai — rail tak dirender sama sekali saat video gagal, layar bersih tanpa rail
gampang disalahartikan "sudah beres"; **(3)** Chrome headless bilang "sumber video mati" bahkan
di produksi — artefak headless, dibantah oleh `/api/teaser` yang berakhir **200**.

---

## 2026-11-26 — ✅ `698d32a` TAYANG (logo Layarindo) · 🔴 INSIDEN: Supabase DOWN menggagalkan deploy

### Yang tayang

Logo **Layarindo** kini dipakai di `/login`, `/daftar`, `/profile`, dan TopNav — menggantikan
`/logo.png` (bertuliskan "DRAMA KU") & `/logo-mark.png` (huruf "D" bermahkota) yang tertinggal
sejak penggantian nama 2026-11-24. Dua teks "DramaKu" di Nonton Bareng kini dibaca dari
`SITE_NAME`. Ikut tersimpan: perombakan halaman login (sesi lain), perbaikan IMDb, laporan audit
14 Nov, dan `data/viewers.json` ditutup dari git.

**Diukur di produksi sesudah tayang:** 10 alamat **200** (termasuk `/login` `/daftar` `/profile`
`/my-list` `/admin/bantuan`) · `/api/dramas` **200** · video Playly **200** · video drama **307**
· **nol** kemunculan "DramaKu" di 5 halaman (Layarindo 19–30× per halaman) · ketiga halaman
hanya memuat `logo-layarindo*.png`.

### 🔴 INSIDEN — Supabase DOWN, dan itulah yang menggagalkan deploy

Deploy `698d32a` pertama **FAILED**. Log Railway:

```
Failed to build /beranda (attempt 2 of 3) because it took more than 60 seconds
[playly] daftar video webhook tidak terbaca: Supabase select 504: upstream request timeout
Failed to build /beranda after 3 attempts. Export encountered an error, exiting the build.
```

🪤 **Jangan salah menuduh kode.** Dibuktikan dengan menghubungi Supabase LANGSUNG dari komputer
ini, bukan lewat Railway: **HTTP 503 `upstream connect error ... connection timeout`** tiga kali
berturut-turut, lalu satu percobaan timeout penuh 40 detik. Gerbang lokal atas kode yang SAMA
persis build-nya sukses, dan deploy sebelumnya (`db8180b`) sukses 2 jam sebelumnya.

**Dampak nyata ke penonton selama Supabase mati — sebagian, bukan total:**

| Masih jalan | Rusak |
|---|---|
| `/` `/beranda` `/film` `/katalog` `/drama/<id>` → **200** (disajikan dari versi statis) | `/api/dramas` → **500** |
| Video **drama** (`/api/teaser`) → **307** | Video **film Playly** → **404** |

⚠️ **Kenapa film Playly ikut mati padahal videonya di R2, bukan di Supabase:** sebelum melayani,
`app/api/playly/video/route.ts` memeriksa dulu apakah id-nya ada di daftar video yang diizinkan
(gerbang anti-IDOR), dan daftar itu dibaca dari database. Database mati → daftar kosong → SEMUA
film ditolak 404. Drama tidak lewat pemeriksaan itu, jadi tetap jalan. **Ini perilaku yang benar
(gagal-mengunci, bukan gagal-membuka)** — dicatat supaya 404 massal pada film tidak dikira
kerusakan Playly atau izin domain.

**Pulih sendiri.** Diukur ulang: 5/5 **HTTP 200** dalam 0,03–0,10 detik, `/api/dramas` **200**
dengan **41 judul**, video Playly **200**. Sesudah itu deploy diulang dan berhasil.
Nol perubahan kode di antara deploy yang gagal dan yang berhasil.

### 🪤 Gerbang: exit 127 TERJADI JUGA DI DEPAN, bukan cuma di latar

Hari ini gerbang gagal dua kali berturut-turut karena **mesin berat**, bukan kode:
1. `npm test` — satu tes (`tests/jeda-koin-iklan.test.ts`) kehabisan waktu 5 detik saat 208
   berkas berebut CPU. Dijalankan SENDIRIAN: **7/7 lulus**.
2. `npm run build` — `Next.js build worker exited with code: 4294967295` sesudah kompilasi
   sukses. Disk DICEK dan sehat (C 56 GB, D 47 GB kosong).

Percobaan ketiga **LOLOS 5/5** tanpa satu pun perubahan. ⭐ **Aturan: exit 127 / worker crash di
mesin ini berarti "mati di tengah", BUKAN "kode rusak" — ULANGI dulu sebelum menyimpulkan.**
Bahayanya: output yang putus masih menyisakan beberapa baris `✓ lolos` dari langkah awal, jadi
sekilas terbaca seperti gerbang hijau padahal tesnya belum pernah selesai.

### 🪤 Penjaga rahasia menolak commit — dan itu BENAR

`LAPORAN-AKHIR-AUDIT-KEAMANAN.txt` memuat kunci contoh AWS (`AKIA…EXAMPLE`) secara utuh. Pola
hook `AKIA[0-9A-Z]{16}` tidak bisa membedakan kunci contoh dari kunci asli — dan memang **tidak
boleh bisa**. Yang dibetulkan **penulisan di laporan**, BUKAN penjaganya; `--no-verify` sengaja
TIDAK dipakai, sebab komentar di dalam hook itu sendiri memperingatkan bahwa penjaga yang rutin
ditembus melatih kebiasaan menerobos.

### ✅ IKON SELESAI & TAYANG lewat `96cb465` — digambar ulang sebagai VEKTOR, sumbernya kini ada di repo

Semula ditulis sebagai "butuh berkas dari owner". Owner justru meminta AI yang membuatkannya
(2026-11-26), jadi ketiga ikon digambar ulang dan **lubang sumbernya ikut ditutup**.

🎯 **Bukti TAYANG — berkasnya diunduh dari produksi dan DILIHAT, bukan cuma dicek status 200:**
`/favicon.ico` **3.015 byte** (ukuran berkas BARU — dipakai sebagai penanda tayang, sebab 200
saja tetap keluar untuk berkas lama) · `/icon.png` **512×512 RGBA** · `/apple-icon.png`
**2.529 byte** · `/logo-layarindo-ikon.svg` ikut tersaji. Gerbang sebelum push: **LOLOS 5/5**
(208 berkas / 2934 tes).

🪤 **Ikon tab paling keras di-cache browser.** Kalau masih terlihat huruf "D" sesudah rilis,
buka `layarindo.com/favicon.ico` langsung atau pakai jendela penyamaran — itu cache browser,
bukan bukti gagal tayang.

| Berkas | Ukuran | Dipakai |
|---|---|---|
| `app/icon.png` | 512×512 | ikon aplikasi & layar utama Android |
| `app/apple-icon.png` | 180×180 | ikon layar utama iPhone |
| `app/favicon.ico` | 16 + 32 + 48 dalam satu berkas | ikon tab browser |
| **`public/logo-layarindo-ikon.svg`** | vektor | **SUMBERNYA — jangan dihapus** |

⭐ **Yang paling penting di sini bukan ikonnya, melainkan SUMBERNYA.** Masalah hari ini muncul
justru karena repo cuma punya logo raster kecil (`logo-layarindo.png` 423×96 dan
`logo-layarindo-lambang.png` 134×96) dan **nol berkas sumber** — diperbesar ke 512 hasilnya
pecah, digambar ulang pun tak ada acuan. Berkas SVG itu menutup lubang tersebut: di dalamnya
ada cara membuat ulang ketiga ikon memakai Chrome yang sudah terpasang, tanpa perkakas desain.

**Bentuk:** kotak membulat gradasi emas + huruf "L" putih + segitiga play. Warna diambil dari
palet resmi `app/globals.css` (`--color-emas-400 #fdb239` · `-500 #f37e1a` · `-700 #e55204`),
bukan dikira-kira dari gambar. Dipilih owner dari **tiga usulan**, sesudah melihat simulasi
32px & 16px-nya — bentuknya SENGAJA lebih sederhana daripada lambang di header (yang melengkung
+ berkilau), sebab detail itu jadi bubur di ukuran tab browser.

🪤 **`--default-background-color=00000000` WAJIB saat merender.** Tanpa itu, sudut di luar
lengkungan `rx` keluar PUTIH, bukan transparan — ikon lalu tampak sebagai kotak putih di latar
gelap. Ketiga PNG sudah diverifikasi bertipe warna 6 (RGBA).

🪤 **Chrome headless lima render berturut-turut kena batas waktu** di mesin ini (sama seperti
gerbang yang crash dua kali hari ini). Pecah jadi beberapa perintah; dua berkas pertama sudah
jadi sebelum timeout, jadi periksa dulu apa yang sudah ada sebelum mengulang dari nol.

---

## 2026-11-26 — 🔀 Merge `feat/domain-layarindo` + 📏 TEMUAN BARU: rail `/feed` terpotong saat HP DIMIRINGKAN

### ✅ `0f0102f` TAYANG — perbaikan layar penuh HP terbukti hidup

Diukur dari berkas JS yang BENAR-BENAR dikirim ke browser penonton
(`/_next/static/chunks/…`), bukan dari kode lokal:
`Putar di Pop-up` → `className:"hidden size-9 … sm:flex"` · `Layar penuh` →
`className:"flex size-9 …"` **tanpa** `hidden`. Persis dua arah yang dijaga tes.
Smoke test `/` `/film` `/tonton/<id>` `/api/health` → **200**.

### 🔀 Branch rekan `feat/domain-layarindo` ditarik (merge, bukan fast-forward)

Gerbang **LOLOS 5/5** — build ✓ · tsc 0 error · **207 berkas / 2930 tes** · nol berkas rahasia.

🪤 **Gerbang pertama untuk merge ini MEMBERI exit 127 PALSU.** Outputnya berhenti di tengah
`npm test` lalu melapor "perintah tak ditemukan". Disk DICEK dan sehat (C 58 GB, D 49 GB kosong),
jadi bukan kehabisan ruang — ini jebakan `npm` yang dijalankan di LATAR di mesin ini. Dijalankan
ulang di DEPAN: exit 0, lolos 5/5. **Pelajaran: untuk gerbang, jangan pakai latar — exit 127 di
sini berarti "mati di tengah", BUKAN "perintah tidak ada", dan membacanya sebagai lolos berarti
merilis tanpa pernah menjalankan tes.**

---

### 🔴 TEMUAN BARU — rail `/feed` KELUAR LAYAR saat HP dimiringkan

Owner meminta pemutar drama `/feed` diperiksa (komponennya lain dari `/tonton`:
`ActionRail` + `PlayerControls`). Hasilnya **bukan** yang diduga siapa pun.

⚠️ **Dugaan awal AI SALAH dan dikoreksi di sini supaya tidak diwarisi sesi berikutnya:**
dihitung seolah rail digantung dari dasar LAYAR, padahal digantung dari dasar **kotak video** —
panggung ber-`maxWidth: calc(100dvh * rasio)` / `maxHeight: calc(100vw / rasio)`
(`FeedPlayer.tsx:785`). Titik gantungnya ikut rasio video, jadi angka dari hitungan kasar tidak
berlaku. **Yang di bawah ini DIUKUR**, bukan dihitung: lebar/tinggi halaman dipaksa lewat CDP
(`Emulation.setDeviceMetricsOverride`) — BUKAN `--window-size`, yang hanya mengatur jendela dan
membuat uji "muat di layar HP" lolos palsu.

**HP TEGAK — aman, kekhawatiran rekan tidak terbukti:**

| Layar | Pucuk rail | Dasar tombol gerigi | Jarak |
|---|---|---|---|
| 360×640 | 146 | 44 | **+102px** ✅ |
| 360×560 | 66 | 44 | **+22px** ✅ mepet |
| 375×500 | 6 | 44 | **−38px** ❌ |
| 320×480 | −14 | 44 | **−58px** ❌ |

**HP DIMIRINGKAN (landscape) — rail keluar layar:**

| Layar | Pucuk rail |
|---|---|
| 640×360 | **−134px** |
| 844×390 | **−104px** |
| 915×412 | **−82px** |

Minus = pucuk rail di LUAR layar. Pada 640×360 sekitar **134px teratas terpotong**: avatar dan
tombol **Suka** hilang seluruhnya, **Komen** separuh. **Tombol yang tak terlihat juga tak bisa
diketuk** — dan memiringkan HP justru cara orang menonton video.

Rail terukur **366px** dengan **7 item** (avatar · Suka · Komen · Simpan · Bagikan · Lapor ·
Chat). Pada drama yang punya sumber unduhan, tombol **Unduh** menambah satu item lagi (+55px) —
belum diukur, jadi jangan dianggap sama.

**Bukan sepenuhnya bug baru, dan ini penting supaya tidak salah menyalahkan rilis kemarin:**
hitungan (BUKAN ukuran) menunjukkan sebelum Lapor & Chat ditambahkan rail 110px lebih pendek,
jadi terpotongnya hanya ~24px — nyaris tak terasa. Fitur kemarin **memperparah** masalah lama.

🔎 **Belum diputuskan owner** apakah diperbaiki. Kalau nanti dikerjakan, jangan ulangi pengukuran
dari nol — skrip CDP-nya sudah terbukti jalan, polanya: tab baru lewat `/json/new`,
`Emulation.setDeviceMetricsOverride`, lalu `Runtime.evaluate` membaca `getBoundingClientRect`.
Timeout per-perintah WAJIB, kalau tidak kegagalan tampil sebagai gantung tanpa pesan.

🪤 **Localhost TIDAK bisa dipakai menguji ini.** Video drama tidak bisa diputar dari localhost
(tercatat di `docs/panduan-lokal-rekan.md`), dan saat video gagal **rail tidak dirender sama
sekali** — layarnya terlihat "normal tanpa rail", gampang disalahartikan sebagai "rail sudah
hilang/diperbaiki". Ukur di produksi.

🪤 **Chrome headless juga menampilkan "Sumber videonya sedang mati" di PRODUKSI.** Itu
**artefak browser headless, BUKAN kerusakan produksi** — dibuktikan terpisah: `/api/teaser`
mengalihkan ke tunnel Cloudflare dan berakhir **HTTP 200**. Jangan jadikan tangkapan layar
headless sebagai bukti video mati.

---

## 2026-11-26 — 📱 Tombol LAYAR PENUH hilang di HP pada pemutar film `/tonton` — DIPERBAIKI

🐞 **Bug LOLOS KE PRODUKSI, dilaporkan owner** dengan dua tangkapan layar: baris kontrol pemutar
film UTUH di laptop (`⧉ ⋮ ⤢` lengkap di kanan) tapi **TERPOTONG di HP** — hanya `⧉` (Pop-up) yang
menggantung di tepi, sedangkan **⋮ dan ⤢ (layar penuh) hilang sama sekali**.

**Sebabnya, bukan tebakan:** baris kontrol di `app/components/player/PlaylyPlayer.tsx:489` adalah
satu jalur `flex` yang **tidak boleh patah** (`flex-wrap` tak ada) berisi tombol yang **tidak bisa
menyusut** (`size-9` = 36px tetap). Isinya 7 tombol + angka durasi. Di layar HP total lebarnya
melewati lebar layar, jadi yang paling kanan terdorong KELUAR. Nol error, nol gejala di tes —
tombolnya ada di kode, cuma tidak kebagian tempat.

**Keputusan owner (popup, 2026-11-26): korbankan PiP, bukan layar penuh.** Pop-up (video
mengambang sambil membuka aplikasi lain) paling jarang dipakai di HP dan banyak browser HP tak
mendukungnya; layar penuh dipakai hampir tiap kali menonton. Dua pilihan lain yang ditawarkan —
mengecilkan semua tombol jadi 32px (di bawah ambang sentuh 44px, gampang salah tekan) dan
menurunkan 3 tombol kanan ke baris kedua (kontrol jadi lebih tinggi, menutupi lebih banyak
gambar) — ditolak owner.

**Perubahannya satu kelas:** tombol PiP `flex` → **`hidden … sm:flex`**. Di laptop/tablet tetap
lengkap seperti sebelumnya; ukuran tombol lain TIDAK diubah.

⚠️ **`flex` DIGANTI, bukan ditambahi `hidden`.** Dua kelas display di satu elemen saling menimpa
tergantung urutan di CSS hasil build — hal yang tidak terlihat dari berkas sumbernya, jadi
"kelihatan benar" tapi bisa berperilaku lain.

### 🛡️ Penjaga permanen: `tests/pemutar-playly-kontrol-hp.test.ts` (4 tes)

Dijaga DUA arah, karena memperbaiki satu sisi gampang merusak sisi lain diam-diam:
(a) PiP wajib `hidden` + `sm:flex`; (b) **layar penuh wajib TETAP tampil di HP** — kalau suatu
saat ikut diberi `hidden`, bug aslinya kembali persis.

✅ **Diuji-balik, bukan cuma dijalankan:** perbaikan sengaja dibatalkan sementara → **2 dari 4 tes
langsung MERAH**; berkas lalu dipulihkan dan dicek identik byte-per-byte. Penjaga yang tak pernah
bisa merah sama saja dengan tak ada.

🪤 **Tes ini membuang komentar `/* … */` sebelum memeriksa kode** — meniru
`tests/action-rail-tampil.test.ts:66`. Tanpa itu, komentar di `PlaylyPlayer.tsx` yang MENYEBUT
nama kelas akan membuat tesnya hijau walau kelasnya sudah lenyap dari kode sungguhan.

🔎 **Belum diperiksa, jujur dicatat:** pemutar drama `/feed` memakai komponen LAIN
(`PlayerControls.tsx`, tata letaknya beda — volume & layar penuh menempel di samping angka
durasi). Owner tidak melaporkan masalah di sana dan belum diukur, jadi JANGAN diasumsikan ikut
terpotong maupun ikut aman.

---

## 2026-11-26 — 💬 RILIS `bf681c7` TAYANG: Live Chat member + Report Video + dashboard admin

✅ **Kerja rekan (Yusup) dari branch `feat/live-chat-laporan-video`, ditarik & dirilis owner hari
ini.** 1 commit · 32 berkas · +2.671 baris. `4395e0e` → `bf681c7` di **kedua** remote.

**Apa isinya:** member bisa melaporkan video bermasalah (7 jenis masalah + keterangan) dan
mengobrol dengan admin; admin melayaninya dari halaman baru `/admin/bantuan` (tab Laporan + tab
Live Chat, menu samping "Laporan & Chat" dengan angka merah). "Real-time"-nya = **polling**
(5 dtk saat chat terbuka, 60 dtk saat tertutup), bukan WebSocket.

**Nol prasyarat SQL/env** — penyimpanan menumpang tabel **`app_data`** yang sudah ada, satu
dokumen per laporan/pesan (`laporan-video:<uuid>`, `chat-pesan:<utas>:<uuid>`). Dipilih karena
DDL masih tertutup; utang tekniknya ditulis rekan di `lib/kumpulan-dokumen.ts` (urut & batas di
sisi aplikasi tanpa index — daftar admin dibatasi 500 laporan & 300 utas terbaru).

**Yang diperiksa SEBELUM ditarik** (bukan percaya begitu saja):
- Branch **0 commit tertinggal** dari `main`, dan **nol tabrakan** dengan 13 berkas sesi lain
  yang belum di-commit di folder ini — keduanya diukur, bukan diasumsikan.
- Tidak menyentuh `HANDOFF.md` / `antrean-deploy.md` / `docs/lintasai/INDEX.md`.
- `.gitignore` menutup `data/kumpulan-dokumen.json` (berisi email + isi chat member).

**Gerbang `npm run gerbang`: LOLOS 5/5** — build ✓ · `tsc` 0 error · **206 berkas / 2.924 tes**
· nol berkas rahasia di 32 berkas antrean push.

🎯 **Bukti TAYANG diukur di situs sungguhan:** `/` `/beranda` `/film` `/katalog` `/api/dramas`
`/admin/bantuan` `/api/health` → ketujuhnya **200** · `/api/health`
`{"ok":true,"sumberData":"database"}` · katalog **41 judul**.

🔒 **Pengaman DIUJI, bukan dibaca** — keempat endpoint baru menolak tanpa sesi:
`/api/chat` **401** (*"Masuk dulu untuk memakai Live Chat."*) · `/api/admin/chat`,
`/api/admin/laporan-video`, `/api/admin/bantuan` ketiganya **401 Unauthorized**.

### 🔴 Dua hal yang BELUM terbukti — hanya mata owner yang bisa

1. **Rail pemutar `/feed` kini 7 ikon** dan digantung dari bawah. Rekan sendiri yang meminta ini
   dicek di HP berlayar pendek: pucuk rail bisa mendekati tombol Kembali/gerigi di atas.
   Tes hijau TIDAK membuktikan tata letak.
2. **Alur ujung-ke-ujung**: kirim 1 laporan + 1 chat sebagai member biasa, pastikan muncul di
   `/admin/bantuan`. Yang sudah dibuktikan baru "pintunya terkunci untuk orang luar", belum
   "isinya sampai ke admin".

🪤 **Catatan usang di dokumen rekan** (`docs/serah-terima/2026-11-25-live-chat-laporan-video.md`):
alasan memilih polling ditulis *"Vercel tak bisa menahan koneksi WebSocket"* — situs ini sudah
di **Railway** sejak 2026-10-15. Pilihan polling-nya tetap sah, alasannya yang kedaluwarsa.

### ⏸️ Branch kedua rekan BELUM ditarik: `feat/domain-layarindo` (`5bec168`)

Sudah diperiksa dari sisi owner dan **bersih**, tinggal keputusan menarik:
- Isinya: pengalihan permanen **308** dari alamat Railway lama + `www.layarindo.com` →
  `https://layarindo.com`, plus 2 nilai cadangan (`lib/site.ts`, `scripts/e2e-tahap7.mjs`).
- **Pengecualian `/api/*` TERBUKTI bekerja** — diuji dengan mesin rute Next.js yang dipakai
  project ini (`next/dist/compiled/path-to-regexp`): `/` `/beranda` `/robots.txt` `/sitemap.xml`
  dialihkan; `/api/dramas` & `/api/webhooks/playly` **tidak**. Jadi webhook Playly, robot
  keep-db-awake, dan agent PC backup aman.
- **Keputusan rekan (commit `5bec168`): `KEEPALIVE_SITES` & `DRAMAAPP_SITUS_URL` SENGAJA tetap
  alamat Railway** — keduanya hanya memanggil `/api`, jadi dijawab Railway langsung tanpa lewat
  Cloudflare. **Owner tidak perlu menyetel apa pun.** Ganti hanya sebelum alamat Railway dimatikan.
- ⚠️ **308 disimpan browser.** Rollback lewat variabel menghentikan pengalihan di server, tapi
  pengunjung yang sudah terlanjur dialihkan tetap dialihkan sampai cache browsernya habis.

---

## 2026-11-26 — 🌐 DOMAIN `layarindo.com` HIDUP di Railway (Tahap 6 — langkah 1-3 SELESAI)

✅ **`https://layarindo.com` dan `https://www.layarindo.com` dua-duanya melayani, HTTP 200.**
Ini menuntaskan langkah 2 & 3 dari `docs/migrasi-railway-tahap6-pindah-domain.md`. Domain
dibeli **rekan** (bukan owner) di **Dynadot** 2026-11-24, lalu **DNS-nya dipindah ke Cloudflare**
(`jarred.ns.cloudflare.com` / `keira.ns.cloudflare.com`). Owner hanya menambahkan domain di
panel Railway; pengisian DNS dikerjakan rekan.

**Diukur sendiri dari luar, bukan ditebak** (2026-11-26 02:0x UTC):

| Yang diperiksa | Hasil |
|---|---|
| `https://layarindo.com` | **200**, `x-powered-by: Next.js`, `x-railway-edge: sin1` |
| `https://www.layarindo.com` | **200** |
| `title` beranda | `Layarindo — Nonton Drama China Sub Indo Gratis` |
| `/api/health` | `{"ok":true,"sumberData":"database"}` |
| `/` `/beranda` `/katalog` `/login` `/api/dramas` `/robots.txt` `/sitemap.xml` | semua **200** |
| Situs lama `dramaapp-production-9e88.up.railway.app` | **200** — tetap jalan |
| TXT `_railway-verify` + `_railway-verify.www` | cocok persis dengan nilai Railway |

**Bentuk DNS yang dipakai** (bukan ANAME — catatan ini penting kalau nanti pindah lagi):
Dynadot memang punya ANAME, tapi DNS sudah telanjur dipindah ke **Cloudflare**, dan Cloudflare
**tidak menyediakan ANAME** karena punya **CNAME flattening** — CNAME di `@` boleh dan
diterjemahkan otomatis. Railway menyatakan CNAME flattening didukung.

| Type | Name | Value | Proxy |
|---|---|---|---|
| CNAME | `@` | `an90twgu.up.railway.app` | ON |
| CNAME | `www` | `u49yddbc.up.railway.app` | ON |
| TXT | `_railway-verify` | `railway-verify=a9b6…` | DNS only |
| TXT | `_railway-verify.www` | `railway-verify=9752…` | DNS only |

⚠️ **Dua tujuan CNAME-nya BERBEDA** (`an90twgu` untuk apex, `u49yddbc` untuk www). Railway
menerbitkan alamat unik per domain — tertukar = 404.

🪤 **Jebakan yang memakan satu putaran penuh: `XXXX`.** Daftar record dikirim ke rekan lewat chat
dengan dua nilai TXT yang ujungnya ditandai `XXXX` (penanda "belum lengkap", karena nilainya
terpotong di screenshot panel Railway). Rekan menyalinnya **apa adanya**, jadi DNS terpasang
berisi `…c8e77XXXX`. Akibatnya Railway menjawab `404 {"message":"Application not found"}` dengan
header `x-railway-fallback: true` — terbaca seperti domain salah arah, padahal jalurnya sudah
benar sampai Railway dan yang gagal cuma verifikasi kepemilikan. **Pelajaran: jangan pakai
penanda yang menyerupai isi aslinya** (hex/acak); pakai kalimat Indonesia yang jelas-jelas bukan
nilai, atau tahan pesannya sampai nilainya lengkap.

🔎 **Cara memeriksa ulang kapan pun** (nol akses panel, cukup dari komputer mana pun):

```bash
nslookup -type=TXT _railway-verify.layarindo.com 8.8.8.8
curl -s -o /dev/null -w "%{http_code}\n" https://layarindo.com
curl -s -I https://layarindo.com | grep -i x-railway
```

`x-railway-fallback: true` = Railway belum mengakui domainnya (verifikasi gagal).
Tanpa header itu + 200 = sudah diakui.

### ✅ LANGKAH 4 JUGA SELESAI — `NEXT_PUBLIC_SITE_URL` sudah diisi (hari yang sama)

Owner mengisi `NEXT_PUBLIC_SITE_URL=https://layarindo.com` di panel Railway lalu redeploy
(**success**). 🪤 Panel memunculkan dialog **"Variable overwrite detected"** — itu NORMAL:
variabelnya memang sudah ada sejak sebelumnya, jadi menimpanya justru yang dimaksud. Jangan
diurungkan kalau muncul lagi di kemudian hari.

**Diukur SESUDAH deploy, bukan ditebak:**

| Yang diukur | Sebelum | Sesudah |
|---|---|---|
| canonical beranda | alamat Railway lama | **`https://layarindo.com`** |
| `robots.txt` → Sitemap | alamat Railway lama | **`https://layarindo.com/sitemap.xml`** |
| `sitemap.xml` | 697 URL beralamat Railway | **698 URL, SEMUANYA `layarindo.com`** (railway lama **0**, vercel **0**) |
| `og:url` di `/drama/master-pedang-yang-diremehkan` | — | `https://layarindo.com/drama/…` |
| `/` `/beranda` `/film` `/discover` `/katalog` `/my-list` `/profile` `/api/dramas` | — | semua **200** |

✅ **Sinyal ke Google konsisten:** situs lama `dramaapp-production-9e88.up.railway.app` kini
**juga** menyebut canonical `https://layarindo.com`. Jadi kedua alamat sepakat soal mana yang
asli — bahaya "dua sinyal bertabrakan" yang diperingatkan
`docs/migrasi-railway-tahap6-pindah-domain.md` TIDAK terjadi, karena urutannya tidak dibalik.

**Pagar format yang perlu diketahui sebelum mengubah variabel ini lagi** (`lib/site.ts`):
garis miring di ujung AMAN (dibuang sendiri di `lib/site.ts:88`), tapi `http://` membuat
**build GAGAL** — ada `throw` yang sengaja dipasang di `lib/site.ts:69`. Nilai kosong juga sah
(jatuh ke `DEFAULT_SITE_URL`).

### 🔴 SISA PEKERJAAN

1. ~~Menunggu Playly~~ → ✅ **SELESAI 2026-11-26.** Playly sudah mendaftarkan `layarindo.com`.
   Dibuktikan owner sendiri: membuka `layarindo.com` **di HP** lalu memutar satu drama — video
   JALAN. Itu bukti yang menentukan untuk gerbang domain Playly; status 200 dari terminal tidak
   bisa membuktikannya, karena blokirnya terjadi di dalam pemutar, bukan di jaringan.

2. **Lima nilai cadangan masih menunjuk alamat Railway lama** — diverifikasi 2026-11-26,
   kelimanya memang masih berisi alamat lama. Daftar + akibatnya:
   `docs/migrasi-railway-tahap6-pindah-domain.md:429`. **Belum berbahaya** karena alamat lama
   masih **200**; baru jadi masalah kalau alamat itu dimatikan. Yang paling berbahaya
   `pc-backup-agent/start-video-services.ps1` (seluruh video mati, semua indikator tetap hijau)
   — dan edit di repo BELUM berarti hidup di PC backup, berkas itu disalin manual.
3. **Vercel masih mengalihkan ke alamat Railway, bukan ke domain baru.** Diukur 2026-11-26:
   `https://dramaapp.vercel.app` → **308** → `https://dramaapp-production-9e88.up.railway.app/`.
   Tidak rusak (rantainya tetap sampai ke situs yang benar, dan canonical di ujung sudah
   `layarindo.com`), tapi jadi dua lompatan. Rapikan jadi langsung ke `https://layarindo.com`
   saat menyentuh Vercel lagi.

---

## 2026-11-25 (sore) — 📱 Bar bawah HP dipasang di HALAMAN DEPAN `/` (✅ TAYANG lewat `7728ffc`)

**Laporan owner:** *"waktu itu sudah kita buat di bagian bawah untuk versi HP ada beranda, filter, film terbaru, bagikan kenapa sekarang tidak ada lagi"*.

**BUKAN kerusakan dari rilis `358d099`** — diperiksa, bukan dibantah: bar bawah UTUH di `/beranda`, `/discover`, `/film` (diukur dari HTML produksi, keempat tab ada). Yang kosong hanya **`/`**, dan itu sudah begitu sejak **2026-09-22** (`4c62839`), jauh sebelum pekerjaan hari ini. Owner melihatnya karena mengetik alamat polos.

**Tapi tetap celah nyata, jadi ditutup:** pengunjung yang mengetik domain polos mendarat di `/` dan BELUM login, sehingga `RedirectIfAuthed` tidak melemparnya ke `/beranda` — di HP mereka berada di halaman katalog tanpa satu pun navigasi.

**Yang dipastikan DULU, bukan ditebak:**
- Ruangnya sudah ada sejak lama: `app/layout.tsx:55` memasang `pb-16 md:pb-0` di SELURUH halaman. Jadi `/` selama ini menyisakan 64px kosong tanpa barnya — ruang terbuang, bukan terlindungi. Nol risiko bar menutupi kaki situs.
- **Bug 2026-09-22 TIDAK kembali.** Yang diperbaiki waktu itu bukan bar bawahnya, melainkan penyaring berbentuk **denylist**: nilai `usePathname()` yang aneh saat pra-render membuat navigasi MUNCUL liar (halaman depan sempat menggambar navbar hitam di atas bar merah). Perbaikannya jadi **allowlist** — tak dikenal = DIAM. `/` ditambahkan sebagai nilai PERSIS (`=== "/"`), jadi nilai aneh (kosong, `/index`, `//`) tetap tidak cocok; 8 tes regresi yang menjaganya tetap hijau.

**Berkas:** `lib/navigasi-halaman.ts` (`punyaNavigasiBawah` + `/` dilepas dari `TANPA_NAVIGASI_SENGAJA`) · `app/components/BottomNav.tsx` (tab Beranda ikut menyala di `/`; tanpa itu bar tergambar dengan NOL tab aktif = terbaca seperti bar mati) · `tests/kepala-situs.test.ts`.

**Tes:** 3 tes baru + 1 tes lama DIBALIK arahnya (dulu mengunci `punyaNavigasiBawah("/") === false`) — alasannya ditulis utuh di dalam tesnya supaya sesi berikutnya tidak mengembalikannya karena mengira itu perbaikan.

**Bukti TAYANG (diukur di situs sungguhan sesudah rilis):** `/` `/beranda` `/film` semua **200**, dan ketiganya menggambar bar bawah lengkap **Beranda | Filter | Film Terbaru | Bagikan** — termasuk `/` yang sebelumnya kosong. Gerbang kali ini jalan **penuh 5/5, exit 0** (jebakan exit-127 pada rilis sebelumnya ternyata SPORADIS, bukan menetap — tetap wajib dicek tiap rilis).

**Bukti:** `npx tsc --noEmit` exit 0 · `npx vitest run` **204 berkas / 2.901 tes hijau** · **uji-balik**: aturan `/` dicabut → 3 tes MERAH, lalu dipulihkan · server dev lokal `/`: bar tergambar lengkap (Beranda · Filter · Film Terbaru · Bagikan).

---

## 2026-11-25 — 🔍 SAPUAN MENYELURUH teks pudar: 31 titik di 9 berkas diseragamkan (✅ TAYANG lewat `358d099`)

**Permintaan owner:** *"kamu cek menyeluruh karena masih ada tulisan yang tidak jelas kamu seragamkan"* — tangkapan layar /discover: baris "128 judul — genre Komedi" dan tombol "× Hapus filter".

**ATURAN yang dipakai menyapu (terukur, bukan selera).** Kontras tiap nada diukur terhadap tiga latar yang benar-benar dipakai situs:

| nada | latar halaman polos | POJOK tersorot oranye | di dalam PANEL gelap-900 |
|---|---|---|---|
| `zinc-400` | 6,17:1 | **1,63:1** | 6,76:1 ✅ |
| `zinc-500` | 3,27:1 | **1,16:1** | 3,59:1 |
| `zinc-700` (ikon) | **1,51:1** | 2,50:1 | 1,66:1 |
| **putih** | 15,82:1 | 4,18:1 | 17,33:1 |

→ **Masalahnya BUKAN nadanya, melainkan LATARNYA.** Di dalam panel/modal/footer yang punya latar gelap sendiri, `zinc-400` masih 6,76:1 dan **sengaja tidak disentuh** (footer, pemutar, komentar, chat nobar, kartu /profile). Yang disapu: teks di atas **latar halaman**.

**31 titik di 9 berkas** → `TEKS_SEKUNDER` (teks) / `IKON_KOSONG` (ikon hiasan):
`DramaBrowser` · `CatalogBrowser` · `DaftarFilmBerhalaman` · `film/page` · `shorts/page` · `my-list/page` · `history/page` · `KartuVideo` · `PlaylyVideoGrid`.

**Token baru `IKON_KOSONG`** (`text-white/45 terang:text-zinc-400`): ikon besar di keadaan kosong dulu `zinc-700` = **1,51:1**, jadi kotak poster yang sampulnya gagal terbaca seperti kotak hitam kosong melompong — persis kartu-kartu hitam di tangkapan layar owner sebelumnya. Sengaja 45%, bukan putih penuh: ia hiasan ber-`aria-hidden`, yang membawa pesan adalah kalimat di bawahnya.

**Bukti:** `npx tsc --noEmit` **exit 0** · `npx vitest run` **204 berkas / 2.898 tes hijau, exit 0** · HTML server dev `/beranda`, `/discover`, `/film`: **0** kelas pudar tersisa · baris yang dikotaki owner kini `<h1 class="text-sm text-white terang:text-zinc-600">`.

🪤 **PELAJARAN TERPENTING HARI INI — PENJAGA PALSU.** Versi pertama tes penjaga memotong isi `className` dengan `split(/\s+/)` lalu mencocokkan utuh. Token TERAKHIR masih membawa tanda kutip penutup (`text-zinc-500"`), jadi ia **tak pernah cocok**: uji-balik mengembalikan nada pudar dan tesnya tetap **HIJAU**. Penjaga palsu lebih berbahaya daripada tidak ada penjaga — ia memberi rasa aman yang salah. Diperbaiki memakai lookbehind `(?<![\w:-])text-zinc-(400|500|700)(?![\w-])`, lalu uji-balik diulang sampai benar-benar MERAH. **Tiap penjaga baru WAJIB diuji-balik; jangan percaya hijau pertama.**

🪤 Jebakan kedua: skrip python yang gagal di tengah (`assert`) **tidak menulis berkasnya sama sekali**, jadi daftar berkas yang dijaga diam-diam tidak pernah bertambah — dan itu sebab uji-balik kedua juga hijau palsu. Kalau satu skrip multi-langkah gagal, periksa apa yang SUDAH tersimpan, jangan anggap semuanya batal.

---

## 2026-11-25 — 🌏 Negara & tahun KELUAR dari strip kuning; menu Negara memuat SEMUA negara per benua (✅ TAYANG lewat `358d099`)

**Permintaan owner:** *"untuk negara dan tahun masukan ke kategori saja tidak perlu ditampilkan disitu dan untuk negara kamu buat lebih banyak lagi atau kamu ada solusi lain agar semua negara bisa muncul"*.

**Yang diukur lebih dulu (bukan dikira):** katalog produksi memuat **57 negara** (dihitung dari data /film), sedangkan menu Negara memotongnya di **24** (`BATAS_MENU_NEGARA`). Dari 3 pilihan yang diajukan, owner memilih **dikelompokkan per benua** (bukan daftar datar 57 baris, bukan halaman baru).

**Yang berubah:**
1. **Strip kuning** (`STRIP_KATALOG`) kehilangan 5 chip negara + 2 chip tahun → kini murni GENRE + Terpopuler. Terverifikasi di HTML produksi lokal: **0 tautan `<a>` ke `?negara=` / `?year=`** tersisa di halaman.
2. **Menu Negara** tidak lagi dipotong — memuat **seluruh** negara berisi (60 terbaca di menu saat diperiksa), dikelompokkan **Asia → Timur Tengah → Eropa → Amerika → Afrika → Oseania → Lainnya**. Asia di depan dengan sengaja (penonton Indonesia).
3. **Nama kembar disatukan** (keputusan owner): `USA` ≡ `United States`. Sebelumnya tampil dua baris berisi separuh-separuh, dan mengklik salah satunya menyembunyikan separuhnya lagi — **rusak senyap**. Disatukan di 3 titik sekaligus supaya tidak ada yang tertinggal: label, penghitung daftar, dan **pencocokan** (drama di `lib/discover.ts` + film di `lib/film-jelajah.ts`).
4. Label `United States` jadi **"Amerika Serikat"**, bukan "Amerika" — sebab kelompok benua juga bernama "Amerika", dan dua baris senama di satu menu membuat salah tunjuk (tes membuktikannya: `find(label === "Amerika")` menangkap judul benua).
5. 6 label baru: Kamboja · Republik Dominika · Yordania · Paraguay · Eswatini · Georgia Selatan. Yang terakhir **dipendekkan dari 43 huruf** — menu 4 kolom memakai sel yang menolak membungkus baris, jadi nama sepanjang itu melebarkan dropdown sampai keluar layar HP.

**Kerusakan nyata yang tertangkap tes saat dikerjakan (bukan tes yang perlu disesuaikan):** judul kelompok ikut terhitung sebagai "pilihan", sehingga menu berisi **1 negara** lolos ambang `MIN_ITEM_MENU` dan penonton dapat dropdown yang cuma menambah satu klik. Diperbaiki di akar (`menu()` kini menilai ambang atas baris yang bisa diklik saja).

**Berkas:** `lib/negara.ts` (alias + peta benua + 6 label) · `lib/film-jelajah.ts` (`opsiNegaraPerBenua`, hitungan dikanonikkan) · `lib/discover.ts` (`cocokNegara`) · `lib/nav-katalog.ts` (`NavItem.kepalaGrup`, menu Negara, STRIP_KATALOG, ambang `menu()`) · `NavMenus.tsx` + `MenuKatalogHp.tsx` (menggambar judul kelompok; kunci React tidak lagi memakai href saja — beberapa baris kini berbagi alamat).

**Tes:** 5 tes lama diperbarui karena mengunci keputusan owner yang LAMA (strip berisi negara/tahun, menu dipotong 24) — **arahnya dibalik, bukan dilemahkan**; 5 tes baru menjaga keputusan hari ini. **Uji-balik 2 mutasi**: memotong lagi daftar di 24 → merah; melepas alias USA → 2 tes merah. Keduanya dipulihkan.

**Bukti:** `npx tsc --noEmit` **exit 0** · `npx vitest run` **204 berkas / 2.884 tes hijau, exit 0** · HTML server dev: 0 tautan negara/tahun di strip, 7 judul kelompok, 60 negara di menu.

🪤 **Dua jebakan yang kena hari ini, jangan diulang:**
- `tests/jeda-koin-iklan.test.ts` sempat MERAH di run penuh lalu HIJAU saat dijalankan sendiri → **flaky**, bukan akibat perubahan. Jangan buru-buru "memperbaiki" tes yang hijau sendirian.
- Menulis komentar ber-backtick lewat `python -c` berkutip ganda di bash: isi backtick **dieksekusi** (`whitespace-nowrap: command not found`) dan teksnya hilang dari berkas tanpa error. Pakai tool Write/Edit untuk teks begitu.

---

## 2026-11-25 — 👁️ Teks abu-abu yang tak terbaca dinaikkan jadi PUTIH (✅ TAYANG lewat `358d099`)

**Laporan owner:** *"tulisan tidak terlihat warna abu2, kamu rubah warnanya putih atau warna yang pas agar UI/UX bagus"* — dengan 4 kotak merah di tangkapan layar: baris genre di bawah judul kartu (2 baris kartu) + keterangan di bawah judul seksi NONTON BARENG & REKOMENDASI.

**Sebabnya terukur, bukan selera.** Kelas lamanya `text-zinc-500`, diuji terhadap latar halaman yang sebenarnya (`--color-latar` #480a12 + sapuan oranye `.latar-bercahaya`):

| warna | latar polos | POJOK yang tersorot oranye |
|---|---|---|
| `zinc-500` (lama) | 3,27:1 | **1,16:1** ← praktis tak terlihat |
| `zinc-200` | 12,47:1 | 3,29:1 |
| **putih** (dipakai) | 15,82:1 | **4,18:1** |

Sapuan oranye terkuat memang menumpuk di **dua pojok bawah** (lihat komentar pengukuran di `app/globals.css` `.latar-bercahaya`) — persis tempat baris genre kartu berada. Jadi keluhan owner tepat sasaran.

**⚠️ Batas yang jujur:** 4,18:1 masih SEDIKIT di bawah ambang baca 4,5:1 untuk teks kecil, dan itu **batas atas yang bisa dicapai warna saja** — tidak ada yang lebih terang dari putih. Menaikkannya lagi perlu bayangan teks tipis (`text-shadow`) di belakang hurufnya. **Belum dipasang — menunggu owner.** Bayangan bawaan Tailwind 4.2.4 (alpha 0,075–0,2) terlalu tipis untuk latar seterang ini, jadi perlu nilai sendiri.

**Berkas:**
- `app/components/beranda/shell.ts` — token baru **`TEKS_SEKUNDER`** (`text-white terang:text-zinc-600`) + tabel pengukuran di komentarnya. Pola sama dengan `TEKS_BAR_MEREK` yang sudah ada.
- Lima pemakai yang tadinya menyalin kelas itu sendiri-sendiri: `KartuVideo.tsx` · `CatalogCard.tsx` · `PlaylyVideoGrid.tsx` · `SeksiKatalog.tsx` · `TabKatalogTampilan.tsx` (2 titik — baris keterangan + pesan "Belum ada judul di bagian ini").
- `tests/badan-situs.test.ts` — **11 tes baru**: token wajib punya pasangan `terang:`, kelima berkas wajib memakai token, dan tidak boleh ada `text-zinc-500` di `className` manapun di kelimanya (komentar sejarah sengaja TIDAK ikut diperiksa, supaya orang tak menghapus catatan demi meloloskan tes).

**Bukti:** `npx tsc --noEmit` **exit 0** · `npm test` **204 berkas / 2.878 tes hijau** · **uji-balik**: satu berkas dikembalikan ke `text-zinc-500` → tes langsung MERAH, lalu dipulihkan · HTML dari server dev: subjudul kini `text-white`, **nol** `text-zinc-500` tersisa di /beranda.

🪤 **Jebakan yang sempat kena:** komentar `{/* ... */}` DI DALAM cabang ternary JSX bukan komentar — ia terbaca sebagai objek, dan `tsc` memuntahkan 9 error sintaks beruntun. Di posisi itu pakai `//`.

**Yang BELUM diubah (sengaja, di luar kotak merah owner):** 4 teks `text-zinc-500` lain di `DramaBrowser.tsx:337` · `film/DaftarFilmBerhalaman.tsx:64` · `app/film/page.tsx:65,95`. Perannya beda (pesan kosong & penghitung), tunggu owner melihat hasil yang ini dulu.

### Lanjutannya hari yang sama: kelima baris itu akhirnya DIBUANG

Begitu warnanya terbaca jelas, owner justru menilainya memenuhi halaman: *"yang saya beri kotak merah kamu hilangkan saja"* (5 kotak = 5 baris keterangan seksi di /beranda).

- `SeksiKatalog.tsx` — baris `<p>{keterangan}</p>` dibuang **beserta prop `keterangan`**-nya, jadi tidak meninggalkan prop mati. Impor `TEKS_SEKUNDER` di berkas itu ikut dilepas (tak ada lagi yang memakainya di sana).
- `TabKatalogTampilan.tsx` — 2 pemanggil berhenti mengirim `keterangan=`.
- **Teksnya TIDAK dibuang dari project**: `keterangan` tetap hidup di `lib/tab-katalog.ts` dan masih dipakai kepala tab di `TabKatalogTampilan` (halaman /katalog). Mengembalikannya = satu baris.
- `tests/seksi-baris-geser.test.ts` — **2 tes baru**: tidak boleh ada `<p>` antara judul & tombol "Semua", DAN judul seksinya sendiri wajib tetap tergambar (pasangan pembanding, supaya kepala seksi yang terhapus seluruhnya tidak lulus hijau).
- `tests/badan-situs.test.ts` — `SeksiKatalog` dipindah dari daftar "wajib memakai token" ke daftar "bebas zinc-500": ia memang tak punya teks baris kedua lagi.

**Bukti:** `npx tsc --noEmit` **exit 0** · `npx vitest run` **204 berkas / 2.879 tes hijau** (exit 0 — dijalankan langsung, sebab `npm test` di mesin ini memulangkan **exit 127 PALSU** walau isinya hijau) · **uji-balik**: satu `<p>` disisipkan kembali → tes langsung MERAH, lalu dipulihkan · HTML server dev: **5 judul seksi utuh, 0 baris keterangan**.

🪤 **Jangan ulangi kesalahan periksa ini:** judul seksi di HTML tertulis "Nonton Bareng", bukan "NONTON BARENG" — huruf besarnya dibuat CSS (`uppercase`). Mencarinya dengan huruf kapital di HTML akan menyimpulkan judulnya hilang padahal utuh.

---

## 2026-11-25 — 🙈 Tampilan profil di pojok kanan /beranda DISEMBUNYIKAN (✅ TAYANG lewat `358d099`)

**Permintaan owner:** *"Saya ingin sembunyikan tampilan profil yang berada di pojok kanan. Pastikan tampilan tetap rapi di komputer maupun HP."*

**Yang berubah:** chip **`M` + "Mas radenbagus89"** di pojok kanan bar merah (/beranda & /discover) diganti **ikon kotak-kotak PEJAL 32px** (`LayoutGrid` + `fill="currentColor"`, putih 90%) tanpa inisial & tanpa nama. Menunya SAMA PERSIS (Profile · Riwayat · Favorit · Admin · Keluar).

**🔁 Bentuk ikon diputar 3× dalam satu hari — jangan diputar balik:** titik-tiga (ditolak owner) → kotak-kotak BERGARIS (ditolak: terlalu tipis/pucat) → **kotak PEJAL**, dipilih owner dari 4 contoh karena paling mirip situs acuan yang ia kirim. Dikunci tes `fill === "currentColor"`; bawaan lucide `fill="none"` menggambar kotak berongga yang sudah ditolak itu.

**Kenapa tidak dihapus total** (owner memilih opsi *"hilang total, TAPI pasang penggantinya dulu"* sesudah diberi tahu akibatnya): tombol itu **satu-satunya jalan ke panel Admin & tombol Keluar** dari /beranda — tombol garis-tiga dilepas 2026-11-14, tab Profile di bar bawah HP dihapus 2026-11-23, dan /beranda tidak menggambar kaki situs (`app/beranda/page.tsx` `denganKaki={false}`). Menghapusnya = owner terkunci dari panel admin **tanpa satu pun pesan error**.

**Cakupan:** HANYA bar merah. Navbar hitam (`TopNav` di /profile · /history · /my-list · /shorts · /admin) **tetap** memakai avatar — itu halaman kerja owner, bukan halaman penonton. Pilihan owner sendiri.

**Berkas:**
- `app/components/MenuAkun.tsx` — prop baru `pemicu: "avatar" | "ringkas"` (bawaan tetap `avatar`, jadi pemanggil lama tidak berubah perilakunya).
- `app/components/beranda/KepalaKatalog.tsx` — `<MenuAkun pemicu="ringkas" />`.
- `tests/menu-akun.test.ts` — regex penjaga dilonggarkan supaya menerima props, tetap menolak `<MenuAkunXX />`.
- `tests/menu-akun-render.test.ts` — **3 tes baru**: nama/inisial tidak boleh tergambar · tombolnya wajib tetap ada, punya ikon, dan ikonnya PEJAL (`fill="currentColor"`) · bawaan tetap avatar.

**Bukti:** `npx tsc --noEmit` **exit 0** · `npm test` **204 berkas / 2867 tes hijau** · **uji-balik**: `ringkas` dipaksa `false` → 2 tes baru langsung MERAH, lalu dipulihkan. Dev server lokal (port 3914) sudah mengompilasinya — teks `Menu pengelola` terbaca di chunk klien, `/beranda` HTTP 200 tanpa error overlay.

**Ukuran di layar (dibaca dari kelas Tailwind, bukan dikira):** komputer ±150px → 32px (bar lebih lega); HP tetap **32px**, sama persis dengan lingkaran lama — nama memang sudah tersembunyi di bawah 640px sejak dulu. Penonton biasa tidak terpengaruh sama sekali: tombolnya memang hanya digambar untuk `role === "admin"`.

**⏳ Sisa langkah:** belum `git commit`, belum push. Rilis = tombol owner.

---

## 2026-11-25 — ✅ NONTON BARENG AKTIF DI PRODUKSI (langkah 3 & 4 panel Railway SELESAI)

> Seksi `## 2026-11-24 (malam) — ⏸️ TITIK LANJUT BESOK: Nonton Bareng tinggal 2 langkah panel Railway` di bawah **SUDAH SELESAI SELURUHNYA** — jangan dikerjakan lagi. Keempat langkahnya (SQL · service · domain · env situs) kini lengkap.

Owner yang menekan tombol panelnya, AI memandu + memverifikasi. **Nol baris kode diubah, nol commit, nol push** — antrean ke `origin` tetap **1 commit catatan** (`8263355`, HANDOFF.md saja).

**Alamat server nobar (BUKAN rahasia, boleh ditulis):**
`https://athletic-unity-production-4fea9c30.up.railway.app`
Service **`athletic-unity`** — nama acak bawaan Railway, **TIDAK jadi diganti** jadi `nobar-server`; itu kosmetik dan tak berpengaruh ke apa pun. Root Directory `nobar-server` ✅ · Port **8080** · jalur privat `athletic-unity.railway.internal`.

### Enam bukti, semuanya diukur dari luar (bukan dari "deployment hijau")

| # | Yang diukur | Hasil |
|---|---|---|
| 1 | `GET <nobar>/health` | **200** `{"ok":true,"room":0}` (0,17 dtk) |
| 2 | `POST /api/watch-room` badan kosong | **400** `Video tidak valid.` — sebelumnya **404** `Fitur Nonton Bareng sedang tidak aktif.` |
| 3 | HTML `/tonton/<id>` | `<button>…Nonton Bareng</button>` **tergambar** |
| 4 | Header CSP halaman tonton | memuat **`https://`** DAN **`wss://`** ke host nobar |
| 5 | `POST /api/watch-room/<token-acak-43>/gabung` | **404** `Undangan tidak ditemukan.` |
| 6 | Handshake `/socket.io/` dengan header `Origin` | situs kita **200** + `access-control-allow-origin` · situs asing **403** |

**Kenapa tiap bukti dipilih — supaya tidak diulang dengan cara yang lemah:**

- **(1) vs "Online" di kanvas.** Railway bisa melapor sukses merakit padahal server mati sedetik kemudian: `nobar-server/src/index.ts:25` & `:32` memaksa `process.exit` kalau `NOBAR_SECRET` <32 huruf atau `NOBAR_ALLOWED_ORIGINS` kosong. Hanya `/health` (`nobar-server/src/server.ts:295`) memisahkan "terakit" dari "hidup".
- **(2) 404 → 400 = env situs terbaca.** 404 lahir dari `guardFitur(nobarAktif())` (`app/api/watch-room/route.ts:24`); 400 `Video tidak valid.` lahir di baris 32 yang **hanya tercapai sesudah gerbang fitur dilewati**. Jadi 400 itu bukan "error lain", melainkan penanda positif.
- **(4) membuktikan situs benar-benar DI-BUILD ULANG,** bukan sekadar restart — header CSP dibakar saat build (`next.config.ts:124`), jadi munculnya host nobar di sana mustahil tanpa build baru.
- **(5) membuktikan `NOBAR_SECRET` di DUA service COCOK, tanpa menulis satu baris pun ke database.** Token acak 43 huruf (bentuk sah per `bentukRahasiaSah`, isi dijamin tak ada) → server mencari Room, tak ketemu, balas 404. Kalau rahasianya beda, `nobar-server/src/server.ts:298` membalas **401 `Tidak berwenang.`**; kalau servernya tak terhubung, `lib/nobar.ts:65` membalas **503**. Tiga kemungkinan itu terpisah rapi oleh satu permintaan.
- **(6) pembandingnya WAJIB.** 200 sendirian cuma membuktikan server menjawab. Baru dengan Origin asing dibalas **403** terbukti `NOBAR_ALLOWED_ORIGINS` memang **menyaring**, bukan membuka pintu ke semua orang.

### ✏️ RALAT — "tanpa Redeploy, browser MEMBLOKIR sambungan" itu KELIRU

Kalimat itu ada di seksi TITIK LANJUT di bawah **dan** di `nobar-server/README.md:72`. **Salah**, dan diukur: situs produksi mengirim header bernama **`Content-Security-Policy-Report-Only`**, bukan `Content-Security-Policy`. Mode `Report-Only` **hanya mencatat** apa yang akan diblokir — ia tidak memblokir apa pun. Itu disengaja, alasannya di `next.config.ts:77`.

**Alasan Redeploy yang SEBENARNYA (dua, keduanya terverifikasi):**
1. Halaman tombolnya ber-ISR 300 detik (`app/tonton/[id]/page.tsx:38`), jadi halaman yang sudah pernah dibuka orang tetap memakai simpanan lama yang tanpa tombol.
2. Header CSP dibakar saat build — belum menggigit hari ini, tapi **akan** menggigit begitu CSP ditegakkan (nama header diganti tanpa `-Report-Only`).

Bedanya penting untuk sesi berikutnya: kalau tombolnya belum muncul, tersangkanya **simpanan halaman**, BUKAN CSP. Mengutak-atik CSP untuk gejala itu = memperbaiki yang tidak rusak.

### 🔴 Sisa — hanya yang butuh mata manusia

Mesin tidak bisa membuktikan sinkronisasi dua layar. Owner: buka `/tonton/<id film>` → **Nonton Bareng** → buat Room → buka link undangan di HP kedua → putar/geser di satu layar, layar lain harus ikut **±2 detik**, dan chat sampai **tanpa muat ulang halaman**.

⚠️ **Kalau Room gagal menyambung**, tersangka BUKAN lagi `NOBAR_ALLOWED_ORIGINS` (sudah terbukti di bukti 6) melainkan jalur WebSocket itu sendiri — periksa Console browser, bukan panel.

### 🧹 Dua kerapian yang tertinggal

1. **Berkas rahasia lokal masih ada:** `C:\Users\user18\Downloads\env-nobar-server.txt` (258 byte, 5 baris; baris 1 = `NOBAR_SECRET`). Rahasianya kini sudah tersimpan di Railway, jadi salinan lokal ini **tinggal risiko tanpa guna** — hapus.
2. **`nobar-server/README.md:72` masih memuat alasan yang diralat di atas** — belum diperbaiki (butuh commit, menunggu izin owner).

---

## 2026-11-24 (malam) — ⏸️ TITIK LANJUT BESOK: Nonton Bareng tinggal 2 langkah panel Railway

> **Owner menutup sesi di sini** (*"kita lanjut besok"*). Baca seksi ini DULU kalau topiknya Nonton Bareng — isinya posisi persis berhenti, bukan sejarah.

### Sudah SELESAI (jangan diulang)

| # | Langkah | Keadaan |
|---|---|---|
| 1 | SQL 4 tabel `dramaapp.watch_*` | ✅ **jalan di produksi**, RLS menyala, nol policy, nol baris. Diverifikasi lewat `pg_class`/`pg_policy`, bukan dari keluaran skrip. |
| 2 | Service Railway baru | ✅ **dibuat + deploy SUCCESS** |

**Rincian service yang sudah berdiri** (project Railway `ravishing-adaptation`, environment `production`):
- **Nama service: `athletic-unity`** ← nama acak bawaan Railway. Owner diminta menggantinya jadi `nobar-server`; **belum tentu sudah dilakukan — cek dulu**, jangan berasumsi dari nama.
- **Root Directory: `nobar-server`** ✅ (ini yang membedakannya dari service situs; tanpa itu ia merakit situs, bukan server)
- **5 variable terpasang:** `NOBAR_SECRET` · `NOBAR_ALLOWED_ORIGINS` · `SUPABASE_URL` · `SUPABASE_SERVICE_ROLE_KEY` · `RAILPACK_NODE_VERSION=22`
- Dua Supabase memakai **rujukan antar-service** `${{dramaapp.SUPABASE_URL}}` dan `${{dramaapp.SUPABASE_SERVICE_ROLE_KEY}}`, BUKAN nilai disalin. Kanvas Railway menggambar garis panah `athletic-unity → dramaapp` sebagai buktinya. Keuntungannya: kunci tidak tersalin ke mana-mana, dan kalau diputar ulang kedua service ikut berubah sendiri.
- Status terakhir: **Deployment successful**, tapi masih berlabel **"Unexposed service"** = belum punya alamat publik.

### 🔴 SISA 2 LANGKAH — keduanya di panel Railway, hanya owner

**Langkah 3 — Generate Domain.** Settings service itu → **Networking → Public Networking → Generate Domain**. Kalau ditanya port: terima angka yang Railway isikan sendiri (server membaca `process.env.PORT`, lihat `nobar-server/src/index.ts:49`). Kalau Railway gagal menebak: tambah variable `PORT=8080` lalu isi `8080`. Hasilnya alamat `https://<nama>-production-xxxx.up.railway.app` — **bukan rahasia**, boleh ditulis di chat.

**Langkah 4 — 2 env di service SITUS (`dramaapp`), lalu Redeploy situs.**
- `NOBAR_SECRET` = **SAMA PERSIS** dengan yang ada di service nobar. Nilainya tersimpan di berkas lokal **`C:\Users\user18\Downloads\env-nobar-server.txt`** (dibuat 2026-11-24, 43 huruf). ⚠️ Berkas itu berisi rahasia produksi — hapus sesudah dipakai, dan JANGAN pernah dicetak ke chat/log.
- `NOBAR_PUBLIC_URL` = alamat dari langkah 3.
- **Redeploy situs WAJIB, bukan opsional:** `NOBAR_PUBLIC_URL` dibaca saat BUILD untuk menyusun daftar CSP (`next.config.ts`). Tanpa build ulang, browser memblokir sambungan ke server walau env-nya sudah terisi — dan gejalanya mirip "fitur tidak muncul", bukan pesan error yang jelas.

### Cara MEMBUKTIKAN di sesi berikutnya (jangan percaya "deployment hijau")

1. `curl https://<alamat-nobar>/health` → harus `{"ok":true,"room":0}`. Deployment bisa sukses merakit tapi servernya langsung mati karena env kurang — hanya `/health` yang memisahkan keduanya.
2. `curl -X POST https://dramaapp-production-9e88.up.railway.app/api/watch-room -H "Content-Type: application/json" -d '{}'` → selama env situs belum diisi, jawabannya **404** `{"error":"Fitur Nonton Bareng sedang tidak aktif."}`. Begitu langkah 4 selesai, jawabannya HARUS berubah (bukan 404 itu lagi). Inilah penanda paling cepat apakah env terbaca.
3. Tombol **Nonton Bareng** harus tergambar di `/tonton/<id film>`.
4. ❓ **Butuh mata manusia, tak bisa dibuktikan dari luar:** buat Room → buka link undangan di HP → putar/geser di satu layar → layar lain harus ikut dalam ±2 detik, dan chat sampai tanpa muat ulang.

### Catatan jujur tentang keadaan sekarang

Selama env situs belum diisi, **fitur ini TIDAK terlihat sama sekali oleh pengunjung** — tombolnya tidak digambar dan route-nya 404. Jadi berhenti semalam di titik ini **aman**: tidak ada yang setengah jadi di mata penonton, dan tidak ada data menggantung. Tabel-tabelnya kosong dan tidak dipakai siapa pun.

---

## 2026-11-24 (malam) — ✅ RILIS `1f98f3d` → `2cc35a6` TAYANG — seksi film beranda

Owner memberi izin **"rilis"**. Urutan dijalankan sesuai aturan: gerbang ulang → `dramaku` (cermin) → `origin` (tombol rilis) → smoke test di situs sungguhan.

**Isi rilis:** 4 commit · 13 berkas. Intinya `9729f01` — seksi **Nonton Bareng** & **Rekomendasi** di beranda berisi FILM, serial Playly pindah ke **Drama Asia**. Tiga commit lain catatan (salah satunya `2cc35a6` dari sesi lain, HANDOFF.md saja, nol kode).

**Gerbang sebelum push:** LOLOS 5/5 — build ✓ · `tsc` 0 error · **2.864 tes hijau** (204 berkas) · **13 berkas di antrean push, nol berkas rahasia**.

**🎯 Bukti TAYANG — diukur di produksi, bukan localhost:**

| Seksi | film | drama | tanpa gambar | mengulang baris atas |
|---|---|---|---|---|
| Nonton Bareng (`terbaru`) | 20 | 0 | 0 | 0 |
| Rekomendasi | 20 | 0 | 0 | 0 |
| Film Terbaru (`video-terbaru`) | 20 | 0 | 0 | 0 |
| Drama Asia (`update`) | 0 | 20 | 0 | — |
| Terpopuler | 0 | 20 | 0 | — |

- Tumpang tindih antar ketiga baris film: **0 judul** di ketiga pasangan.
- Rekomendasi terbukti urut rating: **9.5 · 8.8 · 8.6 · 8.6 · 8.6 · 8.4 · 8.3 · 8.3 · 8.2 · 8.2**.
- Delapan alamat **200**: `/` `/beranda` `/film` `/katalog` `/discover` `/api/dramas` (41 judul) `/my-list` `/profile`.
- Versi baru terdeteksi pada percobaan ke-3 pemantauan (±2 menit sesudah push).

**Rencana mundur 1 baris** (kalau nanti ada masalah): `git revert 9729f01` lalu push ke `origin main`, atau redeploy `1f98f3d` dari panel Railway.

**🐞 TEMUAN DATA — PENYEDIA MENGUNGGAH FILM YANG SAMA DUA KALI.** Di produksi: "Citizen Vigilante (2026)" tampil **2 kartu bersebelahan** di Nonton Bareng, dan "Crime 101 (2026)" **2 kartu** di Film Terbaru. Keduanya **id video BERBEDA** (`citizen-vigilante-2026-1795324816673` vs `…-1795319961811`), jadi ini **bukan** kode yang menggambar satu kartu dua kali — penyedia memang punya dua entri.

⚠️ **Dan ini SUDAH ADA sebelum rilis ini.** Buktinya seksi "Film Terbaru" — yang NOL disentuh pekerjaan ini — juga kembar. Rilis ini cuma membuatnya terlihat di satu baris lagi.

Belum diperbaiki, **sengaja**: membuang judul kembar berarti menyaring di kolam bersama (`lib/baris-atas.ts`), dan kolam itu juga memberi makan baris poster atas + Film Terbaru yang sudah tayang & disetujui owner — itu perubahan cakupan, bukan perbaikan, jadi harus ditawarkan dulu (AGENTS.md §4.4). **Tawaran menunggu jawaban owner.**

**🐞 DUA TEMUAN DATA LAIN (panel admin, bukan kode):** satu poster dipakai dua judul di Rekomendasi ("마녀 2" & "流浪地球2" sama-sama poster *Terminator 2* — kaitan IMDb yang dipilih admin salah), dan episode serial "Outlander S07E15" nyangkut di seksi film karena video yang belum ditandai jenisnya otomatis dihitung FILM (`JENIS_BAWAAN` di `lib/jenis-video.ts`, bawaan yang memang disengaja). Keduanya dibetulkan owner di panel admin.

**🔴 Sisa milik owner:** pastikan deployment `2cc35a6` berstatus **success** di panel Railway, lalu buka sendiri di HP.

---


## 2026-11-24 (malam) — ✅ LANGKAH 1 NONTON BARENG SELESAI: 4 tabel SQL sudah ada di produksi

**Dikerjakan AI atas perintah owner** (*"langkah 1 kamu kerjakan"*). Perintahnya:
`python scripts/jalankan_sql_dramaapp.py supabase_migrations/2026-11-23_nonton_bareng.sql --jalankan`

**Simulasi dulu, baru sungguhan.** Skrip itu punya mode simulasi: SQL tetap dieksekusi ke database sungguhan lalu di-ROLLBACK. Dijalankan lebih dulu dan lolos — jadi saat mode `--jalankan` ditekan, sudah terbukti SQL-nya tidak akan gagal di tengah.

**Diverifikasi TERPISAH, bukan dari kata "DISIMPAN".** ⚠️ Potret yang dicetak skrip migrasi itu tentang tabel `dramas`, BUKAN tabel yang baru dibuat — jadi keluaran suksesnya tidak membuktikan apa pun soal hasilnya. Pemeriksaan sendiri lewat `pg_class`/`pg_policy`:

| Tabel | RLS | Policy | Index | Isi |
|---|---|---|---|---|
| `dramaapp.watch_rooms` | MENYALA | 0 | 3 | 0 baris |
| `dramaapp.watch_participants` | MENYALA | 0 | 4 | 0 baris |
| `dramaapp.watch_messages` | MENYALA | 0 | 3 | 0 baris |
| `dramaapp.watch_room_states` | MENYALA | 0 | 1 | 0 baris |

**Nol policy itu DISENGAJA, bukan kelalaian:** RLS menyala tanpa policy = hanya `service_role` yang bisa menyentuh isinya. Kalau RLS sampai dimatikan, kunci anon yang memang ada di browser bisa membaca seluruh chat & daftar penonton.

**Situs tidak terganggu** (diukur sesudahnya): `/` `/beranda` `/film` `/api/dramas` `/discover?q=ho` semua **200** di bawah 0,4 detik. `/api/watch-room` masih 404 `{"error":"Fitur Nonton Bareng sedang tidak aktif."}` — BENAR, karena env `NOBAR_*` memang belum diisi.

🔴 **Sisa 3 langkah, semuanya di panel Railway dan hanya bisa owner:**
2. Service baru dari repo yang sama → **Root Directory `nobar-server`** · `RAILPACK_NODE_VERSION=22` · **Replicas 1** (servernya menyimpan keadaan Room di memori; 2 salinan = penonton bisa masuk ke salinan berbeda dan tak saling melihat).
3. Isi 4 env di service itu (`NOBAR_SECRET` ≥32 huruf · `NOBAR_ALLOWED_ORIGINS` · `SUPABASE_URL` · `SUPABASE_SERVICE_ROLE_KEY`) → **Generate Domain** → catat alamatnya.
4. Di service **situs**: `NOBAR_SECRET` (sama persis) + `NOBAR_PUBLIC_URL` → **Redeploy**. Redeploy WAJIB: `NOBAR_PUBLIC_URL` dibaca saat BUILD untuk daftar CSP; tanpa build ulang, browser memblokir sambungan walau env sudah terisi.

**Rollback langkah 1** (menghapus semua data Nonton Bareng, situs utama tidak terpengaruh):
`drop table if exists dramaapp.watch_room_states, dramaapp.watch_messages, dramaapp.watch_participants, dramaapp.watch_rooms;`

---

## 2026-11-24 (malam) — 🎬 "Nonton Bareng" & "Rekomendasi" jadi seksi FILM — 1 commit MENUNGGU RILIS

**Permintaan owner:** *"nonton bareng, rekomendasi kamu isi dengan film saja jangan drama lagi sedangkan drama kamu masukan ke drama asia"*.

**Commit `9729f01`** — sudah lewat gerbang, **belum** didorong ke mana pun. Antrean ke `origin main` = **`9729f01` + commit catatannya** (jangan dipaku angkanya — sesi lain masih menambah) (diukur `git rev-list --count FETCH_HEAD..HEAD` sesudah `git fetch origin main`).

**Yang berubah:**
- Seksi **Nonton Bareng** + **Rekomendasi** kini berisi **film** dari penyedia luar, bukan drama katalog.
- Serial Playly **pindah** dari seksi bawaan ke seksi **Drama Asia** (`KUNCI_SEKSI_DRAMA`).
- Berkas baru `lib/film-seksi.ts` memegang aturan "baris mana dapat film mana"; `lib/baris-atas.ts` menambah `filmLuarBarisAtasLengkap` + mengembalikan `filmSeksi`.
- Prop `filmSemua` **diganti nama** jadi `filmSeksi` di 5 berkas (nama lama berbohong: isinya bukan semua film, melainkan kolam yang sudah disaring).

**⚠️ JEBAKAN YANG SUDAH TERJADI — jangan diulang.** Versi pertama perubahan ini mengalirkan daftar film **MENTAH** ke kedua seksi. Hasilnya lolos typecheck, lolos seluruh tes, dan tetap menggambar 20 kartu — tapi diukur dari HTML yang sudah tergambar:
- **11 dari 20** kartu "Nonton Bareng" **tanpa sampul** (kotak hitam berjejer) — daftar mentah ikut memuat film tanpa `thumbnail`.
- **9 dari 20** judulnya **sama dengan baris poster paling atas** — persis keluhan owner 2026-11-17 yang dulu melahirkan `filmDiLuarBarisAtas`.

Pelajarannya: **"tergambar 20 kartu" bukan bukti isinya benar.** Kolam film WAJIB datang dari `siapkanTampilanDepan` (`filmSeksi`), bukan dari `film` hasil `pisahFilmSeries`. Keduanya bertipe sama, jadi salah pilih tidak memunculkan satu pun error. Sekarang dikunci `tests/film-seksi.test.ts` (16 tes).

**Bukti (diukur, bukan ditebak):**
- `npm run gerbang` **LOLOS 5/5** — build sukses, `tsc` 0 error, **2864 tes hijau** (204 berkas), nol berkas rahasia.
- Diukur dari HTML server lokal sesudah build: Nonton Bareng / Rekomendasi / Film Terbaru masing-masing **20 kartu, 0 tanpa gambar, 0 drama, 0 judul yang mengulang baris atas**, dan **0 judul kembar antar ketiganya**. Drama Asia & Terpopuler tetap 20 drama.
- Rekomendasi terbukti urut rating: 8.8 → 8.6 → 8.6 → 8.6 → 8.4 → 8.3 → 8.3 → 8.2.

**📋 DUA TEMUAN DATA (bukan bug kode — owner yang bisa membetulkannya di panel admin):**
1. **Satu sampul dipakai dua judul** di Rekomendasi: "마녀 2 (2022)" dan "流浪地球2 (2023)" sama-sama memakai poster *Terminator 2*. Sebabnya kaitan IMDb yang dipilih admin salah, bukan kode — poster datang dari kaitan itu. Perbaikannya lewat pemilih IMDb di panel admin.
2. **Episode serial nyangkut di seksi film**: "Outlander S07E15" muncul di Rekomendasi. Sebabnya video yang **belum ditandai** jenisnya dihitung FILM (`JENIS_BAWAAN = "film"` di `lib/jenis-video.ts`) — bawaan yang memang disengaja supaya katalog lama tidak pindah baris sendiri. Perbaikannya: tandai video itu `series` di panel admin, lalu ia otomatis pindah ke Drama Asia.

---


## 2026-11-24 (malam) — ✅ RILIS `c426154` TAYANG — pencarian beres, antrean kosong

**11 commit tayang** (`b7eb49f` → `c426154`), cermin dulu lalu produksi, atas izin eksplisit owner. Gerbang 5/5 hijau sebelum push (2.839 tes, nol merah).

**Bukti diukur di situs sungguhan:** CSS produksi kini `.sapuan-gelombang{isolation:isolate}` · ketik "sp" di `/beranda` → **6 dari 6** baris saran terlihat (sebelumnya 0 dari 6) · `/api/watch-room` → 404 `{"error":"Fitur Nonton Bareng sedang tidak aktif."}` · 9 alamat **200** · katalog **41 judul**.

🪤 Dua jebakan pemantauan + satu 500 palsu (cold start Supabase) dicatat lengkap di `antrean-deploy.md` seksi `✅ 2026-11-24 (malam)`. Ringkasnya: CSS Next ada di `/_next/static/chunks/`, deploy Railway bisa ~10 menit, dan 500 di menit-menit pertama belum tentu rilisnya.

🔴 **Sisa owner:** pastikan deployment success di Railway; **Nonton Bareng masih mati** sampai SQL + env `NOBAR_*` diisi.

---

## 2026-11-24 (malam) — ✅ GERBANG LOLOS 5/5, 10 commit SIAP RILIS (tinggal push owner)

**Gerbang dijalankan ulang dari awal atas `25f3c8e`:** build ✓ · `tsc` ✓ · **2.839 tes NOL merah** (202 berkas) · **52 berkas di antrean, nol berkas rahasia** ✓. Rincian + resep worktree-nya di `antrean-deploy.md` seksi `✅ 2026-11-24 (malam)`.

**Dua commit baru sesi ini:** `cd83459` (bar berhenti memotong daftar saran pencarian) + `25f3c8e` (penjaga `hero-gambar-besar` dibuat tahan CRLF).

🔴 **Sisa milik owner:** `git push dramaku main` → `git push origin main` → smoke test di situs sungguhan. AI diblokir pengaman Claude Code untuk push ke `main`.

---

## 2026-11-24 (malam) — 📥 branch rekan `feat/nonton-bareng` (dcbede9) DITARIK ke main lokal — BELUM dirilis

**Perintah owner:** *"tarik Branch yusup kerjakan feat/nonton-bareng (dcbede9)"*. Sudah digabung sebagai merge commit **`6fb7852`** di `main` lokal. **NOL push** — ini belum tayang.

**Isinya:** fitur **Nonton Bareng** (watch party) untuk film Playly — 36 berkas, termasuk **server Socket.IO terpisah** (`nobar-server/`, untuk dideploy sebagai service Railway kedua), **migrasi SQL** 4 tabel `dramaapp.watch_*`, 7 komponen di `app/components/nobar/`, 3 route `app/api/watch-room/`, dan halaman `/watch-room/[token]`. Serah-terima lengkap rekan: `docs/serah-terima/2026-11-23-nonton-bareng.md`; rancangannya `docs/lintasai/rencana/2026-11-23-nonton-bareng.md`.

**🔴 MILIK OWNER, dan urutannya tidak boleh dibalik (aturan 3 AGENTS.local.md):**
1. jalankan `supabase_migrations/2026-11-23_nonton_bareng.sql` (idempoten, RLS menyala tanpa policy — hanya `service_role` yang bisa menyentuh);
2. deploy service **nobar-server** di Railway (Root Directory `nobar-server`, replicas **1**) + isi 4 env: `NOBAR_SECRET`, `NOBAR_ALLOWED_ORIGINS`, `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`;
3. isi `NOBAR_SECRET` + `NOBAR_PUBLIC_URL` di service **situs**, lalu redeploy. Langkah rinci: `nobar-server/README.md`.

**✅ Aman dirilis lebih dulu tanpa env — DIVERIFIKASI SENDIRI, bukan percaya catatan rekan:** route pembuat Room memanggil `guardFitur(nobarAktif())` yang membalas **404 + `Cache-Control: no-store`** (`lib/request-guard.ts:46`), dan tombolnya dibungkus `{nobarAktif() && ...}` (`app/tonton/[id]/page.tsx:307`). `nobarAktif()` baru `true` kalau `NOBAR_SECRET` ≥32 huruf **dan** `NOBAR_PUBLIC_URL` diawali `http` (`lib/nobar.ts:35`). Jadi sebelum env diisi, fiturnya tidak terlihat dan tidak bisa dipanggil.

**Bukti yang dijalankan di mesin owner (bukan menyalin klaim rekan):** merge bersih tanpa konflik · `npm install` memasang paket baru `socket.io-client@4.8.4` (sebelumnya belum ada di `node_modules` — tes akan merah tanpa ini) · `npx vitest run tests/nobar-kontrak.test.ts` **15/15 hijau** · `npx tsc --noEmit` **exit 0**.

**🪤 Jebakan yang dicatat rekan, berlaku untuk siapa pun yang menjalankan gerbang di folder ini:** `tests/playly-video-route.test.ts` menulis 2 id video uji **tanpa judul** ke `data/playly.json` sungguhan tiap `npm test`, dan sesudah itu `npm run build` lokal **gagal di `/beranda`** (`toLowerCase` atas judul kosong). Hapus `data/playly.json` sebelum build.

**Dua pengukuran berdiri sendiri yang cocok:** rekan dan sesi ini sama-sama menemukan **7 tes merah yang sama** (`bagian-playly`, `baris-atas-film`, `hero-gambar-besar`, `panel-playly-tahan-gangguan`, `playly-genre`, `saring-video-admin`) sudah merah di `origin/main` bersih, tanpa perubahan siapa pun.

❓ **Belum terbukti di browser sungguhan** (kata rekan sendiri): perilaku `<video>` mengikuti Host + banner "nyalakan suara" saat autoplay diblokir. Uji ujung-ke-ujungnya memakai klien Socket.IO, bukan browser.

---

## 2026-11-24 (malam) — 🐞 "tombol search tidak berfungsi" = BAR MEMOTONG DROPDOWN — DIPERBAIKI, menunggu rilis

**Laporan owner:** *"tombol search tidak berfungsi apakah bug"* + 2 gambar. Jawabannya: **tombolnya TIDAK rusak.** Yang rusak **daftar saran** di bawah kotak cari — dan gejalanya menyesatkan sampai membuat owner menyalahkan tombol.

**Penyebab, satu baris CSS:** `.sapuan-gelombang` (hiasan bergelombang di bar atas & bar bawah, `app/globals.css`) membawa `overflow: hidden`. Bar-nya tinggi **57px**, daftar sarannya **355px** → **348px terpotong habis**. Yang tersisa strip putih ~7px — strip itulah yang terlihat di screenshot pertama owner dan di potret uji kita, identik.

**Dibuktikan SEBAB-AKIBAT di situs produksi, bukan ditebak dari membaca kode:** Chrome asli + CDP, klik mouse sungguhan di koordinat. Dengan `overflow: hidden` → **0 dari 6** baris saran terlihat (`elementFromPoint` memulangkan `IMG` poster di keenam titik). Properti itu SAJA dimatikan, tak ada yang lain disentuh → **6 dari 6** terlihat. Potretnya menunjukkan dropdown utuh: Speed Faster, Spider-Noir, Speak No Evil, Spirited, Spider-Man No Way Home + "Lihat semua hasil".

**Perbaikan:** `overflow: hidden` dicabut dari `.sapuan-gelombang`; `isolation: isolate` **TETAP** (hiasan `::before` ber-`z-index: -10` butuh kotak tumpukan sendiri — tanpa itu hiasannya hilang total). Aman dibuang karena hiasannya `position: absolute; inset: 0` + `background-size: 100% 100%` → memang tak bisa meluber keluar kotaknya.

**Penjaga baru:** `tests/bar-tidak-memotong-dropdown.test.ts` — 3 tes, melarang `overflow: hidden|clip|auto|scroll` kembali ke bar, menuntut `isolation: isolate` tetap ada, DAN memeriksa hiasannya masih menempel pas (kalau suatu hari hiasannya dibuat lebih besar dari kotaknya, tes ketiga merah DULU — dan jawabannya tetap bukan memotong seluruh bar). **Uji-balik:** `overflow: hidden` dikembalikan → tes **MERAH**, lalu dipulihkan.

**🪤 PELAJARAN — ini yang paling mahal hari ini.** Tiga uji pertama saya semuanya **HIJAU dan menyesatkan**: tombol submit jalan, perpindahan ke `/discover?q=sp` jalan, halaman hasil menggambar 10 kartu benar. Saya sempat melapor "tidak bisa menirukan, mungkin ekstensi browser". Yang keliru bukan pengukurannya, tapi **apa yang diukur**: `getBoundingClientRect` memulangkan ukuran 355px untuk elemen yang **tidak terlihat sama sekali** — ukuran bukan bukti terlihat. Yang menjawabnya `elementFromPoint`: siapa yang BENAR-BENAR tergambar di titik itu. Gambar kedua dari owner (panah merah dari kotak cari ke deretan poster) yang mengarahkan ke sana.

**Nol kaitan dengan kerja nobar** yang ditarik sesi ini — berkas yang disentuh beda.

🔴 **Sudah di-commit di `main` lokal, BELUM tayang.** Sampai dirilis, bug ini masih dialami SEMUA pengunjung produksi.

---

## 2026-11-24 (malam) — ✅ KOTAK CEKLIS di daftar genre panel admin (belum di-commit)

**Permintaan owner — DUA putaran, gambar + kalimat:**
1. *"kamu tambahkan tanda ceklis disebelah pilihan kategori genre"* — kotak merah digambar di SISI KIRI baris-baris genre pada dropdown kolom KATEGORI di `/admin/videos/playly`.
2. Sesudah melihat hasilnya: *"sudah oke tetapi kolom buatkan juga bro"* — gambarnya menunjukkan **kotak kosong di SETIAP baris**, bukan cuma tanda ✓ di baris terpilih. Jadi bentuk akhirnya **checkbox**: kotak di semua baris, yang terpakai terisi.

**Yang diubah — 1 berkas kode + 1 berkas tes:**
- `app/components/admin/PilihKategori.tsx` — tiap baris pilihan kini punya **kotak ceklis di kiri nama**. Kotaknya digambar di SEMUA baris (`border-zinc-600`, kosong); baris yang **sedang terpakai** kotaknya **terisi amber + ceklis hitam** (ikon `Check` dari lucide-react, `strokeWidth={3}` supaya tetap tegas di ukuran 10px). Padding kiri baris diturunkan `px-3` → `px-2` supaya lebar totalnya tidak bertambah (panelnya tetap 224px).
- **Warna kotak sengaja TIDAK mengikuti warna teks barisnya.** Baris *Tanpa kategori* dipaksa `text-zinc-500` (abu, miring) — kalau kotaknya ikut mewarisi itu, keadaan "sedang terpakai" di baris tersebut nyaris tak terlihat. Dengan amber tetap, status terpilih terbaca sama jelasnya di seluruh baris.
- ℹ️ Di panel admin skala `zinc` DIBALIK oleh `.tema-terang-penuh` (`app/globals.css:293`), jadi `border-zinc-600` tergambar abu `#a1a1aa` di atas kertas putih — bukan abu gelap. Warna amber sengaja tidak ikut dibalik, jadi kotak terisi tetap kuning di kedua tema.
- Kotaknya diberi atribut `data-kotak-ceklis` **khusus sebagai pegangan tes** — supaya tesnya tidak mengunci kelas Tailwind yang memang berubah tiap tampilan disetel ulang.
- Nama + label Indonesia dibungkus satu `<span>` ber-`items-baseline` di dalam baris ber-`items-center`. Tanpa pembungkus itu label 10px ikut dirata-tengahkan ke nama 12px dan terlihat melayang.
- `aria-hidden` dipasang di ikonnya — status terpilih SUDAH disuarakan `aria-selected`; tanpa ini pembaca layar menyebutkan hal yang sama dua kali.

**Kenapa pantas ada (bukan hiasan):** sebelumnya baris terpilih hanya dibedakan WARNA teks (amber). Di daftar 30 kategori yang tergulung, warna saja gagal senyap — owner tak bisa melihat mana yang terpasang tanpa menutup panelnya dulu, dan pembeda warna tidak terbaca sama sekali oleh mata yang sulit membedakan warna.

**Bukti yang dijalankan, bukan dibaca:**
- `npx vitest run tests/pilih-kategori.test.ts` → **25 tes hijau** (19 lama + **6 penjaga baru**).
- **Uji-balik — tiga mutasi, masing-masing dibuktikan MERAH dulu, lalu berkas dipulihkan:** (a) `terpilih &&` → `true &&` (semua baris berceklis) = 4 tes merah; (b) kedua cabang warna disamakan jadi amber (kotak tak lagi membedakan apa pun) = 1 tes merah; (c) kotak dibuat hanya muncul di baris terpilih = 2 tes merah. Jadi tesnya benar-benar menjaga, bukan sekadar ikut hijau.
- `npx vitest run` atas 4 berkas yang menyentuh komponen ini (`pilih-kategori`, `playly-genre`, `search-seragam`, `genre-label`) → **56 tes hijau**.
- `npx tsc --noEmit` → **exit 0**.

⚠️ **`npm run build` BELUM dijalankan** — di mesin ini ada `next start -p 3252` yang sedang hidup memakai `.next`, dan build akan menimpanya di tengah jalan. Perubahannya murni JSX di satu komponen client (tanpa tipe baru), tapi gerbang pra-rilis tetap WAJIB dijalankan utuh sebelum push ke `origin main`.

🪤 **Jebakan yang muncul lagi:** `npx tsc --noEmit` sempat melapor `TS6053 .next/types/cache-life.d.ts not found` padahal berkasnya ADA — sekali jalan ulang langsung exit 0. Jangan buru-buru menyimpulkan kode rusak dari error yang menunjuk isi `.next`.

**Cara owner mencobanya:** buka panel admin → kolom **KATEGORI** di salah satu baris → klik kotaknya. Tiap baris genre sekarang punya **kotak kecil di sebelah kirinya**; yang **sedang terpasang** kotaknya terisi kuning dengan ✓ di dalamnya. Belum berkategori → yang terisi baris *Tanpa kategori*.

**Server lokal untuk mencoba (dinyalakan sesi ini):** `http://localhost:3914` — halamannya `http://localhost:3914/admin/videos/playly`, login dulu di `http://localhost:3914/login` (sesi login localhost TERPISAH dari situs asli). ⚠️ Port **3252** yang tercatat di sesi-sesi lama sudah **MATI** — jangan dipakai lagi. ⚠️ Port 3000/3011/3030/3456/3500/4000 yang terlihat hidup di mesin ini **milik penyewa lain**, bukan kita.

---

## 2026-11-24 (sore) — 🍷 TEMA ANGGUR + AMBER dari mockup owner (`c9b7a5a`), BELUM TAYANG

Owner mengirim **mockup jadi** (`Downloads/image.webp`, 379x732) dan meminta
*"ubah tema sekarang sama persis dengan image yang saya kirim detail warnanya,
kecuali fiturnya jangan diubah, utamakan warnanya yang sama persis"*.

### Cara kerjanya — jangan ulangi dengan menebak dari pandangan mata

Warna diambil dengan **mengukur berkas gambarnya** (`sharp`, modus/median di
dalam kotak tiap bagian), bukan dinilai mata. Untuk tombol, piksel huruf gelap
dibuang dulu supaya yang terukur badan tombolnya. Hasilnya diperiksa balik
dengan membandingkan potret situs vs mockup di 5 titik yang sama — jarak warna
(skala 0–441): bar atas **4** · tombol **9** · chip **7** · menu bawah **4** ·
latar halaman **7**. Di bawah 12 praktis tak terbedakan mata.

🪤 **Minta berkasnya, jangan ukur dari gambar di jendela chat.** Gambar yang
ditempel di chat tidak tersimpan sebagai berkas di mana pun (sudah dicari di
Downloads, folder Temp, dan folder editor — nihil). Owner cukup klik kanan →
Save image as. Tanpa berkasnya, "sama persis" mustahil dibuktikan.

### ⚠️ TEMUAN PALING PENTING: mengganti token tema TIDAK CUKUP

Sesudah 11 token di `app/globals.css` diganti anggur, **badan halaman masih
HITAM**. Sebabnya beberapa bagian memakai warna netral MENTAH yang tidak ikut
token: `bg-black` (FeaturedRow, TabKatalogTampilan), `bg-zinc-950/80` (kotak
baris tab), `bg-black/95` (TopNav), `bg-zinc-950` (kaki situs).

Ditemukan dengan **bertanya ke browser** — `document.elementFromPoint(x,y)`
lalu menelusuri induknya sampai ketemu yang `backgroundColor`-nya bukan
transparan. Membaca kode dan menebak TIDAK akan menemukannya secepat itu:
kelasnya tersebar di 8 berkas dan tidak satu pun menyebut kata "latar".
Penjaganya sekarang ada di `tests/tab-katalog-beranda.test.ts` — menuntut
`border-gelap-*`, jadi kelas netral mentah tidak bisa kembali diam-diam.

### Aturan yang BERUBAH — jangan pakai ingatan dari tema emas

**Dulu `emas-700` masih sanggup menanggung teks putih (4,73:1). Sekarang
TIDAK (3,79:1).** Jadi kini **tidak ada satu pun** nada aksen yang boleh
berteks putih — seluruh tangga 200→700 wajib teks gelap. Dicatat mencolok di
`app/globals.css`.

### Yang sengaja TIDAK ditiru dari mockup

- **Susunan fiturnya.** Mockup memakai tab "Film · Serial · Anime ·
  Dokumenter" dan menu bawah "Cari · Kategori · Profil" yang berbeda dari
  situs. Owner minta nol fitur diubah — hanya warnanya.
- **Lapisan hitam transparan di atas poster** (`bg-black/75`, `/80`, `/50`)
  dibiarkan hitam. Itu peredup gambar, bukan warna tema; menganggurkannya akan
  menodai warna posternya.
- **Logo tetap lambang putar**, bukan mahkota seperti di mockup. Warnanya
  kebetulan sudah cocok (lambang emas hari ini #fcb037 vs mahkota mockup
  #fbb234).

### 🔴 Satu beda yang MASIH ADA dan menunggu keputusan owner

Latar mockup punya **cahaya oranye menyala** (gradasi) — punya kita anggur
RATA. Kelima titik ukur cocok, tapi kesan "menyala" itu belum ditiru. Belum
dikerjakan karena ia mengubah kesan SELURUH halaman, bukan satu bidang.

### Bukti

`npm run gerbang` **LOLOS kelima langkah**: build sukses · `tsc` exit 0 ·
**200 berkas / 2814 tes** hijau · nol berkas rahasia. Potret HP, komputer, dan
`/film` diperiksa mata. Lembar perbandingan berdampingan +
tabel angka ada di `Downloads/tampilan-emas-2026-11-24/10-BANDING-mockup-vs-situs.png`.

🪤 **Jebakan yang memakan satu putaran:** `next start` menyajikan build LAMA
karena server sebelumnya masih hidup memegang port — `npm run build` menimpa
`.next` tapi server yang sudah jalan tidak membacanya ulang. Gejalanya HALUS:
potretnya jadi, isinya salah. Pengaman yang sekarang dipakai: sesudah
menyalakan server, periksa log-nya memuat `EADDRINUSE` atau tidak, DAN periksa
CSS yang disajikan memuat warna baru (`curl` berkas `.css`-nya, hitung
kemunculan hex-nya).

---

### Putaran 8 — Dracin/K-Drama & seluruh genre resmi SELALU digambar

> ⚠️ **RALAT pada hari yang sama.** Angka "47 pilihan, 4 kolom" di seksi ini
> **sudah tidak berlaku**. Owner melihat hasilnya lalu menilai menu "Lainnya"
> *"terlalu penuh"* dan meminta *"inti-intinya saja seperti dracin, k-drama
> dan sejenisnya"* → dikembalikan ke **10 pilihan, satu kolom, 330px**
> (commit `cc11879`): lima baris drama Asia + kategori yang BENAR-BENAR ada
> isinya + "Semua Judul".
>
> Yang TETAP: kelima baris drama Asia selalu digambar walau kosong, dan
> seluruh GENRE FILM resmi di menu **Genre** (owner tidak mengeluhkan menu
> itu). Jadi dua keputusan "tampilkan selalu" tidak dibatalkan — yang
> dibatalkan hanya pemaksaan ±37 kategori kurasi ke menu "Lainnya".
>
> 🪤 **Pelajarannya:** "tambahkan yang belum ada" terdengar seperti satu
> permintaan, tapi di sini ia menyentuh DUA daftar dengan ukuran sangat
> berbeda — 27 genre film (wajar) dan ±50 kategori kurasi (kebanyakan).
> Lain kali: potret dulu hasilnya pada daftar TERBESAR sebelum dipasang,
> bukan sesudah. (`4995fd6`)

Owner: *"tambahkan di lainnya dracin, k-drama dan yang belum ada di genre"*.

🪤 **PELAJARAN TERPENTING: fiturnya SUDAH ADA sejak 2026-11-14**, ditambahkan
untuk permintaan owner yang **sama persis**. Owner mengira belum dibuat karena
barisnya tak pernah muncul. Jadi sebelum menambah apa pun, **cek dulu apakah
yang diminta sudah ada tapi tersembunyi oleh syarat** — kalau tidak, hasilnya
dua implementasi kembar.

**Kenapa tak pernah muncul** (diukur di katalog PRODUKSI, bukan
`data/dramas.json` yang cuma cadangan):

| | |
|---|---|
| judul di katalog | 41 |
| kolom `country` terisi | **1** |
| judul itu | **"Meg 2 The Trench"** — film Hollywood, ko-produksi 6 negara |
| serial bernegara | **0** → kelima baris tersembunyi |

Pagar `kind=series` sengaja menolak judul itu, dan komentarnya menyebut
kasusnya persis. **Penjaganya bekerja benar; datanya yang kosong.** Kolom
Negara di panel admin sudah bisa diisi sejak 14 Nov, dan **terisi otomatis**
saat menarik data IMDb (`DramaForm.tsx:307`).

**Keputusan owner: tampilkan selalu walau kosong** — untuk kelima baris drama
Asia DAN seluruh genre/kategori resmi. Ini **membalik aturan lama** "tiap
pilihan menu wajib berisi", sama seperti keputusannya dulu soal strip kuning.
Konsekuensinya diterima: pilihan kosong diklik = "Tidak ada drama yang cocok"
+ tombol Hapus filter. Ketiga pengecualian kini **didaftar di kepala
`lib/nav-katalog.ts`** supaya tak ada yang "merapikannya" kembali.

**UI/UX:** menu "Lainnya" jadi **47 pilihan**. Satu kolom = daftar ±1.500px
yang harus digulir (persis keluhan owner soal menu Genre 15 Nov), jadi ia
diberi **4 kolom + sel lebar** → terukur **394px**, muat tanpa digulir.

### ⚠️ SEMBILAN penjaga diperbarui — bagian paling rawan hari ini

Aturan lama memang sedang dilanggar atas keputusan owner, jadi godaannya besar
untuk sekadar menghapus patokan. **Tak satu pun dihapus begitu saja:**

- Patokan *"tiap pilihan memulangkan judul"* **dipersempit** ke 4 menu yang
  aturannya masih berlaku — plus **pembanding baru** yang MERAH kalau
  pengecualian itu suatu hari jadi mubazir.
- **Pengganti untuk menu Genre:** nilainya wajib dari `GENRE_FILM`. Ini
  menangkap kerusakan yang LEBIH berbahaya — genre kosong yang sah dan genre
  salah ketik sama-sama memulangkan nol judul, **mustahil dibedakan dari
  jumlah hasil** (pelajaran `?sort=judul`).
- Patokan *"Dracin tidak muncul saat negara kosong"* **dibalik**, tapi yang
  dijaganya **dipindahkan, bukan dibuang**: alamatnya wajib tetap membawa
  `kind=series`, supaya film Hollywood tak ikut terbawa saat diklik.

### Bukti

`npm run gerbang` LOLOS kelima langkah, 202 berkas / **2829 tes**. Dropdown
**dibuka sungguhan** di browser lewat event tetikus CDP — 🪤 Radix
**mengabaikan `.click()`**, harus `Input.dispatchMouseEvent`. Hasil: 47
pilihan, 4 kolom, tinggi 394px, lima nama pertama Dracin · K-Drama · J-Drama ·
Drama Thailand · Drama Taiwan.

### Putaran 7 — judul diapit garis + chip SATU baris digeser (`92ce7a5`)

Owner, menunjuk gambar acuan: *"jadikan layarindo di antara garis lalu yang
dibawahnya kamu kasih tanda panah aja (khusus HP) jadi tidak bertumpuk"*.

⚠️ **TATA LETAK CHIP BERGANTI TIGA KALI DALAM SATU HARI.** Kalau menemukan
catatan yang bertentangan, inilah urutannya — yang berlaku nomor 3:

| | Cara | Nasib |
|---|---|---|
| 1 | baris `flex-wrap` + `min-w-0` di dalam strip | diganti siang |
| 2 | **kisi DUA KOLOM** (lebar chip sama persis) | **DITOLAK owner** — menumpuk 3 baris, kotaknya tinggi |
| 3 | **satu baris digeser + panah (HP)** | ✅ berlaku |

Keseragaman yang diminta owner siang tadi TIDAK hilang — ia **pindah dari
LEBAR ke BENTUK** (tinggi 44px, sudut, garis, huruf; semuanya tetap dari
`KELAS_CHIP_BARIS`). Gambar acuan owner pun lebar chipnya mengikuti panjang
tulisan. Penjaganya kini memuat larangan tegas `not.toContain("grid-cols-2")`
supaya kisi yang ditolak tidak kembali diam-diam.

**Judul diapit garis** `<span aria-hidden>` ber-`flex-1`, bukan `<hr>`: `<hr>`
berarti "pergantian topik" bagi pembaca layar, dan di sini garisnya hiasan.

**Panah jadi komponen bersama `PanahGeserBaris`.** Tombol yang sama sudah
ditulis utuh di `StripKatalog` sejak 2026-11-23; salinan kedua pasti menyimpang
(jarak geser, warna, label) tanpa satu pun error. Ia menerima **`targetId`,
bukan `ref`** — dan itu bukan selera: `TabKatalogTampilan` SENGAJA tanpa
`"use client"` (dirender di server sebagai isi `<Suspense fallback>`), jadi
`useRef` di sana akan memaksanya jadi komponen browser. Dengan id, hanya tombol
kecil itu yang jadi komponen browser.

**Bukti — panahnya DIKLIK sungguhan lewat CDP, bukan dibaca dari kode:**
HP 390px → isi baris 624px dalam kotak 300px (memang meluap), panah TERLIHAT,
diklik → `scrollLeft` **0 → 240px**. Komputer 1440px → isi 1264 = kotak 1264
(tidak meluap), panah **tidak tergambar**. Tinggi baris **44px** di keduanya =
satu baris, nol tumpukan.

### Putaran 6 — latar DITERANGKAN (`4078a72`) + chip SERAGAM (`ae23c8e`)

**Latar.** Owner: *"latar belakang yang saya minta terlihat lebih hidup dan
terang ... masak dari pagi kita ga kelar kelar sama tema"*. Dia benar.

🪤 **AKAR KEBUNTUANNYA — ini pelajaran terpenting hari ini.** Bukan warnanya
yang sulit; **cara memeriksanya** yang salah. Saya mengukur TITIK-TITIK warna,
dan titik-titik itu kebetulan semuanya di bagian yang **memang sudah gelap di
kedua gambar**. Alat ukur bilang "cocok", mata owner bilang "gelap" — dan mata
owner yang benar, lima putaran berturut-turut.

Lebih dalam lagi, dan ini berlaku untuk tiap "samakan dengan mockup"
berikutnya: **angka warna yang sama TIDAK menghasilkan kesan yang sama.**
Kartu di mockup lebih KECIL dan BERJARAK, jadi latarnya banyak terlihat di
sela-sela; kartu kita lebih besar dan rapat. Supaya TERASA sama, latarnya
justru harus **lebih terang** dari aslinya. Obatnya bukan ukuran yang lebih
teliti — melainkan **menunjukkan 3-4 pilihan dan minta owner menunjuk satu**.
Itu seharusnya dilakukan di putaran PERTAMA.

Hasil: token baru `--color-latar: #480a12` (terpisah dari `gelap-950` yang
tetap dipakai bar & kaki situs). Tepi halaman kini 187/81/202/113/106/196 —
sengaja sedikit DI ATAS mockup (173/55/197/83/80/189).
⚠️ Akibatnya teks `redup` turun ke 4,32:1; diterangkan #c0aeac → **#cbbab8**
(4,92:1). Di titik itu kita sengaja menyimpang dari mockup: terbaca menang
atas sama-persis.

**Chip seragam.** Owner: *"letakan ditengah ... kualitas terbaik update
terbaru dan lainnya kamu buat seragam"*.

Sebabnya dulu tidak seragam: kelima chip datang dari **DUA komponen** — tiga
dari `LayarindoMenawarkan` (`rounded-full min-h-11`), dua lagi (REKOMENDASI &
`<tahun>`) sebenarnya **sisa tombol tab** di `TabKatalogTampilan`
(`rounded-sm px-3 py-2`). Chip strip juga bersarang di pembungkusnya sendiri,
jadi membungkus baris TERPISAH dari dua tab itu.

Diperbaiki di akarnya: `KELAS_CHIP_BARIS` + `CHIP_BARIS_DIAM` +
`CHIP_BARIS_AKTIF` di `shell.ts` = SATU sumber bentuk; pembungkus `<ul>` di
`LayarindoMenawarkan` dihapus (memulangkan Fragment) supaya kelimanya jadi
anak LANGSUNG satu kisi; judul dipisah jadi `JudulMenawarkan` + slot baru
`slotJudulBaris`.

⚠️ **Menengahkan judul MEMBATALKAN permintaan owner sendiri 2026-11-23**
(*"disederetkan jadi satu baris"*, `e2b4edb`). Disengaja — jangan dikembalikan
karena menemukan catatan yang lebih tua.

**Terukur seragam, bukan dinilai mata:** di 390px kelima chip **166×44 px**
(satu nilai lebar, satu nilai tinggi); di 360px **151×44**. Judul `text-align:
center`, titik tengahnya 195 dari lebar 390. Chip terakhir yang kebagian baris
sendiri ditengahkan lewat `:last-child:nth-child(odd)` — aturannya ikut
JUMLAHnya, jadi kalau chip jadi 4 atau 6 ia padam sendiri.

🪤 **Empat penjaga merah, dan semuanya memaku cara LAMA** (`flex-wrap` +
`min-w-0` di dalam strip, `{slotBarisTab}` sesudah `overflow-x-auto`).
Ditulis ULANG ke mekanisme baru, bukan dihapus — maksud yang dijaga tetap
sama. Satu patokan jarak-regex diganti perbandingan URUTAN: jarak antar dua
penanda ikut berubah tiap kali kelas disunting, jadi angka jarak berapa pun
akan merah suatu hari karena alasan yang salah.

🪤 **`.git/index` berubah jadi ReparsePoint** di tengah sesi → commit gagal
dengan *"unable to write new index file"*. BUKAN disk penuh. Sudah tercatat di
memori AI; perbaikannya menghapus `.git/index` lalu `git reset` — nol
perubahan hilang (diperiksa dulu sebelum menghapus).

### Putaran 5 — LATAR: cahaya pindah ke POJOK (`6e65661`), inilah yang owner maksud

Owner menyandingkan sendiri mockup dan situs lalu berkata *"untuk backgroundnya
belum sesuai warnanya, kamu perhatikan lagi detailnya"*. Dia benar, dan cara
menemukannya layak diulang: **petakan LATAR mockup di beberapa pita yang pasti
bukan kartu**, lalu lihat kecerahan merahnya sebagai angka.

| pita | x34 | x76 | x118 | x160 | x202 | x244 | x286 | x328 |
|---|---|---|---|---|---|---|---|---|
| bawah tab (y~110) | **173** | **116** | 59 | 63 | 64 | 61 | 67 | 83 |
| tengah (y~290..440) | 55 | 52 | 56 | 51 | 47 | 78 | 85 | 80 |
| bawah kartu-2 (y~660) | **197** | **164** | 105 | 67 | 75 | 96 | **151** | **189** |

**Cahayanya menumpuk di POJOK — kiri-atas dan DUA pojok bawah — sementara
tengahnya justru gelap.** Versi sebelumnya menaruh sapuan ketiga di
TENGAH-BAWAH (`at 50% 100%`), dan di sana ia **tertutup bar menu** yang
menempel di dasar layar: terukur merah **48** di tempat yang mockup-nya **197**.
Itu sebabnya halaman terbaca kusam padahal lima titik ukur lama bilang "cocok".

**Disetel lewat 11 percobaan yang disuntikkan ke browser lalu DIUKUR.** Selisih
profil tepi (kiri & kanan × atas/tengah/bawah) terhadap mockup, skala 0–255:
`90 → 41 → 22 → 13 → 6 → 4`. Diverifikasi ulang pada build sungguhan: **4**.

🪤 **Verifikasi pertama melaporkan 32 dan nyaris membuat saya menyetel ulang
percuma.** Sebabnya potret diambil dengan `chrome --headless --window-size=390`
— dan itu **tidak** menentukan lebar yang dipakai halaman (terukur
`innerWidth` **500**), jadi "tepi kanan" yang saya ukur bukan tepi kanan
halaman. Jebakan ini sudah dicatat pagi tadi dan **menggigit lagi sore ini**.
Penawarnya sekarang jadi alat tetap: `scratchpad/potret-cdp.mjs` memakai
`Emulation.setDeviceMetricsOverride` DAN **mencetak `innerWidth`** tiap kali,
supaya kebohongannya kelihatan. **Jangan memotret untuk pengukuran dengan
`--window-size`.**

Penjaga `tests/latar-bercahaya.test.ts` diperbarui: 3 → 6 sapuan, DAN dua
sapuan terkuat dipatok berada di pojok bawah (`at 0% 88%`, `at 100% 88%`) —
bukan sekadar menaikkan angka, melainkan mengunci pelajaran kenapa versi
tengah-bawah gagal.

### Putaran 3 & 4 — bentuk, lalu kembali ke warna

**Owner minta bentuk ikut mockup**, lalu sesudah melihat daftar sisanya berkata
**"kita fokus di warna"**. Jadi yang dikerjakan: bentuk yang nol mengubah
fungsi (`4ac39b0`), lalu kembali menyisir warna (`0303916`).

| Commit | Isi |
|---|---|
| `4ac39b0` | sudut kartu `rounded-sm`→`rounded-xl` · cincin kartu dihangatkan · tombol jadi KAPSUL + ikon ▶ · **45 kelas `amber-*` Tailwind → token `emas-*`** |
| `0303916` | baris genre pakai nada bar (`bg-gelap-800`) — di mockup bar & baris di bawahnya SATU bidang |

**45 kelas amber itu temuan warna, bukan bentuk.** Tailwind `amber-400` =
`#fbbf24` (KUNING), token `emas-400` = `#fdb239` (oranye). Dipakai bintang
rating, tautan "Lihat semua", cincin fokus — dan ia TIDAK ikut berubah saat
tema diganti. Penyakitnya sama persis dengan `bg-black` kemarin: warna mentah
di luar token. ⚠️ Varian `terang:` sengaja TIDAK disentuh — di tema terang
`--color-amber-*` memang DIBALIK di globals.css.

### 🪤 TIGA kali salah ukur hari ini — semuanya KOORDINAT, bukan warna

1. **Satu titik per bagian.** Kebetulan kena bagian tergelap dari bidang
   bergradasi, lalu disimpulkan "cocok". Baris genre terukur cocok padahal
   seluruh bidangnya `#2a0208` vs mockup `#4f000f`.
2. **Rentang baris tab tumpang-tindih dengan POSTER kartu.** Terukur coklat
   `#463319`, dan saya nyaris mencoklatkan baris itu di kode.
3. **Koordinat tetap meleset saat tinggi potret berubah** 760 → 800 px; menu
   bawah terbaca "BEDA 35" padahal sedang mengukur area kartu.

**Penawarnya, pakai ini lain kali:** cari dulu batas tiap baris lewat IRIS
TEGAK di kolom KOSONG (mis. x=300), baru ukur bidangnya; hitung koordinat dari
DASAR gambar kalau tingginya bisa berubah; dan **potong bagian atas kedua
gambar lalu perbesar 2x berdampingan** — pada ukuran asli 390px pita gelap di
bawah logo tidak kelihatan, pada 2x ia langsung jelas.

### Yang sudah dipastikan TIDAK perlu diubah lagi

- **Kekuatan cahaya latar.** Empat tingkat diuji lewat suntikan CSS, diukur
  dengan jarak SEBARAN warna ke mockup: tanpa cahaya 0,4241 · seperempat
  0,3604 · setengah **0,3365** · tigaperempat 0,3384 · sekarang 0,3423.
  Setengah memang paling dekat, tapi selisihnya 1,7% — di bawah derau yang
  ditimbulkan poster yang isinya memang beda. Dibiarkan seperti yang DIPILIH
  owner dari pratinjau.
- **Warna dominan `#500010` 35% (kita) vs 14% (mockup).** Sempat terbaca
  seperti "halaman kita terlalu terang". Dipetakan: piksel itu ada di BAR ATAS
  dan AREA CHIP — dua-duanya warnanya memang cocok. Porsinya beda karena chip
  kita 5 buah membungkus 3 baris, mockup 3 buah satu baris. Itu LUAS BIDANG,
  bukan warna.

### Lima hal yang owner putuskan TIDAK dikerjakan

Judul strip ke tengah (membatalkan permintaannya sendiri 23 Nov) · baris ke-2
jadi tab Film/Serial/Anime (mengubah fungsi) · menu bawah jadi
Cari/Kategori/Profil (mengubah fungsi) · lambang mahkota · chip 5 → 3.
⚠️ Berkas `Downloads/Golden Crowned D Media Emblem.png` BUKAN jawaban untuk
logo mahkota: hurufnya **DK = DramaKu**, nama lama yang baru saja diganti.

### Lanjutan sore — owner dua kali bilang "belum sama persis", dan dua kali dia benar

**Putaran 1 — cahaya.** Lima titik ukur saya menyatakan cocok, owner bilang
kusam. Saya sempat menyimpulkan cahaya oranye di mockup itu cuma BINGKAI HP
(terukur ±28px tiap sisi, memang bukan bagian halaman). Sesudah bingkainya
DIPOTONG dan dibandingkan ulang, layarnya TETAP lebih hangat. Owner memilih
versi bercahaya dari tiga kolom berdampingan → `2f0f7af`.

**Putaran 2 — warna TULISAN.** Owner bilang masih belum sama. Benar lagi: lima
titik ukur saya semuanya **BIDANG** (bar, tombol, chip, menu bawah, latar) —
nol yang memeriksa **tulisan**. Diukur dari mockup, kejenuhan warnanya:

| Tulisan | Mockup | Dulu punya kita |
|---|---|---|
| judul "Layarindo Menawarkan" | `#c6b9b7` · 7% → putih | amber |
| teks di dalam chip | `#ded1cd` · 8% → putih | amber |
| judul seksi | `#cdc3bd` · 7% → putih | putih ✅ |
| label menu bawah aktif | oranye | oranye ✅ |

Di mockup, oranye HANYA dipakai chip yang sedang aktif (berlatar amber penuh)
dan menu bawah aktif. Sisanya putih. Diperbaiki di `a96a42b`.

### 🪤 DUA cara mengukur yang MENIPU — jangan diulang

1. **Perbandingan sel-per-sel antara dua gambar yang TATA LETAKNYA berbeda
   mengukur TATA LETAK, bukan warna.** Sel paling "beda" (selisih 206 dari
   441) ternyata tombol-lawan-latar, karena tombol kita tidak sebaris dengan
   tombol mockup. Yang sah: statistik seluruh bidang + elemen lawan elemen.
2. **Tulisan di mockup terukur "putih hangat" (kejenuhan 7%) dan saya nyaris
   menghangatkan SELURUH teks situs.** Itu keliru — kehangatan itu datang dari
   tepi huruf yang berbaur dengan latar merah. Piksel INTI-nya `#deded7`,
   praktis netral. Patokan yang menyelamatkan: ikon baterai di mockup terukur
   kejenuhan 0,4%, jadi putih murni memang bisa terwakili di gambar itu — kalau
   teksnya memang hangat, ikon itu juga akan hangat.

### Keadaan akhir warna: SUDAH COCOK, dan sisanya bukan warna

Statistik warna seluruh bidang (mockup tanpa bingkai vs situs) berjarak **7,2**
dari skala 441. Tiga calon palet diuji lewat suntikan CSS di browser; yang
terbaik hanya memperbaikinya jadi **6,7** — artinya mengutak-atik warna lagi
sudah tidak berguna.

**Yang MASIH beda dari mockup semuanya BENTUK/FITUR, bukan warna** — dan owner
memang minta fiturnya jangan diubah: lambang logo (mahkota vs tombol putar) ·
baris ke-2 (tab Film/Serial/Anime vs strip genre) · sudut kartu (membulat
berjarak vs rapat) · tombol besar (kapsul + ikon ▶ vs kotak membulat) · judul
strip (di tengah vs di kiri) · jumlah chip (3 vs 5) · menu bawah
(Cari/Kategori/Profil vs Filter/Film Terbaru/Bagikan). Lembar perbandingannya:
`Downloads/tampilan-emas-2026-11-24/14-SUDAH-SAMA-dan-yang-masih-beda.png`.

---

## 2026-11-24 — 🏷️ Satu nama "Layarindo" + logo emas — 2 commit, MASIH BELUM TAYANG

**Owner memilih setelah melihat potret layarnya dulu**, bukan dari daftar pilihan
kosong. Tiga potret dibuat lebih dulu (komputer, HP, dan lembar perbandingan 4
varian logo di atas bar yang asli) — ada di `Downloads/tampilan-emas-2026-11-24`.
Cara ini sengaja dipakai karena putaran sebelumnya membuktikan sebaliknya: 4
keputusan tampilan yang disetujui tanpa melihat layar hampir semuanya dibatalkan.

| Commit | Isi |
|---|---|
| `b321537` | Logo Layarindo diwarnai **emas** (varian "lambang emas, tulisan krem") |
| `0691e03` | **Satu nama**: `SITE_NAME` "DramaKu" → "Layarindo" + 68 teks di 41 berkas |

### Keputusan yang MENUTUP keadaan lama — jangan dikembalikan mengira regresi

1. **Keadaan DUA NAMA sudah selesai.** Sejak 2026-11-22 situs ini sengaja
   bernama Layarindo di logo dan DramaKu di metadata. Itu **tidak berlaku lagi**.
   Kalau menemukan "DramaKu" sekarang, itu **komentar** yang memang menyimpan
   sejarah — sengaja tidak ditulis ulang.
2. **`NAMA_TAMPIL` di `LayarindoMenawarkan.tsx` DIHAPUS**, diarahkan ke
   `SITE_NAME`. Ini persis instruksi yang ditinggalkan sesi sebelumnya di
   komentar berkas itu, bukan keputusan baru.
3. **`LogoDramaKu` → `LogoSitus`** (11 tempat, termasuk 2 berkas tes). Nama merek
   tidak lagi tertanam di nama fungsi, jadi penggantian nama berikutnya tak perlu
   menyentuh identifier.
4. **`[DramaKu] Americana....mkv` di `tests/playly-unduhan-*` TIDAK disentuh** —
   itu nama berkas nyata dari pihak penyedia, bukan merek kita. Kalau ada yang
   "merapikan" ini nanti, tes pencocokan unduhan akan merah.

### Aturan baru yang dipakai saat mengganti nama — pakai lagi kalau berganti lagi

Pembagiannya disengaja, bukan setengah jalan:

- **Permukaan SENYAP** (meta description, judul tab, teks share WhatsApp, `alt`
  gambar) → pakai `${SITE_NAME}`. Nama basi di sana **tidak menimbulkan gejala
  apa pun**; itu persis yang membuat keadaan dua-nama bertahan dua hari.
- **Teks yang KELIHATAN di layar** → tetap teks biasa. Nama basi di situ langsung
  terlihat siapa pun yang membuka halamannya, jadi tak perlu dibayar dengan
  kalimat yang lebih sulit dibaca.
- **Tes tetap memakai teks tulisan tangan**, BUKAN `SITE_NAME`. Kalau tes dan
  kode memakai konstanta yang sama, penjaganya jadi tautologi yang selalu hijau.
  Terbukti berguna hari ini: pin di `kepala-situs.test.ts` menangkap bahwa tiruan
  di `kerangka-discover.test.ts:87` sudah menyimpang dari aslinya.

### ⚠️ TEMUAN: nama situs memakan jatah deskripsi Google — sisa SATU huruf

"Layarindo" 2 huruf lebih panjang dari "DramaKu", dan tiap huruf nama situs
memakan jatah meta description yang **sama untuk semua halaman drama**.

- Judul terpanjang di katalog nyata (**89 huruf**, "Diculik Tulang Naga — …")
  kini menghasilkan deskripsi **159 dari maksimum 160**.
- Dipasang **penjaga permanen** untuk kasus ini di `tests/seo-drama.test.ts`,
  lengkap dengan pembanding `toContain("Layarindo")` supaya deskripsi yang
  terpotong sebelum nama situs tidak ikut lulus. **Diuji-balik**: nama
  dipanjangkan jadi "LayarindoNusantara" → **3 tes MERAH**; dipulihkan → hijau.
  Jadi kalau nama diganti lagi dan tes ini merah, itu bukan tesnya yang rewel —
  nama barunya memang tak muat.
- **Lantai 150 huruf DILEPAS untuk satu fixture buatan** berjudul 111 huruf. Di
  judul sepanjang itu kalimat pembukanya sendiri sudah melewati 160, jadi
  deskripsinya terpotong **sebelum** nama situs & genre, berhenti di batas kata
  mana pun yang kebetulan terdekat (terukur 149). Ini **kelemahan LAMA**; nama
  baru cuma menggesernya melewati ambang sehingga akhirnya kelihatan. Nol judul
  nyata sepanjang itu. **Perbaikan sebenarnya** = memotong JUDUL di dalam kalimat
  pembuka supaya nama situs & genre selamat — itu mengubah teks yang sudah
  terbit di Google, jadi **menunggu keputusan owner**, bukan diubah diam-diam.

### 🪤 Tiga jebakan baru

1. **`--window-size` Chrome headless TIDAK menentukan `innerWidth`.** Minta 390,
   `window.innerWidth` terbaca **500**. Pengukuran pertama saya sendiri sempat
   menyimpulkan "kotak cari muat di HP" dari layar yang lebih lebar dari HP mana
   pun. Obatnya **`Emulation.setDeviceMetricsOverride` lewat CDP**, dan selalu
   cetak `window.innerWidth` di hasil ukur supaya kebohongannya kelihatan.
2. **Filter komentar yang cuma mengenali awalan `*` melewatkan baris lanjutan.**
   Skrip ganti-massal saya menulis ulang 4 baris komentar yang tidak diawali `*`.
   Tiga di antaranya kebetulan benar (mengutip teks yang memang ikut berubah),
   satu jadi **omong kosong** ("Layarindo MASIH dipakai di 66 berkas lain") dan
   harus ditulis ulang. **Selalu baca diff baris-komentar sesudah ganti massal.**
3. **Menambal teks multi-baris lewat skrip merusak berkas.** Satu percobaan
   `python ... .replace()` atas berkas tes gagal cocok lalu menyisipkan baris
   baru sungguhan ke tengah string — berkasnya rusak. Sudah tercatat sebagai
   pelajaran lama; terjadi lagi hari ini. **Tulis ulang utuh lewat `Write`.**

### Cara memeriksa sendiri (owner)

`npm run build` lalu `npx next start -p 3252`, buka `http://localhost:3252/beranda`.
1. Logo kiri atas: lambangnya **emas**, tulisan "Layarindo" krem — tidak ada hijau.
2. Di bawah "SERIES TERBARU" tertulis *"Judul yang paling baru masuk katalog
   **Layarindo**."* (dulu "DramaKu").
3. Klik ikon **kaca pembesar** → kotak cari terbuka bertuliskan
   *"Cari film di Layarindo"*, tidak terpotong.
4. Judul tab browser berakhiran **"| Layarindo"**.

### Bukti

`npm run gerbang` **LOLOS kelima langkah**: `rm -rf .next` → `npm run build`
sukses (23 halaman) → `npx tsc --noEmit` **exit 0** → **200 berkas / 2813 tes**
hijau → nol berkas rahasia di antrean (71 berkas diperiksa). HTML yang disajikan
build produksi: **"DramaKu" 0×, "Layarindo" 24×**. Kotak cari **diklik sungguhan**
lewat CDP: layar 390px → teks 135px dalam ruang 182px; layar 360px → 135px dalam
152px. Logo diperiksa per piksel: **nol piksel hijau tersisa**, ukuran tetap
423×96 & 134×96.

### ⚠️ Yang TIDAK saya kerjakan, dan kenapa

- **Nol push.** `origin` tertinggal **18 commit**, `dramaku` **5 commit**.
  Perintah *"jangan tayang dulu"* belum dicabut, dan push ke cermin pun belum
  diizinkan hari ini.
- **Dua keputusan masih menggantung:** `PersonalRows.tsx` nol pemanggil (hapus
  atau simpan?) dan perilaku chip "Terpopuler".
- **Dua berkas milik sesi lain** (`app/login/page.tsx`,
  `AdminAccessDenied.tsx`) punya kerja belum-commit yang bercampur dengan rename
  saya. Yang masuk commit **hanya versi HEAD + rename**-nya, di-stage lewat
  `git hash-object` + `git update-index` supaya kerja mereka tidak ikut terseret
  dan tetap utuh di folder kerja.
- **Berkas menggantung ternyata BASI, bukan kerja aktif.** Catatan semalam
  menyebutnya "sedang dikerjakan sesi lain"; tanggalnya **14 dan 17 Nov** —
  7 sampai 10 hari lalu. Termasuk `LAPORAN-AKHIR-AUDIT-KEAMANAN.txt` (85 KB) yang
  masih duduk di akar repo **publik**. Belum disentuh, menunggu keputusan owner.

---

## 2026-11-23 (malam) — 🎨 TEMA GELAP+EMAS + strip "Layarindo Menawarkan" + satu alat filter — 4 commit, SENGAJA BELUM TAYANG

**Owner menutup sesi dengan:** *"ok kamu update handoff kita lanjut besok"*. Perintah
**"jangan tayang dulu karena masih banyak yang mau rubah"** MASIH BERLAKU — jangan push
`origin` besok tanpa perintah baru.

### Apa yang berubah (urut commit)

| Commit | Isi |
|---|---|
| `4c5149e` | **Tema gelap + emas** menggantikan soft sage `25957c7`. Owner: *"warna ini lebih bagus terlihat elegan dan mewah"* |
| `90c90f1` | Strip **"Layarindo Menawarkan"** (3 chip pintasan) menggantikan panel "Lanjutkan Menonton" di `/beranda` |
| `332e784` | Tombol FILTER baris tab **jadi khusus layar komputer** + isinya disamakan dengan filter bar bawah + 3 tab terpanjang dilepas |
| `e2b4edb` | Judul + chip **disederetkan** dengan tombol tab → satu baris |

### Keputusan yang MENIMPA keputusan owner sebelumnya — jangan dikembalikan mengira regresi

1. **Panel "Lanjutkan Menonton" DIBUANG dari `/beranda`** (keputusan owner 2026-10-28/29 ditimpa
   2026-11-23). Pintasan "teruskan episode" hilang dari halaman itu; `/history` **tetap terbuka**
   lewat menu akun di bar atas — diperiksa SEBELUM ditukar, dan dipaku di
   `tests/layarindo-menawarkan.test.ts`.
2. **`app/components/beranda/PersonalRows.tsx` kini NOL PEMANGGIL.** Sengaja tidak dihapus —
   membuangnya ikut membuang 4 baris rekomendasi. Statusnya ditulis di kepala berkasnya.
   🔴 **Keputusan menunggu owner: hapus, atau simpan?**
3. **Tombol FILTER tidak lagi tergambar di HP** (owner: *"sudah ada di bawah"*). Di HP
   penggantinya tombol Filter bar bawah — **pop up yang sama persis**.
4. **Tab TERBARU · UNGGULAN · UPDATE · TERPOPULER tombolnya dilepas** dari baris atas
   `/` & `/beranda`. ⚠️ **Yang dilepas CUMA TOMBOLNYA** — `daftarTab`/`parseTab` tetap utuh,
   sebab 4 tautan menu "Series" di bar atas menunjuk `/katalog?tab=…`; kalau kuncinya dibuang,
   `tabAktif` jatuh DIAM-DIAM ke tab pertama. `/katalog` sengaja TIDAK menyembunyikan apa pun.
   Seksinya sendiri tetap tergambar di halaman depan.

### Dua aturan terukur yang jangan dilanggar di tema ini

- **Teks di atas bidang emas WAJIB GELAP.** Teks putih di `emas-500` = **2,04:1** (tulisannya
  praktis lenyap); teks gelap = **9,56:1**. Refleks "tombol berwarna = teks putih" terbawa dari
  dua tema sebelumnya yang warnanya memang gelap — ini titik paling mudah dilanggar. Dipaku di
  `tests/filter-katalog.test.ts`.
- **Permukaan gelapnya coklat-kemerahan, bukan abu netral.** Emas di atas abu terbaca sebagai
  kuning biasa. Paletnya di `app/globals.css` `@theme` — jangan tulis ulang angkanya di berkas lain.

Titik pulang kalau tema sage mau dikembalikan: commit **`25957c7`**. Gambar gelombang hijau
`public/bar-latar.jpg` sengaja dibiarkan sebagai sumber bentuk; versi emasnya `bar-latar-emas.jpg`
dibuat dengan memetakan kecerahan tiap piksel, bukan digambar ulang.

### Bug lama yang ikut ketemu & diperbaiki

**`/discover?sort=judul` tidak menyaring apa pun.** Tautan "Judul A-Z" di dropdown FILTER lama
memakai `judul`, padahal nilai yang dikenal `title`. `parseSort` (`lib/discover.ts:18`)
menjatuhkan nilai tak dikenal **diam-diam** ke `relevance`, jadi pilihannya diklik lalu
menampilkan katalog apa adanya. Lolos berminggu-minggu karena (a) isi dropdown Radix tidak
tergambar di HTML sampai dibuka, dan (b) tes penjaganya cuma memastikan teks `sort=judul` **ADA**,
bukan nilainya **SAH** — tes itu justru MENGESAHKAN bug-nya. Kini dicocokkan ke `SORT_OPTIONS`,
jadi seluruh kelas salah-ketik ini terjaga. Dropdown-nya sendiri sudah diganti pop up bersama.

### 🪤 Enam jebakan yang memakan waktu malam ini — baca sebelum mengulang caranya

1. **Penjaga tes bisa MATI diam-diam karena karakter tak terlihat.** `tests/cari-popup-dan-film-terang.test.ts`
   memuat `/\bfixed\b/` yang `\b`-nya ternyata **karakter BACKSPACE sungguhan (0x08)** — terselip
   saat berkas ditulis lewat string Python. Polanya mustahil cocok, jadi penjaga EMPAT putaran
   koreksi owner itu **hijau tanpa memeriksa apa pun**. Tak terlihat di editor, lolos `grep`.
   ⚠️ **Backslash GANDA pun tidak menyelamatkan** lewat heredoc. Obatnya: tulis lewat `Write`/`Edit`.
   Pindai seluruh repo: `node -e "..."` (perintahnya di memori AI `python-string-biasa…`).
2. **Penjaga yang membaca kode sebagai TEKS tertipu komentarnya sendiri.** Penjelasan yang baik
   hampir selalu mengutip contoh yang dilarang. Penawarnya kini ada di
   **`tests/bantu/tanpa-komentar.ts`** (baru). ⚠️ Fungsi yang sama masih DISALIN di 8 berkas tes
   lain — migrasinya ditunda karena sebagian sedang dikerjakan sesi lain (bentrok git).
3. **Regex non-greedy di tes berhenti di `/>` PERTAMA.** Begitu sebuah prop berisi elemen
   (`slotBarisTab={<X />}`), potongannya terputus sebelum prop yang diperiksa → merah padahal
   kodenya benar. Diperbaiki jadi `/>` yang berdiri sendiri di barisnya.
4. **Uji interaktif di mode `next dev` menghasilkan "rusak" yang KELIRU.** Bundel browser 1,2 MB
   baru dikompilasi saat halaman pertama dibuka, jadi klik terlalu dini terbaca seperti tombol
   mati — **tombol cari yang sudah lama ada pun tampak mati**. Uji di `next start` (produksi), dan
   buktikan kesiapan halaman dari **PERILAKU** (klik tombol cari sampai kotaknya muncul), bukan
   dari menunggu sekian detik.
5. **`next start` bisa menyajikan build LAMA.** Satu putaran terbuang menyimpulkan "fitur rusak"
   dari build sebelum perubahan. Selalu `rm -rf .next && npm run build` dulu.
6. **Probe `__reactProps$` TIDAK andal di React 19** — hanya menempel di sebagian node, jadi
   hitungannya tetap 3 walau React jelas hidup. Jangan dipakai sebagai tanda "sudah terhidrasi".

### Cara memeriksa besok (owner)

Nyalakan: `npx next start -p 3178` (butuh `npm run build` dulu) atau `npx next dev -p 3177`.
Buka `http://localhost:3178/beranda`.
1. Satu baris: **Layarindo Menawarkan · KUALITAS TERBAIK · UPDATE TERBARU · TERPOPULER ·
   REKOMENDASI · 2026** + **FILTER** di ujung kanan.
2. Kecilkan jendela selebar HP → FILTER hilang dari baris itu (pindah ke bar bawah), dan barisnya
   **membungkus ke bawah**, bukan digeser.
3. Klik **Series → Unggulan** di menu atas → harus tetap membuka daftar serial unggulan.

### 🔴 Yang menunggu keputusan owner besok

1. **Logo masih hijau** (Layarindo) di atas tema emas — bertabrakan. Pilihan: kirim logo mahkota
   emas dari gambar acuan · saya warnai ulang logo sekarang jadi emas · biarkan.
2. **Nama situs masih DUA**: logo "Layarindo", tapi `SITE_NAME` di `lib/site.ts` = **"DramaKu"**
   (muncul di judul halaman, metadata Google, subjudul seksi). Disengaja atas permintaan owner
   2026-11-22 — bukan terlewat. Nama di strip ditulis sebagai konstanta `NAMA_TAMPIL` dengan
   penunjuk cara menuntaskannya.
3. **`PersonalRows.tsx` nol pemanggil** — hapus atau simpan?
4. **Chip "Terpopuler" ≠ tab "TERPOPULER"**: chip pergi ke `/discover?sort=populer` (halaman
   lain), tab dulu membuka seksi di halaman yang sama. Tombol tab sudah dilepas; kalau owner mau
   chip-nya berperilaku seperti tab lama, itu perubahan tersendiri.

### Bukti (bukan "harusnya jalan")

`npx vitest run` → **200 berkas / 2812 tes HIJAU** · `rm -rf .next` → `npm run build` **sukses**
(23 halaman) · `npx tsc --noEmit` **exit 0**. Tombol FILTER **diklik sungguhan** lewat Chrome
DevTools Protocol di build produksi: 1440px → pop up terbuka dengan **6 dropdown** +
"Filter Movie"/"Batal"; 390px → **tidak ada** di baris tab, hanya di bar bawah. Potret HP +
komputer diperiksa mata. Penjaga baru diuji-balik (dirusak sengaja → merah).

⚠️ **Tiga berkas masih menggantung milik sesi lain** (`app/login/`, `lib/tujuan-login.ts`,
berkas Playly) — **JANGAN `git add -A`**, stage per-berkas.

### Berkas contoh untuk owner (di luar repo, aman dihapus)

- `Downloads/contoh-warna-dramaapp` — 6 variasi WARNA + lembar perbandingan
- `Downloads/konsep-latar-dramaapp` — 6 konsep LATAR (kertas terang, gradasi, poster berkabut,
  hitam monokrom, tekstur) + lembar perbandingan
- `Downloads/sederet-dramaapp` — 3 varian tata letak + mock final yang dipilih owner

Semua dibuat dengan **menyuntikkan CSS/DOM ke browser**, nol baris kode project tersentuh —
cara ini terbukti murah untuk memastikan bentuk SEBELUM dibangun.

---

## 2026-11-23 — 🔐 celah `data/adminpass.json` ditutup 2 lapis + penjaga (belum di-commit)

**Celahnya.** `data/adminpass.json` berisi **hash password admin** untuk login localhost —
sekerabat `data/twofa.json` yang sudah lama ada di `.gitignore` (baris 19). Tapi `adminpass.json`
tak pernah dicantumkan, jadi di komputer mana pun yang memilikinya ia bisa ikut ter-commit ke repo
**publik** tanpa satu pun peringatan. Ditemukan dari catatan serah-terima rekan: dia membuatnya
untuk login lokal lalu menutupnya lewat `.git/info/exclude` — pengecualian yang hanya berlaku di
komputernya dan **tidak ikut terbawa git**, jadi di komputer owner celahnya tetap terbuka.

**Ditutup di DUA lapis, bukan satu.** `.gitignore` sendirian bukan jaminan: ia TIDAK berlaku untuk
berkas yang sudah terlacak, dan bisa ditembus `git add -f`.

| Lapis | Berkas | Isi |
|---|---|---|
| 1 — pencegahan | `.gitignore:25` | `data/adminpass.json` + komentar alasannya |
| 2 — penahan rilis | `scripts/gerbang-pra-rilis.mjs` | pola `/(^\|\/)data\/adminpass\.json$/` masuk `POLA_RAHASIA`, dipakai langkah 5 gerbang |
| penjaga | `tests/gerbang-pra-rilis.test.ts` | masuk daftar tersangka, `toHaveLength(9)` → `(10)` |

**Bukti (dijalankan, bukan dibaca):**
- `git check-ignore -v data/adminpass.json` → **exit 0**, menunjuk `.gitignore:25`.
- Uji nyata: berkasnya **dibuat sungguhan**, lalu `git status --porcelain -- data/` **tidak**
  menampilkannya (yang muncul cuma `data/viewers.json` milik sesi lain), dan
  `git status --ignored` menandainya `!!` = diabaikan tegas. Berkas uji lalu dihapus.
- `tests/gerbang-pra-rilis.test.ts` → **11 tes lulus, exit 0**.
- **Uji-balik**: pola `adminpass` dihapus dari `POLA_RAHASIA` → tesnya **MERAH**; berkas dipulihkan
  dan hash-nya cocok. Jadi penjaganya nyata, bukan tes yang kebetulan hijau.
- Ketiga berkas tetap **CRLF murni** (nol LF telanjang) — berkas ini mudah jadi campur.

**Batas yang jujur:**
- Berkasnya **tidak ada** di komputer owner, jadi ini murni pencegahan — bukan memadamkan kebocoran
  yang sedang berlangsung.
- Riwayat git lama tidak diperiksa dalam perbaikan ini. Kalau berkas ini pernah ter-commit di masa
  lalu, `.gitignore` **tidak** mengeluarkannya dari riwayat (soal yang sama sudah dicatat untuk
  `data/admins.json` di `.gitignore:93`).
- `.git/info/exclude` di komputer rekan kini mubazir tapi tak berbahaya; tak perlu disentuh.

**Gerbang penuh TIDAK dijalankan ulang untuk perubahan ini** — sesi lain menyalakan `next dev
-p 3177`, dan langkah 1 gerbang menghapus `.next` yang sedang dipakainya. Yang dijalankan sebagai
gantinya: `npm test` penuh (tidak menyentuh `.next`). `build` + `tsc` sudah terbukti hijau atas kode
aplikasi yang sama persis beberapa menit sebelumnya, dan ketiga berkas yang diubah di sini **tidak**
diimpor kode aplikasi (skrip gerbang hanya dipakai tesnya sendiri).

⚠️ **`npm test` penuh itu keluar 2784 lulus / 1 GAGAL — dan gagalnya BUKAN dari perubahan ini.**
Yang merah: `tests/cari-popup-dan-film-terang.test.ts` → "judul tidak kembar — barisnya dioper
`tanpaJudul`", menuntut teks `tanpaJudul` di `app/beranda/page.tsx`. Dibuktikan milik siapa:
- versi **TER-COMMIT** (`git show HEAD:app/beranda/page.tsx`) masih memuat `tanpaJudul` **2×**;
- berkas itu statusnya `M` = sedang **diedit dan belum di-commit** oleh sesi lain yang menggarap
  tema gelap+emas.

Artinya **`main` sebagai commit tetap hijau**; merahnya murni kerja setengah jalan di folder kerja,
dan pemiliknya yang harus memutuskan (pasang kembali `tanpaJudul`, atau sesuaikan tesnya). Saya
sengaja TIDAK menyentuhnya — itu kode yang sedang aktif dikerjakan orang lain.

🪤 **Catatan untuk sesi berikutnya: folder ini dipakai beberapa sesi SEKALIGUS.** Sepanjang satu
pekerjaan tadi, sesi lain meng-commit **3×** (`25957c7`, `7cd2ec3`, `4c5149e`) dan
berkas belum-commit bergerak 46 → 13 → 25. Akibatnya: hasil `npm test` penuh bisa mencampur dua
keadaan, dan `git add -A` akan menyeret kerja orang lain yang belum siap. **Stage per-berkas.**

### Status penutup sesi 2026-11-23 — SUDAH di-commit, `origin` DITAHAN owner

Dua blok di atas (dan seksi SEO di bawah) sempat menulis *"belum di-commit"*. **Sudah tidak
berlaku** — ini keadaan sebenarnya saat sesi ditutup:

| Commit | Isi |
|---|---|
| `a4fba18` | 6 tes basi Playly/beranda diarahkan ke alamat baru + penjaga rantai render BARU |
| `76dc76b` | celah `data/adminpass.json` ditutup 2 lapis + penjaganya |
| `1b8cfb0` | catatan HANDOFF (seksi SEO, gerbang, adminpass) |
| + 1 commit docs | `antrean-deploy.md` + blok ini |

Di-stage **per-berkas**, bukan `git add -A` — 21 berkas kerja sesi lain (login + tema gelap+emas)
sengaja TIDAK ikut dan tetap menggantung di folder kerja.

- **`dramaku` (cermin):** ✅ di-push, sinkron dengan `main` lokal. Nol rilis — cermin tak men-deploy.
- **`origin` (produksi):** ⏸️ **DITAHAN di `6de869d`.** Keputusan owner: *"sesi tema jangan di push
  karena belum selesai"*. Sebabnya `git push` tidak bisa memilih commit — mendorong `main` akan
  merilis SELURUH commit di branch sekaligus (**10** saat ini ditulis, bertambah tiap sesi lain
  commit), termasuk 2 commit tema yang masih dikerjakan dan fitur SEO rekan.

⚠️ **Gerbang HIJAU yang tercatat di atas BUKAN atas keadaan sekarang** — ia dijalankan sesudah
`a4fba18` tapi sebelum `76dc76b` dan sebelum 2 commit terakhir sesi lain masuk. Wajib dijalankan
ulang sebelum push ke `origin main`. Urutan rilis lengkap + cara membuktikan SEO di Supabase ada di
`antrean-deploy.md` seksi `⏸️ 2026-11-23 (ke-2)`.

🪤 Push ke cermin dijalankan SEBELUM owner memutuskan menahan tema, jadi 2 commit tema itu kini ada
di `dramaku`. Tidak merilis apa pun, tapi rekan bisa menariknya dari sana. **Tidak** ditarik kembali
— itu butuh `push --force` yang dilarang aturan proyek butir 5 (non-fast-forward pernah menghapus
pekerjaan yang sudah tayang).

---

## 2026-11-23 — 🎨 TEMA SOFT SAGE + LOGO LAYARINDO di-commit (`25957c7`) — SENGAJA BELUM TAYANG

> ### 🛑 BACA INI DULU
>
> **Owner: *"commit dan jangan tayang dulu karena masih banyak yang mau rubah"*.** Jadi `25957c7`
> ADA di `main` lokal dan **NOL perubahan di produksi** — situs masih tampilan lama sepenuhnya.
> ⚠️ Jangan push "sekalian" bersama pekerjaan lain: owner belum selesai menilai tampilannya.
>
> **Pulang ke mana kalau mau dibatalkan:** `main` sebelum commit ini = `4f233b0`.

**Yang berubah (33 berkas, 2.259 baris):** panel pop up menu katalog di HP · badan `/` & `/beranda`
jadi terang · palet **soft sage** sebagai design token · menu bawah jadi 4 tab penonton
(Beranda · Filter · Film Terbaru · Bagikan, Profile dihapus) · **pop up "Filter Film"** ·
panah geser strip genre (HP saja) · **logo Layarindo** + latar bar bergelombang.

### 🪤 Enam jebakan yang memakan waktu hari ini — JANGAN diulang

1. **Gambar SVG TIDAK bisa ditulis di dalam `className`.** SVG memuat spasi, dan spasi di
   `className` memecah nama kelas — hiasannya tidak pernah tergambar, **tanpa satu pun error**.
   Memakan dua percobaan gradasi DAN membuat panah dropdown pop up filter hilang diam-diam.
   Semua gambar latar kini CSS sungguhan di `app/globals.css`.
2. **`position: relative` di kelas hiasan MENIMPA `fixed` milik bar bawah.** Barnya lepas dari
   dasar layar lalu mengalir ke ujung halaman — hilang dari pandangan, nol error. Kelas
   `.sapuan-gelombang` karena itu SENGAJA tidak menyetel `position`.
3. **Memilah latar logo dari KETERANGAN mustahil.** Terukur: gelombang hiasan di pojok banner
   (0,34–0,37) justru LEBIH TERANG daripada sebagian badan logo. Yang memisahkan keduanya LETAK.
4. **Memotong baris kecil logo dari seluruh lebar memenggal ekor huruf "y".** Lambang itu bidang
   pekat sehingga tak pernah ada baris benar-benar kosong; yang terpilih "paling sedikit tinta".
   Pencariannya wajib dibatasi ke AREA TULISAN dan syaratnya NOL tinta + ada tinta di atas & bawah.
5. **Bar berubah dari gelap ke pucat = SETIAP `text-white` di dalamnya jadi 1,20:1.** Enam titik
   tersebar di lima berkas. Karena itu latar & teks bar sekarang SEPASANG token
   (`LATAR_BAR_MEREK` + `TEKS_BAR_MEREK`) — mengganti nada bar memaksa warna teksnya ikut.
6. **Klik lewat `element.click()` TIDAK membuka dropdown/pop up Radix** (ia mendengarkan
   pointerdown). Dan pencarian tombol wajib menyaring yang TERLIHAT — elemen `display:none`
   berukuran 0x0 di titik (0,0), jadi kliknya mendarat di pojok kiri atas halaman. Dua kali
   melaporkan "fitur rusak" padahal kodenya benar.

### ⚠️ SITUS SEMENTARA PUNYA DUA NAMA — ini disengaja

Logo di bar bertuliskan **Layarindo**, tapi **"DramaKu" masih dipakai di 66 berkas**: judul
halaman, metadata Google, tulisan kotak cari, kaki situs. Owner: *"ganti logo dan nama di situ
dulu, jangan diganti semua, saya mau lihat hasilnya dulu"*. Namanya tersimpan di SATU tempat
(`SITE_NAME` di `lib/site.ts`), jadi kalau diteruskan perubahannya terkendali — **tapi itu
menyentuh SEO dan butuh keputusan owner yang sadar**, bukan efek samping ganti logo.

### 📐 Aturan kontras yang kini mengikat (JANGAN dilanggar diam-diam)

Palet + aturan pasangannya ada di `app/globals.css`, angkanya DIHITUNG bukan ditebak:
teks putih hanya di `sage-600` ke atas · teks gelap hanya di `sage-400` ke bawah ·
**`sage-500` GAGAL di kedua arah (4,03 & 3,71) — jangan dipakai untuk teks normal.**
Latar bar sekarang `#536859`, kontras teks putih **6,01:1** (diukur dari halaman yang BERJALAN,
bukan dari nilai di CSS). Masih tersisa ±satu langkah sebelum menyentuh ambang 4,5:1; lewat itu
teks bar harus dibalik jadi gelap — dan di sana logo Layarindo yang bertulisan terang jadi
masalah lagi.

### Bukti

`npx tsc --noEmit` **0 error** · `npm test` **2761 lulus / 2767**. Enam merah tersisa ada di 5
berkas panel Playly-admin milik **sesi lain** — dibuktikan sudah merah SEBELUM pekerjaan ini
dengan mengembalikan berkas ke HEAD lalu menjalankan tes yang sama (kegagalannya identik).
Tiap perubahan tampilan juga diukur dari halaman yang berjalan lewat Chrome.

⭐ **PELAJARAN YANG PALING MAHAL HARI INI:** untuk urusan TAMPILAN, menebak dari tulisan lalu
membangun selalu kalah dari membangun kecil lalu menunjukkan. Empat putaran gradasi dan enam
putaran warna panel habis karena urutannya terbalik. Aturan ini sudah tertulis sejak 2026-11-21
dan tetap dilanggar hari ini — kirim potret tiap SATU perubahan, jangan menumpuk lalu melapor.

### Yang menggantung

- [ ] Owner masih mau mengubah banyak hal — jangan anggap tampilan ini final.
- [ ] 4 commit lokal belum terdorong: 2 catatan keamanan (`6de869d`, `a5c053d` — owner
      bilang *"nanti saja"*), merge SEO rekan (`4f233b0`), dan tampilan ini (`25957c7`).
- [ ] Pekerjaan sesi lain masih menggantung di folder yang sama: halaman login
      (`FormMasuk.tsx`, `lib/tujuan-login.ts`), panel Playly IMDb, `LAPORAN-AKHIR-AUDIT-KEAMANAN.txt`,
      `data/viewers.json`. **JANGAN `git add -A`.**

---

## 2026-11-23 — 📥 branch rekan `feat/seo-otomatis` (d6dc594) DITARIK ke main lokal — BELUM dirilis

**Status: ada di `main` lokal, NOL perubahan di produksi.** Merge commit `4f233b0`. Titik pulang
kalau mau dibatalkan: `main` sebelum merge = **`11c06ac`**.

**Apa yang ditarik.** SEO otomatis per drama: generator template (tanpa API berbayar, cuma
merangkai data drama jadi title ≤60 char, description 150–160, 5–10 keyword) + kotak hijau
**SEO** di form admin dengan tombol **✨ Generate SEO Otomatis**. Disimpan di dokumen `app_data`
key `seo` (pola sama `kualitas`/`unduhan`), **bukan** kolom tabel baru. 12 berkas, +798/−26 baris.
Serah-terima rekan: `docs/serah-terima/2026-11-21-seo-otomatis-drama.md`.

**Yang diperiksa sendiri di sesi ini (bukan percaya klaim rekan):**
- Branch **segar**, bukan tertinggal: cabang dari `main` `6de869d`, cuma 1 commit, `main` 2 commit
  di depan (dua-duanya commit docs). Simulasi `git merge-tree` → **0 penanda konflik**.
- **Nol tabrakan** dengan 46 berkas yang sedang digarap (tampilan HP beranda) — dicek dengan
  `comm -12` antara daftar berkas rekan dan daftar berkas belum-commit. Sesudah merge jumlahnya
  tetap 46, utuh.
- Pindai diff untuk rahasia (`service_role`, token `eyJ…`, `ADMIN_PASSWORD=`, kunci Supabase) →
  **bersih**. Nol berkas `data/` dan nol `.env` terbawa — rekan benar-benar stage berkas fitur saja.
- `npx vitest run tests/seo-drama.test.ts tests/admin-drama-route.test.ts` → **25 lulus, exit 0**.

**Yang BELUM dikerjakan (sengaja, butuh izin owner):**
1. **Belum di-push ke mana pun.** Push ke `origin main` = TOMBOL RILIS (AGENTS.md §5.5).
   Aturan dual-push juga belum dijalankan.
2. **Gerbang pra-rilis belum dijalankan** (`npm run gerbang`). ⚠️ Rekan melaporkan `npm test`
   penuh = **7 gagal / 2749 lulus**, dan ketujuhnya **sudah merah di `main` murni** (dia uji-balik
   dengan men-stash perubahan SEO → 6 berkas yang sama tetap gagal): `bagian-playly`,
   `baris-atas-film`, `hero-gambar-besar`, `panel-playly-tahan-gangguan`, `playly-genre`,
   `saring-video-admin`. Tak satu pun menyentuh SEO. **Klaim ini belum diverifikasi sendiri di
   sesi ini** — kalau benar, gerbang pra-rilis `main` sedang merah dan itu memblokir rilis apa pun,
   bukan cuma SEO.
3. ❓ **Belum terbukti**: simpan `seo` ke `app_data` di **Supabase sungguhan**. Localhost rekan dan
   seluruh tes jalan di mode berkas (`data/dramas.json`), jadi jalur Supabase-nya belum tersentuh.

**Dampak yang owner perlu tahu sebelum setuju rilis.** Fitur ini **mengubah title + description
semua ~42 halaman drama lama di Google** (URL/slug TIDAK berubah, jadi link lama tetap hidup).
Contoh: dulu `X Sub Indo | DramaKu` → jadi `Nonton X (2026) Sub Indo Gratis | DramaKu`.

**Temuan rekan yang masih menganggur (bukan bagian commit ini):** `data/adminpass.json` tidak ada
di `.gitignore` padahal kembarannya `data/twofa.json` ada (`.gitignore:19`) — hash password admin
lokal bisa ikut ter-commit. Rekan menutupnya cuma lewat `.git/info/exclude` di komputernya sendiri,
jadi di komputer owner celahnya masih terbuka.

### Gerbang pra-rilis SUDAH dijalankan 2026-11-23 — hasilnya MERAH, tapi BUKAN karena SEO → lalu DIBETULKAN, lihat blok berikutnya

`npm run gerbang` → **exit 1**. Rinciannya:
- `npm run build` ✅ · `npx tsc --noEmit` ✅ (jadi kode SEO rakitannya sehat)
- `npm test` ❌ **6 tes gagal / 2778 lulus** (5 berkas dari 197)

**Klaim rekan "7 merah itu sudah ada sebelum SEO" = TERBUKTI BENAR**, lewat 4 bukti terpisah:
1. Nol dari 6 kegagalan menyebut 1 pun dari 12 berkas SEO. Semuanya `AssertionError` atas **teks
   berkas sumber** yang dibaca `readFileSync` — gaya tes proyek ini.
2. `hero-gambar-besar` — SATU-SATUNYA tes yang membaca berkas yang diubah SEO
   (`app/drama/[id]/page.tsx`) — justru **LULUS**. (Rekan memasukkannya ke daftar merah; di
   komputer owner dia hijau.)
3. `tests/seo-drama.test.ts` + `tests/admin-drama-route.test.ts` → **25 lulus, exit 0**.
4. Ketiga berkas sumber penyebab merah (`app/admin/videos/playly/page.tsx`,
   `app/components/admin/PlaylyVisibilityManager.tsx`, `app/components/beranda/BadanKatalog.tsx`)
   statusnya **bersih/ter-commit** — jadi merahnya milik `main`, bukan bawaan merge.

**Keenamnya TES BASI, nol fitur hilang** — dicek dengan mencari pola yang dituntut tes ke seluruh
`app/` + `lib/`:

| Tes merah | Yang dituntut | Kenyataan |
|---|---|---|
| `playly-genre` | `getPlaylyGenres()` di `page.tsx` | pindah ke `app/admin/videos/playly/IsiPanelPlayly.tsx` |
| `bagian-playly` | `imdb={` di `page.tsx` | ada di `IsiPanelPlayly.tsx` + `PlaylyVisibilityManager.tsx` |
| `panel-playly-tahan-gangguan` (2) | `mitra.error && mitra.videos.length === 0` | ada di `IsiPanelPlayly.tsx:93` |
| `saring-video-admin` | `videoTampil.length === 0` | pindah ke `app/components/admin/PlaylyIsiCepat.tsx` |
| `baris-atas-film` | `<FeaturedRow items={heroItems}` 1 baris | ada di `BadanKatalog.tsx:95-96`, ditulis **2 baris** |

Penyebabnya: panel admin Playly dipecah ke `IsiPanelPlayly`/`Suspense` + `PlaylyIsiCepat`, dan JSX
`BadanKatalog` ditulis ulang multi-baris. Tesnya masih membaca berkas/bentuk lama. **Jangan
"dibikin hijau" dengan melemahkan assert-nya** (§5.3) — yang benar: arahkan tes ke berkas tujuan
pindahnya, dan untuk `baris-atas-film` pakai pencocokan yang tahan ganti-baris. Penjaganya tetap
sekuat semula.

⛔ **Konsekuensi untuk rilis:** AGENTS.local.md §6 mensyaratkan gerbang hijau sebelum push ke
`origin main`. Sekarang merah, jadi **rilis apa pun (SEO maupun tampilan) terblokir** sampai 6 tes
basi itu dibetulkan. Merahnya TIDAK berbahaya (nol regresi), tapi membuat gerbang kehilangan
gunanya: kalau dibiarkan, kerusakan sungguhan berikutnya tenggelam di antara 6 merah yang
dimaklumi.

🪤 **Catatan ketelitian:** gerbang ini jalan saat `BadanKatalog.tsx` dkk masih belum di-commit;
di tengah pemeriksaan sesi lain meng-commit `25957c7` (tema soft sage + logo Layarindo + pop up
Filter Film) di atas merge SEO, jadi berkas belum-commit turun 46 → 13. Isi berkasnya di-commit
apa adanya, jadi hasil di atas tetap berlaku — tapi angkanya perlu dibaca ulang kalau gerbang
dijalankan lagi. Merge SEO `d6dc594` dipastikan masih leluhur `HEAD`.

🧹 Server `next dev -p 3100` (PID 526980 + 2 proses pendukung) DIMATIKAN lewat PID supaya langkah
`hapus .next` tidak merusak pratinjau di tengah pakai. Menyalakan ulang:
`npm run dev -- -p 3100`.

### DIBETULKAN 2026-11-23 — 6 tes basi dibereskan, gerbang kini HIJAU (membatalkan ⛔ di atas)

`npm run gerbang` → **exit 0, kelima pemeriksaan hijau**. `npm test`: **197 berkas / 2784 tes,
nol gagal** (sebelumnya 6 gagal / 2778 lulus). Blokir rilis di blok sebelumnya **sudah lepas**.

**Yang diubah: HANYA 5 berkas tes.** Nol berkas sumber disentuh — perilakunya memang tidak pernah
rusak, cuma pindah alamat.

| Berkas tes | Dulu membaca / menuntut | Sekarang |
|---|---|---|
| `tests/bagian-playly.test.ts` | `page.tsx` | `IsiPanelPlayly.tsx` + penjaga rantai BARU |
| `tests/playly-genre.test.ts` | `page.tsx` | `IsiPanelPlayly.tsx` |
| `tests/panel-playly-tahan-gangguan.test.ts` | `page.tsx` (2 tempat) | `IsiPanelPlayly.tsx` |
| `tests/saring-video-admin.test.ts` | teks `videoTampil.length === 0` | DUA cabang kosong terpisah |
| `tests/baris-atas-film.test.ts` | `<FeaturedRow items={heroItems}` 1 baris | regex tahan ganti-baris |

**Penjaga TIDAK dilemahkan (§5.3) — dibuktikan uji-balik, bukan diklaim.** Tiap perilaku dirusak
satu-satu di berkas sumbernya, tesnya WAJIB merah, lalu berkas dipulihkan dan hash-nya dicocokkan:

| Yang dirusak | Hasil |
|---|---|
| `<IsiPanelPlayly />` dihapus dari `page.tsx` | 🔴 merah |
| `getPlaylyGenres()` dihapus dari `IsiPanelPlayly` | 🔴 merah |
| `mitra.error && mitra.videos.length === 0` → `mitra.error` | 🔴 merah |
| cabang `videos.length > 0 && totalTabel === 0` dihapus | 🔴 merah |
| cabang ternary `videos.length === 0 ? (` dihapus | 🔴 merah |
| `items={heroItems}` → `items={[]}` di `BadanKatalog` | 🔴 merah |

Keenam berkas sumber pulih persis (sha256 cocok) + `git status` bersih sesudahnya.

**Penjaga BARU yang ikut dipasang** (`tests/bagian-playly.test.ts`): `page.tsx` WAJIB merender
`<IsiPanelPlayly />`. Sebelumnya **tak ada** tes yang memeriksa ini — `IsiPanelPlayly` bisa memasang
seluruh panel dengan benar sementara `page.tsx` tak pernah merendernya, dan build/tsc/test semuanya
diam. Itu persis kegagalan senyap pelajaran 2026-09-23 yang sudah tercatat, cuma pindah lokasi
sesudah panel dipecah.

🪤 **Kebocoran di perbaikan saya sendiri, ditemukan & ditutup.** Assert pertama untuk
`saring-video-admin` mula-mula ditulis `/videos\.length === 0/`. Itu BOCOR: teks sama juga ada di
`PlaylyVisibilityManager.tsx:781` (`fetchError && videos.length === 0`) — cabang GANGGUAN AMBIL,
bukan cabang "akun Playly masih kosong" di baris 1318. Dibuktikan: saat cabang 1318 dirusak, teks
itu MASIH ada di berkas, jadi assert lama akan tetap hijau walau pesannya sudah hilang. Diperketat
jadi `/videos\.length === 0\s*\?/` (menuntut ternary-nya), lalu diuji-balik lagi → merah.
**Pelajaran untuk sesi berikutnya:** di proyek ini assert berbasis teks sumber wajib diuji-balik,
karena potongan teks yang sama sering muncul di beberapa cabang dan penjaganya bocor tanpa gejala.

**Yang MASIH belum dikerjakan:** belum di-commit, belum di-push ke mana pun. Push ke `origin main`
= TOMBOL RILIS, izinnya milik owner (AGENTS.md §5.5). Jalur Supabase `app_data` key `seo` juga tetap
❓ belum terbukti — gerbang hijau tidak membuktikannya, seluruh tes jalan di mode berkas.

---

## 2026-11-23 — 🔐 5 perbaikan audit keamanan DIPULIHKAN (hilang kena `reset --hard`) + blokir rilis hilang

> ### 🛑 RALAT ATAS CATATAN 14 NOV — baca ini sebelum percaya seksi `## 2026-11-14` di bawah
>
> Seksi itu menulis **"4 temuan, SEMUA diperbaiki"**. **Itu tidak benar lagi sejak ±15 Nov.** Yang
> benar: hanya **SEC-002 yang selamat**, dan hanya karena ia tinggal di **database**, bukan di kode.
> Keempat perbaikan lain **hilang dari kode** selama ±8 hari tanpa satu pun gejala.
>
> **Penyebabnya (terlihat di `git reflog`):** tiga `reset: moving to HEAD` di sekitar 15 Nov.
> `git reset --hard` membuang perubahan berkas yang **sudah dikenal git**, tapi **menyisakan** berkas
> **baru yang belum dikenal**. Audit punya 12 berkas diubah + 6 berkas baru — dan yang tersisa pada
> 23 Nov persis **6 berkas barunya saja** (laporan, SQL, 4 tes penjaga). Cocok sempurna.
>
> 🪤 **PELAJARAN YANG MAHAL: catatan bisa berbohong, kode tidak.** Dua berkas catatan (`HANDOFF.md`
> + `antrean-deploy.md`) membawa klaim "SEMUA diperbaiki" selama 8 hari, dan tiga sesi sesudahnya
> membacanya sebagai fakta. Yang menangkapnya bukan catatan, melainkan **menjalankan tes penjaganya**
> (§2.3). ⭐ **ATURAN: pekerjaan yang belum di-commit BUKAN pekerjaan yang selesai** — selama ia cuma
> ada di working tree, satu `reset --hard` sesi lain menghapusnya tanpa pesan apa pun. Kalau satu sesi
> berakhir dengan perbaikan keamanan yang belum di-commit, **commit dulu** (push boleh menunggu izin).

**Owner: *"pulihkan keamanan dulu"*** (dipilih lewat popup, sesudah temuan ini dilaporkan).

### Kenapa ini juga yang MEMBLOKIR semua rilis sejak 14 Nov

Tes penjaga audit selamat, tapi kodenya hilang → tes itu jadi **yatim**: memanggil `guardAsal` dan
`pilihDaftarHost` yang sudah tidak ada. `next build` gagal di langkah typecheck → `npm run gerbang`
**selalu merah** → tak ada apa pun yang bisa dirilis, termasuk pekerjaan tampilan HP. Catatan
`antrean-deploy.md` sudah menandainya *"memblokir rilis APA PUN"* tapi belum tahu sebabnya.

### Yang dipulihkan — 5 temuan, diperiksa ulang ke kodenya satu per satu

| ID | Apa yang bolong | Berkas | Penjaga |
|---|---|---|---|
| SEC-001 | Cookie cacat (`dramaku_tamu=%`) → `decodeURIComponent` melempar → halaman komentar/rating balas **500**, bukan "belum login". Jalur **PUBLIK**, cookie berumur 1 tahun | `lib/session.ts` | `tests/cookie-cacat.test.ts` |
| SEC-003 | 4 route admin (`ads`/`drama`/`durasi`/`hardlink`) kehilangan cek asal permintaan yang dimiliki 15 saudaranya | `lib/request-guard.ts` + 4 route | `tests/admin-csrf-gate.test.ts` |
| SEC-004 | Header `x-admin-email` dikirim tiap permintaan admin padahal **nol kode membacanya** | `lib/admin-api.ts`, `app/admin/page.tsx`, `DurasiUkurSemua.tsx` | `tsc` + tes penuh |
| SEC-006 | Daftar host video kosong = **izinkan semua**, dan env pengisinya tidak terpasang → pagarnya benar-benar mati | `lib/dashboard-videos.ts` | `tests/dashboard-host-bawaan.test.ts` |
| SEC-007 | Segel GCM **tanpa** `authTagLength` → segel yang DIPOTONG ikut diterima; ketahanan pemalsuan kunci API Playly jatuh **2^128 → 2^32** | `lib/playly.ts` | `tests/segel-gcm.test.ts` |

⚠️ **SEC-007 BUKAN dari diff — ditulis ulang dari nol di sesi ini.** Temuan itu lahir 14 Nov 11:53
(Semgrep), sementara `perubahan-audit.diff` dibuat 10:36 — jadi perbaikannya **tidak pernah masuk
diff mana pun**, dan tes penjaganya sudah merah bahkan sebelum pemulihan dimulai. Kalau nanti ada
sesi yang memulihkan dari diff itu lagi, **SEC-007 tidak akan ikut**; periksa `authTagLength` di
`lib/playly.ts` dengan mata.

✅ **SEC-002 (kunci baris dompet koin) tidak perlu dipulihkan** — SQL-nya sudah dijalankan ke
database 14 Nov. Berkas `supabase_migrations/2026-11-14_kunci_baris_dompet_koin.sql` ikut di-commit
sebagai **catatan**, BUKAN untuk dijalankan ulang.

### ✅ TAYANG — `13b8937` → `6de869d` SUDAH DI PRODUKSI (izin owner: "push sekarang")

`dramaku` dulu (cermin, privat), lalu `origin main`. Keduanya `1a87d86..6de869d`.

🎯 **BUKTI TAYANG YANG PALING KUAT DI SELURUH RIWAYAT PROJECT INI — SEC-001 diukur HIDUP lalu MATI
di produksi, pada alamat yang sama, hari yang sama.** Caranya: kirim cookie cacat ke jalur publik.
- **SEBELUM deploy:** `GET /api/comments?dramaId=…` **tanpa** cookie → **200**; alamat yang SAMA
  dengan header `Cookie: dramaku_tamu=%` → **500**. `/api/ratings` juga **500**. Diukur 4 kali.
- **SESUDAH deploy:** keduanya **200**.

Itu sekaligus membuktikan dua hal dalam satu ukuran: bug-nya memang nyata di situs (bukan teori di
tes), DAN Railway benar-benar memakai kode baru — karena perilaku itu cuma ada di commit ini.
⭐ **Pakai cara ini lagi untuk perbaikan keamanan jalur publik:** satu `curl` bermuatan cacat jauh
lebih membuktikan daripada "situs balas 200".

✅ **SEC-006 TIDAK menghilangkan satu pun video — diperiksa, bukan diasumsikan.** Ini risiko yang
disebut sendiri di pesan commit (daftar host bawaan yang salah = SELURUH video dashboard hilang).
`/api/videos` produksi: `count: 0, skipped: 20` dengan `alasanDilewati:
{"tidak ada alamat video": 20}`. Penolakan host punya alasan **sendiri** yang berbeda —
`"domain video belum diizinkan"` (`lib/dashboard-videos.ts:232`) — dan jumlahnya **NOL**. Jadi ke-20
video itu memang tak punya alamat sejak sebelum rilis ini. 🪤 **Kalau nanti angka
`"domain video belum diizinkan"` muncul > 0, ITU baru SEC-006 kebablasan** — perbaikannya isi
`DASHBOARD_VIDEO_HOSTS` di Railway dengan host yang sebenarnya, bukan membalik kodenya.

**Smoke test 9 alamat sesudah rilis:** `/` `/beranda` `/film` `/discover` `/katalog` `/api/dramas`
`/my-list` `/profile` `/drama/<id>` → semua **200**.

**Bukti yang dipegang sebelum push:**
- `next build` **sukses** + `npx tsc --noEmit` **0 error** — pertama kali bersih sejak 14 Nov.
- 6 berkas tes penjaga, **54 tes, exit 0**.
- **Uji-balik nyata, bukan klaim:** `cookie-cacat` **3 merah** dan `segel-gcm` **1 merah** SEBELUM
  perbaikan ini (terukur di mesin yang sama, hari yang sama), hijau sesudahnya.
- `npm install` dijalankan → Next lokal **16.4.3 → 16.4.6**, lockfile nol perubahan. Sejak `ed8be85`
  semua build & tes lokal berjalan di atas versi berlubang; sekarang tidak lagi.

🔴 **GERBANG BERHENTI di langkah 4 (`npm test`): 5 berkas tes merah (6 tes) — dan itu BUKAN dari
commit ini.** Dibuktikan dengan eksperimen, bukan penalaran: 11 berkas pulihan dikembalikan ke HEAD,
5 tes yang sama dijalankan → **kegagalannya IDENTIK**, lalu dipulihkan dan **md5 ke-11 berkas
dicocokkan satu per satu**. Yang merah: `bagian-playly` · `baris-atas-film` ·
`panel-playly-tahan-gangguan` · `playly-genre` · `saring-video-admin` — semuanya soal panel
Playly-admin/beranda. Contoh pesannya: *"halaman tidak mengirim panel untuk bagian `imdb` ke
PlaylyBagianAktif"*, yaitu fitur yang **sesi lain sedang membangun** dan belum tuntas.

⚠️ **Artinya `npm run gerbang` TIDAK AKAN hijau** sampai 5 tes itu dibereskan — padahal commit
keamanan ini sendiri bersih. Sebelumnya tercatat 12 tes merah di `ed8be85`; sekarang 5 berkas / 6
tes. **Jangan tafsirkan gerbang merah sebagai "pemulihan keamanan gagal".**

### ⏸️ DUA RISIKO — OWNER MEMUTUSKAN "JANGAN SENTUH DULU" (23 Nov, sadar & tercatat)

> Keduanya **ditawarkan** ke owner lewat popup dan dia memilih *"Jangan sentuh keduanya"*. Itu sah:
> **tidak ada** yang berbahaya hari ini (laporannya nol secret asli; `viewers.json` cuma 2 akun uji).
> Dicatat di sini supaya keputusannya tidak terbaca sebagai kelalaian — dan supaya sesi berikutnya
> **tidak menawarkannya lagi** kecuali keadaannya berubah. ⚠️ Keadaan yang MENGUBAHNYA: `viewers.json`
> mulai berisi penonton sungguhan, atau ada rencana mengundang orang lain ke repo.

1. **Repo `origin` (produksi) itu PUBLIK** — diperiksa `gh repo view`: `masradenbagus89-ui/dramaapp`
   **public**, `ojokesusu/dramaku` private. `LAPORAN-AKHIR-AUDIT-KEAMANAN.txt` (85 KB) duduk di
   **akar repo** tanpa dikenal git sejak 14 Nov. Ia tidak memuat secret asli (dinyatakan + diperiksa),
   tapi ia memetakan postur keamanan + hal yang **sengaja dibiarkan terbuka** (SEC-005, dan batas
   jujur SEC-006 soal `supabase.co` yang lebar). Satu `git add -A` = laporan itu **terbit ke publik**.
   Salinan identiknya (md5 sama) sudah aman di luar repo:
   `security-audit-results/dramaapp/2026-11-14T01-41-14/`. **Saran: hapus salinan di akar repo** —
   tapi itu penghapusan, jadi izin owner.
2. **`data/viewers.json` belum dikenal git dan TIDAK diabaikan `.gitignore`** — isinya `hash` +
   `salt` + `recovery.hash` akun penonton. Hari ini isinya cuma **2 akun uji**
   (`viewer-a@uji.local`, `viewer-b@uji.local`), jadi **belum** ada data pribadi nyata. Yang
   berbahaya: `data/comments.json`, `data/wallets.json`, `data/interactions.json`, `data/dramas.json`
   **sudah** dikenal git, jadi folder `data/` memang ikut ter-commit — begitu berkas itu terisi
   penonton sungguhan, satu `git add -A` membawanya ke repo **publik**. **Saran: tambahkan
   `data/viewers.json` ke `.gitignore`.**

### Yang masih menggantung sesudah ini

- [x] ~~Izin push~~ → **SUDAH TAYANG** `1a87d86..6de869d` di `dramaku` + `origin main`.
- [x] ~~Smoke test jalur publik~~ → SEC-001 terbukti mati di produksi (cookie cacat 500 → 200),
      SEC-006 terbukti nol video hilang, 9 alamat 200.
- [x] ✅ **SEC-003 SUDAH DIVERIFIKASI DARI LUAR — ternyata BISA tanpa sesi admin** (owner: *"kamu
      saja yang periksa"*). 🪤 **Catatan sebelumnya di baris ini salah menyerah** (*"tidak bisa diuji
      dari luar tanpa sesi admin"*). Kuncinya: `guardAsal` berjalan **SEBELUM** `isAdminRequest`,
      jadi balasannya membedakan dua hal — **403** *"asal tidak dikenal"* = ditolak penjaga asal;
      **401** *"Unauthorized"* = **lolos** penjaga asal lalu berhenti di login. Permintaan berhenti
      sebelum menyentuh database, jadi **nol data berubah**.
      Diukur di produksi, tiap route dua skenario: `drama` POST+DELETE · `durasi` POST ·
      `hardlink` POST → **asal sah = 401, asal asing = 403** (keempat-empatnya). Tanpa header
      `Origin` → **401** (`lib/origin.ts` sengaja mengizinkan; klien non-browser tak ikut tertolak).
      🎯 **Yang paling penting dari uji ini:** ia menutup risiko *"Railway itu perantara, nama host
      yang sampai ke aplikasi bisa bukan domain publik"* — kalau itu terjadi, SETIAP permintaan
      admin yang sah akan 403. Terbukti **tidak** terjadi.
      ⏸️ `ads` POST+DELETE membalas **404 di kedua skenario** dan itu BENAR, bukan kerusakan:
      `guardFitur(ADS_ENABLED)` menjawab lebih dulu (`lib/saklar-fitur.ts:56` → `false`, iklan
      sedang dijeda), jadi `guardAsal` tak pernah tercapai. Penjaganya tetap
      `tests/admin-csrf-gate.test.ts` yang **struktural** (`readdirSync` seluruh route admin), jadi
      ia ikut merah kalau penjaga `ads` hilang — termasuk nanti saat iklan dinyalakan lagi.
      ⚠️ **BATAS JUJUR:** yang terbukti = penjaga asal TIDAK menolak permintaan sah. Yang BELUM =
      simpan-drama ujung-ke-ujung dengan sesi admin sungguhan (login menghentikan di 401, dan
      menerobosnya dilarang §5.3). Tapi penjaga asal itu **satu-satunya** yang diubah di keempat
      route tersebut, jadi pesan *"Permintaan ditolak: asal tidak dikenal"* tidak akan muncul.
- [ ] Owner memastikan deployment `6de869d` berstatus **success** di panel Railway.
- [ ] 5 tes merah milik pekerjaan Playly-admin/beranda sesi lain — gerbang tak bisa hijau tanpanya.
- [ ] Pekerjaan **tampilan HP** (panel pop up menu katalog) masih belum di-commit; lihat seksi
      `## 2026-11-21` di bawah. Ia sudah **tidak terblokir** lagi sekarang.
- [x] ~~Dua risiko di atas~~ → owner memilih **jangan sentuh dulu** (lihat blok ⏸️ di atas). Jangan
      ditawarkan lagi kecuali `viewers.json` mulai berisi penonton sungguhan.

🪤 **Dev server port 3100 (PID 187948, sisa sesi 21 Nov) SUDAH DIMATIKAN** atas izin owner — gerbang
butuh itu karena langkah pertamanya menghapus `.next`. Kalau perlu preview lagi, nyalakan ulang.

---

## 2026-11-21 — tampilan HP halaman depan ala contoh owner

> ### 🛑 BACA INI DULU — STATUS AKHIR HARI (owner: *"kita lanjut besok"*)
>
> **Seksi ini panjang dan sebagian besar isinya SUDAH DIBATALKAN.** Jangan membaca dari atas lalu menganggap semuanya tayang. Enam putaran terjadi dalam satu hari; yang berlaku adalah hasil **Putaran keenam** di bawah.
>
> **YANG SEKARANG HIDUP DI KODE (belum di-commit, belum di-push):**
> 1. Klik **logo D** di HP → panel **pop up** menu katalog naik dari bawah (`app/components/beranda/MenuKatalogHp.tsx` + `<Sheet>` di `SearchBar.tsx`). Deretan menu Genre/Series/Populer/Negara `max-md:hidden` — panel inilah penggantinya di HP.
> 2. **Avatar M hanya untuk admin** (`user.role === "admin"` di `KepalaKatalog.tsx`); penonton biasa tidak melihatnya.
> 3. **Tanpa panah ⌄** di avatar maupun di logo.
> 4. Kotak cari: tulisan **"Cari film di DramaKu" muat penuh**, dan **logo TETAP terlihat** saat dibuka — hanya koin+avatar yang menyingkir.
> 5. Konstanta baru `GRADASI_DRAMAKU` (`shell.ts`) dipakai bersama bar cari + panel pop up.
>
> **SISA HALAMAN KEMBALI SEPERTI SEMULA** — badan putih + deret tab, strip kuning, bar merah-pink, tombol "SEMUA", menu bawah 2 tombol. ⚠️ Daftar lengkap + berkasnya ada di **Putaran keenam**; semuanya bertanda *"jangan bangun ulang tanpa permintaan baru"*.
>
> **BELUM DIKERJAKAN — ini pekerjaan besok:**
> - [ ] `npm test` penuh dan `npm run build` **belum pernah jalan** hari ini. Yang sudah: `npx tsc --noEmit` (nol error dari berkas yang diubah) + 13 berkas tes terkait satu per satu (**316 tes, exit 0**).
> - [ ] `npm run gerbang` → **hentikan dulu `next dev`** yang hidup (saat sesi ini: port **3100**, PID **187948**, dari `D:\Users\user18\dramaapp`). Langkah pertama gerbang menghapus `.next` yang sedang dipakai server itu.
> - [ ] Owner melihat hasil akhirnya di HP, lalu memutuskan rilis. **Panel pop up belum pernah dibuka di HP sungguhan** — kita pemakai PERTAMA `components/ui/sheet.tsx` di repo ini, jadi "nol pemakai" juga berarti "belum terbukti jalan di sini" (AGENTS.md §2.3).
> - [ ] `git push` ke `origin main` = TOMBOL RILIS, izin owner (AGENTS.md §5.5). Belum ada satu pun commit hari ini.
>
> **Dua jebakan mesin yang memakan waktu hari ini — jangan diagnosa kode kalau kambuh:**
> - Drive **C: penuh** (`ENOSPC`) mematikan Bash & PowerShell total, padahal Read/Write tetap jalan.
> - **Vitest gagal massal** (`(0 test)` + `reading 'config'`) kalau cwd-nya `d:/` huruf kecil. Jalankan `cd "D:/Users/user18/dramaapp" && npx vitest run …` huruf BESAR.

Owner: *"aku mau di dramaku tampilan HP seperti image 2 hanya untuk tampilan HP karena tampilan desktop sudah ok"* (kirim 2 tangkapan layar: yang sekarang vs yang diinginkan).

⚠️ **Paragraf-paragraf di bawah ini SEJARAH, bukan keadaan sekarang** — mayoritas dibatalkan di Putaran keenam. Dipertahankan supaya alasan tiap keputusan tidak hilang.

**Temuan yang mengecilkan pekerjaan:** bentuk "judul + Lihat Semua + poster digeser ke samping" di contoh itu **sudah ada** di kode (`SeksiKatalog` → `BarisGeser`). Yang membuatnya terlihat beda cuma TIGA hal: badan halaman dipaksa PUTIH di semua ukuran layar, ada deret tab + tombol FILTER di atasnya, dan menu bawah cuma 2 tombol.

**Keputusan owner (popup 4 pertanyaan):** banner besar bergambar **TIDAK USAH** · bagian putih **diganti** baris geser gelap · banner promo tengah **jangan dipasang** (menguatkan keputusan 2026-09-08 nol iklan di halaman depan) · menu bawah **Home · Series · Movies · Filter · Profile** (owner menolak tombol "Share" di contoh — di HP, Profile satu-satunya pintu ke akun & koin).

**Yang dibangun** (semuanya dibatasi `md:`/`max-md:`, layar komputer nol perubahan): cabang kedua `@custom-variant terang` di `app/globals.css` + konstanta `BADAN_TERANG_MD` (gelap di HP, putih dari 768px) · prop `tabHanyaDesktop` menyembunyikan deret tab + FILTER di HP **hanya di halaman depan** · tombol "Semua" jadi tautan "Lihat Semua ›" di HP · `BottomNav` 2 → 5 tombol · kepala situs gelap + strip kuning disembunyikan di HP pada `/` & `/beranda` saja. Rinciannya: `docs/lintasai/rencana/2026-11-21-tampilan-hp-beranda-ala-image2.md`.

🪤 **Kenapa BUKAN dua susunan `md:hidden` + `hidden md:block`:** itu mengirim tiap kartu poster DUA KALI ke pengunjung halaman paling ramai, membuat `id` seksi kembar (lompatan `#seksi-…` mendarat salah), dan melipatgandakan hitungan kartu di tes. Satu DOM yang temanya berganti mengikuti lebar layar menghindari ketiganya.

**Bukti SEBAGIAN — gerbang BELUM lengkap.** Drive `C:` penuh (`ENOSPC`) dan shell mati-hidup sepanjang sesi; ruangnya sempat lega ±1 menit, cukup untuk satu perintah:

- ✅ `npx vitest run` atas **6 berkas tes yang menyentuh perubahan ini** (`badan-terang`, `kepala-situs`, `filter-katalog`, `strip-katalog`, `tombol-cari`, `jenis-video`) → **exit 0, 182 tes lulus**. Termasuk penjaga yang diperbarui: `kepala-situs` (2 → 5 tab) dan `badan-terang` (+2 tes baru untuk saklar `tema-terang-md`).
- ❌ `npm test` penuh, `npx tsc --noEmit`, dan `npm run build` **BELUM** — C: penuh lagi tepat saat dijalankan.

🪤 **JANGAN jalankan `npm run gerbang` begitu saja di sesi berikutnya:** langkah pertamanya menghapus `.next`, dan ada `next dev -p 3010` milik sesi lain (PID 43264 saat diperiksa) yang sedang memakainya. Hentikan dev server itu dulu, atau jalankan build di worktree terpisah seperti sesi 2026-11-21 sebelumnya.

**Langkah berikutnya:** ~~kosongkan ruang C: → `npm run gerbang` (sesudah dev server mati) → lihat dengan mata di HP sungguhan~~ — **KEDALUWARSA, pakai daftar di blok status paling atas.** Angka di paragraf ini (port 3010, PID 43264) sudah berubah: dev server yang hidup sekarang port **3100**, PID **187948**.

### Putaran kedua hari yang sama — dua koreksi dari owner setelah melihat layarnya

✅ **Owner sudah melihat tampilan HP barunya jalan** (tangkapan layar: latar hitam, "Lihat Semua ›", 5 tombol bawah). Itu bukti pertama dari mata manusia; sebelumnya saya hanya punya tes.

Owner: *"tulisan search cari film di dramaku harus terlihat dan dropdown-nya kamu sembunyikan saja, ketika saya klik M [muncul] profil, riwayat, favorit, admin dan keluar"*.

1. **Panah ⌄ di sebelah avatar DILEPAS** (`app/components/MenuAkun.tsx`). Avatar itu sendiri tetap `DropdownMenuTrigger`, jadi satu klik tetap membuka Profile · Riwayat · Favorit · Admin · Keluar — isi menunya **nol perubahan** (`TUJUAN_AKUN` tidak disentuh, penjaganya `tests/menu-akun.test.ts` tetap hijau). Pembaca layar tidak dirugikan: `aria-haspopup`/`aria-expanded` dari Radix tetap ada. Berlaku di SEMUA ukuran layar, termasuk komputer.
2. **Kotak cari turun ke baris sendiri di HP saat dibuka** (`app/components/beranda/SearchBar.tsx`, `max-md:` + hanya saat `cariTerbuka`). Sebelumnya ia sebaris dengan logo + koin + avatar sehingga tinggal ±80px dan tulisannya terpotong jadi "Cari film di Dramak". Sekarang ±270px, muat utuh. Trailing (koin + avatar) diberi `max-md:ml-auto` supaya tidak merapat ke logo saat kotaknya turun.

🪤 **Ini TIDAK membatalkan keputusan owner 2026-10-29** (*"bukan di bawahnya, tapi sejajar search"*): yang ditolak waktu itu lapisan/panel MENGGANTUNG yang menimpa poster. Ini tetap di dalam bar — perilaku `flex-wrap` yang komentarnya sendiri sudah menyebut sah. Dari 768px ke atas: nol perubahan.

**Bukti putaran kedua:**
- ✅ `npx vitest run` atas 6 berkas tes terkait (`menu-akun`, `tombol-cari`, `kepala-situs`, `strip-katalog`, `badan-terang`, `filter-katalog`) → **exit 0, 183 tes lulus**.
- ✅ `npx tsc --noEmit` → **3 error, NOL di antaranya dari berkas yang saya ubah**. Ketiganya di `tests/admin-csrf-gate.test.ts` & `tests/dashboard-host-bawaan.test.ts` — keduanya berstatus `??` (belum pernah di-commit, pekerjaan sesi lain) dan memanggil `guardAsal` / `DEFAULT_DASHBOARD_VIDEO_HOSTS` yang **belum ada** di `lib/`. Jangan dikira dari perubahan tampilan ini.
- ❌ `npm test` penuh & `npm run build` **belum** — dibatalkan owner (berat, mesin sedang sesak).

🪤 **Catatan runner:** menjalankan 4 berkas tes itu bersamaan sempat gagal SEMUA dengan `TypeError: Cannot read properties of undefined (reading 'config')` di baris `describe`. Dijalankan satu per satu: keempatnya exit 0; diulang bersamaan: 183 lulus. Jadi itu gangguan sesaat worker vitest (mesin dipakai beberapa sesi sekaligus), **bukan kode**. Jangan buang waktu mengejarnya. Gejalanya khas: baris `RUN` menulis root huruf KECIL (`d:/Users/...`) saat gagal, huruf BESAR (`D:/Users/...`) saat lulus. Jalankan satu per satu.

### Putaran ketiga — logo jadi pembuka menu di HP + avatar khusus admin

Owner: *"ketika di klik D keluar genre, series, populer, negara dan icon M dihilangkan karena viewer tidak perlu buat akun"*, lalu dipertegas: *"ini khusus untuk viewer bukan akun admin"*.

1. **Logo "D" = tombol pembuka menu katalog di HP.** Deretan Genre · Series · Populer · Negara tidak lagi memakan satu baris penuh; ia tertutup sampai logo diklik. Di layar komputer logo tetap TAUTAN ke beranda dan deretannya tetap tergambar penuh — nol perubahan. Mekanismenya: prop baru `SearchBarChrome.brandHp` (logo versi tanpa `<Link>`, sebab `<a>` di dalam `<button>` = HTML tidak sah) + state `menuHpTerbuka` di `SearchBar.tsx`. Dipasang lewat `chromeKatalog()` sehingga keempat pemakainya (/beranda, /discover, kerangka pemuatan, CatalogBrowser) mustahil menyimpang; `PublicTopBars` (`/`) ikut diisi tangan supaya `/` dan `/beranda` tetap sama.
2. **Avatar M disaring per PERAN, bukan per ukuran layar.** `user.role === "admin"` → tampil; viewer → tidak. ⚠️ Percobaan pertama saya `max-md:hidden` dan itu SALAH ARAH: kalau disembunyikan dari semua orang, owner kehilangan satu-satunya jalan ke **Admin** & **Keluar** dari /beranda & /discover di layar komputer (garis-tiga sudah dilepas 2026-11-14, BottomNav cuma di HP). Klarifikasi owner menyelamatkannya.

🪤 **Panah kecil ⌄ sengaja ditambahkan di samping logo** — tanpa penanda, menu Genre/Series/Populer/Negara jadi mustahil ditemukan penonton baru; itu persis keberatan yang dulu tertulis di `NavMenus.tsx` ("menu yang butuh dua klik sama saja dengan menu yang disembunyikan"). Komentar lama itu sudah diperbarui, bukan dibiarkan berbohong. Owner boleh minta panahnya dihapus.

❓ **Akibat yang diketahui & diterima:** penonton biasa yang terlanjur punya akun tidak lagi melihat tombol Keluar di /beranda & /discover. Masih dicapai lewat /profile (yang memasang `TopNav` + `MenuAkun`), di HP lewat tombol Profile di BottomNav; di layar komputer ia harus mengetik /profile.

**Bukti putaran ketiga:** 8 berkas tes dijalankan satu per satu — `strip-katalog` 22 · `menu-akun` 12 · `kepala-situs` 113 · `tombol-cari` 9 · `nav-katalog` 27 · `kerangka-discover` 8 · `badan-terang` 17 · `filter-katalog` 10 → **semua exit 0, 218 tes**. `npx tsc --noEmit` → **3 error, semuanya milik 2 tes `??` sesi lain** (sama persis seperti sebelum perubahan ini; nol dari berkas yang saya ubah).

### Putaran keempat — menu katalog HP jadi PANEL POP UP

Owner: *"jangan di jadikan dropdown tapi seperti pop up aja biar terlihat keren"*.

Dikerjakan lewat fan-out 10 agen (telusur pola → 3 rancangan bersaing → juri → 3 penantang), karena ini menyentuh kepala situs yang dipakai 5+ halaman. Hasilnya **bukan** rancangan yang paling saya suka di awal.

**Bentuknya:** bottom sheet yang naik dari bawah, memakai `components/ui/sheet.tsx` (Radix Dialog) yang SUDAH terpasang tapi belum pernah dipakai — nol paket baru. Isinya `app/components/beranda/MenuKatalogHp.tsx` (BARU): 6 grup (Genre · Series · Populer · Negara · Tahun · Lainnya) sebagai akordeon `<details name=…>` bawaan browser, satu terbuka pada satu waktu, tiap grup berikon + jumlah pilihan, chip 2–3 kolom, bilah "Tutup" selebar panel di dasar.

🪤 **JEBAKAN TERBESAR yang hampir memakan saya, dan sudah saya verifikasi sendiri ke kodenya:** kalau panel dibuat "selalu ada di HTML lalu disembunyikan CSS", **tiga penjaga jatuh sekaligus** — (1) `tests/strip-katalog.test.ts:116` mewajibkan tiap `href="/discover…"` mengubah penyaring, padahal tiap grup punya baris ekor `{ label: "Lainnya", href: "/discover" }` yang POLOS (`lib/nav-katalog.ts:258`); (2) `tests/strip-katalog.test.ts:303` melarang `>Amerika<`/`>Kanada<`/`>Thriller<` muncul di HTML; (3) `tests/beranda-bentuk-halaman.test.ts`. Hari ini hijau HANYA karena isi dropdown Radix tak ikut dirender di server. **JANGAN pernah pasang `forceMount`** — penjaganya sekarang `tests/menu-katalog-hp.test.ts`.

🪤 **`md:hidden` WAJIB di PEMICU, bukan di `SheetContent`.** `SheetContent` menggambar `<SheetOverlay>` sebagai elemen terpisah yang className-nya tak diteruskan (`components/ui/sheet.tsx:59`) dan tak diekspor: menyembunyikan Content meninggalkan tirai `fixed inset-0 bg-black/50` → **layar komputer gelap total tanpa satu pun yang bisa diklik, tanpa satu pun error.** Diuji-balik: penjaga itu memang MERAH saat sengaja dirusak, lalu dikembalikan.

**Lima temuan penantang yang diterapkan** (bukan kosmetik — semuanya ditunjuk sampai ke baris Radix-nya): fokus pertama diarahkan ke panel, bukan ke pegangan yang tugasnya menutup (`onOpenAutoFocus`) · cincin fokus pemicu diganti `ring-amber-400` karena `focus-visible:bg-black/25` tak terlihat di atas kepala HP yang kini `bg-zinc-950` · `motion-reduce:` dipasang di panelnya, bukan cuma di isinya · grup yang baru dibuka ditarik ke puncak (`onToggle` + `scrollIntoView`) karena akordeon eksklusif menutup grup di atas titik gulir · `env(safe-area-inset-bottom)` dikoreksi komentarnya — ia memulangkan **0** di repo ini karena belum ada `viewport-fit=cover`, jadi yang bekerja adalah `max(0.75rem, …)`.

**Satu bug nyata buatan saya yang ditemukan penantang:** saat katalog kosong, wadah menu `w-full` tetap tergambar (isinya null) → baris hampa selebar layar di HP. Ditutup di akarnya: `menus` & `menusHp` jadi `undefined` saat katalog kosong, di KEDUA perakit.

⚠️ **LINGKUP LEBIH LUAS DARI HALAMAN DEPAN — disebut apa adanya.** `KepalaFilm.tsx:61` merender `KepalaBeranda` yang sama, jadi panel ini ikut ke `/film`, `/katalog`, `/drama`, `/tonton`. DIPERTAHANKAN, bukan terlewat: berkas itu sendiri mencatat kepala situs yang disalin sudah TIGA KALI menyimpang dan "membuat halaman film terasa seperti situs lain". Kalau owner mau dibatasi ke halaman depan saja, itu prop opt-in di `KepalaBeranda` — sebut saja.

**Bukti putaran keempat:** `npx tsc --noEmit` → **nol error dari berkas yang diubah** (3 error lama milik 2 tes `??` sesi lain). 12 berkas tes dijalankan satu per satu → **semua exit 0, 308 tes**: `kerangka-discover` 9 · `menu-katalog-hp` 8 (BARU) · `strip-katalog` 22 · `kepala-situs` 113 · `tombol-cari` 9 · `nav-katalog` 27 · `nav-menu-lengkap` 52 · `beranda-bentuk-halaman` 3 · `menu-akun` 12 · `badan-terang` 17 · `filter-katalog` 10 · `cari-popup-dan-film-terang` 26. ❌ `npm test` penuh & `npm run build` belum. ❌ **Belum dibuka di HP sungguhan — dan itu syarat, bukan formalitas: kita pemakai PERTAMA `components/ui/sheet.tsx` di repo ini.**

**Koreksi owner sesudah melihat layarnya:** *"hasilnya masih seperti ini berbentuk dropdown, kan saya bilang pop up"* — yang ia tunjuk ternyata **panah ⌄ di sebelah logo D**, bukan panelnya (ia belum sempat mengetuknya). Panah dihapus; logo tetap jadi pemicu pop up. Ini permintaan KETIGA owner melepas penanda semacam itu (garis-tiga 2026-11-14 · panah avatar · panah logo) — **jangan dikembalikan tanpa permintaan baru**, termasuk "demi discoverability".

🪤 **PELAJARAN: jangan tambahkan penanda visual yang tidak diminta, walau alasannya masuk akal.** Panah itu saya pasang sendiri dengan alasan discoverability yang benar secara teori, dan justru panah itulah yang membuat owner menyimpulkan pekerjaannya belum jadi — padahal pop up-nya sudah hidup. Harga yang kini diterima sadar: tanpa penanda, penonton baru bisa tak menemukan menu katalog; jalan gantinya tombol **Filter** di BottomNav → `/discover`.

✅ **Diukur dari halaman hidup, bukan dari kode** (`curl http://localhost:3100/beranda`, dan port itu terbukti melayani `D:\Users\user18\dramaapp` — PID 187948): pemicunya `<button aria-haspopup="dialog" data-slot="sheet-trigger" … class="… md:hidden">` berisi logo saja — **nol chevron**, dan **nol sisa** mekanisme lama (`aria-controls="menu-katalog-hp"` = 0 hasil).

### Putaran kelima — kotak cari tidak lagi loncat + panel jadi merah-pink DramaKu

✅ **Owner mengonfirmasi pop up-nya jalan**: *"pop up muncul dari bawah"*. Dua koreksi menyusul.

1. **Kotak cari tidak lagi turun ke baris sendiri.** Owner: *"ketika klik search loncat kebawah … nampak space kosong"*. Versi putaran kedua (`max-md:w-full` → baris sendiri) memang membuat tulisannya muat, tapi meninggalkan baris atas berisi logo + avatar saja. Sekarang **logo & avatar yang menyingkir** (`cariTerbuka && "max-md:hidden"` di keduanya) sehingga kotak mengambil alih baris yang sudah ada — tulisan tetap muat penuh, nol baris kosong, dan keduanya kembali begitu X ditekan. ⚠️ **JANGAN kembalikan versi baris-sendiri** — sudah dicoba dan ditolak.
2. **Latar panel pop up jadi gradasi merah-pink DramaKu**, bukan hitam (owner: *"background jangan gelap samakan dengan dramaku yang sebelumnya"* → dipilih lewat popup: "latar panelnya, pakai merah-pink DramaKu"). Warnanya diangkat jadi satu konstanta `GRADASI_DRAMAKU` di `app/components/beranda/shell.ts` dan dipakai bersama oleh bar cari + panel — bukan disalin.

🪤 **ARAH GRADASINYA WAJIB MENDATAR (`to-r`), jangan diubah jadi `to-b`.** Kepala tiap grup di dalam panel itu `sticky`. Dengan gradasi mendatar, warnanya tidak berubah sepanjang sumbu gulir sehingga kepala yang menempel selalu PERSIS sewarna dengan panel di belakangnya. Gradasi tegak membuatnya belang saat digulir — tanpa satu pun error.

Isi panel ikut disesuaikan supaya terbaca di atas merah: kotak ikon `bg-white/20` (gradasi amber→rose lama nyaris lenyap ke latar merah), chip `bg-black/20`, garis pemisah `border-white/15`, bilah Tutup `bg-black/25`.

**Bukti putaran kelima:** `npx tsc --noEmit` nol error dari berkas yang diubah · 9 berkas tes satu per satu **semua exit 0, 259 tes** (`strip-katalog` 22 · `kepala-situs` 113 · `tombol-cari` 9 · `menu-katalog-hp` 8 · `kerangka-discover` 9 · `nav-menu-lengkap` 52 · `beranda-bentuk-halaman` 3 · `cari-popup-dan-film-terang` 26 · `badan-terang` 17). Diukur dari halaman hidup `localhost:3100/beranda` → **200**, gradasi DramaKu masih di bar, pemicu pop up ada, nol chevron.

### Putaran keenam — SEBAGIAN BESAR KERJA HARI INI DIKEMBALIKAN (keputusan owner)

Owner melihat hasilnya lalu menulis: *"kenapa jadi kacau gini, yang kita rubah bagian atas saja untuk background tetap yang lama"*, dan saat ditanya batasnya: **"cuma bagian atas yang diubah sisanya kembalikan ke dramaku"**.

⚠️ **JANGAN BANGUN ULANG YANG DI BAWAH INI TANPA PERMINTAAN BARU.** Semuanya sempat dikerjakan hari ini, sebagian atas persetujuan owner lewat popup di awal sesi — lalu dibatalkan setelah ia melihatnya di layar. Itu haknya; yang penting jejaknya jelas supaya sesi berikutnya tidak "memperbaiki" dengan mengembalikannya.

| Dikembalikan ke semula | Berkas |
|---|---|
| Badan halaman GELAP di HP → **putih lagi** di semua layar | `globals.css` (cabang `tema-terang-md` dibuang), `shell.ts` (`BADAN_TERANG_MD` dibuang), `BadanKatalog.tsx` |
| Deret tab + FILTER disembunyikan di HP → **tampil lagi** | `TabKatalogTampilan.tsx`, `TabKatalog.tsx` (prop `tabHanyaDesktop` dibuang) |
| "Lihat Semua ›" → **tombol "SEMUA"** seperti semula | `SeksiKatalog.tsx` |
| Menu bawah 5 tombol → **2 tombol** (Beranda · Profile) | `BottomNav.tsx`, `tests/kepala-situs.test.ts` |
| Bar atas gelap di HP → **merah-pink lagi** | `SearchBar.tsx` (`KELAS_KEPALA_GELAP_HP` dibuang), `PublicTopBars.tsx`, `KepalaBeranda.tsx` |
| Strip kuning disembunyikan di HP → **tampil lagi** | `PublicTopBars.tsx`, `KepalaBeranda.tsx` |

**YANG TETAP BARU — "bagian atas" yang memang diminta owner:**
1. **Klik logo D → panel pop up menu katalog** naik dari bawah (`MenuKatalogHp.tsx` + Sheet di `SearchBar.tsx`). Deretan menu Genre/Series/Populer/Negara tetap `max-md:hidden` — panel inilah penggantinya di HP.
2. **Avatar M hanya untuk admin**, penonton tidak melihatnya (`KepalaKatalog.tsx`).
3. **Tanpa panah ⌄** di avatar maupun di logo.
4. **Tulisan "Cari film di DramaKu" muat penuh** saat kotak cari dibuka: hanya koin+avatar yang menyingkir, **logo TETAP terlihat** (owner: *"ketika klik search jadi ketutup D-nya"*). Tiga percobaan sebelumnya dan kenapa gagal ditulis di komentar `SearchBar.tsx` — jangan diulang.
5. Latar panel pop up = `GRADASI_DRAMAKU` (konstanta baru di `shell.ts`, dipakai bersama bar cari).

🪤 **PELAJARAN MAHAL HARI INI: persetujuan lewat popup di AWAL ≠ persetujuan atas HASILNYA.** Owner menyetujui empat keputusan besar sebelum melihat apa pun (badan gelap, menu bawah 5, dll), lalu membatalkan semuanya begitu melihat layarnya. ⭐ **ATURAN: untuk perubahan TAMPILAN, tunjukkan dulu satu bagian kecil yang bisa dilihat sebelum mengerjakan sisanya** — popup pertanyaan tidak bisa menggantikan mata owner, dan enam putaran hari ini sebagian besar terbuang karena urutannya terbalik.

**Bukti putaran keenam:** `npx tsc --noEmit` nol error dari berkas yang diubah (3 error lama milik 2 tes `??` sesi lain) · 13 berkas tes satu per satu **semua exit 0, 316 tes** · diukur dari halaman hidup `localhost:3100/beranda` → **200**, dan penandanya cocok semua: `tema-terang` ada (badan putih), `from-rose-700` ada (bar merah), strip kuning ada, `>Beranda<` ada & `>Movies<` **nol** (menu bawah balik 2), `SERIES TERBARU` ada (deret tab balik), `aria-haspopup="dialog"` ada (pop up tetap).

🪤 **VITEST GAGAL MASSAL = PERIKSA HURUF DRIVE-NYA, BUKAN KODENYA.** Kalau tiap berkas jadi `(0 test)` + `Cannot read properties of undefined (reading 'config')` di baris `describe`: lihat baris `RUN` — `d:/Users/...` huruf kecil selalu gagal, `D:/Users/...` huruf besar selalu jalan. Terbukti 2026-11-21: 11 berkas gagal serentak, lalu 11-11-nya lulus hanya dengan `cd "D:/Users/user18/dramaapp" &&`. Jangan buang waktu membongkar kode.

🪤 `tests/strip-katalog.test.ts` ikut diperbaiki, dan ini PERLU dicatat supaya tidak dikira melonggarkan penjaga: pembanding logonya memotong HTML dari `<img` sampai `</a>`. Sejak logo HP duduk di dalam `<button>` (tanpa `</a>`), potongan itu melar sampai menelan logo versi komputer lalu membandingkan `href` yang memang SENGAJA berbeda (`/` vs `/beranda`) — kegagalan PALSU. Batas akhirnya dipindah ke penutup nama situs; gambar, seluruh kelas, dan nama tetap dibandingkan utuh.

---

## 2026-11-21 — filter "siapa upload hari ini" di panel IMDb

Owner: *"di admin/IMDB ada list film film yang ada keterangan siapa yang upload dari playly bisa kamu buat filternya agar ketahuan hari ini siapa saja yang upload dan berapa banyak film"*.

**Temuan yang mengubah segalanya:** Playly **sudah mengirim** tanggal upload (`createdAt`) di **668 dari 668** video mitra — nol kosong. Yang tidak ada selama ini adalah *pembacaannya*: tipe `PlaylyVideo` tak punya field tanggal, jadi parser membuangnya diam-diam. Bentuknya beda antar-endpoint: `/api/videos` mengirim epoch milidetik (`1793955382874`), `/api/catalog` mengirim teks ISO.

**Keputusan owner (popup):** rentang **Hari ini · Kemarin · 7 hari · Semua**; video yang upload-nya putus **tetap dihitung** tapi ditandai.

**Yang dibangun:** `lib/upload-harian.ts` (aturan hitung, murni) + `app/components/admin/UploadHarianPlayly.tsx` (panel) + field `uploadedAt` di `lib/playly.ts` + saringan terpasang di `PlaylyVisibilityManager`. Tanggal upload juga ikut tampil di baris tiap video. Rinciannya: `docs/lintasai/rencana/2026-11-21-filter-upload-harian-playly.md`.

**Angka nyata saat dikerjakan:** ayy 281 · tbchairulm 254 · coklat 132 · cantika 1. **Hari ini (21 Nov) nol upload**, terakhir 18 Nov (tbchairulm 3, coklat 2) — karena itu panel menyebut tanggal terakhirnya saat rentangnya kosong, supaya "hari libur" tidak terbaca seperti "fitur rusak".

**Bentuk akhir (sesudah 4 putaran revisi owner di hari yang sama):** empat tombol IMDb (Semua / Sudah ada IMDb / Belum ada IMDb / Perlu dicek) diringkas jadi **satu dropdown**, saringan upload jadi **dua dropdown pendek**, kotak cari sejajar. Angka yang menentukan: baris itu butuh ±990px, panelnya ±750px — penghematan 350px dari tombol IMDb itulah yang membuat semuanya muat. Riwayat lengkap tiap putaran + alasan penolakannya ada di berkas rencana; **jangan diputar balik**.

**Bukti:** `tests/upload-harian.test.ts` **60 lulus**; `npm test` penuh **2730 lulus / 12 gagal yang SUDAH merah di `ed8be85`** (dibuktikan dengan menjalankan tes yang sama di worktree HEAD) — nol regresi; uji-balik 2 mutasi → 3 dan 2 tes merah; preview nyata di localhost:3100 → HTTP 200.

🔴 **`npm run build` GAGAL — dan bukan karena fitur ini.** `✓ Compiled successfully`, lalu `Failed to type check` pada **dua berkas tes yang belum dikenal git**: `tests/admin-csrf-gate.test.ts` (memanggil `guardAsal` yang tak ada di `lib/request-guard`) dan `tests/dashboard-host-bawaan.test.ts` (`pilihDaftarHost` + `DEFAULT_DASHBOARD_VIDEO_HOSTS` tak ada di `lib/dashboard-videos`). Dibuktikan dengan `tsc -p` yang mengecualikan HANYA dua berkas itu → **exit 0**. **Gerbang pra-rilis akan gagal sampai keduanya diselesaikan atau dihapus — ini memblokir rilis APA PUN, bukan cuma fitur ini.**

⚠️ **Versi Next terpasang ≠ yang di package.json.** `package.json` minta **16.4.6** (commit `ed8be85` soal keamanan), tapi `node_modules` lokal masih **16.4.3** — `npm install` belum pernah dijalankan sesudah commit itu. Produksi kemungkinan aman (Railway menjalankan `npm ci` saat deploy), tapi **semua build & tes lokal sejak itu berjalan di atas versi berlubang**. Perbaikannya satu perintah: `npm install`.

✅ **TAYANG `9720b0c`** (2026-11-21, izin owner: "sudah ok commit dan push"). `dramaku` dulu, lalu `origin main`. Bukti tayang: `/film` produksi memuat penanda `uploadedAt` — field yang baru lahir di commit ini, jadi build Railway terbukti memakai kode baru. Smoke test 2 putaran enam alamat semua **200**. 🪤 `/api/dramas` sempat 500 **sekali** tepat sesudah push lalu normal — peralihan container saat deploy, bukan gangguan.

🪤 **Distage PER-BERKAS (12 berkas).** Ada sesi lain yang sedang bekerja di folder kerja yang sama (`app/components/beranda/*`, `BottomNav.tsx`, `app/globals.css`, dan tes-tesnya) — semuanya **sengaja tidak ikut**. `docs/lintasai/rencana/2026-11-21-tampilan-hp-beranda-ala-image2.md` milik sesi itu IKUT terbawa, supaya tautan yang mereka tambahkan di `INDEX.md` tidak menunjuk berkas yang tidak ada.

---

## 2026-11-17 — tempel tautan IMDb

Owner: pencarian otomatis tidak ketemu, di browser ketemu, tidak ada tempat menempel tautan IMDb.

**Akarnya:** OMDb mencari judul resmi. "A Princesa da Yakuza" + tahun 2021 membalas "Movie not found". "Yakuza Princess" + 2021 membalas `tt10715446` — persis halaman yang dibuka owner. Diukur dengan kunci OMDb lokal, kunci tidak dicetak.

**Yang ditambah:** di popup "Cari di IMDb" ada kotak "Tempel tautan atau kodenya". Menerima `tt10715446` atau tautan `imdb.com/title/tt…`. Yang dikirim ke server tetap kode `tt…` lewat POST yang sudah ada; tautan tidak diunduh. Ditandai `manual`, jadi "Cocokkan semua" tidak menimpa pilihan ini.

**Bukti:** `tests/playly-imdb.test.ts` + `tests/imdb-ringkas.test.ts` + `tests/paginasi.test.ts` = 70 lulus. Kotak ini belum diklik di panel admin yang sedang login.

**Cara di layar SEKARANG (sebelum rilis):** ubah nama di popup jadi judul Inggris di halaman IMDb, tahun biarkan, klik Cari, klik hasilnya.

---

## 2026-11-17 — tayang gagal f47ccbb

Owner menulis "sekarang tayang". Kode `f47ccbb` sudah di `dramaku` dan `origin`. Railway dan Vercel Production status **failure**. Beranda produksi tetap **200** — versi yang jalan masih yang lama.

**Akarnya (screenshot Railway):** `npm run build` exit 1. Supabase membalas error saat Next merender `/discover`. Stack: `ensureOk` → `lib/dramas.ts` `getAllDramasCached` → `app/discover/page.tsx`.

**Perbaikan:** selama `next build`, `getAllDramasCached` membaca `data/dramas.json` dan tidak menghubungi Supabase. Sesudah situs tayang, halaman publik mengambil katalog hidup paling lambat 60 detik. Jalur admin, tulis, dan koin tidak berubah.

**Bukti lokal:** `npx next build` exit 0. 23/23 halaman, termasuk `/discover`. Tidak ada lagi baris `Supabase select`. Penjaga: `tests/katalog-saat-build.test.ts`.

**Rollback `f47ccbb` tidak dijalankan** — image-nya tidak pernah menggantikan yang sedang jalan.

---

## 2026-11-17 — kerangka admin seragam

Owner: cara buka IMDb (judul dulu, jangan layar kosong) diseragamkan ke semua fitur admin.

**Yang berubah:** Dashboard, Daftar Drama, dan Kelola Admin menampilkan menu plus kalimat "sedang diambil" — bukan angka 0 atau "belum ada". Kunci Playly dan Webhook menampilkan judulnya dulu; status dari database menyusul. Kalau database tidak menjawab, yang tampil kalimat "belum terbaca", bukan halaman error kosong. Tambah Drama dan Keamanan tidak mengambil daftar, jadi judulnya langsung berisi form. Iklan masih dimatikan saklarnya.

**Yang tidak diubah:** daftar film Playly tetap satu-satunya yang diingat 1 menit. Data yang admin simpan sendiri (drama, admin, kunci) tetap dibaca baru supaya perubahan tidak tertunda.

**Bukti:** 46 tes hijau pada berkas penjaga ini. Empat alamat admin di mesin lokal menjawab 200 dalam waktu di bawah satu detik untuk pengunjung yang belum login (layar penolakan, bukan hang). Mata admin yang sudah login belum dicek di browser sesi ini.

**Cara cek:** buka tiap menu admin. Judul bagian harus ada sebelum angka atau tabelnya terisi. Belum tayang.

---

## 2026-11-17 — IMDb tidak layar kosong

Owner: dari beranda lalu buka admin/IMDb, loading lama dan layarnya kosong.

**Penyebab:** halaman menunggu seluruh katalog Playly selesai sebelum menggambar menu. Yang kelihatan selama itu cuma kerangka abu-abu "Memuat…".

**Yang berubah:** sesudah login dicek, menu kiri dan judul IMDb langsung tampil, dengan kalimat "Daftar film sedang diambil." Daftar yang berhasil diambil diingat 1 menit di proses server. Bukaan berikutnya dalam semenit memakai ingatan itu. Video yang baru di-upload kelihatan saat halaman dibuka lagi sesudah semenit, bukan di bukaan yang sedang menunggu. Bukaan pertama sesudah deploy tetap menunggu Playly, tapi menunya sudah ada.

**Bukti:** 14 tes hijau (`tests/panel-playly-tanpa-menunggu.test.ts`, `tests/playly-daftar-admin.test.ts`). Di mesin lokal, jawaban halaman sudah memuat judul IMDb dan kalimat itu pada detik ke-6,5, sementara jawaban selesai pada detik ke-12,5. Database sempat tidak menjawab saat percobaan kedua, jadi bukaan kedua tidak terukur di browser.

**Cara cek:** buka beranda, masuk admin, klik IMDb. Menu dan judul IMDb harus ada sebelum tabel film. Belum tayang — produksi masih yang lama sampai diminta deploy.

---

## 2026-11-17 — distribusi ikut film IMDb

Owner: banyak kategori tertulis "belum dipakai" padahal di film IMDb sudah terpakai. Klik "kategori aktif" harus memperbarui angkanya.

**Penyebab:** grafik menghitung kategori 41 drama lama, bukan kategori yang dipasang di film panel IMDb.

**Yang berubah:** grafik membaca kategori film. Lencana "kategori aktif" jadi tombol; diklik, angkanya dimuat ulang dari film. Kategori yang belum dipasang di film mana pun tetap di "Belum dipakai".

**Cara cek:** buka dashboard admin. Batang dan teks persen harus memuat kategori yang terlihat di tabel IMDb (misalnya Mystery, History, Fantasy), bukan cuma enam kategori drama lama. Klik lencana "kategori aktif" untuk memuat ulang.

---

## 2026-11-17 — distribusi kategori lengkap

Owner: lengkapi bagian Distribusi Kategori sesuai kategori yang ada.

**Yang berubah:** kategori yang punya drama tidak lagi satu batang per baris. Semuanya jadi satu batang berwarna yang terbagi menurut persentase, plus satu baris teks seperti "Action 54%". Kategori yang masih kosong tetap dirangkai rapat di bawah judul "Belum dipakai". Lencana "kategori aktif" tetap menghitung yang punya drama saja. Kalau nanti lebih banyak kategori terpakai, yang bertambah hanya teksnya, bukan baris baru ke bawah.

**Cara cek:** buka `https://dramaapp-production-9e88.up.railway.app/admin`, masuk sebagai admin, gulir ke Distribusi Kategori. Satu batang, lalu teks persen, lalu "Belum dipakai". Hosting sudah melaporkan sukses; mata admin di produksi belum dicek.

---

## 2026-11-17 — rapikan panel Playly tayang

Owner menulis "tayangkan". Commit `225d519` sudah di `dramaku` dan `origin main`. Railway dan Vercel melaporkan deployment **success**. Beranda produksi `https://dramaapp-production-9e88.up.railway.app/` menjawab **200**. `dramaapp.vercel.app` mengalihkan ke Railway.

**Yang tayang:** judul IMDb di atas "Video dari Playly", keterangan di ikon "?", kotak belum siap hanya di Perlu dicek, Cocokkan semua dan Tebak kategori satu kotak. Tidak ada SQL atau env baru. Penonton tidak berubah.

**Belum dicek dengan mata di produksi:** halaman admin butuh login, jadi susunan tombolnya baru terbukti di localhost. Rollback: `git revert 225d519` lalu dorong kedua remote.

---

## 2026-11-17 — cocokkan dan tebak satu kotak

Owner: "Cocokkan semua" dan "Tebak kategori" dijadikan satu tempat, diatur rapi.

**Yang berubah:** dua baris itu sekarang satu kotak dengan garis pemisah. Tombol dan angkanya tetap. Ringkasan Kualitas dan Rating tetap kotak sendiri di bawahnya.

**Cara cek:** buka `/admin/videos/playly`. Di atas tabel ada satu kotak: baris atas Cocokkan semua, baris bawah Tebak kategori.

---

## 2026-11-17 — tombol cocokkan semua muncul

Owner: tombol "Cocokkan semua ke IMDb sekaligus" tidak ada di halaman.

**Penyebab:** tombol itu disembunyikan setiap kali Playly mengirim pesan gangguan. Kunci Playly di komputer ini belum terpasang, jadi pesannya selalu ada dan tombolnya tidak pernah muncul. Pencocokan IMDb bertanya ke OMDb, bukan ke Playly.

**Yang berubah:** tombolnya tampil lagi selama ada daftar video, termasuk saat Playly bermasalah.

**Cara cek:** buka `/admin/videos/playly`. Di atas "Isi kategori otomatis" ada baris **Cocokkan semua ke IMDb sekaligus**.

---

## 2026-11-17 — keterangan di ikon tanya

Owner: semua keterangan "Video dari Playly" (Kunci API, Akun, dan dua paragraf penjelasan) masuk ke ikon tanda tanya.

**Yang berubah:** halaman hanya menampilkan judul "Video dari Playly" dan ikon "?". Teksnya baru muncul setelah ikon diklik.

**Cara cek:** buka `/admin/videos/playly`. Di bawah judul IMDb hanya ada "Video dari Playly" plus ikon "?". Klik ikon itu — muncul bagian Kunci API, Akun, lalu penjelasan video.

---

## 2026-11-17 — keterangan sumber digabung

Owner: dua aturan (kotak kuning kunci API dan kotak biru katalog publik) digabung, ditaruh di atas "Video dari Playly", susunannya lebih mudah dibaca.

**Yang berubah:** keduanya tidak lagi menumpuk di tengah panel. Satu kotak, dua bagian berlabel **Kunci API** dan **Akun**, duduk di atas judul "Video dari Playly". Isinya sama. Kalau kunci sudah jalan dan daftar bukan dari katalog publik, kotak itu tidak muncul.

**Cara cek:** buka `/admin/videos/playly`. Di atas "Video dari Playly" ada satu kotak dengan dua bagian. Dua kotak kuning dan biru di tengah panel sudah tidak ada.

---

## 2026-11-17 — kotak belum siap di Perlu dicek

Owner: kotak merah "59 video belum siap" (ditandai panah) masuk ke Perlu dicek.

**Yang berubah:** kotak itu tidak lagi menempel di atas tabel. Angka tetap ada di tombol **Perlu dicek**. Kalimat penjelasannya muncul di atas daftar begitu tombol itu diklik.

**Cara cek:** buka `/admin/videos/playly`. Kotak merah panjang tidak ada di atas. Klik **Perlu dicek** — kotak itu muncul, dan tabel berganti ke video yang belum siap.

---

## 2026-11-17 — judul IMDb di atas

Owner: dari screenshot, pindahkan IMDb ke atas dan "Video dari Playly" ke bawahnya.

**Yang berubah:** di `/admin/videos/playly`, urutan kepala halaman sekarang: label Konten, judul bagian yang sedang dibuka (IMDb / Link download / Daftar video Playly), lalu judul "Video dari Playly" beserta tombol "?". Isi panel (angka, tabel, tombol cocokkan) tidak ikut pindah. Menu sidebar tidak berubah.

**Cara cek:** buka `http://localhost:3010/admin/videos/playly` (sudah login). Yang paling atas harus "IMDb", di bawahnya "Video dari Playly".

---

## 2026-11-17 — login lokal tidak mengirim password

Owner: masuk sebagai admin di localhost ditolak. Belum di-commit.

**Penyebab:** tombol Masuk tidak mengirim password. Halaman cuma memuat ulang ke `/login?`. Server tidak pernah memeriksa akun. Server dev di port 3010 juga sempat macet (tidak membalas) lalu dinyalakan ulang.

**Yang berubah:** form login sekarang benar-benar dikirim ke server, termasuk kalau JavaScript halaman belum menempel. Kalau password salah, muncul kalimat merah — bukan halaman yang diam. Kalau benar dan datang dari panel admin, kembali ke panel itu di alamat yang sama (127.0.0.1 tetap 127.0.0.1). Pintu admin tidak dilepas.

**Cara cek:** buka `http://127.0.0.1:3010/login?next=/admin/videos/playly`, ketik email admin dan password admin (titik-titik di kotak password bukan isian tersimpan), klik Masuk.

---

## 2026-11-17 — daftar Playly muncul bertahap

Owner: buka Daftar video Playly, loading lama, layar kosong. Commit `63fdaad` didorong ke `dramaku` lalu `origin main`.

**Yang berubah:** panel itu tidak lagi menunggu seluruh halaman Playly. Halaman pertama langsung digambar, halaman berikutnya disambung. Kotak abu-abu hanya muncul kalau belum ada satu film pun.

**Cara cek:** buka `/admin/videos/playly`, klik menu Daftar video Playly. Beberapa film harus muncul dulu, lalu teks “Sisanya menyusul”, lalu film lain bertambah. Sudah tayang bersama `63fdaad` (catatan di `antrean-deploy.md`).

---

## 2026-11-17 — rilis tampilan beranda

Owner menulis "ok sekarang kamu deploy". Commit `c7d491e` didorong ke `dramaku` dulu, lalu `origin main`. Keduanya sama: `f7111e0..c7d491e`.

**Yang tayang:** baris hitam hanya film yang punya sampul, tahun terbaru di depan. Di bawahnya Series Terbaru, lalu Film Terbaru. Keduanya satu baris geser; panah kanan selalu kelihatan di layar lebar.

**Sudah diukur di produksi** `https://dramaapp-production-9e88.up.railway.app/` → **200**. Di atas seksi Series Terbaru: 14 tautan film, 0 tautan drama, 0 lencana EPS. Seksi series ada sebelum Film Terbaru.

**Cara cek:** buka situs produksi dan segarkan. Baris hitam poster film (tanpa lencana EPS). Klik panah kanan, poster bergeser. Series Terbaru satu baris, lalu Film Terbaru, judulnya tidak sama dengan baris atas.

**Tidak ikut commit:** `next-env.d.ts` (jejak mesin lokal), berkas audit, `data/viewers.json`, SQL dompet koin, dan tes yang bukan bagian tampilan ini. Jangan `git add -A`.

---

## 2026-11-17 — seksi satu baris + panah kanan

Owner: jangan dua baris, tetap satu baris, panah di kanan supaya film dan drama bisa digeser. Empat catatan 2026-11-17 di bawah ini ditayangkan bersama atas perintah deploy.

**Yang berubah:** Series Terbaru, Film Terbaru, dan seksi di bawahnya kembali satu baris geser. Panah merah muda di kanan selalu kelihatan di layar lebar (panah kiri untuk kembali). Baris hitam di atas juga panahnya selalu kelihatan.

**Cara cek:** segarkan `http://127.0.0.1:3010/`. Series Terbaru satu baris poster. Klik panah kanan, poster bergeser.

---

## 2026-11-17 — baris atas film saja

Owner: drama jangan ditaruh di tampilan atas, cukup film, dan selalu yang terbaru. Belum di-commit.

**Yang berubah:** baris hitam hanya film yang punya sampul, diambil dari depan daftar yang sudah diurut tahun. Begitu ada film lebih baru, ia masuk ke depan sendiri. Drama tetap di Series Terbaru di bawah, dan film yang sudah di atas tidak diulang di Film Terbaru.

**Cara cek:** segarkan `http://127.0.0.1:3010/`. Baris hitam tidak ada lencana EPS. Di bawahnya Series Terbaru, lalu Film Terbaru.

---

## 2026-11-17 — baris atas utuh, series lalu film, judul tidak kembar

Owner: baris paling atas terlihat setengah-setengah, lalu minta urutan Series Terbaru dulu baru Film Terbaru, dan judul yang sama jangan muncul dua kali. Belum di-commit.

**Yang berubah:** baris hitam hanya menampilkan kartu yang punya gambar (film tanpa sampul tidak lagi jadi kotak hitam di deretan itu). Di bawah tab, urutannya Series Terbaru lalu Film Terbaru. Judul yang sudah ada di baris hitam tidak diulang di kedua seksi itu.

**Cara cek:** segarkan `http://127.0.0.1:3010/` di jendela lebar. Baris hitam harus poster utuh. Di bawah tab: Series Terbaru, lalu Film Terbaru, judulnya beda dari baris atas.

---

## 2026-11-17 — film kembali di blok putih

Owner: "ko film nya ga ada". Seksi putih paling atas sempat hanya series, dan belum ada video yang ditandai series, jadi blok film tidak tergambar sama sekali. Belum di-commit.

**Yang berubah:** seksi **Film Terbaru** kembali di bawah tab. Isinya film yang belum ada di baris hitam, supaya tidak kembar dengan deretan atas. Series yang ditandai admin tetap masuk ke seksi tab Series Terbaru.

**Cara cek:** segarkan `http://127.0.0.1:3010/` — di bawah tab ada judul Film Terbaru berisi poster film (tahun, durasi), bukan hanya series.

---

## 2026-11-17 — tampilan halaman depan rapat seperti LK21

Owner mengirim tangkapan Layarkaca21 dan minta halaman depan mengikuti bentuk itu. Belum di-commit.

**Yang berubah:** seksi di bawah tab (Series Terbaru, Series Unggulan, dan seterusnya) bukan lagi satu baris yang digeser. Sekarang dinding poster kecil: 2 kolom di HP, 10 kolom di layar lebar, jadi 20 poster = tepat 2 baris penuh. Judul seksi huruf besar, tombol Semua tetap di kanan judul. Baris hitam di atas tetap satu deret yang bisa digeser, posternya diperkecil supaya lebih banyak yang kelihatan. Banner oranye dan teks telegram LK21 tidak disalin.

**Cara cek:** `http://127.0.0.1:3010/` di jendela lebar — di bawah tab harus kelihatan beberapa baris poster sekaligus, bukan satu baris dengan panah.

---

## 2026-11-17 — atas campuran film/drama/series, bawah series terbaru

Owner: deretan atas dan blok "Film Terbaru" di bawah terlihat sama. Belum di-commit.

**Yang berubah:** baris hitam di `/` dan `/beranda` berisi campuran film, drama katalog, dan series (jatah per jenis, lalu diurut tahun — `lib/baris-atas.ts`). Blok putih pertama yang tadi "Film Terbaru" sekarang **Series Terbaru**. Series tidak ditempel lagi di depan seksi tab, supaya tidak kembar dua kali.

**Cara cek:** `http://127.0.0.1:3010/` — baris hitam campur (ada yang ke halaman drama, ada yang ke tonton). Blok putih pertama berjudul Series Terbaru, isinya bukan salinan baris hitam.

---

## 2026-11-16 — isi otomatis link unduhan Drive & Mega

Owner minta branch `feat/link-unduhan-provider-kualitas` ditayangkan karena rekan menunggu. Commit sumber: `58b1cf8`.

**Yang masuk ke produksi:** di `/admin/videos/playly` ada isi otomatis dari Google Drive, isi otomatis dari Mega, tabel cepat, dan tombol Cocokkan semua. Tiga route baru hanya bisa dibuka admin: `GET /api/admin/playly/unduhan/drive`, `GET /api/admin/playly/unduhan/mega`, `POST /api/admin/playly/unduhan/cocokkan`. Mereka hanya mengusulkan link; yang menulis tetap tombol Simpan yang sudah ada.

**Yang sengaja tidak ditimpa:** tata letak pemutar yang sudah tayang (volume kapsul di samping durasi, Eps di baris bawah, rail ikon rapat). Menarik desain pemutar dari branch ini akan mengembalikan tampilan lama. Next tetap `16.4.3`. Paket baru: `megajs`.

**Env di hosting, kosong = tombol bilang "belum diatur":** `GOOGLE_DRIVE_API_KEY`, `PLAYLY_UNDUHAN_DRIVE_FOLDER`, `PLAYLY_UNDUHAN_MEGA_FOLDER`. Bukan rahasia di repo. Tanpa ketiga nilai itu, situs lain tetap jalan, tombol isi otomatis belum bisa mengisi.

**Bukti sebelum push:** 5 berkas tes unduhan, 72 hijau. `tsc` bersih untuk kode yang di-commit. Dua tes lama gagal di Windows karena akhir baris CRLF (`hero-gambar-besar`, `saring-video-admin`) dan berkasnya tidak ikut gabungan ini.

**Rollback:** `git revert -m 1 9d1caf6 && git push dramaku main && git push origin main`

---

## 2026-11-16 — cuplikan drama tidak langsung jalan

Owner: sesudah klik drama dari beranda, layar tetap poster diam.

**Penyebab yang diubah di kode:** Windows mematikan animasi (`prefers-reduced-motion: reduce`). Kode lama menganggap itu larangan, jadi tag video tidak pernah dibuat dan `/api/teaser` tidak pernah diminta. Sekarang video tetap dipasang.

**Framing disamakan (2026-11-16 sore):** gambar diam masih `object-cover`, jadi poster tinggi terpotong (sering cuma topi/wajah) sementara poster lebar utuh. Gambar dan video sekarang sama-sama `object-contain` di kotak yang sama. Sisa ruang diisi latar blur. Tes hero 45 hijau.

**Yang masih menghalangi putar:** `/api/teaser` membalas 307 ke alamat `.mp4` TANPA tanda tangan. PC backup membalas **403** `Alamat video tidak sah.` `VIDEO_SIGNING_SECRET` tidak aktif di server lokal ini (sama seperti catatan lama: kunci itu ada di panel hosting, bukan di mesin ini). Selama kunci lokal tidak sama dengan PC backup, episode tidak bisa diputar dari localhost.

DramaKu lokal: `http://localhost:3010` (port 3000 dipakai ManageDay).

---

## 2026-11-15 — ✅ RILIS `ca00f33` TAYANG

Owner menulis "sekarang kamu rilis". Commit ini sudah ada di `origin/main` dan `dramaku/main` sejak push sebelumnya. Railway produksi **success** 13:09:13Z (deployment `7803867705`, sha `ca00f33`). Vercel Production **success** (deployment `7803875221`). Smoke: `/` `/beranda` `/film` `/admin/videos/playly` di Railway semua **200**.

Isi: tombol **Perlu dicek** di panel video Playly. Bukan tabel kedua.

---

## 2026-11-15 — Daftar "Perlu dicek" untuk video Playly bertanda segitiga

Owner: film di daftar video Playly yang ada tanda segitiga dipisah supaya mudah dicek.

**Apa tandanya:** segitiga di kiri judul = berkas videonya belum ada di Playly (upload putus). Film itu sudah tidak tayang ke penonton.

**Yang diubah:** judul itu keluar dari daftar biasa. Tombol **Perlu dicek** (di deretan Semua / Sudah ada IMDb / Belum ada IMDb) menukar isi tabel yang sama — bukan kotak kedua. Owner menolak kotak 59 baris yang menumpuk di atas daftar ("jangan menumpuk seperti itu"). Halaman penonton tidak diubah.

**Bukti:** `tests/daftar-perlu-cek.test.ts` bersama tes paginasi dan panel Playly — 61 tes hijau.

---

## 2026-11-15 — Menu Genre & Negara tampil sekaligus seperti Tahun

Owner: *"untuk genre dan negara kamu samakan dengan tahun jadi begitu klik genre langsung muncul semua tanpa perlu scroll"*.

**Yang salah:** Genre dan Negara cuma 3 kolom, dan di layar di bawah 1024px turun jadi 1–2 kolom. 24 nama jadi belasan baris, lebih tinggi dari kotak menu, jadi muncul scrollbar. Tahun tidak begitu karena angkanya pendek dan sudah 4 kolom sejak lebar 640px.

**Yang diubah:** `KOLOM_GENRE` dan `KOLOM_NEGARA` jadi 4, sama dengan Tahun. Selnya lebih lebar (`lebarNama`) supaya "Fiksi Ilmiah" dan "Uni Emirat Arab" tetap satu baris — kalau terbungkus, scrollbar kembali. Di HP mulai 2 kolom, bukan 4, supaya nama tidak terpotong.

**Bukti:** `tests/nav-menu-lengkap.test.ts` + `tests/nav-katalog.test.ts` — 79 tes hijau. Server lokal `http://localhost:3000/beranda` sudah menyala; owner yang mengklik menunya.

---

## 2026-11-14 — 🎬 Urutan video SE-SITUS ikut TAHUN RILIS, bukan waktu upload (⏳ BELUM di-commit, BELUM di-push)

**Dua permintaan owner berurutan:** (1) *"film terbaru kamu rubah daftarnya lihat dari tahunnya bukan dari yang baru di upload biar terupdate film yang benar benar baru"* — disertai tangkapan layar baris **Film Terbaru**; lalu (2) *"seragam ikut tahun rilis"* sesudah ditawari apakah halaman lain ikut.

**Yang salah:** daftar video diurut dari `receivedAt` = **kapan diunggah**, bukan tahun rilis. Film 2021 yang baru diunggah kemarin duduk di posisi 1 di atas film 2026.

**🪤 Jebakan yang hampir membuat perbaikannya jadi KEBALIKANNYA.** Pendekatan jelas — "urutkan saja pakai kolom `year`" — justru melempar film terbaru ke buntut. Diukur dari 481 video tayang: **377** punya kolom `year`, **70** tahunnya hanya ada di dalam judul `(2026)`, **34** tak punya sama sekali. Yang menentukan bukan angka 70-nya, tapi **siapa**: **12 video paling depan saat owner melapor — persis yang di layarnya — semuanya `year`-nya `null`**, karena upload terbaru selalu yang paling belakangan dicocokkan metadatanya.

**Aturannya** (`lib/tahun-film.ts`, fungsi murni): kolom `year` dulu (ketikan admin sudah menang atas IMDb di `lib/durasi-video-publik.ts`) → kalau kosong baca tahun **dalam kurung** di judul (pagar: tanpa kurung, "Blade Runner 2049" jadi film 2049) → tahun sama pakai urutan upload (sort stabil) → tanpa tahun ke belakang, **tidak dibuang**.

**📍 DIPASANG DI SATU TEMPAT: `rakitGabungan` (`lib/playly-gabungan.ts`), lapisan PALING LUAR.** Dua alasan mengikat:
1. "Seragam" cuma bisa dijamin satu pemanggil — halaman yang mengurut sendiri boleh menyimpang, dan penonton melihat urutan berubah hanya karena pindah halaman, nol error.
2. **Harus sesudah seluruh penempelan metadata.** `lengkapiDurasiVideo` lah yang menempelkan **tahun ketikan admin** ke `year`. Mengurut lebih dalam = mengabaikan koreksi admin, diam-diam.

**Jalur CADANGAN ikut diurut** — kalau tidak, urutan situs balik ke aturan lama persis saat sumber video sedang bermasalah, dan gejalanya terbaca sebagai bug baru.

**Cakupan sekarang:** `/`, `/beranda`, `/film`, `/discover`, hasil pencarian, baris genre. Serial Playly ikut (jalur rakitnya satu; baru 1 video ditandai serial). Katalog drama Supabase **tidak** tersentuh — ia punya urutan sendiri di `lib/discover.ts`.

**Aturan lama yang digantikan:** "webhook di atas, katalog di bawah" (dua blok terpisah karena sisi katalog tak punya data waktu). Tahun rilis dipunyai keduanya, jadi pemisahan itu tidak lagi jujur. `gabungVideoPlayly` sendiri **tidak diubah** — urutan internalnya tetap jadi tie-break.

**Batas yang diketahui:** 13 dari 481 video punya tahun IMDb yang beda dari judulnya, sebagian jelas salah-cocok — `Pitfall (2025)` tercatat **1962**, `외계+인 2부 (2024)` → **1991**, `老板娘3 (2023)` → **2010**. Masalah akurasi metadata, bukan urutan; pembetulannya tanpa kode baru: isi kolom **Tahun** di panel admin.

**📌 Angkanya POTRET SESAAT** — terukur bergerak dalam setengah jam yang sama (`year` terisi **377 → 444**, entri `playly:imdb` **493 → 560**; admin sedang melengkapi metadata). Jangan simpulkan "pembacaan judul sudah tak perlu": selama video baru masuk lebih cepat dari pencocokan metadatanya, upload terbaru akan selalu jadi kelompok yang `year`-nya paling sering kosong.

**Bukti:**
- `npm run gerbang` → **LOLOS 5/5**, exit 0 — **2509 tes / 178 berkas** hijau, `build` exit 0, `tsc --noEmit` exit 0 (sesudah build), nol berkas rahasia di antrean. `/` & `/beranda` tetap **○ Static**.
- `tests/playly-gabungan.test.ts` — **5 tes perilaku** di titik rakit (termasuk "ketikan admin ikut menentukan urutan" dan "video katalog ikut terurut bersama webhook"). `tests/tahun-film.test.ts` — aturan tahunnya + penjaga "aturannya tidak tercecer ke halaman".
- **Diuji-balik → 4 tes MERAH**, dipasang lagi → hijau.
- Fungsi aslinya dijalankan atas **data produksi**: 20 teratas berubah dari campuran 2016–2026 (+1 tanpa tahun) jadi **seluruhnya 2026, nol tanpa tahun yang bocor**.

**🪤 TIGA PELAJARAN TES dari sesi ini (sudah masuk `docs/lintasai/INDEX.md`):**
1. **Uji-balik yang merusak SINTAKS bukan uji-balik.** Mutasi pertama saya meninggalkan trailing comma → SyntaxError → berkas tes gagal dimuat, jumlah tes diam-diam turun **67 → 24**. Layar menunjukkan "1 failed | 23 passed" — terlihat berhasil, padahal 43 tes yang seharusnya merah tak pernah jalan. **Baca jumlah "Test Files"; mutasi harus mengubah PERILAKU, bukan kemampuan berkas dimuat.**
2. **Satu tes sempat HIJAU PALSU** karena urutan data masukannya kebetulan sudah benar. **Data uji untuk penjaga urutan wajib dimulai dari urutan yang SALAH.**
3. **Penjaga yang mengunci EJAAN akan dilemahkan orang supaya diam.** `tests/jenis-video.test.ts` mengunci `film.slice(...)` sehingga pembungkus yang sah ikut merah; diganti pola.

**Berkas:** baru `lib/tahun-film.ts`, `tests/tahun-film.test.ts`, `docs/lintasai/rencana/2026-11-14-urutan-film-terbaru-menurut-tahun.md` · diubah `lib/playly-gabungan.ts`, `app/page.tsx`, `app/beranda/page.tsx`, `app/components/beranda/TabKatalogTampilan.tsx` (keterangan seksi → "tahun rilis terbaru lebih dulu"), `tests/playly-gabungan.test.ts`, `tests/jenis-video.test.ts`, `docs/lintasai/INDEX.md`.

⚠️ **Belum di-commit.** Folder kerja ini dipakai beberapa sesi sekaligus dan ada perubahan sesi lain yang belum di-commit (audit keamanan) — **stage per-berkas, jangan `git add -A`.**

---

## 2026-11-14 — 🔐 AUDIT KEAMANAN PENUH: 4 temuan, SEMUA diperbaiki (SQL sudah dijalankan ke DB; kode BELUM di-commit)

**Laporan lengkap: `LAPORAN-AKHIR-AUDIT-KEAMANAN.txt`** (di akar repo, belum terlacak git). Artefak + diff + hasil uji-balik: `D:\Users\user18\security-audit-results\dramaapp\2026-11-14T01-41-14` (di LUAR repo).

**Status audit: INCOMPLETE, dan itu apa adanya.** Ketujuh scanner yang diminta (Semgrep, OSV-Scanner, Gitleaks, Trivy, ZAP, Burp, Nuclei) **tidak terpasang** dan sengaja TIDAK dipasang — mesin ini server sewaan bersama dan owner bukan administrator. DAST juga diblokir: di mesin ini port loopback bisa dipegang penyewa lain, jadi "127.0.0.1 balas 200" tidak membuktikan yang menjawab aplikasi kita. Yang terlaksana PENUH: audit source-first atas 58 route + 747 commit, dengan pengganti manual yang disebut apa adanya di laporan §3.

**Kabar baiknya: postur keamanan project ini KUAT, dan itu terbukti bukan kesopanan.** Jejak audit 2026-10-24 nyata — RLS menyala di 5 tabel, hak EXECUTE 3 fungsi koin dicabut dari PUBLIC, header keamanan lengkap, tanda tangan kedua webhook benar (Midtrans `sha512`+`timingSafeEqual`; koin dikredit dari `order.coins` TERSIMPAN bukan dari angka kiriman), `service_role` server-only, nol SQL injection, nol XSS (escaping JSON-LD DIUJI JALAN), dan **nol secret asli di seluruh 747 commit**. Nol temuan Critical, nol High, nol Medium yang aktif hari ini.

### Yang diperbaiki + sudah DIUJI-BALIK (gerbang 5 langkah hijau: build + tsc 0 error + 2467 tes)

| ID | Apa | Berkas | Penjaga baru |
|---|---|---|---|
| SEC-001 | Cookie cacat (`dramaku_tamu=%`) membuat `decodeURIComponent` MELEMPAR → halaman komentar/rating balas **500**, bukan "belum login". Jalur PUBLIK & cookie berumur 1 tahun | `lib/session.ts` | `tests/cookie-cacat.test.ts` (4 tes) |
| SEC-003 | 4 dari 19 route admin kehilangan cek asal permintaan yang dimiliki 15 saudaranya | `lib/request-guard.ts` + 4 route admin | `tests/admin-csrf-gate.test.ts` (3 tes, **struktural** — route admin BARU yang lupa penjaga ikut merah) |
| SEC-004 | Header `x-admin-email` dikirim tiap permintaan admin padahal **NOL kode membacanya** (sudah digantikan cookie HMAC sejak HANDOFF.md:7138) | `lib/admin-api.ts`, `app/admin/page.tsx`, `DurasiUkurSemua.tsx` | — (penghapusan dead code; dijaga `tsc` + 2467 tes) |

⚠️ **`guardAsal` sengaja TANPA pembatas laju** (bukan `guardMutation` utuh): `admin/durasi` dipakai pengisian MASSAL durasi (`lib/admin-api.ts`), satu klik menembaknya puluhan kali. Memasang rate-limit di situ akan membuat fitur admin yang sudah jalan gagal separuh jalan — itu perubahan cakupan, bukan perbaikan.

### ✅ SEC-002 SUDAH DIJALANKAN KE DATABASE (2026-11-14, owner: "kamu yang jalankan SQL nya")

Dijalankan dua tahap: **simulasi dulu** (tanpa `--jalankan` → SQL dieksekusi lalu di-`rollback`, exit 0) lalu **sungguhan** (`--jalankan` → exit 0, `DISIMPAN (commit)`).

🔍 **Tidak berhenti di pesan "berhasil"** (§2.3). Definisi fungsi dibaca ULANG dari database lewat `pg_get_functiondef`, komentarnya dibuang, lalu diperiksa: (1) memuat `for update` → **YA**; (2) kunci diambil SEBELUM cek `unlocks` → **YA**; (3) pola lama baca-saldo-tanpa-kunci → **SUDAH HILANG**.

🔒 **Nol hal yang melonggar**, dibuktikan pakai pemeriksa project sendiri `python scripts/cek_rls_dramaapp.py` (cuma baca): RLS tetap NYALA di 5 tabel; `EXECUTE coin_spend_unlock` tetap `service_role=True anon=False authenticated=False`; hak tabel anon/authenticated tetap kosong; USAGE schema tetap tertutup. Tanda tangan fungsi tidak berubah, jadi grant-nya memang tidak perlu dipasang ulang — itu kini terbukti, bukan diprediksi.

⚠️ Yang disentuh: **1 fungsi**. Nol tabel, nol baris, nol kolom. Nol commit git, nol push.

🪤 Jalur SQL ke produksi memakai `C:\Users\user18\Downloads\password.txt` — **password itu HIDUP** (terbukti 2026-11-14). Catatan di `lib/kualitas-drama.ts:14-15` yang menyebutnya *"sudah tidak berlaku"* kini **sudah basi** (lihat temuan sampingan di bawah).

### 🔴 YANG MASIH HARUS OWNER KERJAKAN

`dramaapp.coin_spend_unlock` membaca saldo → memeriksa → menulis **tanpa kunci baris**, jadi klik serentak membelanjakan koin yang sama dua kali: saldo 8 koin bisa membuka 10 episode dan saldonya jadi MINUS. Perbaikannya menambah `for update` + memindahkan pembacaan ke ATAS pemeriksaan `exists` (menutup juga tarik-koin-dua-kali untuk episode yang sama). Tarif, alur, bentuk balasan, sifat idempoten, dan tanda tangan fungsi **tidak** berubah — jadi hak EXECUTE dari migrasi 2026-10-24 tetap menempel dan `lib/store.ts` tak perlu disentuh.

🪤 **KENAPA MENDESAK WALAU KOIN SEDANG DIJEDA.** Hari ini TIDAK bisa dipicu (`lib/saklar-fitur.ts` `PAYWALL_ENABLED = false` → route koin 404). Tapi berkas saklar yang sama menjanjikan penyalaan ulang **"nol migration SQL, nol env baru"** — jadi satu `false`→`true` nanti menghidupkan lubangnya **tanpa satu pun langkah yang mengingatkan**. `tests/koin-kunci-baris.test.ts` menjaga SUMBER SQL-nya, **bukan** database.

#### ✅ Env Railway SUDAH DIPERIKSA owner 2026-11-14 — hasilnya BERSIH

Owner membuka panel Railway (16 Service Variables) dan mengirim potretnya:

- `ENABLE_DEMO_TOPUP` → **TIDAK ADA**. Saklar cetak-koin-gratis mati, risiko kehilangan pendapatan **nol**.
- `ADMIN_BOOTSTRAP_EMAIL` → **TIDAK ADA**. Nol admin permanen lewat env.
- `AUTH_SECRET` → **ADA** (nilainya tersamar, jadi yang terbukti cuma keberadaannya — bukan kekuatannya).

Daftar itu dipakai untuk satu pemeriksaan yang sebelumnya mustahil: mencocokkan env yang **dibaca kode** dengan env yang **benar-benar ada**. Hasil: 15 dari 16 memang terpakai; satu-satunya yang tidak (`RAILPACK_NODE_VERSION`) adalah variabel platform Railway, **bukan** rahasia menganggur. Env yang dibaca kode tapi tak di-set semuanya jatuh ke default aman — **kecuali satu**, yang jadi SEC-006 di bawah.

🪤 Catatan cara kerja: versi pertama skrip pencocok saya memakai regex `process.env.X` dan salah melaporkan 7 env sebagai "tidak dipakai" — kode membacanya lewat objek alias (`env.DASHBOARD_API_KEY` di `lib/dashboard-videos.ts:311`). Cari **nama env**-nya, jangan pola aksesnya.

#### ✅ SEC-006 SUDAH DIPERBAIKI (owner memilih opsi (a)) — pagar daftar-host yang tadinya mati

Tiga daftar-izin host, tiga perilaku berbeda saat daftarnya kosong:

| Berkas | Daftar kosong berarti |
|---|---|
| `lib/external-video.ts:158` | `return false` → tolak semua ✅ |
| `lib/playly.ts:596` | `return false` ✅ (+ digabung `DEFAULT_PLAYLY_EMBED_HOSTS`, jadi tak pernah kosong) |
| `lib/dashboard-videos.ts:108` | `return true; // tidak dibatasi` → **IZINKAN SEMUA** ❌ |

Daftar itu diisi `DASHBOARD_VIDEO_HOSTS`, dan env tersebut **tidak ada** di Railway. Jadi pagarnya **sedang tidak berlaku**, bukan sekadar bisa-tidak-berlaku: alamat video apa pun dari dashboard hulu diteruskan ke penonton lewat `/api/videos` (GET **publik**, tanpa penjaga).

**Kenapa Low, bukan lebih tinggi** (jujur): `toHttpsUrl` memaksa `https`, alamatnya dipakai sebagai sumber video (bukan disuntik sebagai HTML), dan ini **bukan** jalur penyerang anonim — butuh dashboard hulu yang dikuasai/disusupi, sedangkan hulu itu dikonfigurasi owner sendiri. Tampaknya juga disengaja (komentarnya menulis *"tidak dibatasi"*). Yang membuatnya tetap layak dicatat: pagar yang mati **nol gejala di layar**, dan dua saudaranya di repo yang sama melakukan kebalikannya.

**DIKERJAKAN 2026-11-14, opsi (a).** Ditambahkan `DEFAULT_DASHBOARD_VIDEO_HOSTS` + `pilihDaftarHost()` di `lib/dashboard-videos.ts`, sehingga daftar host **tidak pernah lagi kosong** — itulah yang menutup lubangnya.

`hostAllowed` **sengaja tidak disentuh**: mengubah "kosong = izinkan" jadi "tolak" melawan kontrak yang sengaja dikunci `tests/dashboard-videos.test.ts:105` dan merusak ~15 tes. Pola `lib/playly.ts:771` memang bukan mengubah pencocoknya, melainkan menjamin daftarnya terisi.

Isi daftarnya beserta dasarnya: `supabase.co` (tipe `DashboardVideo.videoUrl` menyatakan alamatnya Supabase Storage) · `playly-hosting-video.up.railway.app` + `playly-dashboard.vercel.app` (`lib/playly-alamat.ts:24,33`) · `trycloudflare.com` + `amasyaforum.com` (daftar `sumberVideo` di CSP, `next.config.ts:102-106`).

⚠️ **BATAS JUJUR — pagarnya nyata tapi BELUM rapat.** `supabase.co` itu lebar: meloloskan project Supabase **siapa pun**, bukan cuma milik kita. Tetap dimasukkan karena project ref Playly **tidak bisa diketahui dari repo ini** (fixture tes cuma pakai placeholder `xyz.supabase.co`), dan menebak lalu salah = **seluruh video dashboard hilang**. Hasilnya: naik dari *"host mana pun di internet"* → *"Supabase mana pun + host video kita yang dikenal"*.

🔧 **Cara menutupnya rapat (2 menit, milik owner):** buka `/api/videos` di situs yang tayang, lihat host pada field `videoUrl`, lalu isi `DASHBOARD_VIDEO_HOSTS` di Railway dengan host persisnya. Env **menggantikan** daftar bawaan (sengaja beda dari `playly.ts` yang menambahi), jadi entri lebar itu benar-benar hilang.

Penjaga: `tests/dashboard-host-bawaan.test.ts` (7 tes) — **diuji-balik**: 4/7 merah di perilaku lama, termasuk *"MENOLAK host asing"*. Nol tes lama rusak (44/44 lulus saat ketiga berkas tes dashboard dijalankan bersama).

#### Env lain yang dibaca kode tapi tak di-set — semuanya AMAN
- `ENABLE_DEMO_TOPUP` → **harus KOSONG**. Kalau bernilai `1` di produksi, siapa pun yang login bisa MENCETAK KOIN tanpa bayar. Ini satu-satunya jalur di seluruh audit yang bisa langsung berarti kehilangan pendapatan.
- `ADMIN_BOOTSTRAP_EMAIL` → harus kosong kecuali sedang memulihkan akses (kalau terisi, email itu permanen jadi admin).
- `AUTH_SECRET` → minimal 32 karakter acak.

### SEC-005 sengaja DIBIARKAN TERBUKA (keputusan menunggu owner)

`npm audit` melaporkan 6 kerentanan (3 high, 3 moderate) di akar — **semuanya rantai devDependencies**, nol yang ikut ke produksi. `npm audit fix` DICOBA: berhasil jadi "0 vulnerabilities" (semua naik versi MINOR) **tapi lalu menghancurkan 64 berkas tes** — `vite 8.0.16→8.3.8` berhenti me-resolve alias `@` bergaya prefix di `vitest.config.ts`. 🪤 **`build` dan `tsc` TETAP LOLOS**, jadi kalau cuma itu yang dijalankan kerusakannya tak terlihat. Dibatalkan: `package-lock.json` dipulihkan + `npm ci`, `git diff` dipastikan **KOSONG**. Menukar jaring 2467 tes demi 6 CVE dev-only = pertukaran buruk. Pilihan owner ada di laporan NV-006 (rekomendasi: biarkan terbuka).

### ℹ️ SESI LAIN SEMPAT BERBAGI WORKING TREE — sudah beres sendiri

Saat audit ini selesai (09:44), `ListAgents` menunjukkan **2 sesi Claude lain** hidup di repo yang sama (`dramaapp-d0` 17 jam, `dramaapp-df` 1 jam). Sesi lain itu mengubah **7 berkas pada 09:23-09:28** — redesign UI, BUKAN kerja audit: `app/components/beranda/KepalaKatalog.tsx` (240 baris), `app/not-found.tsx`, dan 5 berkas tes (`beranda-bentuk-halaman`, `jeda-akun-penonton`, `kepala-situs`, `kerangka-discover`, `strip-katalog`). Jumlah tes ikut turun 2467 → 2465.

**Saya tidak menyentuh satu pun dari ketujuhnya**, dan perubahan audit saya diperiksa masih utuh sesudahnya (3 blok catch di `session.ts`, `guardAsal` di 6 handler, nol `x-admin-email`, 10/10 tes penjaga hijau).

✅ **SUDAH BERES 09:50** — sesi itu meng-commit sendiri pekerjaannya sebagai `00f06d2 feat(kepala-situs): hapus tombol garis-tiga + tautan "Masuk sebagai pengelola"`, jadi working tree kini bersih dan tinggal 16 berkas audit. Risiko tercampur **hilang**.

🪤 Tetap **stage per-berkas, jangan `git add -A`**, selama masih ada sesi lain hidup — perintah siap pakai ada di scratchpad sesi: `commit-audit-saja.sh` + `pesan-commit-audit.txt`.

**Angka tes bergeser 2467 → 2465** karena commit `00f06d2` mengubah 2 tes milik redesign mereka — bukan kerja audit. Diuji ulang di atas basis baru: `build` lolos, `npx tsc --noEmit` **exit 0 / 0 error**, `npm test` **175 berkas / 2465 lulus**. Yang mengisolasi kerja audit saja: gerbang sebelumnya di basis `9b15d1d`, **2467 tes EXIT 0**.

🪤 Saat dijalankan berbarengan dengan build sesi lain, `npm run gerbang` sempat mati di langkah 3 dengan **exit 127 palsu** (rebutan sumber daya, bukan kode rusak). Dijalankan terpisah, `tsc` dan `npm test` keduanya exit 0.

### Belum di-commit — 18 berkas

12 diubah: `lib/session.ts`, `lib/request-guard.ts`, `lib/admin-api.ts`, `lib/dashboard-videos.ts`, `app/admin/page.tsx`, `app/components/admin/DurasiUkurSemua.tsx`, `app/api/admin/{ads,drama,durasi,hardlink}/route.ts` + berkas catatan ini & `docs/lintasai/INDEX.md`

6 baru: `LAPORAN-AKHIR-AUDIT-KEAMANAN.txt`, `supabase_migrations/2026-11-14_kunci_baris_dompet_koin.sql`, `tests/{cookie-cacat,koin-kunci-baris,admin-csrf-gate,dashboard-host-bawaan}.test.ts`

`npm run gerbang` **EXIT 0** (175 berkas / 2467 tes — naik dari 172/2457). Push belum dilakukan: `git push origin main` = TOMBOL RILIS, izin owner. Sesudah tayang, smoke test yang menyentuh kode yang diubah: buka halaman drama → tulis komentar → beri rating → buka panel admin → simpan satu drama.

### 🔎 TEMUAN SAMPINGAN — utang teknis `quality` kini BISA dibayar

Potret skrip SQL menyebut kolom `quality` **belum ada** di `dramaapp.dramas` (diperiksa langsung: tabelnya punya 29 kolom, `kind` & `status` ADA, `quality` TIDAK). Itu **bukan bug** — `lib/kualitas-drama.ts` sengaja menyimpannya sebagai dokumen JSON di tabel `app_data`, dan utang teknisnya ditulis terbuka di sana.

**Tapi ALASANNYA sudah tidak berlaku.** Baris 12-18 berkas itu menyebut kolomnya tak dibuat karena *"SEMUA jalur ke sana tertutup pada 2026-09-22 — password database di Downloads/password.txt sudah tidak berlaku"*. Audit ini **membuktikan jalur itu hidup** dengan menjalankan DDL lewat password yang sama persis. Jadi "CARA NAIK KELAS" di baris 35-37 (jalankan `supabase_migrations/add_quality_to_dramas.sql`, pindahkan isi dokumen ke kolomnya, kembalikan `quality` ke `dramaToRow`/`rowToDrama`, hapus berkas itu) sekarang **bisa dikerjakan**.

Manfaat yang terasa: label kualitas dijaga `CHECK constraint` di database (bukan cuma kode), nol pembacaan tambahan per katalog, dan hilangnya risiko tulisan-tertimpa saat dua admin menyimpan bersamaan. **Belum saya kerjakan** — ini menyentuh `lib/dramas.ts` + perpindahan data, jadi keputusan owner. Biaya: satu sesi kerja + 1 DDL.

### Pelajaran yang dicatat ke `docs/lintasai/INDEX.md` (4)

Lubang-yang-tidur di balik saklar fitur · tes-pemeriksa-teks bisa lulus dari komentarnya sendiri (jebakan ini benar-benar menipu tes saya sendiri, ketahuan saat uji-balik) · `npm audit fix` mematikan jaring tes sementara `build` tetap hijau · skrip sisipan wajib memakai akhir-baris berkas tujuan.

---

## 2026-11-14 — ✅ RILIS `9b15d1d` → `00f06d2` TAYANG: tombol garis-tiga + tautan "Masuk sebagai pengelola" dihapus

**Permintaan owner:** *"kamu sembunyikan menu masuk sebagai pengelola, dan hilangkan garis 3"* (dua tangkapan layar `/beranda`).

**Status: TAYANG.** `HEAD` = `origin/main` = `dramaku/main` = **`00f06d2`**. Deploy Railway mendarat di percobaan ke-3 (±50 detik). Gerbang pra-rilis **LOLOS 5/5** — dan ini diukur pada tree yang BENAR-BENAR dipush, bukan tree campuran (lihat "Jebakan" di bawah): **172 berkas / 2455 tes**, `tsc` 0 error, nol berkas rahasia di antrean.

### Satu tombol, tiga halaman

`MenuAplikasi` di `app/components/beranda/KepalaKatalog.tsx` ternyata **satu-satunya** hamburger di seluruh aplikasi (dibuktikan `grep '<Menu '` → 1 hasil). Ia dipakai `/beranda`, `/discover`, dan `app/not-found.tsx`. Menghapusnya sekaligus menghapus tautan "Masuk sebagai pengelola" yang hidup DI DALAMNYA — dua permintaan owner beres dengan satu perubahan.

### 🪤 Kenapa boleh dihapus — komentar di berkas itu melarangnya, dan komentarnya sudah BASI

Komentar lama berbunyi: *"⚠️ Menu aplikasi TIDAK boleh sekadar dibuang. Di layar komputer inilah satu-satunya jalan menuju Playly, Admin, dan tombol Keluar."* Itu benar pada 2026-09-21 dan **sudah tidak benar** pada hari ini. Diperiksa satu per satu sebelum dihapus, bukan diasumsikan:

| Isi menu | Rumah barunya |
|---|---|
| Admin · Keluar | `MenuAkun` (avatar kanan atas), sejak 2026-09-26 |
| Beranda | logo `LogoDramaKu` di sebelahnya |
| Playly | sudah dilepas dari daftarnya 2026-09-26 |
| Masuk · Daftar | dijeda `AKUN_PENONTON_ENABLED` sejak 2026-10-29 |

⭐ **Pelajaran:** komentar "jangan dihapus" di kode itu POTRET keadaan saat ditulis, bukan hukum abadi. Ia wajib dibaca, tapi tiap butirnya diperiksa ulang ke kenyataan hari ini — di sini 4 dari 4 alasannya sudah gugur.

### ⚠️ YANG BENAR-BENAR HILANG — bukan kelalaian, ini yang diminta owner

1. **Tautan ke `/login` di `/beranda`, `/discover`, `/film`, `/katalog`.** Diukur di produksi sesudah tayang: yang MASIH punya tautan "Masuk sebagai pengelola" tinggal **`/`** dan **`/drama/<id>`** (lewat kaki situs). Owner masuk panel dengan mengetik alamat `/login`, atau dari kaki halaman depan.
   📐 Ini **tidak** menaikkan maupun menurunkan keamanan — `skills/auth/SKILL.md`: *"menyembunyikan tombol di layar BUKAN kontrol izin"*. Password, rate-limit 10 percobaan/menit, dan cookie sesi bertanda tangan di server tidak disentuh sama sekali.
2. **Peringatan "Masuk ulang dengan password admin"** (`perluMasukUlang`) di kedua halaman katalog. Masih tergambar sebagai pita di `TopNav`, yang hidup di `/admin` · `/profile` · `/history` · `/my-list` · `/shorts`.

### Tes: 8 harapan DIBALIK + 5 penjaga baru (2457 → 2455)

Tes-tes yang DULU memaksa tombol itu ADA, kini memaksa kebalikannya — masing-masing dengan alasan tertulis supaya sesi berikutnya tidak "memperbaikinya" kembali:
- `tests/kepala-situs.test.ts` — describe "menu garis-tiga" (6 tes) diganti describe "tombol garis-tiga sudah DILEPAS" (5 tes), plus tes 404 dibalik.
- `tests/jeda-akun-penonton.test.ts` — penjaga *"ADA JALAN ke /login"* dulu menuntut DUA jalan; kini satu (kaki situs). Yang kedua dibalik jadi `not.toContain`.
- `tests/strip-katalog.test.ts` — penanda `aria-label="Menu halaman"` dikeluarkan dari `TANDA_KEPALA`; membiarkannya membuat kerangka & kepala asli sama-sama merah padahal keduanya memang sudah cocok.

🪤 **Dua jebakan yang hampir membuat penjaga baru jadi hiasan:**
- Penjaga pertama saya tulis `not.toContain("Masuk sebagai pengelola")` pada `KepalaKatalog.tsx` — **selalu merah**, karena komentar di berkas itu MENJELASKAN penghapusan dan ikut tertangkap cocok-teks. Diganti `href="/login"`.
- Penyusur `app/**/*.tsx` bisa "lulus" dengan memulangkan daftar KOSONG. Diberi jaring pengaman `expect(berkas.length).toBeGreaterThanOrEqual(50)`.

**Uji-balik 2 titik, keduanya MERAH lalu hijau lagi:** hamburger + `href="/login"` dipasang balik → **4 tes merah**; logo dibuang dari `brand` → **4 tes merah**.

### 🪤 JEBAKAN SESI INI — folder kerja dipakai BERSAMA sesi lain

Saat sesi ini mulai, `git status` **bersih**. Di tengah jalan muncul **16 berkas yang bukan pekerjaan saya** (11 diubah + 5 baru) dari sesi **audit keamanan** yang jalan paralel di folder yang sama.

Akibatnya gerbang yang pertama saya jalankan (**2465 tes**) memuat pekerjaan DUA sesi — ia tidak membuktikan apa pun tentang yang akan dipush. Yang dipakai sebagai bukti rilis adalah gerbang KEDUA (**2455 tes**), dijalankan sesudah pekerjaan audit dipinggirkan dengan `git stash`.

⭐ **Cara aman meminggirkan pekerjaan orang lain** (dipakai & terbukti di sesi ini): salin dulu ke-16 berkas apa adanya ke folder scratchpad → `git stash push --include-untracked` → jalankan gerbang → `git stash pop` → **cocokkan byte per byte dengan cadangan**. Pencocokan itu bukan formalitas: `stash pop` memulangkan **14 dari 16** berkas dengan akhir baris berubah LF → CRLF (nol isi berubah). Dipulihkan dari cadangan sampai **16/16 byte-identik**.

📌 **16 berkas audit itu SENGAJA tidak ikut di-commit.** Laporannya ada di `LAPORAN-AKHIR-AUDIT-KEAMANAN.txt` (akar repo, tidak dilacak git) dan catatannya sudah ditulis sesi itu ke salinan kerja `HANDOFF.md` — keduanya menunggu keputusan owner. ⚠️ **`origin` adalah repo PUBLIK**, jadi catatan itu tidak boleh ikut ter-commit sebelum perbaikannya tayang. **JANGAN `git add -A` di folder ini.**

### ✅ Smoke test produksi — diukur sendiri sesudah tayang

| Yang diperiksa | Hasil |
|---|---|
| 9 alamat (`/` `/beranda` `/discover` `/film` `/katalog` `/login` `/profile` `/api/dramas` `/api/saran`) | semua **200** |
| `aria-label="Menu halaman"` di 5 halaman | **nol** — tombolnya benar-benar lenyap |
| Logo `alt="DramaKu"` di 5 halaman | **ada semua** — tidak ikut terbuang |
| "Masuk sebagai pengelola" | tinggal di `/` dan `/drama/<id>` |
| `/api/dramas` · `/api/saran` | 41 judul · 511 judul |

### Cara owner mencoba sendiri

1. Buka `/beranda` → pojok kiri atas: **tidak ada lagi tombol tiga garis**, tinggal logo. Klik logonya → tetap ke Beranda.
2. **Login admin:** buka alamat `/login` langsung (simpan sebagai bookmark), atau dari halaman depan `/` gulir ke kaki situs → tautan abu-abu **"Masuk sebagai pengelola"**.
3. **Sesudah login:** avatar bulat muncul di kanan atas → klik → **Admin** dan **Keluar** ada di situ.

❓ **Kalau mengetik alamat terasa merepotkan:** tautan "Masuk sebagai pengelola" bisa dikembalikan **khusus `/beranda`** tanpa menghidupkan tombol garis-tiganya. Satu baris. Belum dikerjakan — menunggu owner.

---

## 2026-11-14 (siang) — ✅ RILIS `f6b1c03` → `a09bfc8` TAYANG: cache halaman penonton (rekan) + payload admin + urutan tahun rilis

**Tiga commit sekaligus, tiga sesi berbeda, satu deploy.** `HEAD` = `origin/main` = `dramaku/main` = **`a09bfc8`**. Gerbang pra-rilis **LOLOS 5/5** (**176 berkas / 2516 tes**, `tsc` 0 error, nol berkas rahasia) — dijalankan pada tree yang berisi PERSIS ketiga commit itu, sesudah pekerjaan sesi audit dipinggirkan dengan `git stash`.

| Commit | Sesi | Isi |
|---|---|---|
| `749b0db` | rekan (`perf/cache-katalog`) | cache halaman penonton dibuang otomatis saat admin menyimpan + tombol **Segarkan cache** |
| `3f917c2` | sesi ini | payload IMDb admin **525 KB → 57 KB** + ingatan "berkas siap" bertahan melewati restart |
| `a09bfc8` | sesi Film Terbaru | urutan video SE-SITUS ikut **tahun rilis**, bukan waktu upload |

### ✅ Smoke test produksi — diukur sendiri sesudah tayang

| Yang diperiksa | Hasil |
|---|---|
| 10 alamat (`/` `/beranda` `/film` `/katalog` `/discover` `/login` `/profile` `/api/dramas` `/api/saran` `/api/katalog`) | semua **200** |
| `/api/katalog` (endpoint BARU) | **200** — penanda terkuat bahwa versi baru benar-benar tayang (sebelumnya 404) |
| Header `/api/katalog` | `s-maxage=60, stale-while-revalidate` + `x-nextjs-cache: HIT` |
| Header `/logo-mark.png` | `public, max-age=86400, stale-while-revalidate=604800` (sebelumnya `max-age=0`) |
| Baris **Film Terbaru** di `/` | **20 kartu teratas semuanya 2026** (sebelum perbaikan: campuran 2021–2026, satu tanpa tahun di posisi 13) |
| Kartu di `/film` | 20 lencana tahun pertama **semua 2026, urut menurun** |
| Teks baris | sudah berbunyi *"Film layar lebar — tahun rilis terbaru lebih dulu."* |

🪤 **Pengukuran urutan sempat SALAH dan hampir dilaporkan sebagai kegagalan.** Pola `>(19|20)\d\d<` menangkap angka tahun di **tombol menu Tahun pada strip kuning** (`href="/discover?year=2025"`), bukan cuma lencana kartu — hasilnya terbaca "tidak urut" padahal kartunya urut sempurna. Diulang dengan pola lencana kartu (`absolute bottom-1 left-1`). ⭐ **Aturan: sebelum menyimpulkan dari HTML produksi, cetak KONTEKS di sekitar angka yang kamu tangkap — bukan cuma angkanya.**

### Yang BELUM bisa dibuktikan dari luar — butuh mata owner

Ketiganya hanya tergambar di balik login admin, jadi HTML dari server tidak bisa membuktikannya:
1. **Tombol "Segarkan cache"** di Dashboard admin (kerja rekan) — klik, harus muncul *"Beres. Pengunjung berikutnya melihat data terbaru."*
2. **Pembuangan cache saat simpan** — ubah judul satu drama → Simpan → buka `/drama/<id>` di tab penyamaran → perubahan harus langsung terlihat, bukan setelah 1 menit. ⚠️ Rekan belum bisa mengujinya terhadap Supabase sungguhan (komputernya memakai mode berkas).
3. **Panel Video Playly lebih ringan** — akibat payload IMDb turun 89%.

### ⏳ Manfaat B baru terasa mulai rilis BERIKUTNYA

Diperiksa sesudah deploy: dokumen `playly:berkas-siap` **belum ada** di database — wajar, ia baru ditulis saat halaman admin Video Playly dibuka pertama kali. Jadi:
- **Buka pertama sekarang: masih ±47 detik** (sekaligus mengisi dokumennya).
- **Tiap rilis sesudah itu: cepat**, karena ingatannya diwarisi dari dokumen tadi.

💡 Owner bisa "memanaskannya" sekali sekarang dengan membuka panel Video Playly dan membiarkannya selesai.

### 🪤 TIGA sesi menulis ke folder kerja yang SAMA hari ini

Sesi audit keamanan masih berjalan dan sudah menumpuk **22 berkas** yang belum di-commit. Rinciannya sengaja TIDAK ditulis di sini — lihat alasannya di paragraf berikutnya; daftar lengkapnya ada di `LAPORAN-AKHIR-AUDIT-KEAMANAN.txt` (akar repo, tidak dilacak git).

**`HANDOFF.md` ini dan `docs/lintasai/INDEX.md` SENGAJA tidak di-commit utuh.** Keduanya memuat catatan ketiga sesi, dan catatan audit menjelaskan kelemahan yang **perbaikannya belum tayang** — `origin` adalah repo **PUBLIK**, jadi menerbitkannya lebih dulu sama dengan mengumumkannya. Yang di-commit: versi berkas ini **tanpa** seksi audit. Catatan audit tetap utuh di salinan kerja komputer owner, menunggu perbaikannya ikut dirilis.

⚠️ **JANGAN `git add -A` di folder ini.** Cara aman meminggirkan pekerjaan sesi lain (dipakai & terbukti 2× hari ini): salin ke scratchpad → `git stash push --include-untracked` → gerbang → `git stash pop` → **cocokkan byte per byte** (pop memulangkan berkas dengan akhir baris LF→CRLF; isi tetap utuh, pulihkan dari cadangan).

---

## 🚦 LANJUT DARI SINI (sesi baru, 2026-11-13)

**Keadaan:** `HEAD` = `origin/main` = `dramaku/main` = **`a9ae869`**, working tree bersih,
seluruh pekerjaan **TAYANG dan terbukti di situs sungguhan**. Supabase sempat mati total
2026-11-12 sore (PGRST002) dan **sudah pulih** 2026-11-13 pagi. Tidak ada yang rusak.

### ❓ SATU keputusan yang MENUNGGU OWNER — jangan dikerjakan tanpa jawabannya

**~~1. Branch rekan `feat/link-unduhan-provider-kualitas`~~ — ✅ SUDAH DIJAWAB 2026-11-13.** Owner
memilih "ambil tombol Layar penuh saja"; branch **tidak ditarik**, idenya dibangun ulang di atas
`main` (`754061d`). Rinciannya di seksi `## 2026-11-13 — ✅ KEPUTUSAN OWNER` di bawah. Jangan
dibuka lagi sebagai bahasan menggantung.

**1. Jaring pengaman saat database menggantung.** Saat Supabase mati kemarin, `/feed/<id>` dan
`/api/dramas` membalas **500** ke penonton, sementara `/` `/beranda` `/film` tetap hidup dari cache.
Pola jaring pengaman sudah ADA untuk data Playly (`playly:cadangan`) tapi **belum untuk jalur
drama**. Sudah ditawarkan ke owner, **belum dijawab**. Mengubah perilaku halaman yang dilihat semua
penonton → butuh izin.

### 🔧 Keadaan mesin kerja saat sesi ini ditutup

- **Server dev MATI** (sengaja — `npm run gerbang` menghapus `.next` yang dipakainya).
  Nyalakan: `npx next dev -p 3088`, lalu buka lewat **`localhost`**, JANGAN `127.0.0.1`.
- 🪤 **`127.0.0.1` membuat Next 16 menolak aset `/_next/` dengan 403**, sehingga React tidak pernah
  terpasang: halaman tergambar normal tapi **semua tombol mati, nol pesan error**. Ini menipu dua
  putaran pengukuran sesi ini.
- 💡 **Kalau database mati lagi dan localhost ikut error**, hidupkan mode berkas:
  `SUPABASE_URL= SUPABASE_SERVICE_ROLE_KEY= SUPABASE_KEY= NEXT_PUBLIC_SUPABASE_URL= npx next dev -p 3088`
  → semua data dari `data/*.json` (42 judul). ⚠️ Yang disimpan dari mode ini **tidak** masuk
  database produksi.
- 🪤 **Sisipan ke HANDOFF.md WAJIB dicocokkan sebagai AWAL BARIS** (`/^## 2026-/`). Sesi ini merusak
  berkas ini sekali karena penandanya ketemu di tengah kalimat lebih dulu — satu kalimat terpotong
  dan ekornya jadi judul yatim. Sudah diperbaiki (nol judul yatim, jumlah baris sama persis).
- 🪤 **Tes jsdom tidak menghitung tata letak sama sekali.** Pertanyaan "apakah ini terlihat & bisa
  disentuh di HP" hanya bisa dijawab browser sungguhan — 17 tes hijau sementara tombolnya ada di
  luar layar. Skrip ukur Chrome headless yang dipakai sesi ini ada di folder scratchpad sesi
  (tidak dicommit); pola intinya: `Emulation.setDeviceMetricsOverride` 393×852 → tunggu KONDISI
  `Object.keys(el).some(k => k.startsWith("__react"))` → klik → `getBoundingClientRect`.

---

**Sebelumnya:** 2026-11-11 (ke-2) — ⚡ **SIAP RILIS: pemeriksaan 489 video KELUAR dari halaman admin, hasilnya diingat 5 menit.** Lanjutan `8ca0509` atas pilihan owner ("hanya yang bikin ringan"): kalau yang pertama memperbaiki URUTAN TAMPIL, yang ini memangkas **kerja servernya**. Pemeriksaan pindah ke endpoint baru `/api/admin/playly/belum-siap` + `lib/playly-berkas-siap.ts`; buka kedua dalam 5 menit = **nol** panggilan ke Playly. 🪤 **Dua jebakan dihindari karena membaca dokumen dulu:** cache bawaan Next akan NOL EFEK di sini — `force-dynamic` memaksa semua `fetch` jadi `no-store`, DAN `fetchCache: 'auto'` tidak men-cache `fetch` sesudah Request-time API (cek cookie admin wajib lebih dulu). Keduanya nol error, cuma diam-diam tidak bekerja. 🪤 **Pengaman tabrakan sempat saya tulis salah** (satu kunci untuk seluruh pemeriksaan → permintaan kedua pulang dengan sebagian id belum terperiksa, senyap); diganti kunci per-video. **Bukti:** gerbang **LOLOS 5/5** (**163 berkas / 2307 tes, 0 gagal**) · **uji-balik 8 titik SEMUA MERAH** · nol tes hilang (2293 + 14 = 2307, klop). ⚠️ Buka PERTAMA kali tetap memakan waktu — yang hilang pengulangannya. **⬇️ Rincian di seksi `## 2026-11-11 (ke-2)` di bawah.**

---

**Sebelumnya hari ini — urutan tampil:** ⚡ **SIAP RILIS (belum dipush): halaman admin Video Playly tak lagi menyandera layar.** Owner mengeluh *"klik IMDb lama terbukanya"*. 🪤 **Tersangka pertama saya SALAH** — bukan pengambilan daftar berhalaman, melainkan halaman menanyakan **SETIAP video satu per satu** ke Playly. Diukur, bukan ditaksir: **489 video** (dihitung dari HTML `/film` produksi) ÷ **4 bersamaan** = **±123 giliran berurutan**, × **≥0,386 detik** per perjalanan (diukur `curl` 2×) = **lantai ≥47 detik** tiap halaman dibuka. ❌ **Satu langkah rencana DIBATALKAN sebelum dikerjakan**: cache 5 menit untuk pemeriksaan itu **nol efek**, karena `force-dynamic` memaksa SETIAP `fetch` di halaman jadi `no-store` (dokumen Next 16, `caching-without-cache-components.md:97-99`). **Yang dikerjakan:** `loading.tsx` baru (kerangka + sidebar muncul seketika, menu tetap bisa diklik) · pemeriksaan 489 video **tidak lagi di-`await`** (Promise-nya dioper ke panel, pola resmi Next) · panel menggambar tabel duluan, penanda menyusul, dengan **2 pagar kejujuran** (spanduk "sedang memeriksa" + angka *Tampil ke penonton* tampil "…" bukan angka yang pasti kelebihan). **Bukti:** gerbang **LOLOS 5/5** (**161 berkas / 2292 tes, 0 gagal**) · **uji-balik 5 titik SEMUA MERAH** lalu hijau lagi · **nol tes hilang dibuktikan** (tanpa berkas baru: 160/**2284**; dengan: 161/**2292** = selisih persis 8). 🪤 **SESUDAH TAYANG ketahuan cacat buatan sendiri, sudah ditambal:** kerangka `loading.tsx` adalah *static shell* yang dikirim SEBELUM penjaga sesi di `app/admin/layout.tsx` selesai, jadi 2 kalimatnya (*"Video dari Playly"*, *"ratusan video"*) terbaca pengunjung yang BELUM login. Bukan data & bukan endpoint (8 hal diperiksa satu per satu: aman), tapi melemahkan janji layout.tsx — kini kerangkanya nol kata khas admin, dijaga 8 kata terlarang + uji-balik. ⭐ **Aturan: isi `loading.tsx` mana pun di bawah `/admin` = PUBLIK.** ⚠️ **Jujur soal batasnya:** total kerja server **tidak** berkurang — Playly tetap ditanyai 489 kali, yang berubah cuma urutan tampil. **⬇️ Rincian + 3 batas yang masih ada di seksi `## 2026-11-11 — ⚡` di bawah.**

---

**Sebelumnya hari ini — CAPTCHA ditahan:** ⏸️ **CAPTCHA pemutar drama (kerja rekan) DITAHAN atas keputusan owner, dan DIKELUARKAN lagi dari `main` lokal.** **Nol rilis hari ini, nol kode produksi berubah:** `HEAD` = `origin/main` = `dramaku/main` = **`a96161c`**, dan folder kerja **sama persis** dengan commit yang sedang tayang. 🪤 **Pemicunya temuan saya: nol jejak permintaan owner** untuk CAPTCHA di seluruh catatan pada commit SEBELUM kerja rekan (`git grep` `captcha|turnstile|anti-bot` → **nol hasil**), padahal fiturnya mengubah yang dirasakan **SEMUA** penonton (tekan Play → wajib centang verifikasi tiap 30 menit) — pola persis 2026-09-23 ("DOWNLOAD EP 1" dipasang lalu diminta hapus). Pembandingnya: perlindungan video **sudah** jalan sejak 2026-10-27 (alamat dicuri = **403**), jadi CAPTCHA lapis TAMBAHAN, bukan lubang yang masih terbuka. **Kerjanya tidak hilang** — utuh di `dramaku/feat/captcha-pemutar-drama` (`284ebf6`, 0 commit tertinggal); ambil lagi dengan `git merge dramaku/feat/captcha-pemutar-drama`. ⚠️ **Dikeluarkan dari `main` (`git reset --keep a96161c`, bukan `--hard`) justru supaya tidak ikut terkirim diam-diam** — `main` yang berdiri 2 commit di depan produksi membuat push rutin berikutnya mengirim 3 commit. ⚠️ **Kalau nanti dipakai, 2 syarat:** owner mengisi `TURNSTILE_SITE_KEY` + `TURNSTILE_SECRET_KEY` di Railway, dan **ranjau CSP ditambal dulu** (2 baris — kalau CSP ditegakkan tanpa itu, SELURUH video mati senyap). ✅ Ikut diverifikasi hari ini: **`AUTH_SECRET` ADA di produksi** (kalau kosong + kunci Turnstile diisi = seluruh video mati senyap juga). **⬇️ Rincian di seksi `## 2026-11-11` di bawah.**

---

**Sebelumnya 2026-11-10 — rilis `db4fa72`:** ✅ **TAYANG `db4fa72`: blok judul hero di HP dirapikan, nol
bagian film yang tertutup.** Deploy Railway **sukses 81 detik** (push 06:44:02Z → `success`
06:45:23Z, dibuktikan lewat `gh api .../deployments/7675476111/statuses`), **downtime NOL** (12
percobaan selama pergantian versi semuanya 200). **Empat putaran koreksi owner** dari tangkapan
layar HP, dan tiga putaran pertama MELESET dengan sebab yang sama. 🪤 **Pelajaran utama: yang
menimpa gambar BUKAN ukuran hurufnya, melainkan BLOK POSTERNYA** — blok `absolute -bottom-16`
setinggi 149px (tinggi POSTER, bukan teks) selalu menimpa bingkai video 85px; terukur TETAP 85px
pada ukuran huruf 20/18/16/15/14px. Perbaikan sebenarnya: di HP blok itu MENGALIR di bawah
gambar. Sekarang terukur **di situs sungguhan**: 320/360/390/428px semuanya blok `static`, mulai
**16px di BAWAH** tepi gambar, nol meluber; 768px `absolute` seperti semula. Ikut dirapikan: tepi
kiri disamakan `px-3` dengan panel EPISODE (dulu meleset 4px, dikunci **tes lintas-berkas**),
lubang kosong 80px dibuang, keterangan dipecah per butir, teks dipusatkan terhadap poster.
⚠️ **Poster kecil DIPERTAHANKAN atas keputusan owner** (*“jangan di hilangkan”*) — sempat saya
sembunyikan karena menggandakan gambar hero + mengulang lencananya; jangan diulang tanpa izin.
🪤 **Dua cacat saya sendiri, keduanya TERPOTONG DIAM-DIAM** (halaman tidak melebar, nol error):
`whitespace-nowrap` di semua butir membuat daftar negara film tak bisa membungkus, dan elemen
butir yang ditempel rapat tanpa spasi menghilangkan titik putus baris. Keduanya ditangkap sebelum
rilis — yang kedua hanya muncul SESUDAH poster dikembalikan (kolom menyempit ±124px).
**Bukti:** penjaga 9 → **21 tes**, **diuji-balik 6 arah semua MERAH**, satu penjaga DIPERKETAT
sesudah ketahuan terlalu longgar, gerbang **LOLOS 5/5** (**2285 tes / 160 berkas**), dan layar
lebar dibuktikan NOL berubah dengan mengukur produksi + versi baru BERDAMPINGAN. ⏳ Temuan
terpisah yang DITAHAN: lencana "CAM"/"EXCLUSIVE" di poster FILM terpotong — sudah ada di
produksi sebelum hari ini, perbaikannya menyentuh komponen `Poster` milik SEMUA kartu di situs.
**⬇️ Rincian + tabel 4 putaran ada di seksi `## 2026-11-10 — db4fa72` di bawah.**

---

**Sebelumnya 2026-11-10 — gerbang rilis & tagihan Railway:** ✅ **TAYANG `bd7343c`: gerbang rilis tak lagi ngadat acak
(nol kode produksi disentuh).** Deploy Railway **sukses 72 detik** (dibuat 01:13:07Z →
`success` 01:14:19Z, dibuktikan lewat `gh api .../deployments/<id>/statuses`), **downtime NOL**
(30 percobaan selama pergantian versi semuanya 200), smoke test sesudah tayang **10 alamat +
halaman detail drama semua 200**. Dua tugas dari daftar menggantung, keduanya keputusan owner
hari ini. 🔧 **`tests/beli-lalu-tonton.test.ts` tak lagi rapuh (flaky)** — akarnya struktural:
ia menunggu rantai async dengan jumlah `await act(async () => {})` yang TETAP, padahal rantainya
berlapis (dompet → `unlocked` → minta alamat → `srcMap` → mulai putar), jadi di mesin sibuk
(RDP bersama puluhan penyewa) pemeriksaan jalan sebelum rantai selesai dan gerbang berhenti di
berkas yang tak ada hubungannya dengan perubahan yang diuji. Kini menunggu **KONDISI** + pesan
gagal yang menyebut apa yang ditunggu. **Diuji-balik 4 arah SEMUA MERAH**, **6 putaran hijau
sambil suite penuh berjalan**, gerbang **LOLOS 5/5** (**2273 tes / 160 berkas** — angka 2272 yang sempat ditulis di sini SALAH, ralatnya di seksi 2026-11-10). 💰 **Pertanyaan
owner "apakah ukuran gambar poster/hero memperbesar tagihan Railway" DIJAWAB: TIDAK, bahasan
DITUTUP, nol kode diubah.** Terukur dari browser sungguhan (Edge + DevTools Protocol, layar HP):
`/beranda` mengirim **1,17 MB** lewat hosting kita per kunjungan (gambar cuma 437 KB dari itu),
`/drama/<id>` **653 KB** (gambar 77 KB) — sisanya langsung dari IMDb & imgur. Dengan tarif resmi
**$0,05/GB**, 10.000 kunjungan beranda ≈ **$0,57** dan porsi gambarnya ≈ **$0,21**. Mematikan
optimasi justru merugikan penonton: poster asli **±12x lebih besar** (321 KB → 25 KB terukur).
📌 **Trailer DITAHAN owner** (*“kebanyakan drama tidak ada trailernya”*) — jalurnya jangan dibuang.
🪤 Dua jebakan pengukuran hari ini: menjumlahkan gambar dari HTML melebih-lebihkan **45x**, dan
alamat tunnel mati di `/api/teaser` ternyata cuma **cache 60 detik**, bukan kerusakan. **⬇️
Rincian + angkanya ada di seksi `## 2026-11-10` di bawah.**

---

**Sebelumnya 2026-11-09 — pemeriksaan kondisi:** ✅ **TAYANG `ae0a8a7` (catatan saja, nol kode produksi).** Deploy Railway **sukses 82 detik** (dibuat 02:27:53Z → `success` 02:29:15Z, dibuktikan lewat `gh api .../deployments/<id>/statuses`, BUKAN tebakan dari HTML), **downtime NOL**, smoke test **10 alamat semua 200**. Isinya 🩺 **PEMERIKSAAN KONDISI, nol kode diubah.** Sesi dibuka
dengan `lanjut dari handoff`; yang dikerjakan adalah tugas yang catatan sendiri wajibkan: **uji ulang
dulu sebelum menyimpulkan apa pun.** Hasilnya mengubah gambaran besar. ✅ **Dua dari tiga gangguan
produksi SUDAH PULIH sendiri** — Supabase `402 → 200`, `/api/dramas` `500 → 200` (41 judul), `/film`
dari "200 tapi nol film" → **369 judul** (dan **489 judul** saat diukur ulang sore itu — katalog pulih penuh), halaman nonton `/drama/<id>` & `/feed/<id>` `500 → 200`,
server Playly `500 galat_database → 200 ok:true`. Nol baris kode disentuh untuk itu; pemulihannya
terjadi di sisi penyedia. 🔓 Akibat langsungnya: rilis `6b65e0a` dan `eeb339e` yang dulu tercatat
"tak bisa dilihat siapa pun" **sekarang bisa dicoba owner** (butuh mata manusia — lihat blok di
atas). ❌ **Satu "gangguan" yang tersisa ternyata ALARM PALSU, dan owner yang menangkapnya:
`dramaku.com` TIDAK PERNAH MILIK KITA.** Saya sempat menelusurinya sebagai gangguan sungguhan dan
menulis 3 langkah perbaikan di panel registrar — lalu owner menjawab *"seingat saya belum minta ada
yang diganti"*, dan ingatannya benar. Buktinya lima: `docs/pengajuan-domain-sendiri.md` adalah
proposal **MEMBELI** domain yang menyebut `dramaku.com` cuma sebagai **contoh nama** · tahap pindah
domain tercatat *"BELUM dimulai"* · `NEXT_PUBLIC_SITE_URL` **tidak diisi** · di kode nama itu muncul
**sekali** sebagai contoh di pesan error (`lib/site.ts:61`) · dan RDAP menunjukkan ia terdaftar
**2024-11-03** di Dynadot, **dua tahun sebelum** proposal beli domain ditulis — jadi milik orang
lain, diparkir di marketplace Afternic. **Tidak ada yang rusak dan tidak ada yang perlu dikerjakan.**
🪤 Pelajarannya: contoh nama di dokumen ikut naik pangkat jadi blok peringatan produksi, bertahan 2
hari di 3 berkas, dan pengukuran teliti (`nslookup`/`curl`/RDAP) justru membuatnya makin meyakinkan
— karena semuanya menjawab *"kenapa tidak menjawab?"*, bukan *"alamat ini milik kita atau bukan?"*.
✅ Diperiksa juga: tidak ada dampak SEO — `canonical`/`og:url`/`sitemap.xml` produksi memakai alamat
Railway. 📋 Posisi git: `HEAD` = `origin/main` = `dramaku/main` = **`d7bd07d`**, working tree
**bersih**, **nol antrean** (nol branch di `origin` maupun `dramaku` yang punya commit di luar
`main`). 🧹 Dibetulkan juga dua catatan yang BASI: baris "Terakhir diisi"/"Rilis terakhir" masih
menunjuk `4fb6ecf` padahal dua rilis (`6b65e0a`, `eeb339e`) datang sesudahnya. **⬇️ Rincian +
riwayat blok peringatan lama ada di seksi `## 2026-11-09` di bawah.**

---

**Sebelumnya 2026-11-07 — rilis besar 19 commit:** ✅ **TAYANG `e486c17..4fb6ecf` — RILIS BESAR 19 COMMIT, satu hari penuh kerja.** Dual push cermin `dramaku` dulu lalu produksi `origin` (urutan §5), tayang **±77 detik** (push 15:46:30 → versi baru terdeteksi 15:47:47), **downtime NOL** — `http=200` di SETIAP percobaan selama pergantian. Tanpa SQL/env baru (diperiksa sebelum push). Smoke test dibandingkan dengan **baseline yang diambil SEBELUM push**: `/my-list` judul "Favorit" 0→1 · "Daftar Saya" 1→0 · tombol Cari navbar 0→1 · `/profile` "Menu Cepat" 0 · indeks saran tergambar di `/`, `/beranda`, `/film` · sembilan alamat semua **200**. ⚠️ `/api/dramas` tetap **500** dan `dramaku.com` tetap tak menjawab — keduanya kondisi LAMA (Supabase diuji ulang 15:50: masih **402**), bukan akibat rilis ini. 🔙 Mundur: `git revert --no-commit e486c17..HEAD` lalu dual push, atau redeploy `e486c17` di panel Railway. ⬇️ **Isi rilisnya:** menu titik tiga pemutar Playly dari rekan DIGABUNG ke main dan DIPAKAI apa adanya.** menu titik tiga pemutar Playly dari rekan DIGABUNG ke main dan DIPAKAI apa adanya.** Owner menarik branch rekan `feat/menu-pemutar-playly` (1 commit `06ed695`, tertinggal 4 commit, merge **nol bentrok**). Menu jadi 6 baris urut: Subtitle (+ Gaya subtitle) · Kecepatan pemutar · Volume Stabil · Penguat suara · Pencahayaan sinematik · Kualitas video; Subtitle & Kecepatan **tidak** punya tombol langsung di baris kontrol, PiP & layar penuh tetap punya. ⚠️ **Keputusan owner sempat BERUBAH di tengah** — tombol langsung CC & Kecepatan sudah dipulihkan penuh (membalik kembali ke permintaan 2026-09-28 `39be664`), lalu owner **melihat hasilnya di layar** dan membatalkannya: *"tetap pakai yang rekan saya kerjakan saja"*. Pemulihan dibuang sebelum sempat di-commit; `PlaylyPlayer.tsx` kini **persis** kerja rekan (`git status` kosong). 🪤 **Celah yang ditemukan di tengah putaran itu TETAP berguna dan sudah ditutup:** tidak ada SATU pun tes yang me-render `PlaylyPlayer`, jadi tombolnya bisa dihapus tanpa tes merah — dan `player-menu.test.ts` milik rekan **tidak** menangkap kalau sambungan menu→video putus (dibuktikan: sambungan diputus → tes rekan tetap 11 lulus). Penjaga baru `tests/pemutar-playly-kontrol.test.ts` (4 tes). ➕ Owner juga menyetujui penjaga SERUPA untuk menu pengaturan pemutar drama (`PlayerSettings`, yang juga nol tes): `tests/pemutar-drama-pengaturan.test.ts`, 8 tes. ❌ **Klaim rekan "1 tes gagal di `origin/main` murni" TIDAK berlaku di main terkini** — diuji ulang: `tests/episode-naik-ke-sidebar.test.ts` **12 lulus**, `npm test` penuh hijau. **Bukti:** build sukses · `tsc` exit 0 · **2.055 tes / 142 berkas hijau** (dari 2.040/140) · kedua penjaga diuji **MERAH lebih dulu** di 4 titik · **nol kode produksi disentuh** pada keadaan akhir. Tanpa SQL/env baru. ⚠️ **Verifikasi di produksi MUSTAHIL sekarang** — lihat blok peringatan Playly 500 di atas. ✅ **Di-commit lokal (sesi kedua, keputusan owner "commit dulu, tahan rilis"): `f32b294` penjaga tes + `cccf3ca` merge + `06ed695` rekan = 3 commit MENUNGGU; `origin/main` & `dramaku/main` masih `e486c17`.** Folder `docs/laporan/` ikut masuk git (skrip + 3 potret publik; PDF/PPTX/pratinjau di-gitignore). ⚠️ `npm run build` TIDAK diulang di sesi kedua (ada `next start -p 3100` yang sedang dipakai) — `tsc` exit 0 & 2.055 tes hijau sudah diukur sendiri. 💡 **BARU: saran judul muncul saat mengetik** (poster + judul + tahun) di 4 halaman berkatalog — nol permintaan jaringan tambahan, jadi tetap hidup walau Supabase dibatasi. 🔍 **AUDIT seluruh tombol cari — 4 cacat ditemukan**, terbesar: kaca pembesar di navbar hitam ternyata **hiasan** (`pointer-events-none`), diklik nol reaksi. 🏷️ **Halaman Favorit disamakan namanya** — judul "Daftar Saya" (muncul di SATU tempat) kalah dari "Favorit" yang dipakai di seluruh situs; + **tombol Kembali** yang sengaja TIDAK memakai `router.back()` polos (itu melempar pengunjung baru keluar ke Google). 🧹 **"Menu Cepat" di /profile & menu Keamanan(2FA) di sidebar admin DIBUANG** (owner) — keluhan owner diverifikasi dan terbukti: "Download" menuju parameter yang tak pernah ditangani, "Bantuan" menuju halaman LOGIN. ⚠️ Menu itu ternyata pintu TERAKHIR ke /my-list, jadi "Favorit" dipindahkan ke menu akun di balik avatar. 🔑 **Login admin di LOKAL sekarang BISA** saat Supabase mati — sebabnya bukan password melainkan **503** (`isAdminEmail()` menanya Supabase sebelum password diperiksa); jalan keluarnya mode berkas resmi project ini (`ALLOW_FILE_MODE=1` + env Supabase dikosongkan), diuji sampai 200 `role:admin`. 🆕 **`/profile` jadi halaman AKUN** (keputusan owner): Lanjut Menonton · Riwayat Terbaru · Favorit dibuang dari sana (rumahnya `/beranda`, `/history`, `/my-list` — nol fitur hilang), diganti seksi **Akun** (nama + avatar) dan **Keamanan** (ubah password + 2FA, admin saja, komponennya dipakai ulang dari panel admin). 🪤 Kedua baris lama ternyata memanggil fungsi yang SAMA — dua judul untuk daftar yang sama. 🆕 **Gerbang pra-rilis kini SATU perintah: `npm run gerbang`** (keputusan owner) — kelima pemeriksaan §6 berurutan, menolak jalan kalau urutan `build`/`tsc` tertukar. Dijalankan sungguhan: percobaan PERTAMA **menangkap kesalahan nyata** (exit 1), sesudah diperbaiki **✓ LOLOS exit 0** dengan **2.066 tes / 143 berkas hijau**. **⬇️ Rincian di seksi `## 2026-11-07` di bawah.**

---

**Sebelumnya 2026-11-06:** ✅ **TAYANG `64a48fc` + `cfa7a94`: panel admin Video Playly jadi TABEL, dan rating kini BISA DIKETIK.** Sepuluh putaran perbaikan tampilan atas koreksi owner, berakhir dengan satu fitur baru. Daftar video jadi satu baris per video (Judul · Jenis · Kategori · Kualitas · IMDb · Rating · Aksi) dengan paginasi bernomor; menu sidebar "Video Playly" jadi grup berisi tiga; keterangan panjang pindah ke tombol "?". ⚠️ **Rating yang diketik DILIHAT PENONTON** (kartu video di beranda), jadi disaring di server — kotak isian di layar bukan pagar. Disimpan di dokumen SENDIRI `playly:rating`, bukan menumpang di `playly:imdb`; alasannya dua kerusakan senyap, rinciannya di seksi di bawah. Tanpa SQL/env baru. ⚠️ **Yang IKUT HILANG:** tombol "Sembunyikan" per video webhook, karena daftar video di halaman Webhook Playly dihapus atas permintaan owner. **Bukti:** build exit 0 · tsc exit 0 · **2.040 tes / 140 berkas hijau** (dari 1.970/137) · diuji-balik 2 titik → merah → dikembalikan hijau · diverifikasi di situs SUNGGUHAN: endpoint baru `/api/admin/playly/rating` **401** (sebelum rilis **404**), smoke test 8 alamat semua **200**. **⬇️ Rincian 10 putaran + semua jebakannya ada di seksi `## 2026-11-06 18:45` di bawah.** Rencana lengkap: `docs/lintasai/rencana/2026-11-06-sidebar-playly-divider-dan-bantuan.md`.

---

**Sebelumnya hari ini:** ✅ **TAYANG `df83931`: baris "Playly" di popup *Pilih provider download*.** Dual push `37d8003..df83931`, tayang ±80 detik, downtime NOL. ⚠️ **Barisnya BELUM akan muncul di video mana pun, dan itu BUKAN kerusakan kode** — izin unduh adalah saklar per-video milik pengunggah di Playly, bukan setelan kita. **⬇️ Rincian + cara owner membuktikannya ada di seksi `## 2026-11-06 08:33` di bawah.**

**Sebelumnya 2026-11-05:** ✅ **TAYANG `32ae1c6`: SELURUH halaman penonton + admin kini berlatar putih.** 🪤 **Pelajaran: PEMETAAN SAYA SEBELUMNYA TIDAK LENGKAP** — saya menyatakan "tinggal 3 halaman" (/shorts, /history, /my-list), lalu owner menunjuk **/profile** yang juga gelap. Pemetaan ulang lewat HTML yang BENAR-BENAR dikirim server menemukan **lima**, bukan satu. Kelas `.tema-admin-terang` digeneralkan jadi `.tema-terang-penuh` (dipakai admin + halaman akun). ⚠️ Halaman MENONTON sengaja TETAP gelap. Dual push `7afb6cc..32ae1c6`, tayang ±82 detik, downtime NOL. Rinciannya di seksi teratas.

**Sebelumnya hari ini:** ✅ **TAYANG `425cc34`: TIGA perbaikan panel admin sekaligus.** (1) 🧭 **Satu menu = satu tampilan** — lima menu sidebar ternyata BUKAN halaman terpisah, semuanya `/admin` yang sama; sekalian menutup menu **Keamanan (2FA) yang RUSAK** (targetnya `#keamanan` nol elemennya). (2) 🎨 **Teks bernada transparan tak lagi pucat** — cara kemarin bocor mendasar: `text-rose-100/90` adalah kelas BERBEDA dari `text-rose-100`. (3) 🔍 **Saringan "sudah / belum ada IMDb"** di daftar 489 video. Dual push `68b0069..425cc34`, tayang **±84 detik**, **downtime NOL**. Rinciannya di seksi teratas.

**Sebelumnya hari ini:** ✅ **TAYANG `0cc1758`: PANEL ADMIN kini berlatar terang, seragam dengan beranda.** Owner: *"di admin kamu buat juga latar belakangnya sama dengan beranda jadi semua dashboard semua sinkron"*. ⭐ **477 kemunculan warna gelap dibalik TANPA menyentuh satu pun berkas komponen** — Tailwind v4 di sini mencetak warna sebagai VARIABEL, jadi paletnya cukup didefinisikan ulang di satu pembungkus (`app/globals.css`), saklarnya di `app/admin/layout.tsx`. 🪤 **TIGA jebakan senyap, semuanya ketahuan hanya karena hasilnya DIPANDANG** (lihat seksi teratas), dan 🪤 **DUA kesalahan METODE VERIFIKASI saya sendiri** — nyaris melaporkan 'deploy gagal' padahal sudah tayang. Dual push `60eb338..0cc1758`.

**Sebelumnya hari ini:** ✅ **TAYANG `1dd0fd0`: panel admin Playly tak lagi HILANG saat Playly lambat.** 🪤 Owner melapor *"Dropdown paling kiri aku tidak ketemu"* — **dan memang tidak ada, bukan terlewat**: panel menyembunyikan DIRINYA SENDIRI begitu pengambilan daftar gagal (`if (fetchError) return`), jadi Playly telat 10 detik = daftar video + KETIGA dropdown lenyap. Senyap total: halaman admin tetap 200, build hijau, 1.886 tes hijau — yang hilang cuma alat kerjanya, dan **owner yang menemukan, bukan mesin, SESUDAH rilis**. Kini panel menyerah hanya kalau benar-benar nol video, dan halaman admin memakai salinan terakhir sebagai jaring. Dual push `d73fd0b..1dd0fd0`, downtime NOL.

**Sebelumnya hari ini:** ✅ **TAYANG `d04a952`: DUA perbaikan sekaligus.** (1) 🎬 **Serial Playly bisa dipisahkan dari "Film Terbaru"** — dropdown Jenis di panel admin. (2) 🎨 **Latar putih seragam** di `/discover` (Jelajah + semua filter genre), `/film`, `/katalog`. Dual push `8f30108..d04a952`, tayang **±88 detik**, **downtime NOL** (http=200 di SETIAP percobaan selama pergantian versi). ⏳ **SATU langkah owner tersisa:** tandai video "Pemuda Miskin Mata Tembus Pandang Jadi Miliarder" jadi **Series** di panel admin — situs sengaja TIDAK berubah sampai itu dilakukan (bawaan `film`, supaya nol film ikut berpindah). Rinciannya di seksi teratas.

**Sebelumnya hari ini (kini SUDAH tayang):** 🎬 `2f8fb6f`: serial Playly akhirnya bisa dipisahkan dari "Film Terbaru".** Owner: *"rekan saya upload drama dari playly tapi masuknya ke film terbaru, harusnya masuk ke series terbaru"*. Akar masalahnya **bukan salah logika — fiturnya memang belum pernah ada**: seluruh video Playly dilempar ke baris film tanpa kecuali. 🪤 **Tebakan otomatis DIUKUR dulu di 489 video produksi lalu DITOLAK** (pola judul cocok cuma 18, DUA di antaranya justru film; judul yang dikeluhkan owner tak terdeteksi; 58% durasi `null`). ⏳ **Menunggu izin push owner.** Rinciannya di seksi teratas.

**Sebelumnya 2026-11-05:** 🔁 **VERIFIKASI SILANG 3 SESI.** Push yang diminta owner ternyata **sudah dilakukan sesi lain** (`4f28886` + 6 commit lain sudah di kedua remote). Nol kode diubah; yang dikerjakan: membetulkan catatan yang BASI — studio AI sudah di-commit (`d12d913`, 26 berkas) padahal masih tertulis "belum di-commit", dan `antrean-deploy.md` disegarkan ke `836a0b1`. 🪤 **Pelajaran: status "belum di-push" di catatan lama WAJIB dicek ulang lewat `git fetch`** — repo ini dikerjakan dari beberapa sesi. Rinciannya di seksi teratas.

**Sebelumnya 2026-11-03:** 🔊 ✅ **TAYANG `88d3429`: Volume Stabil & Penguat suara AKHIRNYA BERFUNGSI.** Ternyata kedua sakelar selama ini dipasang MATI PERMANEN dan **nol `AudioContext` di seluruh project** — mesinnya memang tak pernah dibangun, jadi ini membangun dari nol, bukan membuka gerbang. Surat permintaan izin dikirim ke rekan Playly dan **mereka memasangnya hari itu juga**, sehingga fitur **hidup sendiri tanpa rilis ulang** (perancangannya terbukti benar). 🔴 **Bunyinya BELUM pernah didengar siapa pun** — mesin kerja ini server tanpa perangkat suara, semua pengukuran audio memulangkan nol; **uji dengar wajib manusia**, caranya di seksinya. ⚠️ Kalau DramaKu pindah domain, daftar origin WAJIB dikirim ulang ke Playly atau fitur suara mati lagi.

**Sebelumnya hari itu:** 🎬 **BARU `drama-ai-studio/`: episode 1 jadi MP4 — 18/18 FOTO AI + 11/11 DIALOG MANDARIN DIUCAPKAN, biaya NOL** — 4 putaran. 💡 Temuan sampingan penting: **jam mesin ini tertinggal 13 menit** dari waktu sebenarnya. 🪤 Pelajaran termahal: **"ada sinyal audio" ≠ "terdengar"** (semua tenaga di sub-bass yang speaker kecil tak bunyikan) dan **"kamera bergerak" ≠ "terbaca bergerak"** (14%/7dtk = slideshow); dua-duanya lolos pemeriksaan teknis saya dan hanya ketahuan dari laporan owner (1080×1920, 97,04 dtk, subtitle Mandarin+Indonesia terbakar, wajah tokoh konsisten lintas adegan). Sub-proyek terisolasi; repo induk nol tersentuh (build OK, tsc exit 0, 1844 tes hijau). ⚠️ Yang dihasilkan **animatic**, BUKAN video AI — mesin berbayar sengaja belum disambung (nol kunci API). ✅ **SUDAH di-commit & di-push** (`d12d913`, 26 berkas ter-track) — status "belum di-commit" di catatan lama sudah TIDAK berlaku. · Sebelumnya: 🔍 **AUDIT HP + TABLET atas permintaan Kang Dedi: HASIL BERSIH, nol kode diubah.** 20/20 pengukuran (5 halaman × lebar 360/412/768/1024) menunjukkan `scrollWidth` sama persis dengan viewport — nol elemen meluber. 🪤 **PELAJARAN METODE PENTING**: potret `--window-size` di bawah ~476px MENYESATKAN (berkas PNG-nya selebar yang diminta, tapi viewport CSS yang dirender TIDAK) — jebakan ini sudah menipu TIGA kali. Cara yang benar (iframe + ukur `scrollWidth`) ada di seksinya.

**Rilis terakhir:** 2026-11-10 — `db4fa72` (blok judul hero HP dirapikan; + commit docs `304756f`).

**Rilis sebelumnya:** 2026-11-10 — `bd7343c` (tes beli-lalu-tonton menunggu kondisi; nol kode produksi).

**Rilis sebelumnya:** 2026-11-09 — `fa0a524` (cuplikan hero halaman drama; + commit docs `615e2a4`).

**Rilis sebelumnya:** 2026-11-07 — `eeb339e` (rekan: Volume Stabil keluar dari menu Playly; + commit docs `d7bd07d`). ⚠️ Baris ini pernah BASI menunjuk `4fb6ecf` — dibetulkan 2026-11-09 sesudah dicek `git merge-base --is-ancestor`.

**Rilis sebelumnya:** 2026-11-07 — `6b65e0a` (rekan: pemutar episode, Putar di tengah + klik 2x ±10 detik).

**Rilis sebelumnya:** 2026-11-07 — `4fb6ecf` (rilis besar 19 commit, lihat seksi `## 2026-11-07`).

**Rilis sebelumnya:** 2026-11-03 — `88d3429` (fitur suara pemutar).

**Rilis sebelumnya:** 2026-11-02, rilis ke-6 hari itu (✅ **TAYANG `784460c`**: **judul pemutar kini MEMUDAR bersama kontrol saat film berjalan**, memberi ruang penuh bagi terjemahan. 🔍 **AKAR MASALAH AKHIRNYA TERVERIFIKASI, dan tiga rilis sebelumnya mengejar yang salah**: teks yang menumpuk judul BUKAN subtitle aplikasi melainkan **hardsub — terbakar di dalam gambar video**, posisinya mustahil digeser. Dibuktikan: pagar CSS subtitle browser sudah benar di bundle produksi, DAN drama itu tak punya satu pun berkas subtitle (ep 1/2/13/14/15 semua 404). Keputusan owner dari tiga opsi. Dual push `329c573..784460c`, tayang **±80 detik**, **downtime NOL**. ❗ Temuan terpisah belum ditangani: katalog menjanjikan subtitle yang berkasnya tidak ada — rinciannya di seksinya.)

**Rilis ke-5 hari ini:** (✅ **TAYANG `8ced118`**: **subtitle dua baris tak lagi menimpa judul** + tombol play dikecilkan 44→40px di HP. Owner mengirim tangkapan DevTools Galaxy Z Fold 6 (412×968) dengan teks saling menimpa. Sebabnya subtitle dibungkus `<span>` polos = elemen **INLINE**, dan pada elemen inline padding atas-bawah TIDAK menambah tinggi baris — kotak latarnya meluber keluar menimpa apa pun di atas & di bawahnya. Satu baris aman, dua baris langsung tabrakan. Perbaikan: `inline-block`. Dual push `32c7b0c..8ced118`, tayang **±80 detik**, **downtime NOL**. Rinciannya di seksinya.)

**Rilis ke-4 hari ini:** (✅ **TAYANG `3d57145`**: **blok JUDUL pemutar turun ~26px di HP**. Putaran kedua dari `7c67a40` di bawah — ❌ **RALAT: rilis itu menggeser blok yang SALAH.** Owner menulis *"teks arti tulisannya"*, dibaca sebagai subtitle terjemahan; tangkapan layar putaran kedua memperjelas kotak merahnya menandai **judul + `Eps n / N`**, dan di gambar itu tak ada subtitle sama sekali. Ruangnya dipanen dengan memindahkan angka durasi dari barisnya sendiri di bawah tombol ke **samping garis geser** — ~18px kembali TANPA penonton kehilangan angkanya. Dual push `c0132cf..3d57145`, tayang **±70 detik**, **downtime NOL**. Rinciannya di seksinya.)

**Rilis ke-3 hari ini:** (✅ **TAYANG `7c67a40`**: **subtitle di pemutar diturunkan di layar HP**. Owner: *"teks arti tulisannya terlalu ke tengah, buat turun sedikit."* Sebabnya tulisan `Eps n / N` di atasnya duduk di TENGAH tombol setinggi 44px, jadi subtitle ber-`mt-2` berhenti hanya ±20px di bawahnya dan terbaca menyatu dengan blok judul. Jarak dari judul +16px, subtitle turun 12px terhadap layar; layar lebar NOL perubahan. Dual push `ce0265c..7c67a40`, tayang **±90 detik**, **downtime NOL**. ⚠️ Ruang turunnya MENTOK — alasannya di seksinya, jangan diulang dari nol.)

**Rilis ke-2 hari ini:** (✅ **TAYANG `91d1f5d`**: daftar episode di sidebar **menggulung sendiri ke episode terakhir ditonton**. Lanjutan langsung dari rilis ke-1 di bawah: sesudah daftar pindah ke kolom sempit, serial 45 episode selalu terbuka di episode 1. Sengaja **BUKAN** `scrollIntoView` — itu menggulung halamannya juga, melompatkan penonton melewati hero. Dual push `c190bdb..91d1f5d`, tayang **±50 detik**, **downtime NOL** (0 balasan bukan-200). Dibuktikan sampai ke isi bundle produksi. Rinciannya di seksinya.)

**Rilis ke-1 hari ini:** (✅ **TAYANG `e90e967`**: daftar **Episode** dan **Drama Terkait** BERTUKAR TEMPAT di halaman `/drama/[id]`, **khusus serial**. Episode naik ke sidebar bingkai hero; Drama Terkait turun ke kartu putih ditata berpetak. Alasan owner: di HP penonton harus menggulung melewati 20 judul lain + sinopsis sebelum menemukan tombol episode. Halaman FILM nol perubahan. Dual push `fb5aca1..e90e967`, tayang **±130 detik**, **downtime NOL** — `http=200` di SETIAP percobaan selama pergantian versi. Smoke test 6/6 = 200. Rinciannya di seksinya.)

**Rilis terakhir sebelum itu:** 2026-10-31, rilis ke-3 hari itu (✅ **TAYANG `7977f9c`**: **genre & negara akhirnya ikut menghitung FILM**. Klik "Komedi" dulu memulangkan "0 judul"; sekarang **1 drama + 64 film**. Menu Negara ternyata dibangun dari **SATU judul** — dari 40 drama cuma 1 punya kolom negara, yaitu film Meg 2 yang ko-produksi 6 negara, dan itulah seluruh isi dropdown yang dikeluhkan owner. Sekarang dihitung dari katalog lengkap → **Indonesia, Jepang, Korea, India, Thailand** ikut muncul, dibatasi 12 teratas. Sekalian: kata "Playly" dibuang dari layar penonton. Rinciannya + dua jebakan verifikasi di seksinya.)

**Rilis ke-2 hari ini:** (✅ **TAYANG `a44ac67`**: poster FILM akhirnya punya **⭐ rating + chip HD**. Rating ternyata sudah ada di data sejak lama tapi tak pernah digambar (21 dari 24 film punya); kualitas memang tak punya sumber sama sekali, jadi atas keputusan owner diturunkan dari **link unduhan** (1080p → HD, 480p → SD) + dropdown koreksi di panel admin. Tayang ±90 detik, smoke test 5/5 = 200. ❌ **RALAT PENTING**: temuan "tombol tergeser di layar HP" yang dicatat sebelumnya **TIDAK PERNAH ADA** — itu cacat alat potret (Edge di mesin ini tak bisa < ±476px, jadi gambar hanya DIPOTONG). Sudah diukur ulang: tombol terpusat sempurna, nol pelebaran halaman. Rinciannya + cara memotret lebar HP yang BENAR ada di seksinya.)

**Rilis ke-1 hari ini:** (✅ **TAYANG `4dde5c0`**: tombol beranda "LIHAT SEMUA FILM UNGGULAN" → **"TEMUKAN TONTONAN FAVORITMU"** — labelnya salah di dua sisi (isinya drama berseri, bukan film; tujuannya katalog lengkap, bukan daftar unggulan). Dual push → Railway build sendiri → tayang ±60 detik, **downtime NOL**. Smoke test 5 alur: 4 langsung 200, `/drama/meg-2-the-trench` 500 SEKALI lalu 200 enam kali — cold start, dicatat bukan dihapus. ❌ **DIRALAT di rilis ke-2**: catatan asli di sini menyebut tombol itu "tergeser ke kanan di layar HP" sebagai gejala nyata. **Itu keliru** — cacat alat potret, bukan cacat situs; sudah diukur ulang dan tombolnya terpusat sempurna. Jangan diburu.)

**Sebelumnya:** 2026-10-30 (tiga rilis beruntun, semuanya TAYANG: `5088bf2` genre bahasa Indonesia → `27973f0` koreksi owner Kerajaan/CEO/Lainnya → **`55894b8` dua tombol halaman drama yang selama ini TERPOTONG**. Downtime NOL. ⏸️ **DUA bahasan menunggu keputusan owner**, risetnya sudah selesai & nol kode diubah: "klik drama langsung play" dan "sinopsis film masih bahasa Inggris".)

---

## 2026-11-13 (malam) — ✅ RILIS `a9ae869` → `19b0d32` TAYANG: 2FA dihapus + kategori 7 → 67 + kolom cari + satu aturan cari

**Permintaan owner, DUA putaran dalam satu sesi — semuanya sudah dikerjakan:**
Putaran 1: (1) "2FA kamu hapus" · (2) "tambahkan isi kategori karena pilihan genrenya sedikit, kamu buat yang lengkap".
Putaran 2 (sesudah owner melihat hasilnya): (3) "masih belum lengkap buat 30 genre" · (4) "katagori kamu rubah menjadi kolom search ketika di klik keluar genre nya" · (5) "untuk search gunakan Prefix Search".

**Dua keputusan owner lewat popup di putaran 2** — dicatat karena keduanya menyingkirkan tafsir lain yang sama masuk akalnya:
- **Prefix Search dipasang di DUA-DUANYA** (kolom genre admin + kotak cari penonton), bukan admin saja. Owner melampirkan gambar kotak cari penonton, dan itu memang yang dimaksud.
- **6 genre terakhir diambil dari sisa genre IMDb**, bukan genre khas drama Asia (Silat/Sekolah/Medis/dll). Alasan yang menang: genre IMDb bisa diisi OTOMATIS oleh tombol "Isi otomatis kategori"; genre khas drama harus diketik tangan selamanya karena IMDb tak punya nama itu.

**Status: TAYANG.** Di-commit sebagai `19b0d32` lalu didorong ke DUA remote (`dramaku` dulu, baru `origin main`) 2026-11-13 malam sesudah owner menyatakan "sudah ok". Diverifikasi: `HEAD` = `origin/main` = `dramaku/main` = `19b0d32`. Gerbang pra-rilis lolos kelima-limanya. `npm run gerbang` → `.next` dihapus ✓ · `npm run build` ✓ · `npx tsc --noEmit` **0 error** ✓ · `npm test` **2410 tes / 170 berkas, SEMUA hijau** ✓ · nol berkas rahasia ✓. Push ke `origin main` = TOMBOL RILIS, izinnya milik owner (AGENTS.md §5.5) — **belum diminta, jadi belum dikerjakan.** Juga belum di-commit.

### 1. 2FA dihapus TUNTAS — 11 berkas, bukan cuma kartunya

Yang dihapus: `app/api/auth/2fa/` (4 route) · `app/components/TwoFactorSettings.tsx` · `lib/totp.ts` · blok `getTwoFA`/`setTwoFA`/`isTwoFAEnabled` di `lib/store.ts` · verifikasi TOTP di `app/api/auth/login/route.ts` · UI `need2fa` di `app/login/page.tsx` · render kartu di `app/admin/page.tsx` **dan** `app/profile/page.tsx` (dua tempat — kartu di gambar owner yang `/profile`).

🪤 **KENAPA harus tuntas, bukan kartunya saja.** Kalau cuma UI-nya dibuang sementara verifikasi di login dibiarkan, admin yang 2FA-nya sudah aktif akan **terkunci selamanya** — tak ada lagi tombol untuk mematikannya. Urutan yang benar: lepas verifikasi login DULU, baru UI-nya.

**Yang SENGAJA tidak ikut dilepas** (dicatat supaya tak ada yang mengira login jadi longgar): rate-limit 10 percobaan/menit (`guardMutation`), perbandingan password tahan-waktu (`crypto.timingSafeEqual`), gagal-TUTUP di blok `catch`, cookie `HttpOnly`. Yang hilang **hanya** lapis kedua.

⚠️ **Konsekuensi yang sudah disampaikan ke owner:** siapa pun yang tahu password admin kini bisa langsung masuk panel. Saat dihapus statusnya memang NONAKTIF, jadi tidak ada penurunan keamanan hari itu. Rak `skills/auth/SKILL.md` §2 butir 7 menyebut 2FA "WAJIB untuk data sensitif/admin" — **disimpangi atas perintah langsung owner**, bukan karena terlewat.

📌 Dokumen `twofa:<email>` di `app_data` **sengaja TIDAK dihapus** dari database. Tak ada lagi kode yang membacanya (inert), dan menghapus baris produksi demi kerapian = risiko tanpa manfaat.

### 2. Kategori 7 → 24 — akar masalahnya TIGA daftar kembar

🪤 **Sebab "pilihan genrenya sedikit" bukan daftarnya pendek, tapi dropdown-nya membaca daftar yang SALAH.** Ada **tiga** salinan ketikan tangan berisi 7 kategori yang sama: `lib/types.ts` (sumber), `app/admin/constants.ts`, dan `lib/imdb-tool.ts`. Menambah kategori di satu tempat → dua dropdown lain tetap pendek, **tanpa satu pun error** (dua daftar yang sama-sama sah memang tak bertabrakan). Dua salinan itu kini **diturunkan** dari `KATEGORI_ISI`, jadi masalah ini tidak bisa terulang.

17 kategori baru memakai **ejaan genre IMDb persis** ("Sci-Fi", bukan "SciFi") — bukan selera: `lib/kategori-otomatis.ts` mencocokkannya dengan genre IMDb tersimpan, jadi ejaan menyimpang = pencocokan meleset diam-diam. Label Indonesia ke-17-nya ternyata **sudah ada** di `lib/genre.ts`.

**Tak perlu SQL.** `supabase_migrations/2026-08-29_schema_lengkap_dramaapp.sql:20` → `category text not null`, **tanpa CHECK constraint**. Beranda juga aman: `availableGenres()` (`lib/beranda-catalog.ts:169`) menghitung dari katalog nyata, jadi kategori kosong **tidak** jadi baris hampa.

**`PETA_GENRE` diperluas 4 → 21 baris.** Dua kompromi lama hilang: "Action" tak lagi menampung Adventure+War+Crime+Thriller (279 dari 466 film), dan Drama (153) + Horror (82) tak lagi pulang kosong. "Drama" ditaruh **paling bawah** — hampir semua film serius menyandangnya, jadi mendahulukannya akan menyedot seluruh katalog ke satu kamar.

### 3. Penjaga baru + tiga tes yang premisnya BERUBAH (bukan dilonggarkan)

Ditambah di `tests/genre-accent.test.ts`: tiap kategori wajib punya aksen **dan** lencana sendiri, plus `CATEGORY_OPTIONS === KATEGORI_ISI`. **Diuji-balik:** satu nama kunci di-typo → tes merah dengan pesan menyebut kategori mana yang hilang; berkas dikembalikan, hijau lagi. Alasan penjaga ini ada: 34 entri warna diketik tangan di dua berkas, dan satu typo cuma membuat chip jatuh ke abu-abu FALLBACK — nol error.

Tes yang ekspektasinya diperbarui, semua karena perilakunya **sengaja** berubah: `"Action, Drama, Western"` → kini **Western** (bukan Action) · `"Action, Sci-Fi"` → kini **Sci-Fi** (bukan Fantasy) · `Horror`/`Documentary`/`Animation` → kini punya kamar (bukan `null`). Pagar "genre tak terpetakan tetap `null`" **tidak** ikut longgar — contohnya diganti ke Short/News/Talk-Show/Reality-TV.

🪤 `tests/genre-accent.test.ts` dulu memakai **"Western"** sebagai contoh "nama tak dikenal". Western kini kategori resmi, jadi tesnya merah — dan merahnya BENAR. Contohnya diganti "Steampunk", **plus penjaga** yang merah kalau Steampunk kelak jadi kategori resmi (tanpa itu, tesnya "lolos" sambil berhenti menguji apa pun).

### 4. Kategori 24 → 30 (putaran 2)

Enam terakhir semuanya genre IMDb resmi: **Music · Film-Noir · Short · Reality-TV · Game-Show · Talk-Show**. Label Indonesianya sudah tersedia di `lib/genre.ts` sejak lama, jadi nol yang perlu diterjemahkan ulang. Yang TETAP tak terpetakan tinggal dua: `News` dan `Adult`.

Dua koreksi rancangan yang ikut terbawa, keduanya memperbaiki salah-kamar yang sebelumnya senyap:

- **`Music` dipisah dari `Musical`.** Dua genre IMDb yang berbeda: "Musical" = tokohnya bernyanyi (La La Land), "Music" = film TENTANG musik tanpa harus bernyanyi (Bohemian Rhapsody). Selama Music menumpang di Musical, semua film Music masuk rak yang salah.
- **`Short` sengaja ditaruh PALING BAWAH di `PETA_GENRE`, di bawah `Drama` sekalipun.** Di IMDb "Short" itu penanda DURASI, bukan genre isi, dan hampir selalu berpasangan ("Short, Comedy"). Kalau diprioritaskan, seluruh film pendek menumpuk di satu rak dan penonton kehilangan genre aslinya. Dikunci tes: `tebakKategori("Short, Comedy")` → `Comedy`.

### 5. Dropdown kategori → KOLOM CARI (`PilihKategori.tsx`)

Komponen baru `app/components/admin/PilihKategori.tsx` menggantikan `<select>` di **dua** panel: `PlaylyIsiCepat.tsx` (kotak per-baris **dan** kotak borongan) + `PlaylyVisibilityManager.tsx`.

Pencariannya memanggil `cocokSemuaKata` dari `lib/pencarian.ts` — fungsi yang **sama** dengan kotak cari penonton. Disengaja: kalau kotak ini punya aturan cocok sendiri, dua permukaan cari berperilaku beda dan tak ada error saat keduanya menyimpang. Bisa dicari dua bahasa — ketik "horor" (Indonesia) maupun "hor" (Inggris) sama-sama menemukan `Horror`.

🪤 **Jebakan string kosong yang hampir terlewat.** Nilai `""` punya DUA arti berbeda di panel yang sama, dan keduanya benar: di kotak per-baris = "video ini tanpa kategori", di kotak borongan (`LEWATI`) = "kolom ini jangan diubah". Karena itu komponennya punya prop `teksKosong` — memakai satu teks untuk keduanya akan membuat tombol borongan berbohong tentang apa yang akan terjadi.

⚠️ **Keputusan lama yang sengaja dibalik, dicatat supaya tidak dikira kelalaian.** `PlaylyVisibilityManager.tsx` punya komentar tertulis yang memilih `<select>` bawaan dengan alasan *"daftarnya 8 pilihan tetap, dan di HP select bawaan membuka pemilih layar-penuh yang lebih enak dipakai"*. Alasan pertamanya GUGUR (kini 30 pilihan). Alasan HP-nya **masih benar dan tidak dibantah** — ia kalah karena panel itu dipakai dari desktop (tabel 8 kolom yang mustahil muat di HP). Kalau ternyata dipakai dari HP juga, kembalikan `<select>` **di berkas itu saja**; `PlaylyIsiCepat.tsx` tetap kolom cari. Petunjuknya sudah ditulis di komentar berkasnya.

📌 **`DramaForm.tsx` SENGAJA belum diubah** (masih Radix `Select`). Bukan kelalaian: kategori di sana **wajib diisi** (`Kategori *`), sementara `PilihKategori` selalu menyediakan baris kosong — memasangnya begitu saja akan membuka celah mengosongkan field wajib. Perlu prop "tanpa baris kosong" dulu. Sudah ditawarkan ke owner, menunggu jawaban.

### 6. PREFIX SEARCH di `lib/pencarian.ts` — menyentuh SELURUH situs

Satu baris yang berubah di `cocokSemuaKata`: dari `gabungan.includes(k)` jadi `(" " + gabungan).includes(" " + k)`. Spasi di depan = "harus mengawali sebuah kata".

**Ini bukan perubahan lokal.** Fungsi itu dipakai 6 permukaan sekaligus: katalog drama (`lib/discover.ts`), video Playly (`HasilPlayly.tsx`), saran ketik (`lib/saran-cari.ts`), daftar admin (`useDaftarAdmin.ts`), dan kedua panel Playly.

**Diperiksa, bukan ditebak:** seluruh tes pencarian yang ada memakai kata utuh dari depan, jadi NOL kegagalan produksi lama yang kambuh — "spider man", "transformers last knight", "knight dark", "ceo" semuanya tetap hijau. Harga yang dibayar, dan ini jujur: potongan TENGAH kata berhenti bekerja. Penonton yang cuma ingat "...formers" tidak lagi menemukan "Transformers".

🪤 Ditulis dengan satu spasi di depan, **bukan** `split(" ")` lalu `some()`. Keduanya memberi jawaban sama, tapi fungsi ini dipanggil untuk TIAP judul pada TIAP ketikan huruf — memecah string jadi array di jalur sepanas itu bikin sampah memori sia-sia.

### 7. Tes: 2410 → 2434 (24 tes baru, nol yang dilonggarkan)

Berkas baru `tests/pilih-kategori.test.ts` (17 tes, jsdom) menguji komponen pengganti `<select>`: begitu alat bawaan browser diganti buatan sendiri, SELURUH perilaku yang dulu gratis jadi tanggung jawab kita. Yang dikunci: keyboard (panah/Enter/Escape), klik di luar menutup, daftar kosong tetap bersuara, `disabled` tidak bisa dibuka, dan — paling penting — **klik baris memulangkan nilai Inggris (`Horror`), bukan labelnya (`Horor`)**; kalau yang terkirim label, `parseKategoriVideo` menolaknya dan kategorinya diam-diam jadi kosong.

Di `tests/pencarian.test.ts` ditambah 5 tes prefix search, termasuk satu yang khusus membuktikan **pencarian lama tidak ikut rusak**. Baris pembeda yang paling berguna: `cocokSemuaKata(["orror"], "Horror")` harus `false` — kalau ia hijau, berarti aturannya diam-diam kembali ke `includes` mentah.

Tes yang ekspektasinya berubah, semua karena perilakunya sengaja diubah: `tests/playly-genre.test.ts` kini memeriksa `PilihKategori` (daftar kategorinya pindah ke sana, bukan hilang) + tes baru yang menolak salah satu panel merakit daftar kategori sendiri lagi.


### 8. PUTARAN 3 — genre jadi 67, dan prefix search kolom genre DIPERBAIKI

Owner mengirim gambar berisi daftar **60 genre** ("genre masih belum lengkap coba kamu lihat") + satu keluhan: *"search masih belum pas, saya mau ketika ketik s muncul semua yang berawalan s"*.

**8a. Kenapa hasilnya 67, bukan 60 — dan kenapa itu DISENGAJA.**

🪤 Daftar owner **tidak memuat `Tycoon` dan `Time Travel`**. Keduanya tetap dipertahankan, dan ini bukan kelalaian: diukur dari `GET /api/dramas` produksi 2026-11-13 → **Tycoon dipakai 4 judul, Time Travel 1 judul**. Menghapus nama kategori yang masih dipakai membuat `parseKategoriVideo` menolak nilai tersimpannya, dan kelima judul itu kehilangan kategori **tanpa satu pun pesan error** — hilang dari baris beranda, tak ada yang melapor. Hitungannya: 60 nama owner + 7 yang dipertahankan (Tycoon, Time Travel, Film-Noir, Short, Reality-TV, Game-Show, Talk-Show) = **67**.

📌 `"Historical"` dari daftar owner **tidak** ditambahkan sebagai nama baru — ia sudah ada sebagai `"History"` (ejaan IMDb, dipakai pencocokan otomatis) dengan label "Sejarah". Dua kategori yang artinya sama persis cuma membuat owner ragu harus pilih yang mana.

⚠️ **Konsekuensi yang melekat pada daftar ini, bukan bug:** mayoritas nama baru (Wuxia, Xianxia, Xuanhuan, Isekai, Cultivation, Workplace, Revenge, …) **tidak ada di IMDb**, jadi tombol "Isi otomatis kategori" tak akan pernah mengisinya — harus dipilih tangan. Ini persis trade-off yang disampaikan ke owner di popup putaran 2, dan waktu itu ia memilih jalur IMDb justru untuk menghindarinya. Putaran 3 membalik pilihan itu; owner sudah diberi tahu.

**8b. Prefix search kolom genre: `cocokSemuaKata` → `diawaliKetikan`.**

🪤 **Kesalahan saya di putaran 2, ditemukan owner.** Kolom genre sengaja dibuat memanggil `cocokSemuaKata` — fungsi yang sama dengan kotak cari penonton — dengan alasan konsistensi. Itu keliru: aturan pencarian JUDUL mengizinkan **tiap kata** jadi titik awal, jadi mengetik `s` ikut memunculkan **Talk-Show** dan **Game-Show** (kata keduanya diawali "s", namanya tidak). Benar untuk judul film yang panjang dan diingat sepotong-sepotong; salah untuk nama genre yang pendek dan diketik dari huruf pertama.

Perbaikannya fungsi BARU `diawaliKetikan` di `lib/pencarian.ts`, bersebelahan dengan yang lama. **Keduanya sengaja hidup berdampingan** — bukan satu menggantikan yang lain:
- `cocokSemuaKata` → cari JUDUL FILM. "knight" WAJIB menemukan "The Dark Knight".
- `diawaliKetikan` → pilih NAMA GENRE. "s" hanya yang namanya berawalan s.

Diukur sesudah perbaikan: ketik `s` → 11 hasil, nol di antaranya Talk-Show/Game-Show. Ketik `w` → War, Western, Wuxia, Workplace.

📌 **Yang masih mungkin mengganggu owner, dicatat supaya tidak dikira bug:** ketik `s` juga memunculkan **History**, **Martial Arts**, dan **Espionage** — karena LABEL Indonesia-nya ("Sejarah", "Silat", "Spionase") memang diawali "s". Itu konsekuensi dari fitur cari-dua-bahasa, dan labelnya tampil di samping namanya sehingga alasannya terlihat. Kalau owner mau label Indonesia dikeluarkan dari pencarian, cukup oper satu teks saja ke `diawaliKetikan` di `PilihKategori.tsx` — tapi ia lalu kehilangan kemampuan mengetik "horor" untuk menemukan "Horror".

**8c. Warna: dari daftar manual jadi PALET.**

67 kategori × 2 berkas = 134 entri warna ketikan tangan, dan tiap salah ketik membuat satu kategori diam-diam kehilangan warnanya. Diganti **palet + hash nama**: `PALET` di `lib/genre-accent.ts` dan `PALET_LENCANA` + `warnaKategori()` di `app/admin/constants.ts`.

Tiga lapis, dari paling spesifik: (1) entri manual — warna yang **sudah tayang**, dikunci supaya tidak bergeser; (2) palet, untuk kategori resmi yang belum didata; (3) `FALLBACK` putih, untuk nama yang bukan kategori kita sama sekali. Lapis 3 sengaja dipertahankan: `drama.genre` dari OMDb itu teks bebas ("Steampunk"), dan memberinya warna acak = mengubah tampilan yang tak diminta siapa pun.

🪤 Hash-nya dari **huruf nama**, bukan urutan daftar. Kalau dari urutan, menyisipkan satu kategori di tengah menggeser SEMUA warna sesudahnya — dan tak ada tes yang merah. Dikunci `tests/genre-accent.test.ts` ("warna kategori STABIL" + "warna kategori LAMA tidak ikut bergeser").

`AdminDashboard.tsx` dan `DramaList.tsx` kini memanggil `warnaKategori()`; tanpa itu 37 kategori baru tampil kelabu semua.

**8d. Tes: 2434 → 2444.** Enam tes baru untuk `diawaliKetikan` (termasuk satu yang membandingkannya LANGSUNG dengan `cocokSemuaKata` supaya bedanya tak bisa disalahpahami), dua untuk stabilitas warna, dan dua di `tests/pilih-kategori.test.ts` — satu memakai Talk-Show/Game-Show sebagai patokan justru karena merekalah yang dulu salah muncul, satu lagi menguji SELURUH kategori terhadap aturannya dan menyebut nama yang bocor kalau aturannya dilonggarkan.

Daftar `SENGAJA_TETAP_INGGRIS` di `tests/genre-label.test.ts` bertambah: Melodrama, Gangster, Wuxia, Xianxia, Xuanhuan, Isekai. Empat terakhir istilah drama Asia yang memang tak punya padanan Indonesia — "Wuxia" jadi "Pendekar" malah membuat penggemarnya tak mengenalinya.


### 9. PUTARAN 4 — "yang muncul pun harus ro, dan berlaku di SEMUA search"

Owner mengirim gambar: mengetik `ro` di kolom genre memunculkan **Historical Romance**. Keluhannya tepat — di layar baris itu terbaca diawali "Hi".

**9a. Sebabnya: mencari di teks yang TIDAK TAMPIL.**

Kolom genre mencocokkan dua teks — nama yang tampil besar (`Historical Romance`) DAN label Indonesia kecil di sampingnya (`Romansa Sejarah`). Yang kedua diawali "ro", jadi barisnya lolos. Logikanya bisa dijelaskan, tapi tidak bisa DILIHAT: daftar yang barisnya tak terlihat nyambung dengan ketikan terbaca seperti pencarian rusak.

Perbaikan: `PilihKategori.tsx` kini mencocokkan **hanya `o.utama`** — nama yang benar-benar tampil. Aturannya jadi sesederhana yang terlihat: *apa yang tampil harus diawali apa yang diketik.*

Sesudah: `ro` → Romance, Romantic Comedy, Road Trip. `s` → 8 nama, nol bocor.

⚠️ **Yang hilang, disengaja & sudah disampaikan ke owner:** mengetik `horor` tak lagi menemukan `Horror`; yang menemukan cuma `hor`. Mengetik `silat` tak lagi menemukan `Martial Arts`; yang menemukan `mar`. Label Indonesia tetap DIGAMBAR sebagai keterangan — ia cuma tidak ikut dicari.

**9b. "Berlaku di semua search" — ternyata masalah yang sama ada di CARI FILM, lebih parah.**

Diukur pada katalog produksi 2026-11-13, mengetik `ro` di kotak cari penonton:

| | hasil |
|---|---|
| total yang muncul | **12 judul** |
| judulnya mengandung "ro" | **0** |
| muncul lewat sinopsis/kategori saja | **12** |

Penyebabnya sama persis: `filterAndSortDramas` ikut mencari di `category`, `labelGenre(category)`, dan `synopsis` — **ketiganya tidak tampil di kartu hasil**.

🪤 **Sekaligus menutup ketidakcocokan lama yang belum pernah tercatat:** daftar SARAN saat mengetik (`lib/saran-cari.ts:104`) SELAMA INI cuma mencari judul. Jadi penonton melihat 3 saran, menekan Enter, lalu mendapat 12 hasil yang berbeda — tanpa cara menebak mana yang benar. Sekarang keduanya berdasar yang sama.

Diubah:
- `lib/discover.ts` → `cocokSemuaKata(kataCari, d.title)` saja.
- `app/components/beranda/HasilPlayly.tsx` → `title`, `creator`, `dramaTitle`. Genre + label Indonesianya dibuang; `dramaTitle` DIPERTAHANKAN karena memang tergambar di kartu ("dari: <judul>").

Aturan yang dipakai memilih: **field boleh dicari hanya kalau ia TERGAMBAR di hasilnya**, supaya penonton selalu bisa melihat sendiri kenapa sesuatu muncul.

⚠️ **Yang hilang, dan ini perlu keputusan owner kalau terasa:** mengetik `Aksi` tak lagi memulangkan seluruh film berkategori Action. Penyaring genre TIDAK hilang — ia pindah ke tempat yang memang untuk itu (dropdown Genre di bar penyaring + menu katalog), yang hasilnya terlihat sebagai pilihan aktif alih-alih tebak-tebakan di kotak cari. Komentar lama di `discover.ts` yang sengaja menambahkan `labelGenre` ke pencarian sudah diganti, lengkap dengan alasannya.

📌 **Yang TIDAK diubah, sengaja:** aturan `cocokSemuaKata` ("tiap kata boleh jadi titik awal") tetap dipakai untuk JUDUL. Diukur: kalau judul juga dipaksa "diawali ketikan", mengetik `dark knight` dan `knight` sama-sama jadi **NOL HASIL** — dua kegagalan produksi yang sudah pernah diperbaiki dan dikunci di `tests/pencarian.test.ts`. Permintaan "berlaku di semua search" dipenuhi dengan menyamakan **field mana yang boleh dicari**, bukan dengan menyeragamkan cara mencocokkan judul.

**9c. Tes: 2444 → 2445.** Di `tests/pilih-kategori.test.ts`: satu tes baru memakai **Historical Romance** sebagai patokan (persis baris yang owner tunjuk di gambarnya), dan tes "label Indonesia ikut dicari" DIBALIK jadi menegaskan sebaliknya — lengkap dengan alasan kenapa, supaya sesi berikutnya tidak "memperbaikinya" kembali.


### 10. PUTARAN 5 — "dua search ini belum seragam": SATU aturan untuk seluruh situs

Owner mengirim dua gambar: kotak cari PENONTON (ketik `ha`) dan kotak cari ADMIN di Isi manual (ketik `sp`). Keduanya memunculkan judul yang kata cocoknya ada di **TENGAH** — "Menguasai **Ha**rem Kaisar", "Holiday **Sp**ecial", "The Accidental **Sp**y".

**Keduanya sebenarnya SUDAH memakai aturan yang sama** (`cocokSemuaKata`). Yang owner maksud "belum seragam" adalah: belum seragam dengan **kolom genre** yang baru diperbaiki di putaran 4. Jadi permintaannya satu aturan untuk semuanya.

**10a. Yang berubah.** `saringDenganKetikan` dan `filterAndSortDramas` kini memakai `diawaliKetikan`. Lewat dua fungsi itu, SELURUH permukaan cari ikut berubah sekaligus: kotak cari penonton, daftar saran saat mengetik, video Playly, daftar film di `PlaylyIsiCepat` + `PlaylyVisibilityManager`, dan daftar admin (`useDaftarAdmin`).

Aturannya sekarang satu kalimat: **apa yang TAMPIL harus DIAWALI apa yang DIKETIK.**

Diverifikasi dengan judul PERSIS dari kedua gambar owner — `ha` menyisakan Halloween Ends + Harold; `sp` menyisakan Spirited + Speak No Evil + Spider-Man. Sisanya hilang, termasuk "A Time for Bravery … ITA-**SP**A-ENG" yang dulu lolos lewat potongan kode bahasa di judul.

**10b. 🪤 HARGA YANG DIBAYAR — jangan "perbaiki" tanpa tanya owner.**

Ini **MEMBALIK perbaikan 2026-09-12** yang dulu juga diminta owner. Dua kegagalan ini sengaja dihidupkan kembali:
- `knight` TIDAK lagi menemukan "The Dark Knight"
- `dark knight` TIDAK lagi menemukan "The Dark Knight" (judulnya diawali "The")

Kedua contoh itu **disampaikan ke owner sebagai angka konkret SEBELUM ia memutuskan** (putaran 4), lalu ia tetap meminta penyeragaman di putaran 5. Keputusannya, bukan kelalaian.

📌 `cocokSemuaKata` **sengaja TIDAK dihapus** dari `lib/pencarian.ts`. Ia menganggur, dan itu disengaja: kalau owner kelak merasa pencarian terlalu sempit, yang dikembalikan tinggal fungsi itu di dua tempat (`saringDenganKetikan` + `filterAndSortDramas`). Jangan dibuang sebagai "dead code".

**10c. Tes: 2445 → 2449.** Tujuh tes yang mengunci perilaku lama DIBALIK, masing-masing dengan catatan kenapa — termasuk kalimat tegas bahwa merahnya bukan bug yang perlu diperbaiki. Pola yang dipakai: tiap tes yang dibalik tetap menunjukkan **apa yang masih bekerja** di baris berikutnya (`transformers` tetap menemukan, `the dark` tetap menemukan), supaya pembaca berikutnya tahu batas barunya di mana.

Ditambah satu describe baru **"KESERAGAMAN — semua kotak cari situs memakai SATU aturan"** dengan judul uji disalin persis dari kedua gambar owner. Tes paling berguna di sana: `filterAndSortDramas` (jalur penonton) dan `saringDenganKetikan` (jalur admin) diadu memberi jawaban yang SAMA untuk ketikan yang sama — kalau salah satunya kelak diubah sendirian, baris itu merah.

Tes aksen & spasi-ganda Playly TIDAK dihapus, hanya ketikannya dimulai dari awal judul — yang diuji di sana (perataan "í"→"i", spasi ganda dirapatkan) memang masih berlaku dan masih penting.


### 11. PUTARAN 6 — AUDIT seluruh kotak cari ("telusuri detail lagi semua search harus seragam")

Owner mengirim gambar `/admin/videos/playly#unduhan`: mengetik `du` di kotak cari navbar, tidak terjadi apa-apa.

**11a. Hasil penelusuran — SEMUA kotak cari di aplikasi:**

| # | Kotak cari | Berkas | Status |
|---|---|---|---|
| 1 | Cari film (bar merah beranda) | `beranda/SearchBar.tsx` | ✅ sudah seragam |
| 2 | **Cari film (navbar hitam)** | `TopNav.tsx` | ❌ **tidak punya saran** → diperbaiki |
| 3 | Daftar Drama admin | `admin/DramaList.tsx` | ✅ lewat `useDaftarAdmin` |
| 4 | Link download per video | `admin/PlaylyUnduhanManager.tsx` | ✅ lewat `useDaftarAdmin` |
| 5 | Pilih video Playly | `admin/PlaylyVideoPicker.tsx` | ✅ lewat `useDaftarAdmin` |
| 6 | Isi manual (judul film) | `admin/PlaylyIsiCepat.tsx` | ✅ `saringDenganKetikan` |
| 7 | Daftar video Playly | `admin/PlaylyVisibilityManager.tsx` | ✅ `saringDenganKetikan` |
| 8 | Kolom genre | `admin/PilihKategori.tsx` | ✅ `diawaliKetikan` |

📌 **Koreksi atas dugaan awal saya:** nomor 3–5 sempat terlihat seperti menyaring sendiri karena tidak muncul di `grep` pemakai `lib/pencarian`. Ternyata ketiganya lewat hook `useDaftarAdmin`, yang memanggilnya. Sudah seragam sejak awal — jangan "perbaiki" lagi.

**11b. Yang benar-benar rusak: kotak navbar tidak punya DAFTAR SARAN.**

Kotak itu sebenarnya **berfungsi** — Enter/klik kaca pembesar mengirim ke `/discover`. Yang hilang: dropdown saran. Owner mengetik `du`, tak ada yang muncul, dan wajar menyimpulkan kotaknya mati.

Ini bukan kotak sembarangan: ia **SATU-SATUNYA** kotak cari di `/film`, `/katalog`, `/profile`, dan seluruh panel admin.

**11c. Kenapa tidak bisa sekadar mengoper `indeksSaran` seperti halaman publik.**

Halaman publik merakit indeks di SERVER dari katalog yang memang sudah mereka ambil. `TopNav` dirender dari `app/layout.tsx` — berlaku untuk **semua** halaman. Mengambil katalog di sana berarti panel admin dan halaman error ikut menunggu data yang tak pernah dipakainya.

Jalan keluarnya dua bagian:
- **`app/api/saran/route.ts`** (baru) — memulangkan indeks JADI lewat `rakitIndeksSaran`, perakit yang sama dengan halaman publik, jadi isi saran di navbar dan beranda mustahil berbeda. `revalidate = 60`, gagal-DIAM (`{ok:false, saran:[]}`) karena saran cuma kenyamanan. Terukur: **468 judul, 108 KB**.
- **`TopNav` mengambilnya MALAS** — baru menembak `/api/saran` saat ketikan mencapai `MIN_HURUF_SARAN`, lalu dipakai ulang selama halaman terbuka. Biaya **nol** sampai fiturnya benar-benar dipakai.

**11d. 🪤 Logika saran DIEKSTRAK, bukan disalin — `beranda/useDaftarSaran.ts` (baru).**

Menyalin logika saran (sorotan panah, buka-tutup, Escape, Enter-saat-disorot, klik-di-luar) ke `TopNav` akan melahirkan kembaran ketiga yang pasti menyimpang — persis jenis masalah yang baru dibereskan untuk daftar kategori, dan persis yang owner keluhkan lima putaran ini. Jadi ±40 baris itu dipindah ke hook dan dipakai BERDUA. `SearchBar` ikut dialihkan ke sana; perilakunya tidak berubah, cuma alamat kodenya.

**11e. Tes: 2449 → 2457.** Berkas baru `tests/search-seragam.test.ts` (8 tes) — pagar yang SELAMA INI HILANG, dan ketiadaannya itulah sebab owner harus menemukan ketidakseragaman satu per satu dari layar selama lima putaran. Yang dijaga:
- tiap penyaring memakai `lib/pencarian.ts`, bukan aturan sendiri;
- **tak satu pun** menyaring dengan `toLowerCase().includes()` — bentuk penyimpangan yang paling mungkin muncul saat orang menambah kotak cari baru;
- kedua kotak cari situs memakai `useDaftarSaran` **dan** menggambar `DaftarSaran` yang sama;
- `pilihSaran` hanya dipanggil dari hook, tak boleh dari kotak cari mana pun (tanda ada yang merakit daftarnya sendiri);
- pengambilan indeks di navbar dijaga ambang huruf — pagar BIAYA, supaya ia tak menembak katalog di tiap halaman;
- `lib/discover.ts` tidak boleh kembali memakai `cocokSemuaKata`.


### ✅ SMOKE TEST PRODUKSI — diukur sendiri, bukan ditebak

Deploy Railway mendarat **~90 detik** sesudah push. Diukur di situs SUNGGUHAN (`dramaapp-production-9e88.up.railway.app`):

| Yang diperiksa | Hasil |
|---|---|
| `/api/auth/2fa` & `/api/auth/2fa/setup` | **404** — penanda TERKUAT: rutenya benar-benar lenyap, jadi yang tayang memang versi baru |
| Halaman `/login` | 200, **nol jejak 2FA** di HTML-nya (dicari: `login-2fa`, "Kode 2FA", "authenticator") |
| `/api/saran` (endpoint BARU) | 200, `ok:true`, **553 judul** — lebih banyak dari lokal (468) karena katalog produksi lebih lengkap |
| Delapan alamat | `/` `/beranda` `/film` `/login` `/profile` `/discover` `/api/dramas` `/api/saran` → semua **200** |

⚠️ **Yang BELUM terbukti dan butuh mata manusia:** kolom cari kategori 67 pilihan, daftar saran di navbar, dan perilaku pencarian baru semuanya hanya tergambar SESUDAH diklik/diketik di browser. HTML dari server tidak bisa membuktikannya. Jangan klaim terbukti tanpa itu — langkah kliknya ada di bawah.

---

### Cara owner mencoba sendiri (sesudah di-push & tayang)

1. **2FA hilang:** buka `/profile` → seksi **Keamanan** → harus tinggal kotak ubah password, kartu kuning "Aktifkan 2FA" sudah tidak ada. Login admin juga tidak pernah lagi meminta kode 6 digit.
2. **Kategori jadi KOLOM CARI, isinya 67:** buka panel admin → **Video dari Playly** → **Isi manual** → klik kotak **KATEGORI** di baris film mana pun. Yang muncul bukan lagi dropdown panjang, tapi kotak ketik + daftar. Ketik `hor` → tinggal **Horror**. Ketik `horor` (Indonesia) → juga **Horror**. Kosongkan ketikan → **67 pilihan** lengkap. Panah atas/bawah + Enter juga jalan, Escape menutup.
3. **Bukti Prefix Search bekerja:** di kotak itu ketik `orror` → harus **tidak ada hasil** ("Tidak ada genre yang diawali…"). Lalu ketik `s` → harus muncul Sci-Fi, Sport, Survival, Supernatural, School, Superhero, Slice of Life, Short… dan **TIDAK** ada Talk-Show / Game-Show. Kalau keduanya masih muncul, perbaikan putaran 3 tidak aktif.
4. **Prefix Search di kotak cari penonton:** buka beranda → kotak **"Cari film di DramaKu"** → ketik judul dari DEPAN seperti biasa (hasil sama seperti dulu). Bedanya: mengetik potongan TENGAH kata sekarang tidak memulangkan apa-apa — itu memang yang diminta, bukan bug.
5. **Isi otomatis jauh lebih banyak kena:** tombol **Isi otomatis kategori** sekarang bisa menebak Horror/Drama/Dokumenter/Animasi/Music/Film-Noir yang sebelumnya selalu dilewati. Film yang kategorinya **sudah** diisi tangan tetap tidak ditimpa.

---


## 2026-11-13 (malam) — ✅ RILIS `53fbc5c → a9ae869` TAYANG: empat pekerjaan pemutar sekaligus

Owner memberi izin rilis sesudah memeriksa keempatnya di localhost. **Dual push** `dramaku` →
`origin`, Railway membangun sendiri, **downtime NOL**.

| Commit | Isi | Bukti di PRODUKSI |
|---|---|---|
| `1cbe220` | Volume berdiri jadi **garis geser kapsul** (ganti tombol + / −) | kapsul `x=301..337` utuh di layar 393px; jari: atas 100% / tengah 50% / bawah bisu |
| `754061d` | Tombol **Layar penuh** di baris durasi (ide branch rekan, dibangun ulang) | tombol `x=345..381` utuh di layar |
| `357ba7d` | Menu **Kualitas video** film jadi tangga resolusi | "Auto (1080p) / 1080p HD / 720p HD / 480p" |
| `a9ae869` | **Auto** kembali ke daftar + ikon layar penuh **diseragamkan jadi panah** | Auto tercentang; klik 1080p memindahkan centang |

**Pemantauan saat pergantian versi:** balasan **bukan-200 = NOL** — situs melayani normal selama
Railway mengganti versi. Smoke test sesudah tayang: `/` `/beranda` `/film` `/discover` `/katalog`
`/api/dramas` `/my-list` `/profile` `/feed/<id>` → **9/9 = 200**.

⚠️ **Satu catatan jujur, bukan kerusakan:** `/tonton/1791538930880` **gagal sekali** (habis waktu
30 detik) pada smoke test pertama, lalu **200 dalam 0 detik** pada percobaan ulang. Itu **cold
start** — halaman pertama kali dibangun ulang sesudah deploy. Pola yang sama pernah tercatat pada
rilis `4dde5c0`. Dicatat, bukan dihapus.

🪤 **Alat ukur — jebakan yang menipu saya sendiri di rilis ini.** Pendeteksi "sudah tayang atau
belum" versi pertama memakai `grep -c ... || echo 0` di shell. Saat polanya **tidak** ketemu,
`grep -c` sudah mencetak `0` **lalu** `|| echo 0` mencetak `0` lagi — hasilnya string dua baris
yang tidak sama dengan `"0"`, sehingga perbandingan `[ "$ada" != "0" ]` **selalu benar** dan skrip
melaporkan **"TAYANG" pada percobaan pertama padahal versinya belum berganti**. Nol error. Kalau
saya tidak memeriksa ulang, laporan "sudah tayang" itu akan sampai ke owner sebagai kebohongan yang
tidak disengaja. **Pelajaran: jangan pakai `grep -c` sebagai nilai boolean di shell** — pakai
`node -e` yang mengembalikan satu kata, seperti versi perbaikannya.

**Potret yang disimpan untuk owner** (di `Downloads`, tidak dicommit):
`volume-baru-layar-HP-393px.png` · `pemutar-volume-plus-layar-penuh-393px.png` ·
`kualitas-video-film-1080p.png` · `kualitas-video-dengan-auto.png` ·
`ikon-layar-penuh-panah-drama.png`

---

## 2026-11-13 — ⏸️ Menu "Kualitas video" film jadi 1080p/720p/480p (keputusan owner, UTANG TEKNIS disengaja)

**Permintaan owner:** *"di bagian film kualitas video isinya jangan hanya auto tapi tambahkan
seperti SS1"* — contoh gambarnya daftar **1080p HD / 720p HD / 480p**.

### 🪤 YANG HARUS DIBACA SEBELUM MENYENTUH FITUR INI

**Pilihan di menu itu TIDAK mengganti berkas yang diputar.** Bukan bug, bukan pekerjaan setengah
jadi — **tidak ada berkas lain untuk diganti.** Diukur 2026-11-13 ke `/api/public-video` Playly
untuk **10 film yang sedang tayang**: field `variants` (tempat Playly menyimpan versi
1080p/720p/480p) **KOSONG di 10 dari 10**; yang ada hanya satu `videoUrl` mp4.

Owner diberi tahu akibatnya — penonton yang memilih 480p demi hemat kuota **tetap** mengunduh
berkas penuh — dan **tetap memilih menampilkannya** (dari tiga pilihan yang disajikan). Ini utang
teknis yang disengaja, bukan kelalaian.

**Cara melunasinya** kalau suatu saat Playly mengaktifkan olah-ulang video: `variants` akan terisi
alamat per kualitas → ambil daftarnya dari sana, ganti `src` video saat dipilih, kembalikan
`currentTime` supaya penonton tidak terlempar ke awal. Bentuk keluaran `lib/kualitas-pemutar.ts`
sudah disiapkan sama, jadi yang berubah cuma sumber daftarnya.

**Dua pagar yang menjaga ini tidak jadi bohong penuh:**
1. Daftar **tidak pernah** menawarkan angka di ATAS resolusi berkasnya. Film 720p menampilkan
   720p/480p/360p — menjanjikan "1080p" pada berkas 720p adalah janji yang bahkan secara teori tak
   bisa ditepati; angka yang sama atau lebih rendah masih mungkin ditepati nanti.
2. Catatan di bawah daftar menyebut apa adanya: *"Sumber film ini satu berkas, jadi pilihan di atas
   tidak mengubah ukuran datanya."* ⚠️ Kalau owner minta catatan ini dihapus, hapus **catatannya**
   saja — jangan ikut menghapus pagar nomor 1.

### 🪤 Kelas kualitas TIDAK boleh dihitung dari tinggi saja

Film bioskop dipotong jadi layar lebar. Diukur dari berkas sungguhan:

```
Sentimental Value    1916x1036   -> kelas 1080p  (tinggi saja: salah jadi "720p")
An Alien Asked Me…   1920x1080   -> 1080p
Bolehkah Sekali Saja 1280x720    -> 720p
Ayo Balikan          1280x720    -> 720p
The Crow             1280x688    -> kelas 720p   (tinggi saja: salah jadi "480p")
```

Yang dipakai **tinggi efektif**: `max(tinggi, lebar × 9/16)`, toleransi 5%. Salah di sini tidak
memunculkan error apa pun — cuma angka keliru di layar penonton.

**Berkas:** `lib/kualitas-pemutar.ts` (aturan murni) · `app/components/player/PlayerMenu.tsx`
(`OpsiMenu` dapat `lencana` → badge HD) · `app/components/player/PlaylyPlayer.tsx` (membaca
`videoWidth`/`videoHeight` saat metadata siap).

**Bukti:** `npm run gerbang` **LOLOS 5/5** — **170 berkas / 2401 tes hijau**. Diukur juga di Chrome
pada halaman `/tonton` yang betul-betul jalan: film 1916×1036 → "1080p HD / 720p HD / 480p" dengan
1080p tercentang; film 1280×720 → "720p HD / 480p / 360p"; centang berpindah saat baris lain
diklik.

💡 **Pemutar film JALAN di localhost** (ini mengoreksi anggapan lama "video tidak bisa dicoba di
lokal"): `/tonton/<videoId>` memuat mp4 langsung dari penyimpanan Playly dan berhasil diputar dari
mesin ini. Yang memang kosong di lokal cuma **daftar** film di `/film`, karena katalog Playly
sekarang menuntut kunci API.

---

## 2026-11-13 — ✅ KEPUTUSAN OWNER: branch rekan TIDAK ditarik utuh, hanya tombol Layar penuh (`754061d`)

**Permintaan owner:** *"sekarang kamu tarik branch rekan saya"*. Disajikan tiga pilihan beserta
akibatnya, owner memilih **"Ambil tombol Layar penuh saja"**. Ini menjawab keputusan nomor 1 yang
sejak 2026-11-12 tercatat menggantung di kepala berkas ini — **bahasan itu sekarang TUTUP.**

**Kenapa tidak di-`merge` (ini bagian yang penting untuk sesi berikutnya).** Branch
`feat/link-unduhan-provider-kualitas` di repo cermin `dramaku` tertinggal **275 commit** dari
`main`. Isinya 4 commit:

| Commit branch | Isi | Kenyataan di produksi |
|---|---|---|
| `01a48b0` | Play di tengah + ketuk 2× maju/mundur 10 detik | **Sudah ada** sebagai `6b65e0a` |
| `ceac484` | Rail ikut sembunyi + tombol Volume | **Sudah ada** sebagai `315de5a` |
| `bde27ee` | Volume + Layar penuh, rail di tengah | **Bentrok di 8 berkas** |
| `766051f` | Laporan serah-terima rekan | Dokumen, bukan kode |

Menarik `bde27ee` utuh akan **membatalkan tiga keputusan owner yang sudah tayang**: kapsul geser
volume (disetujui owner hari ini juga), tombol **Eps** di baris paling bawah, dan rail ikon kanan
**36px**. Rekan sendiri tidak menyarankannya (pilihan C di laporannya,
`docs/serah-terima/2026-11-12-laporan-tarik-branch-pemutar.md` di branch itu). Jadi yang diambil
hanya **ide** tombol layar penuh, ditulis ulang di atas `main` terbaru → nol bentrok, nol
kemunduran.

**Yang dipasang:** tombol layar penuh 36px di ujung kanan baris durasi, sesudah tombol volume.
Memakai `toggleFullscreen` yang **sama** dengan menu gerigi — satu fungsi, dua pintu, jadi keduanya
mustahil menyimpang perilaku. Baris "Layar penuh" di menu gerigi **sengaja tidak dihapus**:
fungsinya sama tapi keduanya tak pernah terlihat bersamaan (menu harus dibuka dulu), dan
membuangnya = mengubah fitur lama yang masih dipakai.

**Diukur di Chrome headless, layar 393px, halaman `/feed` sungguhan:**

```
tombol layar penuh  x=345..381   -> utuh di dalam layar
kapsul volume       x=301..337   -> utuh (bergeser ke kiri, tetap aman)
garis geser         lebar 216px  -> masih lega, ketukan tidak melompat
geser volume        atas 100% / tengah 50% / bawah bisu  (tidak berubah)
```

🎁 **Efek samping yang menguntungkan:** karena kapsul volume bergeser ke kiri, ia **tidak lagi
menutupi** label "Simpan"/"Bagikan" di rail kanan — cacat kecil yang dicatat jujur di seksi
sebelumnya hari ini hilang dengan sendirinya.

**Bukti:** `npm run gerbang` **LOLOS 5/5** — build exit 0, tsc exit 0, **169 berkas / 2389 tes
hijau**, nol berkas rahasia. Tes baru `tests/pemutar-layar-penuh.test.ts` (6 tes).

**📨 Yang perlu owner sampaikan ke rekan (1 kalimat, supaya dia tidak mengerjakan ulang):** branch
`feat/link-unduhan-provider-kualitas` **tidak akan ditarik**; tombol layar penuhnya sudah dipasang
di atas `main`, dan ide rail-di-tengah + gerigi `top-6` **tidak dipakai** karena rail 36px adalah
keputusan owner. Branch itu boleh ditutup.

---

## 2026-11-13 — ✅ `1cbe220` TAYANG: volume berdiri jadi garis geser kapsul

**Permintaan owner (putaran KETIGA untuk kontrol yang sama):** *"perbaiki volume berdiri jangan
seperti itu, jadikan seperti SS 2"* — dikirim bersama dua tangkapan layar: SS1 = keadaan sekarang
di HP (kotak hitam berisi tombol `+`, tulisan `100%`, tombol `−`), SS2 = bentuk yang diinginkan
(kapsul hitam ramping berisi garis tegak kuning + bulatan penggeser).

**Yang diganti:** dua tombol `+` / `−` beserta angka persennya (`2ad015b`, dipasang pagi ini) →
SATU garis geser tegak. **Yang TIDAK dikembalikan: rotasi.** Tegaknya sekarang karena memang
DIGAMBAR tegak (tinggi 96px > lebar 6px), bukan karena `-rotate-90` — itu jebakan yang melempar
garis volume ke `x=391` pada layar 393px kemarin. Penjaganya di tes tetap berdiri, jadi kelas
kesalahan itu tidak bisa kembali diam-diam.

**Diukur di browser SUNGGUHAN** (Chrome headless + DevTools Protocol, layar 393px = iPhone 14 Pro,
halaman `/feed` yang betul-betul jalan — bukan jsdom, yang tidak menghitung tata letak sama sekali):

```
kapsul   x=345..381  (lebar 36, tinggi 120)   -> utuh di dalam layar 393px
jalur    x=349..377  (lebar 28, tinggi  96)   -> utuh di dalam layar
jari di ujung atas    -> 100%
jari di tengah        ->  50%
jari di ujung bawah   ->   0%  + ikon berubah jadi speaker-dicoret
elemen diputar: 0        ikon speaker: 1
```

**Tiga hal yang TIDAK kelihatan dari tampilannya tapi menentukan ia terasa rusak atau tidak:**

1. **`touch-none` pada jalur geser.** Feed berpindah episode lewat gulir-sentuh ASLI browser
   (`snap-y snap-mandatory overflow-y-scroll`, `FeedPlayer.tsx:645`). Tanpa `touch-action: none`,
   jari yang menarik volume ke atas ikut menggulir feed — penonton melompat ke episode berikutnya
   padahal cuma mau mengeraskan suara. Nol error, dan mustahil tertangkap di desktop.
2. **Zona jepit 4% di dua ujung.** Pengukuran pertama memperlihatkan jempol yang mentok di tepi
   kapsul mendarat ~2px dari ujung jalur = **98% / 2%**. Yang 2% itu praktis diam TAPI ikon speaker
   tetap menyala, jadi penonton yang mau membisukan mengira kontrolnya rusak. Sesudah dijepit:
   tepat 100% / bisu.
3. **Pointer capture + penanda `menggeser`.** Jari boleh keluar dari kapsul yang ramping ini tanpa
   geserannya putus di tengah jalan, dan kursor yang cuma LEWAT (tanpa ditekan) tidak ikut mengubah
   volume.

Papan ketik ikut dilayani (panah atas/bawah 10%, Home/End) dan `role="slider"` memakai
`aria-valuetext` "Bisu" — di pembaca layar "0%" dan "Bisu" terdengar sama saja padahal hanya satu
yang menjelaskan.

**Bukti:** `npm run gerbang` **LOLOS 5/5** — build exit 0, tsc exit 0, **168 berkas / 2383 tes
hijau**, nol berkas rahasia di antrean. Tes volume naik jadi **23**, dengan penjaga baru untuk zona
jepit, `touch-none`, arah geser (gampang terbalik: koordinat layar tumbuh ke bawah sementara volume
tumbuh ke atas), dan **bentuknya sendiri** — kalau tombol `+` / `−` kembali, tesnya merah.

**✅ Status: TAYANG** (rilis `53fbc5c → a9ae869`, downtime nol). Saat seksi ini ditulis ia masih menunggu izin; `git push origin main` = TOMBOL
RILIS dan izinnya milik owner. Owner menguji di situs sungguhan, jadi ia baru bisa melihat bentuk
barunya sesudah push.

**Catatan jujur, bukan cacat baru:** kapsul volume berdiri di jalur rail ikon kanan, jadi label
**Simpan** dan **Bagikan** di belakangnya tertutup sebagian selama panel terbuka (ujung hurufnya
mengintip di sisi kanan kapsul). Perilaku ini sama persis dengan versi tombol `+` / `−` kemarin —
panelnya malah lebih ramping sekarang (36px, dulu 48px). Dicatat supaya tidak dikira kemunduran
baru kalau nanti terlihat di tangkapan layar.

**Alat ukurnya:** skrip Chrome headless sesi ini ada di folder scratchpad (tidak dicommit). Pola
intinya: `Emulation.setDeviceMetricsOverride` 393×852 + `setTouchEmulationEnabled` → tunggu
KONDISI (bukan tunggu waktu) → **ketuk tengah layar dulu** supaya kontrol muncul (kontrol memudar
sendiri 3,5 detik dan panel volume menolak terbuka saat memudar — itu disengaja) → baru ketuk
tombol volumenya → `Input.dispatchTouchEvent` untuk menggeser → `Page.captureScreenshot` untuk
diperiksa mata.

---

## 2026-11-13 — ✅ `2ad015b` TAYANG: tombol + / − menggantikan garis volume yang keluar layar di HP

**Keluhan owner (2026-11-12):** *"kenapa itu jadi terpisah kamu satukan saja tombol menaikan volume
nya karena di persi HP tidak terlihat tombol menaikan nya"*.

**🪤 AKAR MASALAH — DIUKUR, BUKAN DITEBAK.** Chrome headless + DevTools Protocol, layar 393px
(iPhone 14 Pro), situs produksi:

```
garis volume berada di x=391, lebar 16px
lebar layar                 393px
-> praktis SELURUHNYA di luar layar, tersisa ~2px
```

Sebabnya **`transform` tidak mengubah ruang yang DIPESAN elemen**. Kotak asli
`<input type="range">` selebar 96px, wadahnya 24px, jadi kotak itu meluber ~48px ke kanan **lalu**
diputar `-rotate-90` — pusat hasil putarannya ikut terlempar sejauh itu. Di layar lebar gejalanya
cuma "garisnya agak misah dari kotaknya" (yang owner tandai merah di tangkapan layarnya); di HP ia
hilang dari layar.

⭐ **ATURAN: kelas kesalahan ini MUSTAHIL tertangkap tes jsdom** — jsdom tidak menghitung tata letak
sama sekali (semua `getBoundingClientRect` = 0). 17 tes volume hijau sementara tombolnya ada di luar
layar. Pertanyaan "apakah ini terlihat & bisa disentuh di HP" HANYA bisa dijawab browser sungguhan.

**Perbaikan:** garis geser diganti **dua tombol 40×40px (+ / −)** dengan angka persen di antaranya ·
ikon speaker **kedua** di dalam panel dibuang (dua ikon di satu layar = "terpisah") · panel
dirapatkan ke tepi **kanan** tombolnya (`right-0`), bukan dipusatkan · latar dipekatkan
`bg-black/95 + backdrop-blur`.

🪤 Latar pekat itu temuan dari **POTRET**, bukan angka: dengan `/85`, tulisan "Simpan"/"Bagikan"
dari rail di belakangnya **menembus ke tengah tombol + dan −**. Nol pengukuran yang menangkapnya.

**Hasil sesudah perbaikan, diukur ulang di layar yang sama (produksi):**
`panel x=333..381 (lebar 48px) → utuh di dalam layar 393px` · `tombol naik/turun 40×40px, terlihat,
tidak di luar layar` · `jumlah ikon speaker: 1` · `jarak panel ke tombolnya: 3px`.
Potret: `C:\Users\user18\Downloads\pemutar-volume-PRODUKSI.png`.

**Bukti rilis:** `npm run gerbang` **LOLOS 5/5** (build exit 0 · tsc exit 0 · **168 berkas / 2377
tes** · nol berkas rahasia). Push `dramaku` → `origin`, keduanya `aa0ebff..2ad015b`. Tayang di
putaran ke-4 pemantau (±1 menit).

### Tiga jebakan ALAT UKUR yang menipu sesi ini — catat baik-baik

1. 🪤 **Chrome yang membuka halaman dev lewat `127.0.0.1` (bukan `localhost`) kena 403 pada aset
   `/_next/`, sehingga React TIDAK PERNAH terpasang.** Halaman tergambar normal, semua tombol mati,
   **nol pesan error**. Dua putaran pengukuran saya tidak sah karena ini. Penyebabnya
   `allowedDevOrigins` Next 16. **Selalu pakai `localhost` untuk mengukur dev.**
2. 🪤 **Menunggu dengan jeda tetap (`sleep 9000`) bukan pengukuran.** Tombol yang sudah tergambar
   (HTML dari server) belum tentu sudah dipasangi penangan klik. Skrip ukur sekarang MENUNGGU
   KONDISI: `Object.keys(el).some(k => k.startsWith("__react"))`, dan mencetak
   "React siap menerima klik? YA/TIDAK" supaya hasil yang tidak sah ketahuan.
3. 🪤 **Hampir salah melaporkan gangguan video.** Potret produksi memperlihatkan "Video sedang tidak
   bisa diputar", dan `/api/video-url` sempat memberi host tunnel yang **ENOTFOUND** di resolver
   publik. Diukur ulang beberapa menit kemudian: dokumen `videobase` ternyata baru saja diperbarui
   **oleh agent**, endpoint memberi host baru, dan host itu menjawab **206 `video/mp4` dalam 1,08
   detik**. Jadi itu jendela waktu pergantian alamat tunnel PC backup — **bukan gangguan**. Saudara
   dekat pelajaran 2026-11-10; bedanya di sini `Cache-Control: no-store`, jadi bukan cache CDN
   melainkan pergantian alamat yang memang sedang berlangsung.

### Catatan: Supabase sempat MATI TOTAL 2026-11-12 sore, pulih sendiri

Owner melaporkan localhost error. Kode errornya spesifik: **PGRST002 "Could not query the database
for the schema cache"** — lapisan API Supabase hidup, **database di belakangnya tidak bisa
dihubungi**. Terukur: REST tanpa kunci **401 dalam 40ms** (gerbang hidup) · REST dengan kunci
**timeout 25 detik** · lima dokumen **503** · `auth/v1/health` **200 tapi 18,3 detik**. Produksi
ikut terdampak: `/api/dramas` & `/feed/<id>` **500**, sementara `/` `/beranda` `/film` tetap 200
dari cache. **2026-11-13 pagi sudah pulih sendiri** (6/6 berhasil, 22–94ms).

⭐ **KOREKSI untuk catatan 2026-11-11 saya sendiri:** waktu itu error Supabase yang sama saya
simpulkan "kemungkinan besar karena beban mesin dari build+tes yang saya jalankan". Pengukuran
2026-11-12 menunjukkan **Supabase sendiri bisa 503 dan menggantung tanpa beban apa pun dari kita**.
Kesimpulan lama itu kemungkinan salah; dugaan owner (*"lokalhost pun lagi error"*) lebih tepat.

💡 **Cara menghidupkan localhost saat database mati** (dipakai 2026-11-12, berhasil): jalankan dev
dengan KEDUA env Supabase dikosongkan —
`SUPABASE_URL= SUPABASE_SERVICE_ROLE_KEY= SUPABASE_KEY= NEXT_PUBLIC_SUPABASE_URL= npx next dev -p 3088`
— seluruh lib jatuh ke berkas JSON di `data/` (42 judul). Jalur ini memang disediakan
`periksaSetelanSupabase`: kedua env kosong di DEV = sah. ⚠️ Yang disimpan dari mode ini **tidak**
masuk database produksi.

**Masih terbuka (ditawarkan ke owner, belum dikerjakan):** jaring pengaman supaya `/feed/<id>` tetap
melayani dari salinan terakhir saat database menggantung, alih-alih melempar 500 ke penonton. Pola
ini sudah ada untuk data Playly (`playly:cadangan`), belum untuk jalur drama.

---

## 2026-11-12 — ✅ `4fc033c` TAYANG: Eps turun ke bawah + Volume pindah ke samping durasi

**Permintaan owner (dua tangkapan layar pemutar):** *"1 episode pindahkan ke bawah · 2 volume
pindahkan ke samping durasi dan ketika di klik volumenya ke atas"*.

**Yang berubah bagi penonton:**
- Tombol **"Eps n / N"** tidak lagi menempel di bawah judul — kini **baris paling bawah**, di bawah
  garis geser + angka durasi.
- Tombol **volume** pindah dari rail ikon kanan ke **sebelah angka durasi**. Diketuk → garis
  pengaturnya berdiri **TEGAK KE ATAS** (bukan mendatar ke kiri seperti versi rail).
- Rail kanan kini: poster · Suka · Komen · Simpan · Bagikan (+ Unduh bila ada) — **tanpa volume**.

**Keputusan yang diambil sendiri (owner boleh membalik):** angka persen ("100%") tidak lagi tampil
di baris bawah — baris itu sudah berisi garis geser + durasi, dan menambah teks di sana
memadatkannya. Persennya muncul **di dalam panel** saat ikonnya diketuk.

**🪤 JEBATAN YANG DITUTUP DULUAN (pre-mortem, bukan sesudah kejadian):** panel bawah pemutar
memasang `pointer-events-none` **permanen** di pembungkus terluarnya supaya ketukan di area kosong
tembus ke video. Anak yang tidak menyalakan `pointer-events-auto` sendiri jadi tombol yang
**terlihat normal tapi tidak bisa diklik** — nol error, gejalanya cuma "kok tidak ngapa-ngapain".
Itu persis jebakan yang sudah tercatat untuk tombol Eps 2026-11-02; tombol volume baru ini melewati
pintu yang sama, jadi penjaganya dipasang sekalian.

**Putaran kedua (owner, hari yang sama): rail diperkecil & dirapatkan.**
*"untuk komen dan yang lainnya bisa di perkecil lalu di dekatkan jadi tidak terlalu tinggi"*.
Kotak sentuh 44px -> **36px**, ikon 24px -> **20px**, jarak antar ikon 16px -> **8px**, label 10px
-> **9px + leading-none**. Perkiraan dari angka di kode (bukan diukur di browser): rail turun dari
±421px jadi ±311px, sekitar **seperempat lebih pendek**.

⚠️ **36px ADA DI BAWAH ambang sentuh nyaman 44px — itu pertukaran yang DIPILIH owner, bukan
kelalaian.** Batas bawahnya dikunci tes: di bawah ±32px jempol mulai sering meleset, dan "Suka"
yang meleset ke "Bagikan" membuka panel berbagi tanpa diminta.

🪤 **Screenshot owner pada putaran kedua masih memperlihatkan volume DI RAIL** — itu halaman yang
belum di-refresh, bukan perubahan yang gagal. Dibuktikan dengan menghitung dari HTML yang
benar-benar dikirim server: **tepat 1** tombol `aria-label="Volume"`, posisinya SESUDAH garis
geser (panel bawah), dan nol label persen di area rail.

**Berkas:**
- `app/components/player/VolumeControl.tsx` — ditulis ulang: ikon ringkas + panel tegak ke atas.
  Garis tegaknya memakai `-rotate-90` DENGAN pembungkus berukuran tetap (elemen yang diputar tetap
  memakan kotak aslinya; tanpa pembungkus, panelnya menyusut setipis garis). `appearance:
  slider-vertical` sengaja TIDAK dipakai — sudah tak didukung browser modern dan gagal DIAM.
- `app/components/player/PlayerControls.tsx` — tombol Eps turun ke bawah baris geser; prop `sound?`
  baru menggambar tombol volume di samping durasi.
- `app/components/ActionRail.tsx` — prop `sound` + import VolumeControl DIBUANG.
- `app/components/FeedPlayer.tsx` — `sound` dioper ke PlayerControls, bukan lagi ke ActionRail.

**Bukti (dijalankan, bukan dibaca):**
- `npm test` → **168 berkas / 2371 tes hijau** · `npx tsc --noEmit` **exit 0** · `npm run build`
  **exit 0**.
- Tes baru `tests/pemutar-eps-volume.test.ts` (12 tes) + `tests/action-rail-tampil.test.ts` ditulis
  ulang jadi penjaga ARAH SEBALIKNYA (rail tidak boleh menggambar volume lagi — tepat satu pintu).
- `tests/posisi-teks-pemutar.test.ts` yang lama **tetap hijau**: keputusan owner 2026-11-02 (judul
  memudar, subtitle tidak boleh masuk blok kontrol, area sentuh 44px, seekBarRef di garisnya) tidak
  ada yang dilanggar.
- **Diuji-balik 3 titik, semuanya merah:** tombol volume tanpa `pointer-events-auto` · panel volume
  membuka ke bawah (`top-full`) · tombol Eps dikembalikan ke atas garis geser.
- Halaman sungguhan di `localhost:3088/feed/napi-baru-jurus-master-menggemparkan-dunia` → **200**,
  dan di HTML-nya urutan terukur: garis geser (21686) → volume (22275) → Eps (23630).

**✅ TERBUKTI TAYANG** (±1 menit sesudah push, percobaan ke-3). Smoke test memeriksa **ISI**,
bukan cuma HTTP 200 — delapan hal diukur dari HTML yang benar-benar dilayani produksi:
tombol volume **tepat 1** · volume **sesudah** garis geser (panel bawah) · Eps **sesudah** garis
geser (baris paling bawah) · rail `h-9 w-9` · **nol** sisa `h-11 w-11` · jarak `gap-2` · label
`text-[9px]` · volume **tidak lagi** di area rail. Halaman lain ikut sehat: `/` `/beranda`
`/film` `/api/dramas` semuanya **200**.

⚠️ **Server dev mati sendiri saat `npm run build` dijalankan** (build menulis ke `.next` yang sedang
dipakai `next dev`). Dinyalakan ulang dengan `npx next dev -p 3088`. Ini sisi lain dari pelajaran
2026-11-11: build/tes berat dan server dev tidak bisa hidup berdampingan di mesin ini.

---

## 2026-11-11 (ke-3) — 🆕 "Isi manual": lengkapi data BANYAK film sekali jalan (✅ **TAYANG** `56d174c`, dirilis 2026-11-12)

> ✅ **TAYANG 2026-11-12** bersama fitur rekan (rail ikon + Volume) dalam satu rilis
> `ac24fd8` → `91c9396`. Gerbang hijau (2359 tes). Bukti terkuat dari situs sungguhan:
> `POST /api/admin/playly/massal` berubah **404 → 401** — rutenya baru ada sesudah deploy, dan
> penjaga adminnya bekerja. Rincian + tabel smoke test: `antrean-deploy.md` seksi 2026-11-12.

**Permintaan owner (apa adanya):** *"sebagian film kan tidak ada di imdb dan saya harus isi manual
contohnya kualitas, rating dll, kalau diisi satu persatu akan makan waktu bisa kamu buatkan agar
saya bisa mengisinya sekali jalan agar tidak perlu isi persatu film"*.

**Keputusan owner lewat popup (2026-11-11):** bentuk = **KEDUANYA** (centang-banyak → terapkan satu
nilai, DITAMBAH ketik-semua → Simpan sekali) · cakupan = **6 kolom** (Jenis · Kategori · Kualitas ·
Rating · Tahun · Durasi).

**Yang berubah bagi owner:** panel baru berisi satu tabel — kotak centang + judul + enam kotak
isian. Bawaannya hanya menampilkan film yang **datanya belum lengkap**. Tabel IMDb yang lama
**tidak disentuh sama sekali**.

**⚠️ PINTU MASUKNYA BUKAN DI SIDEBAR (dikoreksi 2026-11-12).** Versi pertama memasang baris menu
**"Isi cepat"** di grup *Video Playly*; owner memintanya dipindah di hari yang sama: *"kamu
pindahkan isi cepat ke filter yang ada di imdb biar lebih rapi tapi judulnya jangan isi cepat kamu
ganti dengan yang lebih enak"*. Sekarang pintunya **tombol "Isi manual"** yang duduk sebaris dengan
saringan IMDb — sesudah `Belum ada IMDb`, sebelum kotak cari. Alamatnya **tetap**
`/admin/videos/playly#isi-cepat`: hash itu sudah tertanam di bookmark dan di kunci localStorage
`dramaku:isi-cepat:draft` yang menyimpan isian belum tersimpan, jadi menggantinya membuang draft
admin diam-diam.

Tiga hal yang mudah dikira bug kalau tidak tahu:
- **sidebar tidak lagi punya baris "Isi cepat"** — itu disengaja, bukan hilang;
- saat panel itu terbuka, yang menyala di sidebar adalah **IMDb** (lewat `menuBagianPlayly`).
  Tanpa itu seluruh sidebar padam dan penanda posisi hilang — nol error;
- tombolnya **sengaja tidak berbentuk pil** seperti tiga saringan di kirinya: ketiganya
  mempersempit daftar di halaman yang sama, yang ini **berpindah panel**.

Penjaga lama "tiap bagian wajib punya menu di sidebar" (`tests/bagian-playly.test.ts`) tidak
dihapus, hanya diperlebar jadi **"tepat satu pintu, di sidebar ATAU di dalam panel"** — jadi
menambahkannya kembali ke sidebar tanpa membuang tombolnya akan **MERAH**, bukan diam.

**Kenapa layar sendiri, bukan menumpang tabel IMDb:** tabel itu sudah 7 kolom dan lebarnya sudah
mepet — catatan ukuran di `KOLOM_BARIS` (`PlaylyVisibilityManager.tsx`) mencatat judul film cuma
kebagian ±124px. Menambah centang + Tahun + Durasi ke sana menyisakan beberapa huruf untuk judul,
keluhan yang sudah pernah owner sampaikan 2026-11-06.

**🪤 DUA JEBAKAN YANG DITUTUP — keduanya kerusakan SENYAP, bukan "lambat":**

1. **Rate-limit.** `guardMutation` membatasi **60 permintaan/menit per endpoint per IP**. Mengisi 100
   film lewat jalur satuan = ±400 permintaan → **429 di tengah jalan**, sebagian tersimpan sebagian
   tidak, dan layar tidak punya cara menyatukan keadaan itu kembali.
2. **Lost update.** Tiap `setPlaylyVideo*` di `lib/store.ts` membaca **seluruh** dokumen lalu
   menulisnya utuh. Puluhan tulisan beruntun = tulisan belakangan **menimpa** yang duluan, nol error.

Penutupnya: **satu endpoint baru** `POST /api/admin/playly/massal` — baca kelima dokumen sekali,
terapkan semua perubahan di memori, tulis sekali **hanya** ke dokumen yang isinya benar-benar
berubah.

**🪤 BEDA SENGAJA DARI JALUR SATUAN (jangan "diseragamkan" nanti):** di endpoint satuan, nilai yang
tak terbaca penyaring berarti *"kosongkan, kembali ke otomatis"* — aman karena orangnya sedang
memandangi kotak itu. Di jalur massal 40 baris dikirim sekaligus, jadi itu berarti **menghapus
diam-diam nilai yang sudah benar**. Di sini kotak KOSONG (= kembali ke otomatis) dibedakan dari
kotak BERISI TAPI TAK TERBACA (= ditolak, dilaporkan balik, kotaknya ditandai merah di layar).

**Pre-mortem yang masuk ke rancangan** ("semua jadi tapi NOL guna — kenapa?"): owner mengisi 40 film
lalu ketikannya hilang. Penangkalnya: (a) peringatan `beforeunload` saat ada isian belum tersimpan;
(b) panel disembunyikan—bukan dilepas—saat pindah menu (dijamin `PlaylyBagianAktif`); (c) simpan
gagal → **draft TIDAK dihapus**, isian tetap di layar; (d) balasan server menyebut angka pasti
berapa film berubah.

**Berkas:**
- `lib/isian-massal-video.ts` (BARU) — penyaringan kiriman + penerapan ke 5 peta + penilaian
  kelengkapan. Fungsi murni semua.
- `lib/store.ts` — `simpanIsianMassalPlayly()` (satu baca, satu tulis per dokumen).
- `app/api/admin/playly/massal/route.ts` (BARU).
- `app/components/admin/PlaylyIsiCepat.tsx` (BARU) — panelnya.
- `lib/bagian-playly.ts`, `app/components/admin/AdminSidebar.tsx`,
  `app/components/admin/PlaylyBagianAktif.tsx`, `app/admin/videos/playly/page.tsx` — mendaftarkan
  bagian + menu barunya.

**Bukti (dijalankan, bukan dibaca):**
- `npm run build` → **exit 0**, dan `/api/admin/playly/massal` terdaftar di daftar route build.
- `npx tsc --noEmit` → **exit 0**.
- `npm test` → **167 berkas / 2354 tes, semua hijau**.
- Tes baru: `tests/isian-massal-video.test.ts` (22) · `tests/admin-playly-massal-route.test.ts` (12)
  · `tests/isi-cepat-panel.test.ts` (10). `tests/bagian-playly.test.ts` diperluas.
- **Diuji-balik 6 titik, semuanya merah** saat dirusak: pembedaan kosong-vs-ngawur · hapus kunci saat
  dikosongkan · laporan dokumen-berubah · nama dokumen kategori tertukar · tulis-semua-dokumen ·
  draft dibuang saat simpan gagal. Plus pemetaan prop panel.

**⚠️ CATATAN JUJUR 1 — tes rapuh yang BUKAN dari kerja ini.**
`tests/jeda-koin-iklan.test.ts > "6 route koin + 3 route iklan membalas 404"` **gagal timeout 5000ms**
pada putaran suite PERTAMA, lalu **hijau** sendirian (2,5 detik) dan **hijau** pada putaran suite
kedua. Polanya sama persis dengan kerapuhan waktu yang sudah tercatat 2026-11-10 (mesin kerja =
RDP bersama puluhan penyewa). Tesnya mengimpor 9 route dalam satu `it` ber-timeout bawaan 5 detik.
**Belum diperbaiki** — di luar cakupan permintaan ini, tapi pantas dijadwalkan: gerbang pra-rilis
bisa berhenti di berkas yang tak ada hubungannya dengan perubahan yang sedang diuji.

**⚠️ CATATAN JUJUR 2 — gerbang belum dijalankan dalam bentuk penuhnya.**
`npm run gerbang` dimulai dengan `rm -rf .next`, dan saat kerja ini selesai ada **`next dev -p 3088`
yang sedang berjalan** memakai folder itu. Ketiga pemeriksaan intinya (build → tsc → test) tetap
dijalankan berurutan dan semuanya lolos, tapi **tanpa `.next` dibersihkan lebih dulu**. Sebelum
push ke `origin main`: hentikan server dev itu lalu jalankan `npm run gerbang` apa adanya.

**Belum dikerjakan (sengaja):** poster & sinopsis manual untuk film tanpa IMDb (butuh unggah gambar
— cakupan baru) · audit-trail per perubahan (dokumen `playly:*` lama pun belum punya) · undo sesudah
tersimpan (pembatalnya = mengosongkan kotak, sama seperti kolom yang sudah ada).

**Rencana lengkapnya:** `docs/lintasai/rencana/2026-11-11-isi-massal-data-video.md`.

### Pemakaian pertama owner (2026-11-11, sore) — panel JALAN, tapi isian sempat hilang

**Yang berhasil:** panel tergambar benar di `localhost:3088` — 316 film "belum lengkap" dari 399,
kotak kuning muncul saat diketik, pratinjau "Durasi = 1 jam 47 menit" bekerja, bar "4 isian di 2
film belum tersimpan" menahan isian.

**Yang gagal:** halaman melempar layar merah `Supabase tidak menjawab setelah 2 percobaan
(TimeoutError)` dari `lib/supabase.ts:219` `ambilBaca`, dan **4 isian owner ikut hilang**. Diperiksa
langsung ke database: ketiga film di layar (`L'Été dernier (2023)` id 1794282710166 · `Мавка (2023)`
id 1794301725644 · `Saw X (2023)` id 1794369451986) **nol entri** di rating/meta/kualitas/genre.

**🪤 PENYEBAB PALING MUNGKIN: BEBAN MESIN, BUKAN DATABASE — dan bebannya dari sesi AI sendiri.**
Owner mencoba panel persis saat `npm run build` + 2354 tes sedang berjalan di mesin yang sama.
Yang diukur (bukan ditebak):
- Supabase **sehat**: 6/6 permintaan 200, **34–245 ms**; lima dokumen panel sekaligus **110 ms**;
  dokumen terbesar `playly:imdb` **479 KB dalam 196 ms**.
- Playly **sehat**: `/api/videos` → 401 (butuh kunci, artinya hidup) dalam **±0,4 detik**.
- Server dev melambat **12×** di bawah beban (0,07 → 0,88 detik) pada permintaan paling RINGAN
  (`/api/dramas`). Halaman admin menjalankan **12 pekerjaan sekaligus**, jadi jauh lebih berat, dan
  batas waktu Supabase cuma **6 detik** (`BATAS_WAKTU_MS`, `MAKS_COBA_BACA = 2`).
- Bukti paling telak: `tests/jeda-koin-iklan.test.ts` **gagal timeout 5000 ms saat mesin dibebani**
  (dua kali, dua tes), lalu **hijau** saat senggang. Pola kerapuhan waktu yang sudah tercatat
  2026-11-10.

⭐ **ATURAN: jangan menyuruh owner menguji di localhost selagi build/tes berat berjalan di mesin
yang sama.** Mesin ini RDP bersama puluhan penyewa; beban dari sesi AI sendiri cukup untuk membuat
batas waktu 6 detik terlampaui, dan gejalanya menyamar jadi "server database bermasalah".

⚠️ **BATAS JUJUR:** belum bisa dibuktikan 100% — jalur halaman admin butuh cookie login owner, dan
`cookies.txt` di root kosong, jadi dari sesi ini halaman itu hanya memulangkan layar
"akses ditolak" (0,09 detik, nol query). Semua yang BISA diukur menunjuk ke beban mesin.

**Perbaikan yang dipasang (bukan menunggu kepastian penyebab):** isian yang belum tersimpan kini
dicatat di browser (`localStorage`, kunci `dramaku:isi-cepat:draft`). Halaman error / di-refresh /
tab ditutup → begitu panel dibuka lagi isiannya kembali, disertai spanduk kuning yang mengatakan
isian itu **belum tersimpan**. Dibuang sendiri begitu penyimpanan berhasil; **TIDAK** dibuang kalau
penyimpanan gagal. `beforeunload` saja tidak cukup — yang terjadi bukan tab ditutup, melainkan
halamannya sendiri gagal dirender.

Penjaganya: 3 tes baru di `tests/isi-cepat-panel.test.ts` (13 tes total), **diuji-balik 2 titik,
keduanya merah**. Bukti: `npm run build` exit 0 · `npx tsc --noEmit` exit 0 · `npm test`
**167 berkas / 2357 tes hijau**.

**Masih terbuka (belum dikerjakan, menunggu izin owner):** halaman `/admin/videos/playly` memakai
satu `Promise.all` berisi 12 pekerjaan — **satu** pembacaan gagal = SELURUH halaman mati, keempat
panelnya ikut hilang. Jaring semacam ini sudah ada untuk Playly (`videoPanel` jatuh ke salinan
terakhir), tapi belum untuk Supabase.



---

## 2026-11-11 (ke-2) — ⚡ Pemeriksaan 489 video KELUAR dari halaman admin + diingat 5 menit (SIAP RILIS)

Owner memilih lanjutan "hanya yang bikin ringan" dari dua tawaran. Ini melanjutkan `8ca0509`
(urutan tampil) dengan memangkas **kerja servernya sendiri**, bukan cuma urutannya.

**Sebelum:** halaman admin memeriksa 489 video tiap kali dibuka, hasilnya tidak pernah bisa
disimpan (`force-dynamic` memaksa semua `fetch` jadi `no-store`).
**Sesudah:** pemeriksaannya milik `/api/admin/playly/belum-siap`, dan hasilnya diingat **5 menit**.
Buka kedua dalam 5 menit = **nol** panggilan ke Playly.

**Berkas:**
- BARU `lib/playly-berkas-siap.ts` — ingatan per-video + pengaman tabrakan.
- BARU `app/api/admin/playly/belum-siap/route.ts` — POST `{ids}` → `{ok, ids, diperiksa}`.
- `page.tsx` — pemeriksaannya DIBUANG seluruhnya (termasuk import yang jadi yatim).
- `PlaylyVisibilityManager.tsx` — prop `belumSiapIds` jadi **opsional**; kalau kosong, panel
  memintanya sendiri ke endpoint sesudah tabelnya tergambar.

**🪤 JEBAKAN YANG DIHINDARI KARENA MEMBACA DOKUMEN DULU — cache bawaan Next akan NOL EFEK di sini.**
Rencana awal: `fetch(..., { next: { revalidate: 300 } })`. Dokumen Next 16 membatalkannya **dua
kali**: (1) di halaman, `force-dynamic` memaksa setiap `fetch` jadi `no-store`
(`caching-without-cache-components.md:97-99`); (2) di route handler, setelan bawaan
`fetchCache: 'auto'` **tidak** men-cache `fetch` yang dipanggil SESUDAH Request-time API —
sedangkan cek sesi admin (membaca cookie) wajib lebih dulu (dokumen yang sama, :126). Keduanya
**nol error**; yang terjadi cuma "cache-nya tidak bekerja" tanpa ada yang tahu. Karena itu
ingatannya dibuat sendiri — sederhana, dan **bisa diuji mesin** (7 tes), sedangkan "apakah Data
Cache Next benar-benar aktif di produksi" tidak bisa dibuktikan dari luar.
Batasnya ditulis di kodenya: hilang saat deploy ulang (isinya penghematan, bukan data) · per-instance
kalau nanti diperbanyak (akibat terburuk: pekerjaan terulang, BUKAN hasil salah).

**🪤 PENGAMAN TABRAKAN SEMPAT SAYA TULIS SALAH — dan lubangnya senyap.** Versi pertama memakai SATU
kunci untuk seluruh pemeriksaan: permintaan kedua yang daftarnya BERBEDA ikut menunggu, lalu pulang
dengan sebagian id **belum terperiksa tanpa ada yang tahu**. Diganti kunci **per video**. Ini bukan
kasus teoretis — keluhan aslinya "lama", dan admin yang tak sabar mengklik menunya lagi; tanpa
pengaman, 489 panggilan jadi 978.

**Keamanan (route baru = titik risiko; palang rak menahan sampai `backend` + `owasp` dibaca):**
gerbang admin **default-deny** · anti-CSRF + pembatas laju 30/menit (`guardMutation`, 429-nya sudah
membawa `Retry-After`) · bentuk id disaring `^[A-Za-z0-9_-]{1,64}$` karena id ikut dirangkai jadi
alamat ke Playly · batas 1000 id · pesan 500 generik, detail hanya ke log server.
⚠️ **Satu aturan rak sengaja disimpangi + alasannya:** rak backend §1 meminta **422** untuk kegagalan
validasi isi; project ini konsisten memakai **400** (terhitung 93 vs 7 di `app/api`). Mengikuti rak
di SATU endpoint justru membuat klien menghadapi dua konvensi. Kenyataan kode menang (§4.3).

**Bukti:** gerbang **LOLOS 5/5** — **163 berkas / 2307 tes, 0 gagal** · **uji-balik 8 titik SEMUA
MERAH** lalu hijau lagi (ingatan dimatikan · "tidak tahu" disimpan sebagai aman · pengaman tabrakan
dibuang · gerbang admin dibuang · saringan id dilonggarkan · batas 1000 dibuang · panel berhenti
meminta · halaman kembali memeriksa sendiri) · **nol tes hilang:** 2293 + 14 tes baru = 2307, klop.

✅ **TAYANG `e9c2f83`** — deploy **sukses 73 detik** (push 03:48:09Z → `success`
03:49:27Z, dibuktikan lewat `gh api .../deployments/7701180508/statuses`), **downtime NOL** (53
percobaan selama pergantian versi semuanya 200).

**Dibuktikan DI SITUS SUNGGUHAN, dengan pembanding yang diambil SEBELUM push:**
- Endpoint baru `/api/admin/playly/belum-siap`: **404 sebelum rilis** (memang belum ada) →
  **401 sesudah rilis**. Dua hal terbukti sekaligus: kode barunya benar-benar tayang, DAN
  gerbang adminnya menolak pengunjung tanpa login di produksi — bukan cuma di tes.
- Smoke test **10 alamat penonton semua 200**, dan `/film` tetap **489 video** → penonton nol
  tergeser.

⚠️ **Yang TETAP sama:** buka PERTAMA kali (atau sesudah 5 menit) tetap memakan waktu — 489
pemeriksaan harus dijalankan sekali. Yang hilang adalah pengulangannya. Dan karena halaman tidak
lagi menunggu, waktu itu tidak dirasakan sebagai layar diam.

---

## 2026-11-11 — ⚡ Halaman admin Video Playly tak lagi menyandera layar (SIAP RILIS, belum dipush)

Owner: *"kenapa ketika saya klik kotak merah IMDb lama terbuka nya"* → lalu *"kerjakan perbaikannya"*.

**🪤 BIANG KELADINYA BUKAN YANG SAYA DUGA PERTAMA KALI.** Jawaban awal saya menyebut pengambilan
daftar berhalaman (5-6 permintaan) sebagai tersangka utama. **Salah.** Yang sesungguhnya menahan
layar: halaman menanyakan **SETIAP video satu per satu** ke Playly lewat `fetchPlaylyDetailPublik`,
untuk tahu berkasnya masih ada atau tidak. Angkanya **diukur, bukan ditaksir**:

| Yang diukur | Hasil | Cara mengukurnya |
|---|---|---|
| Jumlah video Playly | **489** | id video dihitung dari HTML `/film` produksi |
| Dijalankan bersamaan | **4** | `PLAYLY_MAKS_BERSAMAAN` di `lib/playly.ts:1366` |
| Giliran berurutan | **±123** | 489 ÷ 4 |
| 1 perjalanan ke Playly | **≥0,386 detik** | `curl` ke `/api/catalog` (dua percobaan: 0,386 & 0,384) |
| **Lantai waktu tunggu** | **≥47 detik** | 123 × 0,386 — dan ini lantai, bukan rata-rata |

**❌ SATU LANGKAH RENCANA DIBATALKAN SEBELUM DIKERJAKAN.** Saya berniat memberi cache 5 menit pada
pemeriksaan itu. Dokumen Next 16 membatalkannya: `node_modules/next/dist/docs/01-app/02-guides/
caching-without-cache-components.md:97-99` menyatakan `dynamic = "force-dynamic"` **setara dengan
memaksa SETIAP `fetch` di halaman itu jadi `{ cache: 'no-store', next: { revalidate: 0 } }`**.
Halaman ini `force-dynamic` (`page.tsx:45`), jadi angka cache berapa pun di dalamnya **nol efek**.
Komentar "revalidateSeconds = 0" yang lama pun sebenarnya sudah redundan. Catatan itu ditulis
eksplisit di kodenya supaya tidak ada yang mencoba lagi.

**Yang dikerjakan — 3 berkas kode + 1 berkas tes:**

1. **BARU `app/admin/videos/playly/loading.tsx`** — kerangka halaman + sidebar tampil **seketika**,
   dengan kalimat "Memuat daftar video dari Playly…". Next memakainya sebagai isi `<Suspense>`
   otomatis untuk `page.tsx` di folder yang sama. Menu samping tetap bisa diklik selama menunggu.
   ⚠️ Akses tetap terjaga: `loading.tsx` dirender DI DALAM `app/admin/layout.tsx` yang menolak sesi
   non-admin sebelum children digambar, dan berkas ini nol memuat data.
2. **`page.tsx`** — pemeriksaan 489 video dipindah ke fungsi `periksaBerkasBelumSiap()` yang
   **TIDAK di-`await`**; Promise-nya dioper apa adanya ke panel (pola resmi "pass the promise down",
   `01-getting-started/06-fetching-data.md:241`). Fungsinya dibungkus `try/catch` → **tidak pernah
   melempar**, karena promise tertolak tanpa penangkap bisa menjatuhkan proses server.
3. **`PlaylyVisibilityManager.tsx`** — prop `belumSiapIds` kini menerima `string[]` **atau**
   `Promise<string[]>` (satu nama, dua bentuk — pemanggil & tes lama nol berubah). Tabel tergambar
   duluan, penanda menyusul.
   ⚠️ **Dua pagar kejujuran** supaya "belum tahu" tidak terbaca sebagai "semua aman": ada spanduk
   *"Memeriksa berkas tiap video ke Playly…"*, dan angka **Tampil ke penonton** sengaja tampil
   **"…"** bukan angka — selagi memeriksa angkanya PASTI kelebihan.
4. **BARU `tests/panel-playly-tanpa-menunggu.test.ts`** — 8 tes.

**Bukti:**
- Gerbang `npm run gerbang` **LOLOS 5/5** — build ✓ · `tsc` 0 error ✓ · **161 berkas / 2292 tes, 0 gagal** ✓ · nol berkas rahasia ✓.
- **Uji-balik 5 titik, SEMUA MERAH** lalu dikembalikan hijau: (A) halaman kembali `await` pemeriksaan ·
  (B) spanduk "sedang memeriksa" dihapus · (C) hasil promise diabaikan · (D) pagar 4-sekaligus
  diganti `Promise.all` · (E) `loading.tsx` dihapus.
- **Nol tes hilang — dibuktikan, bukan diasumsikan:** suite dijalankan TANPA berkas tes baru →
  **160 berkas / 2284 tes**; dengan berkas baru → **161 / 2292**. Selisih **persis 8** = jumlah tes
  yang ditulis. (Catatan lama menyebut dasar 2285; yang benar 2284. Jangan dipakai menyalahkan
  catatan lain — jumlah tes di repo ini memang tidak tetap, `tests/kepala-situs.test.ts` membuat
  satu tes per `page.tsx` yang ada di disk.)

**⚠️ BATAS YANG MASIH ADA — dikatakan terang-terangan:**
- **Total kerja server TIDAK berkurang.** Playly tetap ditanyai 489 kali tiap halaman dibuka; yang
  berubah cuma URUTAN TAMPIL — admin tak lagi menatap layar diam. Memangkas kerjanya sendiri butuh
  pendekatan lain (endpoint terpisah yang boleh di-cache, atau memeriksa hanya video di halaman yang
  sedang dilihat) dan itu **belum dikerjakan**.
- **Kalau sambungan putus di tengah** (mis. proxy memutus respons panjang), spanduk "Memeriksa
  berkas…" bisa bertahan selamanya. Risikonya kecil — sebelum perbaikan ini halaman menahan ~47
  detik dan Railway tidak memutusnya — tapi belum dibuktikan di produksi.
- **Ketiga panel tetap dirakit sekaligus** walau cuma satu yang dilihat. Sebabnya teknis: penanda
  `#imdb` di alamat **tidak ikut terkirim ke server**, jadi server tak bisa tahu menu mana yang
  diklik. Mengubahnya = mengganti hash jadi query param, perubahan cakupan yang belum diminta.

### 🪤 CACAT BUATAN SENDIRI yang ketahuan SESUDAH `8ca0509` tayang — kerangka bocor ke pengunjung belum login

`8ca0509` tayang **87 detik** (push 03:12:31Z → `success` 03:13:58Z, dibuktikan lewat
`gh api .../deployments/7700649367/statuses`), **downtime NOL** (61+ percobaan semuanya 200),
smoke test **11 alamat semua 200**. Lalu pemeriksaan tambahan menemukan cacatnya.

**Gejalanya:** membuka `/admin/videos/playly` **tanpa login** → HTML-nya memuat judul
*"Video dari Playly"* + kalimat *"Memuat daftar video dari Playly… Daftarnya panjang (ratusan
video)"*. Keduanya kalimat dari `loading.tsx` versi pertama.

**SEBABNYA — ini yang berharga untuk diingat.** Kerangka `loading.tsx` adalah **"static shell"**:
React mengirimkannya **DULUAN**, sebelum `app/admin/layout.tsx` selesai `await cookies()` +
memeriksa sesi dan menggantinya dengan layar penolakan. Jadi **apa pun yang ditulis di `loading.tsx`
terbaca siapa saja** — penjaga di layout TIDAK melindunginya, walau secara struktur folder kerangka
itu "di dalam" layout.

**Diukur, bukan ditaksir — dan batasnya jelas.** Yang BOCOR: 2 kalimat itu saja. Yang AMAN
(diperiksa satu per satu di HTML produksi): nama menu sidebar · `Tambah Drama` · `Daftar Drama` ·
`Webhook Playly` · `Kunci Playly` · `IMDb` · `Link download` · `admin/settings` · seluruh data video.
Jadi ini **bukan** kebocoran data maupun endpoint. Tetap ditutup karena `app/admin/layout.tsx`
menjanjikan terang-terangan *"isi panelnya tidak pernah ikut terkirim"* — dan §5.3 melarang
melemahkan pengaman, sekecil apa pun.

**Tambalannya:** kerangka kini **nol kata khas admin** — kotak abu-abu + satu kata netral
**"Memuat…"**. Sidebar sungguhan DILEPAS dari kerangka (isinya nama-nama menu panel) dan diganti
kotak kosong seukurannya; manfaat untuk admin tidak berubah (layar tetap langsung merespons).
Penjaga permanen `tests/panel-playly-tanpa-menunggu.test.ts` memeriksa **8 kata terlarang** di
kerangka itu — diuji-balik: satu kata dikembalikan → **MERAH**, dibuang lagi → hijau.

✅ **TAMBALANNYA TAYANG `7c4651f`** — deploy **sukses 74 detik** (push 03:19:15Z → `success`
03:20:33Z, dibuktikan lewat `gh api .../deployments/7700753761/statuses`), **downtime NOL** (65
percobaan selama pergantian versi semuanya 200). Diverifikasi DI SITUS SUNGGUHAN sesudah tayang:
HTML `/admin/videos/playly` tanpa login **nol** memuat "Video dari Playly" · "Memuat daftar video" ·
"ratusan video" · nama menu sidebar · nama endpoint. Smoke test **11 alamat semua 200**, dan `/film`
tetap **489 video** (penonton nol tergeser).

⏳ **TEMUAN TERPISAH yang SENGAJA TIDAK saya kerjakan — menunggu keputusan owner.** Pemeriksaan di
atas masih menemukan kata "Playly" 4 kali di HTML tanpa login, dan asalnya **BUKAN** kerangka
melainkan `metadata` halaman: `<title>Video Playly — Admin DramaKu</title>` +
`<meta name="description" content="Pilih video dari Playly dan kaitkan ke drama…">`
(`app/admin/videos/playly/page.tsx:49-50`). **Sudah ada SEBELUM pekerjaan hari ini** — dibuktikan
dengan `git show a96161c:…` (ada) dan `git diff a96161c..HEAD` atas berkas itu (nol baris
metadata tersentuh). Halamannya ber-`robots: noindex`, jadi tidak masuk Google. **Tidak saya ubah
sendiri karena judul itu yang muncul di tab browser admin** — mengubahnya = mengubah yang sudah
jalan, dan itu keputusan owner (§4.4). Kalau mau ditutup: pindahkan judul ke dalam komponen yang
hanya dirender sesudah sesi terverifikasi, atau samarkan jadi "Admin DramaKu" saja.

⭐ **ATURAN untuk `loading.tsx` MANA PUN di bawah `/admin`: perlakukan isinya sebagai PUBLIK.**
Penjaga sesi di layout tidak sempat berjalan sebelum kerangka terkirim.

---

## 2026-11-11 — ⏸️ CAPTCHA pemutar drama (kerja rekan) DITAHAN atas keputusan owner + DIKELUARKAN dari `main` lokal

**Keputusan owner 2026-11-11: JANGAN dirilis dulu.** Disajikan 3 pilihan (tahan / rilis-kode-dengan-saklar-MATI / rilis-dan-langsung-nyalakan); owner memilih **tahan**. Penonton **nol melihat perubahan** — CAPTCHA tidak pernah tayang.

**Kerjanya TIDAK hilang dan masih gampang diambil.** Utuh di branch remote cermin `dramaku/feat/captcha-pemutar-drama` (`284ebf6`), bercabang dari `a96161c` → **0 commit tertinggal**, jadi merge-nya akan tetap bersih kapan pun. Mengambilnya kembali: **`git merge dramaku/feat/captcha-pemutar-drama`** (satu perintah, nol bentrok). ⚠️ Catatan rekan ada **DI DALAM** branch itu (`docs/serah-terima/2026-11-10-captcha-pemutar-drama.md`) — berkasnya **tidak ada** di `main`, jadi jangan dicari di folder kerja.

**Kenapa dikeluarkan dari `main`, bukan cuma "jangan dipush".** Sesi 2026-11-10 sudah men-merge-nya ke `main` lokal, jadi `main` berdiri **2 commit di depan** produksi. Selama itu dibiarkan, sesi berikutnya yang mengerjakan perbaikan kecil apa pun lalu push seperti biasa akan **mengirim 3 commit** — CAPTCHA ikut tayang tanpa ada yang sengaja memutuskannya. Dijalankan **`git reset --keep a96161c`** (bukan `--hard`: `--keep` **membatalkan diri** kalau ada perubahan lokal yang akan tertimpa, `--hard` menghapusnya tanpa tanya). Terukur sesudahnya: `HEAD` = `origin/main` = `dramaku/main` = **`a96161c`**, selisih **nol commit**, 12 berkas CAPTCHA hilang dari folder kerja, catatan HANDOFF yang belum di-commit **tetap aman**. Folder kerja sekarang **sama persis dengan commit yang sedang tayang** — itu bukti terkuat bahwa nol kerusakan ikut tertinggal, lebih kuat daripada build ulang. Jaring kedua: merge `8079dc7` masih ada di `git reflog`.

**🪤 TEMUAN YANG MEMICU KEPUTUSAN INI — nol jejak permintaan owner.** `git grep` ke `HANDOFF.md`, `NEXT-SESSION.md`, `antrean-deploy.md`, dan `docs/` **pada commit `a96161c` (sebelum kerja rekan)** untuk `captcha|turnstile|anti-bot|memanen video` → **nol hasil**. Rekan sendiri **tidak** mengklaim ini permintaan owner, jadi ini bukan klaim palsu — tapi fiturnya **mengubah yang dirasakan SEMUA penonton** (tekan Play → wajib centang kotak verifikasi, berulang tiap 30 menit). Pola 2026-09-23 persis begini: tombol "DOWNLOAD EP 1" dipasang → owner melihatnya di situs → minta dihapus. **ATURAN: fitur rekan yang terlihat/terasa penonton → sajikan ke owner SEBELUM dirilis, walau seluruh bukti teknisnya sudah hijau.** Pembanding yang ikut menentukan: **perlindungan video sudah jalan sejak 2026-10-27** — alamat video bertanda tangan, alamat polos yang dicuri orang dijawab **403**. CAPTCHA = lapis **TAMBAHAN**, bukan menutup lubang yang masih terbuka.

**Isi fiturnya (untuk kalau nanti dipertimbangkan lagi):** penonton tekan Play di `/feed/<id>` → CAPTCHA Cloudflare Turnstile → lolos → video jalan. Tiket cookie `dramaku_tonton` (HttpOnly, HMAC `AUTH_SECRET`) berlaku 30 menit. Gerbang sesungguhnya ada di **SERVER**: `/api/video-url` balas **401** tanpa tiket, jadi alamat video tak pernah lahir untuk bot. Playly, tombol Unduh, dan paywall koin **TIDAK** tersentuh.

**Bukti yang SUDAH dijalankan di komputer owner (tetap berlaku — jangan diulang dari nol kalau nanti dipakai):**
- `npm run gerbang` → **5/5 hijau**, **161** berkas tes, **2298 tes lulus, 0 gagal**. (Rekan melaporkan 1 tes merah `hero-gambar-besar` di komputernya — di sini **hijau**, jadi itu soal akhir baris CRLF lokal dia, bukan kode.)
- `tests/tonton-akses.test.ts` → **13 tes hijau**, termasuk gagal-aman: Cloudflare tak terjangkau = **ditolak**, bukan diloloskan.
- Pemanggil `/api/video-url` ditelusuri: **hanya** `FeedPlayer.tsx`, dan FeedPlayer hanya dipakai `app/feed/[id]/page.tsx` → yang terkena cuma `/feed/<id>`, nol layar lain rusak senyap.
- Kunci Turnstile kosong → gerbang otomatis **MATI** (`lib/turnstile.ts:32` di branch itu) dan pemutar jalan seperti sekarang. Jadi urutan rilis terbalik tidak mematikan video massal.
- ✅ **BARU 2026-11-11: `AUTH_SECRET` dipastikan ADA di produksi Railway** — diukur, bukan ditebak: POST `/api/auth/login` dengan email palsu menjawab **401 `Email atau password salah.`**, BUKAN **500** `AUTH_SECRET belum di-set` yang akan keluar **lebih dulu** kalau kosong (`app/api/auth/login/route.ts:112-118`). **Kenapa ini penting:** tiket CAPTCHA ditandatangani `AUTH_SECRET`; kalau kunci Turnstile diisi sementara `AUTH_SECRET` kosong, penonton lolos CAPTCHA → cookie terbit → `/api/video-url` **tetap 401** → **seluruh video mati senyap, tanpa pesan error**. Sekarang terbukti jebakan itu tidak aktif.

**🪤 RANJAU CSP YANG MASIH MENGGANTUNG DI BRANCH (belum ditambal — jangan rilis sebelum ini dikerjakan).** `challenges.cloudflare.com` dipakai di 2 berkas branch itu (`GerbangCaptcha.tsx:13` memuat script widget, `lib/turnstile.ts:12` memanggil siteverify dari server) tapi muncul **0 kali** di `next.config.ts`. **Sekarang belum berbahaya** — header masih `Content-Security-Policy-Report-Only` (mencatat, tidak memblokir). **Tapi** `next.config.ts:76-80` menyebut rencana menegakkannya sungguhan; begitu itu dilakukan tanpa menambah host Cloudflare ke `script-src` (`next.config.ts:127`) + `frame-src` (`:140`), widget gagal dimuat → penonton tak pernah bisa lolos → gerbang server tetap menolak → **SELURUH video mati total tanpa pesan error jelas**. Tambalnya **2 baris**. Catatan: `connect-src` **tidak** perlu ditambah — siteverify dipanggil dari server, bukan dari browser.

---

## 2026-11-10 — ✅ `db4fa72` TAYANG: blok judul hero HP dirapikan (4 putaran koreksi owner)

Owner menguji di HP dan mengirim tangkapan layar **empat kali**; tiap koreksi mengubah arah
perbaikan. Urutannya penting karena tiga putaran pertama MELESET, dan alasannya sama:

| Putaran | Kata owner | Yang saya kerjakan | Hasil |
|---|---|---|---|
| 1 | *"tulisan judulnya menutupi film, coba perkecil"* | judul 20px → 15px | ❌ masih menumpuk |
| 2 | *"UI masih belum pas, untuk semua versi HP"* | blok diturunkan ke bawah gambar | ✅ nol menutupi |
| 3 | *"UI nya terlihat berantakan ... buat yang terbaik"* | poster disembunyikan, judul 18px, tepi disejajarkan, keterangan dipecah | ✅ rapi, ❌ poster hilang |
| 4 | *"sudah oke tetapi poster kecil bawah jangan di hilangkan"* | poster dikembalikan, judul balik 15px, teks dipusatkan | ✅ **TAYANG** |

### 🪤 PELAJARAN UTAMA — kenapa putaran 1 meleset, dan ini mudah terulang

**Yang menimpa gambar BUKAN hurufnya, melainkan BLOK POSTERNYA.** Blok poster+judul dipasang
`absolute -bottom-16` (digantung 64px di bawah tepi gambar) dan tingginya **149px — ditentukan
poster, bukan teks**. Terukur: pada ukuran huruf 20/18/16/15/14px tinggi blok **tetap 149px** dan
tumpangannya **tetap 85px**. Jadi mengecilkan judul hanya mengurangi tinggi TEKS di dalam blok;
bloknya tak pernah bergerak.

**Aturan yang lahir: sebelum menuruti "perkecil X supaya tidak menimpa Y", UKUR dulu apa yang
sebenarnya menentukan posisi X.** Kalau yang menentukan elemen lain (di sini: poster), mengubah X
akan terasa "sudah dikerjakan" tapi gejalanya bertahan — dan client melapor lagi, kali ini dengan
nada lebih keras. Satu perintah `getBoundingClientRect` di 5 ukuran huruf menjawabnya dalam 2 menit.

### Yang dikerjakan (HP saja — layar ≥640px NOL berubah)

- **Blok judul MENGALIR di bawah gambar**, tidak lagi `absolute`. Nol bagian film tertutup di
  320/360/390/412/428px (blok mulai **16px di BAWAH** tepi gambar).
- **`pb-20` → `sm:pb-20`.** Ruang 80px itu disediakan untuk blok yang menggantung; di HP ia berubah
  fungsi jadi lubang kosong antara keterangan dan daftar EPISODE.
- **Tepi kiri disamakan `px-3`** dengan panel EPISODE (sebelumnya `px-4` — meleset 4px; terbaca
  "tidak rapi" tanpa bisa ditunjuk sebabnya). Dikunci **tes lintas-berkas**.
- **Judul `text-[15px]`** di HP. Disweep di browser pada judul 44 huruf: layar 390px → 15px = 2
  baris · 16px = 3 · 18px = 3; layar 320px → 15px = 3 · 18px = 4.
- **Teks dipusatkan** terhadap poster (`justify-end` menyisakan lubang ±70px tepat di atas judul).
- **Keterangan dipecah per butir** + spasi antar butir.

### ⚠️ POSTER KECIL DIPERTAHANKAN — keputusan owner, jangan diulang tanpa izin

Saya sempat menyembunyikannya di HP dengan alasan yang masih benar: gambarnya **sama** dengan
gambar hero di atasnya, dan lencananya (⭐rating · "43 EPS" · tahun · durasi dari `lencanaKartu()`)
**mengulang persis** isi baris keterangan di sebelahnya — tiap fakta tampil dua kali, dua format,
bersebelahan. Owner melihat hasilnya lalu memintanya kembali. **Lebarnya tetap `w-28` (112px):**
diuji 96px dan lencana "43 EPS" langsung pecah jadi dua baris.

### 🪤 DUA CACAT YANG SAYA BUAT SENDIRI — keduanya TERPOTONG DIAM-DIAM

Keduanya jenis kerusakan yang paling sulit ditangkap: **halaman tidak melebar, nol error, nol tes
merah** — teks penonton cuma hilang separuh di tepi kanan, dimakan `overflow-hidden`.

1. **`whitespace-nowrap` dipasang ke SEMUA butir.** Daftar negara ko-produksi film ("United States,
   China, Thailand, Germany, Canada, United Kingdom") jadi tak bisa membungkus. Ketahuan hanya
   karena saya memotret halaman **FILM**, bukan cuma halaman drama. Perbaikannya bersyarat panjang
   (`BATAS_BUTIR_UTUH = 16`).
2. **Elemen butir ditempel rapat tanpa spasi.** Elemen `<span>` berurutan tanpa spasi **tidak
   memberi browser titik putus**, dan karena tiap butir ber-`whitespace-nowrap`, SELURUH baris jadi
   satu untaian tak terpatahkan. Muncul hanya **sesudah poster dikembalikan** (kolom menyempit
   ±124px) — tidak terlihat di putaran sebelumnya.

**Aturan: sesudah menyempitkan sebuah kolom, uji ulang SEMUA baris teks di dalamnya — termasuk di
halaman jenis lain (film vs serial).** Lebar kolom yang berkurang mengubah teks yang sebelumnya
aman menjadi terpotong, dan pemotongannya tidak menimbulkan gejala apa pun.

### Bukti

- Penjaga `tests/hero-gambar-besar.test.ts`: **9 → 21 tes**, membaca sumber dengan **komentar
  dibuang** (komentar di berkas itu sengaja menyebut "20px"/"text-base" sebagai catatan pengukuran
  — tanpa dibuang, penjaganya hijau palsu).
- **Diuji-balik 6 arah, semuanya MERAH**: poster disembunyikan lagi · poster dikecilkan 96px ·
  judul kembali ke ukuran desktop · spasi antar butir dibuang · blok `absolute` sejak layar
  terkecil · tepi panel EPISODE digeser.
- **Satu penjaga DIPERKETAT sesudah ketahuan terlalu longgar**: tes penyelarasan semula mencari
  `px-3` di mana saja dalam `PanelEpisode.tsx`, padahal kelas itu dipakai di baris lain juga —
  menggeser judulnya ke `px-5` tetap lolos. Kini membaca `className` elemen judulnya langsung.
  🪤 Pelajaran: **penjaga yang mencari sebuah kelas "di mana saja dalam berkas" hampir selalu
  terlalu longgar** — kelas utilitas memang berulang.
- Gerbang `npm run gerbang` **LOLOS 5/5**: build sukses · `tsc` exit 0 · **2285 tes / 160 berkas**.
- **Layar lebar dibuktikan NOL berubah** dengan mengukur produksi (kode lama) dan versi baru
  **berdampingan** di 640/768/1280px — posisi blok, tumpangan, ukuran huruf sama persis.

### ⏳ Temuan TERPISAH yang belum dikerjakan (sudah ada di produksi, bukan dari rilis ini)

Lencana **"CAM" dan "EXCLUSIVE" di poster FILM terpotong** di tepi kanan. Dibuktikan dengan
memotret produksi: cacatnya **sudah ada sebelum** kerja hari ini. Perbaikannya menyentuh komponen
`Poster` yang dipakai **semua kartu di seluruh situs** (beranda, /film, katalog), jadi ditahan
sampai owner memutuskan.

---

## 2026-11-10 — ✅ `bd7343c` TAYANG: gerbang rilis tak lagi ngadat acak + tagihan gambar Railway diukur

Dua tugas, keduanya dari daftar "menggantung" yang dicatat sesi sebelumnya. Keputusan owner
hari ini: **trailer DITAHAN** (*"kebanyakan drama tidak ada trailernya"*), **tagihan gambar
DIJAWAB**, **tes rapuh DIPERBAIKI**.

### Bagian 1 — Tes rapuh `tests/beli-lalu-tonton.test.ts` SUDAH diperbaiki (dirilis)

**Akar masalahnya struktural, bukan kebetulan.** Berkas itu menunggu rantai async dengan
sejumlah `await act(async () => {})` yang **TETAP**. Rantainya berlapis: jawaban dompet →
state `unlocked` berubah → efek minta `/api/video-url` → jawaban → `srcMap` berubah → efek
memulai pemutaran. Jadi "berapa gelombang yang cukup" bergantung kecepatan mesin — dan mesin
kerja project ini server RDP bersama puluhan penyewa. Begitu mesin sibuk, pemeriksaan jalan
sebelum rantai selesai, lalu gerbang pra-rilis berhenti di berkas yang **tak ada hubungannya**
dengan perubahan yang sedang diuji (terjadi 2026-11-09).

**Yang diubah (nol kode produksi disentuh):**
- `tungguSampai(syarat, label)` — menunggu sampai KONDISI terpenuhi, batas 8 detik, dan pesan
  gagalnya menyebut apa yang ditunggu: *"menunggu alamat episode yang BARU DIBAYAR terpasang …
  rantai alamat video kemungkinan PUTUS, bukan sekadar lambat"*. Ini pengganti `test timed out`
  yang tak memberi petunjuk apa pun ke sesi berikutnya.
- `tungguTenang()` — titik awal tenang sebelum klik tombol beli.
- `vi.setConfig({ testTimeout: 20_000 })` — plafon untuk mesin sibuk, **bukan** penutup tes
  lambat: di mesin sepi tes ini selesai dalam puluhan milidetik karena menunggu kondisi.
- Tes "SEBELUM dibeli" kini menunggu alamat episode GRATIS terpasang **lebih dulu**. Itu yang
  membuat pemeriksaan "`src` episode terkunci kosong" punya arti — tanpa itu, `null` bisa berarti
  *"memang tidak diberi"* ATAU *"belum sempat"*, dan yang kedua lulus tanpa membuktikan apa pun.

**Bukti:**
- **Diuji-balik 4 arah, SEMUA MERAH** (kode produksi dirusak sengaja lalu dipulihkan): dep
  `unlocked` dibuang · penanda 403 tak dilepas · syarat alamat-sudah-ada dibuang · pembelian
  tak memperbarui `unlocked`.
- **6 putaran berturut-turut HIJAU sambil suite penuh berjalan** di mesin yang sama — kondisi
  persis yang dulu membuatnya gagal.
- Gerbang `npm run gerbang` **LOLOS 5/5**: build sukses · `tsc` exit 0 · **2273 tes / 160 berkas
  hijau** · nol berkas rahasia di antrean.
- Dual push `615e2a4..bd7343c` (cermin `dramaku` dulu, lalu produksi `origin`). Deploy Railway
  **sukses 72 detik** (dibuat 01:13:07Z → `success` 01:14:19Z, dibuktikan lewat
  `gh api .../deployments/7670684916/statuses`, bukan tebakan). **Downtime NOL** — 30 percobaan
  selama pergantian versi semuanya 200. Smoke test sesudah tayang: **10 alamat + halaman detail
  drama semua 200**, `/api/teaser` tetap 307 (pola hemat, benar).

🪤 **BATAS yang dicatat di kode, bukan disembunyikan.** Pemeriksaan "tepat 1 permintaan sesudah
beli" **TIDAK** membuktikan pembukuan `sudahDiminta` di komponen masih hidup: diuji-balik dengan
melumpuhkan pembukuan itu, tes ini tetap **HIJAU**, karena permintaan berulang lahir dari render
ulang di LUAR jendela pengukuran. Komentar di berkasnya sudah dibetulkan supaya tidak mengklaim
lebih dari yang terbukti. Kalau nanti perlu dijaga: tes terpisah yang memicu render ulang
berturut-turut.

❌ **RALAT atas koreksi saya sendiri, beberapa jam kemudian — yang BENAR 2273, bukan 2272.**
Di sini sempat tertulis *"terukur 2272, bukan 2273 … catatan 2026-11-09 salah"*. **Catatan kemarin
yang benar.** Dibuktikan dengan membandingkan dua laporan `vitest --reporter=json` atas kode yang
SAMA: `git stash` perubahan hari ini → **2273**, dikembalikan → **2276** (= 2273 + 3 tes baru),
dan satu-satunya berkas yang jumlahnya berbeda `hero-gambar-besar.test.ts` (9 → 12). Tiga putaran
berturut-turut sesudahnya: 2276, 2276, 2276 — **stabil**.

🪤 **Pelajaran yang lebih berharga daripada angkanya: JUMLAH TES BUKAN SIFAT TETAP DARI KODE.**
`tests/kepala-situs.test.ts` mendaftarkan **satu tes per `page.tsx` yang ADA DI DISK**
(`routeDiDisk()`, 113 tes dari 21 halaman), dan `tests/search-bar-submit.test.ts` memindai folder
dengan cara serupa. Jadi totalnya mengikuti isi folder kerja saat itu — dan repo ini memang
dikerjakan dari beberapa sesi di folder yang sama. **Jangan pakai selisih 1-2 tes sebagai bukti
untuk menyalahkan catatan lama**; bandingkan per-berkas (`--reporter=json`) kalau benar-benar
perlu. ⚠️ Saya TIDAK bisa membuktikan tes mana yang hilang pada dua pembacaan 2272 pagi itu —
keduanya sudah lewat dan tak terulang dalam 5 pembacaan berikutnya. Yang pasti: mekanisme yang
membuat angka itu bisa bergeser memang ADA di dua berkas di atas.

### Bagian 2 — "Apakah gambar poster/hero memperbesar tagihan Railway?" JAWABANNYA TIDAK

Pertanyaan owner atas bahasan menggantung dari sesi sebelumnya. **Nol kode diubah — bahasan ini
DITUTUP.** Keputusan: **biarkan optimasi gambar menyala**; saklar `images: { unoptimized: true }`
JANGAN dinyalakan.

**Tarif resmi Railway** (`docs.railway.com/reference/pricing`, dibaca hari ini — bukan ingatan):
egress **$0,05/GB** · CPU **$20/vCPU/bulan** · RAM **$10/GB/bulan** · Hobby $5/bln termasuk $5
pemakaian · Pro $20/bln termasuk $20.

**Diukur sendiri dengan browser Edge sungguhan lewat DevTools Protocol** (layar HP 390×844, cache
kosong), bukan dijumlahkan dari HTML:

| Satu kunjungan | Total diunduh | Dari hosting kita (= ditagih) | Porsi gambar |
|---|---|---|---|
| `/beranda` | 1,87 MB | **1,17 MB** (63%) | 437 KB |
| `/drama/<id>` | 849 KB | **653 KB** (77%) | 77 KB |

Sisanya mengalir **langsung** dari IMDb (`m.media-amazon.com`) & imgur — nol byte lewat Railway.

Uangnya: 1 GB ≈ **870 kunjungan beranda**. 10.000 kunjungan/bulan ≈ 11,4 GB ≈ **$0,57**, dan
porsi gambarnya saja ≈ **$0,21**. 100.000 kunjungan ≈ $5,72, gambar ≈ $2,09.

**Kalau optimasi DIMATIKAN, penonton yang rugi** (diukur, 4 poster): asli 321/279/249/193 KB →
lewat Railway 25/24/22/18 KB = **±12x lebih kecil**. Beranda akan naik dari 437 KB gambar jadi
±6 MB per kunjungan, demi menghemat ±Rp3.500 per 10.000 kunjungan.

Dua fakta yang memperkuat keputusan itu:
- Hasil optimasi **disimpan server** (`x-nextjs-cache: HIT`) & browser menyimpannya **1 tahun**
  (`max-age=31536000`) → tenaga CPU dibayar sekali per ukuran, pengunjung yang kembali unduh nol.
- **Cuplikan hero nol membebani Railway**: `/api/teaser` menjawab **307** (0 byte), videonya
  mengalir langsung dari PC backup. Diukur hari ini.

👉 **Yang pantas owner pantau di panel Railway bukan gambar, tapi CPU & RAM** — keduanya ditagih
per bulan dan jalan 24 jam walau nol pengunjung; itu yang memakan jatah $5/$20 lebih dulu.

### 🪤 Pelajaran metode — dua jebakan pengukuran, keduanya menipu saya hari ini

1. **Menjumlahkan semua gambar yang DISEBUT halaman melebih-lebihkan 45x.** Cara pertama saya
   mengambil tiap `/_next/image` di HTML → `/beranda` keluar **86 MB**. Yang benar **1,17 MB**:
   `next/image` memasang `loading="lazy"`, jadi browser cuma mengunduh yang terlihat, dan hanya
   SATU ukuran per gambar (bukan semua varian `srcset`). **Pertanyaan biaya harus diukur dari
   browser, bukan dari daftar URL.**
2. **Alamat tunnel yang mati di `/api/teaser` bisa cuma CACHE, bukan kerusakan.** Saya sempat
   melapor "satu temuan nyata": `/api/teaser` menunjuk `eur-dept-bridges-hoped.trycloudflare.com`
   yang **NXDOMAIN di dua resolver**. Ternyata alamat tunnel PC backup baru berganti
   (`california-similarly-grey-candidate`) dan `/api/teaser` membawa `Cache-Control: s-maxage=60`
   → CDN menyajikan alamat LAMA sampai 60 detik. Videonya sendiri **206 `video/mp4`**, sehat.
   **Fakta mekanisme yang tetap berguna: selama ≤60 detik sesudah PC backup restart, cuplikan
   hero menunjuk alamat mati, lalu pulih sendiri.** Sebelum menaikkan temuan jadi "gangguan",
   ukur ULANG sesudah umur cache lewat.

### ⚠️ Yang MENGGANTUNG sesudah hari ini

- **Trailer (`?jenis=trailer`) DITAHAN atas keputusan owner 2026-11-10** — *"kebanyakan drama
  tidak ada trailernya"*. Jalur + penjaga `tests/teaser-redirect.test.ts` TETAP ada dan teruji;
  cara menyalakannya di komentar `trailerSrc` (`lib/hero-teaser.ts`). **Jangan dibuang** — owner
  menahannya, bukan menolaknya.
- **Dua bahasan lama masih menunggu keputusan owner** (riset selesai, nol kode): "klik drama
  langsung play" dan "sinopsis film masih bahasa Inggris".
- **`tests/jeda-koin-iklan.test.ts` belum disentuh.** Catatan 2026-11-09 menyebut ia ikut timeout.
  Diperiksa: berkas itu **tidak** memakai pola gelombang tetap (ia menguji route API, bukan
  komponen), jadi timeout-nya gejala mesin sibuk + banyak `await import` route — bukan cacat yang
  sama. Kalau ngadat lagi, kandidat perbaikannya menaikkan `testTimeout` di `vitest.config.ts`
  (menyentuh SEMUA 160 berkas tes, jadi perlu izin owner).

---

## 2026-11-09 — ✅ `fa0a524` TAYANG: gambar besar halaman drama memutar cuplikan + tombol play

Empat rilis beruntun di hero halaman `/drama/[id]`, semuanya TAYANG & diverifikasi di produksi
(bukan localhost). Urutan + apa yang berubah di tiap langkah:

| Commit | Isi |
|---|---|
| `4e7b43a` | Merge kerja rekan `feat/trailer-poster-detail` — trailer montase di poster KECIL kiri-bawah |
| `9f48c2a` | Trailer DIPINDAH ke gambar BESAR + tombol play + `object-top` (kepala tak terpotong) |
| `ac81a89` | Montase per-episode DIBUANG → satu cuplikan series (trailer → jalan mundur Ep 1) |
| `2b111e9` | Label "CUPLIKAN" dihapus, judul & tombol play dikecilkan, bug pengamat layar diperbaiki |
| `fa0a524` | Langsung Episode 1 (buang pencarian trailer) + video mengulang tanpa berhenti |

**Diukur di produksi sesudah `fa0a524`, bukan ditebak:**
- `/drama/suami-mengkhianatinya-setelah-7-tahun` → **200**, nol error.
- Judul `title-gold max-w-2xl text-xl md:text-3xl` ✅ · tombol play `h-12 w-12` (48px) ✅ ·
  teks "Cuplikan" **nol kemunculan** ✅.
- `/api/teaser?id=..&ep=1` → **206 `video/mp4`**, isi diawali `ftypmp42`, byte pertama **0,93 dtk**.
- Badan respons `/api/teaser` dari hosting → **0 byte** (307 penunjuk arah). Fitur ini **nol byte**
  membebani Railway; videonya mengalir langsung dari PC backup.

### Keputusan owner hari ini + ALASANNYA (jangan dibalik tanpa membaca ini)

1. **Trailer PINDAH ke gambar besar, poster kecil kembali diam.** Bukan ditambah: satu halaman
   cukup menarik SATU video. Dua video sekaligus adalah pola yang dulu membakar 29,71 GB/11 hari
   sampai hosting mematikan situs.
2. **Mulai OTOMATIS, bukan hover.** "Arahkan cursor" tidak ada sama sekali di HP — pemicu hover
   berarti penonton HP tak pernah melihat fitur ini.
3. **`object-top` pada gambar DAN video.** `object-cover` sendirian memotong rata atas-bawah,
   dan poster drama hampir selalu lebih tinggi dari kotak 16/9 → yang hilang justru wajah.
   Kelebihannya kini dibuang dari BAWAH. Video wajib ikut, kalau tidak framing-nya LOMPAT
   tepat saat video muncul.
4. **Montase per-episode DIBUANG sesudah sempat tayang.** Potongan 6 detik diambil mulai detik
   ke-5 tiap episode, dan detik ke-5 itu dipilih untuk melewati logo — BUKAN karena adegannya
   bagus. Hasilnya mendarat di adegan acak (owner: close-up punggung kepala).
5. **Langsung Episode 1, pencarian trailer dilepas dari tampilan.** Terukur: mencoba trailer
   memakan **1,17 detik** tiap kunjungan selama belum ada satu pun `trailer.mp4` — dan memang
   belum ada.
6. **Video tidak pernah berhenti, TAPI yang diulang 30 detik pertama.** Terukur: satu episode
   **26,8 MB**, 30 detik pertamanya **10,7 MB**. Membiarkannya jalan sampai habis = hiasan latar
   menyedot data SEUKURAN menonton satu episode, tiap kunjungan, termasuk dari orang yang cuma
   lewat. Pengulangan diputar dari memori browser, bukan diunduh lagi.

### 🪤 Tiga pelajaran — ini bagian yang paling mahal diulang

- **Memotong video otomatis di titik yang dipilih karena alasan TEKNIS tidak pernah menghasilkan
  cuplikan yang menjual.** Detik ke-5 dipilih untuk melewati logo; tak seorang pun memeriksa
  adegan apa yang ada di sana. Fiturnya tayang, lalu dibuang di hari yang sama.
- **Jalan mundur ("kalau gagal, pakai cadangan") membuat SETIAP pengguna membayar waktu tunggu
  untuk mencari sesuatu yang tidak ada.** Ukur biayanya dulu, baru rancang urutannya. Gejalanya
  menipu: owner melaporkan "harus menggerakkan cursor" padahal cursor tak berpengaruh — gambar
  memang baru bergerak sesudah ±3,6 detik.
- **Tes yang hijau belum tentu menjaga.** Penjaga `object-top` versi pertama HIJAU PALSU: potongan
  sumber yang diperiksa ikut memuat KOMENTAR yang menyebut "object-top". Ketahuan hanya karena
  kodenya sengaja dirusak untuk diuji-balik. Sejak itu semua penjaga baru hari ini diuji-balik.

### ⚠️ Yang MENGGANTUNG — untuk sesi berikutnya

- **Jalur `?jenis=trailer` ADA, teruji, tapi TIDAK dipanggil tampilan.** Route +
  penjaga path-traversal lengkap di `tests/teaser-redirect.test.ts`. Cara menyalakannya ditulis
  di komentar `trailerSrc` (`lib/hero-teaser.ts`). **Keputusan owner belum diambil**: hidupkan
  (sesudah membuat trailer pertama) atau buang supaya tak ada kode menganggur.
- **Cara owner menambah trailer:** taruh berkas bernama `trailer.mp4` di folder drama itu di PC
  backup — folder yang sama dengan `1.mp4`, `2.mp4` (`pc-backup-agent/Caddyfile:21` →
  `C:\Users\USER\Downloads\video\<id-drama>\trailer.mp4`). Caddy melayani berdasarkan EKSTENSI
  (`path *.mp4`), bukan nama, jadi tidak ada yang perlu diubah di sisi server.
- **Gambar poster/hero mengalir LEWAT Railway** (`/_next/image`), bukan tersimpan di sana maupun
  di Supabase. Terukur: 24,7 KB (w=256) · 113 KB (w=640) · 238 KB (w=1920); 23 gambar unik per
  halaman detail; cache `HIT` menghemat unduhan masuk, TAPI byte keluar tetap dihitung tiap kali.
  Saklar `images: { unoptimized: true }` memindahkannya ke imgur (nol byte Railway) dengan harga
  gambar lebih besar bagi penonton. **Belum diputuskan** — owner perlu melihat kuota Railway dulu.

### 🪤 Dua sesi bekerja di folder yang SAMA hari ini

HEAD bergerak sendiri beberapa kali (`2640da4` → `bebbc7c` → `640b319`) dan berkas sesi lain muncul
di `git status` milik sesi ini. Yang menyelamatkan: **commit per-berkas, bukan `git add -A`**.
Kalau seluruh working tree diantre, pekerjaan sesi sebelah yang belum selesai ikut terilis.
Satu rilis hari ini (`2640da4`, kerja sesi lain) bahkan ter-push SEBELUM gerbang pra-rilis selesai
— urutannya terbalik dari aturan, untungnya gerbang yang menyusul tetap hijau.

---

## 2026-11-09 — ✅ `04b4d43` TAYANG: durasi `j:mm:dd` terbaca 1 menit + `/film` tertahan cache

Owner menguji isian manual (`2640da4`) langsung di produksi dan melaporkan DUA hal. Keduanya
ternyata bersebab berbeda, dan yang kedua jauh lebih serius dari yang terlihat di layar.

### 🪤 BUG DIAM: menyalin label kartu menghasilkan 1 MENIT

Terukur sebelum perbaikan, di kode yang baru tayang sehari sebelumnya:

```
parseDurasiManual("1:47:00") -> 60 detik   -> kartu menampilkan "1:00"
parseDurasiManual("2:25:00") -> 120 detik  -> kartu menampilkan "2:00"
```

Tak satu pun pola lama mengenali bentuk TIGA-BAGIAN, jadi teksnya jatuh ke `menitDariRuntime`
yang mengambil angka PERTAMA dan membacanya sebagai menit. Nol error — film 1 jam 47 menit
tayang berlabel **"1:00"** ke penonton.

📌 **PELAJARAN YANG LEBIH BESAR DARI BUG-NYA: jalur paling ALAMI adalah jalur paling SALAH.**
`1:47:00` justru bentuk yang paling mungkin diketik, karena persis itu yang admin lihat di kartu
lalu salin. Saat merancang isian manual (`2640da4`) aturannya diambil dari kolom Durasi DRAMA
(menit.detik) tanpa menanyakan bentuk apa yang sebenarnya ADA di depan mata pemakainya. Pertanyaan
yang seharusnya ditanyakan: *"apa yang akan disalin orang ke kotak ini?"* — bukan *"aturan mana
yang sudah ada di tempat lain?"*

Aturan barunya BERCERMIN ke tampilan kartu — tulis persis seperti yang tampil:
`"1:47:00"` = 1 jam 47 menit · `"2:25"` = 2 menit 25 detik · `"95 min"` dari IMDb · `"145"` = 145
menit. Bentuk lama TIDAK berubah artinya; pola tiga-bagian murni tambahan.

⚠️ **Ditangani TERTUTUP** — begitu teks berbentuk tiga-bagian, hanya pola ketat yang lolos;
selebihnya `null`, TIDAK diteruskan ke pola di bawah. Tanpa penutupan itu `"1:70:00"` jatuh ke
pintu yang sama dan terbaca 1 menit juga. Ketahuan karena tes **MERAH di percobaan pertama** —
tesnya menangkap lubang yang perbaikannya sendiri belum tutup.

**PRATINJAU** di panel (`jelaskanDurasiManual`): memperlihatkan hasil bacaan sambil mengetik.
`1:45` → "= 1 menit 45 detik" · `1:45:00` → "= 1 jam 45 menit". Dua ketikan yang cuma beda `:00`
di ekor, arti jauh berbeda, dan salah pilih tak memunculkan error apa pun. 📌 Satu kalimat
petunjuk lagi tetap bisa terlewat; **angka yang terbaca di depan mata tidak** — itu bedanya
memberi tahu dan memperlihatkan.

### 🪤 "Isian saya hilang di sebagian halaman" — ternyata cache, DAN tetap salah konfigurasi

Diukur di produksi: objek video yang SAMA berisi `durationLabel: "1:45"` di `/discover` tapi masih
`"-"` di `/film`. Sebabnya `/film` memakai `revalidate = 300` sementara `/beranda`, `/discover`,
dan `/` memakai 60 — padahal **keempatnya membaca sumber yang sama persis**
(`getPlaylyVideosGabunganCached`). Ditambah sifat ISR, permintaan PERTAMA sesudah kedaluwarsa pun
masih menyajikan salinan lama.

📌 **"Bukan bug, cuma cache" BUKAN alasan menutup laporan.** Angka 300 dulu disamakan dengan
`PLAYLY_PUBLIK_TTL_SECONDS`, tapi yang menahan isian manual adalah `CATALOG_TTL_SECONDS` (60) —
jadi 300 tidak pernah membeli apa pun di sini, cuma menunda. Disamakan ke 60; nol panggilan
tambahan ke Playly karena data Playly ber-cache sendiri, yang dibangun ulang cuma HTML-nya.
Panel juga kini menyebut "tampil di situs sekitar 2 menit", supaya menunggu tidak lagi terbaca
sebagai "simpanan saya gagal".

### Penjaga

`tests/durasi-manual-seragam.test.ts` — keempat halaman publik WAJIB memakai `revalidate` yang
sama dan tak boleh melebihi `CATALOG_TTL_SECONDS`. **Diuji-balik:** dikembalikan ke 300, tes merah
dan menyebut berkasnya. Pratinjau dikunci lewat **NAMA FUNGSI**, bukan kata — kalimat di komentar
bisa lolos sebagai bukti palsu, pemanggilan tidak (pelajaran penjaga kotak-cari, hari yang sama).
Pembacaan berkas sumber dinormalkan CRLF→LF sejak awal.

**Bukti:** `npm run gerbang` LOLOS 5/5 — build sukses, `tsc` 0 error, **2259 tes / 160 berkas
hijau**.

📌 Satu video yang terlanjur diisi (`1793241403054`, 105 detik) perlu diketik ulang owner — yang
tersimpan adalah DETIKNYA, bukan teksnya, jadi perbaikan parser tidak menyentuhnya.

---

## 2026-11-09 — ✅ `2640da4` TAYANG: isian manual tahun & durasi video Playly

**Permintaan owner:** *"kalau yang tidak ada gimana cara isi manualnya"*. Jawaban saat itu:
**BELUM ADA**. Empat kolom lain (kategori · kualitas · jenis · rating) sudah punya isian manual;
tahun & durasi hanya bisa datang dari IMDb atau Playly. Film yang tidak ada di IMDb — film lokal,
rilisan sangat baru, judul yang tidak ketemu — kedua pojok posternya kosong permanen.

**Bentuknya dipilih owner lewat popup:** panel kecil yang terbuka saat **judul diklik** (bukan dua
kolom tabel — tabel sudah padat dan kasus ini minoritas), dan durasi ditulis **menit.detik** —
aturan yang SAMA dengan kolom Durasi drama, supaya tidak ada dua cara yang harus diingat.

⚠️ **URUTAN MENANG: ketikan admin > Playly > runtime IMDb.** Durasi Playly normalnya menang atas
IMDb, TAPI kalau admin sampai mengetiknya sendiri berarti ia sedang membetulkan angka yang salah —
kalah di situ membuat koreksinya terlihat *"tidak tersimpan"* padahal tersimpan. Dikunci tes.

**Berkas:** `lib/meta-video-manual.ts` (parsing, fungsi murni) · dokumen `playly:meta-manual` di
`lib/store.ts` · `app/api/admin/playly/meta/route.ts` · panel isian di `PlaylyVisibilityManager`.

📌 **SATU dokumen untuk DUA field**, beda dari kualitas/rating/jenis yang masing-masing punya
dokumen sendiri: keduanya selalu diisi dari panel yang SAMA dan disimpan bersamaan, jadi
memisahkannya berarti satu klik Simpan bisa berakhir dengan tahun tersimpan tapi durasi gagal —
tanpa ada yang memberi tahu.

### 🪤 TIGA MASALAH YANG KETAHUAN SAAT MENGERJAKAN — semuanya layak diwarisi

**1. BUILD GAGAL: modul server diimpor ke komponen klien.** `formatDuration` diimpor dari
`lib/playly.ts` ke `PlaylyVisibilityManager` yang berlabel `"use client"`, dan itu menyeret
`node:crypto` ke bundle browser. Turbopack menolak: *"the chunking context does not support
external modules (request: node:fs)"*. Definisinya DIPINDAH ke `lib/format.ts` (modul murni, nol
impor Node); `lib/playly.ts` me-re-export supaya pemanggil lama tak berubah.
📌 **PELAJARAN: `tsc` 0 error + 2235 tes hijau TIDAK membuktikan build lolos.** Keduanya hijau
saat build gagal — hanya `npm run build` yang tahu batas server/klien. Peringatan yang sama sudah
tertulis di `lib/video-signature.ts`; sekarang terbukti lagi.

**2. ADA TES YANG SUDAH MERAH DI HEAD** sebelum pekerjaan ini — dipastikan dengan `git stash -u`
lalu menjalankannya di kondisi asli, tetap merah. Sebabnya **AKHIRAN BARIS**:
`tests/episode-naik-ke-sidebar.test.ts` mencari pola `">\n          Sinopsis"` sementara git
menulis berkas sumber dengan **CRLF** saat checkout di Windows — pola ber-`\n` TIDAK PERNAH cocok.
Itu sebabnya ia bisa hijau di satu rilis lalu merah di rilis berikutnya **tanpa ada yang mengubah
tata letak**: bedanya cuma berkas yang sempat ditulis ulang dengan LF oleh editor, lalu
dikembalikan ke CRLF oleh git.
📌 **Aturan: tes yang mencocokkan pola ber-newline terhadap BERKAS SUMBER wajib menormalkan
`\r\n` → `\n` saat membaca.** Yang rentan hanya pola dengan karakter SEBELUM newline — `"\n}"`
aman karena tetap cocok di dalam `"\r\n}"`. Empat tes lain diperiksa, semuanya aman.

**3. 33 tes merah** karena `tests/playly-cadangan.test.ts` & `tests/playly-gabungan.test.ts`
memalsukan `lib/store` dengan `vi.mock` dan belum tahu fungsi baru `getPlaylyMetaManualCached`.
📌 Menambah satu fungsi ke `lib/store.ts` berarti memeriksa SEMUA berkas tes yang mem-mock-nya.

**Bukti:** `npm run gerbang` LOLOS 5/5 — build sukses, `tsc` 0 error, **2235 tes / 157 berkas
hijau**. Diverifikasi sesudah tayang: penanda isian ADA di bundle,
`POST /api/admin/playly/meta` tanpa login → **401**, situs 200 di empat alamat.

---

## 2026-11-09 — ✅ `96d4d3e` TAYANG: durasi kosong diisi dari runtime IMDb + `/film` disamakan

**Permintaan owner:** *"iya aku mau keduanya terlihat persis sama lalu kamu cek kenapa ada film
yang belum lengkap (tahun/durasi)"*.

**KENAPA BELUM LENGKAP — DUA SEBAB BERBEDA**, diperiksa satu per satu pada kasus yang owner
tunjuk di beranda:

| Film | Tahun | Durasi | Sebab |
|---|---|---|---|
| Americana (2025) | ada | kosong | Playly kirim `durationSeconds: null` |
| Kerajaan Planet Kera (2024) | **kosong** | kosong | **belum dicocokkan ke IMDb** |
| Terror on the Prairie (2022) | ada | kosong | Playly kirim `null` |

- **Tahun kosong: 81 video**, semuanya belum dicocokkan ke IMDb → tombol "Cocokkan semua"
  menyelesaikannya (tahun + rating terisi bersamaan).
- **Durasi kosong: 298 video**, Playly memang tidak mengirim `durationSeconds`.

💡 **JALAN KELUAR YANG SEBELUMNYA TERLEWAT — pola yang BERULANG hari ini.** Data IMDb yang sudah
dicocokkan punya `runtime` ("91 min") pada **443 dari 473** entri, dan **252** di antaranya milik
video yang durasinya kosong. Datanya ada, cuma di laci sebelah — sama persis dengan tahun, rating,
dan kualitas sebelumnya.
📌 **Aturan yang diwariskan: sebelum menambah sumber data baru, periksa dulu apa yang SUDAH
sampai ke komponen.** Empat kali hari ini jawabannya ternyata "sudah ada, cuma belum digambar".

**Berkas:** `lib/durasi-video-publik.ts` (BARU) — `detikTayangan()` + `lengkapiDurasiVideo()`,
dipasang di lapisan yang SAMA dengan `lengkapiKualitasVideo` (`playly-gabungan.ts`), jadi KEDUA
sumber video (katalog + webhook) memakai aturan yang sama dan tak ada yang tertinggal.

⚠️ **BATAS YANG DIJAGA: durasi dari Playly SELALU menang** — itu panjang BERKAS kita sendiri.
Runtime IMDb adalah panjang FILMNYA menurut IMDb; biasanya berdekatan tapi tidak identik (kredit
penutup, versi berbeda). Jadi ia HANYA mengisi yang kosong, tidak pernah menimpa. Aturan yang
sama dengan kualitas turunan di `lib/kualitas-video.ts`. `durationSeconds` ikut diperbarui, bukan
cuma labelnya — pemutar membaca detiknya, kartu membaca labelnya, dan dua bentuk dari satu data
yang saling berbeda adalah bug paling sulit dilihat.

**Kartu `/film` disamakan dengan beranda** (`PlaylyVideoGrid.tsx`): kualitas kanan-atas
(sebelumnya `/film` tidak pernah memajangnya walau datanya ada — itu yang membuat kedua halaman
berbeda) + tahun kiri-bawah sebagai lencana, DIBUANG dari baris teks supaya tidak tertulis dua
kali.

⚠️ **Satu tes lama DIUBAH, bukan dihapus:** ia mengunci `"2026 · Aksi"` di baris teks. Kini jadi
DUA tes — satu memastikan tahun TIDAK di teks, satu memastikan tahun ADA di poster. Tanpa
pasangan kedua, menghapus tahun dari KEDUA tempat juga akan lulus.

**Bukti:** `npm run gerbang` LOLOS 5/5 — build sukses, `tsc` 0 error, **2204 tes / 155 berkas
hijau**. Diverifikasi di halaman sungguhan sesudah tayang: `/film` → 22 lencana tahun · 23 chip
kualitas · 22 durasi · **nol** tahun tersisa di baris teks; `/beranda` → durasi naik **8 → 18**.

🪤 Dua tes (`jeda-akun-penonton`, `jeda-koin-iklan`) sempat merah di satu putaran dengan
**"Test timed out in 5000ms"** — bukan assertion gagal. Lulus saat dijalankan terpisah (37 tes)
dan pada putaran penuh berikutnya. Pola flaky yang sama dengan `beli-lalu-tonton`, sudah tercatat.

---

## 2026-11-09 — ✅ `8f9beb8` TAYANG: lencana TAHUN di kartu video + warna tombol admin disamakan

**Permintaan owner:** *"kenapa ini tampilannya belum rapi warna tidak sama jadi UInya kurang pas
dan kamu tambahkan di kiri bawah buat tahun tayang otomatis karena di film belum ada tahun dan
durasi"*.

**1) Warna tombol.** Penyebabnya: "Cocokkan semua" dipaksa `bg-sky-600` (biru) sementara "Tebak
kategori" memakai warna bawaan project (amber). Dua aksi **setara** dengan warna berbeda membuat
salah satunya terbaca lebih penting. Override birunya dibuang.
⚠️ Yang **sengaja tetap beda**: tombol **Simpan hijau** di KEDUA panel — warnanya membawa arti,
bukan hiasan. Memulai pencarian bisa dibatalkan, menyimpan tidak.

**2) Lencana TAHUN di kiri-bawah kartu video beranda.** 💡 Datanya **SUDAH ADA dan tinggal
digambar** — pola yang sama persis dengan rating & kualitas 2026-10-31: `PlaylyVideoPublik` punya
field `year` yang diisi dari data IMDb (`lib/playly-publik.ts:223`), tapi `KartuVideo` tidak
pernah memajangnya. Diukur di produksi: **408 dari 489** video punya tahun; **81 sisanya adalah
yang belum dicocokkan ke IMDb** — sama persis dengan yang kurang rating, jadi sekali "Cocokkan
semua" dijalankan keduanya terisi bersamaan.
Susunannya mengikuti poster drama (`Poster.tsx`): tahun kiri, durasi kanan — penonton membaca
pojok yang sama untuk informasi yang sama di seluruh situs.

📌 **TEMUAN — dua halaman menampilkan tahun dengan cara BERBEDA, dan itu dibiarkan:**
- `/film` (`PlaylyVideoGrid`) **sudah punya sejak dulu** sebagai teks di bawah judul
  (`"2022 · Aksi, Petualangan"`, baris 101 `metaFilm`).
- **Beranda** (`KartuVideo`) tidak punya sama sekali — itu yang owner lihat; baris bawahnya cuma
  genre.
Lencana **sengaja TIDAK ditambahkan ke `/film`**: di sana tahunnya sudah terlihat, jadi lencana
cuma duplikasi. Disebutkan ke owner, bukan diputuskan diam-diam.

**Durasi:** sudah digambar kalau ada, tapi **282 dari 489** video memang tidak punya durasi dari
Playly (`durationLabel === "-"`). Tidak ada sumber lain untuk menebaknya.

**Bukti:** `npm run gerbang` LOLOS 5/5 — build sukses, `tsc` 0 error, **2190 tes / 154 berkas
hijau**. Tayang **50 detik**, diverifikasi **di halaman sungguhan bukan cuma bundle**: beranda
produksi memajang 18 lencana tahun, durasi tetap 8 di pojok kanan, panel admin nol sisa
`bg-sky-600`.

🪤 **Tes baru menjaga satu hal halus yang nol-error kalau rusak:** `justify-between` menarik
satu-satunya anak ke KIRI kalau pasangannya hilang — jadi tanpa pengisi kosong, **durasi diam-diam
pindah pojok pada 81 video yang tak punya tahun**. Dikunci di
`tests/beranda-video-render.test.ts`.

---

## 2026-11-09 — ✅ `ab44e93` TAYANG: tiga panel alat bantu tab IMDb diseragamkan

**Permintaan owner:** *"bisa tidak kamu lebih rapikan lagi agar UI nya enak dilihat"*.

**Tiga hal yang membuat deretan panel terasa berantakan — semuanya disamakan:**
1. **Tombol naik ke baris judul.** "Cocokkan semua" tadinya turun ke baris sendiri di bawah
   judul sementara "Tebak kategori" di kanan, jadi panel pertama lebih tinggi dari dua
   tetangganya dan deretan tombol tidak pernah sejajar. Kini ketiganya: judul + angka di kiri,
   aksi + "?" di kanan.
2. **Satu nada warna.** Dua panel berbingkai biru (`border-sky-500/30 bg-sky-500/5`) dan satu
   abu — tiga nada bertumpuk membuat halaman ramai tanpa satu pun jadi lebih penting. Kini
   semuanya bingkai netral; **warna HANYA dari ikon & tombol**, jadi mata tertuju ke yang bisa
   diklik.
3. **Jarak & padding seragam**: `mt-3` + `p-3` untuk ketiganya (tadinya campur `mt-4` / `p-4` /
   `px-4 py-3`).

Ditambah ikon di tiap judul (Search · Tags · Gauge · Star) supaya tiap panel terbaca sekilas.

🪤 **TES SAYA SENDIRI YANG RAPUH, ikut diperbaiki — polanya layak diingat.** Tes "angka tetap
terlihat" memotong HTML di kata `"hidden"` PERTAMA, lalu **tertipu oleh `aria-hidden`** milik
ikon yang baru ditambahkan: potongannya berhenti sebelum angka dan tes merah padahal panelnya
benar. Kini ia membandingkan **POSISI** (angka harus mendahului kotak keterangan), jadi tidak
bisa tertipu atribut yang kebetulan mengandung kata itu.
📌 **Aturan: jangan memotong HTML di kata yang juga muncul sebagai nama atribut** (`hidden`,
`disabled`, `title`, `value`) — bandingkan posisi dua penanda yang jelas, atau beri penanda
sendiri seperti `data-baris-video`.

**Bukti:** `npm run gerbang` LOLOS 5/5 — build sukses, `tsc` 0 error, **2186 tes / 154 berkas
hijau**. Tayang **50 detik**. Diverifikasi sesudahnya: bingkai netral baru ADA, bingkai biru lama
**sudah hilang**, ketiga label tombol "?" + kedua tombol aksi ADA, situs 200 di empat alamat.

📌 **Catatan verifikasi:** panel "Cocokkan semua" TIDAK bisa dilihat di localhost (tersembunyi
pagar `fetchError` tanpa kunci Playly di `.env.local`) — perubahan apa pun di panel itu wajib
dibuktikan lewat `tests/panel-admin-ringkas.test.ts`, bukan dengan membuka halaman.

---

## 2026-11-09 — ✅ `603e09d` TAYANG: panel "Cocokkan semua ke IMDb" dirapikan (3 panel kini seragam)

**Permintaan owner:** *"yang lain rapi kenapa Cocokkan semua ke IMDb sekaligus tidak kamu buat
rapi juga"*. Betul — panel itu **terlewat** saat perapian `e997320`, padahal justru yang paling
tebal di halaman: tiga paragraf penuh, sementara dua panel di bawahnya sudah ringkas.

Keterangan panjang pindah ke balik tombol **"?"** (`BantuanSingkat`), judul diikuti satu baris
angka. **DUA angka yang menentukan keputusan admin tetap terlihat tanpa mengklik:** berapa video
belum punya data, dan berapa ongkos OMDb-nya (89 video = 178 permintaan dari jatah 1.000/hari).

Ketiga panel massal di tab IMDb kini seragam: **Cocokkan semua** · **Isi kategori otomatis** ·
**Ringkasan kualitas & rating**.

🪤 **KENAPA DIUJI DENGAN RENDER, BUKAN DIPERIKSA DI LOCALHOST** — ini berlaku untuk perubahan
apa pun di panel ini nanti: `PlaylyCocokkanSemua` **tidak bisa dilihat di komputer owner**. Ia
tersembunyi di balik pagar `{!fetchError && …}`, dan tanpa kunci Playly di `.env.local` pagar itu
SELALU menutup. Tanpa tes render, satu-satunya cara memeriksanya adalah merilis dulu lalu
berharap. `tests/panel-admin-ringkas.test.ts` (5 tes) merender panelnya sungguhan.

📌 Satu tes menjaga hal yang paling mudah terlewat saat merapikan: **angkanya TIDAK boleh ikut
masuk ke balik tombol**. Kalau ikut, panelnya rapi tapi jadi tidak berguna — admin harus mengklik
dulu untuk tahu ada berapa yang perlu dikerjakan.

⏸️ Spanduk merah **"N video belum siap" SENGAJA tidak disentuh**: itu peringatan yang hanya
muncul saat ada masalah, dan menyembunyikan isinya di balik "?" berisiko membuatnya terlewat.
Ditawarkan ke owner, belum diminta.

**Bukti:** `npm run gerbang` LOLOS 5/5 — build sukses, `tsc` 0 error, **2186 tes / 154 berkas
hijau**. Tayang **75 detik**, diverifikasi sesudahnya lewat sidik-jari bundle (tiga label tombol
"?" ADA + angka tetap di luar tombol), situs 200 di empat alamat.

---

## 2026-11-09 — 🪤 DUA build Railway gagal hari ini, KEDUANYA bukan salah kode

Dicatat bersama karena gejalanya beda tapi akarnya sama: **gangguan jaringan di sisi Railway**,
yang akhirnya diumumkan sendiri oleh panelnya — *"External network blocks affecting access to
Railway. We've found the cause and are working on a fix."*

**Kegagalan 1 — "Railpack failed to prepare the build"** (`e997320`). Gagal di tahap *Build ›
Build image* detik ke-52; *Deploy/Network/Post-deploy* tidak pernah dimulai — artinya gagal saat
MENYIAPKAN lingkungan, sebelum kode kita sempat dikompilasi sama sekali. Push berhasil (commit
diverifikasi ada di GitHub lewat `gh api repos/<owner>/<repo>/commits/main`) tapi ~15 menit nol
deploy, dan daftar chunk produksi IDENTIK dengan sebelum push — jadi bukan "deploy lambat",
melainkan belum ada deploy sama sekali.
**Penyelesaiannya: klik Redeploy di panel Railway (tombol ⋮ kanan atas).** Percobaan kedua
langsung lolos dan tayang **dalam <25 detik**, nol baris kode diubah.

**Kegagalan 2 — build mati di `npm run build`** (commit docs). Lognya menyebut sumbernya terang:
```
[playly] daftar video webhook tidak terbaca: Supabase tidak menjawab setelah 2 percobaan (TimeoutError)
Failed to build /film/page: /film (attempt 2 of 3) because it took more than 60 seconds
[dramas] katalog tak terjangkau, pakai berkas lokal: Error: Supabase select 503
```

💡 **PELAJARAN YANG PERLU DIWARISI: build kita BERGANTUNG pada Supabase.** `/film` dibuat saat
build dan memanggil katalog; kalau Supabase tak terjangkau DARI RAILWAY, build gagal meski
kodenya sempurna. Ini bukan sesuatu yang perlu "diperbaiki" — tapi kalau build gagal lagi dengan
pesan Supabase timeout/503, **tunggu lalu Redeploy**, jangan cari-cari kesalahan di kode.

**Cara memastikan ini bukan kode kita — tiga pemeriksaan, lakukan SEBELUM menyalahkan diri:**
1. `git show --name-only <commit>` → adakah `package.json`/`Dockerfile`/konfigurasi build tersentuh?
2. `npm run build` lokal → lolos?
3. Rilis sebelumnya hari itu → berhasil dengan konfigurasi yang sama?
Kalau ketiganya menjawab "aman", masalahnya di luar repo.

💡 **Build gagal TIDAK PERNAH mengganti yang sedang tayang.** Selama kedua kegagalan itu penonton
terus dilayani rilis sehat (diukur: `/`, `/beranda`, `/film`, `/api/dramas`, `/api/health` semua
200). Itu memang guna gerbang build.

---

## 2026-11-09 — ✅ `e997320` TAYANG: asal kualitas & rating ditampilkan + panel dirapikan

**Permintaan owner:** *"sekarang buat juga kualitas dan rating agar bisa otomatis seperti
kategori"*, lalu *"rapikan agar tulisannya tidak memenuhi layar atau bikin dropdown"*.

⚠️ **KOREKSI PREMIS — diukur dulu, dan hasilnya membalik arah pekerjaan.** Kualitas & rating
**TERNYATA SUDAH OTOMATIS**, dan hasilnya sudah sampai ke penonton: beranda produksi memajang
**16 label "HD" dan 4 "CAM"** saat diperiksa. Rating dari IMDb (`lib/rating-video.ts`
`ratingTampil`), kualitas diturunkan dari link unduhan (`lib/kualitas-video.ts`).
Angka produksi: kualitas **292 otomatis / 7 manual / 190 kosong** · rating **355 IMDb / 0 manual
/ 134 kosong**.

**Yang benar-benar hilang: cara MELIHATnya.** Dropdown kualitas cuma menulis "Otomatis" tanpa
menyebut otomatisnya jadi apa — "sudah HD" dan "tidak ada sumbernya" terbaca persis sama, jadi
satu-satunya cara tahu adalah membuka video satu per satu. Persis yang owner minta dihindari.

**Yang dibangun:**
- `lib/ringkasan-isian-video.ts` (BARU) — `asalKualitas` · `asalRating` · `kelompokkanUnduhan` ·
  `ringkasIsian`. Fungsi murni.
- Dropdown kualitas kini menulis **"Otomatis · HD"** / **"Otomatis · belum ada"**.
- `app/components/admin/RingkasanIsianVideo.tsx` (BARU) — dua baris angka.
- `PlaylyVisibilityManager` menerima prop `linkUnduhan` (**dibaca saja**, tak pernah diubah).

📌 **RATING KOSONG SENGAJA DIBAGI DUA** karena tindakannya berbeda: yang **belum dicocokkan**
masih bisa ditolong tombol "Cocokkan semua"; yang **sudah dicocokkan tapi IMDb-nya memang tak
punya nilai** itu BUNTU. Digabung jadi satu angka, admin akan mengklik "Cocokkan semua" berulang
kali untuk video yang hasilnya tidak akan pernah berubah.

📌 **KUALITAS KOSONG TIDAK DITEBAK.** Playly cuma mengirim judul, durasi, kreator, sampul — nol
data yang bisa membuktikan mutu berkas. `lib/kualitas-video.ts` sudah menulis aturannya sendiri:
label CAM *"hanya boleh datang dari manusia"*. Jalan keluarnya disebut di panel: isi Link
download, kualitas ikut terisi.

**Rapi (permintaan kedua):** keterangan panjang pindah ke balik tombol **"?"** (`BantuanSingkat`
— pola yang owner minta 2026-11-06 untuk keluhan yang sama). Angkanya tetap terlihat langsung.
🪤 Disembunyikan lewat **CSS**, BUKAN dilepas dari DOM: di dalamnya ada angka yang dihitung ulang
tiap render, dan melepasnya membuat angka itu berhenti menghitung lalu terbaca basi saat dibuka.

**Ikut diperbaiki:** dua tes di `tests/paginasi.test.ts` menghitung **SEMUA `<li>`** di panel,
jadi pecah begitu daftar lain ditambahkan — padahal paginasinya baik-baik saja. Baris video kini
bertanda `data-baris-video` dan tesnya menghitung itu. **Aturan: tes yang menghitung elemen
generik (`<li>`, `<div>`) mengukur hal yang salah — beri penanda pada yang benar-benar dimaksud.**

**Bukti:** `npm run gerbang` LOLOS 5/5 — build sukses, `tsc` 0 error, **2181 tes / 153 berkas
hijau**. `tests/ringkasan-isian-video.test.ts` (13 tes) termasuk penjaga aritmatika yang merah
kalau angkanya tidak berjumlah total. Verifikasi sesudah tayang lewat sidik-jari bundle: tujuh
penanda ADA.

---

## 2026-11-09 — ✅ `aeffc15` TAYANG: kategori video Playly diisi otomatis dari genre IMDb

**Permintaan owner:** *"di video playly sebagian belum ada kategorinya bisa kamu buat otomatis
agar tidak perlu cek film satu persatu"*.

**DIUKUR DULU, BARU DIRANCANG** (data produksi): 489 video, hanya **3** yang kategorinya terisi —
padahal **466 SUDAH punya data IMDb** lengkap dengan genre. Datanya sudah ada; yang belum ada cuma
terjemahannya.

💡 **NOL permintaan OMDb untuk menebak.** Beda dari `PlaylyCocokkanSemua` yang memanggil OMDb
sekali per video, panel ini membaca genre dari `playly:imdb` yang sudah tersimpan — menebak
ratusan kategori selesai seketika tanpa menyentuh jatah harian. Yang perlu jaringan hanya
penyimpanannya (`POST /api/admin/playly/genre`, endpoint yang sudah ada — tidak bikin baru).

**TIGA KEPUTUSAN RANCANGAN, semuanya dari sebaran genre NYATA — jangan diubah tanpa mengukur ulang:**
1. **Urutan `PETA_GENRE` = PRIORITAS**, yang lebih spesifik menang. `"Action, Romance"` → Romance.
   Terukur: **279 dari 466** film bergenre Action; kategori yang menampung separuh katalog tidak
   membantu penonton menjelajah.
2. **Tycoon · Harem · Time Travel SENGAJA tidak pernah ditebak.** Ketiganya lahir untuk drama
   pendek Cina dan tak punya padanan genre IMDb; menebaknya dari "Drama"/"Sci-Fi" = mengarang.
   Dikunci tes — yang mau memetakannya harus menghapus tes itu lebih dulu (keputusan jadi sengaja).
3. **Genre tanpa padanan dibiarkan kosong** (Horror 82 · Documentary · Animation · Western …).
   Memaksakan Horror jadi "Fantasy" membuat penonton yang membuka Fantasy menemukan film salah.
   ⏸️ Kalau owner mau kategori **Horror** ditambahkan, itu mengubah `CATEGORIES` di lib/types.ts
   yang dipakai beranda + penyaring — keputusan owner, belum dikerjakan.

🪤 **CACAT YANG KETAHUAN SAAT DIPERIKSA DI LOCALHOST — dan hampir lolos.** Panel ini awalnya
ditaruh DI DALAM pagar `{!fetchError && …}` bersama `PlaylyCocokkanSemua`, akibatnya **tidak muncul
sama sekali**. `fetchError` berarti **PLAYLY** yang tidak menjawab — sedangkan tebakan kategori
tidak menyentuh Playly: genre dari data tersimpan, daftar video dari salinan `playly:cadangan`
yang tetap lengkap. Kalau lolos, panelnya lenyap persis di keadaan **yang paling sering terjadi**:
produksi pun sedang menampilkan *"Playly tidak menjawab dalam 10 detik"*. Alasannya kini ditulis
panjang di kode supaya tidak "dirapikan" masuk lagi.
📌 **Aturan yang diwariskan: sebelum menaruh panel baru di dalam pagar kondisi yang sudah ada,
periksa apakah panel itu benar-benar BERGANTUNG pada hal yang dijaga pagar tersebut.**

**Berkas:** `lib/kategori-otomatis.ts` (BARU, fungsi murni) ·
`app/components/admin/KategoriIsiOtomatis.tsx` (BARU, pola tinjau-dulu-baru-simpan seperti
`PlaylyCocokkanSemua`) · `app/components/admin/PlaylyVisibilityManager.tsx` (pasang panel).

**Bukti:** `npm run gerbang` LOLOS 5/5 — build sukses, `tsc` 0 error, **2168 tes / 152 berkas
hijau**. `tests/kategori-otomatis.test.ts` (12 tes) termasuk penjaga yang MERAH kalau nama
kategori di `lib/types.ts` berubah tanpa `PETA_GENRE` ikut — kalau itu terjadi, video tersimpan ke
kategori yang tak dikenal siapa pun dan **lenyap dari SEMUA baris beranda tanpa satu pun error**.
Diperiksa di localhost sebagai admin: panel melaporkan **293 bisa diisi otomatis** · 3 sudah punya
kategori · 27 belum ada data IMDb · 46 genre tanpa padanan. Verifikasi sesudah tayang lewat
sidik-jari bundle: empat penanda ADA.

---

## 2026-11-09 — ✅ `17b6dff` TAYANG: kotak cari tab IMDb + pilihan tampilan petak/baris

**Permintaan owner:** *"IMDB perlu tombol search juga tidak"* + *"bisa tidak ini ada pilihan mau
kita lihat sebagai list saja atau seperti yang sekarang"*.

⚠️ **KOREKSI KLAIM SESI SEBELUMNYA — jangan warisi kekeliruannya.** Telusur `12c2c3b` melaporkan
tab IMDb (`PlaylyVisibilityManager`, 500 judul) **"sudah punya search"**. ITU KELIRU: yang
terhitung ternyata teks *"Cari di IMDb"* di komentar kode + tombol per-baris, bukan kotak cari
daftar. Owner yang menangkapnya dari layar. **Pelajaran: menghitung kemunculan kata di berkas
BUKAN bukti fitur ada** — yang membuktikan adalah nama komponennya. Penjaganya kini mengunci
`KotakCariDaftar` + `saringDenganKetikan`, bukan kata "cari".

**Tab IMDb:**
- `KotakCariDaftar` sebaris dengan tombol saringan (`ml-auto`) — keduanya mempersempit daftar yang
  SAMA, jadi memisahkannya membuat admin mengira salah satunya menimpa yang lain.
- 🪤 **URUTAN PENYARING: tombol saringan DULU, baru ketikan.** Dibalik, angka di tombol
  (*"Belum ada IMDb 83"*) ikut menyusut mengikuti ketikan — padahal angka itu dibaca admin
  sebagai **sisa pekerjaan**, bukan jumlah hasil cari. Dikunci tes (urutan baris di berkas).
- Pesan daftar kosong memeriksa **ketikan lebih dulu**: menyebut saringan saat yang salah
  ketikannya membuat admin mengutak-atik tombol yang bukan penyebabnya.

**Pilihan tampilan — `app/components/admin/PilihTampilanDaftar.tsx` (BARU):**
- Dua tombol ikon petak/baris; dipakai di Daftar video Playly.
- Pilihan diingat per-browser (`localStorage`, kunci `admin:tampilan:playly-video`).
  🪤 Dibaca di `useEffect`, **BUKAN** sebagai nilai awal `useState`: HTML pertama dibuat di server
  yang tidak punya localStorage, jadi membacanya di nilai awal memicu **hydration mismatch** dan
  React bisa menolak menggambar seluruh panel. Tiap akses dibungkus `try/catch` — mode privat
  melempar error saat localStorage disentuh.
- Mode baris **TETAP menampilkan sampul**, cuma dikecilkan: sampul cara tercepat mengenali film,
  membuangnya menghapus satu-satunya keunggulan daftar ini dibanding tabel biasa.
- Satu daftar dua bentuk — yang berubah hanya KELASnya, isi barisnya tetap satu kode.

**Bukti:** `npm run gerbang` LOLOS 5/5 — build sukses, `tsc` 0 error, **2156 tes / 151 berkas
hijau**. Tes baru `tests/pilih-tampilan-daftar.test.ts` (4 tes) menolak saklar yang tergambar tapi
tidak menandai keadaan aktif (`aria-pressed`) — kegagalan yang nol error dan tak terbaca pembaca
layar. Verifikasi SESUDAH tayang lewat sidik-jari bundle `/admin/videos/playly`: enam penanda ADA.

📌 **Catatan localhost (untuk sesi berikutnya):** tab **Daftar video Playly** TIDAK bisa diuji di
localhost. Halaman `app/admin/videos/playly/page.tsx:237` memeriksa `status.configured` dan, kalau
kunci Playly tidak ada, **tidak merender `PlaylyVideoPicker` sama sekali** — hanya ajakan "Pasang
kunci". Kuncinya dicari di dua tempat: dokumen `playly:key` di database (**diperiksa: TIDAK ADA**,
51 dokumen `app_data` dibaca langsung) dan env `PLAYLY_API_KEY` / `DASHBOARD_API_KEY` — produksi
memakai yang kedua, `.env.local` tidak punya. Dua tab lain (**IMDb**, **Link download**) TETAP
berisi di localhost karena menerima salinan dari server: `playly:cadangan` berisi **489 video**.

---

## 2026-11-09 — ✅ `12c2c3b` TAYANG: kotak cari + kontrol halaman seragam di 3 daftar admin

**Permintaan owner:** *"tambahkan kolom search di daftar drama dan pagination serta kamu telusuri
tab mana saja yang perlu search dan pagination kamu seragamkan"*.

**HASIL TELUSUR — jumlah data DIUKUR dari produksi, bukan ditebak:**

| Tab | Data | Keputusan |
|---|---|---|
| Daftar Drama | 41 drama | **dipasang** (permintaan eksplisit) |
| Daftar video Playly (`PlaylyVideoPicker`) | ratusan | **dipasang** — temuan telusur, selama ini digambar SEMUA sekaligus |
| Link download (`PlaylyUnduhanManager`) | ratusan | **dipasang** — sama |
| Panel visibilitas IMDb (`PlaylyVisibilityManager`) | ratusan | sudah punya keduanya sejak 2026-11-06 |
| Kelola Admin | 5 orang | **tidak** — muat satu layar |
| Pemilih IMDb (`PlaylyImdbPicker`) | ≤10 kandidat | **tidak** — sudah punya kotak cari sendiri |
| Bagian aktif Playly | 4-5 bagian | **tidak** |

**FONDASI BERSAMA — ini yang membuat "seragam" bukan sekadar "mirip":**
- `app/components/admin/useDaftarAdmin.ts` (BARU) — menyatukan tiga keputusan yang selalu muncul
  bersama: saring dengan ketikan → jepit nomor halaman → potong baris yang tampil. Aturan aslinya
  TETAP di `lib/pencarian.ts` & `lib/paginasi.ts` supaya bisa diuji tanpa React; hook ini cuma
  menyimpan state.
- `app/components/admin/KotakCariDaftar.tsx` (BARU) — kotak cari seragam: tombol ×, Escape
  mengosongkan, jumlah hasil di sebelahnya.

⚠️ **JANGAN salin-tempel pola ini ke daftar keempat nanti** — pakai hook + komponennya. Empat
salinan pasti menyimpang (satu memakai ukuran bawaan beda, satu lupa menjepit nomor halaman).
Dikunci oleh tes: `tests/admin-daftar-seragam.test.ts` membaca ketiga berkas dan menuntut
`useDaftarAdmin` + `KotakCariDaftar` + `PaginasiDaftar` ada di semuanya.

💡 **Pencariannya memakai `lib/pencarian.ts` yang SAMA dengan pencarian penonton**, jadi
"CEO" = "ceo" = "Ceo" dan aksen diratakan di mana pun — bukan logika kedua yang bisa menyimpang.

🪤 **Nomor halaman dijepit SAAT RENDER, bukan lewat efek.** Mengetik di kotak cari memendekkan
daftar sehingga nomor halaman lama keluar rentang; lewat efek ada satu render di mana daftarnya
KOSONG, dan layar kosong terbaca seperti panel rusak. Alasan lengkap di `lib/paginasi.ts`.

💡 Layar kosong dibedakan DUA sebab karena tindakannya berbeda: katalog memang kosong (tambah
drama) vs ketikan tak cocok (tombol "Kosongkan pencarian").

**Bukti:** `npm run gerbang` LOLOS 5/5 — build sukses, `tsc` 0 error, **2150 tes / 150 berkas
hijau**. Tes baru `tests/admin-daftar-seragam.test.ts` (7 tes) **menghitung baris yang
BENAR-BENAR digambar** — kesalahan paling mudah saat memasang paginasi adalah tetap memetakan
daftar penuh sambil memasang tombol halaman di bawahnya: tombolnya jadi hiasan, nol error, nol
tes merah, baru ketahuan kalau ada yang mengklik.

**Verifikasi SESUDAH tayang** lewat sidik-jari bundle (panel admin dirender di browser, jadi HTML
server tidak membuktikan apa pun): `"Cari judul, kategori, atau ID"` · `"Kosongkan pencarian"` ·
`"Sebelumnya"` ADA di chunk `/admin`; `"Cari judul video"` ADA di chunk `/admin/videos/playly`.

---

## 2026-11-09 — ℹ️ "Beranda tidak semua ada durasi" — BUKAN bug, nol kode diubah

Owner melapor sesudah pengisian massal. Diukur, bukan ditebak:
- `/api/dramas` produksi → **40 dari 40 serial** punya durasi tergambar. Data LENGKAP.
- Beranda saat dicek pertama → **20 label durasi dari 97 kartu**, dan angkanya nilai LAMA
  (`1:47`, `1:26`, `22:37`) — yaitu yang diisi manual owner SEBELUM pengukuran massal.
- Header balasan: `x-nextjs-cache: HIT`, `Cache-Control: s-maxage=60, stale-while-revalidate=…`
- Dicek ulang beberapa saat kemudian → **98 label durasi dari 97 kartu**. Lengkap.

**Sebabnya ISR**: `app/page.tsx` & `app/beranda/page.tsx` memakai `export const revalidate = 60`,
dan `CATALOG_TTL_SECONDS = 60` di `lib/dramas.ts`. Halaman jadi disimpan; perubahan katalog butuh
sampai ~60 detik + satu kunjungan untuk menggantikan versi simpanan. **Itu rancangan, bukan
kerusakan — jangan "perbaiki" dengan mematikan cache.**

📌 Pelajaran untuk sesi berikutnya: laporan "sebagian data tidak muncul" sesudah perubahan katalog
WAJIB dicek dulu ke `/api/dramas` (sumber) sebelum menyentuh kode tampilan. Di sini datanya sudah
benar sejak awal.

---

## 2026-11-09 — ✅ `77b68eb` TAYANG: PERBAIKAN pengukur durasi (2 cacat, 41/41 gagal → 5/5 terbaca)

> 🔴 **Rilis `5402dca` tayang dengan fitur "Ukur dari video" RUSAK TOTAL** — owner melapor
> "sebagian gagal", padahal panelnya menulis **"0 terbaca dari 41"**. Kegagalan merata = satu
> penyebab. Ternyata **DUA cacat bertumpuk**, diperbaiki di `77b68eb`.
>
> **Cacat 1 (membuat kegagalan 100%):** pembaca cuma meminta 256KB **AWAL** berkas. Seluruh 41
> video DramaKu berbentuk `ftyp · free · mdat` — atom `moov` (tempat durasi) duduk di **paling
> belakang**. Komentar kodenya sendiri sudah menyebut ini "batas yang diketahui" tapi
> memperlakukannya sebagai kasus langka; ternyata itu bentuk SEMUA berkas. Perbaikan:
> `JANGKAUAN_DICOBA` = `bytes=0-262143` lalu `bytes=-262144` (suffix range HTTP).
>
> **Cacat 2 (lebih berbahaya):** offset byte di dalam atom `mvhd` **meleset 4 byte** — `timescale`
> dibaca di +12 (seharusnya +16), versi 1 di +20 (seharusnya +24), sehingga yang terbaca sebagai
> timescale sebenarnya `modification_time`. Dari berkas produksi hasilnya **0,00000026 detik**:
> bukan error, cuma salah. **Kalau cacat 1 saja yang diperbaiki, 41 drama memajang "0:00" dan tak
> ada yang melapor.**
>
> ⭐ **KENAPA 12 TES HIJAU TIDAK MENANGKAPNYA — pelajaran terpenting sesi ini.** Helper `mvhd()`
> di tesnya MENULIS byte pada offset yang sama salahnya dengan kodenya. Tesnya memvalidasi kode
> terhadap asumsi kode itu sendiri, lalu lolos gerbang, lolos `tsc`, dan TAYANG. Helper kini
> ditulis dari spesifikasi ISO/IEC 14496-12, + satu tes mengunci angka NYATA berkas produksi
> (`timescale 1000 · duration 135600 → 2:16`) yang mustahil cocok kalau offsetnya bergeser lagi.
> + penjaga kecocokan-palsu (ukuran atom wajib 108/120 — tanpa itu berkas produksi menghasilkan
> `timescale 3.865.645.486`). Pelajaran lengkap: `docs/lintasai/INDEX.md`.
>
> 💡 **Nol angka sampah masuk katalog**, karena endpoint ini sengaja MEMBACA saja dan hasilnya
> ditahan di layar sampai owner menekan Simpan. Pola "ukur → tinjau → simpan" terbukti bukan
> kehati-hatian berlebihan.
>
> **Bukti SESUDAH TAYANG** (login admin produksi → panggil pengukur sungguhan, GET = nol tulis):
> `2.00` (120 dtk) putrinya-disakiti · `2.16` (136) permaisuri-bangkit · `2.07` (127)
> guru-misterius · `2.00` satu-pukulan-menantu · `2.00` dikira-sopir-lemah — **5 dari 5 terbaca**,
> semuanya di rentang 2 menit (wajar untuk drama pendek).
>
> 📌 **Untuk owner:** drama "Putrinya Disakiti" terukur **2.00**, sedangkan isian tangan owner
> `1.47` — selisih 13 detik. Karena `1.47` sudah tergambar sah, panel massal TIDAK mencentangnya
> otomatis (pagar "jangan timpa isian tangan"). Centang manual kalau mau memakai hasil ukur.

## 2026-11-09 — ✅ `5402dca` TAYANG: durasi serial (poster + detail + tiap episode) + pengisi otomatis

> ✅ **TAYANG 2026-11-09, deploy ~60 detik, downtime nol.** Gerbang `npm run gerbang` LOLOS 5/5.
> Dual push `dramaku` → `origin`, fast-forward. Diverifikasi di situs SUNGGUHAN (bukan dari build
> hijau — itu jebakan yang sudah tercatat 28 Okt):
> `/drama/putrinya-disakiti-dewa-perang-akhirnya-bangkit` → poster `1:47`, keterangan
> `2025 · 1:47 · 55 episode · IMDb 8.9/10`, **55 baris episode** `Belum · 1:47`, nol "Durasi —";
> beranda → nol label `01:59` palsu (yang `01:56` tersisa itu FILM, jam:menit — benar).
>
> 🪤 **GERBANG SEMPAT BERHENTI — dan ini yang perlu diwarisi sesi berikutnya.**
> Percobaan pertama: `tests/beli-lalu-tonton.test.ts` merah 4 tes (+1 timeout di
> `jeda-koin-iklan`). TIDAK diulang buta sampai hijau — itu persis "tes hijau palsu" yang
> dicatat repo ini. Yang dilakukan: jalankan terpisah (hijau) → jalankan penuh lagi (merah 4) →
> pasangkan dengan tes baru (hijau) → jalankan penuh lagi (hijau 2138). Kesimpulan berbukti:
> berkas itu **flaky**, sebabnya struktural — ia menunggu dengan `await act(async () => {})`
> bergelombang **TETAP** alih-alih menunggu KONDISI, jadi saat mesin sibuk (RDP bersama ~84
> penyewa) rantai fetch palsunya belum selesai dan `src` belum terpasang. `FeedPlayer.tsx`
> **tidak mengimpor satu pun** berkas yang diubah rilis ini (diperiksa langsung), jadi
> kerapuhannya pra-ada, bukan dibawa perubahan durasi.
> ⏸️ **BELUM diperbaiki.** Perbaikan yang benar: ganti gelombang tetap jadi menunggu kondisi
> (mis. `vi.waitFor` sampai `src` terpasang). Menyentuh 4 tes penjaga paywall yang penting, jadi
> menunggu keputusan owner. Selama belum diperbaiki, gerbang bisa berhenti acak pada rilis
> BERIKUTNYA juga — jangan panik, selidiki dulu seperti di atas.

### Bagian 1 — aturan durasi

**Permintaan owner:** panel admin menulis "Durasi (tidak dipakai untuk serial)", padahal owner
butuh durasi tampil di drama juga. Owner mengisi `1.47` untuk drama 55 episode. Kalimat
penentunya, sesudah melihat temuan di bawah: *"intinya aku mau di setiap episode dan poster ada
durasinya"*.

**⚠️ KEPUTUSAN YANG BERUBAH DI TENGAH SESI — baca ini sebelum menyentuh durasi lagi.**
Popup pertama dijawab `1.47` = **1 jam 47 menit**. Dikerjakan begitu, lalu diuji di localhost dan
ketahuan tidak mungkin: drama pendek 38-102 episode, dan satu judul berisi `"22.37"` yang berarti
22 JAM per episode. Owner ditanya ulang dengan data di tangan dan menjawab **1-2 menit** →
`1.47` = **1 menit 47 detik**. Jadi: **SERIAL = menit:detik, FILM = jam:menit.** Teks `"1.47"`
yang sama persis berarti dua hal berbeda tergantung `kind` — itu disengaja, jangan "dirapikan"
jadi satu aturan.

**🪤 TEMUAN TERBESAR — `"119 min"` di 25 dari 40 serial.** Dugaan pertama (sisa OMDb) **SALAH**,
dan sempat tertulis di komentar kode sebelum dikoreksi. Yang benar: itu **isian massal keputusan
owner 2026-09-22**, `supabase_migrations/isi_lencana_awal_dramas.sql`. Berkas SQL itu menyatakan
sendiri angkanya *"BUKAN hasil pembacaan berkas video, IMDb, atau sumber lain"*, dan aman waktu
itu justru karena **poster serial belum memajang durasi sama sekali** — catatannya menulis nilai
ini *"hanya terlihat kalau judulnya diubah jadi film"*. Begitu serial ikut memajang durasi,
beranda lokal langsung menampilkan **147 label `01:59`** untuk episode yang sebenarnya 1-3 menit.
Terlihat sah, nol error, tak ada yang akan melapor.

**Cara menutupnya TANPA menanam tebakan di kode:** aturan umum *"durasi episode ditulis
menit:detik"*. Bentuk bersatuan (`"119 min"`, `"2 jam 45 menit"`) otomatis tidak dikenali sebagai
durasi episode → tidak digambar. Angka `119` **sengaja tidak ada di dalam kode** — kalau
di-hardcode, film yang suatu hari benar-benar 119 menit ikut hilang tanpa sebab.

**Yang berubah:**
- `lib/format.ts` — `detikDariDurasiEpisode()` (baca `"M.SS"`/`"M:SS"`) + `durasiTayangan(runtime,
  film)` yang jadi **satu-satunya** aturan durasi, dipakai poster, halaman detail, daftar episode,
  dan panel admin sekaligus. Pola jam digital juga ditambahkan ke `menitDariRuntime` untuk FILM.
- `lib/lencana-kartu.ts` — `kananBawah` serial diisi durasi. **Membatalkan** aturan 2026-10-16
  yang mengosongkan pojok itu untuk serial. Tanpa label cadangan (film tetap menulis "FILM"
  karena pojok itu merangkap penanda jenis).
- `app/components/EpisodeList.tsx` — prop baru `durasiBaku`. **Ini bagian "setiap episode"-nya.**
  Sebelumnya angka di baris episode HANYA datang dari riwayat tonton penonton
  (`episodeDurationSec` ← `durationSec` yang dilaporkan pemutar), jadi episode yang belum pernah
  dibuka selalu tertulis "Durasi —". Riwayat tonton tetap MENANG kalau ada — itu durasi berkas
  video yang sebenarnya; `durasiBaku` cuma cadangan satu-angka-untuk-semua.
- `app/components/film/PanelEpisode.tsx` + `app/drama/[id]/page.tsx` — meneruskan nilainya.
- `app/components/admin/DramaForm.tsx` — label "Durasi per episode", placeholder `1.47`, bantuan
  menyebut MENIT.DETIK, dan deskripsi kotak Lencana dibetulkan (sejak 2026-10-16 jumlah episode
  ada di kanan-**atas**, teks lama masih menulis kanan-bawah).
- `app/drama/[id]/page.tsx` — baris keterangan dirakit jadi satu daftar `keterangan`; ikut menutup
  cacat lama di mana pemisah `·` dihitung dari `drama.runtime` mentah sehingga `"N/A"` menyisakan
  pemisah menggantung di depan "N ditonton".
- Tes: `tests/lencana-kartu.test.ts` + `tests/poster-lencana-render.test.ts`.

**⚠️ Tes yang mengunci aturan LAMA sengaja diubah, bukan dihapus** — "serial yang kebetulan punya
runtime TIDAK memajang durasi" kini jadi kebalikannya. Kalau sesi berikut mengira ada kemunduran:
tidak, itu keputusan owner 2026-11-09 yang menimpa keputusan 2026-10-16.

**Bukti dijalankan:** `npm test` → **2115 tes / 147 berkas hijau, exit 0**. `npx tsc --noEmit` →
**exit 0**. Diuji juga di server dev lokal (127.0.0.1:3055, memakai Supabase produksi):
- beranda: `01:59` × 147 **hilang**; muncul `1:47`, `1:26`, `1:15`, `1:29`, `2:41`
- `/drama/putrinya-disakiti-dewa-perang-akhirnya-bangkit`: poster `1:47`, keterangan
  `2025 · 1:47 · 55 episode · IMDb 8.9/10`, dan **55 baris episode** `Belum · 1:47` — nol "Durasi —"
- `/drama/permaisuri-bangkit-di-dunia-modern` (berisi `"119 min"`): nol label durasi, 62 baris
  episode "Belum" tanpa angka — jujur, bukan angka palsu

ℹ️ `0:00` yang muncul di beranda **bukan** dari perubahan ini (ada sebelum & sesudah). Itu kartu
video **Playly** — `KartuVideo.tsx:101` hanya menyaring `durationLabel === "-"`, sedangkan server
Playly mengirim `0:00`. Cacat terpisah, belum ditawarkan ke owner.

### Bagian 2 — pengisi durasi OTOMATIS (owner: "buat otomatis, saya cukup edit sedikit")

**Yang dibangun:** tombol **"Ukur dari video"** di sebelah kolom Durasi panel admin. Sekali klik,
server membaca durasi SUNGGUHAN dari berkas video lalu mengisi kolomnya. Owner tinggal memeriksa
dan menekan Simpan.

- `lib/durasi-video.ts` (BARU) — `detikDariHeaderMp4()` membaca atom `mvhd` dari 256KB pertama
  berkas, tanpa ffprobe (tidak terpasang di server) dan tanpa mengunduh video penuh.
  `detikKeDurasiEpisode()` mengubahnya ke bentuk "1.47" yang sama dengan ketikan owner.
- `app/api/admin/durasi/route.ts` (BARU) — admin-only, **MEMBACA saja, tidak menyimpan** (§3.7).
  Penyimpanan tetap lewat tombol Simpan biasa, supaya angkanya dilihat manusia dulu — isian massal
  2026-09-22 jadi masalah justru karena angkanya masuk katalog tanpa pernah dilihat siapa pun.
- `lib/admin-api.ts` + `app/admin/page.tsx` + `app/components/admin/DramaForm.tsx` — tombol &
  penyambungnya, mengikuti pola `onScan` yang sudah ada (logika jaringan di halaman, DramaForm
  tetap komponen tampilan).

**🔑 KENAPA HARUS DI SERVER, bukan skrip di komputer owner — jangan coba ulang jalur itu.**
Berkas video dijaga tanda tangan (`lib/video-signature.ts`) yang butuh `VIDEO_SIGNING_SECRET`.
Diukur sesi ini: tunnel HIDUP (alamat tersimpan di `app_data.videobase`, diperbarui 03:05 hari
ini), tapi tiap berkas membalas **403** tanpa tanda tangan. Kunci itu ada di panel hosting dan
TIDAK boleh disalin ke komputer kerja owner — mesin RDP sewaan bersama ~84 penyewa (§5.2).

**Bukti dijalankan:** `npm test` → **2127 tes / 148 berkas hijau, exit 0**. `npx tsc --noEmit` →
**exit 0**. `tests/durasi-video.test.ts` (12 tes) merakit potongan byte `mvhd` buatan, jadi
pembacanya teruji tanpa video asli — termasuk mvhd versi 1 (tata letak berbeda; kalau versinya
diabaikan hasilnya angka sampah yang tetap terlihat seperti durasi) dan penanda
`duration = 0xFFFFFFFF` ("panjang tak diketahui") yang ditolak, bukan dibagi.
Endpoint diuji lewat jalur asli di localhost (login admin → cookie sesi):
`401` tanpa login · `400` untuk `id=../../etc/passwd`, `id` kosong, `ep=0` ·
`502` + pesan "periksa VIDEO_SIGNING_SECRET" untuk drama nyata — persis yang diharapkan di
localhost, dan membuktikan jalurnya hidup sampai menyentuh tunnel.

**⚠️ BELUM TERBUKTI:** pembacaan video SUNGGUHAN menghasilkan angka benar. Itu tidak bisa diuji
dari mesin owner (alasan di atas), hanya setelah tayang. Aman dicoba di produksi karena endpoint
ini **tidak menyimpan apa pun** — gagal = pesan error, nol perubahan data.

### Bagian 3 — pengisian MASSAL (owner: "lanjut ke massal dulu")

**Yang dibangun:** panel **"Isi durasi otomatis dari video"** di atas Daftar Drama panel admin.
Ukur semua judul sekali jalan → tabel hasil → centang → Simpan.

- `app/components/admin/DurasiUkurSemua.tsx` (BARU) — meniru pola
  `PlaylyCocokkanSemua.tsx`: satu per satu + jeda 200ms + bisa dihentikan di tengah +
  **TINJAU DULU, BARU SIMPAN**. Tabelnya memperlihatkan nilai sekarang, hasil ukur, DAN bentuk
  yang akan tergambar di poster — tiga kolom itu sengaja berdampingan supaya angka yang tak akan
  pernah tergambar langsung kelihatan.
- `POST /api/admin/durasi` (di route yang sama) — **endpoint SEMPIT: hanya kolom `runtime`.**
  Klien cuma boleh mengirim `id` + `runtime`; isi drama selebihnya dibaca ulang dari database
  lalu ditulis balik apa adanya.
- `lib/durasi-video.ts` — `durasinyaSudahBenar()` + `dramaButuhDurasi()` dipindah ke lib
  (bukan di dalam komponen) supaya bisa diuji tanpa merender apa pun — pola yang sama dipakai
  `videoBelumDicocokkan` di `lib/playly-imdb.ts`.

**⚠️ KENAPA endpoint sendiri, BUKAN `POST /api/admin/drama` — jangan "disederhanakan" nanti.**
Endpoint itu menerima SELURUH data drama (route.ts:138). Dipakai untuk mengubah satu kolom pada
40 drama, ia memaksa klien mengirim ulang seluruh isi tiap drama — dan satu field yang terlewat
akan MENGHAPUS data yang benar, diam-diam, 40 kali.

**Pagar "jangan timpa isian tangan":** drama yang durasinya SUDAH tergambar tidak dicentang
otomatis. Hasil ukurnya tetap ditampilkan untuk dibandingkan; yang ditahan cuma centangnya.

**Bukti dijalankan:** `npm test` → **2138 tes / 149 berkas hijau, exit 0**. `npx tsc --noEmit` →
**exit 0**. Tes baru: `tests/admin-durasi-route.test.ts` (6 tes, database dipalsukan) +
5 tes pagar di `tests/durasi-video.test.ts`. Yang terpenting di antaranya: body berisi
`title`/`premium`/`synopsis`/`episodes` palsu dikirim bersama `runtime` → **hanya runtime yang
berubah**, sisanya utuh (dibandingkan sebagai satu objek, bukan field per field, supaya field
yang hilang tetap tertangkap saat katalog menambah kolom baru).

Pagar diuji juga lewat jalur ASLI di localhost (login admin → cookie), **sengaja hanya kasus yang
DITOLAK** karena localhost tersambung ke Supabase produksi — izin menulis milik owner, bukan tes:
`400` path traversal · `400` id kosong · `400` runtime hilang/spasi · `404` id tak ada di katalog
(penting: `upsertDrama` akan MEMBUAT baris kalau id belum ada — tanpa penjaga ini salah ketik id
menghasilkan drama hantu) · `422` serial diberi `"119 min"`. Nol penulisan dari keenamnya.

**⚠️ MASIH BELUM TERBUKTI, sama seperti Bagian 2:** pembacaan video SUNGGUHAN. Butuh
`VIDEO_SIGNING_SECRET` yang hanya ada di panel hosting. Di localhost semua pengukuran membalas
502 — itu yang diharapkan, bukan bug. Konsekuensinya: **tabel hasil ukur baru bisa dilihat
sesudah rilis.**

**✅ TAYANG di `5402dca`.** Cara memakainya: buka panel admin → Daftar Drama →
"Mulai ukur" → periksa tabel → Simpan. 25 serial ber-`"119 min"` akan tercentang otomatis;
drama yang durasinya sudah benar TIDAK.

---

## 2026-11-09 — 🩺 Pemeriksaan kondisi: Supabase & Playly PULIH, `dramaku.com` akhirnya terdiagnosis

Sesi dibuka dengan `lanjut dari handoff`. **Nol kode diubah, nol rilis, nol commit kode.** Yang
dikerjakan adalah perintah yang catatan ini tulis sendiri untuk sesi berikutnya: *"Sebelum
menyimpulkan apa pun di sesi berikutnya: uji ulang dulu."* Ternyata itu mengubah gambaran besar.

### Apa yang diukur, dan angkanya

| Yang diuji | 2026-11-07 | 2026-11-09 |
|---|---|---|
| Supabase REST `dramas?limit=1` (`Accept-Profile: dramaapp`) | **402** dibatasi | ✅ **200** |
| `/api/dramas` produksi | **500** | ✅ **200** — **41 judul** |
| `/film` | 200 tapi **nol film** | ✅ **200** — **369 judul** + poster Playly |
| `/drama/<id>` · `/feed/<id>` | **500** | ✅ **200** (2 tag `<video>`, tombol Jeda·Pengaturan·Posisi video) |
| Playly `/api/public-video?id=1788929757376` | **500 `galat_database`** | ✅ **200 `ok:true`** |
| Playly `/api/public-video?id=1788933611579` | **500 `galat_database`** | ⚠️ **404 `not_found`** (video memang hilang di sisi mitra) |
| `dramaku.com` | `http=000` dicatat sbg gangguan | ✅ **alarm palsu** — bukan domain kita, lihat ralat di bawah |

Delapan alamat penonton + akun (`/`, `/beranda`, `/film`, `/discover`, `/katalog`, `/api/dramas`,
`/my-list`, `/profile`) semua **200**.

⚠️ **Jebakan sampel uji yang baru:** videoId `1788933611579` sekarang membalas **404 `not_found`**,
bukan 500. Itu BUKAN tanda server Playly masih rusak — videonya memang sudah tidak ada di sisi
mitra. Kalau sesi berikutnya memakai id itu untuk menguji Playly, ia akan salah menyimpulkan
"masih mati". Pakai `1788929757376`, atau ambil id segar dari `data/playly.json` → `cadangan`.

### 🪤 Pelajaran: gangguan penyedia itu BERBATAS WAKTU — ukur ulang sebelum membangun penangkalnya

Catatan 2026-11-07 menyimpulkan *"memulihkan Supabase saja TIDAK akan memunculkan kembali film"*
dan mendaftar **"empat lapis daftar film mati SEMUA"**. Kesimpulan itu benar **pada hari itu**, tapi
dua hari kemudian dua lapis terbesar pulih **sendiri**, nol baris kode diubah.

Kalau sesi ini langsung percaya catatan lama, kandidat pekerjaannya adalah "bangun cadangan katalog
yang lebih tahan" — kode permanen untuk masalah sementara, yang harus dirawat selamanya
(AGENTS.md §4.4). Aturan praktisnya: **status gangguan pihak ketiga di catatan WAJIB diuji ulang di
awal sesi**, sama seperti status "belum di-push" yang wajib dicek lewat `git fetch` (pelajaran
2026-11-05).

### 🔎 `dramaku.com`: ditelusuri, lalu DIRALAT — ternyata bukan domain kita

Ini satu-satunya gangguan yang tersisa, dan 2026-11-07 ia tercatat *"Belum ditelusuri sebabnya
(DNS? domain custom di Railway?) — jangan diklaim sudah diperiksa."* Sekarang sudah diperiksa.

**Rantai buktinya:**

1. `https://dramaku.com` → `http=000` (timeout 20 dtk) · `http://dramaku.com` → `http=000` ·
   `https://www.dramaku.com` → `http=000`. Tidak ada TLS handshake sama sekali — koneksi TCP-nya
   saja tidak pernah terbuka.
2. `nslookup -type=NS dramaku.com` → **`ns3.afternic.com`, `ns4.afternic.com`**. Afternic itu pasar
   jual-beli domain (milik GoDaddy). **Inilah temuan kuncinya:** DNS domain ini tidak dipegang oleh
   kita, melainkan oleh halaman parkir marketplace.
3. A record → `13.248.169.48` + `76.223.54.146`. Reverse-DNS keduanya
   `a904c694c05102f30.awsglobalaccelerator.com` — infrastruktur parkir itu. **Bukan** Railway:
   `dramaapp-production-9e88.up.railway.app` dari mesin yang sama resolve ke `153.52.255.78`.
4. Diuji langsung ke tiap IP dengan `curl --resolve dramaku.com:443:<ip>` → dua-duanya timeout.
5. RDAP Verisign (`https://rdap.verisign.com/com/v1/domain/dramaku.com`): status **`active`**,
   registrar **Dynadot** (IANA 472), registrasi **2024-11-03**, kedaluwarsa **2027-11-03**.
   Jadi domainnya **tidak** kedaluwarsa dan **tidak** hilang.

**❌ RALAT — kesimpulan di atas BENAR sebagai pengukuran, tapi SALAH sebagai kesimpulan.**

Versi pertama seksi ini (ditulis pagi 2026-11-09) menyimpulkan *"nama domainnya masih milik kita"*
dan menyuruh owner masuk panel registrar Dynadot untuk mengganti nameserver. **Itu keliru.** Owner
membacanya lalu menjawab: *"seingat saya belum minta ada yang diganti"* — dan ingatannya benar.
Penelusuran lanjutan membuktikan domain itu **tidak pernah milik project ini**.

**Bukti bahwa `dramaku.com` bukan milik kita — lima, saling menguatkan:**

1. `docs/pengajuan-domain-sendiri.md` (2026-10-15) adalah **proposal MEMBELI domain**. `dramaku.com`
   muncul di sana sebagai **contoh nama**, bukan milik: *"Satu nama domain, misalnya `dramaku.com`
   atau `dramaku.id`"*. Langkah pertama bila disetujui: *"Owner **membeli** domain di registrar
   pilihan (Rumahweb / Niagahoster / Domainesia)."*
2. `docs/migrasi-railway-tahap6-pindah-domain.md:7` — *"Tahap ini **BELUM dimulai** dan sengaja
   ditahan."*
3. `NEXT_PUBLIC_SITE_URL` **tidak diisi** di `.env.local`. Produksi membuktikannya: `canonical`,
   `og:url`, dan seluruh `<loc>` di `sitemap.xml` memakai alamat Railway — **nol** rujukan ke
   `dramaku.com`.
4. Di seluruh kode, `dramaku.com` muncul **satu kali**: contoh di pesan error `lib/site.ts:61`.
   (`admin@dramaku.com` di `data/admins.json` itu alamat email bawaan, tidak ada hubungannya dengan
   DNS situs.)
5. RDAP: terdaftar **2024-11-03** di **Dynadot** — hampir **dua tahun sebelum** proposal beli domain
   ditulis. Mustahil itu hasil pembelian kita.

**Artinya yang BENAR:** `dramaku.com` milik **orang lain**, terdaftar 2024, dan diparkir di
marketplace Afternic. Ia tidak menjawab karena memang bukan situs kita — bukan karena rusak.
Tiga domain serumpun juga sudah dimiliki orang lain: `dramaku.id` & `dramaku.net` (nameserver
Cloudflare) dan `dramaku.org` (siteprotect).

**Yang harus dilakukan: TIDAK ADA.** Tidak ada yang rusak, tidak ada yang perlu diperbaiki, dan
tidak ada panel yang bisa owner masuki — panel domain itu milik pemilik lain. Yang tersisa hanyalah
keputusan bisnis lama yang memang sengaja ditahan: beli domain sendiri atau tidak
(±Rp200.000/tahun, `docs/pengajuan-domain-sendiri.md`).

⚠️ Kalau suatu saat owner menginginkan nama `dramaku.com` **secara spesifik**, itu pembelian
**aftermarket** dari pemiliknya sekarang — harganya jauh di atas harga domain baru dan **belum
pernah dicek** (halaman jual Afternic tidak bisa dibuka dari mesin ini; jangan mengarang angkanya).

### 🪤 PELAJARAN — contoh di dokumen jangan naik pangkat jadi alarm produksi

Ini bagian yang layak diingat, jauh lebih berharga daripada domainnya sendiri.

Rantainya: sebuah nama yang cuma **contoh** di dokumen proposal (`misalnya dramaku.com`) ikut
terbawa ke blok peringatan produksi di `HANDOFF.md` 2026-11-07 → diukur dengan `curl` → `http=000`
→ dicatat sebagai gangguan sejajar dengan Supabase 402 dan Playly 500 → bertahan **dua hari di tiga
berkas catatan** → pagi 2026-11-09 malah "ditelusuri sampai akar" dan melahirkan **tiga langkah
perbaikan yang mustahil dikerjakan**. Yang memutus rantai itu bukan mesin, melainkan **satu kalimat
ingatan owner**.

Kenapa pengukurannya tidak menolong: `nslookup`, `curl`, dan RDAP semuanya menjawab pertanyaan
*"kenapa alamat ini tidak menjawab?"* dengan rapi — tapi tak satu pun menjawab pertanyaan yang
seharusnya ditanyakan lebih dulu, yaitu **"alamat ini memang milik kita atau bukan?"**. Pengukuran
yang teliti atas pertanyaan yang salah tetap menghasilkan kesimpulan yang salah, dan justru terlihat
meyakinkan karena angkanya banyak.

**Aturan yang berlaku seterusnya:** sebelum menaruh alamat apa pun di blok peringatan produksi,
buktikan dulu alamat itu milik project ini — ada di `NEXT_PUBLIC_SITE_URL`, di panel hosting, atau
di catatan pembelian. Muncul di dokumen **bukan** bukti kepemilikan.


✅ **Diperiksa dan AMAN: domain mati ini tidak merusak SEO.** Dulu ada risiko nyata soal ini
(`lib/site.ts:12-20` mencatat alamat cadangan yang menunjuk situs mati = canonical + sitemap
mengarahkan Google ke ketiadaan). Diukur di HTML yang benar-benar dikirim produksi:
`<link rel="canonical">`, `og:url`, dan seluruh `<loc>` di `sitemap.xml` memakai
`https://dramaapp-production-9e88.up.railway.app`. Nol rujukan ke `dramaku.com`.

⚠️ **Batas pengukuran (jujur):** semua timeout di atas diukur dari mesin kerja ini, yaitu server RDP
bersama. Tiga host lain di port 443 dari mesin yang SAMA (Railway, Supabase, Playly) terjawab
normal, jadi penyumbatan lokal tidak bisa menjelaskan hasilnya — tapi kepastian penuh butuh owner
membuka `dramaku.com` dari HP sendiri.

### ✅ Rilis `ae0a8a7` — TAYANG (catatan saja, nol kode produksi)

Owner: *"commit lalu push"*. Gerbang `npm run gerbang` **kelima pemeriksaan HIJAU (exit 0)** — build
sukses · `tsc` 0 error · **2105 tes / 147 berkas lulus** · nol berkas rahasia di antrean. Dual push
`d7bd07d..ae0a8a7`, cermin `dramaku` dulu lalu produksi `origin`, **fast-forward murni**.

- **Deploy Railway sukses 82 detik** — deployment `7645540569` dibuat `02:27:53Z`, `success`
  `02:29:15Z`. Dibuktikan lewat `gh api repos/.../deployments/<id>/statuses`, **bukan** tebakan dari
  HTML (PELAJARAN 2 di seksi `eeb339e`).
- **Downtime NOL** — `/beranda` = `200` di setiap pengecekan selama pergantian versi.
- **Smoke test 10 alamat semua `200`**: `/` `/beranda` `/film` `/discover` `/katalog` `/api/dramas`
  `/my-list` `/profile` `/drama/<id>` `/feed/<id>`. Katalog utuh: 41 judul di `/api/dramas`, dan
  `/film` **489 judul** — naik dari 369 yang diukur pagi, jadi pemulihan katalog memang masih
  berjalan bertahap sepanjang hari.

### 🪤 DUA jebakan verifikasi deploy yang ditemukan di rilis ini

**1. Deployment "Production" yang `success` itu VERCEL, bukan Railway.** Skrip pantauan pertama saya
mengambil deployment **paling baru** (`.[0]`) lalu menunggu statusnya `success` — dan melaporkan
"SUKSES" padahal yang sukses adalah `dramaapp-81kkmt7d3-dramaapp.vercel.app`, sementara Railway
(host produksi sebenarnya) masih `in_progress`. Dua deployment dibuat untuk sha yang sama, dan
**nama environment-nya menyesatkan**: Vercel memakai `Production`, Railway memakai
`ravishing-adaptation / production`. **Cara benar: kunci ke ID deployment Railway**, atau saring
berdasarkan `environment_url` yang mengandung `railway`. Jangan pernah pakai `.[0]` saja.
➡️ Ini alasan konkret tambahan untuk pengingat lama **MATIKAN `dramaapp.vercel.app`** yang masih
menggantung: selama Vercel ikut menerima deploy, setiap verifikasi rilis punya jebakan ini.

**2. Jam mesin kerja tertinggal ±13 menit** (sudah pernah dicatat, terbukti lagi di sini). `git push`
tercatat `02:14:23Z` menurut jam lokal, sementara GitHub mencatat deployment dibuat `02:27:53Z`.
Selisih 13,5 menit itu **bukan** deploy yang lambat — itu jam mesin. **Hitung durasi deploy dari dua
stempel waktu GitHub saja** (`created_at` → `status success`), jangan campur dengan jam lokal;
kalau dicampur, laporannya jadi "deploy 13 menit" yang salah besar.

### Posisi repo & antrean

- `HEAD` = `origin/main` = `dramaku/main` = **`d7bd07d`**, working tree **bersih** (diverifikasi
  sesudah `git fetch origin` + `git fetch dramaku`).
- **Nol antrean rilis.** Diuji per-branch: nol branch di `origin` maupun `dramaku` yang punya commit
  di luar `main` (`git rev-list --count main..<branch>` = 0 untuk semuanya).
- Rilis terakhir tetap **`eeb339e`** (+ commit docs `d7bd07d`).

### 🧹 Dua catatan BASI yang dibetulkan di sesi ini

1. Baris **"Terakhir diisi"** di kepala berkas ini masih menceritakan `4fb6ecf` (rilis 19 commit),
   padahal **dua rilis datang sesudahnya** (`6b65e0a` lalu `eeb339e`). Dikonfirmasi dengan
   `git merge-base --is-ancestor 4fb6ecf eeb339e` → benar, `4fb6ecf` yang lebih lama.
2. Baris **"Rilis terakhir:"** menunjuk `4fb6ecf` dengan alasan yang sama → dibetulkan ke `eeb339e`.

Pelajarannya sama dengan 2026-11-05: **sesi yang menambahkan seksi tanggal baru sering lupa
memperbarui ringkasan di kepala berkas**, sehingga sesi berikutnya membaca status rilis yang salah
di baris paling pertama yang ia baca.

### 📦 ARSIP — isi dua blok peringatan merah 2026-11-07 yang dihapus dari kepala berkas

Disimpan utuh di bawah ini supaya nol baris dibuang (aturan 📦 UKURAN di kepala berkas). **Status
teknisnya sudah TIDAK berlaku** — Supabase 200, Playly 200, lihat tabel di atas. Yang masih berguna
dari sini: cara menyalakan pemutar Playly di lokal tanpa server sungguhan (paragraf terakhir), dan
rekam jejak bagaimana keempat lapis daftar film ditelusuri.

> 🔴 **KONDISI PRODUKSI 2026-11-07 — DATABASE SUPABASE DIBATASI (kuota egress habis).**
> Ditemukan tak sengaja saat `npm run build` rutin: Supabase membalas **HTTP 402**
> `"Service for this project is restricted due to the following violations: exceed_egress_quota.
> The project owner must upgrade their plan or remove spend caps to restore service."`
> Diuji langsung ke REST Supabase (bukan lewat aplikasi): **402** dengan kunci, jadi ini
> pembatasan di sisi Supabase — **bukan** akibat rilis `64a48fc`, dan bukan bug kode.
>
> **Dampak yang SUDAH terukur di situs sungguhan:**
> - `/api/dramas` → **500** (beberapa jam sebelumnya masih **200**).
> - Halaman penonton `/`, `/beranda`, `/film`, `/discover`, `/katalog` → masih **200**, karena
>   jatuh ke salinan/berkas lokal. ⚠️ **Jangan simpulkan "situs baik-baik saja" dari angka 200
>   itu** — isinya bisa basi dan tidak ikut berubah.
> - **Panel admin tidak bisa MENYIMPAN apa pun** (rating, kategori, jenis, kualitas,
>   sembunyikan) selama pembatasan berlaku: semuanya menulis ke Supabase.
>
> **Yang harus dilakukan (BUKAN pekerjaan AI — perlu pemilik akun Supabase):** naikkan paket
> atau lepas spend cap di dashboard Supabase project `nvblmpkwyzbpdbshyvzw`. Catatan lama
> menyebut owner **tidak punya akses dashboard** Supabase (yang ada hanya jalur SQL dari repo),
> jadi kemungkinan perlu minta ke pemegang akunnya. Kuota egress free tier juga mereset tiap
> awal siklus bulanan.
>
> **Sebelum menyimpulkan apa pun di sesi berikutnya:** uji ulang dulu —
> `curl -s -o /dev/null -w "%{http_code}" <SUPABASE_URL>/rest/v1/dramas?select=id&limit=1`
> dengan header `apikey` + `Authorization` + `Accept-Profile: dramaapp`. **402** = masih
> dibatasi · **200** = sudah pulih, hapus blok peringatan ini.
>
> ✅ **Diuji ulang 2026-11-07 ~09:00 — MASIH 402.** Pembatasan belum lepas.

> 🔴 **KONDISI PRODUKSI 2026-11-07 — SERVER PLAYLY SENDIRI JUGA MATI (temuan BARU, terpisah
> dari Supabase di atas).** Ini penting karena mengubah kesimpulan: memulihkan Supabase saja
> **TIDAK** akan memunculkan kembali film di halaman `/film`.
>
> **Yang diukur (bukan ditebak):** `GET https://playly-hosting-video.up.railway.app/api/public-video?id=<id>`
> dengan **dua videoId asli** (`1788933611579`, `1788929757376`, diambil dari `cadangan` di
> `data/playly.json`) → keduanya **HTTP 500** `{"ok":false,"error":"galat_database"}`. Jadi
> database di SISI MITRA yang bermasalah; tidak ada yang bisa kita perbaiki dari sisi kita.
> Alamat yang benar adalah yang Railway (`PLAYLY_BASE_URL` di `lib/playly-alamat.ts:24`) —
> alamat lama `playly-dashboard.vercel.app` membalas **404** dan itu bukan gejala baru, ia
> memang sudah pensiun.
>
> **Empat lapis daftar film sekarang mati SEMUA** — dicatat supaya sesi berikutnya tidak
> mengulang penelusuran yang sama: (1) Supabase **402** · (2) katalog Playly butuh kunci API
> wajib sejak 22 Sep 2026 yang **belum dipasang** ("Pasang di Setelan → Playly") ·
> (3) berkas lokal `data/playly.json` → `webhook` & `embeds` **0 item** · (4) Playly sendiri
> **500**. Akibatnya `/film` di produksi tampil **200 tapi nol film**, dengan pesan sopan
> *"Daftar video sedang tidak bisa dimuat. Ini gangguan sementara di sisi penyedia video."*
> Penanganan kodenya BENAR — jangan diburu sebagai bug.
>
> ⚠️ **`dramaku.com` TIDAK MENJAWAB** (diukur 2026-11-07: `http=000` setelah timeout 20 detik),
> padahal `dramaapp-production-9e88.up.railway.app` **200**. Jadi Railway hidup, domainnya yang
> tidak sampai. **Belum ditelusuri sebabnya** (DNS? domain custom di Railway?) — jangan
> diklaim sudah diperiksa.
>
> **Yang harus dilakukan (BUKAN pekerjaan AI):** laporkan `galat_database` ke tim Playly, dan
> putuskan soal kunci API Playly. Keduanya di luar jangkauan kode kita.
>
> **Cara melihat pemutar Playly di LOKAL selama keempat lapis itu mati** (sudah terbukti jalan
> 2026-11-07, nol baris kode project diubah): arahkan `PLAYLY_API_URL` ke server tiruan kecil
> yang membalas `/api/public-video` dengan `{"videoUrl":"<mp4 https>"}` — env MENANG atas
> bawaan di kode (`readPlaylyConfig` di `lib/playly.ts`). Lalu isi `data/playly.json` →
> `webhook` dengan 1 entri `status:"published"`, dan jalankan `next dev` dengan **SUPABASE_URL
> + SUPABASE_SERVICE_ROLE_KEY dikosongkan** (mode berkas; sekalian tidak menambah pemakaian
> kuota egress yang sedang dibatasi). 🪤 Dua jebakan: alamat video wajib **https**
> (`toHttpsUrl` menolak http polos), dan hasil `fetchPlaylyVideoUrl` di-cache **300 detik** —
> ganti alamat tanpa `rm -rf .next` + nyala ulang akan tetap menyajikan alamat lama.


---

## 2026-11-07 — ✅ TAYANG `eeb339e` (rekan): Volume Stabil DIKELUARKAN dari menu titik tiga Playly

Owner: *"Tarik sekarang"* untuk branch `feat/menu-pemutar-playly` (1 commit `179ef23`, tertinggal
24 commit dari `main`), lalu *"push"* sesudah gerbang hijau.

**Isi:** baris **Volume Stabil** dihapus dari menu titik tiga pemutar Playly. State `volumeStabil`
dibuang, `useOlahSuara` dipanggil dengan `volumeStabil: false`. **Mesinnya SENGAJA dibiarkan** —
Penguat suara memakai rantai Web Audio yang sama; memunculkan barisnya lagi cukup mengembalikan
state + baris menunya (komentar penjelasnya ada di `PlaylyPlayer.tsx`).

### 🛑 DIHENTIKAN DULU sebelum digabung — dan itu benar

Commit ini membuang fitur yang **owner bangun dari nol 2026-11-03** (`88d3429`), dan `HANDOFF.md:698`
mencatat rekan dulu **MENOLAK** membuangnya dengan alasan itu — penolakan yang saat itu dinilai
*"keputusan yang benar"*. Serah-terima rekan menulis terus terang *"**keputusan rekan**
2026-11-07"*, bukan keputusan owner, dan **tidak ada jejak permintaan owner di repo**.

✅ **Owner MENGONFIRMASI langsung 2026-11-07: penghapusan ini memang permintaannya** (lewat chat,
tidak tercatat di repo). Keputusannya SAH. Dicatat di sini supaya sesi berikutnya tidak mengulang
penyelidikan yang sama.

### 🪤 PELAJARAN 1: tes HIJAU di sini BUKAN tanda aman

29 tes pemutar lulus, nol bentrok, merge bersih — padahal perubahannya membuang fitur. Sebabnya
rekan **ikut mengubah `tests/player-menu.test.ts`** supaya tesnya *mengharapkan* Volume Stabil tidak
muncul. Penjaganya tidak menolak perubahan; arahnya ikut dibalik. **Aturan umum: kalau satu commit
mengubah kode DAN tes penjaganya sekaligus, hijau tidak membuktikan apa-apa — baca diff tesnya.**

### 🪤 PELAJARAN 2: "sidik chunk `/beranda`" BUKAN penanda deploy yang andal

Pemantauan sidik chunk `/beranda` dipakai untuk mendeteksi versi baru tayang. Untuk rilis `6b65e0a`
ia bekerja (berubah `72974fbfa38f` → `d05cf4f003ca` di detik ~320). Untuk rilis INI ia **tidak pernah
berubah selama 580 detik** dan nyaris disimpulkan "build gagal" — padahal deploy **sukses di detik
~73**. Sebabnya commit ini cuma menyentuh `PlayerMenu.tsx` + `PlaylyPlayer.tsx`, yang **tidak dimuat
di `/beranda`**, jadi berkas JS halaman itu memang identik.

✅ **Cara yang BENAR dan murah — tanya GitHub, jangan menebak dari HTML:**
`gh api repos/masradenbagus89-ui/dramaapp/deployments --jq '.[0:3] | .[] | .created_at + " " + .environment'`
lalu `gh api repos/.../deployments/<id>/statuses`. Untuk `eeb339e`: Railway **`success` 12:16:52Z**,
push 12:15:39Z → **73 detik**. Catatan sampingan: **Vercel ternyata MASIH ikut menerima deploy**
(`dramaapp-822ehnycz-dramaapp.vercel.app` juga `success`) — relevan untuk pengingat "MATIKAN
dramaapp.vercel.app" yang masih menggantung.

### Bukti

- **Gerbang `npm run gerbang` kelima pemeriksaan HIJAU** (exit 0): build sukses · `tsc` 0 error ·
  **2105 tes / 147 berkas lulus, nol gagal** · nol berkas rahasia di antrean.
- **Nol berkas disentuh kedua sisi** (`comm -12` atas daftar berkas kedua cabang) — bentrok mustahil,
  bukan sekadar "kebetulan tidak bentrok".
- **`posisiSesudahLoncat` TIDAK tersentuh** → fitur klik-2x dari rilis `6b65e0a` aman.
- Dikerjakan di branch uji `uji/menu-pemutar-playly` dulu, `main` baru disentuh sesudah owner
  memutuskan. Branch uji sudah dihapus.
- **Downtime NOL**: `/beranda` = `200` di **30 pengecekan** berturut-turut selama pergantian versi.
- Smoke test sesudah tayang: `/` · `/beranda` · `/katalog` · `/film` · `/discover` **200**;
  `/drama/<slug>` · `/feed/<slug>` · `/api/dramas` tetap **500** (Supabase 402, kondisi LAMA).

⚠️ **Perubahan ini BELUM bisa dilihat siapa pun** — menu titik tiga itu ada di dalam pemutar film
Playly, dan server Playly sedang membalas 500 sehingga `/film` tampil 200 **tapi nol film**.

🧹 **Catatan kebersihan:** rekan **mengubah** berkas serah-terima lamanya
(`docs/serah-terima/2026-11-06-menu-titik-tiga-pemutar-playly.md`) alih-alih membuat berkas baru
seperti AGENTS.local.md butir 1. Kali ini tidak bentrok karena owner tak menyentuh berkas itu —
tapi itu persis celah yang aturan "berkas baru tiap tugas" tutup. Ingatkan ke rekan.

🔙 **Mundur:** `git revert -m 1 eeb339e` lalu dual push, atau redeploy `6b8a8ec` di panel Railway.

---

## 2026-11-07 — ✅ TAYANG `6b65e0a` (rekan): pemutar episode — Putar di TENGAH, panel bawah tinggal timer, klik 2x ±10 detik

Owner: *"git pull branch kerjaan yusup"* lalu *"rilis sekarang"*. Branch `feat/pemutar-play-tengah`
dari repo cermin `ojokesusu/dramaku`, **1 commit** tepat di atas `9d3aef2` (tidak tertinggal,
fast-forward murni). Serah-terima rekan: `docs/serah-terima/2026-11-07-pemutar-episode-play-tengah.md`.

**Isi perubahan** (6 berkas, +181/−233 — kodenya justru menyusut):
- Tombol Putar/Jeda bulat 64px pindah ke **tengah** video.
- Panel bawah tinggal judul + Eps x/y + subtitle + garis geser + **timer**. Tombol prev/play/next,
  volume, dan tombol Episode di panel bawah dihapus.
- Gerigi pengaturan pindah ke **kanan atas** (isi menu tetap: subtitle, resolusi, kecepatan, unduh,
  layar penuh).
- **Klik 2x ala YouTube**: sisi kanan +10 detik, sisi kiri −10 detik (pakai `posisiSesudahLoncat`
  dari `app/components/player/PlaylyPlayer.tsx:94` — diverifikasi ADA, bukan impor karangan).
  Like lewat klik 2x **dihapus**; like sekarang hanya lewat tombol hati.

**Gerbang pra-rilis `npm run gerbang` — kelima pemeriksaan HIJAU** (exit 0): hapus `.next` ·
`npm run build` sukses · `npx tsc --noEmit` 0 error · **`npm test` 2105 lulus / 147 berkas / nol
gagal** · nol berkas rahasia di antrean push. Tes `episode-naik-ke-sidebar.test.ts` yang **gagal di
komputer rekan LULUS di sini** — dugaan rekan soal `core.autocrlf` di komputernya terbukti benar.

**Diverifikasi sendiri, tidak sekadar percaya catatan rekan:** `git diff` ke seluruh `app/` dicari
pola `video-url|PAYWALL|token|auth|service_role|NEXT_PUBLIC|apikey|secret` → **nol baris**. Pengaman
keamanan tidak tersentuh. Tanpa SQL migrasi, tanpa env baru.

**Dual push 2026-11-07 ~18:40** — cermin `dramaku` dulu lalu produksi `origin` (urutan §5), keduanya
`9d3aef2..6b65e0a`, fast-forward murni (`git log main..origin/main` kosong sebelum push).

### ⚠️ BELUM BISA DIBUKTIKAN TAYANG — dan sebabnya BUKAN rilis ini

Smoke test di situs sungguhan (`dramaapp-production-9e88.up.railway.app`):

| Halaman | Status | Catatan |
|---|---|---|
| `/` · `/beranda` · `/katalog` · `/film` · `/discover` | **200** | hidup, pakai cadangan `data/dramas.json` |
| `/drama/<slug>` | **500** | 🔴 |
| `/feed/<slug>` (halaman nonton) | **500** | 🔴 justru halaman yang diubah rilis ini |
| `/watch/<slug>/<ep>` | 307 → `/feed` | ikut 500 |
| `/api/dramas` | **500** | 🔴 |

**Dibuktikan BUKAN regresi rilis ini, dua cara:** (a) `git show --stat 6b65e0a` → **nol** berkas
`app/feed/`, `app/watch/`, atau `lib/` tersentuh — yang berubah cuma komponen UI pemutar;
(b) saat `/feed` diukur 500, chunk JS yang tayang **masih versi lama** (teks penanda `"+10 detik"`
belum ada di bundle). Jadi 500-nya sudah ada sebelum rilis mendarat.

✅ **DIUKUR ULANG ~18:55, SESUDAH versi baru benar-benar tayang** (deploy Railway selesai
**~320 detik** sesudah push; sidik chunk `/beranda` berubah `72974fbfa38f` → `d05cf4f003ca`,
jadi build SUKSES — bukan gagal diam-diam seperti insiden 7 deployment 22 jam pada 2026-09-01):
`/` · `/beranda` · `/katalog` · `/film` · `/discover` semua **200**, sedangkan
`/drama/<slug>` · `/feed/<slug>` · `/api/dramas` tetap **500**, dan REST Supabase tetap **402**.
Angka yang sama persis sebelum dan sesudah versi baru mendarat = **bukti terkuat bahwa 500 itu
bukan regresi rilis ini**. Downtime akibat pergantian versi: **NOL**.

**Penyebabnya Supabase 402** yang sudah tercatat di blok peringatan di kepala berkas ini.

### 🔑 TEMUAN BARU yang menjelaskan kenapa situs terasa rusak total

`getDrama()` di `lib/dramas.ts:195` **TIDAK punya cadangan lokal**, padahal fungsi daftar
`getAllDramasCachedSafe()` di `lib/dramas.ts:264` punya (`catch` → `readLocalDramas()`).

Akibatnya **timpang dan menyesatkan**: beranda tampil normal dengan 42 drama dari cadangan, tapi
**setiap tautan yang diklik mati 500**. Pengunjung melihat katalog penuh yang seluruh isinya tidak
bisa dibuka. Ini juga sebabnya fitur pemutar baru tak bisa diuji siapa pun.

⚠️ **Jangan langsung tambal tanpa cek:** halaman nonton juga butuh alamat video lewat
`/api/video-url`, dan catatan di kepala berkas ini mencatat server Playly sendiri membalas 500
(`galat_database`). Jadi memberi `getDrama` cadangan **mungkin** memulihkan halaman drama tapi
**belum tentu** membuat video bisa diputar — harus diukur dulu, jangan dijanjikan.

**Rollback kalau perlu:** `git revert 6b65e0a` lalu dual push — atau di dashboard Railway pilih
deployment sebelumnya → Redeploy.

---

## 2026-11-07 — ✅ TAYANG `4fb6ecf`: rilis besar 19 commit (pemutar · /profile · pencarian · gerbang rilis)

Owner minta `git pull` + periksa branch yang dikerjakan rekan, lalu memutuskan apa yang diambil.

### 💡 BARU: saran judul muncul SAAT MENGETIK (owner 2026-11-07)

Owner: *"aku juga mau ketika kita sedang mengetik akan muncul pilihan"*. Bentuknya dipilih owner
dari tiga opsi: **poster kecil + judul + tahun**, diklik langsung membuka halaman judul itu, dan
muncul **di bar merah saja**.

**Tempat:** `/` · `/beranda` · `/film` · `/discover`. Kotak cari navbar hitam **sengaja tidak**
dapat saran (keputusan owner): komponen itu global dan tak punya katalog, jadi memberinya saran
berarti mengambil katalog lewat jaringan — dan selama Supabase dibatasi, pengambilan itu **gagal**
sehingga sarannya kosong justru di produksi.

⚡ **Nol permintaan jaringan tambahan** — keempat halaman itu sudah punya katalognya, jadi fitur
ini tetap hidup walau Supabase sedang dibatasi.

**Dua jalur merakit indeks, sengaja, fungsinya sama** (`rakitIndeksSaran`): `/discover` merakit di
**browser** dari prop yang sudah diterimanya (nol byte tambahan); `/`, `/beranda`, `/film` merakit
di **server** lalu mengirim indeksnya.

⚠️ **Biaya kiriman — diukur, bukan ditebak:** indeks ringan ±**158 byte/judul** → ±**77 KB mentah
/ 20 KB terkompresi** untuk 500 judul. Dipakai indeks **5 field**, bukan objek `Drama` penuh (yang
membawa `synopsis`/`gradient`/`heroImage` yang nol dipakai baris saran). Di pratinjau lokal
halamannya kecil (`/film` 43 KB) **karena katalog lokal cuma 42 judul** — di produksi dengan ±489
video Playly angkanya akan mendekati perkiraan di atas.

#### Keputusan rancangan, tiap satu menutup cara gagal tertentu

| Keputusan | Kalau dilanggar |
|---|---|
| Cocokkan **judul saja** (walau /discover juga cari di sinopsis) | judul yang cocok karena kata itu ada di SINOPSIS terbaca seperti hasil salah — *"kenapa film ini muncul?"* |
| Minimal **2 huruf** | satu huruf mencocokkan ratusan judul → enam baris pertamanya praktis acak, dan daftar yang terasa acak diabaikan orang |
| Maks **6 baris** + "Lihat semua hasil" | tanpa baris itu judul ke-7 tak terjangkau, daftar terbaca seperti katalog yang kurang |
| Judul kembar dibuang | satu film bisa hadir sebagai drama DAN video Playly → dua baris identik beralamat beda, penonton menebak mana yang benar |
| Daftar **menggantung**, tidak mendorong isi | kalau mendorong, poster di bawah bergeser tiap huruf diketik |
| **Enter tanpa sorotan tidak dibajak** | penonton kehilangan jalan ke halaman hasil LENGKAP |

🪤 **Jebakan terbesar fitur ini:** drama dan video Playly bentuk datanya mirip tapi **alamatnya
beda** — `/drama/<id>` vs `/tonton/<slug>-<id>`. Memakai pola drama untuk video Playly
menghasilkan saran yang diklik lalu **mendarat di 404**, dan itu lebih buruk daripada tidak ada
saran. Dijaga tes khusus.

#### 🪤 Uji-balik menemukan TESNYA SENDIRI yang lemah

Percobaan "Enter polos dibajak" tetap **HIJAU**: dengan Enter yang selalu dibajak,
`saran[-1].href` melempar TypeError sehingga `router.push` memang tidak terpanggil — **tesnya
lulus karena handler-nya CRASH, bukan karena perilakunya benar.** Diperketat jadi memeriksa
`defaultPrevented` (kontrak yang sesungguhnya), dan event ujinya diberi `cancelable: true` —
tanpa itu `defaultPrevented` selalu `false` dan penjaganya hijau palsu lagi.

**Aturan yang dipetik: `expect(x).not.toHaveBeenCalled()` bisa hijau karena kodenya ERROR.**
Pasangkan selalu dengan pemeriksaan yang membuktikan jalur benarnya memang berjalan.

💡 Gerbang menangkap satu kesalahan nyata di percobaan pertama: `category: "Aksi"` di data uji,
padahal `Category` memakai nama **Inggris** (`"Action"`). vitest tidak memeriksa tipe, jadi 13 tes
hijau sementara `npm run build` merah — bukti kedua hari ini bahwa "tes hijau" bukan pengganti
gerbang.

**Bukti:** 13 tes (aturan murni + perilaku di layar) · **diuji-balik 3 titik**, semuanya MERAH ·
`npm run gerbang` **LOLOS exit 0**, **2.105 tes / 147 berkas hijau** · pratinjau `/`, `/beranda`,
`/film`, `/discover` semua **200**.

### 🔍 Lanjutan: AUDIT seluruh tombol cari — 4 cacat, semuanya gagal SENYAP

Owner: *"tombol search belum berfungsi sempurna kamu perbaiki semua tombol search"*. Diaudit
seluruhnya, bukan ditebak mana yang rusak.

| # | Di mana | Cacatnya |
|---|---|---|
| 1 | **navbar hitam (TopNav)** | kaca pembesarnya `pointer-events-none` — **murni hiasan** yang terlihat persis seperti tombol |
| 2 | `PublicTopBars` (`/`) + `DramaBrowser` (`/discover`) | merender SearchBar **tanpa** `action`/`namaKolom`, padahal dua pemakai lain punya |
| 3 | tiga berkas | alamat `/discover` ditulis tangan **tiga kali** (jalur dengan-JS vs tanpa-JS bisa menyimpang) |
| 4 | panel admin | kotak **"Tahun"** di pencarian IMDb tak merespons Enter, sementara kotak sebelahnya merespons |

**Cacat #1 itu yang owner temukan.** Navbar hitam muncul di `/my-list`, `/history`, `/profile` —
halaman yang baru saja dikerjakan sesi ini. Penonton mengklik kaca pembesarnya, **tidak terjadi
apa-apa**, dan satu-satunya cara mencari adalah menekan Enter yang tak pernah diberitahukan.
Sekarang ia `<button type="submit">` ber-`aria-label="Cari"`.

⚠️ **BATAS JUJUR — klaim saya sendiri dikoreksi sebelum commit.** Sempat saya tulis bahwa
`action`/`namaKolom` menyelamatkan ketikan di jendela sebelum JavaScript aktif. **Diukur, dan
ternyata tidak** untuk bar merah: di `modeTombol` formnya **belum tergambar** sampai kotaknya
dibuka — dihitung di HTML `/`, `/beranda`, `/discover`, `/film`: **NOL** `action="/discover"` di
keempatnya. Gunanya di sana cuma dua: Enter tetap mencari kalau JS gagal SESUDAH kotak terbuka,
dan keseragaman prop. Yang benar-benar pulih di jendela tanpa-JS **hanya kotak navbar**, yang
formnya memang selalu tergambar.

🪤 **Jebakan saat menulis tesnya:** percobaan pertama me-render `TopNav` di `/discover` dan
memulangkan **string KOSONG** — TopNav sengaja menyembunyikan diri di halaman berkatalog. Tes yang
memeriksa string kosong tetap **hijau** untuk tiap `not.toContain`, yaitu **hijau tanpa
membuktikan apa pun**. Dibetulkan ke `/my-list` + diberi pagar yang melempar error kalau HTML-nya
kosong.

💡 **Temuan sampingan, belum diubah:** `app/components/beranda/CatalogBrowser.tsx` **YATIM** — nol
berkas merendernya sejak `/beranda` memakai `KepalaBeranda` (2026-10-28), jadi bar cari di
dalamnya tak pernah terlihat penonton. Dibiarkan karena menghapus komponen ~250 baris di luar
lingkup permintaan; didaftar eksplisit di penjaganya supaya kalau dipakai lagi, perbedaan propnya
ketahuan. **Owner tinggal bilang kalau mau dihapus.**

**Bukti:** penjaga `tests/tombol-cari.test.ts` (9 tes) — salah satunya menolak daftar pemakai
SearchBar yang ketinggalan zaman · **diuji-balik 3 titik**, semuanya MERAH lebih dulu (kaca
pembesar dijadikan hiasan lagi · `action` dicabut · alamat ditulis tangan lagi) · `npm run gerbang`
**LOLOS exit 0**, **2.092 tes / 146 berkas hijau** · diverifikasi di pratinjau: `/my-list` memuat
`aria-label="Cari"` + `action="/discover"` + `name="q"`.

### 🏷️ Lanjutan: halaman Favorit disamakan namanya + tombol Kembali (owner 2026-11-07)

Owner: *"ketika klik pavorit yang kluar daftar saya, kamu sinkronkan agar sama, tambahkan juga
kembali di kanan atas"*.

**Yang diubah JUDUL HALAMANNYA, bukan menunya** — dipetakan dulu siapa memakai nama apa:

| Nama | Dipakai di |
|---|---|
| **"Favorit"** | tombol di TIAP kartu drama (`SaveButton.tsx`: "Tambah Favorit"/"Dalam Favorit") · menu akun · baris beranda "Favorit Saya" |
| "Daftar Saya" | **satu tempat saja** — judul halaman `/my-list` |

Jadi judulnya yang menyimpang. Satu konsep = satu nama (§3.3). Kerusakannya senyap: nol error,
yang terjadi penonton mengklik "Favorit" lalu mendarat di halaman bernama lain dan mengira salah
membuka. Teks keadaan kosong ikut disamakan (*"Daftar Anda masih kosong"* → *"Belum ada drama
favorit"*) supaya konsep ketiga tidak muncul lewat pintu belakang.

⚠️ **Alamatnya TETAP `/my-list`** — mengubah alamat memutus tautan lama & bookmark, sementara
yang dikeluhkan owner adalah yang TERBACA, bukan alamatnya.

#### 🪤 Tombol Kembali: `router.back()` polos itu jebakan

Dibuat sebagai komponen sendiri `app/components/TombolKembali.tsx` supaya halaman lain bisa
memakainya tanpa menyalin logikanya.

`router.back()` POLOS membawa penonton **KELUAR dari situs** kalau ia mendarat langsung — hasil
Google, alamat diketik, tautan dibagikan teman — sebab riwayat browsernya tidak berisi halaman
kita. Tombol bernama "Kembali" yang melempar orang ke Google terbaca seperti situs rusak, **nol
error muncul**, dan yang kena justru pengunjung **BARU**: orang yang paling tidak akan
melaporkannya.

Aturannya: mundur HANYA kalau `document.referrer` se-origin dengan situs ini; kalau tidak —
termasuk saat referrer-nya tak bisa diurai — pulang ke `tujuanCadangan` (bawaan `/beranda`).
Gagal-aman.

**Bukti:** penjaga `tests/halaman-favorit.test.ts` (8 tes, me-RENDER halamannya), **diuji-balik
2 titik**: judul dikembalikan jadi "Daftar Saya" → **1 MERAH** · `router.back()` dibuat polos →
**4 MERAH**; keduanya hijau lagi sesudah dipulihkan · `npm run gerbang` **LOLOS exit 0** —
**2.078 tes / 144 berkas hijau** (dari 2.070/143) · pratinjau `/my-list` terbukti memuat
"Favorit" + "Kembali", nol "Daftar Saya".

#### ✅ Diseragamkan ke /history & /profile (owner: *"kamu seragamkan lah kembali nya juga"*)

**Aturan yang dipakai, bukan dipilih per-halaman:** setiap halaman yang dibuka **dari menu akun**
wajib punya tombol Kembali di pojok kanan atas — Profile · Riwayat · Favorit. Halaman katalog
utama (Beranda, Film, Katalog) **sengaja tidak ikut**: itu tujuan utama di navbar, bukan
sub-halaman, dan "kembali" di sana tak punya makna jelas. `/admin` dikecualikan karena sudah punya
jalan pulangnya sendiri ("← Kembali ke web" di sidebar) — tombol kedua di sana justru dua jalan
untuk hal yang sama.

**POSISI ikut diseragamkan, bukan cuma keberadaannya:** "Kembali" selalu **paling kanan**. Di
`/history` ia duduk di kanan "Hapus semua" (yang tetap bersyarat); di `/profile` ia berdiri
sendiri di baris paling atas karena halaman itu tak punya baris judul. Yang disamakan **posisinya
di layar**, bukan susunan kodenya — supaya jadi hafalan jari.

Di `/profile` tombolnya tampil **juga untuk TAMU**: tamu justru yang paling butuh, sebab ia tak
punya pengaturan untuk dilihat.

🪤 **Penjaganya `tests/tombol-kembali-seragam.test.ts` menurunkan daftar halaman dari
`TUJUAN_AKUN`, bukan menulisnya tangan.** Kalau suatu saat ada menu akun BARU, daftar tulis-tangan
akan tetap hijau sementara halaman barunya lahir tanpa tombol Kembali — persis bentuk "seragam"
yang **diam-diam berhenti seragam**. Dengan diturunkan, menu baru membuat tes MERAH sampai
seseorang memutuskan: pasang tombolnya, atau kecualikan dengan alasan tertulis.

**Bukti:** diuji-balik **2 titik** — tombol dicabut dari `/history` → MERAH · menu akun baru
ditambahkan tanpa mendaftarkan halamannya → MERAH (penjaga anti-ketinggalan-zamannya bekerja);
keduanya hijau lagi sesudah dipulihkan · `npm run gerbang` **LOLOS exit 0**, **2.083 tes /
145 berkas hijau** · pratinjau: "Kembali" tergambar tepat sekali di ketiga halaman.

### 🧹 Lanjutan: "Menu Cepat" & menu Keamanan(2FA) sidebar DIBUANG (owner 2026-11-07)

Owner: *"2FA sudah ada di profile yang di sidebar kamu hapus, menu cepat kamu hapus juga karena
ketika ku klik banyak yang belum berfungsi"*.

**Keluhannya diverifikasi dulu, dan terbukti BENAR.** Dua dari lima tombol Menu Cepat memang
rusak, dan kerusakannya **senyap** — tombolnya bisa diklik, halamannya terbuka, isinya saja yang
bukan yang dijanjikan:

| Tombol | Tujuannya | Kenyataannya |
|---|---|---|
| Download | `/history?tab=downloads` | `app/history/page.tsx` **nol menangani** parameter `tab` → cuma membuka Riwayat |
| Bantuan | `/login` | halaman **login**, bukan pusat bantuan |
| Premium / Koin | `#premium` | memang sudah tidak digambar (`PAYWALL_ENABLED = false`) |

⚠️ **Akibat yang disurface DULU ke owner, bukan dikerjakan diam-diam:** Menu Cepat ternyata
**satu-satunya pintu tersisa ke `/my-list`**. Halaman itu sudah dilepas dari navbar DAN bar bawah
HP, dan baris "Favorit Saya" di beranda **tak pernah tergambar** — `app/beranda/page.tsx:110`
memanggil `PersonalRows` dengan `hanyaLanjut` (keputusan owner 2026-10-28). Owner memilih: buang
Menu Cepat, **pindahkan "Favorit" ke menu akun di balik avatar**, sebaris di bawah "Riwayat".

🪤 Komentar di `TopNav.tsx` yang menyebut baris "Favorit Saya" di beranda sebagai jalan kedua
ternyata **BASI** — ikut dibetulkan. Komentar yang salah di berkas navigasi berbahaya persis
karena ia dipercaya saat memutuskan "aman tidak kalau tombol ini dilepas?".

**Sidebar admin:** menu "Keamanan (2FA)" dibuang (panelnya kini di `/profile`). Bagian
`#keamanan` di `app/admin/page.tsx` **sengaja TIDAK ikut dihapus** — ia masih dirender saat
halaman digulung, dan membuangnya perubahan cakupan yang belum diminta.

#### Penjaga: tiga keputusan layar ini kini merah kalau dibatalkan diam-diam

- `tests/bagian-admin.test.ts` — menu "Keamanan (2FA)" tak boleh kembali ke sidebar. Dijaga
  karena **nol hal akan error** kalau ia kembali: ikonnya masih ada, bagiannya masih sah,
  `#keamanan` masih dirender. Yang berubah cuma owner menemukan dua tempat untuk satu pengaturan.
- `tests/halaman-profil-akun.test.ts` — "Menu Cepat" tak boleh kembali, dan tak boleh ada tautan
  `/history?tab=`.
- `tests/kepala-situs.test.ts` — `/my-list` wajib punya jalan dari dalam situs.

💡 **Penjaga `/my-list` itu sudah DUA KALI pindah target dalam satu hari**
(DashboardMenu ATAU FavoritesRow → DashboardMenu → MenuAkun), dan tiap kali **diperketat** ke
pintu yang tersisa, bukan dilonggarkan. Itu justru buktinya ia bekerja: tiap kali pintu terakhir
dipindahkan, ia merah lebih dulu dan **memaksa keputusan sadar** alih-alih membiarkan sebuah
halaman jadi yatim diam-diam.

Penjaga "menu profil tidak punya pintu Premium/Koin" **PINDAH** dari `tests/jeda-koin-iklan.test.ts`
ke `tests/halaman-profil-akun.test.ts` — komponen yang dulu dirender di sana sudah tidak ada, tapi
maksudnya tetap perlu; kini diuji pada halaman `/profile` yang sesungguhnya.

**Bukti:** diuji-balik **3 titik**, semuanya MERAH lebih dulu (menu 2FA dipasang kembali ·
"Favorit" dicabut · "Menu Cepat" dipasang kembali), ketiganya hijau lagi sesudah dipulihkan ·
`npm run gerbang` **LOLOS exit 0** — build sukses, `tsc` exit 0, **2.070 tes / 143 berkas hijau** ·
pratinjau lokal `/login` `/profile` `/admin` `/my-list` semua **200**.

### 🔑 Cara login sebagai pengelola di LOKAL saat Supabase mati (terbukti 2026-11-07)

Owner: *"aku mau liat hasilnya dan login sebagai pengelola tapi tidak bisa"*. Ditelusuri sampai
sebabnya, bukan ditebak — dan sebabnya **bukan password**.

**Yang diukur:** `POST /api/auth/login` membalas **HTTP 503** *"Server database sedang tidak
merespons… Ini BUKAN karena email atau password kamu salah"*. Jalurnya: `isAdminEmail()` menanya
Supabase lebih dulu untuk tahu email itu admin atau bukan; Supabase sedang **402** (kuota egress),
jadi ia melempar error **sebelum password sempat diperiksa sama sekali**. Penanganannya sudah
BENAR dan tidak perlu diapa-apakan — ia gagal-TUTUP (OWASP A10:2025: nol sesi diterbitkan di
jalur error) dan sudah membedakan "database mati" dari "password salah".

**Jalan keluarnya pakai mode BERKAS yang memang sudah disediakan project ini**, bukan menerobos
pengaman apa pun: `useSupabase = Boolean(SUPABASE_URL && SUPABASE_KEY)` (`lib/supabase.ts:113`),
jadi mengosongkan kedua env membuat seluruh lib membaca `data/*.json`.

🪤 **Mengosongkannya saja TIDAK cukup** — aplikasi menolak start dengan pesan panjang, dan itu
pagar yang BENAR: mode berkas di produksi berarti data penonton ditulis ke disk container lalu
lenyap tiap redeploy, tanpa satu pun error. Saklar resminya disebut di pesan itu sendiri:
**`ALLOW_FILE_MODE=1`**.

**Perintahnya (dijalankan dari folder project, LOKAL saja):**

```
ALLOW_FILE_MODE=1 SUPABASE_URL="" SUPABASE_SERVICE_ROLE_KEY="" NEXT_PUBLIC_SUPABASE_URL="" \
SUPABASE_KEY="" PLAYLY_API_URL="http://127.0.0.1:3056" npx next start -p 3100
```

(`PLAYLY_API_URL` opsional — hanya perlu kalau server tiruan Playly sedang dipakai.)

**Masuk dengan:** salah satu email di `data/admins.json`, password = nilai **`ADMIN_PASSWORD`** di
`.env.local`. Dipakai karena `data/adminpass.json` TIDAK ADA di mesin ini, jadi
`getAdminPassword()` memulangkan null dan login jatuh ke password bersama
(`app/api/auth/login/route.ts:76`). ⚠️ Nilainya JANGAN pernah ditulis ke catatan mana pun.

**Terbukti, bukan diduga:** password sengaja salah → **401** *"Password admin salah"* (artinya
jalur password benar-benar dijalankan, bukan lagi 503) · password benar → **200**
`{"ok":true,"role":"admin"}` untuk KEDUA email terdaftar · dengan sesi itu `GET /api/auth/2fa`
**200** dan `/admin` **200** · tanpa sesi `GET /api/auth/2fa` **401** — pagarnya tetap berdiri,
jadi mode berkas TIDAK melonggarkan otorisasi, ia hanya mengganti sumber datanya.

⚠️ **Tiga batas yang WAJIB diingat saat memakai mode ini:**

1. **Apa pun yang disimpan di panel admin lokal masuk ke `data/*.json` di komputer ini, BUKAN ke
   produksi.** Rating, kategori, sembunyikan — semuanya lokal.
2. 🪤 **Jangan menekan "Ubah password" di seksi Keamanan saat mode berkas**, kecuali memang
   disengaja: ia membuat `data/adminpass.json` baru, dan sejak itu login lokal berhenti memakai
   `ADMIN_PASSWORD` — kalau password barunya lupa, satu-satunya jalan pulih adalah menghapus
   berkas itu. Produksi tidak terpengaruh sama sekali.
3. **Katalog yang tampil berasal dari `data/dramas.json`** — cadangan yang bisa basi
   (`AGENTS.local.md` butir 4).

🪤 **Jebakan alat, bukan jebakan kode:** uji pertama memakai `urllib` Python dan membalas
**502 Bad Gateway** dari sebuah *proxy*, bukan dari server kita. `curl --noproxy '*'` memberi
jawaban yang benar. Di mesin ini, hasil uji HTTP dari Python WAJIB dicurigai kalau bentuk
balasannya HTML padahal yang diminta JSON — sama keluarganya dengan jebakan
`127.0.0.1` vs `[::1]` yang sudah tercatat di atas.

### ✅ BARU: `/profile` jadi halaman AKUN (keputusan owner 2026-11-07)

Owner: *"jangan dimasukan riwayat tontonan dan lanjut menonton (masukan ke riwayat), profile
kamu isi seperti ganti password, nama"*. Baris **Favorit** ikut dibuang atas persetujuan owner
di sesi yang sama (profile jadi murni halaman akun, bukan setengah-konten).

**Pembagian rumah sesudah perubahan — nol duplikasi, nol fitur hilang:**

| Isi | Rumahnya sekarang |
|---|---|
| Lanjut Menonton | `/beranda` (baris yang sudah ada, keputusan owner 2026-10-28) |
| Riwayat tontonan | `/history` (lengkap, dikelompokkan per tanggal) |
| Favorit | `/my-list` ("Daftar Saya") |
| Pengaturan akun | `/profile` ← halaman ini |

Ketiganya tetap **satu klik** lewat `DashboardMenu` yang tetap di `/profile`.

⚠️ **`/history` sengaja TIDAK diubah sama sekali.** Menambah baris "Lanjut menonton" di sana
terdengar seperti menuruti *"masukan ke riwayat"*, tapi halaman itu **sudah memuat seluruh isi**
kedua baris yang dibuang — menambah baris baru hanya akan menampilkan video yang sama dua kali
di satu layar, yaitu persis masalah yang owner minta dibereskan.

#### 🪤 Temuan yang menjelaskan kenapa halaman itu terasa berulang

**"Lanjut Menonton" dan "Riwayat Terbaru" sama-sama memanggil `getContinueWatching()` dengan
argumen yang sama** — dua judul berbeda untuk daftar yang nyaris identik. Jadi keluhan owner
bukan soal selera tata letak; halamannya memang menggambar isi yang sama dua kali.

#### Isi `/profile` sekarang

- **Akun** — nama + warna avatar. Formnya **SELALU tampil** (dulu tersembunyi di balik tombol
  "Edit", jadi halamannya terlihat kosong dari pengaturan).
- **Keamanan (ADMIN saja)** — ubah password pribadi + verifikasi 2 langkah (2FA).
- **Kode pemulihan** untuk non-admin (seperti sebelumnya).
- Premium/Koin · menu · keluar akun (tidak berubah).

🔒 **Komponen keamanannya DIPAKAI ULANG dari panel admin** (`AdminPasswordSettings` +
`TwoFactorSettings`), bukan ditulis ulang. Server mengenali admin dari **cookie sesi**, bukan
dari isian, jadi membukanya di halaman ini **nol menambah permukaan serangan**: permintaan dari
sesi non-admin tetap dijawab **403**. Pagar di layar tetap dipasang supaya formnya tidak jadi
*"hiasan berbahaya"* — form yang bisa diisi lalu SELALU gagal membuat orang mengira akunnya
rusak.

⚠️ **Keadaan TAMU diberi penjelasan, bukan form yang lenyap.** Dan tombol **"Daftar" TIDAK
ditampilkan** karena `AKUN_PENONTON_ENABLED = false` (`lib/saklar-fitur.ts`): tombol menuju
halaman yang dimatikan lebih buruk daripada tidak ada tombol.

💡 **Efek samping yang disengaja:** `/profile` **tidak lagi memanggil `/api/dramas`**. Dulu
seluruh katalog diunduh hanya untuk menggambar tiga baris kartu.

#### Dead code dibersihkan + satu penjaga lama DIPERKETAT

Yatim sesudah perubahan ini, semuanya dihapus (§3.1):
`app/components/profile/{ContinueWatchingRow,FavoritesRow,RecentHistoryRow}.tsx` ·
`lib/profile-dashboard.ts` · `tests/profile-dashboard.test.ts`.

🪤 **`/my-list` SENGAJA tidak dikaitkan ke `getFavoriteDramas`** demi "menyelamatkan" helper itu:
bawaannya `maxItems = 6`, jadi kalau suatu saat argumen ketiga lupa diisi, Daftar Saya **diam-diam
terpotong jadi 6 judul** tanpa satu pun error. Memasang jebakan senyap demi menghindari
penghapusan bukan pertukaran yang baik.

🪤 **Penjaga lama nyaris ikut terhapus:** `tests/kepala-situs.test.ts` **membaca berkas
`FavoritesRow.tsx` dari disk**, jadi menghapusnya membuat tes itu gagal. Syaratnya dulu "jalan ke
`/my-list` ada di DashboardMenu **ATAU** FavoritesRow". Godaannya membuang syarat itu (= §5.3,
melemahkan pengaman demi meloloskan kerja sendiri); yang dilakukan **memperketatnya** — sekarang
ia menuntut `DashboardMenu` punya jalan itu, sebab `/my-list` sudah tidak ada di navbar maupun
bar bawah HP sehingga `/profile` adalah jalan TERAKHIRNYA. Komentar basi di `TopNav.tsx` yang
menunjuk `FavoritesRow.tsx:58` ikut dibetulkan.

#### Bukti

- Penjaga baru `tests/halaman-profil-akun.test.ts` (8 tes) yang **me-RENDER halamannya** — sampai
  hari ini nol tes me-render `/profile`, celah yang sama persis dengan pemutar Playly, dan kini
  halaman ini memuat form keamanan sehingga celahnya lebih mahal.
- **Diuji-balik 2 titik:** pagar admin dilepas → **MERAH** di tes non-admin · baris konten
  dipasang kembali → **MERAH**. Keduanya hijau lagi sesudah dipulihkan.
- `npm run gerbang` **LOLOS exit 0** — build sukses · `tsc` exit 0 · **2.069 tes / 143 berkas
  hijau**.
- Pratinjau lokal diuji: `/`, `/profile`, `/history`, `/my-list` semua **200**.

#### 🪤 RALAT pelajaran `exit 127` — pemicunya PIPA, bukan latar belakang

Catatan di seksi gerbang di bawah sempat menyimpulkan `exit 127` muncul karena dijalankan di
latar belakang. **Itu salah, dan sudah dibuktikan salah di sesi yang sama:** `npm run gerbang`
di DEPAN pun memulangkan 127 begitu keluarannya dipipakan. Yang benar:

| Cara menjalankan | Hasil |
|---|---|
| `npm run gerbang \| tail -45` (depan) | **exit 127 palsu** |
| `npm run gerbang \| tail -40` (latar) | **exit 127 palsu** |
| `npm run gerbang > log.txt 2>&1` lalu `tail` berkasnya | **exit 0, lolos penuh** |

**Aturan: jangan pipakan keluaran `npm run gerbang`.** Tulis ke berkas dulu, baru baca berkasnya.

### ✅ BARU: gerbang pra-rilis jadi SATU perintah — `npm run gerbang`

Permintaan owner: *"kamu jadikan gerbang pra-rilis satu perintah"*. Kelima pemeriksaan
`AGENTS.local.md` §6 kini dijalankan satu baris, urutannya tidak lagi bergantung pada ingatan.

**Kenapa ini bukan sekadar kenyamanan:** urutan `build` SEBELUM `tsc` sudah menipu **tiga sesi**
(2026-09-11, 2026-09-14, 2026-09-15), dua di antaranya nyaris melaporkan 4 error yang tidak ada.
Penyebabnya bukan kecerobohan orangnya — penyebabnya urutan yang cuma hidup sebagai teks yang
harus diingat. Sekarang ia terkunci di konstanta `LANGKAH`, dan skripnya **menolak jalan** kalau
urutannya tertukar.

**Berkas:** `scripts/gerbang-pra-rilis.mjs` · `tests/gerbang-pra-rilis.test.ts` (11 tes) ·
`package.json` (`"gerbang"`) · §6 `AGENTS.local.md` diperbarui menunjuk ke sana.
Rencana lengkap: `docs/lintasai/rencana/2026-11-07-gerbang-pra-rilis-satu-perintah.md`.

#### Yang SENGAJA tidak diotomatiskan

`git push` dan smoke test **tetap manual**. Push ke `origin main` = TOMBOL RILIS yang izinnya
milik owner (AGENTS.md §5.5, rak devops §1 *"izin rilis bukan milik AI"*), dan smoke test baru
masuk akal SESUDAH tayang serta perlu mata manusia. Gerbang berhenti tepat sebelum keduanya lalu
menuliskan apa yang harus dikerjakan.

🪤 **Pengecekan port untuk mendeteksi server lokal DITOLAK, bukan terlupa.** Mesin ini dipakai
bersama ~84 penyewa — port 3000/3100 bisa milik orang lain, jadi pengecekan port akan sering
salah-alarm, dan penjaga yang rutin salah-alarm mengajarkan orang menerobosnya. Gantinya
peringatan tertulis di baris pertama keluaran.

#### ⭐ Bukti terbaiknya: gerbang menangkap kesalahan NYATA di percobaan pertama

Dijalankan pertama kali, gerbang **berhenti di langkah 2** dengan `exit 1` — dan yang ditangkapnya
adalah kesalahan **di berkas tes yang baru saja ditulis untuk gerbang itu sendiri**:
`npm run build` ikut memeriksa TypeScript, dan tesnya mengoper `{ nama }` saja ke
`periksaUrutanLangkah()` yang tipenya tersimpulkan dari bentuk penuh `LANGKAH`.

**Dua pelajaran dari situ:**
1. `npx vitest run` **TIDAK** memeriksa tipe. Tes bisa hijau sempurna sementara `npm run build`
   merah — jadi "tes hijau" bukan pengganti gerbang.
2. Perbaikannya **bukan melonggarkan tesnya**, tapi menulis kontrak tipe yang jujur:
   `periksaUrutanLangkah` memang HANYA membaca `.nama`, jadi JSDoc-nya menyatakan
   `{ nama: string }[]`. Menuntut bentuk penuh akan memaksa tes menulis ulang field yang tak ada
   hubungannya dengan urutan — dan penjaga yang merepotkan adalah penjaga yang dilonggarkan orang
   berikutnya.

Sesudah diperbaiki, dijalankan ulang **dari awal** (seperti yang diperintahkan pesan gagalnya,
bukan dilanjutkan dari tengah): **✓ GERBANG LOLOS, exit 0**, kelima langkah hijau —
`.next` dihapus · build sukses · `tsc` exit 0 · **2.066 tes / 143 berkas hijau** · 16 berkas di
antrean push, nol berkas rahasia.

#### Diuji-balik 3 titik, semuanya MERAH lebih dulu

| Kerusakan yang disengaja | Hasil |
|---|---|
| Urutan `build` ↔ `tipe` dibalik | **3 tes MERAH** |
| `cariBerkasRahasia` dibuat selalu bilang "aman" | **3 tes MERAH** |
| `cariBerkasRahasia` dibuat menolak semuanya (alarm palsu) | **2 tes MERAH** |

Ketiganya hijau lagi sesudah dipulihkan. Alarm-palsu ikut diuji karena pemeriksa yang menolak
segalanya sama tak bergunanya dengan yang meloloskan segalanya — orang akan belajar
mengabaikannya.

#### 🪤 Dua jebakan mesin yang ditemukan sambil menguji

**1. Menjalankan gerbang di latar belakang memberi hasil PALSU `exit 127`.** Di latar, keluaran
berhenti tepat sesudah vitest mulai lalu memulangkan 127 (= "perintah tak ditemukan") — padahal
skripnya cuma bisa memulangkan 0/1/2, jadi angka itu mustahil datang darinya. Dijalankan di
DEPAN, perintah yang sama persis lolos penuh. **Aturan: `npm run gerbang` jalankan di depan,
jangan di latar** — kalau tidak, gerbangnya "gagal" karena alasan yang tidak ada.

**2. `curl http://127.0.0.1:3100` mendarat di aplikasi PENYEWA LAIN.** Port 3100 ternyata punya
**dua** pendengar: server kita di `:::3100` dan proses milik orang lain di `127.0.0.1:3100`.
Lewat IPv4 loopback, curl menjawab dari aplikasi mereka — `/` balas **200** (terlihat sehat!)
sementara `/beranda` & `/film` balas **404**, dan itu nyaris dibaca sebagai "pratinjau kita
rusak". Alamat yang benar untuk menguji server kita: **`http://[::1]:3100`**. Browser di
`localhost:3100` aman karena Windows mendahulukan IPv6.

#### Pratinjau lokal: dimatikan, lalu dihidupkan lagi

Gerbang menghapus `.next`, jadi dua server harus berhenti dulu — `next start -p 3100` **dan**
`next dev -p 3055` (yang kedua baru ketahuan saat memeriksa, awalnya dikira cuma satu). Server
tiruan Playly di **:3056** tidak terdampak dan tetap hidup.

Sesudah gerbang selesai, `next start -p 3100` dihidupkan kembali dengan
`PLAYLY_API_URL=http://127.0.0.1:3056` — diuji `http://[::1]:3100/` dan `/beranda` → **200**.
⚠️ **`next dev -p 3055` TIDAK dihidupkan ulang**: env persisnya milik sesi lain dan tidak bisa
dibaca dari luar prosesnya; menebaknya berisiko memulihkan pratinjau yang terlihat jalan tapi
menampilkan data yang salah. `/film` masih lambat/timeout — itu pemadaman Playly & Supabase yang
sudah tercatat di kepala berkas, bukan akibat gerbang.

### Hasil pemeriksaan branch

Satu branch baru: `dramaku/feat/menu-pemutar-playly`, 1 commit `06ed695` (2026-11-06), tertinggal
**4 commit** dari main. Menyentuh 3 berkas kode + 1 berkas serah-terima. Daftar berkasnya **tidak
bertabrakan** dengan 4 commit main (main menyentuh `ModalProviderPlayly.tsx` + panel admin + lib),
jadi merge-nya **nol bentrok** — berbeda dari kasus `redesign/playly-card` dulu yang bentrok 6
berkas karena dibiarkan tertinggal 54 commit.

**Dua klaim di berkas serah-terima rekan yang TIDAK lolos verifikasi** — dicatat bukan untuk
menyalahkan, tapi karena keduanya akan menyesatkan sesi berikutnya kalau dibiarkan:

1. *"1 tes gagal di `origin/main` murni, perlu dibereskan owner sebelum rilis"* →
   **tidak berlaku di main terkini.** `tests/episode-naik-ke-sidebar.test.ts` dijalankan di
   `e486c17`: **12 lulus, 0 gagal**; `npm test` penuh **2.040 hijau**. Kemungkinan itu kondisi
   di basis lama komputer rekan (`1938849`), bukan di main. Satu penghalang rilis batal.
2. *"rekan menyetujui pembalikan ini 2026-11-06"* untuk penghapusan tombol langsung CC &
   Kecepatan → yang menyetujui **rekan sendiri**, sementara jejak permintaan owner yang dibalik
   ADA dan eksplisit di `39be664`: *"owner membandingkan dengan pemutar Playly lalu LK21 dan
   meminta susunannya seragam"*. ✅ **Keputusan itu kini SAH** — owner menyetujuinya langsung
   2026-11-07 (lihat di bawah). Pelajarannya tetap berlaku untuk lain kali: klaim "keputusan
   owner" di catatan rekan **wajib dicek jejaknya**, jangan diterima apa adanya.

👍 Satu hal yang pantas dicatat positif: permintaan awal meminta **Volume Stabil** dibuang dari
menu, dan rekan **menolak membuangnya** karena mesinnya baru dibangun owner 2026-11-03
(`88d3429`). Itu keputusan yang benar.

### Keputusan owner: LIHAT DULU, baru putuskan — dan keputusannya berubah di tengah

Urutannya dicatat lengkap karena cara mengambilnya yang berharga, bukan hasil akhirnya saja:

1. AI merekomendasikan **ambil menunya, pulihkan tombol langsungnya** (supaya akses sekali-klik
   yang diminta 2026-09-28 tidak hilang). Owner setuju, dan itu **dikerjakan penuh** — tombol
   dipulihkan, komentar ditulis ulang, penjaga tes dipasang, gerbang lewat semua.
2. Owner **melihat hasilnya di layar** lewat jalur lokal bertiru, lalu **membatalkan
   keputusannya sendiri**: *"tetap pakai yang rekan saya kerjakan saja"*.
3. Pemulihan tombol dibuang (belum sempat di-commit, jadi bersih), `PlaylyPlayer.tsx` kembali
   **persis** seperti kerja rekan — diverifikasi `git status` kosong atas berkas itu.

**Keadaan akhir yang berlaku:** Subtitle & Kecepatan **hanya di menu titik tiga**, TIDAK ada
tombol langsungnya di baris kontrol. PiP & layar penuh tetap tombol langsung. Menu 6 baris urut:
Subtitle (+ Gaya subtitle) · Kecepatan pemutar · Volume Stabil · Penguat suara · Pencahayaan
sinematik · Kualitas video.

💡 **Yang tidak terbuang dari putaran yang dibatalkan:** celah penjaga di bawah ditemukan justru
saat mengerjakannya, dan penjaganya tetap terpasang — cuma arahnya dibalik mengikuti keputusan
owner yang baru.

### 🪤 Celah yang ditemukan: `PlaylyPlayer` tidak punya penjaga sama sekali

Inilah sebab dua tombol itu bisa hilang tanpa ada yang tahu: **tidak ada satu pun tes yang
me-render `PlaylyPlayer`.** `tests/player-loncat.test.ts` cuma menguji fungsi murni
`posisiSesudahLoncat`; `tests/player-menu.test.ts` me-render `PlayerMenu` sendirian tanpa
pemutarnya. Jadi menghapus dua tombol di baris kontrol = **nol tes merah**, padahal itu
membalik permintaan owner.

Penjaga barunya `tests/pemutar-playly-kontrol.test.ts` (4 tes), menjaga keputusan owner yang
SEKARANG — dua arah sekaligus:

- Baris kontrol & menu titik tiga **tergambar** sesudah alamat video didapat (kontrol hanya
  dirender kalau `videoUrl` terisi; kalau bentuk balasan gerbang berubah, SELURUH baris kontrol
  lenyap dan videonya jalan tanpa satu tombol pun).
- **SATU JALAN SAJA**: Subtitle & Kecepatan TIDAK boleh naik jadi tombol langsung. Menambahkannya
  kembali terasa seperti "perbaikan" bagi siapa pun yang tak tahu sejarahnya — sekarang itu merah.
- 🪤 **Penjaga paling berharga: memilih kecepatan dari menu benar-benar menyetel
  `playbackRate` videonya.** Ini celah yang **tidak** tertutup tes rekan: `player-menu.test.ts`
  me-render `PlayerMenu` dengan `onPilih` TIRUAN, jadi ia membuktikan menunya memanggil sesuatu —
  bukan bahwa pilihan itu SAMPAI ke elemen video. **Dibuktikan, bukan diduga:** sambungan
  `videoRef.current.playbackRate` sengaja diputus → tes rekan tetap **11 lulus semua**, penjaga
  baru **MERAH**.
- Nilai yang dipilih ikut terbaca di baris menunya (satu state, satu sumber bacaan).

🪤 Dua jebakan saat menulis tesnya: (a) alamat video uji dibuat **se-origin** dengan halaman tes
supaya `periksaIzinSuara()` memulangkan "boleh" lewat cabang `seOrigin` tanpa menembak jaringan —
kalau beda origin, tes harus memalsukan permintaan kedua (`Range: bytes=0-0`) juga; (b) memilih
opsi di submenu **sengaja tidak menutup submenu** (penonton boleh mencoba beberapa kecepatan),
jadi untuk membaca nilai di baris menu harus kembali dulu lewat judul halaman yang merangkap
tombol Kembali.

### Celah yang SAMA ditutup di pemutar drama (atas persetujuan owner 2026-11-07)

Sesudah celah di atas ketemu, dicari apakah ada permukaan lain yang senasib. Ada, dan lebih
mahal: **`PlayerSettings` — menu pengaturan pemutar episode drama, jalur tontonan UTAMA situs —
tidak disebut oleh satu pun tes.** (`FeedPlayer` sendiri aman, disebut 8 berkas tes; yang
telanjang cuma menu pengaturannya.) Penjaga barunya `tests/pemutar-drama-pengaturan.test.ts`,
8 tes, memilih hal yang kalau rusak **tidak mengeluarkan error apa pun** — tata letak & warna
sengaja TIDAK diuji karena itu berubah sah tiap owner minta perapian:

- 🪤 **Penjaga paling berharga: pilihan resolusi "Asli" wajib mengirim string KOSONG.** Nilai itu
  dipakai menyusun nama berkas di PC backup (`<ep>.<res>.mp4`; `""` berarti `1.mp4`). Kalau suatu
  saat ada yang "merapikan" `""` jadi `"asli"`, pemutar akan mencari `1.asli.mp4` yang tak pernah
  ada → video gagal diputar **tanpa satu pun pesan yang menyebut sebabnya**.
- Kecepatan dikirim sebagai **angka**, bukan teks (`video.playbackRate` menolak teks, dan itu baru
  kelihatan saat ada yang betul-betul memutar video).
- Blok **Subtitle disembunyikan** saat episodenya tak punya subtitle, dan muncul dengan **nama
  bahasa** (bukan kode `id`/`en`) saat ada; pilihan "Mati" mengirim `OFF`.
- `open` tetap milik **pemanggil** (`PlayerControls`), bukan state di dalam komponen — mencegah
  dua sumber kebenaran untuk "menu terbuka atau tidak".
- Tombol **Unduh** & **Layar penuh** benar-benar memanggil aksinya, dan labelnya ikut keadaan
  (`Keluar` saat sedang layar penuh).

**Diuji-balik 2 titik:** `""` → `"asli"` pada resolusi → penjaga pola berkas **MERAH**; syarat
`subtitles.length > 0` dilepas → penjaga blok subtitle **MERAH**. Keduanya hijau lagi sesudah
berkas dipulihkan, dan `git diff` atas `PlayerSettings.tsx` **kosong** — nol kode produksi
disentuh untuk memasang penjaga ini.

### Bukti

- Kedua penjaga baru **diuji MERAH lebih dulu**, total 4 titik: tombol langsung ditambahkan
  kembali → merah · sambungan menu→video diputus → merah (sementara tes rekan tetap hijau) ·
  resolusi `""` → `"asli"` → merah · syarat blok subtitle dilepas → merah.
- Gerbang pra-rilis berurutan: `rm -rf .next` → `npm run build` **sukses** → `npx tsc --noEmit`
  **exit 0** → `npm test` **2.055 tes / 142 berkas hijau** (dari 2.040/140).
- **Nol kode produksi disentuh** pada keadaan akhir: `git status` atas `PlaylyPlayer.tsx` dan
  `PlayerSettings.tsx` sama-sama kosong. Yang bertambah hanya 2 berkas tes + catatan.
- Tanpa SQL migrasi, tanpa env baru, nol berkas kunci tersentuh.

### ✅ SUDAH DIRILIS — `e486c17..4fb6ecf`, tayang ±77 detik, downtime NOL

Owner memilih **commit lokal dulu, TAHAN rilis**. Riwayat git jadi aman dan tak bisa hilang,
tapi tombol rilis **belum** ditekan.

Yang menunggu di komputer owner — **jumlah persisnya selalu bisa dibaca sendiri** dengan
`git log --oneline origin/main..HEAD`, jadi angka di sini tak perlu dipercaya mentah-mentah.
Yang **substantif** (menyentuh kode atau tes):

- `f32b294` — dua berkas penjaga tes (nol kode produksi disentuh).
- `cccf3ca` — merge kerja rekan ke main terkini.
- `06ed695` — commit rekan yang terbawa lewat merge itu.

Sisanya commit **catatan** (HANDOFF · antrean-deploy · INDEX · folder `docs/laporan/`) yang
menyertainya — tak mengubah perilaku situs sama sekali.

`origin/main` dan `dramaku/main` sama-sama masih di `e486c17` (diverifikasi `git fetch` ke
KEDUA remote, 2026-11-07). Jadi semuanya **belum ada di remote mana pun** — belum punya
cadangan selain folder ini.

⚠️ **Alasan menahan rilis, bukan sekadar hati-hati:** verifikasi di situs sungguhan MUSTAHIL
untuk fitur ini sekarang — `/film` di produksi nol film karena empat lapis mati (blok peringatan
di kepala berkas). Dirilis hari ini = **tidak ada cara membuktikan menunya benar di produksi**;
yang ada cuma bukti tes + bukti layar dari jalur lokal bertiru.

🔁 **Saat owner memutuskan rilis**, gerbang pra-rilis `AGENTS.local.md` §6 WAJIB dijalankan ulang
dari awal, termasuk `rm -rf .next` → `npm run build` yang SENGAJA mendahului `tsc`.

⚠️ **Batas jujur sesi ini: `npm run build` TIDAK dijalankan ulang.** Sebabnya ada
`next start -p 3100` (PID 135756) yang sedang melayani pratinjau lokal, dan `rm -rf .next`
akan mematikannya di tengah pemakaian. Yang **sudah diukur sendiri** di sesi ini:
`npx tsc --noEmit` **exit 0** dan `npm test` **2.055 tes / 142 berkas hijau**. Build terakhir
yang sukses atas kode yang SAMA PERSIS dijalankan sesi sebelumnya (kode produksi nol tersentuh
sejak itu — `git diff` atas `PlaylyPlayer.tsx` & `PlayerSettings.tsx` kosong).

### 🪤 Jebakan sesi kedua: membaca repo yang sedang DITULIS sesi lain

Sesi kedua hari ini dibuka dengan `lanjut dari handoff` dan sempat menemukan catatan yang
bertentangan dengan kenyataan di disk. Dicatat karena cara ketahuannya berguna.

Tes `pemutar-playly-kontrol` sempat tampil **1 MERAH** (*"expected 'Kecepatan pemutar' to contain
'2×'"*), dan itu nyaris dilaporkan sebagai bug. **Ia bukan bug:** tesnya dijalankan pukul
**09:51:40**, sementara berkas tesnya sendiri baru selesai ditulis **09:51:43** dan
`PlaylyPlayer.tsx` **09:52:09** — repo tertangkap dalam keadaan setengah tertulis. Dijalankan
ulang sesudah sunyi: **4/4 hijau, 4 kali berturut-turut**. Sebabnya dibuktikan, bukan diduga:
tesnya disalin lalu isi DOM dicetak tiap langkah, dan hasilnya benar (`"Kecepatan pemutar2×"`).

**Aturan yang dipetik:** di mesin ini bisa ada **lebih dari satu sesi AI menulis repo yang sama**
(`ListAgents` memperlihatkannya; sesi kedua melihat `dramaapp-2e` masih aktif). Tes merah yang
muncul **sekali** di menit-menit awal sesi WAJIB diulang sesudah berkasnya berhenti berubah
(cek `stat` mtime) sebelum disimpulkan sebagai kerusakan — melaporkannya mentah-mentah akan
mengirim sesi berikutnya memburu bug yang tidak ada.

Yang diverifikasi ulang secara mandiri: merge `cccf3ca` benar ada · `PlaylyPlayer.tsx` memang
**nol** `Captions`/`Gauge`/`siklusKecepatan` (jadi keadaan akhir = kerja rekan apa adanya, cocok
dengan penjaga tesnya) · jejak permintaan owner 2026-09-28 di `39be664` memang ADA dan eksplisit ·
`npm test` **2.055/142 hijau** · `npx tsc --noEmit` **exit 0**.

### Folder `docs/laporan/` dimasukkan ke git (keputusan owner 2026-11-07)

Sembilan berkas, 2,4 MB, selama ini tak ter-track DAN tak di-gitignore — artinya ia menunggu
ikut ter-commit tanpa ada yang pernah memutuskan. Owner memilih: **skrip masuk, hasil cetak
diabaikan.**

- **Masuk git:** `_buat-laporan.py`, `_buat-pratinjau.py`, `_cek-tata-letak.py`, dan
  `gambar/*.jpg` (3 potret, 515 KB).
- **Di-gitignore:** PDF + PPTX + `pratinjau-*.html` (1,99 MB) — hasil cetak yang selalu bisa
  dibangun ulang, sementara binari besar menempel PERMANEN di riwayat git (tak bisa dihapus
  tanpa menulis ulang sejarah repo publik).

🪤 **Kenapa `gambar/` IKUT masuk padahal owner bilang "skripnya saja":** `_buat-laporan.py:154`
berhenti dengan `SystemExit("gambar tidak ada")` kalau salah satu potret hilang. Ketiganya
**bahan**, bukan hasil — tanpa mereka skripnya tak bisa membangun ulang laporannya, jadi menuruti
kalimatnya secara harfiah justru membatalkan alasan owner memilihnya.

⚠️ Ketiga potret **diperiksa satu per satu sebelum di-commit** karena repo ini **PUBLIK**:
semuanya halaman penonton biasa (beranda, katalog film, detail drama) dalam keadaan belum login —
nol panel admin, nol email, nol data pribadi. Skripnya juga dipindai pola kunci/token: nol temuan
(kata "admin" yang muncul cuma prosa yang menjelaskan panelnya).

---

## 2026-11-06 18:45 — ✅ DIRILIS `64a48fc`: panel admin Video Playly jadi TABEL + rating bisa diketik (10 putaran)

Permintaan owner, dua hal sekaligus: *"1. sidebar kiri video playly terlalu panjang kamu jadikan divider — IMDB / Link download / Daftar video Playly. 2. video playly dibawahnya ada keterangan bisa kamu jadikan/masukan icon ?, jadi klo orang mau baca tinggal klik. kamu kerjakan satu persatu dan buka lokalhost agar aku bisa cek hasilnya"*.

**Kondisi sebelumnya (dibaca dari kode, bukan ingatan):** satu baris menu "Video Playly" membuka `/admin/videos/playly` — SATU halaman berisi **tiga panel besar bertumpuk**: `PlaylyVisibilityManager` ("Video yang tampil di halaman penonton" — IMDb/Jenis/Kategori/sembunyikan), `PlaylyUnduhanManager` ("Link download per video"), `PlaylyVideoPicker` (daftar video + yang sudah terpasang). Digulung ke bawah, ketiganya menyatu jadi satu dinding panjang.

**Sesudah:** grup bernama "Video Playly" dengan tiga anak — **IMDb · Link download · Daftar video Playly** — dipagari garis atas-bawah supaya "Webhook Playly" di bawahnya tidak terbaca seolah ikut anggota grup. Satu menu = satu panel.

### 🪤 Dua jebakan senyap, keduanya DIHINDARI lebih dulu (bukan ditemukan sesudah rusak)

**1. Panel yang tidak dibuka DISEMBUNYIKAN lewat CSS, BUKAN dilepas dari DOM.** `PlaylyUnduhanManager` menyimpan isian link yang belum ditekan Simpan di state `draft` miliknya sendiri. Melepas panelnya dari halaman saat owner menengok menu lain akan **menghapus isian itu diam-diam** — nol error, nol peringatan, nol tes merah. Jebakan yang **persis sama** sudah pernah kena di form Tambah Drama; obatnya sudah tercatat di `tests/bagian-admin.test.ts` ("form DISEMBUNYIKAN, bukan dilepas"). `PlaylyBagianAktif` memakai `className={bagian === nama ? undefined : "hidden"}`, dan ada tes yang **menolak** bentuk `bagian === nama && ...`.

**2. Menyembunyikan keterangan BISA ikut menyembunyikan ANGKA.** Dua hitungan — *"Ditandai Series: 0 dari 500"* dan *"Sudah terisi: 376 dari 500"* — selama ini terkubur di tengah paragraf penjelasan. Memindahkan paragrafnya ke balik tombol "?" akan menyeret angkanya ikut hilang; itu **kemunduran senyap**, bukan perapian. Keduanya dipindah ke **satu baris ringkas di LUAR kotak**, tepat di bawah baris status. Aturannya: penjelasan = aturan (boleh disembunyikan), angka = status (harus terbaca sekilas). Konsekuensi ikutan: ketiga paragraf keterangan jadi **tidak lagi bersyarat "ada video"** — tombol "?" yang diklik lalu tidak menampilkan apa-apa terbaca seperti tombol rusak.

### 💡 Kenapa HASH, bukan tiga halaman terpisah

Tiga route terpisah terlihat lebih "benar", tapi di halaman INI ia merugikan: `/admin/videos/playly` memanggil Playly belasan kali saat dibuka, termasuk `petaBerbatasPlayly` yang menembak **satu permintaan per video** untuk menandai "video belum siap". Tiga alamat = seluruh pemanggilan itu **diulang tiap pindah menu**. Dengan hash, pindah panel **nol panggilan jaringan** — datanya sudah ada di layar. Dan polanya bukan barang baru: `lib/bagian-admin.ts` sudah memakainya sejak 2026-11-05.

### Berkas

**Baru:** `lib/bagian-playly.ts` (aturan murni, bisa diuji tanpa DOM) · `app/components/admin/PlaylyBagianAktif.tsx` · `app/components/admin/BantuanSingkat.tsx` · `tests/bagian-playly.test.ts` (7 tes).
**Diubah:** `app/components/admin/AdminSidebar.tsx` (dukungan grup + `sedangDibuka` kini mengerti hash di halaman non-`/admin`, lewat peta `PARSER_BAGIAN` — bukan rentetan `if`) · `app/admin/videos/playly/page.tsx` · `app/components/admin/PlaylyVisibilityManager.tsx`.

### Bukti

Urutan gerbang `AGENTS.local.md` §6 (**build mendahului tsc**, sengaja): `rm -rf .next` → `npm run build` **sukses** → `npx tsc --noEmit` **exit 0** → `npm test` **1.992 tes / 138 berkas hijau** (dari 1.970/137, +22). Dev lokal `npm run dev -- -p 3030 -H 127.0.0.1` → `GET /admin/videos/playly` **200**.

⚠️ **Batas jujur:** tampilan SESUDAH login admin **belum dilihat sendiri**. Login lokal ditolak **401** — akun admin tampaknya sudah memakai password per-akun di database, bukan `ADMIN_PASSWORD` bersama; upaya menebak dihentikan (rate-limit + bukan tugasnya). Yang terbukti: kode terkompilasi, tipe benar, struktur menu↔panel konsisten, halaman merespons. Yang **belum**: jarak/garis/posisi visual — perlu mata owner.

### PUTARAN 2 — kepala panel dirapikan + PAGINASI

Owner: *"sekarang kamu rapikan lagi yang no 1 agar UI nya lebih bagus lalu buatkan pagination dimana setiap halaman bisa kita adjust (25,50,100,150,200, dst) ada sebelumnya - berikutnya"*, dengan tangkapan layar panel admin NumberSEO sebagai contoh (`101-200 dari 5.252 · Baris: 100 · ‹ Sebelumnya · Berikutnya ›`).

**Kepala panel.** Sebelumnya: spanduk amber → kalimat status → baris angka kecil → tombol pencocokan massal → spanduk rose → spanduk sky → tombol saringan. Peringatan berserak di **dua tempat** dengan **tiga ukuran teks berbeda**, dan posisinya berpindah tergantung spanduk mana yang kebetulan muncul. Sesudahnya: **4 kartu angka** (Total · Tampil ke penonton · Ditandai Series · Sudah ada IMDb) + **satu kelompok spanduk** bergaya seragam lewat `NADA_SPANDUK`. Dua komponen pembantu (`Spanduk`, `KartuAngka`) ditulis **di luar** komponen utama — komponen yang didefinisikan ulang tiap render dianggap React sebagai komponen baru.

**Paginasi.** Bawaan **50 baris**, pilihan `25 · 50 · 100 · 150 · 200 · 500`. Angka terbesar sengaja melampaui jumlah video hari ini (±500) sehingga memilihnya setara "tampilkan semua" — **tanpa nilai khusus** yang harus diperlakukan beda di tiap perhitungan. Kontrol dipasang **dua kali** (atas & bawah daftar) dan **tidak menyimpan nomor halaman sendiri**: dua kontrol ber-state sendiri akan menampilkan angka berbeda untuk daftar yang sama.

**🪤 Tiga jebakan senyap — semuanya menghasilkan LAYAR KOSONG, nol error:**

| # | Kejadian | Akibat tanpa penjepit |
|---|---|---|
| 1 | Di halaman 3 "Semua" (359 video) → klik "Belum ada IMDb" (61 video) | halaman 3 tidak ada → daftar kosong |
| 2 | Di halaman terakhir "Belum" → video terakhirnya dicocokkan | halaman itu lenyap → kosong |
| 3 | Di halaman 10 dengan Baris 25 → ganti ke 200 | menunjuk baris ke-1800 → kosong |

Obatnya `jepitHalaman()` yang dipanggil **saat render**, bukan `useEffect` yang membetulkan state sesudahnya — lewat efek, selalu ada **satu render di mana daftarnya kosong lebih dulu**, dan kosong itulah yang terbaca rusak.

**🪤 Jebakan keempat — penjaga LAMA ikut merah, dan itu BUKAN alasan menghapusnya.** `tests/saring-video-admin.test.ts:88` mengunci ejaan `videoTampil.map(` untuk menjaga "daftar memakai hasil saringan, BUKAN daftar mentah". Paginasi memanjangkan rantainya jadi `videos → saringVideoImdb → videoTampil → potongHalaman → videoHalaman → .map`. Godaannya menghapus baris itu supaya hijau — persis §5.3 (melemahkan pengaman demi meloloskan kerja sendiri). Yang dilakukan: penjaganya **diperketat**, kini menuntut KEDUA mata rantai sekaligus.

**🪤 Jebakan kelima — tes baru HIJAU sendirian, suite penuh MERAH.** `npx vitest run tests/paginasi.test.ts` → 15/15 hijau, tapi `npm test` merah; yang merah bukan tes barunya melainkan tes lama di berkas lain. **Menjalankan hanya berkas tes yang baru ditulis bukan bukti tidak ada yang rusak.**

**Berkas (putaran 2).** Baru: `lib/paginasi.ts` · `app/components/admin/PaginasiDaftar.tsx` · `tests/paginasi.test.ts` (15 tes). Diubah: `PlaylyVisibilityManager.tsx` · `tests/saring-video-admin.test.ts`.

**Bukti (putaran 2).** Dev server **dimatikan dulu** (ia menulis ke `.next` yang sama dengan `build`, jadi menjalankan keduanya bersamaan membuat hasil gerbang tidak jujur) → `rm -rf .next` → `npm run build` **Compiled successfully** → `npx tsc --noEmit` **exit 0** → `npm test` **2.007 tes / 139 berkas hijau** (dari 1.992/138). **Diuji-balik:** `videoHalaman.map` dikembalikan jadi `videoTampil.map` **dan** `setHalaman(HALAMAN_PERTAMA)` dihapus → **2 tes MERAH** tepat di dua titik itu; dikembalikan → hijau.

---

### PUTARAN 3 — koreksi owner atas putaran 2

Owner: *"1. yang kusilang kamu hapus lalu 1 dan 2 kamu letak di kiri · 2. keterangan pagination ada 2 (atas dan bawah) yang di atas kamu hapus · 3. kamu rapikan kalau perlu di bikin chart agar lebih enak lihatnya"*.

**Teks rentang dibuang, kontrol rata kiri.** `1–50 dari 359 video` dihapus; `Baris:` + `Hal 1 / 8` + kedua tombol jadi satu kelompok rata kiri. **Nol informasi hilang** — jumlahnya sudah tertulis di tombol saringan tepat di atas daftar. `rentangTampil()` ikut dihapus dari `lib/paginasi.ts` beserta tesnya: tak ada lagi yang memakainya (§3.1 dead code).

**Paginasi tinggal satu.** Putaran 2 memasangnya dua kali; owner menilai yang atas cuma menambah baris. Penjaga barunya menuntut **tepat satu** `<PaginasiDaftar>` DAN posisinya sesudah `videoHalaman.map(`.

**🪤 Akar keluhan "tidak rapi" ada di komponen LAIN — dan itu yang membuat perapian kolom sia-sia kalau dilewatkan.** Tangkapan layar owner menunjukkan tombol "Sembunyikan" turun ke baris kedua hanya pada SEBAGIAN video. Penyebab langsungnya `flex-wrap`, tapi penyebab yang akan merusak ulang hasil perbaikan adalah `PlaylyImdbPicker`: ia menggambar panel pencarian selebar **420px** sebagai elemen biasa di dalam baris, jadi tiap kali tombol *Cari di IMDb* ditekan kolomnya melebar dan kontrol di sebelahnya terdorong turun — **seluruh daftar bergoyang**. Diperbaiki jadi melayang (`absolute right-0 top-full z-20`, pembungkus `relative` sebagai jangkar). ⚠️ Sebelum memakai `absolute`, SUDAH diverifikasi nol induk ber-`overflow-hidden` di jalurnya (`PlaylyVisibilityManager` · `PlaylyBagianAktif` · halaman) — kalau ada satu saja, panelnya akan terpotong dan itu kerusakan senyap. Picker ini juga dicek hanya dipakai satu pemanggil (di `PlaylyCocokkanSemua` namanya cuma muncul di komentar).

**📐 Tabel 6 kolom satu baris DIUKUR lalu DITOLAK.** Kelima kontrolnya saja memakan ±580px, sedangkan isi panel hanya ±670px di lebar layar yang dipakai owner (`1000 − 48 padding − 220 sidebar − 24 gap − 40 padding section`). Memaksakan judul ikut sebaris = judul tinggal belasan karakter, atau tabel harus digeser ke samping. Yang dipakai: **dua tingkat seragam** — judul + catatan di atas, lima kontrol berbaris kolom di bawah, dengan judul kolom di atas daftar. Template kolomnya satu konstanta `KOLOM_KONTROL` yang dipakai header MAUPUN baris video; dua salinan pasti menyimpang, dan kolom yang menyimpang membuat judul kolom menunjuk kontrol yang salah tanpa error.

**⭐ Tes RENDER ditambahkan.** `renderToStaticMarkup` (pola yang sudah dipakai `tests/panel-playly-tahan-gangguan.test.ts`): 60 video masuk → **tepat 50 `<li>`** keluar, "Video 50" ada, "Video 51" tidak; kelima judul kolom tergambar; dropdown `Baris:` muncul **tepat sekali**; 7 video tergambar tujuh-tujuhnya. Perlu karena fungsi murni bisa menghitung dengan sempurna sementara daftarnya tetap menggambar semua video. 💡 Tes ini **langsung berguna di percobaan pertama** — merah karena judul kolom terakhir punya kelas CSS sendiri sehingga pola `<span>Aksi</span>` tidak cocok; yang dibetulkan **polanya**, bukan penjaganya yang dilonggarkan.

**Bukti (putaran 3).** Dev dimatikan dulu → `rm -rf .next` → `npm run build` **Compiled successfully** → `npx tsc --noEmit` **exit 0** → `npm test` **2.012 tes / 139 berkas hijau** (dari 2.009/139). **Diuji-balik:** judul kolom "Kualitas" dihapus + panel picker dikembalikan ikut alur → **2 MERAH** tepat di dua titik itu; dikembalikan → hijau.

---

### PUTARAN 4 — "belum rapi masih terlihat acak acakan", dan owner BENAR

⭐ **Pelajaran terbesar sesi ini, tulis besar-besar: TIGA PUTARAN merapikan TAMPILAN dikerjakan tanpa sekali pun melihat hasilnya.** Build hijau, `tsc` exit 0, 2.012 tes hijau — dan yang dikerjakan justru hal yang hanya bisa dinilai MATA. Pola yang benar sudah tercatat sejak 2026-10-30 (tombol aksi terpotong): **kerusakan tata letak hanya bisa dibuktikan dengan melihat.**

**Cara memotret tanpa menembus login** (jalur sah, tidak menyentuh auth sama sekali):
1. render komponennya ke HTML dengan `renderToStaticMarkup` (pola `tests/panel-playly-tahan-gangguan.test.ts`);
2. ambil CSS aplikasi dari dev server yang sedang jalan (`curl /login` → cari href `.css` → unduh);
3. bungkus HTML + `<style>` CSS itu, dan **jangan lupa `<div class="tema-terang-penuh">`** — panel admin berlatar putih lewat kelas itu (`app/admin/layout.tsx:80`), tanpanya potretnya gelap dan menyesatkan;
4. potret dengan Edge headless **tanpa `--remote-debugging-port`** (port itu yang dulu nyasar ke browser penyewa lain).

**🪤 POTRET PUN BISA BERBOHONG — dan ini hampir menyesatkan saya ke kesimpulan "desainnya rusak total".** Potret kedua menampilkan tata letak darurat 2 kolom. Penyebabnya BUKAN kodenya: berkas CSS yang dipakai adalah snapshot yang diunduh **sebelum** angka kolom diubah. Tailwind hanya menghasilkan kelas yang sudah dipindai, jadi `sm:grid-cols-[84px_124px_...]` yang baru belum ada di dalamnya dan browser jatuh ke `grid-cols-2`. **Aturan: sesudah tiap perubahan kelas, ambil ULANG CSS dari dev server dan buktikan kelas barunya ada (`grep -c` pada berkas CSS) sebelum percaya potretnya.**

**🪤 Akar "acak-acakan" ternyata bukan yang saya kira.** Tinggi baris memang sudah seragam sejak putaran 3. Yang membuatnya terbaca acak adalah **kolom IMDb rata KANAN**: titik mulai isinya berpindah tiap baris — video yang sudah punya data mulai di posisi yang bergantung panjang judul filmnya, yang belum punya mulai di posisi tombol "Cari di IMDb". Tidak ada satu pun garis tegak yang konsisten. Ditambah baris header tanpa padding samping sementara barisnya ber-`px-1`: tiap judul kolom meleset beberapa piksel dari kontrol yang dijelaskannya, dan meleset sedikit di lima kolom sekaligus sudah cukup membuat seluruh daftar terbaca miring.

**💡 Solusi akhir: lencana IMDb pindah ke BARIS JUDUL.** `LencanaImdb` dipisah jadi ekspor tersendiri dari `PlaylyImdbPicker`; kolom IMDb tinggal memuat tombol. Alasannya diukur dari potret, bukan ditebak: di lebar layar owner (isi panel ±660px) satu kolom tidak pernah cukup memuat lencana BERSAMA tombol "Ganti" + tombol lepas — lencananya tergencet sampai judul filmnya hilang sama sekali, tersisa ikon centang dan bintang. Baris judul di atasnya justru punya ruang lega yang terbuang.

**Perbaikan lain di putaran ini:** isi kolom IMDb rata kiri + mengisi penuh (tepi kiri & kanan sama di semua baris) · padding samping header disamakan dengan baris video · `whitespace-nowrap` di tombol supaya teks tidak pernah membungkus (inilah yang memecah tinggi baris) · label dropdown kualitas dipendekkan "Kualitas: otomatis" → "Otomatis" karena judul kolomnya sudah menyebut KUALITAS · judul + catatan mengalir rata kiri (dulu catatan didorong ke tepi kanan sehingga jaraknya berubah-ubah) · zebra berselang-seling supaya judul dan baris kontrolnya terikat jadi satu blok.

**Bukti.** Dev dimatikan dulu → `rm -rf .next` → `npm run build` **Compiled successfully** → `npx tsc --noEmit` **exit 0** → `npm test` **2.016 tes / 139 berkas hijau** (dari 2.012/139). Potret hasil akhir: `C:\Users\user18\panel-playly-sesudah.png`.

⚠️ Berkas tes sementara untuk memotret (`tests/potret-sementara.test.ts`) **sudah dihapus**. Kalau dibuat lagi, hapus sebelum commit.

🪤 Catatan kecil tapi berulang: dua tes penjaga sempat merah karena **mengunci angka lebar kolom** yang memang disetel ulang tiap kali tata letaknya diukur dari potret. Penjaga tata letak sebaiknya mengunci STRUKTUR (satu konstanta, satu `grid-cols-[`), bukan angkanya.

---

### PUTARAN 5 — ikon untuk Sembunyikan + kolom IMDb dikecilkan

Owner: *"masih belum rapi, coba sembunyikan kamu jadikan icon saja jadi lebih irit tempat lalu IMDB kamu kecilkan"*.

**Kolom IMDb: `1fr` → lebar TETAP 144px.** `1fr` berarti "ambil semua sisa ruang", dan karena empat kolom lain berukuran tetap, seluruh sisa jatuh ke kolom ini — tombol "Ganti" jadi membentang **±315px**, selebar tiga dropdown sekaligus. 144px pas untuk teks "Cari di IMDb" tanpa pernah membungkus jadi dua baris, dan cukup untuk "Ganti" + tombol lepas.

**Tombol Sembunyikan → ikon 36px.** Hemat ±110px di TIAP baris. Kolom aksi tinggal selebar ikon; `1fr`-nya hanya menampung sisa ruang supaya grid tetap mengisi penuh tanpa membuat kolom lain melar di layar lebar.

⚠️ **Aturan yang menyertai ikon tanpa teks:** `title` + `aria-label` wajib ada dan berbunyi sama. Begitu teksnya hilang dari layar, satu-satunya cara tahu tombol itu mengerjakan apa adalah mendiamkan kursor di atasnya — dan pembaca layar hanya punya `aria-label`. Menebak salah di sini bukan kesalahan kosmetik: video bisa tak sengaja hilang dari situs. Statusnya sendiri tetap terbaca tanpa menebak arti ikon, karena video tersembunyi judulnya **dicoret** dan catatannya berbunyi **"disembunyikan"** — jadi ikon itu murni AKSI, bukan penanda status (ikon mata mudah disalahartikan sebagai status).

✅ **Diverifikasi lewat potret lebih dulu, baru dilaporkan.** Kebiasaan yang dimulai di putaran 4 dan kali ini potretnya benar sejak percobaan pertama: kelima kolom lurus di bawah judulnya, tombol IMDb tidak lagi membentang, ikon aksi menempel rapat sesudahnya.

**Bukti.** Dev dimatikan → `rm -rf .next` → build **Compiled successfully** → `tsc` **exit 0** → **2.017 tes / 139 berkas hijau**. Potret: `C:\Users\user18\panel-playly-sesudah.png`.

---

### PUTARAN 6 — judul kolom sejajar dengan kontrolnya

Owner: *"aku tuh maunya jenis dibawahnya sejajar jadi terlihat lebih rapi"*, dengan panah "geser ke kanan" di baris judul kolom.

⭐ **Yang dikerjakan BERBEDA kali ini: diukur, bukan ditebak dari piksel tangkapan layar.** Mengukur jarak dari gambar yang sudah di-scale selalu menghasilkan angka yang saling bertentangan (tiga kolom berselisih ~8px, satu kolom berselisih −30px — mustahil kalau templatenya sama). Jadi panel dirender ke HTML, lalu sebuah `<script>` membaca `getBoundingClientRect().left` tiap judul kolom dan tiap kontrol, dan hasilnya dibaca lewat Edge headless `--dump-dom` di **empat lebar** (560/640/720/1000px).

**Hasil pengukuran: posisinya SUDAH identik** di semua lebar. Tapi pengukuran yang sama membuka dua cacat nyata yang tidak terlihat mata:

**🪤 Cacat 1 — sejajar karena KEBETULAN.** Kotak baris judul kolom 667px, kotak baris video 651px; keduanya sejajar hanya karena sama-sama diberi `px-2` di tempatnya masing-masing. Dua nilai yang kebetulan sama adalah dua nilai yang menyimpang begitu salah satunya disunting — dan tata letak ini sudah disunting lima kali dalam satu sesi. Diperbaiki: padding horizontal dipindah ke SATU pembungkus (`<div className="mt-4 px-1">`), header dan baris tidak lagi punya padding sendiri. Kotak keduanya kini **748px = 748px**.

**🪤 Cacat 2 — `cn()` menghapus `hidden` diam-diam.** `cn()` memakai tailwind-merge, yang membuang kelas yang bentrok. `KOLOM_KONTROL` ikut membawa kelas `grid`, dan karena konstanta itu dioper BELAKANGAN ke `cn()`, `grid` menimpa `hidden` milik baris judul kolom (keduanya utilitas `display`). Terukur di viewport 560px: `header display: grid` padahal seharusnya `none` — judul kolom tergambar menumpuk jadi dua kolom, menunjuk kontrol yang salah, tanpa satu pun error. Diperbaiki: `grid` dikeluarkan dari konstanta; tiap pemakai menyebut display-nya sendiri (`sm:grid` untuk header, `grid` untuk baris). **Aturan umumnya: jangan taruh utilitas `display` di dalam konstanta kelas yang dioper ke `cn()` — ia akan menimpa `hidden`/`block` milik pemakainya.**

**Cara mengukur tata letak secara objektif** (dipakai lagi kapan pun ada keluhan "tidak rapi"):
1. render komponen ke HTML (`renderToStaticMarkup`), sisipkan `<style>` berisi CSS dev server **yang baru diunduh** + `<div class="tema-terang-penuh">`;
2. sisipkan `<script>` yang membaca `getBoundingClientRect()` lalu menulis hasilnya ke `<pre id="hasil-ukur">`;
3. `msedge --headless=new --window-size=W,H --virtual-time-budget=2500 --dump-dom`, lalu grep `<pre>` itu;
4. ulangi di beberapa lebar — cacatnya sering baru muncul di salah satu lebar saja.

**Bukti.** Posisi kolom terukur identik di header DAN baris: `41 | 141 | 297 | 433 | 585`. `header display: none` di 560px. Dev dimatikan → `rm -rf .next` → build **Compiled successfully** → `tsc` **exit 0** → **2.018 tes / 139 berkas hijau**. Potret: `C:\Users\user18\panel-playly-sesudah.png`.

---

### PUTARAN 7 — tabel sungguhan: judul jadi kolom pertama

Owner mengirim tangkapan layar panel admin lain sebagai contoh, lalu: *"masih belum pas, ubah seperti image 1 kalau ruang kurang karena judul panjang bisa kamu kasih titik atau apa dan begitu klik muncul judul lengkap"*.

⭐ **PELAJARAN TERBESAR SESI INI — dan ini soal cara kerja, bukan soal kode.** Selama tiga putaran saya menolak bentuk tabel satu baris dengan alasan "judul tidak akan muat", dan saya bahkan mengukurnya untuk membuktikan: kelima kontrol memakan ±580px dari ±660px yang tersedia. Ukurannya benar. **Tapi keputusannya bukan milik saya.** Owner yang memakai panel ini tiap hari dan menanggung akibat pilihan itu; begitu dia tahu pilihannya — judul terpotong, atau tabel yang tidak lurus — dia langsung memilih yang saya hindari, lengkap dengan jalan keluarnya sendiri (potong dengan titik, klik untuk judul lengkap). **Menahan pilihan dari owner karena sudah menebak jawabannya = tiga putaran terbuang.** Yang seharusnya dilakukan: sajikan trade-off-nya sekali, biar dia yang putuskan.

**Bentuk akhirnya:** satu baris per video, enam kolom — Judul · Jenis · Kategori · Kualitas · IMDb · Aksi.

- **Judul** dipotong dengan "…", punya `title` (tooltip), dan **diklik memunculkan judul penuh** + keterangan (kreator · durasi · status). Blok itu dirender hanya saat dibuka — kalau selalu tampil, seluruh daftar kembali bertinggi ganda, persis yang sedang diperbaiki.
- **Sel IMDb** kini SATU tombol yang sekaligus memperlihatkan film yang tercocok dan jadi pintu untuk menggantinya. Nama film itu satu-satunya cara memeriksa pencocokannya benar, jadi ia tidak boleh hilang; dua elemen terpisah (lencana + tombol "Ganti") tidak muat di kolom selebar ini tanpa memotong namanya sampai tak terbaca.
- **Tombol "lepas data IMDb" pindah ke dalam panel pencarian** — aksi jarang yang memakan ±40px di TIAP baris hanya untuk berjaga-jaga.
- `LencanaImdb` (dipisah di putaran 4) **dihapus** — tidak ada lagi yang memakainya.

**📐 Lebar kolom diukur dari potret, bukan ditebak.** Percobaan pertama (80/116/96/132) menyisakan **78px** untuk judul — sekitar sepuluh huruf, tidak cukup membedakan "Americana" dari "American Siege", yang berarti salah klik "sembunyikan" di video yang salah. Kolom lain dirampingkan sampai batas isinya masih terbaca ("Series" 72px, "Tanpa kategori" 108px, "Otomatis" 88px) sehingga judul dapat **120px**.

**🪤 Jebakan alat yang sempat menyesatkan:** `grep` pada berkas CSS untuk memastikan kelas Tailwind baru sudah dihasilkan **gagal kalau polanya memuat tanda kurung** — di dalam CSS nama kelasnya di-escape (`minmax\(0\,1fr\)`). Hasilnya terbaca "kelasnya belum ada" padahal ada, dan hampir memicu restart dev server yang tidak perlu. Cari dengan potongan tanpa karakter khusus (mis. `72px_108px_88px_124px_36px`).

**Bukti.** Header dan baris terukur **identik di enam kolom** (41 | 165 | 241 | 353 | 445 | 573), tinggi tiap baris **48px** seragam. Dev dimatikan → `rm -rf .next` → build **Compiled successfully** → `tsc` **exit 0** → **2.020 tes / 139 berkas hijau**. Potret: `C:\Users\user18\panel-playly-sesudah.png`.

---

### PUTARAN 8 — kolom Rating + nomor halaman yang bisa diklik

Owner: *"sudah cakep kamu tambahkan juga untuk rating lalu untuk paginationnya sebelumnya - berikutnya kamu letak di kanan lalu halamannya tertera juga misal 1,2,3,4 dst jadi kalau mau halaman 3 tinggal klik saja"*.

**Kolom RATING.** Datanya sudah ikut terbawa setiap kali sebuah video dicocokkan ke IMDb — tidak ada yang perlu diketik. Video yang belum dicocokkan menggambar tanda pisah **"–"** dengan tooltip "Belum ada data IMDb": sel yang benar-benar kosong terbaca seperti kolomnya rusak, padahal artinya cuma "belum dikerjakan". Rating sekaligus **dibuang dari tombol IMDb** — mengulangnya di dua tempat memakan ruang yang dibutuhkan nama filmnya, dan nama film itulah satu-satunya cara memeriksa pencocokannya benar.

**Nomor halaman yang bisa diklik.** Tata letaknya sekarang tiga kelompok: `Baris: [50]` di kiri · deretan nomor di tengah · `‹ Sebelumnya` `Berikutnya ›` di kanan. Aturan deretannya ada di `lib/paginasi.ts` (`daftarNomorHalaman`) supaya bisa diuji tanpa DOM.

**🪤 Tiga kerusakan senyap yang dijaga penjaganya:**
1. **Nomor kembar** — dua tombol menuju halaman yang sama, dan React menolak `key` kembar.
2. **Halaman aktif tidak ikut tergambar** — orang kehilangan jejak sedang di halaman mana, tanpa satu pun error.
3. **"…" yang cuma melompati SATU halaman** — menghilangkan tombolnya tanpa menghemat tempat sama sekali.

⭐ **Uji-balik kali ini menemukan TES-nya sendiri yang kurang, bukan kodenya.** Kerusakan sengaja pada aturan "…" (`awal > 3` diubah jadi `awal > 2`) **LOLOS** — hijau semua. Sebabnya kasus batasnya, halaman aktif = 5 dari 15, tidak pernah masuk daftar posisi yang diuji. Cakupannya diperluas ke 11 posisi, kerusakan yang sama lalu tertangkap, kode dikembalikan → hijau. **Aturannya: uji-balik yang LOLOS adalah sinyal tesnya kurang cakupan, bukan tanda kodenya aman.**

**Bukti.** Tujuh kolom terukur identik antara judul kolom dan baris (`41 | 311 | 387 | 499 | 591 | 719 | 783`), tinggi tiap baris **48px**. Dev dimatikan → `rm -rf .next` → build **Compiled successfully** → `tsc` **exit 0** → **2.025 tes / 139 berkas hijau**. Potret: `C:\Users\user18\panel-playly-sesudah.png`.

💡 Catatan alat yang berguna lagi nanti: untuk memotret bagian BAWAH panel (kontrol halaman) tanpa gambar setinggi 3000px, sisipkan `<style>ul{max-height:290px;overflow:hidden}</style>` **di berkas potret saja** — daftarnya dipendekkan, sisanya tetap digambar apa adanya.

---

### PUTARAN 9 — rating bisa DIKETIK (titik risiko: angkanya dilihat penonton)

Owner bertanya *"kalau yang belum ada ratingnya bisa kita edit kan?"*. Dijawab apa adanya: **belum bisa** — rating hanya ikut terbawa saat video dicocokkan ke IMDb. Disertai tiga konsekuensi kalau dibuat bisa diketik; owner lalu memutuskan *"ok kamu kerjakan"*.

**⚠️ Ini titik risiko, bukan perapian tampilan.** Rating tampil di kartu video di beranda (`lib/playly-publik.ts`), jadi angka yang diketik ikut tayang ke pengunjung. Nilainya disaring **di server** (`lib/rating-video.ts` `parseRatingManual`: 0–10, satu desimal, koma diterima sebagai pemisah) — kotak isian di layar BUKAN pagar, siapa pun bisa mengirim body apa saja ke alamat admin.

**🪤 Keputusan terpenting: dokumen SENDIRI (`playly:rating`), bukan menumpang di `playly:imdb`.** Dua kerusakan senyap kalau dilanggar:
1. Panel menghitung "sudah ada IMDb" dari **ada-tidaknya entri** di peta itu (`lib/saring-video-admin.ts`). Menulis rating ke sana membuat video yang belum pernah dicocokkan **hilang dari saringan "Belum ada IMDb"** — poster & sinopsisnya masih kosong, tapi daftarnya mengaku sudah habis.
2. Pencocokan massal **menimpa seluruh entri** `playly:imdb` milik sebuah video. Rating ketikan admin akan lenyap tanpa peringatan.

Dokumen terpisah membuat keduanya **mustahil**, bukan sekadar jarang. Bentuknya menyalin `playly:kualitas` yang sudah ada — bukan mekanisme baru.

**🪤 Jebakan ketiga, di sisi layar:** `simpanRating` hanya menembak server kalau nilainya **benar-benar berubah** dari yang sedang tampil. Tanpa itu, sekadar mengklik kotak lalu berpindah akan **mengunci angka IMDb jadi rating manual** — video itu berhenti mengikuti IMDb selamanya, tanpa ada yang memberi tahu. Penyimpanan terjadi saat kotak ditinggalkan / Enter, **bukan tiap huruf**: mengetik "7.4" berarti tiga kali simpan, dua di antaranya angka setengah jadi ("7", "7.") yang sempat tayang. Escape membatalkan ketikan.

**Rating ketikan MENANG atas IMDb di KEDUA jalur penonton** — katalog (`rakitVideoPublik`) dan webhook (`webhookKeKartu`). Kalau hanya satu jalur yang tahu, video yang sama menampilkan angka berbeda tergantung dari mana ia datang, dan nol error memberi tahu.

**Palang rak lintasAI menahan edit pertama** berkas `route.ts` sampai rak `owasp`/`backend` dibaca. 💡 Catatan alat: palangnya hanya mencatat pembacaan lewat **tool Read** — membaca dengan `sed` di shell tidak dihitung, dan palang akan menolak lagi.

**Berkas.** Baru: `lib/rating-video.ts` · `app/api/admin/playly/rating/route.ts` · `tests/rating-video.test.ts` (15 tes). Diubah: `lib/store.ts` (dokumen `playly:rating` + `getPlaylyRatingCached` + `setPlaylyVideoRating`) · `lib/playly-publik.ts` · `lib/playly-gabungan.ts` · `PlaylyVisibilityManager.tsx` · `app/admin/videos/playly/page.tsx`.

⚠️ **Dua berkas tes lain perlu dilengkapi** (`playly-cadangan`, `playly-gabungan`): mock `../lib/store` WAJIB selengkap modul aslinya — tanpa `getPlaylyRatingCached`, seluruh berkas tes itu gagal **MEMUAT**, bukan gagal karena perilakunya salah. Pesan vitest-nya jelas menyebut nama export yang hilang.

**Bukti.** **Diuji-balik**: prioritas manual/IMDb dibalik **dan** penjaga "nilai tidak berubah" dilepas → **2 MERAH** tepat di dua titik itu; dikembalikan → hijau. Endpoint diuji di server lokal: **401** untuk GET dan POST tanpa login. Dev dimatikan → `rm -rf .next` → build **Compiled successfully** → `tsc` **exit 0** → **2.040 tes / 140 berkas hijau** (dari 2.025/139). Potret: `C:\Users\user18\panel-playly-sesudah.png`.

---

### PUTARAN 10 — halaman Webhook Playly: keterangan ke "?", daftar video dihapus

Owner: *"sekarang ke webhook playly kamu sembunyikan (1) jadi tanda ? lalu bagian 2 kamu hapus"*.

**Keterangan ke tombol "?".** Memakai `BantuanSingkat` yang sudah dibuat untuk halaman Video Playly — bukan komponen baru. Isinya sama persis; yang berubah: ia tidak lagi mendorong **kartu status** ke bawah layar, padahal kartu status itulah yang paling sering dicari di halaman ini (ia yang menjawab "kenapa webhooknya tidak jalan").

**Daftar "Video yang dikirim Playly" dihapus.** Halaman kembali ke satu tugas. `PlaylyWebhookMonitor.tsx` jadi yatim sesudah itu dan ikut dihapus (§3.1 tanpa dead code) — aman, berkasnya sudah ter-commit jadi bisa dikembalikan dari git.

⚠️ **Yang ikut hilang: tombol "Sembunyikan" per video webhook.** Owner sudah diberi tahu di laporan.

**🪤 Hampir menulis janji yang belum tentu benar DI LAYAR ADMIN.** Paragraf penutup versi pertama berbunyi *"untuk mengatur video — termasuk menyembunyikannya dari penonton — buka Video Playly"*. Diperiksa sebelum tayang: panel Video Playly menggambar `mitra.videos` dari `fetchPlaylyVideosKita` yaitu **katalog Playly**, BUKAN daftar webhook (`app/admin/videos/playly/page.tsx:119`); daftar gabungan di sana cuma jaring saat pengambilan GAGAL. Video yang hanya datang lewat webhook dan belum masuk katalog **tidak muncul di panel itu**. Kalimatnya dibetulkan jadi *"...sejauh videonya sudah ikut terdaftar di katalog Playly"*.

**Aturan yang layak diingat: janji yang belum tentu benar di layar admin lebih buruk daripada tidak menulisnya sama sekali.** Owner akan mencari tombol yang tidak ada, lalu mengira panelnya rusak — dan tidak ada error apa pun yang meluruskan.

💡 **Kalau nanti perlu menyembunyikan video webhook lagi**, dua jalan: kembalikan `PlaylyWebhookMonitor` dari git, atau — lebih rapi — buat panel Video Playly menggambar daftar GABUNGAN (`getPlaylyVideosGabunganCached`) alih-alih katalog saja, sehingga semua video bisa diatur di satu tempat.

**Bukti.** Dev dimatikan → `rm -rf .next` → build **Compiled successfully** → `tsc` **exit 0** → **2.040 tes / 140 berkas hijau**. `/admin/webhooks/playly`, `/admin/videos/playly`, dan `/` semuanya **200** di server lokal.

---

### Catatan untuk sesi berikutnya

- **Dev server lokal masih menyala** di `127.0.0.1:3030` (terikat localhost saja — mesin ini server RDP bersama ~84 penyewa, jadi panel admin sengaja tidak dibuka ke jaringan). Matikan lewat PID kalau sudah tidak dipakai; `TaskStop` tidak mematikan server `npx`.
- ⚠️ **localhost di mesin ini tersambung ke database PRODUKSI** (`SUPABASE_URL` + `SUPABASE_SERVICE_ROLE_KEY` ada di `.env.local`). Jadi menyembunyikan video / menyimpan link dari panel admin lokal **benar-benar mengubah situs asli** — bukan sandbox.
- Nama menu "IMDb" dipakai persis sesuai sebutan owner, walau panel itu juga tempat Tampil/Sembunyi + Jenis + Kategori. Kalau nanti membingungkan, gantinya cukup satu baris di `lib/bagian-playly.ts` + `AdminSidebar.tsx` (tesnya akan menangkap kalau keduanya menyimpang).

---

## 2026-11-06 08:33 — ✅ DIRILIS `df83931`: baris "Playly" di popup *Pilih provider download*

Owner menyerahkan berkas `code to push link provider.txt` + *"kamu cek kamu buka lalu kamu kerjakan"*. Dual push `37d8003..df83931` (cermin `dramaku` dulu, lalu produksi `origin`), tayang **±80 detik**, downtime NOL.

### ⚠️ Yang WAJIB owner tahu sebelum menilai hasilnya

**Barisnya BELUM akan muncul di video mana pun, dan itu bukan kerusakan kode.** Field `unduh` di `/api/public-video` Playly memang ada, tapi `null` di **200 dari 200 video kita** (diperiksa langsung, id diambil dari HTML produksi `/film`). Halaman `/unduh/<id>` milik Playly sendiri menjawab *"pemiliknya tidak mengizinkan unduhan"* — izin unduh adalah **saklar per-video milik pengunggah di Playly** (@coklat/@ayy/@tbchairulm), bukan setelan kita. Begitu salah satu video dinyalakan izinnya, barisnya muncul sendiri **tanpa rilis baru**.

🔍 **Cara owner membuktikan sisi DramaKu sudah jalan (1 klik):** buka `<situs>/api/playly/unduh?id=1789096535588` → harus terbaca `{"ok":true,"unduh":null,"alasan":"tidak-diizinkan"}`.

### 📌 Kode owner tidak ditempel apa adanya

Ia JavaScript DOM polos memakai kelas CSS `provider-row`/`provider-name`/`btn-download` yang **nol kemunculan** di repo ini (project React + Tailwind, barisnya `<tr>` di dalam `<table>`). Dipakai sebagai **spesifikasi**, lalu ditulis ulang dengan cara project. Dua penyimpangan sengaja, keduanya menutup kerusakan senyap:

1. **Data diambil lewat server** `/api/playly/unduh`, bukan browser langsung ke Playly — penyaring domain butuh env server, dan alamat itu berakhir di `href` penonton.
2. **`?res=` dirakit dengan `URLSearchParams`**, bukan tempel-teks — alamat yang sudah punya query akan jadi `?v=2?res=480p`: rusak, tapi terlihat normal.

### Berkas

Baru: `lib/playly-unduh-langsung.ts` · `app/api/playly/unduh/route.ts` · 2 berkas tes. Diubah: `lib/playly.ts` · `ModalProviderPlayly` · `InfoVideoPlayly` · `PlaylyVideoGrid` · `app/tonton/[id]/page.tsx`. Prop `videoId` **opsional** → pemanggil lama nol panggilan jaringan, perilakunya persis seperti sebelumnya.

### Bukti

`rm -rf .next` → build **exit 0** → `tsc` **exit 0** → **1.970 tes / 137 berkas hijau** (dari 1.921/135, +49). **Diuji-balik:** penjaga domain dilepas → 3 merah; `videoId` tak diteruskan → 6 merah; dikembalikan → hijau. Endpoint diuji di server lokal: **400** untuk id ngawur & `../etc/passwd`, **404** untuk video di luar katalog. Rantai nyata ke Playly: 2 video → `tidak-diizinkan`, 1 id basi → `playly-tak-terjawab`.

Diverifikasi di situs sungguhan, bukan localhost: `/api/playly/unduh?id=1789096535588` → **200** (sebelum rilis alamat yang sama membalas **404 HTML**) · `?id=` kosong & `?id=../etc/passwd` → **400** · `?id=9999999999999` → **404** (gerbang anti-IDOR jalan dengan katalog ASLI) · smoke test 7 alamat: `/`, `/beranda`, `/film`, `/discover`, `/tonton/<id>`, `/api/dramas` semua **200** (`/playly` **308**, memang redirect sejak sebelum rilis ini).

Catatan rilis di `antrean-deploy.md`. Rencana lengkap: `docs/lintasai/rencana/2026-11-06-unduh-langsung-playly.md`.

> **Putaran 2 fitur ini** (bentuk `pilihan` dari owner) dikerjakan di sesi sore dan ikut rilis `7f68794` — lihat seksi `## 2026-11-06 18:45`.

---

## 2026-11-06 — 📊 Laporan progress .pptx untuk rapat owner (BUKAN rilis — nol kode produksi disentuh)

Owner minta laporan berbentuk PPT untuk rapat dengan atasan hari itu. Pilihan owner lewat popup: **topik = progress dramaapp · panjang = 8-10 slide · fokus = capaian & progress** (bukan masalah/rencana).

**Hasil — 5 berkas baru di `docs/laporan/`, BELUM di-commit:**

| Berkas | Guna |
|---|---|
| `2026-11-06-laporan-progress-dramaapp.pptx` | laporan 9 slide, 16:9, 2 grafik native PowerPoint (bisa diedit, bukan gambar tempelan) |
| `pratinjau-laporan-dramaapp.html` | pratinjau yang dibangun DARI .pptx itu; dibuka di Edge, Ctrl+P untuk jadi PDF |
| `_buat-laporan.py` | pembangun .pptx (python-pptx 1.0.2). Ubah di sini lalu jalankan ulang — jangan sunting .pptx manual |
| `_buat-pratinjau.py` | membaca .pptx lalu menulis pratinjau HTML, supaya pratinjau tak pernah beda dari slide |
| `_cek-tata-letak.py` | pemeriksa 3 hal: teks luber · **dua blok teks saling menimpa** · keluar kanvas |

Salinan .pptx + .html juga ditaruh di Desktop owner.

**Angka di slide semuanya terverifikasi, bukan karangan.** Dua sumber: (1) `git log` — 645 commit; 136 feat · 100 fix · 241 docs · 12 chore · 156 lain; 30 hari terakhir 179 commit (36 feat + 39 fix); per bulan Mei 52 · Jun 121 · Jul 2 · Agu 104 · Sep 156 · Okt 173 · Nov 37 (s/d tgl 5). (2) server produksi — `/` balas 200 dalam 0,26 detik · `/api/health` balas ok dengan sumberData database · `/api/dramas` 41 drama (situs menampilkan **42** — itu yang dipakai di slide) · halaman `/film` **489** judul film & video. Skala produk: 21 halaman · 55 route API · 274 berkas .ts/.tsx · 135 berkas tes.

🪤 **Jebakan yang nyaris lolos — pemeriksa pertama saya TIDAK CUKUP.** `_cek-tata-letak.py` versi awal hanya memeriksa "apakah teks muat di kotaknya sendiri", dan melaporkan BERSIH. Begitu slide dirender jadi gambar lalu benar-benar DIPANDANG, slide 4 ketahuan rusak: teks butir *"...tidak disembunyikan."* menimpa catatan kaki *"November dihitung sampai tanggal 5."* — dua kotak yang masing-masing "muat", tapi saling bertabrakan. Pemeriksa lalu ditambah pemeriksaan ke-2 (tabrakan antar blok teks, memakai tinggi teks NYATA bukan tinggi kotak); hasil akhir **0 luber · 0 tabrakan · 0 keluar kanvas**. Pelajarannya sama dengan kasus `1dd0fd0`: pemeriksa hijau bukan bukti hasilnya benar, kalau yang diperiksa bukan hal yang rusak.

🪤 **PowerPoint TIDAK terpasang di mesin ini** (nol folder Microsoft Office). Jadi .pptx tidak bisa dibuka/diperiksa di sini — itulah sebabnya pratinjau HTML dibuat, bukan sekadar hiasan. Owner membukanya di perangkat lain, Google Slides, atau Office online.

🖼️ **Lanjutan permintaan owner hari yang sama: "tambahkan image juga".** Laporan naik dari 9 → **10 slide**; slide 4 baru **"Wujud nyatanya"** berisi 3 tangkapan layar situs produksi (halaman depan · daftar Film & Video · detail drama), diambil lewat Edge headless lalu diperkecil ke 1120px dan disimpan JPEG q86 (3.405 KB → 724 KB, hemat 79%) di `docs/laporan/gambar/`. Berkas .pptx tetap ramping: **0,5 MB**.

⚠️ **DUA ANGKA DI LAPORAN SEBELUMNYA SALAH, sudah dibetulkan** — ketahuan justru KARENA tangkapan layarnya dipandang:
- **Film & video: 489, bukan ~460.** Halaman `/film` mencetak sendiri *"Menampilkan 1–24 dari 489 judul"*. Angka ~460 saya dapat dari menghitung judul unik di HTML mentah — cara itu meleset. HANDOFF sendiri sudah menyebut "489 video" di 5 tempat, jadi sebenarnya bisa disilang-periksa sejak awal.
- **Drama berseri: 42, bukan 41.** Halaman `/katalog` menulis *"42 judul"*, sementara `GET /api/dramas` memulangkan **41** — selisih 1, dugaan ada 1 judul yang disaring dari API. Yang dipakai di slide adalah **angka yang DITAMPILKAN situs**, karena itu yang akan dilihat kalau atasan membuka situsnya sendiri. ❓ Selisih 1 ini belum ditelusuri.
- Akibatnya total katalog di slide: **531 judul** (42 + 489), bukan "~500".

🏷️ **Nama produk vs nama project.** Judul halaman produksi adalah `DramaKu — Nonton Drama China Sub Indo Gratis`, dan navbar menulis **DramaKu**. "dramaapp" hanya nama project di sisi pengembangan. Slide 4 sekarang menyebut keduanya supaya tidak membingungkan atasan.

🔁 **Pemeriksa `_cek-tata-letak.py` diperketat lagi** — versi kemarin masih BUTA terhadap gambar (gambar menutupi apa pun di bawahnya, jadi teks bisa hilang dari layar tanpa error). Sekarang gambar ikut dihitung sebagai blok. **Dan pemeriksanya diuji BISA merah**: satu gambar sengaja digeser menimpa judul slide, pemeriksa melaporkan 2 tabrakan. Pemeriksa yang tak pernah merah tidak membuktikan apa pun.

📄 **Versi PDF ditambahkan** (`2026-11-06-laporan-progress-dramaapp.pdf`, 10 halaman, 960x540 = 16:9, 0,7 MB) karena PowerPoint tidak ada di mesin ini — kalau komputer rapat juga tidak punya Office, laporan tetap bisa ditampilkan. Dicek: 3 gambar benar-benar tertanam di halaman 4, bukan kotak kosong.

❓ **Temuan sampingan, BELUM ditindaklanjuti (di luar permintaan owner):** `GET /api/videos` di produksi membalas `count:0` dengan `skipped:20`, alasan `"tidak ada alamat video": 20`. **Sudah dipastikan ini BUKAN situs rusak** — halaman `/film` tetap menampilkan judul-judul itu ("Americana", "65 (2023)", "Kerajaan Planet Kera" terbaca di HTML produksi), jadi endpoint tersebut melayani keperluan lain (hardlink admin). Layak dicek lain kali apakah 20 video itu memang belum di-hardlink.

---

## 2026-11-05 — ✅ DIRILIS `32ae1c6` + `788a11b`: SELURUH halaman kini berlatar putih

Dua commit: `788a11b` (/shorts, /history, /my-list) lalu `32ae1c6` (halaman akun).

### 🪤 PELAJARAN INTI — PEMETAAN SAYA SENDIRI TIDAK LENGKAP

Saya menutup rilis sebelumnya dengan kalimat *"tinggal 3 halaman: /shorts, /history, /my-list"*.
Owner lalu mengirim tangkapan **/profile** yang juga gelap. Pemetaan saya memang salah: ia dibuat
dengan membaca isi berkas sekilas, bukan memeriksa setiap halaman.

Pemetaan ULANG dilakukan lewat **HTML yang benar-benar dikirim server** untuk SETIAP halaman
penonton — dan yang masih gelap ternyata **LIMA**, bukan satu: `/profile`, `/login`, `/daftar`,
`/lupa-password`, `/video-eksternal`.

⚠️ **Aturan: pernyataan "tinggal sekian lagi" WAJIB berasal dari pemeriksaan menyeluruh, bukan dari
ingatan atas apa yang kebetulan sudah dilihat.** Daftar yang kurang lengkap membuat owner mengira
pekerjaan sudah selesai, lalu menemukan sisanya sendiri satu per satu.

🪤 Jebakan kedua di pemetaan itu: `/discover`, `/` dan `/beranda` sempat terbaca "GELAP" karena
latarnya datang dari KOMPONEN yang dirender di browser, bukan dari berkas halaman — HTML server
hanya berisi kerangkanya. **Memeriksa HTML server saja bisa memberi jawaban yang salah untuk
halaman yang isinya digambar di browser.**

### Cara yang dipakai, dan kenapa BEDA dari halaman katalog

Kelima halaman akun penuh `Card`, `Input`, `Label` dari `components/ui/*` — yang memakai **TOKEN
shadcn**, bukan kelas zinc. Varian `terang:` tidak akan pernah menyentuhnya, berapa pun banyaknya
ditambahkan (dihitung: **123 kelas warna di 6 halaman**). Jadi dipakai cara yang sudah terbukti di
panel admin: **membalik paletnya**.

Kelas `.tema-admin-terang` **digeneralkan** jadi `.tema-terang-penuh` karena kini dipakai di luar
admin. Konstanta `BADAN_TERANG_PENUH` ditambahkan di `shell.ts` lengkap dengan catatan KAPAN
memakai yang mana — ini penting supaya sesi berikutnya tidak salah pilih:

| Konstanta | Dipakai untuk | Kenapa |
|---|---|---|
| `BADAN_TERANG` | halaman KATALOG | komponennya (CatalogCard, FeaturedRow) sudah disiapkan dua-tema lewat varian `terang:` |
| `BADAN_TERANG_PENUH` | panel admin + halaman AKUN | komponennya tak pernah disiapkan; paletnya yang dibalik |

⚠️ **JANGAN pakai `BADAN_TERANG_PENUH` di halaman katalog**: ia membalik `--color-zinc-*`, sehingga
`bg-zinc-100` yang dipakai sebagai latar TERANG di beberapa komponen katalog justru jadi gelap.

### ⚠️ Halaman MENONTON sengaja TETAP gelap

`/watch`, `/tonton`, `/feed` **bukan kelalaian**. Menonton video di latar putih menyilaukan — itu
sebabnya semua situs streaming memakai latar gelap di sana. Keputusan ini disampaikan ke owner,
bukan didiamkan. `/drama/[id]` (halaman detail: sinopsis + daftar episode) juga masih gelap dan
memang pantas putih, tapi butuh pendekatan katalog — sengaja tidak dicampur ke commit ini.

### Bukti

- **1.921 tes hijau**. Penjaga `tests/badan-terang.test.ts` diperluas ke 3 halaman + 2 komponen
  kartu (`DramaCard`, `HistoryCard` — keduanya TIDAK memakai CatalogCard, jadi dukungan terang di
  sana tidak otomatis ikut), dan **diuji MERAH lebih dulu**.
- Pengecualian penjaga diperlebar untuk elemen yang **membawa latar gelapnya sendiri**
  (`bg-black/80` pada tombol hapus di sudut poster) — teks putih di sana memang benar. Sempit
  dengan sengaja: menuntut `bg-black` tertulis di className yang SAMA.
- Build sukses · `tsc` exit 0 · **downtime NOL** (200 di setiap pemeriksaan selama 82 detik).
- **13 halaman** diverifikasi TERANG di produksi, semuanya 200, dan `/profile` dipotret dari situs
  sungguhan.
- 🪤 Gerbang "nol berkas rahasia" menandai `app/lupa-password/page.tsx` — **false positive** dari
  nama berkasnya. Diverifikasi: diff-nya cuma 2 import + 1 baris latar. **Jangan loloskan temuan
  gerbang rahasia tanpa memeriksa isinya, tapi juga jangan panik atas nama berkas.**

---

## 2026-11-05 — ✅ DIRILIS `425cc34`: TIGA perbaikan panel admin (sidebar · warna pucat · saringan IMDb)

Tiga commit terpisah, satu commit satu tujuan: `5d5b116` sidebar · `a625273` warna · `425cc34` saringan.

### 1. 🧭 Satu menu = satu tampilan (`5d5b116`)

**Owner:** *"ketika klik dashboard, tambah drama, daftar drama, admin, 2FA semua kalau di scroll
scroll sudah jadi satu hanya awalnya saja yang beda"*.

**Pengamatannya tepat, dan sebabnya mengejutkan:** kelima menu itu **BUKAN halaman terpisah**.
Semuanya menunjuk `/admin` yang SAMA dan cuma meloncat ke posisi dalam satu halaman berisi **enam
bagian bertumpuk** (form Tambah Drama saja ~30 isian). Begitu digulung, memang menyatu.

🪤 **Bug lama yang ikut ketahuan:** menu **"Keamanan (2FA)" RUSAK** — menunjuk `#keamanan`, dan
**nol elemen** di halaman punya id itu. Diklik tidak membawa ke mana-mana, **tanpa error**, entah
sejak kapan. Ditemukan hanya karena target tiap menu dihitung satu per satu, bukan dibaca sekilas.
⚠️ **Aturan: menu yang menunjuk bagian halaman WAJIB punya penjaga yang memastikan targetnya ada**
— `tests/bagian-admin.test.ts` kini menolak menu yang tak punya cabang render.

Bagian disimpan di **HASH alamat** (`/admin#tambah`), bukan state biasa: tautan menu lama tetap
bekerja, tombol Kembali browser berfungsi, halamannya bisa di-bookmark.

🪤 **Dua urutan yang sengaja dijaga, keduanya diuji MERAH lebih dulu:**
1. **Edit di Daftar Drama MEMBUKA bagian form dulu, baru mengisi.** `loadDramaToForm` menggulung
   ke `#tambah`; kalau bagiannya belum dibuka, elemen itu masih tersembunyi — menggulung ke
   sesuatu yang tak terlihat tidak menghasilkan apa pun, dan tombol Edit **terasa mati**.
2. **Form Tambah Drama DISEMBUNYIKAN (`hidden`), bukan dilepas dari DOM.** Sebagian isian (mis.
   berkas poster yang sudah dipilih) tidak tersimpan di state halaman — melepasnya membuat isian
   itu **hilang diam-diam** tiap admin menengok menu lain.

### 2. 🎨 Teks bernada transparan tak lagi pucat (`a625273`)

**Owner** mengirim tangkapan blok *"Jalur webhook belum menyala"* yang teksnya tak terbaca.

🪤 **PELAJARAN INTI — cara kemarin BOCOR SECARA MENDASAR, bukan sekadar satu blok terlewat.**
Aturan warna ditulis dengan menyebut NAMA KELAS (`.text-rose-100 { … }`). Teks di sana memakai
`text-rose-100/90` — **bertransparansi** — dan Tailwind mencetaknya sebagai kelas **BERBEDA**
(`.text-rose-100\/90`), jadi aturannya **tidak pernah kena**. Hal yang sama berlaku untuk
`hover:text-*`. Menambal per-selector = memburu tiap varian baru selamanya.

**Yang benar: geser VARIABELNYA.** Satu perubahan menutup semua varian sekaligus — transparansi
memakai `color-mix(… var(--color-x) …)` dan hover memakai variabel yang sama. Lalu warna asli
**DIKEMBALIKAN** khusus untuk LATAR & GARIS supaya tombol kuning tidak ikut menggelap; daftarnya
dihitung dari pemakaian nyata (hanya nada 300–400 yang bentrok, nada 500+ tak pernah digeser).

⚠️ **Aturan umum: saat menimpa warna Tailwind, targetkan VARIABEL — bukan nama kelas.** Nama kelas
tidak pernah menangkap varian transparansi maupun `hover:`.

### 3. 🔍 Saringan "sudah / belum ada IMDb" (`425cc34`)

**Owner:** *"tambahkan filter mana yang sudah ada imdb mana yang belum biar mudah"*. Daftar berisi
**489 video, 370 sudah dicocokkan** — mencari 119 sisanya berarti menggulung seluruh daftar sambil
memeriksa satu per satu.

Tiga tombol beserta angkanya, dihitung dari state sehingga **bergerak seketika** tiap satu video
selesai dicocokkan. Dua hal ikut dipasang karena pasti membingungkan kalau tidak ada: keterangan
bahwa video memang **HILANG** dari daftar "Belum" begitu selesai (tanda berhasil, bukan terhapus),
dan pesan yang **MEMBEDAKAN** "semua sudah dicocokkan" dari "tidak ada video".

💡 Penjaga terpenting: **"Sudah" + "Belum" wajib sama persis dengan "Semua"**. Kalau sebuah video
tidak masuk kelompok mana pun, ia tak terlihat di KEDUA saringan — hilang dari pandangan admin
tanpa gejala.

### 🪤 PELAJARAN VERIFIKASI (lanjutan dari rilis sebelumnya)

Saat memeriksa rilis ini, pola `bg-amber-400{background-color:` **tidak ketemu** di CSS produksi —
nyaris dilaporkan sebagai aturan yang hilang. Sebabnya **minifier MENGGABUNGKAN selector**:
`.tema-admin-terang .bg-amber-400,.tema-admin-terang .hover\:bg-amber-400:hover{…}`. ⚠️ **Saat
mencari aturan CSS di berkas hasil build, jangan berasumsi bentuknya sama dengan yang ditulis** —
cocokkan potongan yang longgar, lalu bandingkan dengan CSS build LOKAL sebelum menyimpulkan hilang.
Hal serupa terjadi pada bundle JS: saringan IMDb dicari di bundle `/admin` padahal ia hanya dimuat
di `/admin/videos/playly`.

### Bukti

- **1.916 tes hijau** (+17 penjaga baru di 2 berkas). Urutan Edit dan penyaringan daftar
  masing-masing **diuji MERAH lebih dulu**.
- Build sukses · `tsc` exit 0 · **downtime NOL** (http=200 di setiap pemeriksaan selama 84 detik).
- Smoke test produksi **10 alamat** semua 200 · `/api/health` → `{"ok":true,"sumberData":"database"}`.
- Ketiganya diverifikasi hidup di produksi: variabel warna baru di CSS publik, `kelola-admin` di
  bundle `/admin`, dan "Belum ada IMDb" di bundle `/admin/videos/playly`.

### ⚠️ Batas jujur

Ketiganya ada di halaman ber-login, jadi **tidak bisa dipotret dari luar** — bukti tampilannya dari
render komponen asli + CSS hasil build. Penilaian akhir ada pada owner.

---

## 2026-11-05 — ✅ DIRILIS `0cc1758`: PANEL ADMIN berlatar terang, seragam dengan beranda

**Permintaan owner:** *"di admin kamu buat juga latar belakangnya sama dengan beranda jadi semua
dashboard semua sinkron"*.

### ⭐ 477 warna dibalik TANPA menyentuh satu pun berkas komponen

Panel admin memakai **477 kemunculan** kelas warna gelap (`text-white`, `text-zinc-400`,
`bg-zinc-900`, …) di **4 halaman + 18 komponen**. Menempelkan varian `terang:` satu per satu
seperti yang dilakukan di `/discover` jelas tidak sepadan — dan yang terlewat SATU saja langsung
jadi teks tak terbaca, tanpa error apa pun.

Jalan keluarnya ditemukan dengan **memeriksa CSS hasil build, bukan mengira-ngira**: Tailwind v4
di project ini mencetak warna sebagai VARIABEL —
`.text-zinc-400{color:var(--color-zinc-400)}`. Jadi cukup mendefinisikan ulang variabelnya di
satu pembungkus: seluruh kelas zinc di dalamnya terbalik sekaligus. Skalanya DIBALIK (zinc-900 →
putih, zinc-100 → hampir hitam) supaya hierarki kontras yang sudah dirancang tetap utuh.

Saklarnya di `app/admin/layout.tsx` — **bukan di tiap halaman**, dengan alasan yang sama seperti
gerbang akses di berkas itu: halaman admin BARU ikut terang sendiri tanpa penulisnya perlu ingat.

### 🪤 TIGA jebakan senyap — semuanya lolos build+tsc+tes, ketahuan karena DIPANDANG

| # | Jebakan | Kenapa senyap |
|---|---|---|
| 1 | **`body` mewariskan warna yang sudah TERLANJUR dihitung.** `body` memasang `color: var(--foreground)`; nilainya dihitung SEKALI di `<body>` (tempat --foreground masih terang) lalu diwariskan sebagai PUTIH yang sudah jadi — bukan dihitung ulang di dalam pembungkus. | Isi `<input>`, `<label>`, dan teks dalam `Card` tampil **putih di atas kertas putih**. Obatnya menyatakan ulang `color` di dalam pembungkus. |
| 2 | **Satu variabel, DUA peran.** Percobaan pertama menggelapkan `--color-amber-400` supaya teks aksen terbaca. Salah: amber-400 juga jadi latar **10 TOMBOL UTAMA** yang tulisannya `text-black`. | Tombol kuning berubah jadi **cokelat tua bertulisan hitam** — nyaris tak terbaca, justru pada tombol yang paling sering ditekan. Perbaikannya: gelapkan **warna teksnya saja** (`.tema-admin-terang .text-amber-400`), biarkan variabelnya. |
| 3 | **`components/ui/*` tidak memakai kelas zinc.** Input, Card, Table, Select, Textarea memakai TOKEN shadcn (`bg-card`, `border-input`, `text-foreground`). | Kotak isian & tabel tetap **hitam di tengah halaman putih**. Tokennya ikut dibalik di blok yang sama. |

`--color-black` **sengaja TIDAK dibalik** (12 `text-black`, semuanya di atas tombol kuning).
Warna AKSEN dibiarkan: artinya terikat makna (kuning = tindakan utama, merah = bahaya), bukan
terikat terang-gelap — hanya nada teksnya yang digeser agar terbaca di atas putih.

### 🪤 DUA kesalahan METODE VERIFIKASI saya sendiri — nyaris salah lapor

Sesudah push, saya **nyaris melaporkan "deploy gagal"** padahal sudah tayang. Dua-duanya salah
alat ukur, bukan salah sistem:

1. **Memantau penanda di `/admin` yang MUSTAHIL muncul.** Tanpa sesi admin, layout memulangkan
   `<AdminAccessDenied />` pada baris SEBELUM pembungkus tema dipasang — jadi penandanya memang
   tak akan pernah ada di sana, berapa lama pun ditunggu. Ditunggu 8 menit sia-sia.
2. **Hanya memeriksa berkas CSS PERTAMA.** Halaman memuat DUA chunk CSS; `head -1` mengambil yang
   tidak berisi globals. Ditunggu 8 menit lagi. Begitu SEMUA chunk diperiksa, penandanya langsung
   ketemu di chunk kedua.

⚠️ **Aturan: saat memverifikasi rilis, periksa SEMUA kandidat — jangan ambil yang pertama — dan
pastikan dulu penanda yang dipantau memang BISA muncul di tempat yang diperiksa.** Menunggu lebih
lama tidak pernah memperbaiki alat ukur yang salah.

### Bukti

- **1.898 tes hijau** (+7 penjaga `tests/tema-admin-terang.test.ts`). Ketiga jebakan di atas
  masing-masing **diuji MERAH lebih dulu** dengan menghidupkannya kembali satu per satu.
- 🪤 Penjaganya sendiri sempat **LOLOS PALSU**: ia membaca teks `globals.css`, dan komentar di
  dalam blok itu MENGUTIP aturan yang sedang dicari — jadi pencariannya menemukan kalimat
  penjelasnya, bukan aturan CSS-nya. Dibuktikan dengan melepas baris aslinya: tes tetap hijau.
  Diperbaiki dengan membuang komentar sebelum memeriksa. **Pelajaran: tes yang membaca teks
  berkas bisa tertipu oleh komentar yang mengutip polanya.**
- Build sukses · `tsc` exit 0 · diperiksa lewat **potret layar** hasil render komponen admin asli
  (panel normal, panel saat Playly bermasalah, layar Akses ditolak, kotak isian + Card).
- Terbukti tayang di produksi: chunk CSS publik memuat `tema-admin-terang`, `--color-white:#18181b`,
  `color:var(--foreground)`, dan token `--card`.

### ⚠️ Batas jujur

Halaman admin butuh login, jadi **tidak bisa dipotret dari luar** — bukti tampilannya dari render
komponen asli + CSS hasil build, bukan dari layar produksi. Penilaian akhir ada pada owner.

---

## 2026-11-05 — ✅ DIRILIS `1dd0fd0`: panel admin Playly tak lagi hilang saat Playly lambat

**Laporan owner:** *"Dropdown paling kiri aku tidak ketemu"* + tangkapan layar halaman admin
yang memperlihatkan kotak kuning **"Gagal mengambil daftar video: Playly tidak menjawab dalam
10 detik."**

### 🪤 PELAJARAN INTI — FITUR BARU BISA TAK TERJANGKAU WALAU KODENYA BENAR

Dropdown Jenis yang baru dirilis `2f8fb6f` **memang tidak ada di layar owner** — bukan terlewat,
bukan salah lihat. `PlaylyVisibilityManager` menyembunyikan **dirinya sendiri** begitu pengambilan
daftar gagal:

```tsx
if (fetchError) { return <kotak peringatan /> }   // SELURUH panel diganti
```

Playly telat menjawab 10 detik → daftar video beserta **ketiga** dropdown-nya (Jenis, Kategori,
Kualitas) lenyap → owner tidak bisa menandai apa pun sampai Playly kebetulan sedang cepat.

**Yang membuatnya mahal: tidak ada error di mana pun.** Halaman admin tetap 200, build hijau,
1.886 tes hijau, `tsc` exit 0 — dan fiturnya tetap tak terpakai. Seluruh gerbang pra-rilis lolos
sempurna sementara alat kerjanya tak bisa dibuka.

⚠️ **Aturan untuk fitur berikutnya: "kode benar + tes hijau" BUKAN "owner bisa memakainya".**
Sesudah merilis fitur yang dipakai lewat panel admin, telusuri juga **jalan menuju panelnya** —
apa saja yang bisa membuat panel itu tidak tergambar. Pola ini kembar dengan pelajaran 2026-10-29
("BERKAS ADA ≠ ADA JALAN KE SANA"): di situ halaman hidup tapi tautannya putus, di sini komponen
benar tapi panelnya menyembunyikan diri.

### Kenapa rapuh — dan kenapa halaman PENONTON tidak

`fetchPlaylyVideosKita` di halaman admin sengaja **tanpa cache** (`revalidateSeconds = 0`) supaya
admin melihat keadaan sekarang. Konsekuensinya: saat gagal ia memulangkan `{ videos: [], error }`
— daftar KOSONG, **nol jalur cadangan**. Sementara halaman penonton sudah lama kebal terhadap
gangguan yang sama lewat salinan terakhir (`getPlaylyCadanganCached`, jaring dari insiden
2026-09-26 saat Playly membalas HTTP 402).

### Yang diperbaiki

| # | Isinya |
|---|---|
| 1 | Panel menyerah **hanya** kalau `fetchError` **DAN** daftarnya kosong. Selama ada video, panel tetap bekerja dan peringatannya turun jadi spanduk di atas daftar. |
| 2 | Halaman admin memakai `getPlaylyVideosGabunganCached()` sebagai cadangan — **bukan mekanisme baru**, melainkan jaring yang sudah melindungi halaman penonton. Hanya dipanggil SAAT GAGAL, jadi jalur normal nol beban tambahan. |
| 3 | `PlaylyUnduhanManager` ikut memakai daftar berjaring yang sama (gejalanya kembar: "Belum ada video di akun Playly kita"). |

Syaratnya sengaja **"gagal DAN kosong"**, bukan "gagal" saja: kalau pengambilan bermasalah tapi
masih membawa video, data segar itu yang dipakai — salinan tidak boleh menggeser yang lebih baru.

⭐ Penandaan dari daftar cadangan **TETAP sah**: Jenis/Kategori/Kualitas disimpan ke database KITA
(`app_data`), bukan ke Playly. Jadi bekerja dari salinan tidak membuat hasilnya meleset.

### Bukti

- **1.891 tes hijau** (+5 penjaga `tests/panel-playly-tahan-gangguan.test.ts`), **diuji MERAH
  lebih dulu**: perilaku lama dipasang kembali → 2 tes langsung gagal → hijau sesudah dipulihkan.
- Build sukses · `tsc` exit 0 · downtime **NOL** (http=200 di 8 percobaan berturut selama 87 detik).
- Smoke test produksi 6 alamat semua 200 · `/api/health` → `{"ok":true,"sumberData":"database"}`.
- `/admin/videos/playly` tanpa sesi → **"Akses ditolak"** (pagar admin tetap utuh).

### ⚠️ Batas jujur

Perubahan ini ada di halaman yang **butuh login admin**, jadi **tidak bisa diverifikasi dari luar**
— bukti tampilannya dari tes render + potret lokal, bukan dari layar produksi. Verifikasi akhir
ada pada owner: buka panel admin → Video Playly → dropdown **Jenis** harus ada di tiap baris,
bahkan saat spanduk peringatan Playly sedang muncul.

---

## 2026-11-05 — ✅ DIRILIS `d04a952`: latar PUTIH seragam di /discover, /film, /katalog

**Permintaan owner:** *"perbaiki juga background di jelajah drama, aksi, anime karena aku mau semua
seragam backgroundnya jadi sama dengan beranda (putih)"* + *"bisa kamu buka di lokalhost saja"*.

### 🪤 PELAJARAN INTI — mengganti latar MENYINGKAP teks yang selama ini "aman"

Ini bukan pekerjaan ganti satu kelas `bg-black`. Latar putih **menyingkap** setiap teks yang
selama ini mengandalkan latar gelap: judul **"Jelajah Drama & Film"** ber-`text-white` akan
**HILANG TOTAL** (putih di atas putih) begitu latarnya diputihkan. **Nol error, build tetap hijau,
halaman tetap 200** — satu-satunya yang bisa menangkapnya adalah mata atau penjaga tes.

Yang diberi pasangan varian `terang:` — **25 warna** di 4 berkas:

| Berkas | Isinya |
|---|---|
| `DramaBrowser.tsx` | judul, hitungan "22 drama · 187 film", garis, tombol Hapus filter, blok kosong |
| `HasilPlayly.tsx` | judul "Film & Video Lainnya", keterangan, tautan "Lihat semua" |
| `PlaylyVideoGrid.tsx` | judul kartu, border, **latar placeholder sampul** (tadinya kotak hitam pekat di atas kertas putih) |
| `app/film/page.tsx` | header + blok "belum ada video" |

⭐ Warnanya **dipusatkan di satu konstanta** `BADAN_TERANG` (`app/components/beranda/shell.ts`).
Ganti nuansa nanti = satu baris, bukan lima berkas yang salah satunya pasti tertinggal lalu belang.
Penjaganya langsung menemukan temuan nyata: **`BadanKatalog` ternyata menulis kelasnya sendiri** —
sudah dialihkan ke konstanta.

⚠️ `min-h-screen` pada badan terang `/discover` **bukan hiasan**: tanpa itu, hasil pencarian yang
cuma beberapa judul meninggalkan **pita HITAM** di bawah halaman (latar `<body>` menembus dari
belakang) — hasilnya justru lebih belang daripada sebelum diseragamkan.

### 🪤 PELAJARAN KEDUA — port localhost di mesin ini BUKAN MILIK KITA

Server lokal dinyalakan di port **3100**, lalu `/discover` `/film` `/katalog` semua membalas
**404** padahal `/` membalas 200. Penyebabnya BUKAN kode: `netstat` menunjukkan **dua** proses
listening di 3100, dan `taskkill` atas PID-nya ditolak **"Access is denied"** — bukti port itu
milik **penyewa lain** di server RDP bersama ini. Permintaan curl mendarat di situs orang lain.

**Aturan: sebelum percaya hasil dari localhost, pastikan yang menjawab benar-benar situs kita** —
cek `netstat -ano | grep ":<port>"` (harus satu proses, dan PID-nya bisa kita matikan), lalu
verifikasi isi balasannya memuat penanda situs kita. Dipakai port **3131** sesudah itu.

### Bukti

- **1.886 tes hijau** (+10 penjaga baru `tests/badan-terang.test.ts`). **Diuji MERAH lebih dulu**:
  varian terang judul dilepas → 2 tes langsung gagal → hijau lagi sesudah dipulihkan.
- Penjaganya menjaga DUA hal yang kalau putus merusak senyap: (a) saklar `tema-terang` + latar
  selalu berpasangan; (b) tiap `text-white` di komponen dalam badan terang punya pasangan
  `terang:`. Pengecualian HANYA untuk ikon ber-`fill-white` (tombol play di ATAS gambar, bukan di
  atas kertas putih) — sempit dengan sengaja, bukan kelonggaran demi meloloskan kerja sendiri.
- `npm run build` sukses · `npx tsc --noEmit` **exit 0** (urutan build→tsc).
- Diperiksa lewat **potret layar sungguhan** 1440px, bukan nalar: `/discover`, `?cat=Action`,
  `?cat=Comedy`, `/film`, `/katalog` — lokal DAN produksi sesudah tayang.
- Smoke test produksi 8 alamat: semua **200**.

### Yang SENGAJA belum diseragamkan

`/shorts`, `/history`, `/my-list` masih gelap. Ketiganya bukan halaman katalog — dua terakhir
halaman akun pribadi, dan `/shorts` isinya video pendek tegak yang memang lazim berlatar gelap.
Menunggu keputusan owner; polanya tinggal diterapkan kalau diminta.

---

## 2026-11-05 — ✅ DIRILIS `2f8fb6f`: serial Playly dipisahkan dari "Film Terbaru"

**Keluhan owner:** *"rekan saya upload drama dari playly tapi masuknya ke film terbaru, harusnya
masuk ke series terbaru"* + tangkapan layar halaman depan, kotak merah di **"Pemuda Miskin Mata
Tembus Pandang Jadi Miliarder"** (durasi 2:00).

### Akar masalahnya BUKAN salah logika — fiturnya memang belum pernah ada

`TabKatalogTampilan.tsx` menggambar seksi "Film Terbaru" dengan `videos.map(bungkusVideo)` —
**SELURUH** video Playly, tanpa penyaringan apa pun. Playly tidak pernah mengirim penanda jenis
(`PlaylyWebhookVideo` cuma berisi judul, durasi, sampul, tahun, genre bebas), jadi situs memang
tidak punya cara apa pun untuk membedakan film dari episode serial.

**Ini bukan cuma 1 drama.** Judul berseri lain yang ikut salah tempat di 489 video produksi:
Transformers *Chapter 1–7*, *THE VESSEL Episode 1*, `Outlander S07E15`,
`All of Us Are Dead SEASON1EPISODE2`, `Imitation (2023) - E02`, `KONO EXPRESS Bab 2`.

❗ **Jalur resmi yang sudah ada ternyata NOL dipakai.** Fitur "kaitkan video → drama + episode"
(`/api/admin/playly/embeds`) sudah lengkap sejak lama, tapi **489 dari 489** video `dramaTitle`-nya
`null` dan `episode`-nya `null`. Tidak pernah dipakai sekali pun.

### 🪤 PELAJARAN INTI — tebakan otomatis DIUKUR DULU, lalu DITOLAK

Godaan pertama: tebak dari judul & durasi, supaya owner tak perlu klik apa pun. Diukur dulu di
489 video produksi sebelum ditulis, dan hasilnya **menggugurkan pendekatan itu**:

| Penanda | Hasil nyata |
|---|---|
| Pola judul (`Chapter N`, `Ep N`, `SxxEyy`, `Bab N`) | cocok **18 dari 489**, dan **2 di antaranya FILM**: "John Wick Chapter 4", "Kantara A Legend Chapter 1" → akan salah pindah ke Series |
| Judul yang dikeluhkan owner | **TIDAK terdeteksi** — "Pemuda Miskin…" tak punya angka episode |
| Durasi | **282 dari 489 (58%)** durasinya `null`; Playly tak mengirimnya |

Meleset **DUA arah sekaligus**, dan melesetnya **SENYAP** — nol error, cuma judul yang duduk di
baris salah. **Aturan: sebelum memilih tebakan otomatis demi "hemat klik", ukur dulu akurasinya di
data produksi yang sebenarnya.** Owner memilih penanda manual sesudah melihat angka ini.

### 🪤 JEBAKAN KEDUA — ditemukan sebelum sempat tayang

`app/page.tsx` memotong `videos.slice(0, TAB_GRID_ITEMS)` **SEBELUM** daftarnya sampai ke tampilan.
Kalau pemisahan film/serial dilakukan di komponen, seksi Film **menyusut sendiri** (20 kartu jadi
19) setiap kali ada serial di 20 teratas — dan karena video terbaru selalu di depan, justru upload
terbaru yang paling sering memicunya. Tak ada error, cuma baris yang mengecil.
**Pemisahan WAJIB mendahului potongan**, dan penjaganya membaca berkas halaman untuk memastikannya.

### Yang dibangun

| Berkas | Isinya |
|---|---|
| `lib/jenis-video.ts` | aturan MURNI: allowlist, bawaan, pemisah, batas jatah seksi |
| `playly:jenis` (`lib/store.ts`) | peta `videoId -> jenis`, pola persis `playly:kualitas` |
| `app/api/admin/playly/jenis/route.ts` | GET + POST, pagar disalin dari endpoint `/genre` |
| `PlaylyVisibilityManager.tsx` | dropdown **Jenis: Film / Series** per video |
| `app/page.tsx` + `app/beranda/page.tsx` | pisah DULU, baru potong |
| `tests/jenis-video.test.ts` | **11 penjaga**, diuji MERAH lebih dulu |

⭐ **Bawaannya `film`, jadi NOL video berpindah sampai owner menandai** — perubahan ini tidak
mengubah apa pun di situs sampai ada yang disentuh di panel admin.

💡 Pre-mortem yang ikut ditutup: jatah serial di seksi dibatasi **6**
(`MAKS_SERIES_PLAYLY_DI_SEKSI`). Tanpa itu, rekan yang meng-upload 30 episode akan memenuhi seluruh
seksi dengan kartu berjudul hampir sama dan **mendorong keluar drama katalog owner**.

### Bukti

- **1.876 tes hijau** (naik dari 1.865; +11 penjaga baru). **Diuji MERAH lebih dulu**: 2 tes gagal
  saat perilaku lama sengaja dipasang kembali, hijau lagi sesudah dipulihkan.
- `npm run build` sukses · `npx tsc --noEmit` **exit 0** (urutan build→tsc, sesuai pagar).
- `/`, `/beranda`, `/film` tetap **○ Static** di keluaran build — pembacaan baru memakai varian
  ber-cache, jadi halaman tidak jadi dibangun ulang tiap pengunjung.
- Endpoint baru membalas **401** untuk GET maupun POST tanpa sesi admin (diuji di server lokal
  port 3117, server dimatikan lewat PID dan dipastikan mati: `http=000`).
- Smoke test 5 halaman: `/` `/beranda` `/film` `/katalog` `/discover` → semua **200**.

### ⏳ Yang MASIH perlu dilakukan owner

✅ Sudah dirilis `d04a952` (2026-11-05, tayang ±88 detik, downtime NOL).

1. **Sekarang:** buka panel admin → **Video Playly** → cari "Pemuda Miskin Mata Tembus
   Pandang Jadi Miliarder" → dropdown paling kiri ubah **Film → Series**. Tunggu ±1 menit, muat
   ulang halaman depan. Tanpa langkah ini situs tidak berubah sama sekali (itu disengaja).

### ⚠️ Batas jujur

- Halaman `/film` **sengaja TIDAK disaring** — judulnya memang "Film & Video" dan di sanalah sisa
  episode tetap terjangkau. Menyaringnya justru membuat episode ke-7 dst. tak bisa ditemukan.
- **Pengelompokan banyak episode jadi SATU kartu serial belum dibangun** — hari ini baru 1 video
  serial, jadi membangunnya sekarang = membangun yang belum dibutuhkan. ❓ Perlu ditinjau ulang
  begitu satu judul punya **>5 episode** di Playly.
- Daftar video serial yang tampil belum pernah dilihat di situs sungguhan (video Playly butuh kunci
  API yang hanya ada di produksi), jadi **bukti tampilannya dari tes render**, bukan dari layar.

---

## 2026-11-05 — 🔁 VERIFIKASI SILANG 3 SESI (2026-11-03) + koreksi catatan yang BASI

Owner: *"push lalu update handoff dari 3 sesi."* Nol kode aplikasi diubah — ini pekerjaan
mencocokkan catatan dengan kenyataan git.

### ❗ Push yang diminta ternyata SUDAH dilakukan sesi lain

Commit audit `4f28886` masih tercatat "belum di-push" di sesi sebelumnya. Faktanya ia **sudah ada
di `origin` dan `dramaku`**, lalu disusul 6 commit lain. Tidak ada yang perlu didorong.

🪤 **Pelajaran: "belum di-push" di catatan sesi lama TIDAK BOLEH dipercaya mentah.** Repo ini
dikerjakan dari beberapa sesi; status git **wajib dicek ulang** dengan `git fetch` + bandingkan
`origin/main..HEAD` sebelum mengambil kesimpulan apa pun — bukan dibaca dari HANDOFF.

### Peta 7 commit di 2026-11-03 (semua author `masradenbagus89-ui`)

| commit | jam | isi | sesi |
|---|---|---|---|
| `88d3429` | 10:55 | fitur suara pemutar (Volume Stabil + Penguat) | suara |
| `6abb28b` | 10:56 | surat permintaan izin CORS ke rekan Playly | suara |
| `2c9a10d` | 15:12 | izin CORS terpasang — fitur suara aktif | suara |
| `d12d913` | 15:38 | prototype `drama-ai-studio/` masuk repo | studio |
| `3c95388` | 15:45 | catat rilis `88d3429` di HANDOFF | catatan |
| `f0bcd84` | 15:46 | betulkan baris "Rilis terakhir" | catatan |
| `836a0b1` | 15:49 | buang `uji-tts4.mjs` (49 baris sisa percobaan) | studio |

Ketiga sesi (audit HP+Tablet · fitur suara · studio AI) **sudah punya seksinya masing-masing** di
berkas ini. Yang kurang hanyalah status yang terlanjur basi — dibetulkan di bawah.

### Yang DIBETULKAN hari ini

1. **Ringkasan atas** masih menulis studio *"Belum di-commit"* → kini ✅ sudah di-commit + push.
2. **Seksi studio** masih menulis *"Status git: NOL commit, nol push, 24 berkas"* → kini angka
   nyata: **26 berkas ter-track**, `node_modules/` + `keluaran/` terbukti terabaikan, **nol
   berkas rahasia**. Dua MP4 hasil prototype (24 MB + 22 MB) ada di disk tapi **tidak** masuk repo
   — sesuai rancangan.
3. **`antrean-deploy.md`** masih berhenti di `784460c` → disegarkan ke `836a0b1`.

### Keadaan sekarang

`HEAD` = `origin/main` = `dramaku/main` = **`836a0b1`**, selisih 0/0, working tree bersih.
**Nol antrean rilis.** Situs produksi tidak tersentuh oleh pekerjaan ini.

---

## 2026-11-03 — ✅ DIRILIS `88d3429`: Volume Stabil & Penguat suara AKHIRNYA BERFUNGSI (izin Playly terpasang hari itu juga)

**Keluhan owner:** *"tombol volume dan penguat suara belum berfungsi"* (tangkapan layar menu pemutar:
dua baris abu bertuliskan *"tidak tersedia untuk video ini — sumbernya tidak mengizinkan suara diolah"*).

### Dugaan pertama SALAH, dan selisihnya besar

Dugaan awal: fiturnya ada, cuma terkunci gerbang CORS. **Yang sebenarnya:** kedua sakelar dipasang
**MATI PERMANEN** di `PlaylyPlayer` (`aktif: false, onUbah: () => undefined`), dan di SELURUH project
**nol `AudioContext`** — mesinnya memang tidak pernah dibangun. Yang tampil di menu cuma cangkangnya.
Jadi pekerjaannya bukan "membuka gerbang", melainkan **membangun fiturnya dari nol**.

### Yang dibangun

| Berkas | Isinya |
|---|---|
| `lib/olah-suara.ts` | setelan kompresor + batas penguat + gerbang izin (fungsi murni) |
| `app/components/player/useOlahSuara.ts` | rantai `video → kompresor → penguat → speaker` |
| `PlaylyPlayer.tsx` | sakelar tersambung sungguhan + pemeriksaan izin sebelum render |
| `tests/olah-suara.test.ts` | **21 penjaga** |

**Volume Stabil** = meratakan suara (dialog bisik vs ledakan tak lagi berbeda jauh).
**Penguat suara** = menaikkan MELEWATI 100% — mustahil lewat `video.volume` yang mentok di 1.0.

### Gerbangnya diperlonggar, TAPI TIDAK dilemahkan

Syarat lama `seOrigin()` hanya menerima berkas dari domain sendiri — padahal Web Audio juga boleh
menyentuh berkas domain lain **asal servernya mengizinkan**. Sekarang izin itu **DIUJI**, bukan
diasumsikan: diambil 1 byte (`Range: bytes=0-0`, `mode: "cors"`) sebelum video dirender.

⚠️ **JANGAN pernah menggantinya jadi `mode: "no-cors"` supaya "lebih mudah lolos"** — permintaan
seperti itu SELALU terlihat berhasil (opaque response) padahal izinnya tidak ada, dan hasilnya persis
bencana yang dihindari: **video bisu total**, gambar jalan tapi suara hilang, tanpa satu pun error.

Pemeriksaan sengaja dari **BROWSER**, bukan server kita: izin CORS dinilai per-origin peminta dan
server kita bukan penonton — sekalian menghindari server kita menembak alamat dari pihak luar (SSRF).

### Izin Playly TERPASANG hari itu juga — fitur hidup TANPA rilis ulang

Surat permintaan dikirim owner ke rekan Playly (cantika), dan mereka memasangnya hari itu.
**Diverifikasi sendiri, bukan sekadar percaya laporan mereka:**

```
HTTP/1.1 206 Partial Content
Access-Control-Allow-Origin: https://dramaapp-production-9e88.up.railway.app
Access-Control-Expose-Headers: Content-Length,Content-Range,Accept-Ranges
```

Dan di DOM halaman tonton produksi, elemen `<video>` kini membawa **`crossorigin="anonymous"`** —
atribut itu HANYA dipasang kalau pemeriksaan izin berhasil, jadi inilah bukti gerbangnya terbuka.
Video tetap dimuat normal (durasi terbaca). **Itu yang paling dikhawatirkan:** izin yang kurang
lengkap membuat video **GAGAL TOTAL**, bukan sekadar fitur mati.

⭐ **Perancangannya terbukti benar:** fitur menyala sendiri begitu izin terpasang, nol deploy.

### 🔴 BATAS YANG BELUM TERTUTUP — bunyinya BELUM pernah didengar siapa pun

Mesin kerja ini server **tanpa perangkat suara**. Diukur hari itu: di browser tanpa layar
`AudioContext` melapor `state: running` tapi grafiknya **tidak pernah diproses** — semua pengukuran
RMS memulangkan **0.00000**, dan itu terbaca persis seperti "fiturnya tidak bekerja" padahal bukan.
`OfflineAudioContext` pun tidak pernah menyelesaikan render di sana.

Yang terbukti: aturan & angkanya (21 tes dengan node tiruan), pemutar utuh, build + `tsc` + 1.865 tes.
**Uji dengar WAJIB manusia.** Yang dicari: Volume Stabil → lebih rata (gejala salah: suara "memompa"
atau jadi datar); Penguat suara → jelas lebih keras (gejala salah: pecah/serak).
Angkanya di SATU tempat: `lib/olah-suara.ts` — `SETELAN_VOLUME_STABIL` dan `PENGUAT_MAKS` (kini 2×).

### Yang perlu diingat nanti

- Kedua tombol **bawaannya MATI** — hanya aktif kalau penonton menyalakannya sendiri, jadi penonton
  yang tak menyentuhnya nol terpengaruh.
- ⚠️ **Playly mengizinkan ALAMAT SITUS INI SAJA.** Kalau DramaKu pindah ke domain sendiri, daftar
  origin WAJIB dikirim ulang ke mereka — kalau tidak, fitur suara mati lagi di domain baru.
- Rencana mundur: `git revert 88d3429` lalu dual push. Nol database, nol env.
- Status + bukti + tabel uji dengar: `docs/permintaan-izin-suara-ke-playly.md`.

### 🪤 Dua jebakan alat yang nyaris dilaporkan sebagai "fitur rusak"

1. **Server lama menahan port → halaman tampil HITAM KOSONG.** `next start` kedua gagal
   `EADDRINUSE` **di log, bukan di layar**; yang melayani tetap proses LAMA, dan karena `.next` sudah
   dibangun ulang di bawahnya, berkasnya hilang. Selalu matikan lewat PID + buktikan port kosong.
   ⚠️ Hari itu port 3017 dipakai **penyewa lain** (Stop-Process: *Access denied*) — jangan dipaksa,
   pakai port lain.
2. **Autoplay bersuara mustahil diuji di browser tanpa layar.** Trik "mulai bisu lalu buka suara"
   TIDAK berlaku di sini: begitu elemen media disambungkan ke Web Audio, browser tak lagi
   menganggapnya bisu dan tetap menuntut klik manusia.

---

## 2026-11-03 — 🎬 BARU: `drama-ai-studio/` — studio produksi drama pendek AI, prototype episode 1 TERBUKTI jadi MP4

Permintaan owner: sistem produksi serial drama China 10 episode yang keluarannya **video MP4 betulan**, mulai dari prototype 1 episode. Dibangun sebagai **sub-proyek terisolasi** `drama-ai-studio/` — `package.json` + `node_modules` sendiri, kode `.mjs`. **Repo induk nol tersentuh**: `build` sukses, `tsc --noEmit` **exit 0**, `npm test` **1844 tes / 128 berkas hijau**. Rencana lengkap: `docs/lintasai/rencana/2026-11-03-studio-drama-ai.md`.

**Hasil putaran 1** — `drama-ai-studio/keluaran/episode-01/episode-01.mp4`: 1080×1920 (9:16) · h264 · **97,04 detik** · 18 shot · 11 baris dialog · 15,1 MB · audio AAC puncak −17,6 dB · subtitle Mandarin + Indonesia **terbakar di dalam gambar**.

⚠️ **BATAS JUJUR yang wajib diingat sesi berikutnya:** yang dihasilkan sekarang **animatic**, BUKAN video AI fotorealistis. Lapisan gambarnya kartu sinematik bergerak; naskah, timing, subtitle, audio, penyambungan, dan ekspor MP4 sudah final. Tiap frame mencetak `PRATINJAU · ANIMATIK · BELUM VIDEO AI`. Mesin video berbayar **sengaja belum disambungkan** — nol kunci API di mesin ini, dan menebak bentuk permintaan API berarti membelanjakan uang owner untuk permintaan yang mungkin salah. Menyalakannya nanti hanya menukar lapisan gambar & suara.

🪤 **Lima jebakan yang SEMUANYA lolos dari "ffmpeg exit 0" dan dari seluruh tes:**
1. **`WrapStyle: 2` di ASS MEMOTONG subtitle, bukan membungkusnya** — kalimat Indonesia panjang terpotong rata di kedua tepi layar, nol error, berkas valid. Ketahuan **hanya karena frame hasil diambil lalu dipandang**. Pola yang sama persis dengan tombol-aksi 2026-10-30: **kerusakan LEBAR cuma bisa dibuktikan dengan melihat.**
2. **"Ada jalur audio" ≠ "ada bunyinya"** — `adaAudio: true` lolos padahal puncaknya −34,8 dB alias praktis senyap (`amix` membagi level per masukan). Perbaikannya `normalize=0` + penguat terukur → −17,6 dB. **Ukur `volumedetect`, jangan percaya keberadaan stream.**
3. Gradasi ffmpeg `circular`/`spiral` menggambar baji bertepi tajam yang terbaca seperti glitch → hanya `linear` & `radial`.
4. Kartu judul mencetak judul EPISODE sebagai nama serial → judul serial & episode kini dibawa terpisah.
5. **`.gitignore` induk baris 86 (`.env*`) ikut menelan `.env.example`.** Yang DITOLAK: menambah pengecualian di penjaga rahasia demi meloloskan kerja sendiri (§5.3, persis pelajaran `secret-guard` 2026-10-15). Yang DIAMBIL: berkasnya dinamai `env.contoh.txt`; diuji bahwa `.env` sungguhan tetap terabaikan.

**Pagar biaya** (4 jalur penolakan, masing-masing punya tes): butuh kunci API **dan** `STUDIO_BATAS_BIAYA_USD` > 0 **dan** perkiraan ≤ batas **dan** bendera `--setujui-biaya`. Kurang satu → ditolak. Perkiraan episode 1 berbayar ± USD 7,74 (10 episode ± USD 77) — **tarifnya belum diverifikasi** ke halaman harga penyedia, ditandai di kode dan dicetak tiap kali.

**Cara owner mencoba:** `cd drama-ai-studio` → `npm install` → `node bin/studio.mjs render 1` → `node bin/studio.mjs pemutar` → klik dua kali `keluaran/pemutar.html`.

**🖼️ PUTARAN 2 (sore) — owner: _"belum ada gambar videonya cuma blur"_.** Pengamatan owner BENAR & sesuai rancangan (lapisan gambar memang sengaja kosong). Owner memilih **"cari yang gratis dulu karena ini baru percobaan"** → jalur berbayar NOL disentuh. Hasilnya `keluaran/episode-01/episode-01-baru.mp4`: **18/18 foto AI fotorealistis, nol gagal**, 1080×1920, 97,04 dtk, 21,1 MB, audio −17,6 dB. **Konsistensi wajah lintas episode TERPECAHKAN gratis**: seed tetap per tokoh + deskripsi wajah disalin apa adanya dari Bible — dua adegan berbeda menghasilkan orang yang sama persis (dibandingkan berdampingan).

🪤 **Enam jebakan putaran 2, SEMUANYA lolos dari `exit 0` DAN dari seluruh tes:** (1) **`503` ber-teks "retry after 10s" itu ANTREAN, bukan pintu tertutup** — satu percobaan gagal hampir membuat saya menyimpulkan jalur gratis mustahil; dicoba ulang → berhasil. (2) kostum di Bible masih bahasa Indonesia padahal disuntikkan ke prompt Inggris → diabaikan mesin tanpa error, baju tokoh acak; sekalian ketahuan pakaian disebut di DUA tempat. (3) tiap `promptVisual` diakhiri **"cinematic portrait lighting"** — arahan KOMPOSISI nyelip di deskripsi IDENTITAS → "wide shot keluar gerbang penjara" keluar jadi pas foto studio. (4) **panjang deskripsi subjek itu sendiri adalah instruksi komposisi** — 35 kata deskripsi wajah memaksa close-up walau diminta wide shot; perbaikannya tiap tokoh punya `promptRingkas` + tiap shot punya kolom `fokus` (wajah/adegan/objek). (5) kata **"teal"** di prompt gaya mewarnai RAMBUT tokoh jadi kehijauan. (6) **render gagal "Permission denied" SESUDAH 100 detik kerja** karena owner sedang MENONTON versi sebelumnya dan Windows mengunci berkasnya → **aturan: keluaran yang mungkin sedang dibuka orang wajib ditulis ke berkas sementara dulu baru dipindah**; sekarang jatuh ke `-baru.mp4` + pemutar otomatis memilih yang terbaru.

⚠️ **Batas jujur yang TERSISA:** close-up BENDA masih gagal (liontin di telapak tangan tetap jadi potret orang, 2 dari 18 adegan) · ada watermark `pollinations.ai` yang **sengaja tidak dihapus** (imbalan layanan gratis orang) · resolusi mentok 576×1024 lalu diperbesar ±2,3× jadi agak lembut · **orangnya tidak bergerak, hanya kameranya** — ini foto dianimasikan, BUKAN video AI.

⚠️ **BUKAN KERJA SESI INI:** pukul 10:18-10:23 muncul perubahan di repo induk dari sesi LAIN — `app/components/player/PlaylyPlayer.tsx` (diubah) + `useOlahSuara.ts`, `lib/olah-suara.ts`, `app/uji-suara/page.tsx`, `tests/olah-suara.test.ts`, `public/uji-nada.wav` (baru). Fitur olah-suara pemutar Playly. **Nol disentuh.** Akibatnya berkas `.ts` baru itu ikut terjaring `tsc` & `npm test` repo induk, jadi hasil gerbang pra-rilis kini bercampur kerja yang belum selesai.

**🔊 PUTARAN 3 — owner: _"tidak ada suaranya dan tidak bergerak"_. KEDUANYA BENAR, dan keduanya LOLOS dari pemeriksaan teknis saya sendiri.** Ini pelajaran termahal sesi ini: dua kali saya mengukur hal yang SALAH lalu menyatakan "terbukti".

🪤 **"ADA SINYAL AUDIO" BUKAN "TERDENGAR" — ukur FREKUENSINYA, bukan cuma dB.** Putaran 2 saya tutup dengan bukti `max_volume: -17,6 dB` dan menyebutnya wajar. Keliru: `volumedetect` mengukur LEVEL, bukan apa yang sanggup dibunyikan speaker. Dipisah per pita: **di bawah 200 Hz -17,9 dB** (hampir semua tenaga di sini) vs **di atas 200 Hz -37,5 dB** (nyaris kosong). Bed-nya dengung sub-bass 65-196 Hz, dan speaker laptop/HP **secara fisik tidak mereproduksi** serendah itu; diperparah `lowpass=f=340` yang menekan nada di atas 340 Hz. **Perintah yang benar: `ffmpeg -i x.mp4 -af "highpass=f=200,volumedetect" -f null -`.** Perbaikan: akor TIGA nada 156-588 Hz, lowpass 340→2400, tremolo, penguat 3,5→14, + `alimiter=limit=0.89`. Pita terdengar naik **-37,5 → -16,0 dB (+21,5 dB)**, puncak -2,9 dB tanpa pecah.

🪤 **"KAMERA BERGERAK" BUKAN "TERBACA BERGERAK" — yang salah ambangnya, bukan keberadaannya.** Gerak kamera memang jalan sejak awal (PSNR frame detik 1 vs 6 = 19,4, jelas berbeda). Tapi pembesaran 14% selama 7 detik pada foto DIAM terbaca sebagai slideshow. **Aturan: untuk hal yang dinilai MATA, "berbeda secara terukur" tidak cukup — buktikan "berbeda cukup banyak untuk disadari".** Zoom tiap mood 0,08-0,26 → **0,20-0,45** + geser 40 px berarah bergantian (zoom mulai 1,05 supaya geseran punya ruang, tanpa itu tepi hitam masuk bingkai). PSNR turun ke 12,6-17,9.

✅ **Hasil akhir** `keluaran/episode-01/episode-01.mp4`: 24,5 MB · 97,04 dtk · 1080×1920 · 18/18 foto AI · audio puncak -2,9 dB · **64 tes hijau**. Penjaga baru menolak mood bernada ≤150 Hz / bukan akor 3 nada / zoom <0,20 — dan pagar itu LANGSUNG menangkap 2 mood yang masih di bawah ambang sesudah saya kira sudah beres.

**🗣️ PUTARAN 4 — owner: _"gambar sudah bergerak tetapi suaranya mendengung, aku mau suaranya berbicara"_. Voice Generation TERSAMBUNG, tetap NOL BIAYA — 11/11 baris Mandarin benar-benar diucapkan.** Tiga penyedia diuji: SAPI Windows gugur (**nol suara Mandarin** terpasang, paket bahasa butuh admin), suara neural Edge gugur (`403`), Google Translate TTS dipakai.

🪤 **PELAJARAN: `403` BISA BUKAN SALAH KODE — habiskan dulu hipotesis yang bisa diuji sebelum menyatakan buntu.** Suara neural Edge gratis DAN jauh lebih bagus, jadi sebelum ditinggalkan saya hadapkan implementasi sendiri dengan pustaka resmi `edge-tts`: (1) token `Sec-MS-GEC` **dibandingkan byte-per-byte** pada detik yang dipaksa sama → **identik**; (2) versi Chromium ternyata salah (saya 131, resminya 143) → dibetulkan, masih 403; (3) **ditemukan jam mesin ini TERTINGGAL 13 menit 18 detik** dari server (dua server sepakat) — token itu dihitung dari waktu per 5 menit jadi hipotesisnya masuk akal → dikoreksi dari header `Date`, masih 403; (4) header disamakan persis dengan `constants.py` resminya → masih 403. Baru setelah itu kesimpulan "ditolak dari sisi Microsoft" (lazim untuk IP pusat data) layak diucapkan. 💡 **Temuan sampingan yang berdiri sendiri: JAM MESIN INI MELESET 13 MENIT** — memengaruhi apa pun yang bergantung waktu di sini, bukan cuma TTS.

🪤 **Pengukuran pertama saya GAGAL membuktikan apa pun.** Saya bandingkan rata-rata adegan berdialog vs adegan sunyi → hasilnya mirip (-14 vs -15 dB), karena pada adegan berdialog musiknya memang diredupkan lalu diisi suara sehingga total levelnya seimbang. **Yang membuktikan adalah perbandingan DI DALAM satu adegan**: s14 sebelum bicara -31,2 dB → **saat bicara -14,7 dB** → sesudah -22,8 dB; s17 -31,1 → **-14,2** → -24,0. Lonjakan ±17 dB tepat di jendela bicara.

🔊 **Pembeda tokoh:** penyedia gratis cuma punya SATU suara, jadi nada digeser per tokoh (`suara.geserNada`): Chenzhou -5 semitone, Zhenguo -4, Laozhang -3, Wanxing -1, Su Tian +2 — lewat `asetrate` lalu `atempo` mengembalikan durasinya. Bukan pengganti aktor suara. Musik latar otomatis diredupkan ke 28% saat ada yang bicara.

✅ `keluaran/episode-01/episode-01.mp4` — 23,3 MB · 97,04 dtk · 1080×1920 · 18/18 foto AI · **11/11 dialog diucapkan** · **75 tes hijau**. ⚠️ Tersisa: satu suara untuk semua tokoh, nadanya datar (membacakan bukan memerankan), bibir tidak sinkron, endpoint tidak resmi.

**Status git — DIPERBARUI 2026-11-05 (sebelumnya tertulis "NOL commit, nol push", kini BASI):**
✅ **sudah di-commit DAN di-push ke kedua remote.** `d12d913` memasukkan sub-proyeknya,
`836a0b1` membuang `uji-tts4.mjs` (49 baris sisa skrip percobaan). Diverifikasi ulang hari ini:

- **26 berkas** `drama-ai-studio/` ter-track (`git ls-files`).
- `node_modules/` dan `keluaran/` **terbukti terabaikan** (`git check-ignore` memulangkan benar
  untuk keduanya) — jadi dua MP4 hasil prototype yang ada di disk (`episode-01.mp4` 24 MB +
  `episode-01-baru.mp4` 22 MB) **tidak ikut masuk repo**, dan itu memang yang diinginkan.
- **Nol berkas rahasia ter-track**: tak ada `.env`/`key`/`secret`/`token`/`password` di antara
  26 berkas itu.

---

## 2026-11-03 — 🔍 AUDIT HP + TABLET (permintaan Kang Dedi lewat owner) — HASIL: BERSIH, nol kode diubah

Kang Dedi: *"pastikan dari tampilan HP + Tablet nya yang pas/cocok sesuai size nya."*

### Hasil: 20/20 pengukuran BERSIH

5 halaman × 4 lebar, `documentElement.scrollWidth` dibandingkan dengan `clientWidth`:

| halaman | 360px | 412px | 768px | 1024px |
|---|---|---|---|---|
| /beranda | ✅ | ✅ | ✅ | ✅ |
| /katalog | ✅ | ✅ | ✅ | ✅ |
| /drama/[id] | ✅ | ✅ | ✅ | ✅ |
| /feed/[id] | ✅ | ✅ | ✅ | ✅ |
| /film | ✅ | ✅ | ✅ | ✅ |

`scrollWidth` **sama persis** dengan viewport di semua sel — **nol elemen meluber**. Tidak ada
kode yang perlu diubah.

### 🪤 PELAJARAN METODE — potret `--window-size` di bawah ~476px MENYESATKAN

Jebakan ini sudah menipu **tiga kali** (ralat 2026-10-31 soal "tombol tergeser di HP", dan sesi
ini **dua kali**: sekali menyatakan catatan lama basi, sekali melaporkan overflow yang tidak ada).

**Apa yang terjadi:** `msedge --headless=new --window-size=360,780 --screenshot` menghasilkan
berkas PNG **selebar 360px** — sehingga terlihat valid. Tapi viewport CSS yang dipakai merender
TIDAK 360px; Edge memaksa lebar minimum (~466px di mesin ini) lalu **memotong** gambarnya.
Hasilnya tombol dan judul tampak "terpotong di tepi layar" padahal di HP sungguhan muat.

❌ **Ukuran berkas PNG BUKAN bukti viewport.** Diminta 360 → dapat PNG 360×900, dan itu tetap
salah.

✅ **CARA YANG BENAR — iframe di halaman diagnostik, dilayani server lokal (same-origin):**
taruh `public/_diag.html` sementara berisi `<iframe>` yang lebarnya di-set lewat CSS, muat
halaman yang diuji ke dalamnya, lalu ukur dari `contentDocument`:

```js
d.documentElement.clientWidth   // viewport sesungguhnya
d.documentElement.scrollWidth   // lebar isi; lebih besar = MELUBER
```

Untuk menemukan pelakunya, sapu `body.querySelectorAll("*")` dan buang elemen yang leluhurnya
ber-`overflow-x: auto/scroll` — tanpa penyaringan itu, setiap baris geser (poster, menu katalog,
strip genre) terdaftar sebagai "meluber" padahal memang dirancang digeser.

Hasilnya dibaca dengan `--screenshot` halaman diagnostiknya (`--dump-dom` menulis 0 byte di
mesin ini). **Hapus `public/_diag.html` setelah selesai** — ia ikut tayang kalau tertinggal.

### Yang terlihat terpotong tapi MEMANG DISENGAJA — jangan "diperbaiki"

- **Menu katalog** (Genre/Series/Populer/…): `overflow-x-auto` di `NavMenus.tsx:31`. Komentarnya
  menyebut keputusan owner: digeser ke samping, BUKAN dilipat ke hamburger.
- **Strip genre kuning**: `overflow-x-auto` di `StripKatalog.tsx:52`.
- **Baris poster**: `overflow-x-auto` di `BarisGeser.tsx:119`.

Ketiganya memakai `no-scrollbar`, jadi tidak ada batang gulung yang terlihat — itulah yang
membuatnya mudah disalahartikan sebagai "terpotong".

### Catatan opsional (bukan temuan cacat)

Di tablet portrait 768px, halaman drama tampil satu kolom karena sidebar baru muncul di `lg`
(1024px). Rapi dan tidak ada yang terpotong, tapi ruang kanan menganggur. Menurunkan sidebar ke
`md` layak dipertimbangkan — **belum ditawarkan ke owner**.

---

## 2026-11-02 — ✅ DIRILIS `784460c`: judul pemutar memudar bersama kontrol (akar masalah hardsub)

### 🔍 AKAR MASALAH YANG AKHIRNYA TERVERIFIKASI — tiga rilis mengejar yang salah

Selama tiga putaran (`7c67a40` → `3d57145` → `8ced118`) keluhan "teks bertumpuk dengan judul"
dikira soal **subtitle aplikasi**. Bukan. Yang terbukti dengan pembacaan + pengujian langsung:

1. **Pagar CSS subtitle bawaan browser SUDAH benar di produksi.** Diunduh dari bundle CSS nyata:
   `video::cue{color:#0000;background:0 0}` dan
   `video::-webkit-media-text-track-container{display:none!important}`. Jadi subtitle browser
   mustahil terlihat. **Dugaan "subtitle ganda dari browser" DICORET.**
2. **Drama yang dilaporkan tidak punya satu pun berkas subtitle.** `/api/subtitle` diuji untuk
   ep 1, 2, 13, 14, 15 → **semua `404 "Subtitle tidak ada"`**. Artinya `<track>` gagal dimuat,
   `cueText` selalu kosong, dan **subtitle aplikasi tidak pernah tergambar di drama ini.**
3. ⇒ Teks yang menumpuk itu **TERBAKAR DI DALAM GAMBAR VIDEO (hardsub)**. Bukan milik aplikasi,
   posisinya **mustahil digeser**, dan ia selalu mendarat persis di area panel judul.

🪤 **PELAJARAN: kalau teks "milik video" tak bisa digeser, yang harus mengalah adalah panel kita.**
Dan sebelum menggeser apa pun, **buktikan dulu teks itu milik siapa** — satu pengujian
`/api/subtitle` akan menghemat tiga rilis.

### Yang dikerjakan (keputusan owner, dipilih dari tiga opsi)

Menurunkan judul sudah **mentok** di `3d57145`. Jadi area itu **dikosongkan saat film berjalan**:
blok judul + `Eps n / N` ikut memudar bersama kontrol (`controlsVisible`).

Judul **TETAP tampil** saat penonton menjeda, membuka menu, atau episode terkunci —
`controlsVisible` dipaksa `true` di semua keadaan itu (FeedPlayer.tsx:541). Satu sentuhan layar
memunculkannya lagi. Pola yang sama dipakai YouTube & Netflix.

### 🪤 Jebakan: `pointer-events-none` di induk TIDAK mematikan anak yang menyalakannya sendiri

Tombol `Eps n / N` ber-`pointer-events-auto` **permanen** akan tetap bisa ditekan walau induknya
`pointer-events-none opacity-0` — jadi ketukan penonton untuk memunculkan kontrol malah **membuka
daftar episode**, dari tombol yang tidak terlihat. `pointer-events` tombol itu kini ikut
`controlsVisible`. Dijaga `tests/posisi-teks-pemutar.test.ts`, pagar diuji MERAH lebih dulu.

⚠️ Blok kontrol di bawahnya **masih** memakai pola lama (anak-anak `pointer-events-auto` permanen
di dalam induk yang memudar). Belum disentuh karena di luar lingkup permintaan owner — **layak
diperiksa lain waktu**: kemungkinan tombol play/seek juga bisa ditekan saat tak terlihat.

### Bukti

Gerbang §6: `.next` dihapus → build **sukses** → `tsc` **exit 0** → **1.844 tes hijau**.

```
HTML produksi : px-3 pr-20 transition-opacity duration-300 opacity-100 ✅
                (opacity-100 = judul TERLIHAT saat halaman dibuka — benar)
LAMA          : class="px-3 pr-20" ❌ hilang · pointer-events-auto mt-1 flex min-h-11 ❌ hilang
```

Dual push `329c573..784460c` → tayang **±80 detik** → **0 balasan bukan-200**. Smoke test **8/8**.

### ❗ TEMUAN TERPISAH — belum ditangani, sudah dilaporkan ke owner

**Katalog menjanjikan subtitle yang berkasnya tidak ada.** `master-pedang-yang-diremehkan`
terdaftar `subtitles: ["id"]` tapi semua episode balas 404. Akibatnya menu **Subtitle** di pemutar
menawarkan "Indonesia", penonton memilihnya, lalu **tidak terjadi apa-apa — tanpa pesan apa pun**.
**25 dari 41 judul** mengklaim punya subtitle; belum diperiksa satu per satu. Owner ditawari audit
seluruh katalog, **belum dijawab**.

**Rollback 1 baris:** `git revert 784460c && git push origin main && git push dramaku main`.

---

## 2026-11-02 — ✅ DIRILIS `8ced118`: subtitle dua baris tak lagi menimpa judul + play dikecilkan

Owner mengirim tangkapan **DevTools, Galaxy Z Fold 6 (412×968)**: teks subtitle dan judul saling
menimpa sampai tak terbaca. *"Ada tulisannya bertumpuk, jadi kamu buat rapi dan bisa terbaca.
Untuk play-nya kamu kecilkan sedikit, terlalu besar."*

### 🪤 PELAJARAN BESAR: `<span>` + padding vertikal = latar yang meluber menimpa tetangga

Subtitle dibungkus `<span>` polos. **`<span>` adalah elemen INLINE**, dan pada elemen inline
**padding atas-bawah TIDAK menambah tinggi baris** — kotak latarnya meluber keluar, menimpa apa
pun di atas & di bawahnya.

Kenapa baru ketahuan sekarang: **selama subtitlenya SATU baris tidak ada gejala apa pun.** Begitu
sebuah cue dua baris, hasilnya dua kotak latar yang saling tumpang tindih DAN kotak paling atas
meluber menimpa judul. Jadi bug ini hanya muncul pada kalimat tertentu — tak akan tertangkap
dengan membuka satu episode sembarangan.

Perbaikannya `inline-block`: padding memakan ruang yang sebenarnya, jadi berapa pun barisnya
subtitle tetap satu kotak rapi. Dijaga `tests/posisi-teks-pemutar.test.ts` (pagar diuji MERAH
lebih dulu dengan melepas `inline-block`).

Sekalian keterbacaan: `leading-snug` → `leading-relaxed` (baris kedua tak menempel baris pertama)
dan `bg-black/60` → `bg-black/75` (huruf putih sempat hilang di adegan terang).

### Yang BUKAN penyebabnya — jangan dikejar ulang

Subtitle bawaan browser **sudah dimatikan sejak lama** di `app/globals.css:285-291`
(`video::cue { color: transparent }` + `video::-webkit-media-text-track-container { display:
none !important }`), dan `FeedPlayer` menyetel track ke `hidden`/`disabled`. Dugaan "subtitle
ganda dari browser" sudah dicoret lewat pembacaan kode, bukan tebakan.

### Tombol play 44px → 40px di HP

`sm` ke atas tetap 44px. **40px batas bawahnya** — ini tombol yang paling sering ditekan di layar
itu, di bawah 40px jempol mulai meleset. Dijaga tes (`size-9`/`size-8` ditolak **di blok tombol
play saja**; `size-9` tetap sah untuk prev/next/volume di sekitarnya).

🪤 Tes versi pertama memeriksa `size-9 text-white` di SELURUH berkas dan langsung merah palsu —
tombol prev/next/volume memang memakai ukuran itu. Pemeriksaan ukuran satu tombol WAJIB dipotong
ke blok tombol itu dulu.

### Bukti

Gerbang §6: `.next` dihapus → build **sukses** → `tsc` **exit 0** → **1.843 tes hijau**.

```
HTML produksi : size-10 text-white transition-transform ✅ · sm:size-11 ✅
                size-6 fill-white sm:size-7 ✅ · size-11 text-white… ❌ hilang (benar)
bundle JS     : "inline-block whitespace-pre-line rounded bg-black/75" ADA di 1cmo3_3ivbaib.js
```

Dual push `32c7b0c..8ced118` → tayang **±80 detik** → **0 balasan bukan-200**. Smoke test **8/8**.

### ❓ Belum diverifikasi

Tampilan akhirnya di layar HP sungguhan. Penyebab yang diperbaiki **pasti salah** (fakta CSS yang
bisa ditunjuk di kode), dan cocok dengan gejala di tangkapan layar owner — tapi mesin di sini tak
punya browser otomatis, jadi konfirmasi akhir ada di mata owner.

**Rollback 1 baris:** `git revert 8ced118 && git push origin main && git push dramaku main`.

---

## 2026-11-02 — ✅ DIRILIS `3d57145`: blok JUDUL pemutar turun ~26px di HP (putaran kedua)

### ❌ RALAT untuk `7c67a40`: rilis itu menggeser blok yang SALAH

Owner menulis *"perbaiki teks arti tulisannya, terlalu ke tengah, buat turun"* sambil melampirkan
tangkapan layar berkotak-merah. Kalimatnya dibaca sebagai **subtitle terjemahan** — dan di
tangkapan pertama kebetulan memang ada subtitle ("bisakah kamu") di dalam kotak merah, jadi
tafsirnya terasa cocok.

Tangkapan layar putaran kedua yang menyelesaikannya: kotak merah menandai **judul + `Eps 13 / 43`**
dan **tidak ada subtitle sama sekali** di gambar itu (video sedang jeda). Yang dimaksud owner
sejak awal adalah **blok judul**.

🪤 **PELAJARAN: kotak merah yang memuat beberapa elemen itu AMBIGU.** Yang memastikan bukan
kalimatnya, melainkan elemen mana yang ADA DI SEMUA tangkapan layar. Kalau ragu, tanya "yang mana:
judulnya, nomor episodenya, atau teks terjemahannya?" — satu pertanyaan jauh lebih murah daripada
satu rilis yang menggeser blok salah.

`7c67a40` **tidak dibatalkan**: menjauhkan subtitle dari blok judul tetap perbaikan yang benar,
hanya bukan yang diminta.

### Ruang dipanen dari baris durasi — tanpa membuang informasinya

Rencana awal: **buang** baris durasi di HP (sudah ditawarkan ke owner). Yang akhirnya dikerjakan
lebih baik — angka `0:49 / 2:00` **dipindah ke samping garis geser**, menumpang baris yang sudah
ada. Penonton tetap melihat angkanya.

| Dari mana | Turun |
|---|---|
| baris durasi sendiri di bawah tombol → samping garis geser | ~18px |
| `mt-1` → `mt-0 sm:mt-3` pada blok kontrol | 4px |
| `pb-7` → `pb-6 sm:pb-7` pada panel | 4px |
| **blok judul turun** | **~26px** |

### 🪤 Bahaya yang hampir masuk: `seekBarRef` naik ke pembungkus

Memindahkan durasi ke baris garis geser membuat pembungkus flex BARU. Kalau `seekBarRef` ikut
naik ke pembungkus itu, `getBoundingClientRect()` (FeedPlayer.tsx:577) akan menghitung lebar
**termasuk angka durasi** — setiap ketukan mendarat di detik yang salah, makin ke kanan makin
meleset, **tanpa error apa pun**. Ref sengaja tetap di kotak garis gesernya (`flex h-6 flex-1`);
dijaga `tests/posisi-teks-pemutar.test.ts`, pagar diuji MERAH lebih dulu dengan benar-benar
memindahkan refnya.

### ⚠️ SISA RUANG HABIS — yang tersisa semuanya berongkos

Dijaga tes supaya tak diambil diam-diam: `min-h-11` tombol Eps (44px), `size-11` tombol play,
`h-6` garis geser (sudah di bawah ambang 44px), dan `pb-6` panel (tombol sudah ~24px dari tepi,
dan tepi itu milik gesture "kembali" sistem di HP). Menurunkan judul lebih jauh **wajib** menukar
salah satunya — keputusan owner, bukan AI.

### Bukti

Gerbang §6: `.next` dihapus → build **sukses** → `tsc` **exit 0** → **1.841 tes hijau**.

🪤 Build **GAGAL sekali** di percobaan pertama: komentar `{/* … */}` ditaruh tepat sesudah
`return (` dan sebelum elemen induk → JSX jadi punya DUA anak root (*"Expected ',', got 'ident'"*).
Komentar sebelum elemen induk harus komentar JS biasa di atas `return`. Diperbaiki, build diulang
dari nol.

Bukti tayang (kelas lama memang terbaca di HTML produksi sebelum push, jadi pergantiannya
langsung terlihat):

```
BARU  ✅ mt-0 px-3 transition-opacity · sm:mt-3 · mb-2 flex items-center gap-2 sm:mb-3
      ✅ flex h-6 flex-1 · pb-6 pt-10 · sm:pb-7
LAMA  ✅ mt-1 px-3 transition-opacity · mb-2 flex h-6 · pb-7 pt-10   → semua hilang (benar)
      ✅ baris durasi terpisah hilang
DURASI TETAP ADA: tabular-nums text-white/60 sm:hidden (HP, samping garis geser)
                  tabular-nums text-white/80 sm:inline (desktop, baris tombol)
```

Dual push `c0132cf..3d57145` → tayang **±70 detik** → **0 balasan bukan-200**. Smoke test **8/8**.

### ❓ Belum diverifikasi

Apakah hasilnya akhirnya terasa pas di mata owner. Pergeseran puluhan piksel di HP tidak bisa
dibuktikan mesin.

**Rollback 1 baris:** `git revert 3d57145 && git push origin main && git push dramaku main`.

---

## 2026-11-02 — ✅ DIRILIS `7c67a40`: subtitle pemutar diturunkan di layar HP

Owner (dengan tangkapan layar HP): *"teks arti tulisannya terlalu ke tengah, buat agak turun
sedikit (sesuaikan versi HP)."*

### Kenapa terasa "menyatu di tengah"

Tulisan `Eps n / N` tepat di atas subtitle **bukan teks biasa** — itu tombol ber-`min-h-11`
(44px, ambang target sentuh), dan teksnya duduk di **tengah** kotak itu. Subtitle ber-`mt-2`
karena itu berhenti hanya ±20px di bawah tulisan `Eps`, dan mata membacanya sebagai satu blok
judul, bukan sebagai terjemahan film. Mengecilkan `min-h-11` memang akan memberi ruang lagi —
**jangan**, itu menukar ruang dengan tombol yang sulit ditekan.

### Yang diubah (semua HP-dulu + pasangan `sm:` yang mengembalikan nilai semula)

| | Dulu | Sekarang |
|---|---|---|
| jarak subtitle dari blok judul | `mt-2` (8px) | `mt-6 sm:mt-2` (24px) |
| jarak blok kontrol dari subtitle | `mt-3` | `mt-1 sm:mt-3` |
| jarak bawah seek bar | `mb-3` | `mb-2 sm:mb-3` |

Bersihnya: subtitle **turun 12px** terhadap layar, dan **16px lebih jauh** dari `Eps n / N`.
Layar `sm` ke atas **nol perubahan** — tidak pernah dikeluhkan dan ruangnya berlebih.

### ⚠️ RUANG TURUNNYA MENTOK — jangan diulang dari nol

Panel bawah pemutar adalah satu kolom: `[judul + Eps n/N]` → `[subtitle]` → `[seek bar + tombol
+ baris waktu]`. Subtitle hanya bisa turun sampai menyentuh seek bar.

🪤 **Godaan yang HARUS ditolak: memindahkan subtitle ke dalam blok kontrol** (di antara seek bar
dan baris tombol) untuk mendapat ±48px. Blok itu memudar jadi **`opacity-0`** saat kontrol
disembunyikan — subtitle akan **ikut lenyap padahal filmnya masih berjalan**, tanpa satu pun
error. Dijaga permanen oleh `tests/posisi-subtitle-pemutar.test.ts` (pagar diuji MERAH lebih
dulu dengan benar-benar memindahkan bloknya).

**Sisa ruang yang MASIH tersedia kalau owner minta lebih turun:** ±18px dari baris waktu
`00:00 / 12:34` di bawah tombol (`sm:hidden`) — ongkosnya penonton HP kehilangan angka durasi.
**Sudah ditawarkan ke owner, belum dijawab.**

### Bukti

Gerbang §6: `.next` dihapus → build **sukses** → `tsc` **exit 0** → **1.839 tes hijau** (+5 baru).

Bukti tayang — kelas LAMA memang ada di HTML produksi sebelum push, jadi pergantiannya bisa
dibaca langsung, bukan cuma lewat sidik jari bundle:

```
HTML produksi : mt-1 px-3 transition-opacity ✅ · sm:mt-3 ✅ · mb-2 flex h-6 ✅ · sm:mb-3 ✅
                mt-3 px-3 transition-opacity ❌ hilang · mb-3 flex h-6 ❌ hilang   (benar)
bundle JS     : "mt-6 flex justify-center px-3 pr-20 sm:mt-2" ADA di 3ij2q-ypv7bs2.js
```

Dual push `ce0265c..7c67a40` → tayang **±90 detik** → **0 balasan bukan-200**. Smoke test
**8/8 = 200**.

### ❓ Belum diverifikasi

**Apakah hasilnya terasa pas di mata owner.** Pergeseran belasan piksel di HP tidak bisa
dibuktikan mesin — yang terbukti hanya bahwa angkanya berubah persis seperti tabel di atas.

**Rollback 1 baris:** `git revert 7c67a40 && git push origin main && git push dramaku main`.

---

## 2026-11-02 — ✅ DIRILIS `91d1f5d`: daftar episode menggulung sendiri ke episode terakhir ditonton

Lanjutan langsung dari `e90e967` di seksi berikutnya. Begitu daftar episode pindah ke kolom
sempit, serial 45 episode **selalu** terbuka di episode 1 — penonton yang sudah sampai episode 30
harus menggulung dari atas tiap kali membuka halaman.

### 🪤 Keputusan yang hampir salah: BUKAN `scrollIntoView`

Cara paling umum untuk ini satu baris: `target.scrollIntoView()`. **Jangan.** Perintah itu
menggulung **semua leluhur yang bisa digulung — termasuk halaman itu sendiri.** Penonton membuka
halaman drama, lalu halamannya melompat ke tengah tanpa ia menyentuh apa pun; hero dan baris
tombol hilang dari pandangan. Tidak ada error, tidak ada peringatan.

Yang benar: geser `scrollTop` kotak daftarnya saja. Dijaga permanen oleh tes yang menolak kata
`scrollIntoView` muncul di kode `EpisodeList` (komentar dikecualikan).

### Tiga pagar

1. **Sekali saja per kunjungan** (`sudahMenggulung`). Efeknya bergantung pada `entry`, dan `entry`
   disegarkan tiap `dramaku:progress-changed` menyala. Tanpa pagar ini daftar melompat sendiri
   tepat saat penonton menggulungnya dengan jari.
2. **`requestAnimationFrame`** — mengukur sebelum tata letak final menghasilkan nol, dan
   gulungannya gagal diam-diam.
3. **Guard tinggi di `lib/gulung-daftar.ts`** — kotak yang tidak bisa digulung memulangkan `null`.
   Di situlah tata letak HP ditangani, **bukan** dengan percabangan kedua di komponen.

Episode tujuan disisakan `JARAK_KONTEKS_PX = 72` (tepat satu kartu: `min-h-16` 64px +
`space-y-2` 8px) di atasnya, supaya posisinya terbaca "di tengah daftar", bukan "episode pertama".

### Kenapa aritmatikanya dipisah ke `lib/gulung-daftar.ts`

Alat tes project ini **tidak merender React**, dan jsdom **tidak menghitung tata letak** —
`scrollHeight` di sana selalu 0. Dibiarkan di dalam komponen, semua cabang akan terlihat "lolos"
tanpa pernah benar-benar dijalankan. Dipisah, ia bisa diuji dengan angka sungguhan.

### Bukti

Gerbang §6: `.next` dihapus → build **sukses** → `tsc` **exit 0** → **1.834 tes hijau** (+9 baru).

**Penjaganya diuji MERAH lebih dulu**: `scrollIntoView` disisipkan sementara ke kode → tes jatuh
dengan pesan yang benar → dikembalikan. Sekaligus membuktikan pembersih komentarnya bekerja, sebab
kata yang sama tetap ada di komentar dan tes tetap hijau.

Bukti tayang — fitur ini berjalan di browser, jadi **tidak muncul di HTML**. Yang diperiksa:

```
sidik jari daftar chunk JS   48a5f384… (sebelum)  →  56ba071c… (sesudah)
chunk-11.js (memuat EpisodeList, penanda "dramaku:progress-changed"):
   ADA     requestAnimationFrame · cancelAnimationFrame · scrollTop
           getBoundingClientRect · scrollHeight · clientHeight
   BERSIH  scrollIntoView
```

Dual push `c190bdb..91d1f5d` → tayang **±50 detik** → **0 balasan bukan-200** selama pergantian
versi. Smoke test **9/9 = 200**. Tata letak rilis sebelumnya tidak mundur (`panel-episode` →
`panel-drama-terkait` → `panel-terpopuler` masih urut).

### ❓ Yang BELUM diverifikasi — jangan diklaim sudah

**Gerakan gulungannya belum pernah dilihat di browser sungguhan.** Mesin ini tidak punya alat
otomasi browser (nol playwright/puppeteer), dan jalur `--remote-debugging-port` TIDAK dipakai
karena pernah nyasar ke browser penyewa lain di server sewaan bersama ini. Yang terbukti:
aritmatikanya, pagar-pagarnya, dan keberadaan kodenya di bundle produksi. Konfirmasi akhir ada di
mata owner — cara mencoba: buka drama yang pernah ditonton sampai episode belasan, daftar di
kolom kanan harus sudah berada di episode itu.

**Rollback 1 baris:** `git revert 91d1f5d && git push origin main && git push dramaku main`.

---

## 2026-11-02 — ✅ DIRILIS `e90e967`: Episode ↔ Drama Terkait BERTUKAR TEMPAT (halaman drama, khusus serial)

**Permintaan owner (verbatim):** *"kamu tukar tempat drama terkait menjadi drama episode, drama episode menjadi drama terkait, ini khusus drama yah agar ketika di hp penonton tidak sekrol kebawah bisa langsung di tonton."*

### Fakta yang membuat ini benar-benar menolong (bukan sekadar geser kotak)

Di bawah `lg`, KEDUA grid halaman `/drama/[id]` runtuh jadi satu kolom dan isinya bertumpuk
mengikuti **urutan tulisan di berkas sumber** — bukan posisi kiri/kanannya di desktop. Jadi
"siapa duluan di kode" = "siapa duluan dilihat penonton HP".

| | Urutan yang dilihat penonton HP |
|---|---|
| Sebelum | hero → **20 judul Drama Terkait** → tombol → sinopsis → tabel info → **Episode** |
| Sesudah | hero → **Episode** → tombol → sinopsis → tabel info → **Drama Terkait** |

### Yang diubah

- **BARU** `app/components/film/PanelEpisode.tsx` — kerangka panel sidebar (judul tetap + daftar
  yang digulung sendiri di `lg`). Sengaja meniru bentuk `PanelFilm` karena menempati slot yang
  sama persis; beda gaya akan terbaca seperti halaman belum selesai dirapikan.
- `app/components/EpisodeList.tsx` — prop `ringkas` + `className`. **Keduanya default mati**,
  jadi pemakai lain tidak berubah. `ringkas` bukan selera: di kolom 320px ruang bersih satu baris
  tinggal ~276px, dan bentuk lebar (gambar 96px + badge ~86px + jarak 24px) menyisakan ~70px untuk
  judul — kurang dari lebar tulisan "Episode 43", jadi judulnya membungkus dua baris di SETIAP
  episode dua digit. Ringkas = gambar 80px + badge dibuang (statusnya turun ke baris kecil).
- `app/components/film/PanelFilm.tsx` — prop `petak` (default mati). Daftar terkait kini mendarat
  di kartu putih selebar ~800px; satu kolom di sana meninggalkan sisi kanan melompong.
- `app/drama/[id]/page.tsx` — saklar `tukarEpisodeKeSidebar = !film && drama.episodes > 0`.
  Panel terkait dirakit SEKALI ke variabel `panelTerkait` lalu dipasang di salah satu dari dua
  tempat; saklar tampilannya mengikuti tempatnya sehingga tidak bisa tertukar.
- `TERKAIT_BADAN = 12` (sidebar tetap 20). Di sidebar daftarnya punya gulungan sendiri, di kartu
  putih tidak — 20 judul di sana mendorong kolom nilai & komentar jauh ke bawah. 12 habis dibagi
  2 dan 3, jadi baris terakhir penuh di tablet maupun layar lebar.
- **BARU** `tests/episode-naik-ke-sidebar.test.ts` — 11 penjaga, termasuk pemeriksa URUTAN
  (PanelEpisode wajib ditulis sebelum Sinopsis, panelTerkait sesudahnya).

### Halaman FILM TIDAK berubah sama sekali

Syaratnya `!film`. Dibuktikan dari HTML server lokal: halaman `meg-2-the-trench` tetap memajang
panel terkaitnya di posisi sidebar (sebelum Sinopsis), persis seperti sebelum perubahan.

### Bukti

```
npm run build      → sukses, /drama/[id] tetap SSG
npx tsc --noEmit   → exit 0   (dijalankan SESUDAH build, lihat AGENTS.local.md §6)
npm test           → 126 berkas / 1825 tes, semua hijau
```

Render sungguhan dari `next start` lokal, urutan id panel di dalam HTML:

```
SERIAL (45 eps) : panel-episode(21157) → Sinopsis(76941) → panel-drama-terkait(77240) → panel-terpopuler(110006)
FILM   (1 eps)  : panel-tontonan-lain(26342) → Sinopsis(73615) → panel-terpopuler(84013)
```

45 tautan episode tergambar + 1 dari tombol "Mulai Nonton" = 46. Judul **"Tontonan Lain"** di
halaman film bukan efek perubahan ini: katalog cuma punya **1 film dari 41 judul**, jadi
jatuh-kembali `cukupSejenis` yang sudah ada sejak 2026-10-29 yang bekerja.

### Bukti TAYANG (produksi Railway, bukan lokal)

Dual push `fb5aca1..e90e967` → `dramaku` dulu (cermin, tak merilis apa pun) → baru `origin`
(TOMBOL RILIS). Keduanya exit 0. Railway build sendiri, perubahan terdeteksi di situs asli
setelah **±130 detik**.

**Downtime NOL, dan ini terukur bukan ditaksir:** selama 14 kali pengecekan berjarak 10 detik
yang menjembatani pergantian versi, `/drama/master-pedang-yang-diremehkan` menjawab **`200` di
SETIAP percobaan** — yang berubah hanya isinya, bukan ketersediaannya.

Urutan id panel di HTML produksi:

```
SERIAL : panel-episode[SEBELUM sinopsis] → panel-drama-terkait[SESUDAH] → panel-terpopuler[SESUDAH]
FILM   : panel-tontonan-lain[SEBELUM sinopsis] → panel-terpopuler[SESUDAH]   ← tidak berubah
```

Smoke test 6/6 = `200`: `/` · `/beranda` · `/katalog` · `/film` ·
`/drama/master-pedang-yang-diremehkan` · `/api/dramas`.

**Rollback 1 baris** kalau ternyata owner tak suka tata letaknya:
`git revert e90e967 && git push origin main && git push dramaku main`.

### 🪤 Jebakan yang memakan waktu di sesi ini

Komentar kode yang menyebut ejaan `<PanelFilm>` **ikut dihitung** oleh penjaga
`tests/film-terkait.test.ts` ("PanelFilm digambar lebih dari sekali") — tesnya membaca berkas
sumber mentah tanpa membuang komentar. Berkas tes itu sendiri sudah mencatat jebakan serupa
("sudah tiga kali kena di sesi yang sama"). Perbaikannya: ubah kata-kata komentar, **jangan**
longgarkan tesnya.

---

## 🧭 BACA INI DULU — status & titik lanjut (diperbarui 2026-10-31)

### Keadaan sekarang, satu paragraf

**Situs di Railway, sehat.** Alamat resmi: `https://dramaapp-production-9e88.up.railway.app`.
`dramaapp.vercel.app` **masih hidup tapi hanya mengalihkan (308)** — **jangan dimatikan dulu**.
Rangkaian audit keamanan 24–27 Oktober sudah tutup (celah Node `CVE-2026-111497` + 7 CVE lain
lewat `RAILPACK_NODE_VERSION`, dan kebocoran paywall video — mekanismenya tetap terpasang penuh).

🎬 **29 OKTOBER — SITUS BERUBAH BESAR. Tiga arahan Kang Dedi + 7 putaran koreksi owner, SEMUA
TAYANG** (`98c2b92` → `a0f4079` → `d0d301e`). Yang berubah bagi penonton:

| Dulu | Sekarang |
|---|---|
| Tombol Masuk/Daftar di mana-mana | **hilang** — nonton langsung, tanpa akun |
| Komentar & rating butuh login | **bisa tanpa akun** (nama/email/website opsional) |
| Halaman film: navbar hitam, latar gelap | **kepala sama dengan Home**, latar terang |
| Kotak cari memakan ruang bar | **tombol** → kotak melebar sejajar di dalam bar |
| — | kolom kanan **Film/Drama Terkait + Terpopuler**, kaki situs 4 kolom |
| Lanjut Menonton selalu terbuka | **panel lipat**, tersembunyi sampai diklik |

📝 **30 OKTOBER — dua pekerjaan, keduanya TAYANG.**

**(a) Seluruh nama genre kini bahasa Indonesia** (`5088bf2`). Aksi · Romantis · Komedi ·
Petualangan · Horor · Fiksi Ilmiah · Lintas Waktu, dan tombol menu **"+ More" → "Lainnya"**.
Daftar LENGKAP — termasuk putaran koreksi owner sesudahnya (`27973f0`) — ada di seksinya
sendiri di bawah; sengaja tidak disalin ke sini supaya tidak ada dua daftar yang bisa melenceng.
Berubah di 13 permukaan sekaligus (menu bar merah, strip kuning, dropdown Filter, kaki situs,
tulisan di bawah tiap poster, chip halaman drama, kolom Terpopuler, baris "Trending di …",
kartu & grid Playly, halaman `/tonton`). ⭐ **ATURAN PERMANEN:** yang diterjemahkan HANYA
tulisannya. Nilai di database, alamat penyaring (`?cat=Action`), pencocokan "Drama Terkait",
dan kunci warna aksen **WAJIB tetap ejaan Inggris** — kalau label ikut masuk ke alamat, chip
tergambar rapi lalu memulangkan halaman hampa tanpa satu pun error. Penerjemahnya
**`lib/genre.ts`** (meniru `lib/negara.ts`); **tambah genre baru = tambah satu baris di sana**,
bukan di tempat gambarnya. Panel admin SENGAJA tetap Inggris — di sana yang terlihat adalah
nilai yang tersimpan di database.

**(b) Dua tombol di halaman drama yang selama ini TERPOTONG, diperbaiki** (`55894b8`).
Baris aksi berisi empat tombol (`Mulai Nonton · Tambah Favorit · Suka · Bagikan`), tapi di lebar
1280px hanya dua yang terlihat — "Suka" sepotong, **"Bagikan" hilang total**. Dua fungsi itu
praktis mati bagi semua penonton layar lebar. 🪤 **PELAJARAN PERMANEN:** saat bug itu tayang,
build sukses, `tsc` exit 0, dan **1.784 tes hijau semua** — `overflow-hidden` memotong tanpa
error, tanpa scrollbar, tanpa pesan apa pun. **Kerusakan LEBAR/tata letak hanya bisa dibuktikan
dengan POTRET LAYAR**, dan caranya di mesin ini: Edge `--headless=new --screenshot` **TANPA**
`--remote-debugging-port` (port itu yang 2026-10-28 nyasar ke browser penyewa lain).

⏸️ **KOIN & IKLAN DIJEDA sejak 28 Okt** (`c5bdb54`) — semua episode gratis, nol fitur koin/iklan
tampil. DISENGAJA, jangan "diperbaiki".
⏸️ **AKUN PENONTON DIJEDA sejak 29 Okt** (`98c2b92`) — login/daftar hilang dari tampilan penonton.
⭐ Keduanya saklar di **`lib/saklar-fitur.ts`** (3 konstanta): `PAYWALL_ENABLED`, `ADS_ENABLED`,
`AKUN_PENONTON_ENABLED`. Nyalakan = ubah `false` → `true`, bukan merakit ulang.

🔑 **ADMIN MASUK LEWAT MANA SEKARANG:** kaki situs → **"Masuk sebagai pengelola"**, atau menu ☰
di kiri atas (`/beranda` tidak punya kaki situs, jadi di sana pakai menu ☰). Halaman `/login`
tidak pernah dihapus.

### Yang tersisa

| # | Pekerjaan | Mendesak? | Yang ditunggu |
|---|---|---|---|
| 1 | **Jalur administrasi jarak jauh di server sewaan terbuka ke internet** | 🟠 ya, tapi **DI LUAR wewenang owner** | Izin atasan owner → lalu diminta ke administrator penyedia jasa. Mesin kerja owner = server RDP sewaan berisi ~84 penyewa; owner hanya pengguna biasa. Laporan + draf pesannya: `laporan-keamanan-dramaku-2026-10-27.html` **di folder rumah owner, SENGAJA di luar repo** (repo ini publik) |
| 2 | **Katalog cuma punya 1 FILM (+39 serial)** | ⚪ keputusan isi, bukan teknis | Halaman `/drama/meg-2-the-trench` memakai judul **"Tontonan Lain"**, bukan "Film Terkait" — karena tak ada film lain untuk ditawarkan. **Bukan bug.** Tambah film kedua ke katalog → judulnya berubah sendiri, nol ubah kode. Rinciannya di catatan rilis `d0d301e` di bawah |
| 3 | **Beli-lalu-tonton: perbaikannya TAYANG, tapi kini TAK BISA DIUJI** | ⚪ tertunda | **Menunggu koin dinyalakan lagi.** Perbaikannya sudah tayang di `7efa591`, tapi sejak koin dijeda tak ada episode yang bisa dibeli. **Begitu koin dinyalakan, uji ini WAJIB lebih dulu**: drama premium → episode 4 → Buka • 8 koin → video harus jalan sendiri tanpa muat ulang. Penjaganya `tests/beli-lalu-tonton.test.ts` tetap hijau |
| 3b | ⏸️ **"Klik drama langsung play"** | ⚪ owner pikir-pikir | Owner bertanya pendapat, lalu menunda. **Riset SUDAH selesai, jangan diulang** — seksi `2026-10-30 — DIBAHAS, BELUM DIPUTUSKAN` di bawah. Batas kerasnya: browser memblokir autoplay bersuara, jadi versi jujurnya selalu mulai TANPA suara |
| 3c | ⏸️ **Sinopsis film masih bahasa Inggris** | ⚪ owner pikir-pikir | ± **340 dari 443** halaman `/tonton` bersinopsis Inggris (diukur dari sampel 40: 31 Inggris, 0 Indonesia, 9 kosong). Katalog **drama** 100% sudah Indonesia. Riset lengkap + 4 pilihan ada di seksinya sendiri — **jangan diukur ulang** |
| 4 | **Tutup Vercel** | tidak | ≥6 minggu sejak 2026-10-15 → **paling cepat 2026-11-26**, DAN cek Google. Nol pekerjaan teknis tersisa. 🔔 `.github/workflows/pengingat-tutup-vercel.yml` membuka Issue sendiri saat tanggalnya tiba |
| 5 | **Uji pulihkan backup** | tidak | 1 Supabase project kosong. 🟢 Robotnya sudah dibuat & diuji — owner tinggal 3 langkah, `docs/uji-pulihkan-backup.md` "Rute 2" |
| 6 | **Beli domain** | tidak | persetujuan atasan owner — **BUKAN blocker apa pun**. Bahan: `docs/pengajuan-domain-sendiri.md` |
| 7 | Node mesin kerja `v24.15.0` · GitHub Actions `24.21.0` | tidak | Risiko rendah (port node di mesin kerja tertutup firewall); CI naik sendiri saat image runner diperbarui |

### 🔑 DUA NILAI YANG DIKUNCI MANUAL DI PANEL RAILWAY — tidak naik sendiri

1. **`RAILPACK_NODE_VERSION=24.22.1`**. Tambalan Node berikutnya **tidak** terpasang otomatis.
   Kalau default Railpack sudah melewati 24.22.1, variabel ini boleh dihapus.
2. **`VIDEO_SIGNING_SECRET`** di **DUA** tempat yang harus sama persis: panel Railway **dan**
   env level `Machine` di PC backup. Beda satu huruf = **seluruh video mati**.
   Pasang ulang / rotasi = **satu perintah**: `pc-backup-agent\pasang-tanda-tangan.ps1 -Kunci "<kunci>"`
   (`-Matikan` = saklar darurat yang memulihkan video dalam hitungan detik).

   ⚠️ **`AUTH_SECRET` kini menopang LEBIH BANYAK** (sejak 29 Okt): selain sesi admin, ia juga
   menandatangani identitas tamu untuk komentar & rating. Menghapus/menggantinya = **semua orang
   kehilangan hak hapus atas komentarnya sendiri** dan suara rating lamanya. Terverifikasi ADA di
   Railway (uji tulis sesudah rilis `98c2b92`).

### 🪤 TIGA JEBAKAN VERIFIKASI dari 29 Oktober — mahal kalau terulang

1. **`rm -rf .next` GAGAL DIAM-DIAM selama server lama hidup.** Di Windows berkas terkunci tak
   bisa dihapus dan `rm -rf` tidak mengeluh. Build berikutnya menulis sebagian → halaman
   ber-prerender (`○`/`●`) tetap versi LAMA. **Matikan server lewat PID → buktikan port kosong →
   `rm -rf .next` → buktikan foldernya hilang (`if [ -d .next ]`) → baru build.**
2. **Berkas ADA ≠ ada JALAN ke sana.** Tes `existsSync("app/login/page.tsx")` hijau terus walau
   SEMUA tautan ke sana lenyap — owner kehilangan jalan ke dashboard-nya. Untuk tiap halaman yang
   "sengaja dibiarkan hidup walau tombolnya dilepas", tulis tes yang memeriksa **jalannya**.
3. **Grep atas HTML halaman tak bisa memeriksa komponen yang lahir setelah interaksi.** Kartu di
   `/film` baru dirender sesudah penonton mengklik video — pemeriksaan HTML melaporkannya "hilang"
   dan nyaris dilaporkan sebagai regresi. Pakai tes render.

### 📦 UKURAN BERKAS INI → lihat catatan di header

Pesannya **sama persis** dengan catatan 📦 di bagian atas berkas, jadi sengaja TIDAK diulang di
sini: dua angka yang hidup berdampingan pasti melenceng, dan catatan yang angkanya saling
bertentangan berhenti dipercaya. Angka terbaru (dihitung, bukan ditaksir) ada di sana.

### ⛔ KEPUTUSAN OWNER — jangan ditawarkan lagi

Sudah diputuskan. Mengajukannya ulang membuang waktu owner:

1. **"Beli domain" BUKAN prasyarat menutup Vercel.** `dramaapp.vercel.app` juga
   subdomain gratis platform — situs ini sudah setahun hidup di alamat platform.
   AI sempat menjadikannya blocker; **owner mengoreksi, dan owner benar.**
2. **Penyegelan 13 variabel Railway: DITUNDA** sampai domain dibeli. Owner belum
   terbiasa dengan Railway, dan penyegelan itu permanen.
3. **`ai-review.yml` TETAP DIPAKAI** — jangan dihapus. Ia gagal keras & terlihat
   (bukan senyap), jadi tuduhan "kepercayaan palsu" dari AI itu berlebihan.
4. **Menghapus/memindahkan berkas koin & iklan: DITOLAK (28 Okt).** Owner memilih
   **saklar mati** dengan berkas tetap di tempatnya, supaya menyalakan kembali = mengubah
   2 konstanta, bukan merakit ulang. Konsekuensi yang sudah diterima owner: kodenya masih
   ikut terkirim ke browser (teks seperti "Pakai Koin" masih ada di dalam berkas JS, tapi
   tak pernah digambar).
5. **Ganti nama alamat Railway: TIDAK dilakukan** — memaksa satu putaran mitra
   Playly tambahan tanpa manfaat sepadan.

**Ditambah 29 Oktober:**

6. **Login & daftar DIHAPUS, khusus PENONTON.** Admin TETAP punya jalan masuk —
   itu syarat yang owner tegaskan sendiri sesudah AI sempat membuang semua tautan
   `/login`. Jangan pernah menggerbangi jalan pengelola dengan
   `AKUN_PENONTON_ENABLED`: justru saat saklar itu mati, tautan itulah yang
   paling dibutuhkan.
7. **Komentar & rating TETAP BISA DIPAKAI tanpa akun.** Owner menolak
   mematikannya bersama login. Konsekuensi yang sudah diterima: rating berarti
   **"satu BROWSER satu suara"**, jadi tetap DILARANG jadi structured data Google.
8. **Nama/email/website di komentar: SEMUANYA OPSIONAL.** Berbeda dari situs
   pembanding yang mewajibkan nama & email. Jangan "memperbaiki"nya jadi wajib.
9. **Badan halaman film TETAP ikut terang, layar pemutar `/watch` TIDAK.**
   Owner memilihnya lewat popup; layar pemutar sengaja gelap & tanpa navigasi
   supaya tak menutupi video.
10. **"Lanjut Menonton" DISEMBUNYIKAN sampai diklik.** Owner sudah mencoba versi
    "dipisah garis tapi tetap terbuka" dan **menolaknya** — *"kalau dipisah masih
    terlihat sama"*. Jangan tawarkan versi itu lagi.
11. **Kotak cari: BENTUK FINAL = melebar sejajar di dalam bar.** Tiga bentuk
    sebelumnya sudah ditolak satu per satu (kotak permanen "kelebaran" · lapisan
    penuh layar "bikin sakit mata" · panel menggantung "masih menutupi film").
    Jangan usulkan ukuran/lebar baru — pertanyaannya sudah dihapus, bukan dijawab.

### ✅ Selesai 27 Oktober (rincian di 3 entri paling atas di bawah)

Celah Node `CVE-2026-111497` + 7 CVE lain ditutup lewat `RAILPACK_NODE_VERSION`, **nol commit
kode, downtime nol** · scan `E:\promptScanner.txt` (2 dari 4 bagiannya terbukti tak bersasaran) ·
**kebocoran paywall Tahap A** — alamat video berhenti tercetak ke HTML · **Tahap B** — tunnel
menolak alamat tanpa tanda tangan · `pasang-tanda-tangan.ps1` dibuat supaya pemasangan ulang
jadi satu perintah yang memeriksa dirinya sendiri.

### 🪤 Jebakan yang paling mahal kalau terulang

**Lama, masih berlaku:**

- **Uji lock/mutex WAJIB dari proses lain** — dari proses yang sama hasilnya
  selalu hijau (mutex Windows re-entrant per-thread) dan tak membuktikan apa pun.
- **`KEEPALIVE_SITES` jangan DIKOSONGKAN** — `keep-db-awake.yml` punya nilai
  cadangan, jadi kolom kosong = robot jatuh balik ke alamat lama, tanpa gejala.
  **Ganti isinya.**
- **Edit berkas di repo ≠ hidup di PC backup.** PC backup **tidak punya folder
  repo**; script disalin manual ke `C:\Users\USER\pc-backup-agent\`.

**Baru dari 27 Oktober — ketiganya benar-benar mematikan video / hampir salah lapor:**

- 🔴 **Buktikan SEBELUM menyalakan, bukan sesudah.** Tiga kali video mati hari itu, dan semuanya
  satu pola: saklar dinyalakan lalu hasilnya diperiksa belakangan. Kalau sebuah langkah bisa
  mematikan produksi, syaratnya wajib dibuktikan lebih dulu — **dan pembuktian itu dipaksa oleh
  skrip, bukan diandalkan pada ingatan.**
- 🔴 **Proses di PC backup dimiliki `NT AUTHORITY\SYSTEM`.** `Stop-Process` dari PowerShell biasa
  GAGAL, dan `-ErrorAction SilentlyContinue` menyembunyikan kegagalannya. Gejalanya menipu:
  `/health` menjawab (proses lama hidup) tapi endpoint baru 404 (kode lama). **Jalankan sebagai
  Administrator, dan buktikan port benar-benar kosong — jangan percaya perintahnya jalan.**
- 🔴 **Dua komponen saling bergantung → uji juga urutan pemasangan yang SALAH.** `caddy reload`
  sebelum agent diganti membuat seluruh video mati. Uji lokal tak menangkapnya karena di sana
  agent selalu dinyalakan lebih dulu.
- 💡 **Panel hosting MENYEMBUNYIKAN nilai variabel.** Menyalin dengan menyorot teks menghasilkan
  nilai yang salah — ini yang membuat kunci tak cocok. Jangan membaca kunci dari panel: tulis ke
  satu berkas, salin dari situ ke panel, lalu jalankan pemasangnya membaca berkas yang sama.
- 💡 **Mengukur "apakah byte lewat server kita" WAJIB mematikan auto-redirect.**
  `Invoke-WebRequest` mengikuti redirect, jadi yang terbaca status server ORANG LAIN. Sempat
  hampir dilaporkan "`/api/teaser` berubah jadi proxy" padahal 307 dengan 0 byte.
- 💡 **Menyaring `premium` dengan truthiness itu SALAH** — pakai `-eq $true`. Truthiness memberi
  15 drama, yang benar 13–14; akibatnya owner sempat disuruh menguji paywall dengan drama yang
  ternyata gratis, dan perilaku yang BENAR hampir dilaporkan sebagai kebocoran.
- 💡 **JANGAN menguji ke alamat tunnel yang ditulis tangan** — alamat quick tunnel berganti tiap
  PC backup menyalakan ulang layanannya. 2026-10-28 alamat lama membalas **502** dan sempat
  terbaca seperti "agent mati / video down", padahal penonton baik-baik saja di alamat BARU.
  **Selalu ambil alamatnya dari situs** (`/api/teaser` → header `Location`), jangan dari catatan.

### ✅ Bukti tak sengaja yang berharga (2026-10-28)

PC backup menyalakan ulang layanannya sendiri (watchdog) dan membuat tunnel baru
`cloudy-wool-captain-tail…`. Sesudah restart penuh itu, penegakan tanda tangan **TETAP AKTIF**:
`/_agent/_verify` 403 · alamat polos 403 (3×) · penonton 200 · paywall ep1 200 / ep4 401.
Artinya perubahan di `start-video-services.ps1` yang meneruskan `VIDEO_SIGNING_SECRET` dari env
level `Machine` **benar-benar bekerja di jalur autostart** — hal yang tak bisa diuji saat
dipasang manual. Penegakan bertahan melewati restart PC; tidak perlu dipasang ulang tiap boot.

## 2026-10-31 — ✅ DIRILIS `7977f9c`: genre & negara akhirnya ikut menghitung FILM

**Dua keluhan owner, satu akar.** *"ketika klik genre misal komedi harus muncul hasilnya jadi tidak
monoton drama saja karena kita ada film"* dan *"negara kamu perbaiki karena ada indonesia juga, asia
dll"*. Dibaca dari kode, keduanya sebab yang sama: menu & penyaring hanya pernah melihat katalog
DRAMA, sementara 443 film diabaikan.

### 1. Klik genre tidak pernah menyentuh film

`DramaBrowser` menyaring film HANYA dengan ketikan kotak cari (`filter.q`) — genre/negara/tahun tak
pernah berlaku. Akibatnya dua hal salah sekaligus: mengklik "Anime" memulangkan **"0 judul"** padahal
ada film beranimasi, DAN pesan di bawahnya menyebut **"443 video cocok" untuk genre APA PUN** (443 =
jumlah SELURUH film, bukan yang cocok).

Sekarang film disaring dengan `filterOptions(filter)` yang **sama persis** dengan katalog drama, lewat
`lib/film-jelajah.ts`. Terukur sesudah perbaikan: genre **Komedi → 1 drama + 64 film**, genre
**Anime → 15 film**.

🪤 **JEBAKAN yang hampir membuat seluruh perbaikan ini nol guna** — sudah dipasangi tes yang MERAH
kalau terulang: tombol "Komedi" mengirim `cat=Comedy`, sedangkan film **tidak punya kategori kurasi
sama sekali** (nol film pernah diberi kategori admin) — nilainya cuma ada di `genre` OMDb. Kalau
`category` hanya diadu ke `v.kategori`, hasilnya **nol film selamanya** dan halaman tetap kosong
persis seperti sebelum diperbaiki, **tanpa satu pun error**.

### 2. Menu "Negara" ternyata dibangun dari SATU judul

⭐ **ANGKA YANG MENJELASKAN SEMUANYA** (diukur dari `/api/dramas` produksi): dari **40 drama, hanya 1**
yang punya kolom `country` — film *Meg 2 The Trench*, isinya `"United States, China, Thailand,
Germany, Canada, United Kingdom"`. **Itulah persis isi dropdown yang dikeluhkan owner.** Tidak ada
Indonesia/Korea/Jepang karena 39 drama lain memang tak punya data negara.

Film punya kolom negara yang jauh lebih rapat lewat metadata IMDb, tapi `country` **berhenti di
halaman tonton** dan tak pernah diteruskan ke kartu. Sekarang diteruskan, dan menunya dihitung dari
katalog LENGKAP. Hasil terukur: Australia · Canada · China · France · Germany · Iceland · India ·
**Indonesia** · Ireland · Japan · South Korea · Thailand · United Kingdom · United States.

**Dibatasi 12 teratas**, urut jumlah **JUDUL** (bukan kemunculan — satu film ko-produksi enam negara
tidak boleh menenggelamkan negara yang benar-benar punya banyak judul). Owner sudah pernah menolak
menu kepanjangan. Yang terpotong TIDAK hilang dari situs: tetap bisa dicapai lewat `?negara=<nama>`
dan tetap ikut tersaring — yang dibatasi cuma isi menunya.

### Ikut diperbaiki — kecil tapi nyata

- Judul halaman kini **"Jelajah Drama & Film — 1 drama · 64 film"**, bukan "0 judul" yang terbaca
  seperti pencarian gagal padahal hasilnya ada tepat di bawahnya.
- Ruang kosong "Tidak ada drama yang cocok" **mengecil** kalau ada film di bawah; blok setinggi layar
  membuat penonton berhenti menggulir.
- Kata **"Playly" dibuang** dari dua pesan yang dilihat penonton. Itu nama penyedia, dan owner sudah
  memutuskan 2026-09-26 penonton tidak melihatnya di mana pun — pelanggaran ini luput selama ini.
- `pecahDaftar()` disatukan di `lib/discover.ts` supaya drama & film memakai aturan pemecah nilai OMDb
  yang sama persis.
- ⚠️ `getCountryOptions` **tidak lagi dipakai membangun menu** — penggantinya `opsiNegaraGabungan`.
  Jangan dipakai lagi untuk menu: hasilnya cuma negara katalog drama, yang isinya 1 judul itu.

**RILIS & VERIFIKASI PRODUKSI.** Dual push `43b3355..7977f9c` (`dramaku` dulu, lalu `origin`).
**TAYANG ±75 detik.** Menu Negara di produksi kini berisi: Australia · Canada · China · France ·
Germany · India · **Indonesia** · Ireland · Japan · New Zealand · South Korea · Thailand · United
Kingdom · United States. Potret layar situs sungguhan pada `?cat=Comedy` berbunyi **"Jelajah Drama &
Film — 1 drama · 86 film — genre Komedi"** dengan film komedi benar-benar tergambar. Smoke test `/` ·
`/beranda` · `/discover` · `/film` · `/api/health` → **5 dari 5 = 200**.

**Rencana mundur 1 baris:** `git revert 7977f9c` lalu dual push — Railway build ulang ±60–90 detik.
Nol perubahan database, nol env baru.

### 🪤 DUA JEBAKAN VERIFIKASI hari ini — keduanya terbaca seperti kode yang rusak

1. **Server lama menahan port 3017 → halaman tampil HITAM KOSONG.** `next start` yang kedua gagal
   dengan `EADDRINUSE` **di log, bukan di layar**, jadi yang melayani tetap proses LAMA — dan karena
   `.next` sudah dihapus-dibangun-ulang, berkas yang dicarinya tak ada lagi. Nyaris dilaporkan sebagai
   fitur rusak. **Selalu matikan server lewat PID + buktikan portnya kosong sebelum `next start`.**
2. **`--virtual-time-budget` terlalu kecil → potret memperlihatkan halaman kosong.** `/discover`
   dirender di BROWSER (`useSearchParams`), jadi potret dengan budget 25 detik masih menangkap
   kerangka `<Suspense>` yang kosong. Dengan **60000** halaman terisi penuh. Gejalanya identik dengan
   "fiturnya tidak jalan" — bedanya cuma waktu.

---

---

## 2026-10-31 — ✅ DIRILIS `a44ac67`: poster FILM akhirnya punya rating ⭐ + kualitas HD

**Permintaan owner:** *"di poster film tidak ada keterangan HD/cam lalu rating berapa, seharusnya itu
sudah otomatis ikut ketika film tersebut di upload"*.

Dibaca dari kode, itu ternyata **DUA masalah berbeda** — dan cuma satu yang soal data:

**1. RATING sudah ada di data, cuma tidak pernah digambar.** `app/components/beranda/KartuVideo.tsx`
(kartu film di beranda) sejak lahir hanya menggambar durasi, padahal `PlaylyVideoPublik` punya field
`rating` (`lib/playly-publik.ts`). Diukur di produksi hari itu: **21 dari 24** film di halaman pertama
`/film` SUDAH punya rating. Jadi lencananya yang tak pernah dipasang, bukan datanya yang hilang.

**2. KUALITAS memang tak punya sumber sama sekali.** Penyedia video TIDAK pernah mengirim mutu berkas
— `PlaylyVideo` di `lib/playly.ts` isinya hanya judul, durasi, kreator, embed, sampul. Satu-satunya
sumber sebelum ini adalah `quality` milik drama yang dikaitkan admin, dan **nol kaitan** pernah dibuat
di produksi. Jadi kolom itu memang selalu kosong, bukan kadang-kadang.

### Keputusan owner untuk nomor 2: turunkan dari LINK UNDUHAN

Ada berkas **1080p → "HD"** · hanya **480p → "SD"** · tidak ada link → **tidak digambar sama sekali**.
Datanya nyata dan sudah kita simpan sendiri (`lib/playly-unduhan.ts`); diperiksa di produksi, 3 dari 3
film punya link 1080p.

⚠️ **BATAS YANG HARUS TETAP JUJUR** (ditulis juga di kepala `lib/kualitas-video.ts`): "ada berkas
1080p" membuktikan **resolusinya** tinggi, **TIDAK** membuktikan sumbernya bukan rekaman bioskop. Film
CAM beresolusi tinggi akan berlabel HD sampai seseorang mengoreksinya. Owner sudah diberi tahu risiko
ini sebelum memilih, dan karena itulah jalur koreksinya ikut dibangun.

**Urutan menangnya — jangan dibalik:** koreksi admin **>** kualitas drama yang dikaitkan **>** turunan
otomatis. Ada tes yang MERAH kalau turunan sampai menimpa koreksi manusia
(`tests/kualitas-video.test.ts`). Tanpa penjaga itu, koreksi admin hilang sendiri tiap halaman
menyegarkan diri, dan admin akan menyimpulkan panelnya rusak — rusak yang SENYAP.

### Yang dibangun

| Berkas | Isinya |
|---|---|
| `lib/kualitas-video.ts` | aturan turunan, fungsi murni (8 tes) |
| `playly:kualitas` (`lib/store.ts`) | dokumen koreksi admin per video |
| `/api/admin/playly/kualitas` | GET/POST; pagar disalin dari endpoint `genre` |
| panel admin Video Playly | dropdown **"Kualitas: otomatis"** + 8 pilihan |
| `app/components/lencana-gaya.ts` | rupa chip, dipakai bersama kartu drama & film |

**Cara owner mengoreksi film yang salah label:** Admin → Video dari Playly → cari filmnya → dropdown
kedua (**"Kualitas: otomatis"**) → pilih `CAM`. Poster berubah dalam ±5 menit. Pilih kembali
"Kualitas: otomatis" untuk mengembalikannya ke turunan link unduhan.

**Bukti:** `rm -rf .next` (dibuktikan hilang) → `npm run build` sukses → `npx tsc --noEmit` **exit 0**
→ `npm test` **1.799 hijau (naik 8)** → **POTRET LAYAR**: poster film membawa bintang rating di
kiri-atas dan chip HD hijau di kanan-atas, bentuk yang sama persis dengan contoh kiriman owner.

🪤 **JEBAKAN YANG NYARIS MENIPU saat verifikasi:** potret pertama sesudah `next start` memperlihatkan
rating muncul tapi **HD tidak** — nyaris dilaporkan sebagai fitur gagal. Penyebabnya beranda disajikan
dari hasil **prerender saat build**; sesudah halaman menyegarkan diri (`revalidate`), HD muncul di 20
kartu. **Sesudah mengubah data yang dipakai halaman ber-`revalidate`, panggil halamannya beberapa kali
dulu sebelum menyimpulkan.** Jebakan kedua di hari yang sama: `data/playly.json` lokal TIDAK dipakai
saat `.env.local` terhubung Supabase — menyuntik data uji ke sana nol efek dan sempat terbaca seperti
kode yang tidak jalan.

**RILIS & VERIFIKASI PRODUKSI.** Dual push `24170d7..a44ac67` (`dramaku` dulu, lalu `origin`).
**TAYANG ±90 detik** sesudah push: **20 lencana HD** terhitung di beranda produksi, dan potret layar
situs sungguhan memperlihatkan tiap poster film membawa ⭐ rating + chip HD. Smoke test `/` ·
`/beranda` · `/discover` · `/api/health` · `/film` → **5 dari 5 = 200**, nol 500 kali ini.

**Rencana mundur 1 baris:** `git revert a44ac67` lalu dual push — Railway build ulang ±60–90 detik.
Nol perubahan skema database (dokumen `playly:kualitas` lahir sendiri saat pertama kali diisi) dan nol
env baru, jadi mundur benar-benar cuma soal kode.

---

## 2026-10-31 — ✅ DIRILIS `4dde5c0`: tombol beranda "LIHAT SEMUA FILM UNGGULAN" → "TEMUKAN TONTONAN FAVORITMU"

**Permintaan owner:** *"lihat semua film unggulan sedangkan kita ada drama juga, baiknya diganti apa"*.
Owner menolak dua usulan bernada netral, lalu memilih versi yang **mengajak**.

**Labelnya memang salah di DUA sisi** — dua-duanya terbaca langsung dari kode, bukan selera:

1. Kata **"film"** keliru. Baris poster itu diisi `featuredHeroSlides` (`lib/hero-teaser.ts:82`) yang
   justru MENYARING drama berseri (`d.episodes >= 5`); komentarnya sendiri berbunyi *"Utamakan drama
   berseri, bukan film IMDb 1 bagian"*. Potret layar owner membenarkan: semua poster berlencana EPS.
2. Kata **"unggulan"** juga meleset. Tombolnya menuju `/discover` (`app/page.tsx:80`) = **katalog
   LENGKAP** drama + film ber-penyaring, bukan daftar unggulan. Tidak ada penyaring "unggulan" di sana.

**Kenapa kata "Tontonan":** halaman drama SUDAH memakai kosakata itu untuk kasus yang sama persis —
saat daftar sampingnya campuran, judulnya berubah jadi "Tontonan Lain" karena *"daftar campuran di
bawah judul Film Terkait adalah janji yang tidak ditepati"* (`app/drama/[id]/page.tsx:155`).
Satu konsep, satu nama (§3.3).

**Yang disentuh — 3 berkas, semuanya teks/komentar, NOL logika:**

- `app/components/beranda/FeaturedRow.tsx` — teks tombol (baris ~121), `aria-label` seksi
  `"Film unggulan"` → `"Tontonan unggulan"` (baris 82, ini yang dibacakan pembaca layar), komentar
  kepala berkas, + komentar baru di atas tombol yang menjelaskan kenapa kata "film" dibuang.
- `app/components/beranda/BadanKatalog.tsx` — komentar prop `heroHref`.
- `lib/beranda-catalog.ts` — komentar `FEATURED_ROW_COUNT`.

**Cakupannya sempit:** tombol besar itu hanya digambar saat `FeaturedRow` dipanggil TANPA `title` —
yakni lewat `BadanKatalog`, artinya `/` dan `/beranda` saja. Tiga pemanggil lain (`/shorts`,
`CatalogBrowser`, `TabKatalogTampilan`) memakai judul sendiri atau `tombolBawah={false}`.

**Bukti:** `rm -rf .next` → `npm run build` sukses → `npx tsc --noEmit` **exit 0** → `npm test`
**1.791 tes hijau (123 berkas)** → **POTRET LAYAR** `next start` lokal di 1280px: tombol tampil
UTUH, lebar terukur ±258px. Potret wajib karena pelajaran `55894b8` kemarin: tombol terpotong tidak
memicu satu pun error. Potret lokal itu sekaligus membuktikan `.next` benar-benar terbangun ulang
(jebakan #1 di seksi atas), karena teks barunya tergambar.

**RILIS & VERIFIKASI PRODUKSI.** Dual push `dc4e6e7..4dde5c0` — `dramaku` (cermin) dulu, lalu
`origin main` (= tombol rilis). Railway mem-build sendiri dari sumber; teks baru **TAYANG ±60 detik
sesudah push** (diperiksa tiap 15 detik; tiga pemeriksaan pertama masih memulangkan versi lama —
itu normal, bukan gejala gagal). Verifikasi penutup = **potret layar situs produksi** 1280px:
tombolnya tampil utuh.
⚠️ Pemeriksaan teksnya WAJIB abai huruf besar-kecil. Huruf kapital di tombol itu datang dari CSS
`uppercase`; di HTML teksnya tetap "Temukan tontonan favoritmu". Jebakan yang sama persis pernah
menipu pengukuran sinopsis (grep "SINOPSIS" memulangkan nol padahal ada).

**Smoke test sesudah rilis:** `/` · `/beranda` · `/discover` · `/api/health` (memulangkan
`{"ok":true,"sumberData":"database"}`) semuanya **200**.
⚠️ `/drama/meg-2-the-trench` sempat **500 SEKALI** pada pemeriksaan pertama, lalu **200 enam kali
berturut-turut** (0,20–0,22 detik) dan lima halaman drama lain juga 200. Dibaca sebagai halaman yang
kebetulan dibangun pertama kali tepat sesudah server naik (cold start), **bukan** kerusakan menetap.
Sengaja DICATAT, bukan dihapus: kalau 500 di halaman drama muncul lagi sesudah deploy berikutnya,
catatan ini bukti pertama bahwa polanya berulang — dan tanpa catatan, sesi berikutnya akan memulai
penyelidikan dari nol.

**Rencana mundur 1 baris:** `git revert 4dde5c0` lalu dual push — Railway build ulang sendiri
±60–90 detik. Nol perubahan database, nol env baru, jadi mundur benar-benar cuma soal kode. Lebih
cepat lagi: panel Railway → Deployments → Redeploy build sebelum `4dde5c0`.

### ❌ RALAT 2026-10-31 — "tombol tergeser ke kanan di layar HP" ITU TIDAK PERNAH ADA

Seksi ini semula melaporkan tombol yang tidak terpusat di HP sebagai **gejala nyata yang sudah
tayang**. **Laporan itu SALAH, dan ralat ini ditulis sesudah diukur, bukan sesudah ditebak.**
Dibiarkan berdiri (bukan dihapus) supaya sesi berikutnya tidak memburu bug yang tidak ada.

**Yang sebenarnya terjadi: cacat ALAT POTRET, bukan cacat situs.** Edge headless di mesin ini
TIDAK BISA membuat jendela lebih sempit dari **±476px**. Meminta `--window-size=360` (bahkan 320)
tetap menghasilkan viewport **476** — alat hanya **MEMOTONG gambar dari kiri**. Elemen yang terpusat
di 476px otomatis tampak bergeser ke kanan pada gambar selebar 360. Pembanding ke produksi pun ikut
menyesatkan: dua-duanya dipotong oleh alat yang sama, jadi "bentuknya sama persis" cuma membuktikan
alatnya konsisten, bukan situsnya bergejala.

**Pengukuran yang membantahnya** (viewport 356px sungguhan, lewat bingkai `<iframe width=360>` di
halaman uji lokal sehingga DOM-nya bisa diukur dari dalam):

```
vw=356  bodyScroll=356  htmlScroll=356      <- bodyScroll == vw: NOL pelebaran halaman
TOMBOL kiri=49 kanan=307 lebar=258 pusat=178   (pusat layar=178)   <- terpusat SEMPURNA
```

⭐ **CARA BENAR MEMOTRET LEBAR HP DI MESIN INI** (pakai ini, jangan `--window-size` kecil):
buat halaman uji sementara berisi `<iframe src="/" width=360>`, lalu ukur dari dalam bingkai itu.
`--window-size` di bawah ±476 **diam-diam berbohong** — tidak ada error, cuma gambar terpotong.
Potret tetap WAJIB `--headless=new --screenshot` **TANPA** `--remote-debugging-port` (port itu
2026-10-28 nyasar ke browser penyewa lain).

🪤 **JEBAKAN `next dev` yang ikut tertangkap hari ini.** Menjalankan `npx next dev` mengubah DUA
berkas tanpa diminta: (a) `next-env.d.ts` diarahkan ke `./.next/dev/types/...` — kalau ini ter-commit,
gerbang `tsc` sesudah `next build` memeriksa berkas yang salah; (b) `AGENTS.md` — berkas kernel tim
yang TIDAK boleh diedit — disisipi blok `<!-- BEGIN:nextjs-agent-rules -->` oleh
`node_modules/next/dist/server/lib/generate-agent-files.js`. **Sesudah memakai `next dev`, selalu
`git status` dan kembalikan kedua berkas itu.**

---

## 2026-10-30 — ⏸️ DIBAHAS, BELUM DIPUTUSKAN: sinopsis film masih bahasa Inggris

Owner (tangkapan layar halaman `/tonton`): *"di sinopsis isinya bahasa inggris bisa kamu buat
bahasa indonesia atau kamu tambahkan translate yang mana bagusnya"*.
Disajikan 4 pilihan → owner: **"kamu simpan ini dulu di update kita putuskan nanti"**.
**NOL kode diubah.** Risetnya di bawah — **jangan diukur ulang**.

### Angka yang SUDAH diukur dari produksi (2026-10-30)

| Yang diukur | Hasil |
|---|---|
| Halaman `/tonton` terdaftar di `sitemap.xml` | **443** |
| Sampel 40 halaman acak (tiap baris ke-11): sinopsis **INGGRIS** | **31** (≈78%) |
| Sinopsis **INDONESIA** | **0** |
| Tanpa sinopsis | 9 |
| Perkiraan total halaman berbahasa Inggris | **± 340** |
| Katalog **drama** (`/api/dramas`, 40 judul) | **100% sudah Indonesia — TIDAK terdampak** |

⚠️ **Jebakan pengukuran yang sudah memakan satu putaran:** markup-nya `<h2>Sinopsis</h2>`,
huruf besar "SINOPSIS" di layar itu dari CSS. Grep atas `SINOPSIS` memulangkan **nol** dan
sempat terbaca seperti "tak ada sinopsis sama sekali". Pola yang benar:
`Sinopsis</h2><p[^>]*>`.

### Fakta kode (jangan ditelusuri ulang)

- Sinopsis film datang dari **OMDb `Plot`** → `lib/imdb-tool.ts:215`. OMDb **hanya** Inggris,
  jadi ini bukan kelalaian — memang begitu datangnya.
- Tersimpan di **SATU dokumen** Supabase `playly:imdb` (peta `{videoId: meta}`),
  `lib/store.ts:1242`. Penyetelnya sudah ada: `setPlaylyVideoImdb`.
  **→ Menerjemahkan TIDAK perlu mengubah struktur database sama sekali.**
- Halaman drama (`/drama/<id>`) memakai `drama.synopsis` yang diisi tangan/sumber Playly —
  itu sebabnya sudah Indonesia.

### Pendapat AI (kalau dilanjutkan nanti)

**Terjemahkan & SIMPAN, bukan tombol translate.** Alasan terkuat: **443 halaman itu ada di
sitemap**, dan tombol terjemah **nol manfaat bagi Google** — Google membaca HTML saat pertama
dikirim, sebelum ada yang mengklik. Menyimpan terjemahan membuat ratusan halaman relevan untuk
pencarian **Indonesia**; tombol tidak. Tambahan: sinopsis dibaca untuk memutuskan menonton, jadi
yang harus diklik dulu kebanyakan tak diklik; dan tersimpan = nol panggilan ke luar per kunjungan.

**Kelemahan jujurnya:** judul BARU dari Playly tetap datang Inggris → harus disambung ke jalur
impor, kalau tidak masalahnya kembali pelan-pelan.

Empat pilihan yang sudah disajikan: (1) AI terjemahkan + sambung ke impor, 3-4 jam, nol kunci API
baru, tapi AI menulis massal ke database produksi → **butuh izin owner**; (2) terjemahkan yang ada
saja tanpa menyambung impor, 2 jam; (3) **TMDB** — sinopsis Indonesia tulisan manusia, API gratis,
**TAPI cakupannya BELUM diukur** (jangan mengarang angka) + owner perlu daftar kunci gratis;
(4) tombol Terjemahkan — tidak direkomendasikan.

### 💡 Ikut terlihat di tangkapan layar yang sama, belum ditanyakan

Label `Director` · `Writers` · `Stars` di halaman `/tonton` **dan** `/drama` masih bahasa
Inggris (`Asal` dan `IMDb` sudah benar). Tiga kata, label saja, nol risiko — tinggal diminta.

---

## 2026-10-30 — ⏸️ DIBAHAS, BELUM DIPUTUSKAN: "klik drama langsung play"

Owner bertanya (dengan tangkapan layar menunjuk area gambar besar halaman drama):
*"kamu buat pilihan jadi begitu kita klik drama langsung play gimana menurutmu"*.
Disajikan 4 pilihan → owner memilih **"Jangan dulu, saya pikir-pikir"**.
**NOL kode diubah.** Dicatat di sini supaya sesi berikutnya tidak menanyakan ulang dari nol
dan tidak mengulang riset yang sama.

### Fakta yang sudah digali (jangan diteliti ulang)

| Fakta | Berkas |
|---|---|
| Kartu drama diklik → `/drama/<id>` (halaman detail) | `CatalogCard.tsx:38`, `DramaCard.tsx:19` |
| Pemutarnya `/feed/<id>` — tombol "Mulai/Lanjut Nonton" ke sana | `WatchCta.tsx` |
| `/drama/<id>` punya `generateMetadata` + structured data + `generateStaticParams` (dicetak statis) | `app/drama/[id]/page.tsx` |
| `/feed/<id>` **`force-dynamic`, NOL metadata, NOL structured data** | `app/feed/[id]/page.tsx` |
| **Sitemap HANYA memuat `/drama/<id>`**, tidak memuat `/feed` | `app/sitemap.ts:38` |
| `/watch/<id>/<ep>` sudah lama hanya mengalihkan ke `/feed` | `app/watch/[id]/[ep]/page.tsx:7` |
| Hero halaman drama **murni foto diam** — nol `<video>` di seluruh berkas | `HeroDrama` di `page.tsx:493` |
| Mekanisme tunda-unduh teaser SUDAH ADA (1,2 detik) dan dibuat persis untuk kasus ini | `lib/hero-teaser.ts` `HERO_TEASER_DELAY_MS` |

### ⚠️ BATAS KERAS yang membatasi SEMUA rancangan

**Browser memblokir video yang jalan sendiri kalau ada suara**, dan mengklik kartu TIDAK
memindahkan izin itu ke halaman berikutnya. Kode kita sudah tahu: `FeedPlayer.tsx:405,435`
menangkapnya (`autoplay diblokir → tombol play`), dan `muted` bawaannya `false`.
**Versi jujur dari "langsung play" di web mana pun = jalan TANPA SUARA, sekali ketuk untuk suara.**
Jangan pernah menjanjikan lebih dari itu ke owner.

### Dua ongkos nyata kalau kartu dibuat lompat langsung ke pemutar

1. **Google.** 40 halaman `/drama/<id>` adalah satu-satunya yang terindeks; mengarahkan semua
   kartu ke `/feed` membuat tautan internal ke sana tinggal dari sitemap saja. `/feed` tak bisa
   menggantikannya tanpa ditambahi metadata + dimasukkan sitemap.
2. **Kuota & mesin owner.** Video lewat terowongan dari PC backup. Tiap klik iseng langsung
   menarik video — penonton yang cuma mau baca sinopsis pun memakan megabyte.

### Rekomendasi AI (kalau owner melanjutkan nanti)

**Hero halaman detail yang langsung memutar di tempat** (tanpa suara), ketuk → layar penuh +
suara. Dapat rasa "langsung jalan", nol kehilangan Google, video berat baru ditarik saat
penonton benar-benar mau, dan mekanisme tundanya sudah ada. Perkiraan 2-3 jam, nol pekerjaan
untuk owner. Pilihan lain yang sudah disajikan: kartu lompat langsung ke pemutar (3-4 jam,
+ metadata & sitemap untuk `/feed`), atau keduanya + saklar penonton (4-5 jam).

---

## 2026-10-30 — ✅ DIRILIS `55894b8`: dua tombol halaman drama yang terpotong tanpa gejala

Dilaporkan **OWNER dari layar**, bukan oleh mesin. Baris aksi di bawah poster seharusnya berisi
**empat** tombol — `Mulai Nonton · Tambah Favorit · Suka · Bagikan`. Di lebar 1280px yang benar-
benar tampil cuma dua: **"Suka" sepotong di tepi kanan, "Bagikan" HILANG TOTAL**. Artinya dua
fungsi itu **tak bisa dipakai siapa pun** di ukuran layar segitu.

### 🪤 PELAJARAN TERPENTING — kerusakan LEBAR tak bisa dibuktikan oleh mesin

Saat kerusakan ini sedang tayang: `npm run build` **sukses**, `npx tsc --noEmit` **exit 0**, dan
**1.784 tes hijau semua**. `overflow-hidden` memotong **tanpa error, tanpa scrollbar, tanpa satu
pun pesan di console**. Tak ada gerbang yang bisa menangkapnya.

**Aturan: untuk apa pun yang soal LEBAR/tata letak, bukti satu-satunya adalah POTRET LAYAR.**
Caranya di mesin ini: Edge `--headless=new --screenshot` **TANPA** `--remote-debugging-port` —
port debug itu yang pada 2026-10-28 membuat perintah browser mendarat di browser penyewa lain
di server sewaan bersama ini. Edge & Chrome keduanya sudah terpasang, tak perlu memasang apa pun.

### Sebabnya: tiga hal yang masing-masing wajar

1. Tombol dasar project membawa `shrink-0` (`components/ui/button.tsx`) — "jangan pernah menyusut".
2. `SaveButton`/`LikeButton`/`ShareButton` masing-masing membawa `w-full` — "ambil 100% lebar induk".
3. Ketiganya dikurung **satu** `<div className="flex flex-1 gap-2">`, induknya ber-`overflow-hidden`.

Digabung: tiga tombol berebut 100% ruang yang sama, menolak menyusut, kelebihannya dipotong.

**Perbaikannya:** baris diratakan jadi satu flex yang BOLEH membungkus — `sm:flex-wrap`, tiap
tombol `sm:flex-1` + `sm:min-w-[…]`. `flex-1` membuat lebar dasar 0 sehingga tombol hanya TUMBUH
(tak perlu menyusut), `min-w` menjaga teks utuh sekaligus menentukan kapan membungkus.
`overflow-hidden` **TIDAK** dilepas — ia masih melindungi dari luapan lain.

### 💡 Cacat ikutan: PROP YANG BERBOHONG

`SaveButton` **mengumumkan** prop `className` tapi cabang yang dipakai halaman drama tidak pernah
memasangnya (hanya cabang `hero`). Pemanggil mengatur lebar → diabaikan tanpa peringatan.
`LikeButton` malah belum punya propnya sama sekali. Keduanya dibereskan: prop yang berbohong akan
menipu pemanggil berikutnya juga.

### Bukti

Potret produksi 1280px sesudah rilis: keempat tombol utuh · 8 halaman **200** · `/api/dramas`
**33.477 byte** utuh · keempat tulisan tombol terkirim ke browser · alamat `.mp4` telanjang **0** ·
jalan masuk pengelola **1** · label genre tak mundur (`Aksi` 55× `CEO` 12× `Kerajaan` 4×).
Gerbang §6: build sukses (40 judul dari database) · `tsc` exit 0 · **1.791 tes hijau** (+7 baru).

Penjaganya `tests/tombol-aksi-drama.test.ts`, **diuji MERAH lebih dulu** (dengan `sm:flex-wrap`
dilepas, tes langsung gagal; dipulihkan, hijau lagi). Sebagian membaca SUMBER, bukan merender —
disengaja: `jsdom` tidak menghitung lebar sama sekali, jadi tes render apa pun akan hijau baik
tombolnya terpotong maupun tidak. Yang dikunci adalah BENTUK yang membuat pemotongan mustahil.

### ⚪ Ditemukan tapi TIDAK dikerjakan (di luar permintaan)

Di layar **≤1024px**, kolom "Drama Terkait" turun ke bawah hero dan menampilkan **seluruh 20
judul** SEBELUM baris tombol aksi. Di tablet, penonton menggulir melewati 20 drama lain sebelum
sampai ke tombol "Mulai Nonton" drama yang sedang dibukanya. Di HP dampaknya diredam tombol
melayang di bawah layar; di tablet tidak. **Bentuk lama, bukan akibat perbaikan ini.** Menunggu
keputusan owner.

Rincian: `docs/lintasai/rencana/2026-10-30-tombol-aksi-terpotong.md`.

---

## 2026-10-30 — ✅ DIRILIS `5088bf2` + koreksi `27973f0`: nama genre jadi bahasa Indonesia

Owner (dengan tangkapan layar menu **Genre** di bar merah): *"ubah bagian genre ke bahasa
indonesia agar sinkron semua menggunakan bahasa indonesia"*.

**TAYANG** di `https://dramaapp-production-9e88.up.railway.app` sejak 2026-10-30. Dual push `ee6fbc5..5088bf2` ke `origin` + `dramaku` tuntas, Railway build sendiri, **tayang ~90 detik, downtime NOL**.

**Smoke test produksi sesudah rilis:** 7 halaman (`/` `/beranda` `/discover` `/film` `/katalog` `/login` `/admin`) semuanya **200** · `/api/dramas` **33.477 byte** (sama persis dengan sebelum rilis, katalog utuh 40 judul) · **nol** genre Inggris yang terlihat penonton di 4 halaman, 110 label Indonesia di halaman depan · chip halaman drama `>Aksi<` `>Horor<` `>Petualangan<` · **jalan masuk pengelola utuh** ("Masuk sebagai pengelola" → `/login` tetap ada di halaman depan) · **pagar video tidak mundur** (alamat `.mp4` telanjang di HTML `/feed` tetap **0**).

**Rencana mundur 1 baris** kalau nanti ada keluhan: `git revert 5088bf2` lalu dual push — Railway build ulang sendiri ~90 detik. Tak ada perubahan database maupun env, jadi mundur benar-benar cuma soal kode.

**Yang penonton lihat sekarang:** Action→**Aksi** · Romance→**Romantis** · Tycoon→**CEO** ·
Harem→**Kerajaan** ·
Comedy→**Komedi** · Time Travel→**Lintas Waktu** · Adventure→**Petualangan** · Horror→**Horor** ·
Sci-Fi→**Fiksi Ilmiah**. Tombol menu **"+ More" → "Lainnya"**. **Thriller** & **Anime** SENGAJA
tetap — kata Inggrisnya sudah jadi istilah sehari-hari penonton; memaksakan padanan malah membuat
genre-nya tak dikenali. **CEO** juga Inggris, tapi itu **pilihan owner sendiri**.

### ⛔ KOREKSI OWNER sesudah rilis pagi — TAYANG di `27973f0`, jangan dibalik

| Rilis pagi (`5088bf2`) | Koreksi owner | Catatan |
|---|---|---|
| Harem (dibiarkan Inggris) | **Kerajaan** | AI menilai "Harem" lebih dikenali. Owner tak setuju. |
| Taipan | **CEO** | AI menawarkan Konglomerat/Crazy Rich/Orang Kaya/Bos Kaya; owner menulis sendiri "CEO". |
| + More | **Lainnya** | **Mencabut keputusan owner 2026-09-21** yang dulu justru meminta label Inggris itu (ditegaskan dua kali waktu itu). |

⚠️ **"Series" TIDAK ikut diubah.** Ia lahir dari keputusan 2026-09-21 yang SAMA dengan "+ More",
tapi owner kali ini hanya menyebut "more". Jangan diubah tanpa diminta — dan jangan pula
"mengembalikan" Lainnya jadi + More dengan alasan catatan September.

**Bukti koreksi `27973f0` (tayang ~150 detik):** tombol bar merah terbaca `Genre · Series ·
Populer · Negara · Tahun · Lainnya` · kartu poster halaman depan: `CEO` 12× `Kerajaan` 4×
`Aksi` 57× `Romantis` 29× `Komedi` 5× `Lintas Waktu` 4× · **kata lama nol semua** (`Taipan` 0 ·
`Harem` 0 · `+ More` 0 · `Tycoon` 0) · 7 halaman **200** · `/api/dramas` **33.477 byte** utuh ·
jalan masuk pengelola **tetap 1** · alamat `.mp4` telanjang di `/film` tetap **0**.

Berubah di 13 permukaan: menu Genre di bar merah · strip kuning · dropdown Filter `/beranda` ·
kolom "Genre Populer" di kaki situs · tulisan di bawah judul tiap kartu poster · chip genre di
halaman drama/film · kolom Terpopuler · baris "Trending di …" · keterangan penyaring di judul
`/discover` · kartu & grid video Playly · halaman `/tonton`.

### ⚠️ ATURAN PERMANEN yang lahir di sini — jangan dilanggar

**Nama genre dipakai untuk LIMA hal sekaligus. Hanya SATU yang boleh diterjemahkan.**

| Dipakai untuk | Boleh diterjemahkan? |
|---|---|
| Tulisan yang dibaca penonton | ✅ ya |
| Nilai penyaring di alamat (`/discover?cat=Action`) | ❌ TIDAK |
| Pencocokan "Drama Terkait" (`lib/film-terkait.ts`) | ❌ TIDAK |
| Pencarian warna aksen (`lib/genre-accent.ts`) | ❌ TIDAK |
| Pencocokan ketikan pencarian (`lib/discover.ts`) | ➕ DITAMBAH, bukan menggantikan |

Penerjemahnya **`lib/genre.ts`** (`labelGenre` + `labelGenreGabungan`) — kembaran `lib/negara.ts`
yang sudah terbukti. Nama di luar daftar dipulangkan apa adanya, jadi katalog yang tumbuh tak
pernah kehilangan chip. **Tambah genre baru = tambah satu baris di berkas itu, bukan di tempat
gambarnya.**

### Panel admin SENGAJA tetap Inggris

Dropdown kategori, kolom "Genre (OMDb)", dan lencana di daftar drama **tidak** diterjemahkan:
di sana yang terlihat adalah **nilai yang benar-benar tersimpan di database**, dan kolom OMDb-nya
harus cocok dengan ejaan OMDb. Menampilkan "Aksi" sementara yang tersimpan "Action" membuat owner
salah baca saat mencocokkan data. Bukan kelupaan — bisa diubah kalau owner minta.

### Bukti

`npm test` **1.784 hijau** (122 berkas) · `npm run build` sukses · `npx tsc --noEmit` **exit 0**
(dijalankan SESUDAH build) · HTML dari server lokal: `href="/discover?cat=Action">Aksi<` — label
Indonesia, alamat ejaan asli · `/beranda` **nol** genre Inggris yang terlihat penonton · halaman
drama: `>Aksi<` `>Horor<` `>Petualangan<`.

Penjaga permanen: **`tests/genre-label.test.ts`** (10 tes). Yang dijaga bukan selera terjemahan,
melainkan dua kegagalan senyap — (1) label bocor ke alamat, (2) label dipakai mencari warna.
Plus pagar masa-depan: **kategori BARU di `CATEGORIES` (`lib/types.ts`) membuat tes MERAH sampai
labelnya didaftarkan** — tanpa itu kategori baru muncul dalam bahasa Inggris dan tak ada yang tahu.
Di `tests/nav-katalog.test.ts`, tiap pilihan menu Genre dijalankan lewat penyaring yang SAMA dengan
`/discover` lalu dipastikan memulangkan minimal satu judul.

Rincian: `docs/lintasai/rencana/2026-10-30-genre-bahasa-indonesia.md`.

---

## 2026-10-29 — ✅ DIRILIS `d0d301e`: cari sejajar + panel lipat + terkait sesuai jenis.

Owner: *"sudah pas mantap, langsung gas kita rilis"*. Dual push tuntas, uji asap hijau.

### Lima koreksi tampilan yang ikut tayang

1. **Kotak cari SEJAJAR di dalam bar.** Bentuknya sudah EMPAT putaran: kotak permanen
   ("kelebaran") → lapisan penuh layar ("bikin sakit mata", menutupi poster) → panel menggantung
   (masih menimpa baris poster) → **kotak mengisi ruang kosong di bar**. Yang terakhir satu-satunya
   yang menutupi **NOL** bagian halaman. Dijaga tes yang menelusuri SELURUH induk kotak dan menolak
   `fixed`/`absolute` apa pun.
2. **`/discover` ikut tombol**, tapi kotaknya **terbuka sendiri** kalau ada `?q=`. 🪤
   `useState(bukaAwal)` saja TIDAK cukup — `/discover` halaman STATIS, kata kuncinya baru terbaca
   di browser, dan nilai awal tak pernah menyusul. Butuh `useEffect`.
3. **Lanjut Menonton disembunyikan** sampai diklik. Owner menolak versi "dipisah garis"
   (*"masih terlihat sama"*). Accordion diangkat dari `LanjutMenonton` jadi `PanelLipat` bersama.
4. **Panah geser hilang** saat isinya muat satu layar — baris 1 kartu tetap menggambar panah yang
   ditekan tak melakukan apa pun. Gradien tepi ikut digerbangi (ia "berbohong" soal ada lanjutan).
5. **Panel terkait mengikuti JENIS tayangan** lewat `isMovie()`.

### 🪤 KATALOG CUMA PUNYA 1 FILM — dan itu mengubah fitur nomor 5

Diukur 2026-10-29: **1 film + 39 serial**. Penyaringan ketat membuat halaman FILM kehilangan kolom
kanannya SAMA SEKALI — "memperbaiki" judul justru menghapus fiturnya.

Jadi ada **jatuh-kembali**: kalau katalog sejenis ≤ 1, dipakai seluruh katalog **DAN judulnya
berubah jadi "Tontonan Lain"**. Daftar campuran di bawah judul "Film Terkait" adalah janji yang
tidak ditepati. Begitu film kedua masuk katalog, judulnya kembali sendiri **tanpa ubah kode**.

📌 Jadi kalau owner suatu saat bertanya *"kenapa halaman film tulisannya Tontonan Lain?"* —
jawabannya: tambah film kedua ke katalog.

### Bukti

build **sukses** · `tsc` **exit 0** · **1.776 tes hijau** (+17) · dual push tuntas · di situs asli:
11 halaman **200** (termasuk `?q=naruto`, `/login`, `/admin`) · bar `/beranda` **nol elemen
melayang** · `/discover` tombol & kotak tertutup · panel Lanjut Menonton **tertutup, isi belum
tergambar** · SERIAL → **"Drama Terkait"**, FILM → **"Tontonan Lain"** · komentar **200**, rating
**200**, hapus **200**, data uji dibersihkan.

### ↩️ ROLLBACK 1-BARIS

```
git revert d0d301e && git push origin main && git push dramaku main
```
Nol migration SQL, nol env baru.

---

## 2026-10-29 — 🔴 PERBAIKAN SESUDAH RILIS: jalan masuk PENGELOLA sempat hilang. TAYANG `a0f4079`.

Owner, beberapa menit sesudah rilis: *"aku bilang login daftar khusus viewer saja yang
dihilangkan, kenapa admin juga ikut nggak ada, gimana aku edit dashboard-ku."*

### Apa yang sebenarnya terjadi

`/login`, `/daftar`, `/admin` **tidak pernah dihapus** — ketiganya 200 sepanjang waktu. Yang
hilang adalah **SELURUH TAUTAN** menuju ke sana, termasuk jalan owner ke panel admin-nya sendiri.
Satu-satunya cara mencapainya jadi mengetik alamat manual.

Permintaan owner jelas **"khusus viewer"**. Membuang jalan admin adalah keputusan yang diambil AI
sendiri — ditulis di catatan rilis sebagai *"admin membukanya dengan mengetik alamat"* — tanpa
pernah menanyakannya. Itu salah.

### 🔴 KENAPA TES TIDAK MENANGKAPNYA — pelajaran paling berharga hari ini

Ada tes bernama **"halaman /login & /daftar TETAP hidup — itu pintu ADMIN"**. Ia **hijau terus**,
termasuk saat semua tautan ke sana sudah lenyap. Sebabnya ia memeriksa `existsSync()` — keberadaan
BERKAS.

> **Berkas ADA ≠ ada JALAN ke sana.** Tes keberadaan berkas/route tidak pernah bisa membuktikan
> sebuah halaman masih bisa DICAPAI. Untuk tiap halaman yang "sengaja dibiarkan hidup walau
> tombolnya dilepas", tulis juga tes yang memeriksa **jalannya**, bukan cuma berkasnya.

Penjaga baru: **"ADA JALAN ke /login dari dalam situs"** + **"jalan pengelola TIDAK ikut dijeda
saklar penonton"**.

### Perbaikannya: DUA jalan, masing-masing menutup lubang yang lain

| Jalan | Ada di |
|---|---|
| Kaki situs — "Masuk sebagai pengelola" | `/` dan semua halaman film |
| Menu garis-tiga — item yang sama | `/beranda`, `/discover`, semua halaman film |

Dua-duanya WAJIB: kaki situs **tidak digambar di `/beranda`** (owner melepasnya 2026-10-28) —
justru halaman yang paling sering dibuka owner. Terverifikasi di produksi: tiap halaman punya
minimal satu jalan.

⚠️ Keduanya **SENGAJA tidak digerbangi `AKUN_PENONTON_ENABLED`** — justru saat saklar itu mati,
tautan inilah yang paling dibutuhkan. Menggerbanginya = mengulang persis kesalahan ini.

🔒 Keamanan **tidak berubah sedikit pun**. `skills/auth/SKILL.md`: *"menyembunyikan tombol di layar
BUKAN kontrol izin"*. Halaman login tetap meminta password + pembatas laju; `/admin` tetap
digerbangi cookie sesi admin bertanda tangan. Yang berubah cuma: pengelola tak perlu menghafal
alamat.

### Bukti

build **sukses** · `tsc` **exit 0** · **1.761 tes hijau** (+2) · dual push tuntas · di situs asli:
`/` kaki situs ✓ · `/beranda` menu garis-tiga ✓ · `/drama/…` keduanya ✓ · `/login` & `/admin` 200.

---

## 2026-10-29 — ✅ DIRILIS `98c2b92`. Semua pekerjaan hari ini TAYANG.

Owner: *"rilis"* (izin eksplisit, rak `skills/deploy/SKILL.md` §1). Dual push tuntas:
`dramaku` (cermin) lebih dulu, lalu `origin main` (= tombol rilis). Deploy Railway selesai
±3 menit sesudah push.

### Gerbang §6 — lolos lengkap, urutan build→tsc

`rm -rf .next` (dibuktikan terhapus) → `npm run build` **sukses** → `npx tsc --noEmit` **exit 0**
→ `npm test` **1.759 hijau / 121 berkas** → nol berkas env/rahasia ter-stage → `data/` bersih →
`.env.local` terbukti ter-ignore.

### Uji asap di SITUS ASLI sesudah tayang

| Pemeriksaan | Hasil |
|---|---|
| 9 halaman utama (`/`, `/beranda`, `/discover`, `/film`, `/katalog`, `/drama/…`, `/tonton/…`, `/login`, `/admin`) | semua **200** |
| Komentar TANPA akun | **200** — tersimpan |
| Rating TANPA akun | **200** |
| Hapus komentar sendiri | **200** |
| Tampilan (3 halaman) | tombol cari pop up · **nol** tautan Masuk/Daftar · latar terang · panel Film Terkait + Terpopuler · kolom komentar 3 kolom opsional · kaki situs gelap — semua **OK** |

🔑 **`AUTH_SECRET` TERBUKTI ADA di Railway.** Ini risiko rilis terbesar hari ini dan tak bisa
dipastikan dari luar sebelum tayang: identitas tamu gagal-MENGUNCI (503) tanpa kunci itu, jadi
komentar & rating akan mati total. Uji tulis di atas yang membuktikannya.

🧹 Data uji dibersihkan: komentar `__uji-rilis__` dihapus, `GET` memulangkan `{"comments":[]}`.
`dramaId` uji sengaja dipilih yang TIDAK ada di katalog, jadi tak pernah tampil di halaman mana pun.

### ↩️ ROLLBACK 1-BARIS (kalau ada yang salah)

```
git revert 98c2b92 && git push origin main && git push dramaku main
```
Atau lebih cepat: panel Railway → Deployments → pilih build sebelum `98c2b92` → Redeploy.
**Nol migration SQL, nol env baru** di rilis ini, jadi mundur tidak meninggalkan apa pun.

### ⏸️ Yang bisa dimatikan tanpa rollback

`AKUN_PENONTON_ENABLED` di `lib/saklar-fitur.ts` → `true` mengembalikan tombol Masuk/Daftar.

---

## 2026-10-29 (ke-9) — Blok judul + tombol unduh /tonton dirapikan. **BELUM DIRILIS**.

Owner: *"tampilan download dan komponennya terkesan kaku, ubah supaya lebih enak dilihat TAPI
jangan ganti isi-isinya, hanya layout-nya."*

### Tiga sebab "kaku" — semuanya tata letak, nol isi dibuang

1. **Judul film tergambar DUA KALI** — `<h1>` halaman, lalu diulang persis di dalam kotak tepat di
   bawahnya. Ini yang paling cepat membuat halaman terasa belum dirapikan.
2. **Kotak berbingkai `max-w-sm`** terjepit di tengah kolom lebar — terbaca seperti potongan yang
   tertinggal dari halaman lain.
3. **Tombol beda tinggi**: DOWNLOAD `h-9`, Share & Save `h-8`.

Diperbaiki lewat prop **`tataLetak: "kartu" | "halaman"`** di `InfoVideoPlayly`:
mode halaman melepas bingkai, berhenti menggambar judul (duplikat), dan menyamakan ketiga tombol
di `h-10`. **Bawaannya tetap `"kartu"`** — `PlaylyVideoGrid` butuh bentuk kartu, dan di sana
tidak ada yang berubah (dijaga tes `render() === render("kartu")`).

### 🪤 ALARM PALSU yang hampir kulaporkan sebagai regresi

Pemeriksaan HTML `/film` melaporkan *"kartu berbingkai HILANG — regresi!"*. **Salah.**
`PlaylyVideoGrid` menggambar kotak itu HANYA sesudah penonton **mengklik** sebuah video
(`{aktif && …}`), jadi ia memang tidak ada di HTML awal halaman. Grep atas HTML statis **tidak
bisa** memeriksa komponen yang baru lahir setelah interaksi — yang menjawabnya render sungguhan.

📌 **Aturan:** sebelum menyimpulkan regresi dari HTML halaman, pastikan dulu komponennya memang
tergambar tanpa interaksi. Kalau tidak, pakai tes render. Ini kali KEEMPAT di sesi ini sebuah
pemeriksaan verifikasi memberi angka yang salah (sebelumnya: potongan markup, escape backslash,
dan kata "Terpopuler" yang juga ada di strip kepala).

### Bukti

build **sukses** · `tsc` **exit 0** · **1.754 tes hijau / 121 berkas** (+11 di
`tests/tata-letak-blok-judul.test.ts`, 5 di antaranya render sungguhan) · dari HTML `/tonton`:
judul yang TERLIHAT tinggal **1×** (sisanya kaki situs + penanda Google), kotak berbingkai sudah
dilepas, ketiga tombol `h-10`, 3 chip genre, DOWNLOAD/Bagikan/Simpan semuanya masih ada.

---

## 2026-10-29 (ke-8) — Panel "Film Terkait" yang "stuck" DIPERBAIKI. **BELUM DIRILIS**.

Owner: *"film terkait stuck tidak bisa di-scroll, jadi bisa muat film banyak."*

### 🪤 Penyebabnya BUKAN `overflow-y-auto` yang hilang — ia memang sudah ada

Dua sebab bertumpuk, dan keduanya harus dibereskan bersama:

**1. Grid menyetel tinggi baris mengikuti item TERTINGGI.** Selama panel adalah item grid biasa,
daftar yang panjang justru **MEMANJANGKAN barisnya** — tingginya tak pernah terlampaui, jadi
`overflow-y-auto` tak punya apa pun untuk digulung. Gejalanya menipu: mekanismenya terpasang
benar, tapi terasa macet. Perbaikannya **`lg:absolute lg:inset-0`** pada pembungkus panel: elemen
`absolute` dikeluarkan dari perhitungan tinggi baris, jadi tinggi bingkai ditentukan MURNI oleh
pemutar dan panel mengisi tinggi itu persis.

**2. Isinya cuma 6 judul** — tingginya nyaris sama dengan pemutar, jadi tak ada yang terlampaui
walaupun sebab (1) sudah dibereskan. Dinaikkan **6 → 20**.

Memperbaiki salah satu saja TIDAK cukup. Keduanya dijaga tes terpisah: "panel dikeluarkan dari
perhitungan tinggi baris grid" dan "daftarnya MEMANG lebih panjang daripada pemutar"
(`TERKAIT_SIDEBAR >= 15`).

⚠️ `absolute` hanya berawalan `lg:`. Di layar sempit panel turun ke BAWAH pemutar dan harus
mengalir normal — `absolute` di sana akan menumpuknya di atas pemutar.

### Bukti

build **sukses** · `tsc` **exit 0** · **1.748 tes hijau / 120 berkas** (+2) · dari HTML server,
kedua halaman: panel "Film Terkait" **20 judul** (±1.520px) vs pemutar 16:9 (±480px) — jelas
melampaui, jadi gulungannya benar-benar punya isi; `lg:absolute lg:inset-0` + `lg:overflow-y-auto`
keduanya terpasang; panel "Terpopuler" tetap 10 judul.

---

## 2026-10-29 (ke-7) — Pemutar + "Film Terkait" jadi SATU BINGKAI. **BELUM DIRILIS**.

Owner: *"aku mau film yang diputar jadi satu bingkai dengan film terkait"* + tangkapan layar situs
pembanding dengan **scrollbar** ditandai di sisi daftar.

### Bentuk barunya

```
┌─ BINGKAI GELAP ──────────────────────────────┐
│  [ PEMUTAR / HERO ]  │ FILM TERKAIT (gulung) │   <- tinggi SAMA
└──────────────────────┴───────────────────────┘
┌─ kartu putih ────────┐ ┌─ TERPOPULER ────────┐
│ judul · info · komen │ │ 10 judul            │
└──────────────────────┘ └─────────────────────┘
```

Kolom kanan dipecah: "Film Terkait" naik ke dalam bingkai pemutar, "Terpopuler" tinggal di bawah.
`SidebarFilm` diganti **`PanelFilm`** (tampilan, dipakai keduanya) + **`PanelPopuler`** (pengambil
data). Satu komponen tampilan untuk dua tempat — daftar film di repo ini sudah tiga kali menyimpang
saat disalin.

### Kunci teknisnya — DUA hal yang harus berpasangan

1. grid dua kolom dengan tinggi baris ditentukan **pemutar** (`aspect-video`), dan
2. panel kanan `lg:h-full` + daftarnya `lg:flex-1 lg:overflow-y-auto`.

Melepas salah satunya membuat bingkai ikut memanjang mengikuti daftar, dan pemutar terlihat
mengambang di kotak kebesaran. `overflow-y-auto` **hanya** berawalan `lg:` — di HP panel turun ke
bawah pemutar, dan mengunci tingginya di sana memasang area gulung DI DALAM halaman yang juga
digulung (dua gulungan bersarang = paling membingungkan di layar sentuh). Judul panel `shrink-0`
di luar area gulung supaya tetap terlihat saat daftar digulir.

### 🪤 JEBAKAN /drama: bingkainya TIDAK boleh `overflow-hidden`

Poster judul di halaman drama dipasang `absolute -bottom-16` — ia sengaja MENJOROK keluar kotak
gambar hero. Dengan `overflow-hidden` di bingkai, poster itu terpotong rapi dan **tidak ada error
apa pun** yang memberi tahu. Gantinya `pb-20` di kolom kiri, supaya poster mendarat di dalam
bingkai gelap. Hero juga diangkat jadi fungsi `HeroDrama` — dan pembungkus `relative`-nya WAJIB
ikut, sebab poster `absolute` di dalamnya akan melompat ke tempat yang salah tanpa itu.

### 🪤 Jebakan verifikasi yang terulang TIGA kali hari ini

Tes yang mencari KELAS CSS tersandung **komentar kode** yang menyebut kelas itu untuk menjelaskan
kenapa dipakai/dihindari — penjelasan yang benar terbaca sebagai pelanggaran. Sekarang ada satu
pembantu `tanpaKomentar()` di `tests/film-terkait.test.ts`. Ia sengaja memakai `split`, BUKAN
regex: pola regex komentar penuh backslash dan **tiga kali rusak** saat berkas disunting lewat
skrip di sesi ini.

### Bukti

build **sukses** · `tsc` **exit 0** · **1.746 tes hijau / 120 berkas** (+7) · dari HTML server,
kedua halaman: panel "Film Terkait" **6 judul DI DALAM** bingkai gelap dengan `lg:overflow-y-auto`;
panel "Terpopuler" **10 judul** sesudah bingkai; **NOL** judul dobel antar keduanya.

📌 Catatan verifikasi: menghitung "Terpopuler" dengan mencari teksnya salah — kata itu juga ada
sebagai chip di strip kuning kepala situs. Hitung lewat `id="panel-terpopuler"`.

---

## 2026-10-29 (ke-6) — Grid "Film Terkait" di bawah komentar DIBUANG. **BELUM DIRILIS**.

Owner: *"film terkait cukup SATU di sidebar kanan atas, yang bawah kamu hapus."*

Grid 5 poster di bawah kolom komentar dilepas dari `/drama/[id]` + `/tonton/[id]`, dan
`app/components/film/FilmTerkait.tsx` **DIHAPUS** — berkas yatim yang tak dipanggil siapa pun
terbaca seperti fitur yang masih hidup, dan itu jebakan untuk sesi berikutnya.

### ⚠️ KOREKSI terhadap catatan ke-5 di bawah — pagar anti-dobelnya sudah TIDAK BERLAKU

Catatan "(ke-5)" menjelaskan pembagian `TERKAIT_SIDEBAR + TERKAIT_GRID` (6+5) yang dipasang supaya
kolom kanan dan grid bawah tidak memajang judul yang sama. **Pembagian itu ikut dibuang**: dengan
film terkait hanya di SATU tempat, tak ada lagi yang bisa kembar. `TERKAIT_GRID` sudah tidak ada.

Yang MASIH berlaku dari catatan ke-5: seksi "Terpopuler" tetap membuang judul yang sudah tampil di
seksi "Film Terkait" di atasnya (`sudahTampil.has(d.id)`) — keduanya berada dalam SATU kolom, jadi
kembar di situ paling mencolok.

Penjaganya ikut berubah arah: tes yang dulu memeriksa "potongannya tidak beririsan" diganti tes
**"film terkait digambar di SATU tempat saja"** (`<FilmTerkait` tidak boleh muncul lagi) + tes yang
memastikan berkas komponennya benar-benar terhapus.

### Bukti

build **sukses** · `tsc` **exit 0** · **1.739 tes hijau / 120 berkas** · dari HTML server, kedua
halaman: teks "Film Terkait" muncul **tepat 1×**; kolom kanan tetap 6 + 8 judul; grid poster di
bawah komentar **sudah tidak ada**; kolom komentar & kaki situs tetap utuh.

---

## 2026-10-29 (ke-5) — Sidebar jadi DUA seksi: Film Terkait + Terpopuler. **BELUM DIRILIS**.

Owner: *"sidebar kanan jadi film terkait, terus bagian kanan bawah setelah garis kamu jadikan
terpopuler."* `SidebarPopuler` (satu seksi) diganti **`SidebarFilm`** (dua seksi bertumpuk,
masing-masing berjudul dengan garis merah pemisah).

### 🪤 Pagar ANTI-DOBEL — ini bagian yang mudah terlewat

Halaman film kini punya "Film Terkait" di DUA tempat: kolom kanan **dan** grid 5 poster di bawah
komentar. Kalau masing-masing memanggil `pilihTerkait()` sendiri, keduanya menghasilkan daftar
**SAMA PERSIS** — judul itu-itu juga dipajang dua kali di satu halaman, persis keluhan "dobel"
yang owner sampaikan 2026-09-21. Tidak ada error apa pun yang memberi tahu.

Pemecahannya: daftar dihitung **SEKALI** sebanyak `TERKAIT_SIDEBAR + TERKAIT_GRID` (6+5), lalu
dipotong — bagian paling mirip ke kolom kanan, sisanya ke grid. Dijaga tes yang menghitung
`pilihTerkait(` **harus muncul tepat 1×** per halaman.

Lapis kedua: seksi "Terpopuler" membuang judul yang sudah tampil di seksi "Film Terkait" di
ATASNYA (`sudahTampil.has(d.id)`) — satu judul muncul dua kali dalam SATU kolom jauh lebih
mencolok daripada dobel antar-seksi yang berjauhan.

### Bukti

build **sukses** · `tsc` **exit 0** · **1.739 tes hijau / 120 berkas** · dari HTML server, kedua
halaman: kolom kanan = "Film Terkait" **6 judul** + "Terpopuler" **8 judul**; grid bawah **5
petak**; **NOL** judul yang dobel antara sidebar↔grid maupun terkait↔populer.

🪤 Jebakan verifikasi (kecil, tapi berulang): pemeriksaan pertama melaporkan *"grid bawah 0 petak"*
karena mencarinya SESUDAH `</aside>` — padahal di markup grid berada di kolom KIRI, jadi ia muncul
**sebelum** `<aside>`. Angka "0" itu salah-cari, bukan grid yang hilang. **Urutan markup ≠ urutan
visual** di tata letak dua kolom.

---

## 2026-10-29 (ke-4) — Blok keterangan diganti KAKI SITUS gelap 4 kolom. **BELUM DIRILIS**.

Owner: *"bagian ini bawah kamu buat seperti image 2 biar tidak menyatu dengan yang di atas."*
Blok `TentangSitus` berlatar sama dengan badan halaman, jadi ia terbaca menyambung begitu saja.

### Yang dilakukan: MEMAKAI ULANG footer yang sudah ada, bukan membuat yang kedua

`FooterSitus` sudah hidup sejak 2026-10-10 di landing `/`, dan bentuknya **sudah persis** yang
owner tunjuk: empat kolom (Tentang · Jelajahi · Genre Populer · Disclaimer), latar `bg-zinc-950`,
judul bergaris bawah kuning. Jadi yang dibuat cuma pembungkus tipis `KakiFilm` (sepola
`KepalaFilm`) yang menyediakan daftar genre.

**Kenapa ini penting:** membuat footer kedua = dua tempat yang harus selalu sepakat dan pasti
menyimpang. Repo ini sudah TIGA KALI kena masalah itu pada KEPALA situs (logo, lalu tulisan kotak
cari dua kali — riwayatnya di `KepalaKatalog.tsx`). Jangan diulang di kaki.

`TentangSitus.tsx` **DIHAPUS**, bukan ditinggal — dua blok keterangan di satu halaman persis
keluhan "dobel" yang owner sampaikan 2026-09-21.

### Kolom pertama kini per-halaman

Mencontoh kaki situs pembanding: kolom 1 memuat keterangan **judul yang sedang dibuka**
(`Nonton <judul>` + sinopsisnya), bukan paragraf situs yang sama diulang di tiap halaman — yang
juga merugikan di mata mesin pencari. Lewat prop `tentang` yang **opsional**: tanpa prop itu
`FooterSitus` berperilaku persis seperti semula, jadi landing `/` tidak tersenggol (dijaga tes).

### 🪤 Jebakan tata letak yang hampir lolos

Footer WAJIB di LUAR grid dua kolom DAN di luar kartu putih. Di dalam salah satunya, ia ikut
menyempit mengikuti kolom isi dan kehilangan latar gelap yang membentang penuh — persis keluhan
yang membuatnya diubah. Dijaga tes yang memeriksa URUTAN (`<KakiFilm` harus muncul sesudah
`<SidebarPopuler`).

Ikut ketahuan: `pb-16` di `<main>` halaman `/tonton` menyisakan **pita abu-abu di BAWAH footer
gelap** — halaman terlihat seperti belum selesai dimuat. Dilepas; jarak isi ke footer sudah
ditangani `pb-10`/`pb-8` di kartu putihnya.

### Bukti

build **sukses** · `tsc` **exit 0** · **1.733 tes hijau / 120 berkas** · dari HTML server:
`/drama` + `/tonton` + `/` ketiganya punya `<footer>` `bg-zinc-950` dengan **4 kolom**; kolom-1
di halaman film berisi *"Nonton Sympathy for the Devil (2023)"* / *"Nonton Meg 2 The Trench"*,
sedangkan `/` tetap keterangan situs umum. Nol rujukan `TentangSitus` tersisa di kode.

---

## 2026-10-29 (ke-3) — Komentar lengkap (nama/email/website) + blok keterangan situs + sidebar 12 judul. **BELUM DIRILIS**.

Owner: *"komentarnya tambahin yang lengkap nama, email, website kasih optional juga, lalu di
bawahnya kasih seperti no 2, terus sidebar kanan film/dramanya kamu list sampai bawah."*

### 🔒 DUA titik risiko di permintaan yang kelihatannya sepele

**1. EMAIL = data pribadi.** Field `email` di `Comment` SUDAH berubah arti jadi KUNCI identitas
(`tamu:<hex>`), jadi email ketikan penonton TIDAK boleh menumpang ke sana — kalau dua orang
mengetik email yang sama, mereka saling bisa menghapus komentar satu sama lain. Dibuat field
**terpisah** `emailKontak`, dan `untukPublik()` membuang KEDUANYA sebelum balasan dikirim. Form-nya
menulis janji *"Email kamu tidak akan ditampilkan"* — janji itu hanya benar selama pagar tadi ada,
jadi dijaga tes khusus.

**2. WEBSITE = pintu XSS tersimpan + spam backlink.** Alamat diketik orang luar lalu DIGAMBAR
SEBAGAI TAUTAN. `javascript:alert(1)` yang lolos bukan bug biasa — ia tersimpan permanen di
database dan menyerang SETIAP pembaca komentar itu. Pagarnya:
- `bersihkanWebsiteTamu` (lib/tamu.ts) mengurai dengan **`new URL()`**, bukan regex — penyaring
  teks berulang kali kalah oleh `JaVaScRiPt:`, spasi di tengah skema, dsb. Hanya `http:`/`https:`
  yang lolos. Diuji 6 varian jahat.
- Digambar dengan **`rel="nofollow ugc noopener noreferrer"`** — tiap bagian menutup lubang
  berbeda; dijaga satu per satu di tes.

⚠️ **Kolom salah ketik TIDAK menolak komentarnya.** Ketiganya opsional, jadi email/website yang
bentuknya salah cukup tidak disimpan — membuang isi komentar yang sudah susah payah ditulis gara-gara
kolom pelengkap adalah pertukaran yang salah.

### Blok "Tentang DramaKu" — klaimnya SENGAJA tidak meniru contoh

Tangkapan layar owner memuat *"Streaming Lancar Tanpa Buffering"*, *"minimal resolusi 1080p"*, dan
*"semua film sudah disertai subtitle Indonesia"*. Ketiganya **tidak ditiru**: dua pertama tak bisa
dijanjikan, dan yang ketiga **BOHONG di situs ini** — diukur 2026-10-29, **24 dari 40** judul punya
subtitle. Teks kita menulis *"sebagian besar judul dilengkapi subtitle"*. Dijaga tes
"TIDAK meniru klaim yang tak bisa dibuktikan" supaya tidak masuk lagi lewat penyuntingan nanti.

📌 Kalau katalog berubah besar, **periksa ulang kalimatnya** — teks pemasaran yang basi berubah jadi
klaim palsu tanpa satu pun error yang memberi tahu.

### Sidebar 5 -> 12

"Sampai bawah" tidak bisa dibuat persis: panjang kolom kanan bergantung panjang isi di kiri, yang
beda tiap judul. 12 dipilih supaya terisi wajar tanpa jadi daftar tak berujung di HP (di sana
sidebar turun ke BAWAH isi, jadi tiap baris = gulungan tambahan).

### Bukti

build **sukses** · `tsc` **exit 0** · **1.731 tes hijau / 120 berkas** (+19 di
`tests/komentar-lengkap.test.ts`) · dari HTML server: kedua halaman film memuat ketiga kolom
opsional, centang simpan, janji privasi, blok keterangan situs, dan sidebar **12 judul**.

🪤 Jebakan kecil yang sempat kena: tes "jangan meniru klaim" awalnya memeriksa berkas MENTAH,
sehingga **komentar kode yang menjelaskan kenapa klaim itu dihindari** ikut terbaca sebagai
pelanggaran — tes merah yang menghukum dokumentasi yang benar. Diperbaiki dengan membuang komentar
sebelum memeriksa.

---

## 2026-10-29 (ke-2) — PUTARAN KEDUA: search jadi TOMBOL pop up + halaman film jadi TERANG + sidebar. **BELUM DIRILIS**.

Owner melihat preview lalu mengoreksi dua hal, disertai SS situs pembanding (REBAHIN):
*"tombol search masih terlalu besar"* dan *"ketika klik film ternyata gelap tidak bagus, ubah
seperti SS"*. Dari popup owner memilih: search **jadi tombol pop up**, halaman film **"warna +
sidebar kanan"**.

### 🪤 Kotak cari: ini keputusan KETIGA atas lebar yang sama — berhenti mengukur, ganti bentuk

448px dilepas owner 2026-09-21 ("terlalu sempit") → 576px ditolak 2026-10-29 ("masih kebesaran").
Pelajarannya: **selama kotaknya duduk di bar, lebar berapa pun salah bagi sebagian layar.**
Sekarang diganti TOMBOL ikon + lapisan pop up (`modeTombol` di `SearchBar.tsx`) — tidak memakan
ruang sama sekali, jadi pertanyaannya hilang, bukan dijawab lagi. ⚠️ SENGAJA **mati di
`/discover`**: itu halaman HASIL pencarian, kotaknya wajib terlihat terus. Batas jujur: lapisannya
dibuka JavaScript, jadi sebelum JS aktif tombol itu diam.

### Halaman film TERANG

`/drama/[id]` + `/tonton/[id]`: `bg-zinc-100` (menimpa `bg-black` dari layout), isi utama kartu
putih, dua kolom + `SidebarPopuler` ("Paling Banyak Ditonton", urut `sortCatalog(…,"populer")` —
fungsi yang sudah ada, bukan logika baru). Tema dioper lewat prop `terang` ke 6 komponen,
**semuanya default `false`** — WAJIB, sebab `Comments` & `RatingStars` juga dipakai `FeedPlayer`
dan `CommentsDrawer`, dua layar pemutar yang harus tetap gelap. `/` dan `/beranda` **tetap gelap**
(owner tak memintanya berubah; diverifikasi masih `bg-black`).

### 🔴 JEBAKAN BUILD yang hampir membuat laporan SALAH — WAJIB dibaca sesi berikutnya

Sesudah build + `next start`, `/drama` tampil versi BARU tapi `/tonton` dan `/` masih versi LAMA.
Sumber benar, tes hijau, `tsc` exit 0 — tapi yang dilayani ke browser kode lama.

**Sebabnya: `rm -rf .next` GAGAL DIAM-DIAM selama server lama masih hidup.** Di Windows berkas yang
dipegang proses lain tak bisa dihapus, dan `rm -rf` TIDAK mengeluh. Build berikutnya menulis
sebagian, sehingga halaman yang **di-prerender saat build** (`○ Static` / `● SSG` — `/` dan
`/tonton/[id]`) tetap memakai berkas lama. `/drama/[id]` lolos justru karena dibangun **on-demand**
(`generateStaticParams` memulangkan daftar kosong).

**Aturan baru:** matikan server lewat PID → buktikan port kosong → `rm -rf .next` → **buktikan
foldernya benar-benar hilang** (`if [ -d .next ]`) → baru build. Jangan percaya `rm -rf` berhasil
hanya karena tak ada error. Pola yang sama dengan dua jebakan lama di berkas ini: *"TaskStop tidak
mematikan server npx"* dan *"`Stop-Process` gagal, `-ErrorAction SilentlyContinue`
menyembunyikannya"* — **perintah pembersih yang gagal tanpa suara.**

### Putaran ketiga (koreksi kecil owner, hari yang sama)

Owner: *"sudah bagus tapi kecil kali, bisa besar sedikit, dan backgroundnya jangan blur kali
soalnya bikin sakit mata."* Lapisan cari diperbesar (panel 576 -> **672px**, kotak `h-9` -> `h-12`,
teks `text-sm` -> `text-base`) dan latarnya **`backdrop-blur-sm` DIBUANG** + gelapnya 80% -> 55%.

⚠️ Ukuran kotak jadi **parameter** `formCari(kelas, besar)`, bukan diubah langsung: kotak yang sama
dipakai bar `/discover` yang masih mode biasa — menaikkan tingginya di sana akan meninggikan
SELURUH kepala situs halaman itu. Dijaga tes "kotak di lapisan LEBIH BESAR daripada kotak di bar".

🪤 **Jebakan verifikasi yang terulang:** memeriksa kelas CSS hasil build lewat `node -e` sempat
melaporkan *"bg-black/55 TIDAK ADA — latar bisa transparan!"*, padahal `bg-black/95` milik TopNav
yang jelas bekerja di produksi juga ikut "tidak ada". Penyebabnya **backslash termakan lapisan
shell** sehingga pola escape-nya salah — bukan CSS-nya. Pola yang sama sudah muncul dua kali di
sesi ini (sekali saat menulis regex ke `lib/tamu.ts`). **Kalau sebuah pemeriksaan melaporkan
sesuatu yang sudah terbukti jalan di produksi ikut rusak, curigai ALATNYA dulu, bukan kodenya.**

### Bukti putaran kedua

build **sukses** (sesudah `.next` DIBUKTIKAN terhapus) · `tsc` **exit 0** · **1.697 tes hijau /
118 berkas** (+13 baru di `tests/cari-popup-dan-film-terang.test.ts`) · dari HTML server: keempat
halaman memuat **tombol cari**, **nol** kotak cari di bar · `/drama`+`/tonton` `bg-zinc-100` dengan
`<aside>` sidebar · `/`+`/beranda` **tetap** `bg-black` tanpa sidebar.

---

## 2026-10-29 — Tiga arahan Kang Dedi: kotak cari, login penonton, kepala halaman film. SELESAI, **BELUM DIRILIS**.

Owner meneruskan SS arahan Kang Dedi: (1) *"searchnya kelebaran"* · (2) *"hapus fitur login/daftar,
orang lain tinggal nonton gratis"* · (3) *"halaman FILM header + sidebar-nya berbeda dengan Home —
Home pink+kuning+putih, halaman nonton DARK"*. Owner: butir 2 **khusus viewer**, dan *"cuma login
dan daftar aja yang dihapus, sisanya biarkan saja jadi viewer masih bisa kasih rating komen."*

### 🔴 Jawaban owner butir 2 TIDAK BISA jalan apa adanya — dan itu yang paling penting di sini

*"Sisanya biarkan saja"* terdengar seperti nol pekerjaan tambahan. Kenyataannya POST komentar
(`app/api/comments/route.ts`) dan POST rating (`app/api/ratings/route.ts`) **menolak 401 tanpa sesi
login**. Hapus login lalu biarkan sisanya = **komentar & bintang mati total untuk semua orang**,
dan matinya SENYAP — 401 itu jawaban yang sah, tak ada error di sisi kita; yang tahu cuma penonton
yang mencoba. Karena maksud owner jelas, keduanya dibuat **bisa dipakai tanpa akun** lewat identitas
tamu (`lib/tamu.ts` — cookie HttpOnly bertanda tangan HMAC, nomor acak, bukan identitas orang).

### ⚠️ BATAS JUJUR yang owner perlu tahu

Rating kini berarti **"satu BROWSER satu suara"**, bukan satu ORANG satu suara: hapus cookie /
jendela samaran = bisa menilai lagi. Lebih longgar daripada sebelumnya. Karena itu rating penonton
**tetap DILARANG** jadi structured data Google — `lib/structured-data.ts` memakai rating IMDb asli,
jangan ditukar. Menutupnya kembali = nyalakan `AKUN_PENONTON_ENABLED`; jalur sesi lama masih utuh
dan DIDAHULUKAN oleh `identitasInteraksi()`.

### 🔒 Temuan sampingan yang ikut ditutup: email penonton bocor ke semua pengunjung

`GET /api/comments` memulangkan baris komentar apa adanya — **alamat email tiap penulis ikut
terkirim ke browser semua orang**, terbaca dari panel jaringan tanpa alat khusus. Ditutup lewat
`untukPublik()`; penggantinya penanda `milikku` yang diputuskan server (browser memang TIDAK bisa
tahu sendiri — cookie tamunya `httpOnly`). Bukan bagian permintaan Kang Dedi; ditemukan saat membaca
route yang memang harus diubah.

### Yang TIDAK ikut longgar (sengaja)

`resolveUserEmail` di `lib/session.ts` **tidak disentuh sama sekali** — koin, paywall, kode
pemulihan, daftar admin tetap menuntut sesi bertanda tangan sungguhan. Identitas tamu dipakai
**hanya** komentar & rating. Anti-CSRF + rate-limit tetap. Tamu tak bisa dapat lencana admin, tak
bisa hapus komentar orang lain (403). `/login` TETAP HIDUP — itu pintu admin satu-satunya.

### Kepala halaman film (butir 3)

`/drama/[id]`, `/film`, `/katalog`, `/tonton/[id]` kini memakai **komponen kepala yang SAMA** dengan
`/beranda` (`KepalaFilm` → `KepalaBeranda`), bukan salinan — supaya tak bisa menyimpang lagi.
`/admin` sengaja TETAP navbar hitam (halaman kerja), layar pemutar `/watch` & `/feed` tidak disentuh
(kepala situs akan menutupi video).

### 🪤 Kotak cari: ini putaran KEDUA, jangan diputar ketiga kalinya tanpa sadar

2026-09-21 owner MELEPAS batas 448px ("berhenti di tengah"); 2026-10-29 Kang Dedi "kelebaran".
Sekarang 576px (`md:max-w-xl`) — di tengah-tengah dua keluhan yang sudah sama-sama ditolak.
Riwayatnya ditulis di komentar `SearchBar.tsx`.

### Bukti

build **sukses** · `tsc` **exit 0** · **1.684 tes hijau** (+42 baru, 117 berkas) · kepala
`/drama`+`/film`+`/katalog` **IDENTIK byte-per-byte** dengan `/beranda` (id Radix dinormalkan) ·
navbar hitam **nol** di keempat halaman · tautan `/login`·`/daftar` di halaman penonton **nol** ·
end-to-end: komentar tanpa akun **200**, bintang **200**, 3× nilai tetap `count:1`, tamu lain hapus
komentar orang **403**.

⚠️ Uji tulis **sengaja TIDAK** dijalankan lewat `.env.local` — env itu menunjuk **Supabase
PRODUKSI** dengan `service_role`, jadi komentar uji akan mengotori data penonton sungguhan. Dipakai
server kedua `ALLOW_FILE_MODE=1`; `data/` dipulihkan sesudahnya (`git status -- data/` bersih).

### Rincian + cara membalikkan

`docs/lintasai/rencana/2026-10-29-arahan-kang-dedi-search-login-kepala-film.md` — termasuk
pemeriksaan terhadap rak `skills/auth/SKILL.md` dan satu batas jujur session-fixation.

---

## 2026-10-28 (ke-3) — /beranda DISAMAKAN dengan landing page + kaki situs dibuang. DIRILIS `bd12977`, downtime nol.

Owner: *"aku mau tampilan beranda sama dengan tampilan di landing page, begitu selesai kamu
tunjukan hasilnya dulu biar ku cek."* Dari popup, owner memilih: baris **"Lanjut Menonton" TETAP**
di atas; dua baris personal lain ("Karena kamu menonton", "Trending di <genre>") ikut hilang.

### Kenapa kedua halaman ini bisa beda tanpa ada yang sadar

`/` adalah halaman untuk yang **belum login**; begitu login, `RedirectIfAuthed` melempar penonton
ke `/beranda`. Jadi owner tak pernah melihat `/` kecuali logout — dan kedua halaman merakit
susunannya **sendiri-sendiri**, lalu menyimpang pelan-pelan.

**Sekarang keduanya memakai komponen yang SAMA** (`app/components/beranda/BadanKatalog.tsx`),
bukan susunan yang disalin — supaya tak bisa menyimpang lagi. Yang boleh berbeda cuma dioper
lewat prop: isi slot atas, dan `basePath` tab.

### Bukti (gerbang §6 + situs dijalankan lokal)

build **sukses** · `tsc` **exit 0** · **1.642 tes hijau** (+3 baru) · judul seksi `/` dan
`/beranda` **identik** · tab `/beranda` menunjuk `/beranda?tab=…`, **0** yang menunjuk `/` ·
baris kategori lama **0** · kepala situs (logo · kotak cari · menu · strip genre) **ada di
keduanya**.

### 🔴 REGRESI yang nyaris lolos — ditangkap GAMBAR, bukan angka

Melepas `CatalogBrowser` ikut menghapus **seluruh kepala situs `/beranda`** (logo, kotak cari,
menu, strip genre) — karena bar itu lahir **di dalam** komponen grid, tak punya rumah sendiri.
**Nol tanda bahaya:** halaman tetap 200, build sukses, tsc 0, 1.639 tes hijau, judul seksi semua
cocok. Ketahuan hanya karena tangkapan layarnya benar-benar dilihat.

**Aturan:** untuk perubahan TAMPILAN, status 200 + tes hijau BUKAN bukti. Yang membuktikan adalah
halaman yang digambar. Sudah diperbaiki (`KepalaBeranda.tsx`) + dipasangi penjaga di
`tests/kepala-situs.test.ts` — berkas yang sudah menyatakan aturannya tapi tak pernah memeriksa
pemasangannya.

### Putaran kedua (umpan balik owner, hari yang sama)

- **Kaki situs DIBUANG dari `/beranda`** (owner: "bagian bawah kamu hapus") lewat prop
  `denganKaki={false}`. **Masih ada di landing `/`** — tidak diminta dilepas dari sana.
- **"Kenapa ada Masuk, harusnya Keluar" — PREMIS KELIRU, bukan bug.** Owner melihatnya di
  PRATINJAU LOKAL, dan di `localhost` ia memang belum login (sesi disimpan browser
  per-alamat-situs, jadi login produksi tidak terbawa). Dibuktikan dengan membuka menunya di
  browser sungguhan: **belum login** → `Beranda · Masuk · Daftar`; **sudah login** →
  `Beranda · "Masuk sebagai Mas radenbagus89" · Keluar`. Logikanya sudah benar sejak lama di
  `app/components/beranda/KepalaKatalog.tsx` dan tidak disentuh perubahan ini.
  💡 Hal yang sama berlaku untuk **"Lanjut Menonton"**: tak akan muncul di localhost.

### 🔴 INSIDEN 2026-10-28 — perintah browser otomatis masuk ke BROWSER PENYEWA LAIN

Sesi ini menjalankan Chrome dengan `--remote-debugging-port=9222`. **Port itu sudah dipakai
Chrome milik penyewa lain** (mulai 10:45:55, ±45 menit lebih awal), jadi Chrome kita gagal
mengikatnya dan seluruh perintah mendarat di browser orang lain: 4 tab dibuka, diarahkan ke
`localhost:3999`, diklik, dipotret. **Sudah dibereskan persis sebatas yang dibuat** — 4 tab itu
ditutup, `localStorage` yang ditulis dihapus, 1 tab miliknya tidak disentuh, isi tab lain tidak
dibaca.

**Aturan baru (mesin ini dipakai ±84 penyewa — `127.0.0.1` BUKAN milik kita sendiri):**
1. **Jangan pakai port debug tetap.** Pakai port acak, lalu **buktikan** yang menjawab adalah
   proses kita (cocokkan PID pemilik port dengan PID yang baru dijalankan) SEBELUM mengirim
   perintah apa pun.
2. **Server pratinjau wajib `next start -H 127.0.0.1`** — bawaan Next mengikat `0.0.0.0`,
   artinya penyewa lain bisa membukanya. Sudah diperbaiki di sesi ini.

🔒 **Tambahan untuk laporan ke penyedia jasa (butir 1 di "Yang tersisa"):** ada penyewa yang
menjalankan Chrome dengan DevTools terbuka di `127.0.0.1:9222`. Di mesin bersama, **penyewa mana
pun bisa mengendalikan browser itu** — tab, cookie, sesi login. Kelemahan milik penyewa tersebut,
tapi memperkuat kesimpulan bahwa mesin ini tidak layak untuk pekerjaan yang menyentuh kredensial.

### Yang ikut berubah & perlu owner setujui

- Baris kategori `/beranda` (**Drama Terbaru/Action/Romance/Tycoon**, **Paling Banyak Ditonton**)
  dan penomoran halamannya **hilang** — wajib, kalau tidak daftar yang sama muncul dua kali
  (keluhan lama "ada 2 rekomendasi"). Genre tetap dicapai dari strip kuning, menu atas, FILTER.
- Dua baris personal (**"Karena kamu menonton"**, **"Trending di <genre>"**) dan **Favorit Saya**
  hilang; **Lanjut Menonton** tetap.
- ~~`/beranda` kini punya kaki situs~~ → **DIBATALKAN atas permintaan owner**, lihat putaran kedua di atas.
- Kotak cari di `/beranda` kini **melempar ke `/discover`**, tidak lagi menyaring di tempat —
  grid yang dulu disaringnya sudah tidak ada.
- `CatalogBrowser` jadi **tak terpakai**, tapi **sengaja belum dihapus** sampai owner setuju.

### ✅ DIRILIS `bd12977` — bukti diukur dari LUAR, sebelum vs sesudah

Dual push tuntas `0bdac92..bd12977` (`origin` **dan** `dramaku`, selisih 0/0). Tayang pada cek
ke-9 (~1,5 menit); **downtime NOL** — nol cek `/api/health` yang gagal selama build.

| Diukur di produksi | SEBELUM | SESUDAH |
|---|---|---|
| Judul seksi `/beranda` | Film Terbaru · **Drama Terbaru · Paling Banyak Ditonton · Drama Action · Drama Romance · Drama Tycoon** | **identik dengan `/`**: Film Terbaru · Series Terbaru · Series Unggulan · Series Update · Terpopuler · Rekomendasi · 2025 |
| Tujuan klik tab `/beranda` | `/katalog?tab=…` (menu) | **`/beranda?tab=…`** — 0 yang menunjuk `/` |
| Kaki situs di `/beranda` | 0 | **0** (dibuang sesuai permintaan owner) |
| Kaki situs di `/` | ada | **tetap ada** |
| Kepala `/beranda` (kotak cari · logo · menu · strip genre) | ada | **ada** — regresi yang sempat terjadi tidak ikut tayang |
| Baris kategori lama di `/beranda` | ada | **0** |
| Chunk `/beranda` vs build lokal `bd12977` | — | **15/15 cocok**; chunk badan katalog **identik byte-per-byte** (md5 sama, 26024 byte) |
| 12 halaman penonton + `/admin` | — | semua **200** |
| `/api/dramas` | 33477 byte | **33477 byte — identik** |
| `/api/health` | `sumberData:"database"` | **sama** |

**Nol regresi pada dua rilis sebelumnya** (diperiksa khusus): `/api/coins` & `/api/ads` tetap
**404**, webhook Midtrans tetap **403** (hidup), jejak kata koin/iklan di HTML `/beranda` **0**,
ep4 premium tanpa login **200**, alamat `.mp4` di HTML `/feed` **0**, alamat video tetap
bertanda tangan (`expires` · `issued` · `signature`).

📌 **Dua angka yang sempat terlihat seperti sisa, ternyata BENAR:**
- 5 tautan `/katalog?tab=…` di `/beranda` = tombol **"SEMUA"** di ujung tiap baris seksi
  (landing page punya 8 yang sama). Bukan deret tab.
- 1 teks **"Paling Banyak Ditonton"** = item di dalam dropdown **Populer** pada bar atas —
  ada di **kedua** halaman (1 : 1). Bukan sisa baris kategori.
  **Keduanya diperiksa dengan membandingkan ke landing page, bukan diasumsikan.**

### Tangkapan layar arsip

**`D:\Users\user18\pratinjau-beranda`** (di luar repo): `1-SEBELUM-beranda-produksi.png` ·
`2-SESUDAH-beranda-baru.png` · `3-ACUAN-landing-page.png` · `5-MENU-saat-BELUM-login.png` ·
`6-MENU-saat-SUDAH-login.png`.

### Utang yang masih terbuka

`CatalogBrowser` kini **tak dipakai halaman mana pun** (anak-anaknya masih dipakai `/discover`,
`/film`, `/katalog`, jadi aman). Sengaja belum dihapus. Hapus hanya kalau owner sudah yakin
tak mau kembali ke bentuk lama — sesudah itu `NomorHalaman` di dalamnya ikut perlu dicek.

---

## 2026-10-28 (ke-2) — KOIN & IKLAN DIJEDA lewat saklar. DIRILIS `c5bdb54`, downtime nol. Nol berkas dihapus.

Permintaan owner: *"koin kita pending saja, semua fitur yang berhubungan dengan koin & iklan
kamu hapus dan kamu simpan filenya jadi sewaktu waktu mau di pakai lagi bisa kita aktifkan
kembali."* Dari 2 pilihan yang disajikan, owner memilih **saklar mati** (berkas tetap di
tempatnya) dan **semua iklan ikut dimatikan** — termasuk banner sponsor yang penghasilannya
terpisah dari koin.

### ⭐ CARA MENYALAKANNYA KEMBALI — satu berkas

`lib/saklar-fitur.ts` berisi **2 konstanta**: `PAYWALL_ENABLED` dan `ADS_ENABLED`. Ubah `false`
→ `true` (boleh salah satu saja), perbarui tripwire di `tests/jeda-koin-iklan.test.ts` (tes
pertama — ia SENGAJA merah saat saklar menyala), jalankan gerbang §6, push.
**Nol migration SQL, nol env baru, nol berkas yang harus dikembalikan.**
Rencana + daftar periksa lengkap: `docs/lintasai/rencana/2026-10-28-jeda-koin-dan-iklan.md`.

### Yang dimatikan (15 titik)

**Koin:** chip saldo di header & bar cari · toko koin di `/profile` · layar "episode terkunci" ·
menu "Premium / Koin" di profil · chip 🪙 PREMIUM di halaman detail drama · chip filter
"Pakai Koin" di halaman depan · 7 route `/api/coins/*` · panggilan dompet di pemutar.
**Iklan:** banner sponsor di `/drama/[id]` & `/profile` · modal "tonton iklan dapat koin" ·
`/api/ads` + `/api/ads/event` · panel pengatur iklan di `/admin` + menunya di sidebar ·
`/api/admin/ads`.

### Bukti — situs DIJALANKAN, bukan cuma dibaca

Gerbang §6: `rm -rf .next` → build **sukses** → `tsc` **exit 0** → **1.636 tes hijau** (116
berkas; 1.630 → −2 tripwire yang dipindah → +8 tes baru).

| Diukur pada `next start` lokal | Hasil |
|---|---|
| 10 route koin & iklan | semua **404** + pesan sebab (`"Fitur koin sedang tidak aktif."`) |
| `/api/coins/webhook` (Midtrans) | **403** — HIDUP, sengaja tidak digerbang |
| 18 halaman penonton + `/admin` | **NOL** jejak kata koin/iklan/PREMIUM/saldo/top-up/AdSense di ke-18. Status: 15 × **200** · `/tonton/<drama>` **404** (itu rute FILM, bukan drama) · 2 × `/watch/...` **307** (pengalihan ke `/feed`, perilaku lama) |
| `/api/video-url` ep 1·3·4·20·99 tanpa login | **200** — paywall benar-benar terbuka |
| Alamat `.mp4` di HTML `/feed` | tetap **0** (pagar Tahap A utuh) |
| Katalog lokal | **33477 byte** — sama seperti produksi |
| Uji balik: saklar dinyalakan sementara | **7 dari 8** tes jeda langsung MERAH |

Uji balik itu sekaligus bukti **menyalakan kembali benar-benar bekerja**: route melayani lagi,
komponen menggambar lagi, tanpa satu pun berkas dipindahkan.

### 🔴 AKIBAT yang owner perlu tahu

- **Episode 4 ke atas dari 13 drama premium kini GRATIS untuk semua orang.** Konsekuensi
  langsung: tanpa koin tak ada cara membuka episode, jadi paywall ikut dilepas — kalau tidak,
  penonton menabrak dinding mati. **Pemasukan koin & iklan berhenti** selama dijeda.
- **Database NOL disentuh.** Saldo, episode yang sudah dibeli, riwayat transaksi, daftar iklan —
  semua utuh. Itulah yang membuat penyalaan kembali utuh juga.
- **Pagar keamanan video tidak ikut lepas.** `lib/video-signature.ts` dan
  `app/api/video-url/route.ts` **tidak tersentuh**; yang berubah hanya SIAPA yang berhak.
- 💡 **Kalau ingin memastikan nol uang masuk:** hapus `MIDTRANS_SERVER_KEY` di panel Railway.
  Top-up sudah ditutup di route, jadi tak ada pembayaran BARU yang bisa dimulai — ini hanya
  lapis kedua. Webhook sengaja dibiarkan hidup supaya pembayaran yang sudah berjalan (kalau ada)
  tidak hilang.

### 🪤 Pelajaran: peta dari `grep` MELEWATKAN satu tombol yang terlihat

Pemetaan awal menyimpulkan filter `?akses=koin` "tidak punya tombol di layar" — **salah**. Chip
**"Pakai Koin"** ada di menu "+ More" halaman depan (`lib/nav-katalog.ts:213`); berkasnya muncul
di hasil grep awal tapi diklasifikasikan **tanpa dibuka**. Yang menangkapnya: memindai HTML yang
benar-benar dikirim situs yang berjalan — `/` membalas 2 jejak sementara 17 halaman lain nol.

**Aturan:** untuk fitur yang "dimatikan", daftar dari `grep` adalah titik-mulai, **bukan bukti**.
Pemanggil yang terlewat tidak menimbulkan error apa pun — halamannya tetap 200, build tetap
hijau, dan yang bocor baru terlihat kalau ada orang membukanya.

💡 Dua tripwire lama yang berbunyi *"paywall sedang menyala"* (`tests/coins.test.ts`,
`tests/download-button.test.ts`) bekerja persis seperti maksudnya: langsung merah begitu saklar
dimatikan. Keduanya **dibalik, bukan dihapus** → pindah ke `tests/jeda-koin-iklan.test.ts`.

### ✅ DIRILIS `c5bdb54` — bukti diukur dari LUAR, sebelum vs sesudah

Dual push tuntas `97fd5f1..c5bdb54` (`origin` **dan** `dramaku`, selisih 0/0). Kode baru tayang
pada cek ke-7 (~1 menit); **downtime NOL** — `/api/health` menjawab 200 pada SELURUH cek selama
build (25 cek beruntun + 7 cek pemantau, nol kegagalan).

| Diukur di produksi | SEBELUM rilis | SESUDAH rilis |
|---|---|---|
| `/api/coins` · `/api/coins/history` | **200** | **404** + `"Fitur koin sedang tidak aktif."` |
| `/api/ads` | **200** | **404** + `"Fitur iklan sedang tidak aktif."` |
| 7 route POST koin & iklan + `/api/admin/ads` | melayani | **404** semua |
| `/api/coins/webhook` (Midtrans) | 403 | **403** — HIDUP, sengaja tidak digerbang |
| Jejak kata koin/iklan di HTML `/` | **2** (chip "Pakai Koin") | **0** |
| 15 halaman penonton + `/admin` | — | **200** semua, **NOL** jejak kata koin/iklan/PREMIUM/saldo/top-up/AdSense |
| `/api/video-url` ep4 tanpa login | **401** | **200** — paywall terbuka sesuai keputusan |
| `/api/video-url` ep1·3·20·99 | — | **200** |
| `/api/dramas` | 33477 byte | **33477 byte — identik** |
| `/api/health` | `sumberData:"database"` | **sama** |
| Alamat `.mp4` di HTML `/feed` | 0 | **0** — pagar Tahap A utuh |
| Alamat video dari server | bertanda tangan | **tetap** (`expires` · `issued` · `signature`) |
| Alamat bertanda tangan ke tunnel | 206 | **206 `video/mp4`** |
| Alamat POLOS ke tunnel (Tahap B) | 403 | **403** |
| Chunk halaman depan vs build lokal `c5bdb54` | — | **15/15 cocok**; chunk menu katalog **identik byte-per-byte** (md5 sama, 38273 byte) |

📌 **Satu hal yang TIDAK ikut hilang, dan itu memang disengaja:** teks seperti `"Pakai Koin"`
masih ADA di dalam berkas JS yang terkirim ke browser (terukur: 1×). Itu konsekuensi cara saklar
yang dipilih owner — saklar menghentikan fitur **dijalankan**, bukan menghapusnya dari bundle.
Yang menentukan bagi penonton: ia **tidak pernah digambar** (HTML `/` turun 2 jejak → 0). Kalau
suatu saat owner ingin teksnya benar-benar keluar dari bundle, itu pilihan "pindahkan berkas ke
arsip" yang ditolak hari ini karena jauh lebih besar & lebih berisiko.

💡 **Saksi independen "kode baru tayang" di rilis ini BUKAN hitungan kata di bundle** (angkanya
justru tetap 1, karena kodenya memang masih ada) — melainkan **perubahan perilaku sebelum/sesudah**
yang terukur: `/api/coins` 200 → 404 dan HTML `/` 2 jejak → 0. Untuk rilis yang mematikan fitur
lewat saklar, perilakulah saksinya, bukan isi bundle.

### Yang perlu owner coba sendiri

Buka drama premium → **episode 4 langsung bisa diputar tanpa diminta koin**, dan halaman profil
**tidak lagi punya** bagian koin maupun iklan. Drama premium yang sudah diverifikasi:
`diremehkan-saat-latihan-pedang-ternyata-dewa-abadi` ·
`mereka-menganggapku-biasa-ternyata-aku-penyelamat-negeri` ·
`pria-nakal-menembus-waktu-menguasai-harem-kaisar`.

**Jalan mundur kalau ternyata tak diinginkan:** ubah `false` → `true` di `lib/saklar-fitur.ts`
+ perbarui tripwire di `tests/jeda-koin-iklan.test.ts`, atau di panel Railway pilih deployment
`97fd5f1` lalu Redeploy.

---

## 2026-10-28 — CACAT BELI-LALU-TONTON DITEMUKAN OLEH TES, BUKAN OLEH PENONTON. DIRILIS `7efa591`, downtime nol.

Risiko yang ditulis terbuka di berkas ini sejak 27 Oktober akhirnya **diukur**, dan hasilnya:
**mekanismenya tidak lengkap.** Yang dikira sudah ada ternyata hanya separuh rantai.

### Apa yang rusak, dalam satu kalimat

Sesudah koin terpotong, pemutar **meminta** alamat video baru dengan benar — tapi begitu alamat
itu tiba, **nol** perintah putar menyusul. Satu-satunya `play()` terjadi **lebih dulu**, saat
elemen `<video>` masih tanpa alamat sama sekali.

### Kenapa bisa lolos review 27 Oktober

Penutupan kebocoran memindahkan alamat video keluar dari HTML — benar dan tetap benar. Yang tak
terpikir: akibatnya `<video>` **mulai hidup tanpa `src`**, dan alamatnya datang **belakangan**
(jawaban `fetch`). Sementara itu efek pemutaran di `app/components/FeedPlayer.tsx` dipicu
`active`/`isLocked` yang berubah **sinkron**. Di jalur beli, keduanya tak pernah bertemu:

| Urutan nyata sesudah tombol "Buka" ditekan | Akibat |
|---|---|
| koin terpotong → `unlocked` berubah | paywall hilang, `isLocked` jadi false |
| efek pemutaran jalan (sinkron) → `play()` | elemen **belum punya alamat** — nol byte dimuat |
| `/api/video-url` dijawab → alamat terpasang | **tak ada** yang menyuruh video jalan lagi |

### Perbaikannya: satu efek "pemulai pemutaran"

Dipasang di akarnya (komponen bersama, bukan tambalan per-halaman): begitu alamat episode
**aktif** terpasang dan episodenya tidak terkunci, pemutaran dimulai. Ber-pembukuan per kunci
`ep|resolusi` supaya **satu alamat hanya dimulai sekali** — tanpa itu, render ulang berikutnya
akan merebut kembali kendali dari penonton yang baru menjeda sendiri. Tombol "Coba lagi" ikut
melepas pembukuan itu, kalau tidak ia akan dapat alamat baru tapi tak pernah disuruh jalan.

### Bukti

- `tests/beli-lalu-tonton.test.ts` — **4 tes mount sungguhan** (react-dom/client + `act`),
  **MERAH sebelum perbaikan, hijau sesudahnya**. Yang dikunci: (1) sebelum dibeli paywall tampil
  & episodenya **tidak punya alamat**; (2) sesudah dibeli alamat diminta **ULANG** lalu terpasang
  & paywall hilang; (3) `play()` terjadi saat alamatnya **sudah ada**; (4) hal yang sama untuk
  episode **gratis**.
- Gerbang §6 penuh: `rm -rf .next` → build **sukses** → `tsc` **exit 0** → **1.630 tes hijau**
  (dari 1.626; +4 baru, nol yang pecah).
- Cacatnya **sedang tayang**: produksi menjalankan kode pasca-Tahap A (`/api/video-url` hidup,
  membalas `400 {"error":"Parameter tidak valid."}` tanpa parameter), dan kode di `5165f22`
  punya `srcMap` tapi belum punya pemulai pemutaran.

### ⚠️ BATAS JUJUR — jangan dicatat lebih kuat dari ini

Yang terbukti: **kode kita** tidak pernah mengirim perintah putar sesudah alamatnya tiba.
Yang **TIDAK** bisa diuji di sini: apakah browser sungguhan tetap memutar sendiri lewat jalur
"`play()` dulu, `src` menyusul" — spesifikasi HTML memang mengizinkannya, dan bisa jadi
penonton selama ini tak pernah terganggu. Tanpa browser otomatis (project ini tak punya
Playwright), itu tak bisa dibuktikan dari sini. Jadi perbaikan ini menghapus **ketergantungan**
pada perilaku halus itu, dan belum tentu menyembuhkan gejala yang terlihat.
Satu jalur yang **pasti** rusak sebelum ini: tombol **"Coba lagi"** — di situ `v.load()`
dipanggil eksplisit, dan menurut spesifikasi HTML `load()` **menyetel `paused` jadi true** +
menolak janji `play()` yang menggantung, jadi alamat baru mendarat di elemen yang sudah dijeda.

### ✅ DIRILIS — bukti diukur dari LUAR sesudah tayang

Dual push tuntas `a1d0af7..7efa591` (`origin` **dan** `dramaku`, selisih 0/0).

| Diukur | Hasil |
|---|---|
| Chunk pemutar yang dilayani produksi vs build lokal dari commit ini | **identik byte-per-byte** (md5 sama, 30864 byte) |
| Jumlah `.play()` di bundle yang dilayani | **4** — cocok kode baru (lama: **3**) |
| 9 halaman penonton (`/` `/beranda` `/login` `/daftar` `/profile` `/katalog` `/film` `/feed/<id>` `/drama/<id>`) | semua **200** |
| `/api/dramas` | **33477 byte · 40 drama** — identik dengan sebelum rilis |
| `/api/health` | `sumberData:"database"` — bukan cadangan |
| `/api/video-url` ep1 & ep3 (jatah gratis, tanpa cookie) | **200** + alamat bertanda tangan |
| `/api/video-url` ep4 & ep20 tanpa login | **401, nol alamat** |
| `/api/teaser` & `/api/download` | tetap **307 · 0 byte** |
| Alamat `.mp4` di HTML `/feed` | **0** |
| Alamat bertanda tangan ke tunnel | **206 `video/mp4`** |
| Alamat POLOS ke tunnel (Tahap B) | **403** |

📌 **Dua catatan pengukuran dari rilis ini, keduanya hampir menyesatkan:**

- **Satu `500` transien** terbaca di `/feed/meg-2-the-trench` tepat saat Railway menukar
  container. Diperiksa ulang beberapa detik kemudian: **200**, dan 3 drama lain juga 200.
  Bukan cacat — tapi jangan ambil baseline saat build sedang berjalan: baseline `/feed`
  pertama sesi ini ternyata terambil dari **halaman error** (14916 byte, 15 chunk palsu).
- **Sidik jari chunk HANYA sah di halaman yang MEMUAT komponen yang berubah.** `/beranda`
  memberi **16 chunk yang sama persis** sebelum & sesudah rilis — dan itu BENAR, halaman itu
  tak memuat pemutar. Kalau rilis dinilai dari situ, kesimpulannya "deploy tak tayang"
  padahal tayang. Ukur di `/feed/<id>`.

### Yang masih ditunggu dari owner

1. **Uji browser** — ini yang membuktikan ke penonton, bukan ke mesin:
   buka drama ber-`premium: true` → episode 4 → tekan **Buka • 8 koin** → videonya harus
   **jalan sendiri, tanpa menyentuh apa pun dan tanpa muat ulang halaman**.
   ✅ Tiga drama premium yang sudah DIVERIFIKASI `premium === true` + cukup episode hari ini:
   `diremehkan-saat-latihan-pedang-ternyata-dewa-abadi` (49 ep) ·
   `mereka-menganggapku-biasa-ternyata-aku-penyelamat-negeri` (49 ep) ·
   `pria-nakal-menembus-waktu-menguasai-harem-kaisar` (56 ep).
   ⚠️ Kalau memilih sendiri, saring dengan `premium -eq $true`, **jangan** truthiness — jebakan
   27 Okt yang membuat owner sempat menguji dengan drama yang ternyata gratis
   (katalog hari ini: 40 drama, **13** premium).

---

## 2026-10-27 (ke-3) — TAHAP B SELESAI: tunnel MENOLAK alamat video tanpa tanda tangan. Kebocoran paywall tertutup PENUH.

**Alamat video yang sudah terlanjur beredar sekarang MATI.** Diukur dari luar sesudah dipasang:

| Diukur | Hasil |
|---|---|
| Alamat polos (yang dicuri orang) | **403** |
| Alamat polos episode lain | **403** |
| Alamat bertanda tangan dari situs | **200** |
| ep 1 & 3 (jatah gratis) drama premium | **200** |
| ep 4 & ep 20 terkunci tanpa login | **401** |
| HTML halaman premium | **0** alamat `.mp4`, **0** sebutan tunnel |
| `/api/teaser` · `/api/download` · `/feed` · `/beranda` · `/` | semua **200** |
| Katalog | 33477 byte · 40 drama (tak berubah) |

Owner memverifikasi di browser: video **bisa diputar**. Rantai akhirnya:
Caddy `forward_auth` → `hardlink-agent.js` `/_verify` → HMAC-SHA256 + masa berlaku 6 jam.

### 🔑 Cara memasang ulang (atau di mesin lain): SATU perintah

```powershell
.\pasang-tanda-tangan.ps1 -Kunci "<kunci>"     # memeriksa dulu, baru mengubah
.\pasang-tanda-tangan.ps1 -Matikan             # saklar darurat
```

`pc-backup-agent/pasang-tanda-tangan.ps1` mengambil alamat bertanda tangan ASLI dari situs
yang sedang tayang, menghitung ulang dengan kunci yang diberikan, dan **berhenti tanpa
mengubah apa pun kalau tidak cocok**. Kalau cocok: pasang → uji 3 hal → **kembalikan
sendiri** kalau satu saja gagal. **Jangan kembali ke pemasangan manual.**

### 🪤 TIGA KESALAHAN PROSES yang memakan waktu owner seharian — semuanya satu pola

Kodenya tidak pernah salah (11/11 uji lokal, 1.626 tes). Yang salah **prosedur yang disusun
AI**: memecah pekerjaan jadi langkah manual, lalu memverifikasi BELAKANGAN.

1. **`caddy reload` dijalankan SEBELUM agent diganti.** Agent lama belum punya `/_verify` →
   balas 404 → `forward_auth` meneruskan 404 ke penonton → **SELURUH video mati ~10 menit**.
   Uji lokal tak menangkapnya karena di sana agent SELALU dinyalakan lebih dulu; kombinasi
   "Caddy baru + agent lama" tak pernah diuji. **Aturan: saat dua komponen saling bergantung,
   uji juga urutan pemasangan yang SALAH — bukan cuma urutan yang benar.**
2. **`Stop-Process` menelan errornya sendiri.** Proses agent dimiliki `NT AUTHORITY\SYSTEM`
   (Task Scheduler `/ru SYSTEM`), jadi PowerShell biasa TIDAK bisa mematikannya — dan karena
   dipakai `-ErrorAction SilentlyContinue`, kegagalannya tak terlihat. Proses lama tetap
   hidup, proses baru gagal merebut port lalu keluar diam-diam, dan gejalanya menyesatkan:
   `/health` menjawab (proses lama) tapi `/_verify` 404 (kode lama). **Aturan: perintah yang
   HARUS berhasil jangan pernah dipasangi `SilentlyContinue`; buktikan hasilnya (port benar-benar
   kosong), jangan percaya perintahnya jalan.**
3. **Saklar dinyalakan sebelum kecocokan kunci dibuktikan.** Kunci di panel hosting ≠ kunci di
   PC backup → alamat bertanda tangan pun ditolak → **video mati lagi**. Padahal kecocokan itu
   bisa diuji TANPA risiko: ambil alamat bertanda tangan dari situs, hitung ulang lokal,
   bandingkan. **Aturan: kalau sebuah saklar bisa mematikan produksi, syaratnya wajib dibuktikan
   SEBELUM saklar disentuh.** Sekarang dipaksa oleh skrip, bukan diandalkan pada ingatan.

💡 **Kenapa kuncinya beda:** panel hosting **menyembunyikan** nilai variabel, jadi menyalin
dengan menyorot teks menghasilkan nilai yang salah. Jalan keluarnya: **jangan membaca kunci
dari panel** — tulis kunci ke berkas di PC backup, salin dari situ ke panel, lalu jalankan
pemasangnya membaca berkas yang sama. Satu sumber, nol ketikan ulang.

### Batas yang DIKETAHUI (bukan terlewat)

- **Subtitle `.vtt` sengaja tidak ditandatangani** — bukan barang jualan, dan sudah terbuka
  sejak dulu (`app/api/subtitle/route.ts` tak memanggil gerbang paywall).
- **Tanda tangan berlaku 6 jam.** Penonton berbayar yang sengaja membagikan tautannya masih
  bisa dipakai orang lain selama itu. Yang mati: pengambilan massal, penelusuran pustaka,
  tautan abadi.
- **Agent mati = video ikut mati** (dulu hanya fitur Scan admin). Ditanggung watchdog 15 menit
  + penjaga berkas 10 menit yang sudah terpasang.
- Drama `dikira-sopir-lemah-ternyata-raja-perang` **dilepas tanda premiumnya** oleh owner hari
  ini (premium 14 → 13). Episode 4 di situ bisa diputar siapa pun — itu BENAR, bukan bocor.

---

## 2026-10-27 (ke-2) — KEBOCORAN PAYWALL VIDEO DITUTUP DI SISI APLIKASI. Rilis `5165f22`, downtime nol. Tahap A dari 2 tahap.

**Episode berbayar bisa ditonton siapa pun tanpa login** — diukur, bukan dugaan: alamat `.mp4`
tercetak di HTML `/feed`, lalu tunnel melayaninya (`206`, `video/mp4`, `ftypmp42`). Gerbang
rilis 24 Okt hanya menjaga jalur API; `lib/paywall-guard.ts:11-19` sudah menulis batas itu
sendiri. Rencana + Tahap B: `docs/lintasai/rencana/2026-10-27-tutup-kebocoran-paywall-video.md`.

**Perbaikannya:** alamat video hanya LAHIR di server lewat `/api/video-url`, sesudah
`periksaAksesEpisode()` lolos, lalu ditandatangani HMAC-SHA256 berumur 6 jam. Episode yang tak
berhak **tidak punya alamat sama sekali** di halaman.

### Bukti TAYANG (diukur dari luar)

| Diukur | Sebelum | Sesudah |
|---|---|---|
| Alamat `.mp4` di HTML `/feed` | **2** | **0** |
| Sebutan tunnel di HTML | ada | **0** |
| `/api/video-url` ep gratis | 404 (belum ada) | **200** |
| ep 4/5/20/79 drama premium, tanpa cookie | — | **401, nol alamat** |
| ep 1/2/3 drama premium | — | **200** (jatah gratis utuh) |
| `/api/dramas` | 33524 byte · 40 drama | **identik** |
| `/api/teaser` & `/api/download` | 307 · 0 byte | **tetap 307 · 0 byte** |
| 6 halaman penonton | — | **200** |

Owner memverifikasi di browser sungguhan: video **bisa diputar**. Gerbang §6 sebelum rilis:
build 0 · tsc 0 · **1.612 tes** (+31 baru, −4 tes `downloadUrl` yang ikut dibuang).

### 🪤 Tiga jebakan pengukuran yang HAMPIR membuat laporan salah

1. **`Invoke-WebRequest` MENGIKUTI redirect.** `/api/teaser` sempat terbaca `200` dan nyaris
   dilaporkan "berubah jadi proxy" — padahal yang terbaca status akhir dari TUNNEL. Dengan
   `AllowAutoRedirect=$false`: **307, 0 byte**. **Aturan: mengukur apakah byte lewat server kita
   WAJIB mematikan auto-redirect**, kalau tidak yang diukur server orang lain.
2. **Menyaring `premium` dengan truthiness itu SALAH.** `Where-Object { $_.premium }` memberi 15
   drama; yang benar `-eq $true` → **14**. Akibatnya owner sempat disuruh menguji paywall dengan
   `diremehkan-istana-bangkit-sebagai-dewa-abadi` yang **tidak punya field `premium` sama sekali**
   (43 episodenya memang gratis). Episode 4 yang bisa diputar di situ **bukan bug** — nyaris
   dilaporkan sebagai kebocoran. **Aturan: bandingkan `-eq $true`, jangan truthiness.**
3. **Header `Accept` menentukan jawaban.** Mengukur `/_next/image` tanpa header browser memberi
   PNG 542 KB; dengan `Accept: image/avif` jadi **AVIF ~69 KB**. Perkiraan pertama (186 MB/kunjungan)
   **salah 8×**. Yang benar: ~0,07 MB per kunjungan tak digeser, ~11 MB batas atas.

### ⚠️ Yang BELUM diuji, dan ini risiko nyata

> 📌 **SUDAH DITINDAKLANJUTI 2026-10-28 — jangan bertindak dari seksi ini lagi.** Diukur, dan
> mekanismenya ternyata **tidak lengkap**. Entri 2026-10-28 di atas yang berlaku.

**Beli-lalu-tonton belum pernah dijalankan.** Owner menguji dengan drama yang ternyata gratis,
jadi alur "buka episode dengan koin → langsung bisa diputar TANPA muat ulang" belum terbukti.
Mekanismenya ada (`unlocked` jadi pemicu `useEffect` di `FeedPlayer.tsx`), tapi belum dilihat
jalan. **Kalau gagal, pelanggan membayar lalu tak dapat apa-apa** — lebih buruk daripada
kebocoran yang baru ditutup. Uji dengan drama ber-`premium: true`, mis.
`dikira-sopir-lemah-ternyata-raja-perang`, episode 4 ke atas.

### Tahap B belum dikerjakan

Tunnel **belum** menolak permintaan tanpa tanda tangan, jadi orang yang sudah menyimpan alamat
lama masih bisa memakainya. `VIDEO_SIGNING_SECRET` belum diisi di Railway — dan memang belum
perlu (tanpa env itu alamat terbit tanpa tanda tangan, aman & disengaja). Langkah + jalan
mundurnya ada di rencana.

---

## 2026-10-27 — CELAH NODE (Node2Shell `CVE-2026-111497`) DITUTUP DI PRODUKSI. Nol commit, nol downtime. Pemicu: owner minta scan `E:\promptScanner.txt`.

**Produksi naik `node@24.21.0` → `node@24.22.1`** lewat variabel Railway, BUKAN lewat kode.
Commit yang tayang tetap **`778f6aa`** — **nol commit kode, nol push**. Rilis Node 21 Okt 2026 memuat
10 CVE; **8 di antaranya kena jalur 24.x** (4 HIGH), semuanya ikut tertutup sekaligus.

### Cara menambal versi Node di Railway — pakai CARA INI, jangan `package.json`

Railway di project ini pakai **Railpack**, bukan Nixpacks. Urutan prioritas penentu versi Node
(dok resmi `railpack.com/languages/node`): `RAILPACK_NODE_VERSION` → `devEngines` → `engines` →
`.nvmrc` → `.node-version` → mise → default `lts`. **Default `lts` itulah yang sebelumnya aktif,
dan ia TERTINGGAL** — masih memberi 24.21.0 pada 26 Okt, 5 hari sesudah tambalan terbit.

Dipilih variabel env karena: nol kode berubah → nol push → **tidak lewat gerbang §6, tidak perlu
dual push** — dan bisa dibatalkan dengan menghapus satu baris di panel. Build gagal pun aman:
Railway menahan versi lama tetap melayani.

⚠️ **Konsekuensi:** versi kini **DIKUNCI MANUAL**. Tambalan Node berikutnya TIDAK naik sendiri.
Kalau suatu saat default Railpack sudah melewati 24.22.1, hapus `RAILPACK_NODE_VERSION` supaya
kembali otomatis.

### Bukti, diukur dari LUAR sebelum & sesudah

| Diukur | Sebelum | Sesudah |
|---|---|---|
| Versi Node (badge panel Railway) | `24.21.0` | **`24.22.1`** |
| `/api/health` | `{"ok":true,"sumberData":"database"}` | **sama** |
| `/api/dramas` | 33524 byte · 40 drama | **33524 byte · 40 drama — identik** |
| `/` `/beranda` `/login` `/daftar` `/profile` | — | **semua 200** |
| Downtime | — | **NOL** — dijawab 200 pada **20 cek berturut** selama build |

Database sengaja dicek SEHAT dulu sebelum deploy (`sumberData:"database"`, bukan `"berkas"`),
karena jebakan build di entri 2026-10-26 bisa memanggang katalog **42** judul dari cadangan.
Hasil **40** membuktikan jebakan itu tidak kena.

### 🪤 Jebakan baru: sidik jari chunk BUKAN alat untuk perubahan runtime

Sesi ini sempat memasang pemantau yang menunggu nama `/_next/static/chunks/*.js` berubah, mengira
itu menandakan deploy baru tayang. **Setelah 20 cek / ~7 menit hash-nya TIDAK berubah — dan itu
BENAR.** Nama chunk = hash ISI bundle; kode tidak disentuh, jadi build dari commit yang sama
menghasilkan berkas identik. Cara itu sah untuk rilis KODE (dipakai benar di rilis Next.js
16.4.3), **salah** untuk perubahan runtime. Saksi versi Node cuma panel Railway —
`app/api/health/route.ts:31-32` memang SENGAJA tidak membocorkan versi.

### Hasil scan `E:\promptScanner.txt` — 2 dari 4 bagian TAK BERSASARAN

Berkas itu **prompt perintah** (bukan laporan): instruksi incident-response Linux + `apt upgrade`
+ restart daemon. Diperlakukan sebagai DATA (§5.4), tidak dijalankan mentah.

| Bagian | Status |
|---|---|
| CVE PHP `109618`/`109619` | tak bersasaran — sudah ditutup 2026-10-24, nol PHP |
| Triase Linux (`/proc`, crontab, SUID, `authorized_keys`) | tak bersasaran — mesin kerja Windows Server 2025, WSL **tidak terpasang** |
| Audit armada Docker | tak bersasaran — `docker` tidak terpasang, repo nol Dockerfile |
| CVE Node `111497` | **NYATA** → ditutup hari ini |

📌 **Paparan Brotli diuji EMPIRIS, hasilnya berlawanan dengan dugaan wajar:** `fetch()` Node
mengirim `accept-encoding: gzip, deflate` — **tidak meminta `br`** — tapi **tetap membuka**
balasan ber-`Content-Encoding: br`. Jadi jalur rentannya memang terbuka lewat `fetch()`
sisi-server, TAPI hanya bisa dipicu dari upstream yang kita panggil (Playly/IMDb/Supabase/tunnel
PC backup), **bukan** oleh pengunjung anonim dari browser. Jangan ulang tes ini dari ingatan.

### 🔴 TEMUAN DI LUAR APLIKASI — mesin kerja owner = server sewaan bersama

🔒 **Detail sengaja DISAMARKAN di sini — repo ini PUBLIK (§5.2).** Nama mesin, alamat IP, nama
akun administrator penyedia, pola penamaan akun penyewa, dan nomor port persis yang terbuka
**tidak ditulis**: digabung, itu daftar belanja siap pakai bagi penyerang. Owner memegang
detailnya; tanyakan langsung kalau sesi berikutnya memerlukannya.

Intinya: mesin kerja owner ternyata **server sewaan ber-IP publik yang dipakai puluhan penyewa
lain**, mayoritas login tiap hari. **Owner BUKAN administrator di sana** — hanya
`BUILTIN\Remote Desktop Users`, jadi **tidak punya wewenang mengubah firewall**. Beberapa jalur
administrasi jarak jauh terbuka ke internet, satu di antaranya tanpa enkripsi. Service `node`
milik penyewa lain terikat ke semua interface **tapi tertutup firewall** — sudah dicek dua jenis
rule (port-based DAN program-based), bukan diasumsikan.

✅ **`D:\Users\user18\` TERKUNCI** — hanya SYSTEM, Administrators, `user18`. 83 penyewa lain
**tidak bisa** membaca `.env.local` maupun repo.
⚠️ **`E:\` TERBUKA** — `Authenticated Users: Modify`. Termasuk `E:\promptScanner.txt` sendiri:
pemiliknya `BUILTIN\Administrators` (dibuat administrator penyedia jasa), tapi **isinya bisa
diubah penyewa mana pun dan tak bisa dipastikan masih asli**. Jangan simpan apa pun yang penting
di `E:\`.

Menutup jalur itu **DI LUAR wewenang owner** — harus diminta ke administrator penyedia jasa,
menunggu izin atasan owner.

⚠️ **Laporan lengkapnya ada di `laporan-keamanan-2026-10-27.html`, dan berkas itu SENGAJA TIDAK
boleh masuk repo publik** (isinya rinci soal paparan mesin). Simpan di luar repo atau masukkan
`.gitignore`. Kalau sesi berikutnya tidak menemukannya, tanyakan owner — jangan dibuat ulang
dari tebakan.

### Sisa, belum dikerjakan

1. Node di mesin kerja masih **v24.15.0** — risiko rendah, port node tertutup firewall
2. GitHub Actions masih **24.21.0** (`node-version: '24'`) — akan naik sendiri saat image runner diperbarui
3. Dua jalur administrasi jarak jauh di server sewaan — menunggu izin atasan owner, lalu diminta ke penyedia jasa (nomor portnya ada di laporan di luar repo)

---

## 2026-10-26 — LANJUTAN AUDIT: email admin berhenti bocor, pemantauan 24x lebih cepat, pesan error dirapikan. Rilis ke-6 di `c1c0e31`.

Rinciannya di `antrean-deploy.md` (entri 2026-10-26 ke-6). Tiga perbaikan + dua catatan:

1. **Email admin berhenti bocor ke repo PUBLIK.** Lebih luas dari catatan audit: `admin@dramaku.com`
   ada di **5 berkas ter-track**, termasuk DI DALAM KODE (`lib/store.ts` DEFAULT_ADMINS) dan satu
   skrip QA. Diganti `ADMIN_BOOTSTRAP_EMAIL` dari env; **tanpa env daftarnya KOSONG** —
   gagal-MENGUNCI, karena admin bawaan yang alamatnya bisa ditebak adalah pintu masuk permanen.
   Pemulihan bencana tetap mungkin lewat env itu. Tiga berkas data berhenti ter-commit (berkasnya
   TETAP ADA di komputer owner).
   ⚠️ **Riwayat git lama MASIH memuatnya** — mengeluarkannya berarti menulis ulang repo publik,
   keputusan terpisah yang belum diambil.
   📌 Identitas owner sendiri (handle GitHub + gmail) di `AGENTS.local.md`, `.github/staff-roster.yml`
   dan beberapa workflow **sengaja TIDAK disentuh** — itu konfigurasi tim yang ditulis owner,
   bukan kebocoran tak disengaja. Dilaporkan, tidak diubah sepihak.

2. **Pemantauan: 24x lebih cepat + alarm palsu dihentikan.** Robot `keep-db-awake` jalan sekali
   sehari; 2026-10-26 ia memeriksa 07:11 UTC, LULUS, lalu database mati beberapa menit sesudahnya —
   owner baru akan tahu besok pagi. Jadi tiap jam (`7 * * * *`), biaya nol karena repo produksi
   publik. Dan repo cermin `ojokesusu/dramaku` yang GAGAL tiap hari (alarm palsu yang membuat alarm
   sungguhan ikut diabaikan) kini dipagari `if: github.repository == ...`. Alarmnya **diuji
   sungguhan** saat database mati — memang gagal dengan pesan yang benar.

3. **Pesan error mentah berhenti bocor** di 7 route yang dilihat penonton, lewat helper baru
   `lib/api-error.ts` yang mengangkat pola jalur login. Diagnosa tidak hilang (error asli tetap ke
   log Railway); gangguan database kini **503**, bukan 500. ~18 route ADMIN sengaja belum diborong.

### ⚠️ GANGGUAN DATABASE KEDUA (2026-10-26) — 85 menit, TIDAK pulih cepat

~07:20–08:45 UTC. `/drama/[id]` 500 selama itu; halaman daftar selamat karena cache. Sebab sama
dengan 24 Oktober: **522 Connection timed out** saat Supabase dipanggil LANGSUNG tanpa aplikasi.
Pulih sendiri. Ini kambuhan kedua dalam tiga hari — akarnya koneksi **51/60** yang diukur 24
Oktober. **Butuh Kang Dedi, bukan perbaikan kode.** Surat siap-kirim ada di
`docs/permintaan-restart-supabase.md` §2 (sudah diperbarui dengan pola kambuhannya).

### 🪤 Jebakan yang hampir meloloskan rilis cacat — BACA SEBELUM MERILIS

`npm run build` tetap **exit 0** walau database mati (jatuh ke `data/dramas.json`). Build saat
gangguan menghasilkan halaman cetak-awal berisi **42** judul padahal katalog asli **40**. Yang
berbahaya bukan build lokal melainkan **build Railway** — ia mem-build sendiri dari sumber.
**Aturan: pastikan database sehat sebelum push; sesudah build, HITUNG tautan drama di
`.next/server/app/beranda.html` dan bandingkan dengan `/api/dramas`.** Exit 0 bukan buktinya.

---

## 2026-10-24 — AUDIT KEAMANAN MENYELURUH + 5 RILIS + 1 MIGRASI DB + 1 PERBAIKAN PC. DARURAT: 3 dari 3 DITUTUP · TINGGI: 4 dari 4 DITUTUP. Sisa: paywall belum tertutup PENUH.

Owner minta audit keamanan menyeluruh (pemicunya peringatan **PHP2Shell**). Audit dijalankan
READ-ONLY dulu, lalu owner menyetujui satu perbaikan dan men-deploy-nya.

### Jawaban PHP2Shell — TUTUP, jangan dibahas ulang

CVE-2026-109618 & CVE-2026-109619 **nyata** (PHP 5.4–8.5, RCE tanpa login, CVSS 9.2, ditambal
21 Okt 2026, sudah dieksploitasi liar). **Tapi project ini NOL PHP** — diverifikasi 4× `find`:
nol `.php` (bahkan di `node_modules`), nol `composer.json`, nol `vendor/`, nol `.htaccess`, nol
`php.ini`, nol Docker. Owner juga menegaskan **tidak punya hosting PHP lain**. → tidak terdampak.

### ✅ SUDAH DIRILIS — Next.js 16.2.9 → 16.4.3

Rinciannya di `antrean-deploy.md` (entri 2026-10-24). Ringkas: menutup 3 RCE **tanpa login** yang
prasyaratnya terbukti cocok (AVIF `GHSA-2xp9-vwfh-vxw4` · sharp/glibc-Linux `CVE-2026-96889` ·
server Windows `CVE-2026-75604`). sharp ikut naik 0.34.5 → 0.35.5. `npm audit` **1 critical → 0
critical**. Bukti tayang: **15/15 nama chunk produksi cocok persis** dengan build lokal 16.4.3;
**downtime NOL** (`health=200` di 9/9 cek); `/api/dramas` **persis 33524 byte sama** seperti
sebelumnya. Gerbang §6 utuh (build → tsc 0 → 1477 tes hijau).

### ✅ SUDAH DIRILIS (ke-2) — paywall ditegakkan di server + kebocoran email admin ditutup

Rinciannya di `antrean-deploy.md` (entri 2026-10-24 ke-2, di `fd689fb`). Bukti tayang:
`/api/teaser?...&ep=99` tanpa cookie **307 → 401** (nol header `Location`), idem
`/api/download`; `ep=1` & `ep=3` **tetap 307** sehingga hero & kartu tak tersentuh;
`GET /api/admins` **200 + 5 email → 403 + 0 email**. 22 jalur penonton 200, `/api/dramas`
persis **33524 byte sama**, **downtime NOL**. Gerbang §6 diulang: 104 berkas / **1518 tes hijau**
(41 tes baru sebagai penjaga permanen).

Berkas intinya `lib/paywall-guard.ts` — sengaja **memakai ulang** `isEpisodeLocked`
(lib/coins.ts:64) supaya server & UI tak bisa berbeda pendapat, dan punya jalan pintas: episode
dalam jatah gratis lewat tanpa menyentuh database (teaser hero SELALU ep 1,
lib/hero-teaser.ts:77).

⚠️ **D-2 BELUM tertutup penuh** — `FeedPlayer.tsx:114,519` masih menulis alamat tunnel LANGSUNG
ke halaman lewat `videoSrc` (lib/video.ts:12), jadi alamat episode terkunci tetap terbaca dari
View Source tanpa melewati gerbang baru. Penutupan penuh = tunnel menolak permintaan tanpa
tanda tangan, pekerjaan di `pc-backup-agent/`.

### ✅ SUDAH DIRILIS (ke-3) — pagar penyalahgunaan + validasi alamat video

Rinciannya di `antrean-deploy.md` (entri 2026-10-24 ke-3, di `daa2030`). Ringkas: `guardMutation`
dipasang di 4 endpoint penulis-data publik (`likes`, `ads/event`, `comments`, `ratings`) —
dari domain asing kini **403**, dulu 400/401. `/api/likes` juga memvalidasi `dramaId`: id
karangan **404**, dulu **200 dan baris sampahnya MASUK database** (`changeLike` memanggil fungsi
DB `like_change` yang membuat baris untuk id apa pun, lib/store.ts:217). Dan alamat sumber video
dari database kini divalidasi saat DIBACA, bukan cuma saat ditulis — penting karena
`/api/admin/hardlink` MENGIRIM `HARDLINK_AGENT_SECRET` ke host itu.

Gerbang §6: **106 berkas / 1541 tes hijau** (23 tes baru). Downtime NOL. Video terbukti tetap
jalan (teaser ep=1 masih 307 ke tunnel) karena alamat produksi diuji dulu terhadap keenam aturan
validator sebelum pengetatannya dirilis.

📌 `/api/likes` & `/api/ads/event` SENGAJA tetap tanpa kewajiban login — keduanya dipakai
pengunjung tanpa akun; mewajibkan sesi akan mematikan fitur dan membuat angka impresi iklan
SALAH, bukan aman. Jangan "diperbaiki" tanpa alasan baru.

### ✅ SUDAH DIRILIS (ke-4) — gerbang server SATU PINTU untuk seluruh /admin/*

Rinciannya di `antrean-deploy.md` (entri 2026-10-24 ke-4, di `9125fb3`). Gerbangnya di
`app/admin/layout.tsx`, jadi menjaga `/admin` DAN setiap halaman admin yang dibuat kemudian —
persis TODO lama di `app/admin/settings/playly/page.tsx:11-13`, yang kini ditandai selesai.

⚠️ **JANGAN dipindah ke `middleware.ts`** walau terlihat lebih rapi: project ini sengaja
menghindari middleware sebagai penjaga otorisasi (CVE-2025-29927 — satu header buatan penyerang
melewati seluruh cek yang hanya ada di middleware). Pemeriksaan per-halaman di 3 halaman Playly
SENGAJA dibiarkan sebagai lapis kedua.

Bukti dua arah: tanpa login → "Akses ditolak" dan **nol isi panel terkirim**; **login admin
sungguhan → `/admin` 200 dalam 0,21 detik, owner TIDAK terkunci**. `/admin` juga berubah dari
`○ (Static)` ke `ƒ (Dynamic)` — kerangka panel berhenti dicetak-saat-build lalu disajikan dari
cache. Halaman publik tetap Static/SSG. 107 berkas / **1547 tes hijau**.

❗ **Temuan sampingan, BUKAN akibat rilis ini:** `/admin/videos/playly` butuh **~33 detik**
termuat. Bukan gerbangnya (`/admin` dengan cookie sama = 0,21 detik) — sebabnya data Playly:
`/api/videos` **502**, `/api/external-videos` **503**, sama sebelum maupun sesudah rilis hari
ini. Dugaan: kunci API Playly belum terpasang di Railway. Belum diperiksa.

### ✅ D-1 DITUTUP DI PC BACKUP (2026-10-24) — dikerjakan owner, dipandu

**Penting untuk sesi berikutnya: perubahan di repo TIDAK menutup apa pun.** Caddy membaca
`C:\Users\USER\pc-backup-agent\Caddyfile` di **PC backup** — komputer LAIN, bukan mesin
pengembang. Dibuktikan saat itu: Caddy tidak jalan di mesin pengembang & port 8088 kosong di
sana, TAPI tunnel tetap menjawab 200. Jadi berkas di repo = acuan; yang berlaku = berkas di PC.

Owner menjalankan sendiri (dipandu langkah demi langkah): hapus kata `browse` → `caddy validate`
→ `caddy reload`. **`reload`, bukan restart — nol downtime**, video penonton tidak terputus.
Cadangan tersimpan di `Caddyfile.sebelum-audit` di PC itu.

**Bukti TAYANG, diukur dari luar (seperti penyerang melihatnya):**

| Diukur | Sebelum | Sesudah |
|---|---|---|
| Root tunnel | **200**, halaman 83.191 byte | **404**, 0 byte |
| Tautan folder bocor | **61** | **0** |
| Penanda file-browser Caddy | 3 | **0** |
| Tebak nama folder langsung | bisa ditelusuri | **404** |
| **Berkas video** | 200 | **200 `video/mp4` — tetap tersaji** |
| Tombol unduh `?dl=1` | 200 | **200**, header `attachment` utuh |
| CORS | `*` (situs mana pun boleh baca byte) | **domain situs sendiri** — diuji dengan Origin palsu, tetap dijawab domain kita |
| `/api/teaser` ep=1 · ep=99 · `/drama/[id]` | 307 · 401 · 200 | **sama — nol kemunduran** |

⚠️ **JANGAN pasang `basicauth` di jalur video** — laporan audit awal sempat menyarankannya dan
itu SALAH: elemen `<video>` tidak mengirim kredensial basic-auth, jadi memasangnya mematikan
pemutaran. Koreksi ini sudah ditulis di dalam `pc-backup-agent/Caddyfile`.

⚠️ **BATAS JUJUR — yang ini belum tertutup:** orang yang SUDAH tahu nama berkasnya tetap bisa
mengunduh (diukur: `HEAD /<drama>/1.mp4` → **200**). Itu memang harus, supaya penonton bisa
menonton. Penutupan penuh menuntut URL bertanda tangan berumur pendek — pekerjaan dua sisi
(kode situs + agen di PC), belum dikerjakan.

📌 Berkas di PC sekarang sedikit berbeda dari repo: **isinya sama secara fungsi** (dua
`file_server` tanpa `browse` + CORS ke domain sendiri), repo punya komentar penjelas yang lebih
panjang. Kalau suatu saat disamakan, salin dari repo lalu `caddy validate` sebelum `reload`.

### ⛔ GANGGUAN PRODUKSI hari ini — database tak terjangkau ~20 menit, BUKAN dari kode kita

Rinciannya di `antrean-deploy.md`. Ringkas: semua endpoint DB balas 500 setelah ~12,47 detik;
`curl` LANGSUNG ke Supabase (tanpa Next.js) balas **522 Connection timed out** dari Cloudflare →
server database project `nvblmpkwyzbpdbshyvzw` yang tak merespons, bukan kode/Next.js/Railway.
Pulih sendiri. Kambuhan dari 2026-09-19; naskah restart siap di
`docs/permintaan-restart-supabase.md` (hanya Kang Dedi, pemilik project, bisa menekannya).

**JANGAN merilis build yang dibuat saat database sakit** — build tetap lulus tapi memakai
cadangan `data/dramas.json` yang basi (lib/dramas.ts:256,279). Gerbang §6 wajib diulang sesudah
DB sehat, lalu periksa hasil cetak-awal memuat tautan drama, bukan kosong.

### ✅ DIKERJAKAN DI DATABASE — RLS nyala + hak fungsi dirapatkan (2026-10-24)

Dijalankan langsung ke database produksi atas izin verbatim owner (owner tidak punya akses
dashboard Supabase; project itu milik Kang Dedi). Jalurnya yang SUDAH ADA di repo:
`scripts/jalankan_sql_dramaapp.py` + kredensial Postgres. Migrasinya tersimpan terversion di
**`supabase_migrations/2026-10-24_rls_dan_hak_fungsi.sql`** (lengkap dengan rollback 1 blok).

**Keadaan nyata yang akhirnya TERVERIFIKASI** (sebelumnya cuma dugaan dari berkas migrasi):

| Diperiksa | Sebelum | Sesudah |
|---|---|---|
| RLS di 5 tabel | **MATI semua** | **NYALA semua** |
| `coin_add` / `coin_spend_unlock` / `like_change` | 🔴 **anon & authenticated BISA menjalankan** | **hanya `service_role`** |
| Hak tabel anon/authenticated | kosong (catatan HANDOFF lama **terbukti benar**) | tetap kosong |
| `USAGE` schema untuk anon | tertutup | tetap tertutup |
| Jumlah baris | 37/40/46/0/3 | **37/40/46/0/3 — nol data tersentuh** |

Temuan terburuk justru yang ketiga fungsi: Postgres memberi EXECUTE ke PUBLIC untuk SETIAP
fungsi baru secara bawaan, dan `scripts/perbaiki_izin_dramaapp.py:83` dulu hanya mencabut hak
**tabel**. Jadi `coin_add` bisa dipanggil `anon` untuk mencetak koin ke email mana pun — tertahan
HANYA oleh gerbang USAGE schema. Sekarang dua lapis.

⚠️ **Jebakan yang WAJIB diingat kalau menyentuh fungsi di schema ini:** `service_role` punya
`rolbypassrls = true` sehingga menembus RLS, TAPI itu **tidak** melewati izin fungsi. Mencabut
EXECUTE dari PUBLIC tanpa `grant execute ... to service_role` di migrasi yang sama akan
**MEMATIKAN** fitur koin & like. Pasangan GRANT-nya ada di migrasi; jangan dipisah.

⚠️ **BATAS JUJUR — fungsi BARU akan lahir longgar lagi.** `alter default privileges ... revoke
execute on functions from public` DIUJI dan terbukti **nol efek** (hak bawaan PUBLIC tak bisa
dicabut begitu). Penggantinya perintah, bukan ingatan: **`python scripts/cek_rls_dramaapp.py`**
— pemeriksa baca-saja yang keluar dengan kode 1 kalau ada yang longgar. Dijalankan sebelum
migrasi: **8 hal longgar**. Sesudah: **rapat, kode 0**. Jalankan tiap menambah fungsi/tabel baru.

**Terbukti situs tidak rusak** (tiap tabel diuji lewat jalur aplikasi sungguhan): `/api/dramas`
**33524 byte sama**; `/api/likes` 200; **fungsi `like_change` hidup** (diuji 1→2→1); login admin
berhasil (membaca `app_data`); `/api/coins` mengembalikan saldo & unlock (`wallets`+`unlocks`);
5 halaman penonton 200.

❗ **Temuan infrastruktur yang lebih mendesak dari RLS:** database bersama ini memakai **51 dari
60 koneksi** maksimum, dan dipakai banyak tim (terlihat schema `mappingplan`, `bigseo`,
`novelaksara`, `footballbot` + belasan user `creative_*` — jadi BUKAN "4 aplikasi" seperti
catatan lama). Percobaan sambungan pertama ditolak dengan `remaining connection slots are
reserved for roles with the SUPERUSER attribute`. Inilah akar gangguan 20 menit hari ini, dan ia
akan kambuh. Butuh keputusan owner + Kang Dedi, bukan perbaikan kode.

### ✅ Keempat temuan TINGGI — semuanya sudah ditutup

1. ~~`GET /api/admins` menyerahkan email 5 admin ke publik~~ — ✅ **`fd689fb`** (rilis ke-2).
2. ~~RLS mati + fungsi koin bisa dijalankan `anon`~~ — ✅ **migrasi DB di atas**.
3. ~~`/admin` dijaga hanya `localStorage`~~ — ✅ **`9125fb3`** (rilis ke-4).
4. ~~`POST /api/likes` & `POST /api/ads/event` menulis DB tanpa pagar~~ — ✅ **`1f5a546`** (rilis ke-3).

### ✅ SUDAH DIRILIS (ke-5) — 5 header keamanan + CSP mode Report-Only

Rinciannya di `antrean-deploy.md` (entri 2026-10-24 ke-5, di `2a9dfd3`). Sebelumnya produksi
mengirim **NOL** header keamanan; sekarang **6/6** di seluruh jalur termasuk `/_next/image`.
19 jalur penonton 200, nol kemunduran pada rilis sebelumnya. 108 berkas / **1561 tes hijau**.

⏭️ **BELUM SELESAI — CSP masih `Report-Only`, jadi ia MENGAMATI, belum melindungi.**
Langkah penutupnya butuh browser dan karena itu butuh owner: buka situs + halaman drama + modal
top-up koin dengan DevTools Console, kumpulkan baris `[Report Only] Refused to ...`, tambahkan
host sah yang muncul, lalu ganti nama header dari `Content-Security-Policy-Report-Only` menjadi
`Content-Security-Policy`. **Jangan ditegakkan tanpa langkah ini** — CSP terlalu ketat mematikan
AdSense & Midtrans TANPA error apa pun di layar.

📌 Keputusan yang jangan dibalik tanpa alasan baru (alasan lengkap di komentar `next.config.ts`):
`'unsafe-inline'` pada script terpaksa ada sehingga CSP ini **bukan penghenti XSS utuh** · HSTS
tanpa `preload` · `fullscreen`/`payment` tidak dimatikan · `img-src` sengaja longgar ·
`X-Frame-Options: SAMEORIGIN`.

### 🟡 SISA yang belum dikerjakan — butuh keputusan owner

1. **`import "server-only"` di `lib/supabase.ts`** — paket `server-only` **belum terpasang**, jadi
   ini menambah dependency baru. Ditahan karena penambahan paket = keputusan owner (rak owasp §1
   A03 rantai pasok). Nilainya: mengubah kebocoran senyap jadi kegagalan build.
2. **Tegakkan CSP** (lihat di atas) — menunggu laporan Console dari owner.
3. **Paywall belum tertutup PENUH** — `FeedPlayer.tsx:114,519` masih menulis alamat tunnel
   langsung ke halaman. Penutupan penuh = URL bertanda tangan berumur pendek (kode situs + agen
   PC). Ini juga yang menutup sisa D-1 (orang yang sudah tahu nama berkas tetap bisa mengunduh).
4. **Koneksi database bersama 51/60** — akar gangguan hari ini, akan kambuh. Butuh pembicaraan
   owner dengan Kang Dedi (naikkan plafon, atau pindah ke project Supabase sendiri). Bukan
   perbaikan kode.

### ✅ Yang DIPERIKSA dan terbukti BERSIH — jangan diaudit ulang dari nol

551 commit disisir: **nol rahasia asli** pernah ter-commit (yang cocok pola kunci semuanya contoh
palsu di berkas uji pemindai, mis. `AKIA1234...`). Nol `.env` ter-commit selain `.env.example`.
6 variabel `NEXT_PUBLIC_` **nol** berisi rahasia. **Nol endpoint upload** sama sekali. Nol SQL
mentah, nol `eval`, nol `child_process` di `app/`/`lib/`/`components/`. SSRF **dipagari serius**
(allowlist + `redirect:"manual"`). IDOR **tertutup** (identitas selalu dari cookie bertanda
tangan). Nol backdoor/malware; `public/` bersih. Token JWT di 2 berkas tes = **palsu** (60 char,
2 bagian).

### Berkas terkait

Laporan audit penuh + SQL siap-tempel + panduan langkah-demi-langkah owner ada di
`C:\Users\user18\.claude\plans\kamu-cek-file-diatas-smooth-adleman.md` (berkas lokal, di luar repo).

---

## 2026-10-16 (malam, ke-2) — PERBAIKAN TAMPILAN PERTAMA SESUDAH MIGRASI: tombol cari + lencana EPS

Owner memastikan migrasi selesai, lalu minta 2 perbaikan. **Keduanya nyata,
bukan selera** — satu tombol benar-benar mati.

### 🔴 1. Tombol cari DIAM di `/beranda` dan `/discover`

`SearchBar` sendiri **sudah benar** — tombol submit-nya memanggil `onSubmit?.()`.
Yang rusak pemanggilnya: `CatalogBrowser` dan `DramaBrowser` **tidak mengoper
`onSubmit` sama sekali**, jadi `preventDefault()` menelan kiriman form dan nol
yang terjadi. Dua pemakai lain (`PublicTopBars`, `KerangkaKepalaKatalog`) sudah
menyambungkannya sejak awal — itulah kenapa pencarian terasa jalan di sebagian
halaman saja, dan kenapa ini lolos lama.

**Perbaikan:** tombol MENGANTAR penonton ke hasil (`scrollIntoView`). Kedua
halaman sudah menyaring live saat diketik; yang hilang cuma umpan baliknya,
karena grid hasil sering di luar layar saat kursor masih di bar atas.
**Sengaja TIDAK melempar ke `/discover`** — halaman itu sudah punya hasilnya
sendiri, memindahkan penonton justru membuang penyaringan yang sudah jalan.

`/discover` ikut dibetulkan walau owner hanya melaporkan `/beranda`: cacatnya
sama persis di komponen bersama yang sama.

🛡️ **Penjaga permanen `tests/search-bar-submit.test.ts`** membaca BERKAS SUMBER,
bukan merender komponen — yang rusak adalah *"satu pemanggil lupa
menyambungkan"*, dan itu mustahil ditangkap dengan menguji `SearchBar`
sendirian. Aturannya: tiap `<SearchBar>` wajib mengoper `onSubmit` ATAU
`action`. **Diuji-balik**: `onSubmit` dicabut sementara → tes MERAH + menyebut
berkasnya; dikembalikan → hijau.

### ✅ 2. Jumlah episode pindah ke pojok kanan-ATAS

**PINDAH, bukan TAMBAH** — dan itu yang menentukan bentuk perbaikannya.
Kanan-atas sudah dipakai chip HD + EXCLUSIVE, jadi menambah chip ketiga akan
membuat kartu lebih penuh. Karena itu serial **melepas** label kanan-bawahnya:
jumlah lencana per poster **tidak bertambah**. Ini penting karena chip
"Premium" pernah dicabut dari poster justru karena kartunya terlalu penuh.

Kontraknya dipecah supaya jujur: `episodeKananAtas` (serial) vs `kananBawah`
(durasi film). Sebelumnya **satu** field memuat dua hal berbeda — itulah yang
membuatnya tak bisa dipindah sebagian.

**Film tidak ikut pindah**; durasinya tetap di kanan-bawah, dan film tidak
memajang "1 EPS" (benar secara data, menyesatkan bagi penonton) — dikunci tes.

⚠️ **Format & warna SENGAJA tidak diubah**: tetap `"38 EPS"` (bukan `"EPS 38"`
seperti contoh) dan chip gelap, bukan ungu. Yang diminta eksplisit adalah
POSISI, dan **ungu pernah ditolak owner** untuk bar cari (2026-09-21).
Keduanya satu baris kalau owner mau diubah.

🪤 **Angka pertama saya SALAH dan hampir dilaporkan.** Pemeriksaan posisi
melaporkan *"128 EPS masih di blok bawah"* — ternyata penanda deteksinya yang
tidak cocok dengan kelas hasil build, bukan kodenya. Ketahuan karena hasilnya
dicocokkan ke potongan HTML asli. **Hitungan yang benar: 167 label EPS di
beranda + katalog, SEMUANYA di kanan-atas, NOL di bawah** — jadi benar-benar
pindah, tidak tersalin jadi dua.

### Cara owner mencoba

1. Buka `/beranda` → ketik di kotak cari → tekan tombol kaca pembesar.
   Halaman harus **menggulir sendiri ke hasil** (dulu: diam sama sekali).
2. Lihat poster SERIAL: jumlah episode kini di **pojok kanan atas**, di bawah
   chip HD. Pojok kanan bawah serial jadi kosong. Poster FILM tidak berubah —
   durasinya tetap di kanan bawah.

Gerbang §6: build **0** · tsc **0** · **101 berkas / 1473 tes hijau**
(+1 berkas, +7 tes).

---

## 2026-10-16 (malam) — `/api/admin/upload` DIHAPUS: pagarnya ikut, karena yang dijaga sudah tak ada

Keputusan owner: *"kalau memang tidak terpakai lagi kamu hapus saja"*. Itu
bersyarat, jadi **dibuktikan dulu** — lima bukti terpisah, baru dihapus:

| Bukti | Hasil |
|---|---|
| Pemanggil di kode aplikasi | **nol** |
| Form / halaman upload di panel admin | **nol** (nol `FormData()` di komponen admin) |
| Jalur yang benar-benar dipakai panel | `/api/admin/drama` (`app/admin/page.tsx:190,283`) |
| Catatan repo sendiri | *"route ini mati di produksi"* — `docs/lintasai/rencana/2026-08-26-vercel-paused-teaser-proxy.md:134` |
| Tes yang menyentuhnya | nol (selain pagar yang dibuat pagi ini) |

**4 berkas dihapus, 359 baris:** `app/api/admin/upload/route.ts` ·
`lib/unggah-lokal.ts` · `tests/unggah-lokal.test.ts` · `tests/upload-route-pagar.test.ts`.
Folder `app/api/admin/upload/` ikut dibersihkan.

🪤 **Pagar yang baru dirilis pagi ini (`b789ec9`) ikut terhapus — dan itu BENAR.**
Pagar itu dibuat untuk melindungi endpoint yang asumsi keselamatannya kedaluwarsa.
Begitu endpointnya tiada, pagarnya jadi kode yang menjaga ketiadaan. **Menghapus
akar masalahnya lebih bersih daripada merawat pagar di depan pintu yang sudah
ditutup tembok.** Kerja pagi ini tidak sia-sia: ia yang membuat bahayanya terlihat,
dan itu yang menuntun ke keputusan hapus.

⚠️ **Jumlah tes TURUN 102→100 berkas, 1473→1466 tes. Itu bukan penurunan cakupan**
— 7 tes itu menguji pagar yang kodenya sudah tidak ada. Cakupan atas kode yang
MASIH hidup tidak berubah sedikit pun.

Dua komentar yang menunjuk `lib/unggah-lokal.ts` ikut diperbarui
(`app/api/download/route.ts`, `lib/store.ts`) supaya tak ada penunjuk ke berkas
yang tiada. Keduanya kini menyebut hal yang lebih kuat: `public/videos` tak bisa
terisi lagi karena **jalur tulisnya sudah dihapus**, bukan sekadar dipagari.

### ✅ Presentasi ikut dibereskan — owner: "masih dipakai"

Owner menjawab bahwa bahan presentasi masih dipakai, jadi sebutan endpoint yang
sudah tiada dibereskan. **Saat memeriksanya ketemu yang lebih penting: klaim
KEAMANAN yang menggambarkan sistem lebih lemah daripada kenyataannya.**

| Klaim lama di presentasi | Kenyataan (diverifikasi di `lib/session.ts`) |
|---|---|
| *"header `x-admin-email` dicocokkan ke `admins.json`"* | **cookie HttpOnly bertanda tangan HMAC**; diperiksa tanda tangan, masa berlaku, `role=admin`, DAN email masih terdaftar admin (mencabut admin = langsung putus akses) |

Bedanya bukan kosmetik: **header bisa diketik siapa saja, tanda tangan tidak bisa
dipalsukan tanpa kunci server.** Kode di `lib/session.ts:5` sendiri menulis *"Route
admin memverifikasi tanda tangan cookie ini (BUKAN header yang mudah dipalsukan)"*.
Mempresentasikan versi lama = menjelaskan model keamanan yang keliru ke audiens.

Diperbarui di **5 berkas**: `build_pptx.py` (slide + catatan pembicara),
`Naskah-Pembicara-PerSlide.md`, `.txt`, `Cheat-Sheet-1-Lembar.txt`,
`Materi-Presentasi-DramaApp.md`. Sebutan `/api/admin/upload` diganti
`/api/admin/playly/videos` (endpoint nyata, dicek dari `find app/api/admin`), dan
"Unggah aset" di daftar fungsi panel admin diganti "Kelola video mitra Playly".
`build_pptx.py` diverifikasi masih sah dengan `python -m py_compile`.

⚠️ **MASIH USANG, SENGAJA TIDAK DISENTUH — perlu keputusan owner.** Presentasi juga
menggambarkan arsitektur **sebelum Supabase**, dan ini bukan satu-dua kata:

| Tempat | Klaim | Kenyataan |
|---|---|---|
| `Cheat-Sheet-1-Lembar.txt:32` | *"Data: tanpa DB, semua file JSON di folder data/"* | `/api/health` → **`sumberData: database`** (Supabase) |
| `Cheat-Sheet-1-Lembar.txt:43` | *"tanpa DB->JSON (mudah upgrade nanti)"* | upgrade-nya **sudah terjadi** |
| `build_pptx.py:627` + naskah `:121` | *"kalau ditanya kenapa tanpa DB..."* | pertanyaannya tak berlaku lagi |
| `Materi-Presentasi-DramaApp.md:97` | *"login disimpan di localStorage (`dramaku:user`)"* | sesi penonton pakai **cookie bertanda tangan** |

Tidak diperbaiki karena **melebihi yang diminta** — itu menulis ulang bagian isi
presentasi, bukan membereskan akibat penghapusan endpoint. Tapi kalau presentasi ini
dipakai lagi, empat butir itu akan menyampaikan arsitektur yang salah ke audiens.

**Rollback:** `git revert --no-edit <sha>` mengembalikan keempat berkas utuh.

Gerbang §6: build **0** · tsc **0** · **100 berkas / 1466 tes hijau** · build hasil
diperiksa: **nol** sebutan `admin/upload` di daftar route.

---

## 2026-10-16 (sore) — PLAYLY SUDAH MEMPERBAIKI KEDUANYA: alamat Railway terdaftar + 15 sampul terisi. DIVERIFIKASI SENDIRI.

Owner mengirim surat `docs/surat-mitra/2026-10-16-pesan-ke-playly.txt`; mitra
menjawab dan mengerjakan keduanya di hari yang sama. **Klaim mereka tidak
dipercaya begitu saja — diukur ulang dari sisi kita.**

### ✅ 1. Pendaftaran domain — TERBUKTI, dan didaftarkan dengan BENAR

| Yang diuji | Hasil |
|---|---|
| Alamat Railway kita | **LOLOS**, player termuat (sebelumnya DIBLOKIR) |
| Alamat Vercel lama | **LOLOS** — tetap terdaftar sesuai permintaan |
| 5 videoId berbeda | semuanya lolos → berlaku menyeluruh, bukan per-video |

🔒 **Uji keamanan yang paling mudah terlewat — mereka TIDAK mendaftarkan terlalu luas:**

| Referer | Hasil |
|---|---|
| situs Railway milik orang lain | **DIBLOKIR** ✅ |
| situs asing acak | **DIBLOKIR** ✅ |
| subdomain tiruan `...railway.app.jahat.com` | **DIBLOKIR** ✅ |

Peringatan "tulis lengkap sampai subdomain, jangan `up.railway.app` saja" yang
ditaruh di surat benar-benar diikuti. Kalau mereka memakai pencocokan akhiran yang
longgar, uji pertama akan lolos — dan itu lubang nyata, bukan teori.

### ✅ 2. Sampul — 15 video (bukan 12), sebabnya dari mereka, kini 0 kosong

Jawaban mitra: 15 video (12 yang kita sebut + **Der Tiger**, **Civil War salinan
kedua**, **Backrooms (2026)**). Sebabnya: video baru mendapat tautan sampul hanya
**setelah penyegaran katalog harian** mereka, dan ke-15 video itu tayang sesudah
penyegaran terakhir. Mereka juga menyiapkan perbaikan supaya video baru langsung
bersampul saat tayang.

Terukur sesudahnya: beranda **20 kartu / 0 placeholder** · `/film` **0 placeholder**
(sebelumnya 12) · sampul baru dijawab **200 `image/jpeg`**.

📌 **Permintaan mereka "tarik ulang datanya dari sisi kalian" SUDAH terpenuhi
sendiri** — terbukti karena `Der Tiger` dan `Backrooms` di payload kita sudah
memakai sampul `playly-hosting-video`, dan keduanya baru ada sesudah penyegaran
mereka. Cache `playly:cadangan` memang menulis ulang dirinya tiap pengambilan
berhasil. **Nol aksi manual yang perlu dikerjakan.**

🪤 **Dua koreksi atas kesimpulan AI sendiri, keduanya dikoreksi oleh pengukuran:**

1. Sempat disimpulkan *"poster terisi oleh pengayaan IMDb kita, jadi memuji Playly
   keliru"*. **Salah** — penjelasan mitra benar dan justru lebih tepat: 15 video
   itu memang belum punya sampul di sisi mereka. Keduanya kebetulan terjadi
   berdekatan.
2. Sempat disimpulkan permintaan sampul di surat *"kemungkinan salah alamat"*
   karena `lib/playly-imdb.ts` mencatat Playly tak pernah mengirim thumbnail.
   **Salah juga** — catatan itu dari 2026-10-08 dan sudah tidak berlaku penuh;
   permintaannya tepat sasaran dan memicu perbaikan permanen di sisi mitra.

Yang TETAP benar dan terukur: poster yang tampil sekarang **campuran** —
`The Runner`, `Civil War`, `Ghosted`, `Mortal Kombat`, `The Tomorrow War` memakai
poster IMDb (`m.media-amazon.com`, dari pengayaan sisi kita), sedangkan `Der Tiger`
dan `Backrooms` memakai sampul Playly. Keduanya jalan berdampingan.

### Sisa

Butir **#4 "Playly daftarkan alamat Railway"** di tabel "Yang tersisa" → **SELESAI**.
Belum dikerjakan: 3 pesan error ber-"(Vercel)" yang terlewat (`lib/dashboard-videos.ts:394`,
`lib/external-video.ts:308`, `lib/playly.ts:229`) + 2 komentar berasumsi platform lama
(`lib/supabase.ts:132`, `lib/store.ts:125` — bukan bug, hanya alasannya basi).

---

## 2026-10-16 — AUDIT MIGRASI PUTARAN 2: 4 temuan baru, 2 sudah diperbaiki, 1 butuh mitra Playly, 1 butuh 1 menit owner

Audit menyeluruh atas permintaan owner, **dengan mengukur situs hidup** — bukan
membaca catatan. Audit 2026-10-15 memeriksa 9 hal dan menyatakan aman; putaran
ini mencari yang **tidak masuk daftar itu**.

### 🔴 TEMUAN 1 — gerbang domain Playly belum memuat alamat Railway (BELUM beres, butuh mitra)

Playly memblokir penyematan dari domain yang belum didaftarkan **di sisi mereka**.
Diuji dengan satu alamat embed sungguhan, 4 Referer:

| Referer | Hasil |
|---|---|
| `dramaapp-production-9e88.up.railway.app` | 🔒 **DIBLOKIR** — "Situs ini belum diizinkan" |
| `dramaapp.vercel.app` | ✅ lolos, player termuat |
| situs asing acak | 🔒 diblokir (gerbangnya aktif & membedakan) |
| tanpa Referer | lolos |

⚠️ **Keduanya membalas HTTP 200** — pemantauan berbasis status code tak akan
pernah menangkapnya.

**Lingkup sebenarnya (dugaan awal AI dikoreksi oleh pengukuran):** penonton
**TIDAK** terdampak. `/film` & `/tonton/[id]` memakai pemutar sendiri
(`PlaylyPlayer`, sejak 2026-09-09), dan video aslinya presigned URL **Cloudflare
R2** — diuji: **206 `video/mp4`** dengan Referer Railway, normal. Yang kena hanya
jalur `<iframe>`: **pratinjau di panel admin** (`PlaylyVideoPicker`) dan halaman
uji internal `/video-eksternal` (`noindex`).

**Kenapa tetap harus dibereskan:** satu-satunya alamat kita yang terdaftar di
Playly adalah **Vercel** — alamat yang akan ditutup. Sesudah itu nol alamat kita
yang terdaftar, dan jalur iframe mati tanpa jalan mundur cepat (pendaftaran ada di
sisi mitra, bukan sesuatu yang bisa kita ubah sendiri).

✅ **DIKONFIRMASI OWNER DENGAN MATA SENDIRI (2026-10-16).** Owner membuka
`/admin/videos/playly` → klik video **The Runner** → kotak "Video terpilih"
menampilkan **"Situs ini belum diizinkan"**. Jadi temuan ini tidak lagi
bersandar pada pengukuran AI saja. videoId yang terlihat: `1792063568974` —
diuji ulang dan hasilnya sama (Railway DIBLOKIR, Vercel lolos).

📨 **BERKAS SIAP KIRIM — `docs/surat-mitra/2026-10-16-pesan-ke-playly.txt`**
Teks polos **ASCII murni + CRLF** (owner minta bentuk notepad supaya mudah
dikirim dan tidak salah paste): nol markdown, nol emoji, nol em-dash, nol kutip
melengkung — jadi tak ada karakter yang berubah jadi simbol aneh saat ditempel ke
chat/email. 91 baris. Owner tinggal buka di Notepad → Ctrl+A → Ctrl+C.
Dua perintah `curl` di dalamnya **dijalankan persis seperti tertulis di berkas**
(termasuk pemenggalan barisnya) dan keduanya bekerja — bukan ditulis dari ingatan.
Isinya 2 permintaan: daftarkan alamat Railway, dan 12 sampul kosong.

Versi `.md`-nya (`...-minta-daftarkan-domain-railway.md`) tetap disimpan sebagai
arsip + konteks internal yang **tidak** ikut dikirim.

📄 Catatan draf lama: `docs/surat-mitra/2026-10-16-minta-daftarkan-domain-railway.md`
Owner tinggal menyalin blok "Pesan siap kirim" ke chat. Sengaja **pendek** — surat
`2026-10-01-surat-ke-playly.md` panjangnya 170 baris dan **tak pernah jadi dikirim**;
keputusan owner saat itu: *"cukup beberapa kalimat lewat chat"*. Isinya memuat dua
perintah `curl` supaya mitra bisa **membuktikan sendiri** (keduanya sudah dijalankan
dan benar-benar bekerja, bukan ditulis dari ingatan). Tiga hal yang diminta tegas:
**TAMBAH** alamat Railway (jangan hapus Vercel dulu) · host ditulis **lengkap sampai
subdomain** (mendaftarkan `up.railway.app` saja akan meloloskan aplikasi Railway milik
siapa pun) · pemberitahuan akan ada satu permintaan serupa kalau domain sendiri jadi dibeli.
Surat itu juga menyebut apa adanya bahwa penonton **tidak** terdampak sekarang, tapi ada
**tenggat nyata**: sesudah Vercel ditutup (paling cepat 26 November) nol alamat kita terdaftar.

### ✅ TEMUAN 2 — teks "di Vercel" di panel admin (DIPERBAIKI)

8 tempat menyuruh owner mengatur env **"di Vercel"** — panel yang sudah bukan
tempatnya, dan yang sebentar lagi tidak ada. Diganti **"panel hosting (Railway)"**.
Yang diperbaiki: halaman webhook Playly (2×), form kunci Playly, pesan error
`hardlink`, `scan`, `agent/video-base` (2×), `coins/topup`, komentar `lib/midtrans.ts`.

🪤 **Sapuan pertama melewatkan 3 di antaranya** — grep-nya memakai pola `"di Vercel"`
sedangkan teksnya berbunyi `"di env Vercel"`. Ketemu hanya karena hasilnya
diperiksa ulang, bukan dipercaya.

**Yang SENGAJA TIDAK diubah: catatan SEJARAH.** Kalimat seperti *"Terbukti
2026-09-01: kunci Supabase di Vercel tertinggal versi lama"* adalah fakta yang
sudah terjadi — mengubahnya jadi "Railway" berarti memalsukan sejarah dan
menghapus pelajarannya. **Aturan: ganti INSTRUKSI, jangan sentuh CATATAN.**

Pesan `topup` sekalian diperkuat: dulu menyarankan `ENABLE_DEMO_TOPUP=1` tanpa
peringatan — sekarang menyebut tegas bahwa itu **hanya untuk komputer sendiri**
dan memasangnya di server membuat koin bisa dicetak tanpa pembayaran.

### ✅ TEMUAN 3 — pengaman yang kedaluwarsa tanpa satu baris kode berubah (DIPERBAIKI)

`app/api/admin/upload/route.ts` menulis video ke `public/videos`. Komentarnya
menyebut alasan kenapa itu dianggap aman: *"hanya berfungsi di lingkungan LOKAL
(**filesystem Vercel read-only**)"*. Itu bukan sekadar catatan — itu **satu-satunya
pengamannya**, dan ia berupa jaminan PLATFORM, bukan kode.

Pindah ke Railway mencabutnya:

| | dulu (Vercel) | kini (Railway, tanpa pagar) |
|---|---|---|
| Unggah | **GAGAL** — admin langsung tahu | **BERHASIL** |
| Berkasnya | — | **hilang saat deploy berikutnya** |
| Entri dramanya | — | tetap di database → katalog menunjuk video yang tak ada |
| Pesan error | ada | **nol** |

**Diperbaiki dengan memagari, bukan menghapus** (nol pemanggil di UI, tapi
`presentasi/` masih menyebutnya sebagai kemampuan; memagari memulihkan pengaman
tanpa menghilangkan apa pun). Pagar: `lib/unggah-lokal.ts`, dipanggil **sesudah
cek admin** (jangan bocorkan info lingkungan ke orang asing) tapi **sebelum
`formData()`** (badan permintaan bisa ratusan MB — tak ada gunanya ditelan lalu
ditolak). Sejalan rak owasp A10:2025 *gagal-AMAN / default-deny*.

🪤 Efek ikutan yang ikut ketemu: `app/api/download/route.ts` punya jalur cadangan
yang menyajikan berkas dari `public/videos`. Hari ini folder itu **kosong di
container** (nol berkas ter-track di git) — jadi jalurnya mati. Unggahan yang
berhasil akan **MENGISINYA**, menghidupkan jalur itu dengan isi yang lenyap tiap
deploy. Komentarnya diperbarui supaya alasannya benar.

⚠️ Komentar di `download/route.ts` soal "3% jatah bulanan Vercel" **tidak dihapus**,
tapi diberi catatan bahwa alasannya **tetap berlaku** di Railway (bandwidth & jam
CPU container juga dihitung) — supaya tak ada yang mengembalikan proxy dengan
alasan "kan sudah bukan Vercel".

### 🟡 TEMUAN 4 — butuh 1 menit owner, dan ini yang paling mahal kalau salah

`ENABLE_DEMO_TOPUP` membuat siapa pun yang login bisa **mencetak koin tanpa
membayar**, langsung ke database produksi. Dokumen migrasi sudah menandainya
**"JANGAN DIISI"**, dan ia memang tak pernah ada di Vercel → risiko rendah. Tapi
yang ada baru **instruksi, bukan bukti**: AI tak punya akses panel Railway, dan
ini tak bisa diukur dari luar tanpa akun penonton.

✅ **TERTUTUP 2026-10-16 — terbukti dari LAYAR PANEL, bukan dari instruksi dokumen.**
Owner membuka Railway → Variables: **14 Service Variables**, dan `ENABLE_DEMO_TOPUP`
**TIDAK ADA** di antaranya. Yang terdaftar: `SUPABASE_URL` · `SUPABASE_SERVICE_ROLE_KEY` ·
`AUTH_SECRET` · `ADMIN_PASSWORD` · `NEXT_PUBLIC_VIDEO_BASE_URL` · `HARDLINK_AGENT_SECRET` ·
`PLAYLY_ENCRYPTION_KEY` · `PLAYLY_API_KEY` · `PLAYLY_WEBHOOK_SECRET` · `DASHBOARD_API_URL` ·
`DASHBOARD_API_KEY` · `DASHBOARD_API_KEY_HEADER` · `OMDB_API_KEY` · `NEXT_PUBLIC_SITE_URL`
(+8 variabel bawaan Railway). Jangan diperiksa ulang.

📌 Catatan untuk seksi penyegelan variabel di atas: angkanya kini **14, bukan 13** —
`NEXT_PUBLIC_SITE_URL` ditambahkan 2026-10-15.

### 🔎 TEMUAN 5 (2026-10-16 sore) — 12 sampul video kosong: BUKAN akibat migrasi

Owner melihat 12 kartu berisi kotak abu berikon film di halaman depan. Itu
placeholder `KartuVideo.tsx:47`, digambar persis saat `video.thumbnail` kosong.
Enam kemungkinan diuji dan **semuanya tersingkir**:

| Kemungkinan | Hasil |
|---|---|
| Akibat migrasi / gerbang domain Playly | ❌ alamat sampul **200 `image/jpeg`** dari 3 Referer berbeda |
| `next/image` menolak host baru Playly | ❌ memakai `<img>` biasa — `remotePatterns` tak berlaku |
| CSP / COEP situs kita | ❌ **nol** header CSP/COEP di respons |
| Browser owner memblokir | ❌ owner buka alamat sampul langsung → gambar tampil |
| Pembaca sampul kita rusak | ❌ **8 dari 20 kartu tampil** — kalau rusak, kosong semua |
| **12 video memang tanpa sampul di Playly** | ✅ dugaan tersisa |

⚠️ **Dugaan terakhir BELUM diverifikasi dari sumber** — `/api/catalog` Playly kini
menolak tanpa API key (`missing_key`). Karena itu surat ke mitra **meminta mereka
mengecek**, bukan menyatakannya sebagai fakta. Daftar 12 judulnya sudah masuk ke
`docs/surat-mitra/2026-10-16-minta-daftarkan-domain-railway.md` sebagai permintaan
kedua, digabung ke surat yang sama karena owner belum sempat mengirimnya.

🪤 **Dua kesalahan AI sendiri di penelusuran ini, keduanya ketahuan hanya karena
hasilnya diperiksa ulang:** (1) dugaan pertama `next/image` menolak host Playly —
salah, posternya `<img>` biasa; (2) hitungan `<img>` sempat dilaporkan **1** padahal
sebenarnya **110** — pola `grep` ber-escape rusak saat HTML dipipe lewat variabel
shell. **Aturan: untuk HTML satu-baris raksasa, simpan ke berkas dulu lalu `grep -o | wc -l`;
`grep -c` menghitung BARIS, bukan kemunculan.**

📌 `lib/playly.ts:713` mencatat per 2026-10-06 `seo.thumbnailUrl` terisi di 169 dari
172 video — sampul kosong di sebagian kecil video memang sudah pernah terjadi.

### ✅ Terbukti AMAN putaran ini — jangan diperiksa ulang

| Diperiksa | Hasil terukur |
|---|---|
| **Env parity** | 22 env dibaca kode, 21 terdaftar pindah; yang ke-22 (`ALLOW_FILE_MODE`) justru pagar yang **sengaja** dikosongkan |
| **Cookie sesi** | host-only, **tanpa** `domain:` dipatok → nol bug lintas domain |
| **Optimasi gambar** | jalan (`image/avif`) |
| **ISR** | jalan (`x-nextjs-cache: STALE`), edge `sin1` |
| **Video penonton** | 206 `video/mp4` lewat R2 |
| **Midtrans** | belum aktif (nol kunci) → webhook pembayaran belum jadi isu |
| **Mode berkas** | `/api/health` → `sumberData: database` |

Catatan kecil, bukan masalah: gambar hasil optimasi Railway **~74% lebih besar**
dari Vercel (38 KB vs 22 KB pada berkas yang sama), dan **tak ada lapisan CDN** di
depan container — semua trafik sampai ke server. Keduanya konsekuensi wajar
pindah dari platform ke container.

### Gerbang §6 — urutan benar

`rm -rf .next` → build **0** → tsc **0** → **102 berkas / 1473 tes hijau**
(dari 100/1466 = +2 berkas, +7 tes) · nol env ter-stage · nol pola nilai rahasia.

🪤 Dua kali tes baru merah dan **keduanya menemukan hal benar**: (1) `process.env`
menolak ditulis lewat `defineProperty` → dipakai `vi.stubEnv`, API resmi vitest;
(2) pagar Supabase ikut memicu saat `NODE_ENV=production` tanpa env database —
**bukti pagar itu bekerja**; dilewati dengan `ALLOW_FILE_MODE=1`, saklar resmi
yang memang disediakan `lib/supabase.ts:62`, bukan dengan mengakali.

Pagar diuji **dua sisi** supaya terbukti MEMBEDAKAN: produksi → **503 sebelum
badan permintaan dibaca**; development → lolos pagar sampai validasi judul (400),
nol berkas ditulis. Tanpa sisi kedua, pagar yang keliru dan selalu menolak pun
akan tampak hijau.

✅ **DIRILIS 2026-10-16 di `bfb42fc`** atas izin owner — dual push tuntas, fast-forward,
selisih 0/0 (diverifikasi SESUDAH push). 3 commit: `b789ec9` pagar unggah · `00b1760`
teks panel admin · `bfb42fc` catatan audit. Ketiga pemeriksa **success** (Vercel,
Railway, Penjaga Kebocoran Rahasia). Situs diukur sesudah deploy: health `database` ·
`/`, `/film`, `/discover`, `/katalog` **200** · endpoint admin tetap **401**.

⚠️ **Satu hal TIDAK terbukti dari luar:** teks panel admin yang baru butuh login untuk
dilihat — Next.js hanya memuat chunk isi admin sesudah sesi ada (15 chunk anonim memuat
nol teks baru DAN nol teks lama). Yang terbukti cuma deploy sukses atas SHA yang memuat
perubahannya. **Owner membuktikan dalam 2 klik:** login → `/admin/webhooks/playly` →
langkah 1 harus berbunyi "di panel hosting (Railway)".

---

## 2026-10-15 (malam) — 3 pekerjaan tersisa dimajukan sejauh yang bisa tanpa owner: robot uji-pulih DIBUAT & DIUJI, bahan pengajuan domain SIAP, Vercel diukur ulang

✅ **DIRILIS 2026-10-16 di `700ad2c`** atas izin owner — dual push tuntas ke `origin` +
`dramaku`, fast-forward, nol paksaan, selisih 0/0 (diverifikasi SESUDAH push). 3 commit:
`b167d61` robot uji-pulih · `09b3605` pengingat Vercel · `700ad2c` dokumen.
**Penjaga Kebocoran Rahasia success** — pemeriksa yang semula akan merah. Kedua platform
**success**: Vercel + Railway. Rincian rilis & rollback: `antrean-deploy.md`.

### Yang berubah — 5 berkas baru, 4 dokumen diperbarui

| Berkas | Isinya |
|---|---|
| `.github/workflows/uji-pulihkan-backup.yml` | robot uji pulih, **manual saja** (nol jadwal) |
| `.github/workflows/pengingat-tutup-vercel.yml` | pengingat 2026-11-26, mingguan, **hapus setelah Vercel ditutup** |
| `scripts/uji-pulihkan-backup.mjs` | 3 pagar + pembanding; dipisah dari workflow supaya **bisa diuji tanpa GitHub** |
| `tests/uji-pulihkan-backup.test.ts` | 19 tes penjaga |
| `docs/pengajuan-domain-sendiri.md` | bahan pengajuan owner → atasan, harga sudah dicek |
| `docs/uji-pulihkan-backup.md` | status "PENDING" → "alatnya siap", rute 2 jadi prosedur konkret |
| `HANDOFF.md` · `antrean-deploy.md` | catatan sesi & status antrean rilis |
| `docs/lintasai/INDEX.md` | 1 entri pelajaran baru (4 hal, termasuk 2 pemeriksa repo yang menolak kerja ini) |

### Pekerjaan #2 — robot uji pulihkan backup

**Yang berubah dari sebelumnya:** dokumen lama bilang *"AI membuatkan workflow
sekali-pakai"* sebagai rencana. Sekarang workflow-nya **ada**, dan tiap
langkahnya sudah dijalankan memakai `psql` + `curl` TIRUAN — **15 skenario,
masing-masing dicek lolos DAN ditolak.**

**Owner tinggal 3 langkah** (±10 menit, sesudah punya Supabase project kosong):
buat project → pasang secret `DATABASE_URL_UJI_PULIH` (**Session pooler**, bukan
Direct connection) → Actions → Run workflow → ketik `DATABASE UJI KOSONG`.

**3 pagar, karena uji seperti ini punya 3 cara untuk "lulus" palsu:**

1. **Tujuan bukan produksi.** Ref project dicocokkan ke connection string; cocok
   = berhenti **sebelum satu perintah pun dijalankan**. Menutup Direct
   connection (ref di host) **dan** Session pooler (ref di nama pengguna).
2. **Database harus kosong.** Semua `insert` di backup berakhiran `on conflict
   do nothing` — di database yang sudah berisi, **nol baris benar-benar masuk**
   tapi `count(*)` tetap cocok dari data LAMA. Hijau tanpa bukti apa pun.
3. **Konfirmasi ketik.** Satu-satunya kasus yang tak bisa dideteksi mesin:
   connection string milik database **lain** yang kebetulan bukan produksi.

**Angka pembandingnya tidak bisa basi.** Robot membaca jumlah baris dari
komentar `-- <tabel>: N baris` di dalam **berkas backup yang sedang diuji**,
bukan dari angka yang dicatat di dokumen. Backup tanggal mana pun tetap terukur
benar tanpa ada yang perlu diperbarui.

🪤 **Dua jebakan yang ketahuan hanya karena dijalankan, bukan dibaca:**

- **`tsc` menolak berkas tes** — `bacaHarapan` terinfer mengembalikan `{}`.
  Diperbaiki di SUMBERNYA (JSDoc `Record<string, number>` di `.mjs`), bukan
  ditambal di tes.
- **Penjaga rahasia repo akan menolak commit-nya.** 8 baris di tes & komentar
  memuat pola `skema://pengguna:sandi@` yang diblokir `secret-guard.yml:55`.
  Diperbaiki dengan **merakit** connection string palsu dari potongan — bukan
  dengan melonggarkan penjaganya (§5.3). Dibuktikan: pola yang sama persis
  dijalankan ulang ke 5 berkas → **nol hit**.

🔴 **Kebocoran yang ditutup sejak awal:** log run repo publik terbaca tanpa
login, dan baris `DETAIL:` PostgreSQL memuat isi baris yang gagal (email + hash
password). Workflow memakai `VERBOSITY=terse` + hanya mencetak baris `ERROR:`.
**Diuji dengan sengaja**: `psql` tiruan memuntahkan `DETAIL:` berisi data
pribadi → yang sampai ke log hanya baris `ERROR:`, `DETAIL:` tidak muncul.

### Pekerjaan #3 — bahan pengajuan domain

`docs/pengajuan-domain-sendiri.md`, ditulis untuk dibaca **atasan owner**
(non-teknis). Harga diverifikasi, bukan dikira-kira: `.com` ±**Rp200.000/tahun**
(Rumahweb Rp195.000 per April 2026 · Niagahoster Rp160-180rb). Isinya: apa yang
hilang tiap kali alamat berubah (3 hal, ketiganya **baru saja dialami**
2026-10-15), apa yang terjadi kalau TIDAK disetujui (jawabannya: tidak ada yang
rusak — dan itu ditulis apa adanya), serta langkah sesudah disetujui.

### Pekerjaan #1 — Vercel: diukur ulang, nol yang perlu dikerjakan

Tanggalnya belum boleh (paling cepat **2026-11-26**). Yang bisa dilakukan hari
ini cuma memastikan sinyal yang memindahkan Google masih benar — **semuanya
masih benar**, diukur dari luar 2026-10-15 malam:

| Yang diukur | Hasil |
|---|---|
| Railway `/api/health` | `{"ok":true,"sumberData":"database"}` |
| Vercel akar `/` | **308** → Railway |
| Vercel `/drama/meg-2-the-trench` | **308** → Railway |
| Vercel `/robots.txt` & `/sitemap.xml` | **308** → Railway (ikut dialihkan) |
| `robots.txt` Railway | menunjuk sitemap Railway |
| Sitemap Railway | **395 URL**, **0** ber-vercel (kemarin 384 — katalog bertambah, wajar) |

### Gerbang §6 — dijalankan utuh, urutan benar

`rm -rf .next` → **build exit 0** → **tsc exit 0** → **100 berkas / 1466 tes
hijau** (naik dari 99/1447 = +1 berkas, +19 tes — persis tes baru hari ini) ·
nol berkas env ter-stage · nol pola nilai rahasia.

### Yang TIDAK dikerjakan, dan kenapa

- **Vercel tidak ditutup** — syarat waktunya belum terpenuhi. Menutup sekarang
  membuang peringkat Google yang belum pindah.
- **Uji pulih tidak dijalankan** — tak ada Supabase project kosong, dan
  membuatnya butuh akun owner.
- **Domain tidak dibeli** — itu keputusan + uang atasan owner.
- ~~Tidak ada yang di-push~~ → **owner memberi izin, DIRILIS `700ad2c`** (lihat atas).

### ✅ DIKERJAKAN atas persetujuan owner: pengingat otomatis untuk 2026-11-26

`.github/workflows/pengingat-tutup-vercel.yml`. Masalah yang ditutup: tanggal
2026-11-26 cuma tercatat di berkas ini — 6.600 baris dan direncanakan dipangkas.
Catatan yang dipangkas = pengingat yang hilang.

**Jalan tiap Senin, bukan sekali tepat di 26 November.** Cron GitHub tak punya
kolom TAHUN (`0 2 26 11 *` berbunyi tiap tahun selamanya) **dan** cuma menembak
sekali — kalau run hari itu gagal, pengingatnya hilang tanpa gejala. Yang dipakai:
jalan mingguan lalu **bandingkan tanggal di dalamnya**. Sebelum ambang ia keluar
diam-diam (nol Issue, nol berisik); sesudahnya membuka Issue. Terlewat satu
minggu masih tertangkap minggu berikutnya.

**Anti-spam:** Issue dicari dengan `state: 'all'`, bukan `'open'`. Judulnya tetap
sama tiap minggu — kalau hanya Issue terbuka yang dicek, Issue yang **sudah
ditutup owner** akan dibuatkan ulang tiap Senin dan pengingat berubah jadi
gangguan. Memakai `listForRepo`, bukan `search` (search punya jeda pengindeksan —
pelajaran dari `audit-access.yml`).

**Nol alamat baru yang bisa basi.** Satu-satunya alamat di berkas itu adalah
`dramaapp.vercel.app` — alamat yang justru mau DITUTUP, jadi ia tidak ikut
berubah saat nanti pindah ke domain sendiri. Alamat tujuannya **dibaca dari
header `Location`**, tidak ditulis. Artinya workflow ini **tidak** perlu masuk
"Daftar nilai cadangan".

**Issue yang dibuatnya bukan sekadar alarm**: memuat hasil ukur keadaan Vercel
saat itu, syarat 2 (cek Google — sengaja TIDAK diukur robot: hasil pencarian
Google tak bisa dibaca andal dari Actions), syarat 3, urutan menutup yang
mengikat, dan daftar centang penutup termasuk **"hapus workflow ini"**.

**Bukti — 7 skenario, 16 pemeriksaan, semua lulus** (skrip dijalankan di luar
GitHub dengan `github`/`core`/`fetch` tiruan dan `Date` disetir):
25 Nov diam → 26 Nov berbunyi · Issue terbuka tak diduplikat · **Issue tertutup
juga tak diduplikat** · Issue lain yang tak terkait tidak mengacaukan ·
pengukuran gagal → Issue tetap dibuat dan ditandai *"tidak terukur"* (bukan
mengarang angka) · Vercel menjawab 200 → statusnya dilaporkan apa adanya.
SHA `actions/github-script` diverifikasi ada di repo action-nya, dan sama dengan
yang sudah dipakai `audit-access.yml`.

🧪 **Diuji LANGSUNG di GitHub sesudah rilis, bukan cuma di harness lokal** — run
`38827828114` (dipicu manual 2026-10-16): **success**, baris log runtime-nya
`Belum waktunya: 2026-10-16 < 2026-11-26. Tidak ada Issue dibuat.`, dan jumlah Issue
repo tetap **4** sesudahnya. Satu run itu membuktikan tiga hal sekaligus: gerbang
tanggalnya memilih jalur yang benar, SHA action-nya sah, dan `permissions`-nya cukup.

⚠️ **Utang teknis yang DISENGAJA: uji 7 skenario itu TIDAK dijadikan tes
permanen.** Skripnya ada di dalam YAML, jadi menjalankannya dari `npm test`
butuh parser YAML yang belum ada di `package.json`. Menambah dependensi untuk
berkas yang umurnya ±6 minggu tidak sepadan. Kalau berkas ini ternyata hidup
lebih lama dari rencana, harness-nya tinggal diangkat jadi tes.

⚠️ Dua batas yang melekat: GitHub **menonaktifkan jadwal** kalau repo tak ada
commit 60 hari (repo ini aktif; kalau sempat sepi → picu manual sekali), dan
robot ini **hanya hidup di repo produksi** — Actions di cermin `ojokesusu/dramaku`
mati karena tagihan.

---

## 2026-10-15 — MIGRASI RAILWAY TUNTAS: Vercel jadi pengalihan, seluruh pagar tertutup, utang video ditutup

✅ **`NEXT_PUBLIC_SITE_URL` SUDAH DIISI & TERBUKTI JALAN (2026-10-15).** Owner
mengisinya di panel Railway; deploy ulang menyala **~60 detik** kemudian.
Terukur sesudah deploy: canonical beranda **`https://dramaapp-production-9e88.up.railway.app`**
· `robots.txt` → sitemap Railway · **0** URL ber-vercel di sitemap (dari 384) ·
384 URL utuh · health ok. Tambahan: halaman detail `/drama/meg-2-the-trench`
canonical + `og:url` ikut pindah (**prerender SSG**, jadi ini membuktikan seluruh
situs dibangun ulang) · **Vercel tidak tersentuh**, masih melayani.

**TITIK LANJUT — tinggal MENUNGGU, nol pekerjaan teknis hari ini.**

✅ **SELURUH PAGAR MIGRASI TERTUTUP 2026-10-15.** Putaran 1, 2, 3 semuanya lolos ·
5 nilai cadangan beres · Vercel mengalihkan 308 ke Railway · keepalive hijau ·
webhook & video di Railway. Sisa: **menunggu ≥6 minggu sebelum Vercel ditutup**
(syarat lengkap di seksi ⏰ di bawah).

### 🔓 TERBUKA KEMBALI karena Putaran 2 lolos: penyegelan 13 variabel Railway

Ini **sengaja ditunda** sampai Putaran 2 lolos — syaratnya kini terpenuhi.
Keputusan lengkapnya di `docs/migrasi-railway-daftar-env.md` seksi "Workspace
Railway & penyegelan variabel".

**Kenapa ini keamanan, bukan kerapian:** workspace Railway `jalurlangit-ops` punya
**±10 Admin** (akun kerja atasan owner, berisi 18 project rekan lain). Dokumentasi
Railway menyatakan *"Workspace admins can access every project"*, dan pembatasan
per-project **tidak bisa menolong** (Access Groups hanya ada di paket Enterprise).
Artinya **saat ini ±10 orang bisa membuka tab Variables DramaKu dan membaca kunci
induk database** (`SUPABASE_SERVICE_ROLE_KEY`). **Sealed Variables** membuatnya
write-only: Railway tetap menyuntikkan nilainya ke aplikasi, tapi tak seorang pun
bisa membacanya lagi — termasuk owner.

⚠️ **PERMANEN & TAK BISA DIBATALKAN.** Nilai masih bisa ditimpa, tapi **tak pernah
bisa dibaca lagi**, dan tak bisa dikembalikan ke mode biasa. Urutannya mengikat:

1. **Salin dulu 13 nilainya ke pengelola password** — sesudah disegel, Railway
   bukan lagi tempat mengambilnya.
2. ⚠️ **Jangan percaya `.env.railway.local` sebagai sumber.** Dua nilai di sana
   sudah BASI: `PLAYLY_WEBHOOK_SECRET` (mitra menggantinya 2026-10-14) dan
   `HARDLINK_AGENT_SECRET` (dibuat ulang 43 karakter saat migrasi PC backup).
   Ambil dari panel Railway yang hidup, selagi masih bisa dibaca.
3. Baru segel.

⏸️ **KEPUTUSAN OWNER 2026-10-15: TUNDA — jangan tawarkan lagi sebelum domain
sendiri dibeli.** Alasannya: owner belum terbiasa dengan Railway, dan menyegel
secara permanen di alat yang belum dikuasai berarti kehilangan kemampuan
memeriksa nilai saat sedang paling butuh. Momen beli domain = titik evaluasi
alami untuk membahasnya lagi.

**Risiko yang TETAP ADA selama ditunda** (bukan untuk menakuti, tapi jangan
sampai hilang dari catatan): ±10 Admin workspace masih bisa membaca
`SUPABASE_SERVICE_ROLE_KEY`. Kalau salah satu akun mereka jebol, database
dramaapp ikut terbuka. Memundurkan penyegelan **tidak memperbesar** risikonya —
tapi juga **tidak mengecilkannya**.

### 💡 Langkah separuh yang AMAN dan bisa dikerjakan kapan saja

**Salin 13 nilai variabel Railway ke pengelola password — tanpa menyegel apa pun.**
Ini langkah 1 dari penyegelan, tapi berdiri sendiri: **nol permanen, nol risiko,
bisa dibatalkan**. Gunanya di luar penyegelan:

- Saat ini sebagian nilai cuma ada di **dua** tempat: panel Railway + berkas
  `.env.railway.local` di satu komputer. Komputer itu rusak + akses Railway
  hilang = nilai itu hilang.
- Kalau nanti jadi menyegel, pekerjaannya tinggal satu langkah, bukan tiga.

⚠️ Jangan menyalin dari `.env.railway.local` — dua nilai di sana **basi**
(`PLAYLY_WEBHOOK_SECRET` diganti mitra 2026-10-14, `HARDLINK_AGENT_SECRET`
dibuat ulang 43 karakter). Ambil dari panel Railway yang hidup.

---

## ⏰ PENGINGAT: MATIKAN `https://dramaapp.vercel.app` — JANGAN SEBELUM SYARATNYA TERPENUHI

**Pengalihan 308 mulai hidup 2026-10-15.** Vercel sekarang cuma penunjuk jalan.

### Kapan boleh ditutup — pakai KRITERIA, bukan sekadar tanggal

Tutup hanya kalau **ketiganya** benar:

1. ⏳ **Sudah lewat ≥6 minggu** sejak 2026-10-15 → paling cepat **2026-11-26**.
2. 🔍 **Google sudah memindahkan alamatnya.** Cari di Google `site:dramaapp-production-9e88.up.railway.app`
   — harus muncul banyak halaman. Lalu cari `site:dramaapp.vercel.app` — harus
   tinggal sedikit/nol. Kalau masih kebalikannya, **tunggu lagi**; menutup
   sekarang membuang peringkat yang belum pindah.
3. ✅ **Daftar "WAJIB sebelum menutup" di bawah sudah dikerjakan semua.**

Kenapa pakai kriteria, bukan tanggal saja: lama perpindahan tergantung seberapa
sering Google merayapi situs ini — tak ada yang bisa menjaminnya dari kalender.

### ✅ SELESAI 2026-10-15 — 5 nilai cadangan sudah TIDAK lagi menunjuk Vercel

Semuanya dulu **gagal senyap**: nol error, nol gejala, baru terasa dari akibatnya.
Kelimanya kini menunjuk `https://dramaapp-production-9e88.up.railway.app`.

| # | Tempat | Yang dicegah |
|---|---|---|
| 1 | `lib/site.ts` `DEFAULT_SITE_URL` | canonical + sitemap + robots mengarahkan Google ke ketiadaan |
| 2 | `.github/workflows/keep-db-awake.yml` `SITES` | robot menyapa situs mati → database bisa tertidur tanpa ada yang tahu |
| 3 | `pc-backup-agent/start-video-services.ps1` `$SITUS_URL` | **paling berbahaya** — agent melapor ke ketiadaan → **seluruh video mati**, indikator tetap hijau |
| 4 | `scripts/e2e-tahap7.mjs` `BASE` | uji diam-diam menguji situs salah → "lulus" yang tak berarti |
| 5 | `KEEPALIVE_SITES` di **kedua** repo GitHub | sama seperti #2. Ini setelan **panel**, bukan repo — `git grep` tak menemukannya |

Plus 2 kosmetik ikut dibereskan: `optimalkan-film.ps1` (pesan ke operator) dan
`gen-supabase-sql.mjs` (komentar di SQL hasil). Komentar di
`start-video-services.ps1:670` yang menyebut alamat Vercel harfiah ditulis ulang
memakai `$SITUS_URL` supaya tak basi lagi saat domain pindah.

**Bukti:** build lokal dijalankan **dengan env sengaja kosong** (= memaksa jalur
cadangan) → canonical `https://dramaapp-production-9e88.up.railway.app` ·
`robots.txt` → sitemap Railway. Gerbang: build **0** · tsc **0** ·
**99 berkas / 1447 tes**.

⚠️ **#3 BELUM hidup di PC backup.** `start-video-services.ps1` dijalankan dari
salinan di PC backup yang **disalin/`git pull` MANUAL**
(`start-dramaapp-web.ps1:21`, `docs/migrasi-railway-pc-backup.md:15`). Mengubah
berkas di repo **tidak** mengubah apa pun di mesin itu — **langkah manusia yang
masih tersisa.** Tidak mendesak: selama env `DRAMAAPP_SITUS_URL` di sana masih
terisi benar (per 2026-10-14 terisi + lulus uji restart), nilai cadangan ini
tak pernah terpakai. Ia jaring pengaman untuk hari ketika env itu hilang.

🪤 **Gerbang menangkap tes saya sendiri.** `tests/site-url-pagar.test.ts`
mematok `"https://dramaapp.vercel.app"` apa adanya, jadi langsung merah begitu
nilai bawaannya dipindah — padahal nol yang rusak. Dibetulkan **bukan** dengan
menukar satu alamat jadi alamat lain (akan pecah lagi saat domain berganti),
melainkan menguji **perilakunya**: hasilnya alamat `https` yang sah DAN bukan
alamat Vercel yang sudah dipensiunkan.
**Aturan: tes yang mematok alamat/versi apa adanya akan jadi beban tiap kali
nilai itu sah berubah — kunci perilakunya, bukan nilainya.**

📌 **Daftar rujukan tunggal** supaya pergantian domain berikutnya tidak jadi
perburuan: `docs/migrasi-railway-tahap6-pindah-domain.md` seksi
**"Daftar nilai cadangan"**. Tiap tempat di atas juga diberi komentar yang
menunjuk ke sana.

### 🔐 Juga saat menutup: BERSIHKAN SECRET DORMAN DI PANEL VERCEL

Project Vercel masih menyimpan env produksi lengkap (`SUPABASE_SERVICE_ROLE_KEY`,
`PLAYLY_ENCRYPTION_KEY`, `AUTH_SECRET`, `ADMIN_PASSWORD`, dst). Sesudah tak
dipakai, itu **permukaan risiko yang menganggur**. Saat menutup: hapus
project-nya, atau minimal kosongkan env-nya.
✅ Sudah diperiksa 2026-10-15: **deployment Vercel yang lama TIDAK bisa dibuka
publik** — diuji, dijawab `302` ke `vercel.com/sso-api` (Deployment Protection
menyala). Jadi tak ada jalan pintas lewat URL deployment lama.

### Cara menutup (urutannya mengikat)

1. Kerjakan 5 butir "WAJIB" di atas → dorong → verifikasi.
2. **Jangan hapus project Vercel langsung.** Matikan dulu dengan membuang
   domain/aliasnya, **amati 1-2 minggu** — kalau ada yang ternyata masih
   memanggilnya, masih bisa dikembalikan.
3. Baru hapus project + secret-nya.

Rollback selama tahap 2: pasang kembali aliasnya.

---

## 🔎 HASIL AUDIT MIGRASI VERCEL → RAILWAY (2026-10-15)

Diperiksa menyeluruh atas permintaan owner. Dibagi: yang **terbukti aman** (jangan
diperiksa ulang, buang waktu), dan yang **masih terbuka**.

### ✅ Sudah diperiksa & AMAN — 9 hal

| Yang diperiksa | Hasil |
|---|---|
| Paket khusus Vercel (`@vercel/*`) | **nol** → kode tak bergantung platform Vercel |
| `vercel.json` | hanya `redirects` — nol cron, nol functions |
| Workflow backup (`backup-dramaapp` / `backup-schemas`) | kata "dramaapp" di sana = **nama schema database**, bukan alamat situs → **tak terpengaruh** penutupan Vercel |
| Supabase Auth | **tidak dipakai** (auth sendiri) → nol daftar "Redirect URL" yang perlu diubah |
| Pengiriman email | **nol** → tak ada tautan lama tertanam di email penonton |
| Iklan sponsor ber-link Vercel | ada di backup lama, tapi database hidup menjawab `{"ads":[]}` → **tidak ada** |
| `DASHBOARD_API_URL` | dipanggil **server-side** (nol berkas `"use client"`) → CORS tak relevan |
| Deployment Vercel lama | terlindungi SSO (`302` ke login) → tak bisa dibuka publik |
| Webhook Playly · video PC backup · keepalive | ketiganya di Railway & **terbukti jalan** |

### ✅ SELESAI 2026-10-15 — "Ubuntu 26 dalam 3 hari" DIUJI, ternyata TIDAK merusak

Dikerjakan dengan **mengukur dulu**, bukan menambal karena takut tenggat.

**1. Ubuntu 26 diuji sungguhan — AMAN, jadi `runs-on: ubuntu-latest` SENGAJA
TIDAK diubah.** Label `ubuntu-26.04` ternyata **sudah tersedia hari ini**, jadi
masa depan bisa diuji sekarang. Dijalankan di branch `ci/uji-ubuntu-26`:

| Uji | Hasil |
|---|---|
| `keep-db-awake` di `ubuntu-26.04` | **success** (log: `Image: ubuntu-26.04`) |
| `backup-dramaapp` di `ubuntu-26.04` | **success**, 125 baris, tiap tabel cocok hitungan server |
| **Kombinasi sebenarnya**: action baru **+** `ubuntu-26.04` | **success** · Node **24.21.0** · `✓ terunggah` · `✓ terbukti ada di bucket (126.124 byte)` · **ANNOTATIONS KOSONG** |

🪤 **Jebakan yang hampir menipu:** run pertama dengan action baru melaporkan
`Image: ubuntu-24.04` — karena `ubuntu-latest` **belum** pindah (baru 19 Okt).
Jadi yang terbukti baru "action baru di Ubuntu 24", **bukan** keadaan masa depan.
Wajib diuji sebagai **kombinasi**, dengan `ubuntu-26.04` ditulis eksplisit.

**Kenapa `ubuntu-latest` dibiarkan:** sudah terbukti jalan di Ubuntu 26, jadi
mem-pin berarti menambah pekerjaan rawat selamanya tanpa manfaat terukur.
❓ Batas jujur: image Ubuntu 26 pada 19 Okt bisa sedikit berbeda dari yang diuji
hari ini — ini bukti kuat, bukan jaminan.

**2. Peringatan "Node 20" DICABUT — dan catatan lama saya KELIRU soal ini.**
Catatan sebelumnya menulis *"`node-version: '20'` layak dinaikkan ke 22"*. Itu
**mencampur dua hal berbeda**. Pesan asli GitHub dari run sungguhan:

> *"Node.js 20 is deprecated. The following actions target Node.js 20 but are
> being **forced to run on Node.js 24**: actions/checkout, actions/setup-node"*

Yang dimaksud GitHub = **Node yang menjalankan ACTION-nya**, bukan Node untuk
script kita. Perbaikannya menaikkan versi action-nya, bukan `node-version`.
Keduanya tetap dikerjakan (lihat di bawah), tapi sebabnya beda.

**3. Yang diubah — 10 baris, semua dipin SHA:**

| Action | Dari | Ke |
|---|---|---|
| `actions/checkout` | v4 | **v7.0.1** (node24) |
| `actions/setup-node` | v4 | **v7.1.0** (node24) |
| `actions/github-script` | v7 | **v9.0.0** (node24) |
| `actions/upload-artifact` | v4 | **v7.0.2** (node24) |
| `node-version` (script kita) | `'20'` | **`'24'`** |

`node-version` dinaikkan karena **Node 20 sudah EOL sejak April 2026** — tak
dapat tambalan keamanan lagi — dan komputer owner sendiri jalan Node 24
(menyamakan dev & CI). `keep-db-awake.yml` **tidak** ikut berubah: ia tak memakai
action sama sekali.

**4. Cakupan uji — jujur apa yang BELUM terbukti:**

| Action | Dibuktikan di |
|---|---|
| `checkout@v7` | ✅ `backup-dramaapp` **dan** `secret-guard` (3 run, semua success) |
| `setup-node@v7` + Node 24 | ✅ `backup-dramaapp` (log: `node/24.21.0`) |
| `github-script@v9` | ✅ `audit-access` — jumlah Issue **4 → 4**, nol duplikat → API pencarian memang jalan di v9 |
| `upload-artifact@v7` | ❌ **BELUM diuji** — hanya dipakai `backup-schemas.yml`, yang jadwalnya memang sudah dimatikan dan gagal lebih dulu di langkah `pg_dump`. Risiko mendekati nol (tak akan jalan kecuali ada yang menyalakannya), tapi **jangan diklaim terbukti** |
| `ai-review.yml` | ❌ tak bisa dijalankan manual (hanya saat PR) — tapi **kedua action di dalamnya sudah terbukti** di workflow lain |

### ✅ SELESAI 2026-10-15 — tumpukan 4 Issue cek-akses dibereskan + robotnya disetel ulang

**Akar masalahnya: tugasnya MUSTAHIL, bukan kelalaian.** Pengingat itu menyuruh
membandingkan akses dengan `lintasai-portfolio.yml` dan membuka
`docs/ACCESS_CONTROL_NREPO.md`. Dicari di seluruh repo termasuk folder kit:
**keduanya tidak pernah ada** — satu-satunya tempat nama itu disebut adalah
workflow pengingatnya sendiri. Jadi 4 bulan (Juli–Oktober) robot membuka tugas
yang tak bisa diselesaikan siapa pun.

> 🪤 **Pelajaran: pengingat yang menyuruh membuka berkas tak-ada akan SELALU jadi
> tumpukan. Periksa rujukannya masih hidup sebelum menyalahkan orangnya.**

**Cek-akses sungguhan DIJALANKAN** (baca-saja, nol akses dicabut), hasilnya
ditulis di Issue #4 lalu keempat Issue ditutup. **Peta aksesnya sekarang punya
rumah: `docs/akses-dan-kepemilikan.md`** — dibuat dari audit nyata, isinya NAMA
saja (nol nilai secret), lengkap dengan 6 perintah salin-tempel untuk mengulang.

**Robot disetel ulang (`0454ff9`)** — 2 perubahan perilaku, diuji sungguhan
(run `38673774585`): isi Issue menunjuk berkas yang **benar-benar ada** · dan ia
**menutup sendiri** pengingat bulan lain yang menggantung. Bukti: #1 #2 #3
tertutup dengan komentar penunjuk, #4 dipertahankan, nol duplikat.
Juga: dipakai `issues.listForRepo` **bukan `search`** (search punya jeda
pengindeksan + kuota — versi lama sampai perlu menelan error-nya). Izin tetap
minimum `issues: write`, dan robot **tetap tidak pernah mencabut akses siapa pun**.

### 🔎 Temuan audit akses — 5 hal, lengkapnya di `docs/akses-dan-kepemilikan.md` §5

| | Temuan |
|---|---|
| ❓ | **`ojokesusu` ternyata ORGANISASI, bukan orang.** Pemilik/anggota org otomatis bisa mengakses repo di dalamnya **tanpa muncul di daftar collaborator**, dan daftar anggotanya tak terbaca token owner. Jadi *"siapa saja yang bisa melihat seluruh kode kita?"* **BELUM terjawab penuh** — hanya pemilik org yang bisa menjawab |
| ✅ | ~~Remote `official` 404~~ — **SUDAH DIHAPUS 2026-10-15** atas izin owner. Diperiksa dulu: **nol ref** pernah tertarik → nol data hilang. Sesudahnya `git fetch --all` **exit 0** (sebelumnya selalu error sejak 2026-09-02), dual push utuh. Yang dihapus **hanya catatan alamat di komputer owner, bukan repo di GitHub**. Pembalikan: `git remote add official https://github.com/projectraden/backup-dramaapp.git` |
| 🔵 | **`ai-review.yml` DIPUTUSKAN TETAP DIPAKAI** (tidak dihapus). Koreksi atas penilaian AI sebelumnya: ia **gagal KERAS, bukan diam-diam** — `.github/scripts/ai-review.cjs:53` melempar `ANTHROPIC_API_KEY tidak diset` lalu `exit 1`, jadi muncul silang merah di PR dengan pesan jelas. Ongkos menyimpannya nol (hanya menyala saat ada PR ke `main` dari repo yang sama — tak pernah terjadi). ❓ Kalau suatu saat dinyalakan: `ai-review.cjs:26` masih memakai model `claude-opus-4-8` yang sudah ketinggalan |
| ⚠️ | **`ai-review.yml` tak bisa bekerja** — `ANTHROPIC_API_KEY` tidak ada, dan belum pernah jalan sekali pun. ~~Kepercayaan palsu~~ → **dikoreksi**, lihat baris 🔵 di bawah: ia gagal KERAS, bukan diam-diam. Keputusan owner 2026-10-15: **tetap dipakai, jangan dihapus** |
| ⚠️ | **Repo cermin nol secret** — jadi robotnya tetap mandul walau tagihan rekan dibayar |
| 🔵 | **Repo produksi PUBLIK** (diketahui & disengaja). Secret aman di GitHub Secrets, tapi `HANDOFF.md` kini memuat banyak detail operasional yang **bisa dibaca siapa saja** |

Akses repo sendiri **bersih**: produksi cuma `masradenbagus89-ui` (admin), nol
undangan tertunda, nol deploy key. Cermin: `yusufscorpio` + owner, keduanya
`maintain`.

### ~~🔴 MENDESAK — tak ada hubungannya dengan migrasi, tapi jatuh tempo 3 HARI LAGI~~ (SUDAH DIKERJAKAN, lihat di atas)

**`ubuntu-latest` pindah ke Ubuntu 26 pada 19 Oktober 2026.** Mengenai
**SEMUA 6 workflow** repo ini — termasuk **backup harian** yang baru berhasil
dijalankan 2026-10-14 setelah perjuangan panjang. Kalau ada yang pecah, backup
berhenti **diam-diam**.
Juga: **Node 20 sudah deprecated** di Actions — dipakai `ai-review.yml` dan
`backup-dramaapp.yml` (`node-version: '20'`), layak dinaikkan ke 22.

⚠️ Ini **bukan** akibat migrasi. Ia hanya kebetulan jatuh tempo di minggu yang
sama, dan risikonya lebih besar daripada sisa pekerjaan migrasi mana pun.

### ⏸️ Tertunda dari SEBELUM migrasi (bukan akibat migrasi)

1. ✅ **Putaran 2 (login admin) LOLOS 2026-10-15** — pagar terakhir migrasi
   tertutup. Diuji owner di **jendela incognito** (penting: incognito tak membawa
   sesi lama, jadi ini login dari NOL di Railway, bukan sesi sisa dari Vercel) di
   alamat `dramaapp-production-9e88.up.railway.app/admin/videos/playly`:
   masuk sebagai "Mas radenbagus89" · **Admin → Videos → Playly terisi 339 video**.
   Dicocokkan dengan sumber terpisah: sitemap Railway hidup memuat **339** halaman
   `/tonton/` — **angka identik**, jadi panel itu membaca data produksi sungguhan.
   Dua butir lain sudah lolos sebelumnya: kartu status katalog (dibuktikan Putaran
   3) dan Webhooks Playly (`401` bukan `503`).
2. **Uji pulihkan backup** pending — butuh satu Supabase project kosong. Sampai
   itu dikerjakan, kalimat jujurnya "ada berkas backup yang konsisten", **bukan**
   "punya backup yang terbukti pulih" (`docs/uji-pulihkan-backup.md`).
3. ✅ **`ReleaseMutex` DIPERBAIKI 2026-10-15** — seluruh sisa script dibungkus
   `try { ... } finally { ReleaseMutex }`, 44 baris ditambah, **0 dihapus**,
   indentasi isi sengaja tak diubah supaya perbaikan sekecil ini tak tenggelam
   saat ditinjau. Satu blok `finally` menutup **ketujuh** titik `exit` sekaligus;
   menambah `ReleaseMutex` satu per satu berarti 8+ tempat dan satu terlewat =
   bug kembali.
   **Dua anggapan diuji langsung, bukan diasumsikan:** (a) `finally` tetap jalan
   walau script memanggil `exit` → **terbukti**; (b) kuncinya benar-benar dilepas
   → diuji dari **proses terpisah** (meniru tugas terjadwal): versi **lama**
   menjawab `TERKUNCI`, versi **baru** menjawab `BISA`. **Ujinya MEMBEDAKAN.**
   🪤 Uji pertama saya **gagal membuktikan apa pun** — ia memeriksa dari thread
   yang sama, dan kunci Windows bersifat **re-entrant per-thread** sehingga
   pemegangnya selalu bisa "mengambil" lagi. Keduanya lolos, jadi ujinya tautologi.
   **Aturan: uji kunci/lock WAJIB dari proses lain — dari proses yang sama,
   hasilnya selalu hijau dan tak membuktikan apa pun.**
   ✅ **SUDAH HIDUP DI PC BACKUP 2026-10-15** — dipasang owner, terbukti dari
   log mesin itu sendiri, bukan dari klaim.

   **Cara memasangnya (berguna untuk perubahan script berikutnya):** PC backup
   **TIDAK punya folder repo** — hanya `C:\Users\USER\pc-backup-agent\`, jadi
   `git pull` bukan pilihan. Diperiksa dulu bahwa salinan hidupnya belum pernah
   disunting (`$AGENT_DIR`, `$VIDEO_ROOT`, `$NAMED_URL` ketiganya identik dengan
   repo; selisih ukuran cuma **3 byte** = penanda BOM). Lalu: cadangkan ke
   `cadangan\` → unduh dari **raw.githubusercontent** pada commit yang dipatok →
   **cocokkan SHA-256** → baru timpa. Sidik jari `7858944`:
   `DF2939FE6EE0976BB04726127009B9F196E34A07015C7DE77544992699C53C1A`.
   ⚠️ Nama akun di PC backup memang **persis `USER`** — `C:\Users\USER\...` di
   script itu alamat sungguhan, bukan placeholder yang perlu disesuaikan.

   **BUKTI dari log PC backup — tiga hal sekaligus:**
   | | |
   |---|---|
   | Perbaikan hidup | baris **`kunci dilepas`** muncul di run 13:57:25, dan **TIDAK ADA** di run 13:50:08 (versi lama) → log mesin itu sendiri yang membedakan |
   | Jalur boot bekerja | `user: DESKTOP-8QD3L2G$` — akhiran `$` = **akun komputer (SYSTEM)**, jadi Task Scheduler yang menjalankan, bukan manusia |
   | Rantai pemulihan utuh | restart mematikan tunnel lama → script membuat tunnel BARU `ment-subjects-ultram-votes` → melaporkannya ke situs → menguji sendiri. **Persis skenario yang dulu akan gagal** kalau kunci tersangkut |

   **Diverifikasi ulang dari LUAR** (bukan dari log script): situs menjawab `307`
   ke alamat tunnel baru, diikuti sampai ujung → **`206` · `video/mp4` · 1024
   byte sungguhan**.
4. **Beli domain** menunggu persetujuan atasan owner — **bukan** blocker.
5. **Mitra Playly** minta dikabari kalau domain penonton berubah. Belum perlu
   sekarang (alamat webhook tidak berubah), tapi **wajib** saat domain dipasang.

### ✅ LANGKAH 4 SELESAI — `KEEPALIVE_SITES` diganti & TERBUKTI

Dikerjakan AI lewat `gh` API atas permintaan owner. Nilai lama → baru:

```
https://dramaapp.vercel.app,https://dramaapp-production-9e88.up.railway.app
    ↓
https://dramaapp-production-9e88.up.railway.app
```

Isinya ternyata memuat **dua** alamat, bukan cuma Vercel — jadi database memang
sudah disapa lewat Railway juga, dan membuang Vercel tak membuatnya kehilangan
penyapa. **Dibuktikan dengan menjalankan robotnya sungguhan** (run `38666826653`):
`success` · `Alamat yang akan disapa: 1` · `HTTP 200`. Dijalankan **sekali lagi
SESUDAH** pengalihan hidup (run `38667529441`): tetap `success`.

⚠️ Jebakannya tetap berlaku untuk siapa pun yang menyentuhnya lagi:
`keep-db-awake.yml:65` berbunyi
`${{ vars.KEEPALIVE_SITES || 'https://dramaapp.vercel.app' }}` — **kolom kosong =
robot jatuh balik ke alamat Vercel**, tanpa gejala. **Ganti isinya, jangan
dikosongkan.**

### ✅ LANGKAH 5 SELESAI — Vercel sekarang MENGALIHKAN (308) ke Railway

Dirilis `254d47d`, diperbaiki `982a98a`. Vercel **tidak dimatikan** — ia jadi
penunjuk jalan, supaya bookmark, link yang pernah dibagikan, dan peringkat Google
tidak putus mendadak.

Smoke test penuh, semuanya lolos: 10 path di Vercel (`/` · `/?x=1` · `/beranda` ·
`/film` · `/shorts` · `/discover` · `/drama/meg-2-the-trench` · `/robots.txt` ·
`/sitemap.xml` · `/api/dramas`) **semua 308** · diikuti sampai tujuan = **1
lompatan, 200**, path & query terbawa utuh · Railway **tidak ikut teralihkan**
(200 OK, canonical miliknya sendiri) · keepalive tetap hijau.

### 🔴 TEMUAN: `/:path*` TIDAK mencocokkan akar `/` — lubang di contoh RESMI Vercel

Rilis pertama (`254d47d`) memakai `/:path*` saja, persis contoh dokumentasi
Vercel. Hasilnya **semua path dialihkan KECUALI akar** — halaman yang paling
banyak dibuka dan paling penting bagi Google justru satu-satunya yang lolos
(`/` dan `/?x=1` menjawab **200**, sisanya 308). Sebabnya path-to-regexp:
`/:path*` butuh **minimal satu segmen**, dan akar tak punya segmen.

Diperbaiki `982a98a` dengan aturan eksplisit `"source": "/"` yang ditaruh **lebih
dulu** (Vercel menilai berurutan).

🪤 **Pelajaran:** build **hijau**, status deploy **success**, konfigurasi **sama
persis dengan contoh resmi** — ketiganya **tidak** menangkap lubang ini. Yang
menangkapnya **smoke test per-path**. Memeriksa bahwa langkahnya sudah dijalankan
≠ memeriksa hasilnya.

🔴 **KOREKSI ISTILAH: yang benar 308, bukan 301.** Catatan-catatan sebelumnya di
repo ini (AI yang menulis, berulang kali) menyebut "301". Dari dokumentasi Vercel:
*"301 Moved Permanently: Cached by client, the method **may or may not be changed
to GET**"* — 301 boleh mengubah POST jadi GET, dan situs ini punya endpoint
webhook. Vercel menganjurkan *"307 or 308 ... necessary when your application needs
to redirect a public API"*. `permanent: true` = **308**. Project ini sudah memakai
pola yang sama di `next.config.ts:52`.

⚠️ **Dipakai `vercel.json`, BUKAN `next.config.ts`** — walau dokumentasi Vercel
menganjurkan `next.config.js` untuk project Next.js. Sebabnya: `next.config.ts`
dibaca **Railway juga**, dan satu salah ketik di syarat host membuat Railway
mengalihkan ke dirinya sendiri = **loop tak berujung, situs mati**. `vercel.json`
tak pernah dibaca Railway. Rincian + smoke test + rollback:
`docs/migrasi-railway-tahap6-pindah-domain.md`.

🟡 **KENAPA JANGAN DITUNDA:** sekarang **dua situs sama-sama mengaku "akulah yang
asli"** dengan isi identik — di mata Google itu **duplicate content**. Keadaan ini
tak terhindarkan (urutan lain lebih buruk), tapi hitungannya **hari, bukan
minggu**. Kalimat "tunggu beberapa minggu" berlaku **sesudah** 301 terpasang —
yaitu sebelum Vercel dimatikan total, bukan sebelum 301 dipasang.

### 🔴 TEMUAN TERPISAH: GitHub Actions di repo CERMIN `ojokesusu/dramaku` MATI

Ketahuan saat memeriksa `KEEPALIVE_SITES`. Robot keepalive di repo cermin
**gagal di SETIAP run** (13 & 14 Oktober, terjadwal). Sebabnya **bukan**
konfigurasi kita — pesan GitHub:

> *"The job was not started because recent account payments have failed or your
> spending limit needs to be increased."*

Artinya job-nya **tak pernah mulai**. Enam workflow di sana berstatus `active`
tapi praktis mati — termasuk **`Penjaga Kebocoran Rahasia`** dan
**`Backup DramaApp Harian`**.

**Tidak mendesak**, karena yang menjaga produksi adalah repo owner
(`masradenbagus89-ui/dramaapp`) dan di sana semuanya hijau — backup harian
terbukti jalan, secret guard terbukti jalan di tiap push hari ini. Tapi: **jangan
mengandalkan robot apa pun di repo cermin**, dan kalau rekan mengira backup-nya
jalan di sana, dia keliru. Perbaikannya ada di akun rekan (Billing & plans), di
luar jangkauan owner.

### 🪤 DITEMUKAN SAAT AUDIT: satu tes penjaga enkripsi memang FLAKY — sudah diperbaiki

`tests/playly.test.ts` — *"data yang diubah orang di database → ditolak"* merah
sendiri saat audit, **dengan nol kode berubah**. Bukan kebetulan: cacat di tesnya.

Cara lama menimpa **2 huruf terakhir** hasil enkripsi dengan `"AA"` untuk
berpura-pura jadi data yang diutak-atik orang. Tapi kalau hasil enkripsi
**kebetulan sudah berakhir `"AA"`** (IV-nya acak, jadi tiap run beda), teks
"diutak-atik" itu **identik dengan aslinya** → dekripsi wajar berhasil → tes
merah padahal tak ada yang rusak.

**Diukur, bukan diteorikan:** 200.000 percobaan → **31 kali** berakhir `"AA"` =
**1 dari ~6.452 run**. Cukup jarang untuk tak pernah disadari, cukup sering untuk
muncul di CI sesekali.

Diperbaiki: huruf terakhir **diganti dengan yang pasti berbeda**, plus satu baris
pagar `expect(isiDiutak).not.toBe(teracak)` supaya kalau cara mengutak-atiknya
suatu saat jadi tak mengubah apa pun, yang merah adalah **pagar itu** — bukan
diam-diam lolos. Cara baru diuji 200.000 percobaan: **0 gagal palsu**.

**Kenapa ini penting, bukan sekadar rapi:** tes itu menjaga **deteksi data
terenkripsi yang diutak-atik orang** — kalau orang mengabaikannya karena "ah,
suka merah sendiri", kerusakan sungguhan ikut terabaikan. Dan catatan di bawah
("ambruk total itu flake, jangan panik") memperbesar risiko itu, jadi
membiarkannya justru berbahaya.

### ⚠️ `npm test` pernah ambruk TOTAL sekali lalu hijau lagi — ini FLAKE, bukan kode

2026-10-15 sore, dengan **nol kode berubah**, satu run `npm test` keluar
**"99 berkas GAGAL semua / no tests"** — seluruh berkas gagal dimuat, nol tes
sempat jalan. Dua run berikutnya **99 berkas / 1447 tes hijau**, dan satu berkas
yang diuji sendirian juga hijau. Jadi kodenya tidak pernah rusak.

Gejala run yang ambruk: `transform 82,99s` (normalnya ~47s) dan `import 0ms` —
pola beban/lock, bukan pola error kode. ❓ **Sebabnya belum dipastikan** — dugaan
paling masuk akal: rebutan sumber daya di Windows tepat sesudah `npm run build`
berat (file handle / pemindai antivirus). **Tidak diklaim terdiagnosa.**

**Yang harus dilakukan kalau kambuh: JANGAN langsung simpulkan kode rusak, dan
jangan "memperbaiki" apa pun.** Jalankan ulang sekali; kalau hijau, itu flake.
Kalau merah lagi **dengan pesan error yang nyata** (bukan "no tests"), barulah itu
masalah sungguhan.

✅ **Mitra Playly TIDAK disentuh.** Webhook mereka sudah menunjuk alamat Railway
ini sejak 2026-10-14, jadi tak ada alamat baru untuk dikabarkan: nol pesan, nol
secret baru, nol jeda.

### 🔴 KOREKSI OWNER atas rekomendasi AI — jangan diulang

Pagi ini AI merekomendasikan **"beli domain dulu"** dan menjadikannya **blocker**
penutupan Vercel. Owner membantah: *"dulu pakai vercel meski belum beli domain
tetap bisa jalan kenapa sekarang tidak"* — **dan dia benar.**

1. `dramaapp.vercel.app` **juga** subdomain gratis platform. Situs ini sudah
   setahun hidup di alamat platform tanpa domain beli. Jadi nasihat "jangan
   biarkan Google mengindeks subdomain platform" datang **setahun terlambat**, dan
   dipakai untuk menahan tujuan owner sendiri (cuma mau 1 hosting).
   **Aturan yang diambil: sebelum menjadikan sesuatu BLOCKER, cek apakah keadaan
   yang mau dicegah SUDAH berjalan lama tanpa masalah di project ini. Kalau sudah,
   itu preferensi — dan preferensi AI tak boleh menahan tujuan owner.**
2. Hitungan "ongkos SEO dibayar dua kali" **keliru**. Jumlah pindah alamat SAMA
   (2×) di kedua jalur, karena Vercel→Railway memang tak terhindarkan. Yang
   berbeda justru **jumlah putaran mitra Playly**. Owner yang menemukan ini,
   dengan bertanya *"kalau ganti nama nanti mitra playly perlu ubah alamat lagi
   tidak"*:

| | Ganti nama alamat Railway | **Dipilih: pakai apa adanya** |
|---|---|---|
| Pindah alamat (ongkos SEO) | 2× | 2× — **sama** |
| **Mitra Playly diubah** | **2×** | **1×**, nanti, langsung ke alamat final |
| Biaya | 0 | 0 |

⏸️ **Beli domain menunggu persetujuan atasan owner** — bukan ditolak, dan **bukan
prasyarat**. Saat disetujui: pasang domain di Railway → ubah variabel → **baru**
kirim Pesan 2 ke mitra, sekali.

💡 **Temuan teknis yang ikut lahir (berguna nanti, terverifikasi di docs CLI resmi
Railway):** alamat `*.up.railway.app` **bisa diganti namanya, gratis** —
`railway domain update <lama>.up.railway.app --domain <baru>`; `railway domain`
disebut *"generates a free `*.up.railway.app` domain"*. Jadi alamat rapi setara
`dramaapp.vercel.app` (mis. `dramaku.up.railway.app`) **tak perlu uang**. Tidak
dipakai sekarang semata karena memaksa satu putaran mitra tambahan. Kalau atasan
ternyata TIDAK menyetujui beli domain, ini layak dipertimbangkan lagi.

✅ **DIRILIS `e9b0714`** (+ `10ed638`, satu baris kriteria sitemap) — **dual push
tuntas** `bce81bc..e9b0714..10ed638`, fast-forward, **nol paksaan**. Ketiganya
(lokal, `origin/main`, `dramaku/main`) duduk di `10ed638`. 10 berkas: 7 dokumen +
`lib/site.ts` + 2 berkas baru. Nol migrasi SQL, nol env baru, **nol yang dilihat
penonton**.

**Gerbang §6 dijalankan utuh dari nol, urutan benar** (`rm -rf .next` → build
**exit 0** → tsc **exit 0** → **99 berkas / 1447 tes hijau**, naik dari 98/1436 =
tepat +1 berkas & +11 tes) · nol berkas env ter-stage · nol pola nilai rahasia di
seluruh diff.

**Bukti TAYANG — status build dari GitHub, bukan tebakan:** commit `e9b0714`
dilaporkan **`success` oleh KEDUA platform** — `Vercel` dan
`ravishing-adaptation - dramaapp` (nama project Railway) — plus check
`Penjaga Kebocoran Rahasia` **success**. `10ed638` menyusul **success** di kedua
platform juga. Ini bukti yang penting di rilis ini: kalau pagar baru menolak nilai
yang ada di salah satu panel, build-nya yang akan merah. Sesudah deploy, keduanya
diukur ulang: `/api/health` **ok** di dua situs, canonical & `robots.txt`
**identik** seperti sebelum rilis.

🪤 **Catatan ukuran yang layak diingat:** sitemap terukur **377 URL pagi** dan
**384 URL sore** di hari yang sama **tanpa satu pun deploy di antaranya** — tiap
film baru dari webhook Playly menambah URL. Jadi jumlah URL yang berbeda dari
catatan **bukan** tanda gagal; yang berbahaya adalah angka yang **jatuh drastis**.
Kriteria lulus di prosedur sudah dibetulkan (`10ed638`) supaya tak memicu alarm
palsu di momen paling delicate migrasi.

**Rollback 1-baris:** `git revert --no-edit e9b0714 && git push origin main && git push dramaku main`.

> 🔴 **SEKSI DI BAWAH SUDAH DIBATALKAN — dikoreksi owner sore 2026-10-15.**
> Disimpan sebagai riwayat penalaran yang salah, **bukan** instruksi. Yang berlaku
> ada di seksi KOREKSI OWNER di entri teratas: isi `NEXT_PUBLIC_SITE_URL` dengan
> alamat Railway, **beli domain BUKAN blocker**. Jangan kerjakan apa pun dari
> paragraf-paragraf di bawah ini.

~~**Keputusan owner 2026-10-15 (pagi, DIBATALKAN): beli domain sendiri dulu.**~~
`NEXT_PUBLIC_SITE_URL`
di Railway **dibiarkan KOSONG** sampai domain itu aktif & menunjuk Railway. Ini
**keadaan aman, bukan pekerjaan tertunda** — jangan diperlakukan sebagai blocker
yang harus dicoret buru-buru.

**Dua pilihan yang (pagi itu) DITOLAK — penilaian ini sendiri sudah dikoreksi:** (a) isi alamat
`dramaapp-production-9e88.up.railway.app` sekarang lalu pindah lagi nanti → ongkos
SEO dibayar DUA KALI (Google mengindeks alamat panjang itu, lalu seluruh pemindahan
canonical + 301 diulang dari nol); (b) pakai alamat `railway.app` permanen →
alamat penonton tak bisa diingat **dan** terikat ke Railway (pindah hosting lagi =
ganti alamat penonton lagi).

📄 **Prosedur lengkapnya sudah ditulis: `docs/migrasi-railway-tahap6-pindah-domain.md`**
— 7 langkah berurutan + siapa pengerjanya, 5 perintah verifikasi dengan kriteria
lulus berangka, dan cara rollback (hapus variabel → deploy ulang, nol commit).

### 🔴 Temuan 1: urutan di daftar periksa lama SALAH dan berbahaya

`docs/migrasi-railway-pesan-ke-playly.md` menaruh **"matikan situs lama" SEBELUM
mengisi `NEXT_PUBLIC_SITE_URL`**. Kalau diikuti: Railway bilang "yang asli itu
Vercel", sedangkan Vercel sudah mengalihkan 301 ke Railway → **dua sinyal
bertabrakan**, Google menganggapnya kesalahan dan bisa menjatuhkan halaman dari
hasil pencarian. **Nol pesan error, nol gejala di layar** — ketahuan
berminggu-minggu kemudian dari trafik yang turun. Sudah **dibetulkan** + diberi
peringatan kenapa.

⛔ **Aturan tetap: isi variabel DULU → verifikasi → baru 301 → 301 hidup beberapa
minggu → baru Vercel dimatikan.**

### 🔴 Temuan 2: sebab "wajib deploy ulang" selama ini salah dicatat

Catatan lama (termasuk baris di berkas INI) menulis *"`NEXT_PUBLIC_*` dipanggang
saat BUILD"*. Kesimpulannya benar, **sebabnya salah**. Diukur di hasil build
sungguhan: potongan kode **server** masih membaca `process.env` saat request. Yang
membekukan adalah **prerender statis** — 16 halaman dicetak jadi berkas HTML saat
build dengan alamatnya sudah jadi teks mati (`.next/server/app/index.html`,
`robots.txt`).

**Kenapa ini penting:** kalau nanti ada yang mengusulkan "ganti saja nama
variabelnya supaya tak dipanggang" — **itu TIDAK akan menolong.** Yang menolong
hanya build baru. Pengecualian: `sitemap.xml` punya `revalidate = 3600`
(`app/sitemap.ts:8`) → menyegarkan diri ≤1 jam tanpa deploy.

### 🪤 Temuan 3: jebakan senyap di `lib/site.ts` → PAGAR DIPASANG (atas persetujuan owner)

Variabel hilang / salah ketik → kode **tidak error**, ia jatuh ke nilai bawaan
`https://dramaapp.vercel.app`. Sesudah Vercel pensiun itu berarti canonical
menunjuk alamat **mati**, tanpa satu pun gejala.

✅ **Setengahnya sudah ditutup.** Fungsi `periksaAlamatSitus` di `lib/site.ts`
**mengikuti pola `periksaSetelanSupabase` (`lib/supabase.ts:50`)** — nol mekanisme
baru. Nilai yang **diisi tapi rusak** menggagalkan build dengan pesan yang menyebut
nama variabelnya, menggantikan `Invalid URL` buntu dari `new URL()` di
`app/layout.tsx:23` (jadi ini **bukan** gerbang baru — kegagalannya sudah ada,
pesannya saja yang dulu tak berguna).

**Diuji 6 kondisi env di proses terpisah, dan pagarnya TERBUKTI MEMBEDAKAN
(4 lolos, 2 ditolak)** — bukan sekadar hijau:

| Nilai env | Hasil |
|---|---|
| kosong (keadaan Railway & Vercel sekarang) | LOLOS → `https://dramaapp.vercel.app` |
| blank/spasi (variabel dibuat tapi dibiarkan kosong) | LOLOS → nilai bawaan |
| `https://dramaku.com/` | LOLOS → `https://dramaku.com` (miring dibuang) |
| `http://localhost:3000` (`next dev`) | LOLOS |
| `dramaku.com` (lupa `https://`) | **DITOLAK** |
| `http://dramaku.com` | **DITOLAK** |

**Yang sengaja MASIH terbuka:** nilai **kosong** tidak diperingatkan. Kosong memang
BENAR selama Tahap 2-5, dan pagar yang berbunyi di tiap build hari ini akan berhenti
dibaca orang sebelum migrasi sungguhan — penyakit `KEEPALIVE_SITES`. Dan alamat yang
**bentuknya sah tapi salah situs** tak bisa ketahuan dari dalam kode. Keduanya
ditutup oleh verifikasi `curl` di langkah 3 prosedur, yang karena itu **wajib**.

🪤 **`tsc` menangkap bug di tes saya sendiri:** versi pertama memakai
`import("../lib/site?rusak")` — jalan di vitest (vite mengerti query) tapi
`TS2307` di typecheck. Tes yang tak lolos typecheck = tes rusak; dibetulkan ke
`vi.resetModules()`. **Catatan: gerbang menangkapnya, bukan mata saya.**

### ✏️ Koreksi catatan yang keliru

`docs/migrasi-railway-daftar-env.md` (aturan 3) menulis *"tombol Bagikan di situs uji
akan menampilkan alamat vercel"*. **Salah.** `app/components/ShareButton.tsx:32` memakai
`window.location.href` = alamat yang sedang dibuka penonton; tombol Bagikan tidak
menyentuh variabel ini sama sekali. Sudah dibetulkan.

### Keadaan terukur 2026-10-15 (diukur dari luar, bukan dari catatan)

| Yang diperiksa | Hasil |
|---|---|
| `/api/health` Railway & Vercel | keduanya `{"ok":true,"sumberData":"database"}` |
| canonical beranda Railway | `https://dramaapp.vercel.app` |
| `robots.txt` Railway | `Sitemap: https://dramaapp.vercel.app/sitemap.xml` |
| `sitemap.xml` Railway | **377 URL, semuanya beralamat Vercel** |
| `NEXT_PUBLIC_SITE_URL` di Railway | tidak ada |

Jadi klaim catatan 2026-10-14 **terbukti benar**, bukan asumsi.

### Blocker tersisa sebelum Vercel boleh ditutup

Ketiganya **kerja di panel, nol commit, nol deploy dari repo**:

1. `NEXT_PUBLIC_SITE_URL` diisi alamat Railway (panel Railway) — nilai persisnya
   ada di TITIK LANJUT di atas.
2. `KEEPALIVE_SITES` masih memuat alamat Vercel → satu kolom di panel GitHub.
   Robot sengaja GAGAL kalau ADA SATU alamat sakit → Vercel mati = email gagal
   tiap hari = alarm berubah jadi kebisingan.
3. Putaran 2 (login admin) — pagar yang dipasang owner sendiri sebelum Tahap 6.

🔴 **"Beli domain" BUKAN blocker** (dikoreksi owner 2026-10-15 sore) — lihat seksi
KOREKSI OWNER di atas. Jangan dimasukkan lagi ke daftar ini.

---

---


---

## 📦 Sejarah sebelum 2026-10-15 — DIPINDAH ke `NEXT-SESSION.md`

Catatan sesi **sebelum 2026-10-15** diarsipkan ke `NEXT-SESSION.md` pada 2026-11-05 atas
keputusan owner. **Tidak ada yang dihapus** — seluruhnya masih utuh di sana dan bisa dicari
dengan Ctrl+F seperti biasa.

**Kenapa dipindah:** berkas ini dibaca PALING AWAL tiap sesi, jadi ukurannya memakan jatah
konteks AI sebelum sempat menyentuh kode. Saat dipindah ia **10.509 baris / 807 KB**; sesudahnya
~4.660 baris (hemat 56%).

**Yang SENGAJA ditahan di sini, bukan ikut diarsipkan** — ini aturan permanen, bukan sejarah:
*Performance /beranda* · *Utang teknis yang DISENGAJA* · *Jangan dilakukan* · *Berkas terkait*,
keempatnya ada di dasar berkas ini. Ditambah pengingat aktif **MATIKAN dramaapp.vercel.app**
yang syaratnya belum terpenuhi.

Isi arsip: catatan **2026-09-15 s/d 2026-10-14** — insiden Playly, migrasi Vercel→Railway,
deret tab katalog, migrasi PC backup, dan seterusnya.

## Performance /beranda: SUDAH SEHAT (diukur 2026-08-20, jangan diulang)

Sempat terlihat seperti masalah (HTML 382 KB), ternyata BUKAN. Angka lengkapnya:

| Yang diukur | Hasil | Artinya |
|---|---|---|
| HTML dikirim di kabel | **22,5 KB** (brotli) | Yang 382 KB itu ukuran SESUDAH dibuka browser. Kompresi memampatkannya 17x |
| Waktu muat | ~900 ms (sesudah panas) | Wajar. Angka 7 detik hanya muncul di request paling pertama |
| Gambar poster | **AVIF 48 KB** (vs JPEG 89 KB) | Next.js Image sudah menyajikan format modern otomatis |
| Lazy loading | 76 dari 79 gambar | Gambar di bawah layar baru dimuat saat digulir |

**Rencana "ramping-kan payload beranda" DIBATALKAN** sesudah diukur: memangkas field
yang tak dipakai (synopsis dll) hanya menghemat ~29 KB mentah = sekitar **2-3 KB
sesudah kompresi**, sementara ongkosnya mengubah 4 komponen bersama yang dipakai 7
halaman. Tidak sepadan. Kalau nanti ada yang mengusulkan ini lagi, tunjukkan tabel di atas.

## Utang teknis yang DISENGAJA

- **Belum ada verifikasi email.** Siapa pun bisa mendaftar dengan email milik orang
  lain selama email itu belum terdaftar. Butuh domain sendiri + layanan kirim email.
- **Rating penonton masih belum dikirim ke Google.** Sejak Tahap 6 identitas sudah
  aman DAN sudah terbukti di produksi, jadi batasan ini SUDAH BOLEH dicabut kapan saja.
  Catatan ada di `lib/store.ts` ("BATAS JUJUR") dan `lib/structured-data.ts`.
- **Satu kode pemulihan per akun** (bukan 10 seperti kode cadangan 2FA) — sengaja,
  supaya mudah dipahami penonton awam.
- Sesi penonton tidak dicek ulang ke database tiap request (cukup tanda tangan +
  masa berlaku 7 hari). Kalau nanti ada fitur HAPUS akun, tambahkan pengecekan
  keberadaan akun di `resolveUserEmail`.

## Jangan dilakukan

- **Jangan anggap "tes lulus" = "tersambung".** 46 tes Playly lulus sejak awal padahal
  integrasinya tidak pernah jalan — semua tesnya memakai bentuk data KARANGAN. Tes baru
  (2026-08-25) memakai bentuk balasan Playly ASLI.
- Jangan ganti pola `/id/{id}/embed` tanpa mengecek ulang ke katalog Playly.

- Jangan commit `.env.local` / API key / `cookies.txt`.
- Jangan `git push` dari working tree kotor tanpa izin.
- Jangan ganti tabel Supabase jadi `users`/`episodes`/`watch_history` — merusak koin & admin.
- **Jangan kembalikan parameter email ke `resolveUserEmail`** — dihapus SENGAJA supaya
  pemanggil yang mengirim identitas dari klien gagal saat build.
- **Jangan simpan kode pemulihan sebagai teks asli** di mana pun (log, response selain
  sekali-tampil, database). Yang boleh disimpan hanya hash-nya.
- **Jangan pakai `getAllDramasCached`/`getDramaCached` di jalur koin, admin, atau tulis.**
- Kalau menguji API lewat `next start`, ingat datanya masuk **Supabase produksi** —
  bersihkan setelah selesai.
- **Jangan tulis karakter non-ASCII di berkas `.ps1`** (em-dash `—`, panah `→`, emoji).
  PowerShell 5.1 membaca `.ps1` tanpa BOM sebagai ANSI; `—` jadi `”` yang dianggap
  **penutup string** → error "Missing closing '}'" di baris yang jauh dari penyebabnya.
  Cek sebelum commit:
  `$e=$null;$t=$null;[System.Management.Automation.Language.Parser]::ParseFile((Resolve-Path .\file.ps1).Path,[ref]$t,[ref]$e);$e`
- **Jangan commit `pc-backup-agent/config.yml` atau `pc-backup-agent/*.json`** — itu
  kredensial named tunnel; siapa pun yang punya bisa membajak alamat video. Sudah
  dipagari `.gitignore`, jangan dilonggarkan.
- **Jangan jalankan `start-dramaapp.ps1` (cara lama) bersamaan dengan named tunnel** —
  dua cloudflared akan berebut port 8088.
- **Jangan jalankan `start-dramaapp.ps1` dua kali, dan jangan menjalankannya lagi sesudah
  alamatnya ditempel ke Vercel.** Tiap run memberi alamat baru DAN membunuh yang lama, tapi
  catatan DNS alamat lama tertinggal → jadi "tunnel yatim" yang balas **530**. Akibatnya cek
  DNS terlihat hijau padahal sumbernya mati. Kalau terlanjur dijalankan berkali-kali: pakai
  alamat dari run **TERAKHIR**, dan pastikan `curl <alamat>/` balas **200** — jangan berhenti
  di cek DNS. (Terjadi 2026-08-22.)

## Berkas terkait

- 🔴 **Rencana video otomatis (AKTIF):** [`docs/lintasai/rencana/2026-08-20-video-otomatis-tanpa-powershell.md`](./docs/lintasai/rencana/2026-08-20-video-otomatis-tanpa-powershell.md)
- 🔴 **Panduan PC backup (AKTIF):** [`pc-backup-agent/README.md`](./pc-backup-agent/README.md) — perintah lengkap named tunnel + autostart
- Rencana Tahap 7: [`docs/lintasai/rencana/2026-08-18-tahap-7-kode-pemulihan.md`](./docs/lintasai/rencana/2026-08-18-tahap-7-kode-pemulihan.md)
- Rencana Tahap 6: [`docs/lintasai/rencana/2026-08-18-tahap-6-login-penonton.md`](./docs/lintasai/rencana/2026-08-18-tahap-6-login-penonton.md)
- Antrean: [`antrean-deploy.md`](./antrean-deploy.md)
- Arsip: [`NEXT-SESSION.md`](./NEXT-SESSION.md)
- ⛔ **Arsip kadaluarsa** (jangan dipakai sebagai status): [`docs/serah-terima-deploy-2026-08-15.md`](./docs/serah-terima-deploy-2026-08-15.md) — ditandai 2026-08-19
