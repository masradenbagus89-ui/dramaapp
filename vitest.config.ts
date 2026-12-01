import { defineConfig } from "vitest/config";
import { fileURLToPath } from "node:url";

// Pengaturan alat tes (Vitest) untuk dramaapp.
// - Tes diletakkan di folder `tests/` (terpisah dari kode produksi).
// - Lingkungan default = "node" (untuk fungsi murni). Berkas tes yang butuh
//   `window`/`localStorage` (mis. preferensi subtitle) menandai dirinya sendiri
//   dengan komentar `// @vitest-environment jsdom` di baris paling atas.
// - Tes boleh mengimpor lewat jalur biasa (`../lib/...`), TAPI alias "@/" tetap
//   dipetakan: sebagian modul produksi memakainya di dalam dirinya sendiri
//   (mis. lib/session.ts -> "@/lib/store"), jadi tanpa pemetaan ini tes yang
//   menyentuh modul tersebut gagal memuat. Sumber kebenarannya tsconfig.json
//   ("@/*" -> "./*") — samakan kalau di sana berubah.
export default defineConfig({
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./", import.meta.url)),
    },
  },
  test: {
    environment: "node",
    include: ["tests/**/*.{test,spec}.ts"],
    // ── Batas waktu per tes: 20 detik, bukan 5 detik bawaan Vitest ──────────
    //
    // KENAPA (2026-12-01, DIUKUR — bukan ditebak). Gerbang pra-rilis dua kali
    // berhenti merah pada tes yang sama, lalu HIJAU saat diulang tanpa satu
    // baris pun diubah. Petunjuk pertama: keluarannya memuat baris `FAIL`
    // tetapi **nol** baris `AssertionError` — jadi itu bukan salah-nilai,
    // melainkan tes yang kehabisan waktu.
    //
    // Pengukuran yang memastikannya (`vitest run --reporter=json`, seluruh
    // 3.055 tes), terhadap ambang bawaan 5.000 ms:
    //   4.712 ms  beli-lalu-tonton      › "SEBELUM dibeli: paywall tampil…"
    //   3.912 ms  jeda-koin-iklan       › "6 route koin + 3 route iklan 404"  ← gagal 2×
    //   1.034 ms  jeda-akun-penonton    › "bar 'Lanjutkan Menonton' diam"     ← gagal
    //     548 ms  admin-bootstrap-default › "tanpa ADMIN_BOOTSTRAP_EMAIL…"    ← gagal
    // Tes terberat berjalan hanya **288 ms di bawah ambang**, dan tiga dari
    // empat tes yang pernah gagal ada di tujuh besar paling lambat. Mesin
    // kerja ini server sewaan yang dipakai bersama puluhan penyewa, jadi
    // tersendat sesaat di luar kendali kita sudah cukup melewati ambang —
    // apalagi di gerbang, yang menjalankan tes TEPAT sesudah `next build`.
    //
    // ⚠️ INI BUKAN MENYEMBUNYIKAN KEGAGALAN. Tes yang nilainya salah tetap
    // merah seketika; yang berubah hanya berapa lama tes boleh berpikir
    // sebelum dianggap menggantung. Yang DILARANG sebagai "perbaikan" flaky:
    // `retry` (menjadikan gerbang hijau di atas kegagalan nyata) dan
    // menghapus/melewati tesnya — ketiga tes di atas menjaga hal nyata (admin
    // bawaan tanpa email sungguhan, jeda akun penonton, jeda koin & iklan).
    //
    // Kalau suatu hari gerbang merah lagi: JANGAN langsung menaikkan angka
    // ini. Jalankan berkas yang merah sendirian, lalu ulang seluruh suite
    // tanpa mengubah kode. Hijau semua = tidak stabil (ukur ulang durasinya di
    // sini). Tetap merah = kode memang rusak.
    testTimeout: 20_000,
    // Hook (`beforeEach`/`afterEach`) ikut dinaikkan: beberapa tes merender
    // React di dalamnya, dan hook yang kehabisan waktu menjatuhkan seluruh
    // berkas sekaligus — gejalanya persis seperti "tiga berkas gagal
    // bersamaan" yang sudah terjadi 2026-11-30.
    hookTimeout: 20_000,
  },
});
