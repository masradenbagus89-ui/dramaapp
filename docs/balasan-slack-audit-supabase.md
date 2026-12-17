# Teks siap salin-tempel — balasan untuk Fathan di Slack

> Salin mulai dari garis di bawah ini sampai habis. Nol secret di dalamnya.

---

Halo @Fathan, audit untuk repo **dramaapp** (PIC: Raden Bagus) sudah selesai. Read-only — nol ENV, kode, deployment, dan secret yang diubah.

**Ringkas: dramaapp AMAN. Silakan tutup project `vhsridhwjbqypwummrtp` tanpa menunggu kami.**

| Function / resource | Dipakai production? | Lokasi kode/ENV | Project Supabase yang dipakai | PIC | Tindakan |
|---|---|---|---|---|---|
| **Ke-25 Edge Function** (admin-create-user … verify-master-totp) | **TIDAK** — 0 kemunculan untuk ke-25-nya | — tidak ada di repo | — | Raden Bagus | Tidak ada |
| Mekanisme Edge Function secara umum | **TIDAK** | 0× `/functions/v1/` · 0× `supabase.functions.invoke` · folder `supabase/` tidak ada · `@supabase/supabase-js` tidak terpasang | — | Raden Bagus | Tidak ada |
| **Supabase Auth (19 user)** | **TIDAK** | Login kami pakai cookie sesi sendiri (`app/api/auth/login/route.ts`); akun penonton = baris tabel `app_data`, bukan `auth.users` | `nvblmpkwyzbpdbshyvzw` | Raden Bagus | Tidak ada — **19 user Auth itu bukan milik dramaapp** |
| ENV runtime produksi (`SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`) | YA | Panel Railway | `nvblmpkwyzbpdbshyvzw` (project baru) | Raden Bagus | Tidak ada |
| Cron backup harian (GitHub Actions) | YA | `backup-dramaapp.yml`, secret `SUPABASE_PROJECT_REF` | `nvblmpkwyzbpdbshyvzw` per dokumentasi — nilai secret tak terbaca dari repo | Raden Bagus | Dicek 1× di panel GitHub |
| Cron keepalive tiap jam | YA | `keep-db-awake.yml` — menyapa URL situs kami, **bukan** URL Supabase | tidak langsung | Raden Bagus | Tidak ada |
| `scripts/supabase_connect_test.py:14` | **TIDAK** | Satu-satunya baris yang menyebut ref lama. Skrip uji koneksi manual, 0 pemanggil | menyebut keduanya | Raden Bagus | Opsional dibersihkan; bukan penghalang |

**Bukti bahwa produksi memang sudah di project baru** (diukur langsung, read-only):
`nvblmpkwyzbpdbshyvzw` membalas `Content-Range: 0-39/40` (hitungan baris milik server) dan situs produksi menyajikan **40 judul** yang sama. dramaapp pindah ke project baru sejak 2026-08-29.

**Yang belum bisa kami pastikan dari repo** (bukan temuan, hanya batas audit): nilai asli secret di GitHub Actions dan ENV di panel Railway tersimpan terenkripsi/di panel, jadi tidak terbaca dari kode. Dokumentasi internal + bukti perilaku di atas sama-sama menunjuk project baru.

Terima kasih 🙏
