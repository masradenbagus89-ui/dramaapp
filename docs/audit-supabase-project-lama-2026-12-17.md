# Audit read-only — penggunaan Supabase project lama `vhsridhwjbqypwummrtp`

> Tanggal: 2026-12-17 · Repo: `dramaapp` (masradenbagus89-ui/dramaapp + cermin ojokesusu/dramaku)
> Diminta oleh: Fathan (Slack, 2026-12-16) · PIC repo ini: owner dramaapp (Raden Bagus)
> **Sifat: AUDIT SAJA.** Nol ENV diubah · nol kode diubah · nol deployment disentuh · nol secret ditulis.

---

## Kesimpulan 1 kalimat

**dramaapp AMAN kalau project `vhsridhwjbqypwummrtp` ditutup.** Aplikasi ini sudah berjalan penuh
di project baru `nvblmpkwyzbpdbshyvzw` sejak migrasi 2026-08-29, **tidak memakai satu pun** dari 25
Edge Function yang didaftarkan, dan **tidak memakai Supabase Auth sama sekali** — jadi 19 user Auth
yang akan hilang itu bukan milik dramaapp.

Satu-satunya jejak ref lama di repo ini ada di **satu baris skrip uji koneksi manual** yang tidak
pernah dijalankan otomatis dan tidak dipakai produksi.

---

## Tabel hasil audit

| Function / resource | Dipakai production? | Lokasi kode/ENV | Project Supabase yang dipakai | PIC | Tindakan |
|---|---|---|---|---|---|
| admin-create-user | TIDAK | — (0 kemunculan di repo) | — | owner dramaapp | Tidak ada |
| admin-delete-user | TIDAK | — (0 kemunculan) | — | owner dramaapp | Tidak ada |
| admin-update-user | TIDAK | — (0 kemunculan) | — | owner dramaapp | Tidak ada |
| bulk-domain-check | TIDAK | — (0 kemunculan) | — | owner dramaapp | Tidak ada |
| check-access | TIDAK | — (0 kemunculan) | — | owner dramaapp | Tidak ada |
| cloudflare-add-zone | TIDAK | — (0 kemunculan) | — | owner dramaapp | Tidak ada |
| dynadot-renew-domain | TIDAK | — (0 kemunculan) | — | owner dramaapp | Tidak ada |
| fetch-domain-nameservers | TIDAK | — (0 kemunculan) | — | owner dramaapp | Tidak ada |
| fetch-ref-domains | TIDAK | — (0 kemunculan) | — | owner dramaapp | Tidak ada |
| get-api-credits | TIDAK | — (0 kemunculan) | — | owner dramaapp | Tidak ada |
| gsc-list-properties | TIDAK | — (0 kemunculan) | — | owner dramaapp | Tidak ada |
| gsc-oauth-exchange | TIDAK | — (0 kemunculan) | — | owner dramaapp | Tidak ada |
| namecheap-renew-domain | TIDAK | — (0 kemunculan) | — | owner dramaapp | Tidak ada |
| partner-api | TIDAK | — (0 kemunculan) | — | owner dramaapp | Tidak ada |
| process-api-jobs | TIDAK | — (0 kemunculan) | — | owner dramaapp | Tidak ada |
| send-ip-bypass | TIDAK | — (0 kemunculan) | — | owner dramaapp | Tidak ada |
| set-domain-nameservers | TIDAK | — (0 kemunculan) | — | owner dramaapp | Tidak ada |
| sync-dynadot-domains | TIDAK | — (0 kemunculan) | — | owner dramaapp | Tidak ada |
| sync-namecheap-domains | TIDAK | — (0 kemunculan) | — | owner dramaapp | Tidak ada |
| test-api-connection | TIDAK | — (0 kemunculan) | — | owner dramaapp | Tidak ada |
| update-domain-authority | TIDAK | — (0 kemunculan) | — | owner dramaapp | Tidak ada |
| vercel-attach-domain | TIDAK | — (0 kemunculan) | — | owner dramaapp | Tidak ada |
| vercel-setup-redirects | TIDAK | — (0 kemunculan) | — | owner dramaapp | Tidak ada |
| verify-ip-bypass | TIDAK | — (0 kemunculan) | — | owner dramaapp | Tidak ada |
| verify-master-totp | TIDAK | — (0 kemunculan) | — | owner dramaapp | Tidak ada |
| **Supabase Auth (19 user)** | **TIDAK** | Login dramaapp = cookie sesi sendiri: `app/api/auth/login/route.ts` + `lib/session.ts`. Akun penonton disimpan sebagai baris tabel `app_data` (`lib/store.ts:668-678`), bukan `auth.users` | `nvblmpkwyzbpdbshyvzw` (schema `dramaapp`) | owner dramaapp | Tidak ada. 19 user Auth itu BUKAN user dramaapp |
| **Mekanisme Edge Function (umum)** | **TIDAK** | 0 kemunculan `/functions/v1/` · 0 kemunculan `supabase.functions.invoke` · folder `supabase/` tidak ada · paket `@supabase/supabase-js` tidak terpasang (cek `package.json`) | — | owner dramaapp | Tidak ada |
| `SUPABASE_URL` + `SUPABASE_SERVICE_ROLE_KEY` (runtime produksi, Railway) | YA | Panel Railway. Salinan acuan lokal: `.env.railway.local:36-37` (tak ter-commit, `.gitignore:7-14`). Dibaca di `lib/supabase.ts:13-17` | `nvblmpkwyzbpdbshyvzw` — **terbukti dari produksi**, lihat bukti B | owner dramaapp (pegang panel Railway) | Tidak ada |
| Secret GitHub Actions `SUPABASE_PROJECT_REF` (3 workflow backup) | YA | `.github/workflows/backup-dramaapp.yml:96` (cron harian 03:00 WIB) · `backup-schemas.yml:195` (cron NONAKTIF) · `uji-pulihkan-backup.yml:145` | `nvblmpkwyzbpdbshyvzw` menurut `docs/backup-database-setup.md:60` — **BELUM PASTI**: nilai aslinya tersimpan di GitHub Secrets dan tidak bisa dibaca dari repo | owner dramaapp | Cukup pastikan 1× di panel GitHub (lihat aksi owner) |
| Cron/keepalive `keep-db-awake.yml` (tiap jam) | YA | `.github/workflows/keep-db-awake.yml:107` — menyapa `https://dramaapp-production-9e88.up.railway.app/api/dramas`, **tidak menyentuh URL Supabase mana pun** | tidak langsung | owner dramaapp | Tidak ada |
| Webhook Playly (`PLAYLY_WEBHOOK_SECRET`) | YA | `app/admin/webhooks/playly/` — webhook **MASUK** dari mitra Playly ke situs kita | tidak terkait Supabase | owner dramaapp | Tidak ada |
| `scripts/supabase_connect_test.py:14` | **TIDAK** | Satu-satunya tempat ref lama tertulis. Skrip uji koneksi manual, mencoba 2 username pooler bergantian; tidak dipanggil kode/cron/workflow mana pun (grep: 0 pemanggil) | menyebut keduanya | owner dramaapp | Opsional: hapus baris 14 agar jejak ref lama nol. Bukan penghalang penutupan |
| ENV Vercel (`.env.vercel.local`) | TIDAK (hosting sudah pindah) | Vercel kini hanya mengalihkan ke Railway (`vercel.json`) | `nvblmpkwyzbpdbshyvzw` | owner dramaapp | Tidak ada |

---

## Bukti (bisa diulang siapa pun)

**A. Pencarian kata kunci di seluruh repo** — `node_modules`, `.next`, `.git` dikecualikan:

| Pola dicari | Hasil |
|---|---|
| `vhsridhwjbqypwummrtp` | **1 kemunculan**: `scripts/supabase_connect_test.py:14` |
| `/functions/v1/` | **0** |
| `supabase.functions.invoke` | **0** |
| 25 nama Edge Function (dicari satu per satu) | **0 berkas** untuk ke-25-nya |
| `@supabase/supabase-js` di `package.json` | **0** (akses database lewat `fetch` ke PostgREST, `lib/supabase.ts`) |
| `/auth/v1/` di kode | **0** |
| folder `supabase/` atau folder bernama `functions` | **tidak ada** |

**B. Produksi terbukti membaca project BARU** (tanpa mengubah apa pun):

```
Supabase project nvblmpkwyzbpdbshyvzw -> HTTP 200 | Content-Range: 0-39/40
Situs produksi /api/dramas            -> HTTP 200 | jumlah judul: 40
```

Hitungan 40 itu milik server Supabase sendiri (header `Content-Range` dari `Prefer: count=exact`,
permintaan HEAD — nol baris data ditarik), dan situs produksi menyajikan angka yang sama persis.
⚠️ Batas jujurnya: 40 = 40 adalah bukti **kuat**, bukan bukti mutlak — dua project yang kebetulan
sama-sama berisi 40 baris akan terbaca sama. Konfirmasi mutlaknya ada di panel Railway (aksi owner).

**C. Cermin repo** `D:\Users\user18\lintasai-dramaapp` diperiksa juga: hasilnya identik
(1 kemunculan di berkas yang sama, 0 Edge Function).

---

## Yang TIDAK bisa saya pastikan dari sini (jujur)

1. **Nilai asli secret GitHub Actions.** `SUPABASE_PROJECT_REF`, `SUPABASE_SERVICE_ROLE_KEY`, dan
   `SUPABASE_STORAGE_BUCKET` tersimpan terenkripsi di GitHub; repo hanya menyebut namanya.
   Dokumentasi internal (`docs/backup-database-setup.md:60`) mencatat isinya project baru.
2. **Nilai asli ENV di panel Railway.** Saya hanya membaca salinan acuan lokal `.env.railway.local`,
   yang berkasnya sendiri memperingatkan "ACUAN MANUAL, bukan sumber kebenaran". Bukti B di atas
   menutup celah ini secara perilaku, bukan secara pembacaan panel.
3. **Isi project `vhsridhwjbqypwummrtp` itu sendiri.** Tidak saya sentuh sama sekali — 19 user Auth
   di sana tidak bisa saya daftar, dan tidak perlu, karena dramaapp tidak memakainya.
