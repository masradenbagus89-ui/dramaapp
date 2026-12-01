import { NextResponse } from "next/server";
import { useSupabase } from "@/lib/supabase";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Kapan proses yang melayani permintaan ini mulai hidup (waktu ISO).
 *
 * KENAPA ADA (keputusan owner 2026-12-01): sampai hari ini tidak ada satu pun
 * cara dari luar untuk menjawab "versi yang saya push sudah tayang belum?".
 * Akibatnya nyata dan berulang — sesi 2026-12-01 memantau rilis `d1bfe65`
 * selama ~18 menit memakai dua alat ukur karangan sendiri (jumlah film di
 * /film, lalu sidik jari nama chunk JS) dan KEDUANYA menyesatkan: yang pertama
 * naik-turun sendiri karena webhook + cache per-edge, yang kedua buta karena
 * berkas yang diubah tidak ikut termuat di halaman itu. Ini jebakan alat ukur
 * KEEMPAT yang tercatat di repo ini.
 *
 * Deploy baru SELALU melahirkan proses baru, jadi angka ini berubah tiap kali
 * versi baru benar-benar mendarat — tanpa perlu menebak dari gejala.
 *
 * ⚠️ BATASNYA, ditulis terang-terangan: ini mendeteksi "proses baru", yang
 * mencakup deploy BARU maupun restart biasa (hosting memindahkan container,
 * aplikasi crash lalu naik lagi). Jadi angka yang berubah = "ada yang baru
 * naik", BUKAN "persis commit X yang tayang". Untuk kepastian commit, yang
 * sahih tetap memeriksa hasil perubahannya di layar.
 *
 * KENAPA BUKAN NOMOR VERSI / SHA commit: kontrak di bawah melarang versi ikut
 * keluar, dan larangan itu benar — nomor versi perangkat lunak di endpoint
 * publik membantu penyerang mencocokkan exploit yang sudah jadi (rak owasp §1
 * "misconfig"). Waktu mulai proses tidak memberi keuntungan seperti itu, dan
 * ia juga patuh aturan berkas ini: yang dilaporkan hanya hal yang TETAP
 * sepanjang umur proses, bukan kondisi sesaat.
 *
 * Dihitung sekali saat modul dimuat, dari `process.uptime()` (detik sejak
 * proses Node mulai) — bukan dari waktu modul ini pertama disentuh, yang bisa
 * terjadi jauh sesudah prosesnya hidup.
 */
const PROSES_MULAI = new Date(Date.now() - Math.round(process.uptime() * 1000)).toISOString();

/**
 * Pintu tanya kesehatan aplikasi — dipakai healthcheck hosting DAN owner.
 *
 * KENAPA ADA: sampai sekarang tidak ada satu pun cara dari luar untuk menanyakan
 * `useSupabase`. Akibatnya keadaan paling berbahaya justru yang paling tak
 * terlihat: kalau env Supabase kosong di hosting berbasis container, aplikasi
 * menulis data penonton ke berkas di dalam container dan kehilangannya tiap
 * redeploy — sementara kartu status katalog melaporkan "database", robot
 * keep-db-awake melaporkan "OK 42 drama", dan /api/dramas memang membalas 42
 * judul (dari cadangan). Tiga alat, nol kebenaran.
 *
 * Endpoint ini juga yang membuat pagar di lib/supabase.ts punya gigi: karena ia
 * mengimpor modul itu, healthcheck ikut menjalankan pagarnya. Deploy dengan env
 * kurang akan gagal lolos healthcheck, jadi versi lama tetap melayani alih-alih
 * digantikan versi yang rusak.
 *
 * KONTRAK (rak backend §1):
 *   Input  : tidak ada — nol nilai dari pemanggil dibaca, jadi nol permukaan
 *            injeksi dan tak ada yang perlu divalidasi di boundary.
 *   Output : 200 `{ ok: true, sumberData: "database", mulai }` saat sehat.
 *   Error  : 503 `{ ok: false, sumberData: "berkas", pesan, mulai }` +
 *            `Retry-After` saat aplikasi berjalan tanpa database. 503 (bukan
 *            200 ber-flag) supaya healthcheck hosting menolaknya tanpa perlu
 *            membaca isi. `mulai` ikut di JALUR INI JUGA — justru saat deploy
 *            bermasalah pertanyaan "versi mana yang sedang melayani?" paling
 *            dibutuhkan. Tidak ada jalur 500: nol pemanggilan yang melempar.
 *   Rahasia: TIDAK ada alamat, versi, nama host, atau pesan asli Supabase yang
 *            ikut keluar. `mulai` BUKAN pengecualian aturan ini — ia waktu
 *            proses mulai hidup, bukan nomor versi perangkat lunak; alasan
 *            lengkap + batasnya ada di komentar PROSES_MULAI di bawah.
 *
 * ⚠️ SENGAJA tidak menyentuh database, dan sengaja TIDAK melaporkan database
 * sedang hidup atau mati. Dua alasan, keduanya penting:
 *   1. Keamanan (rak owasp) — kondisi real-time server adalah urusan pengelola;
 *      itu sebabnya app/api/admin/status-katalog/route.ts:41-43 mewajibkan sesi
 *      admin. Yang dilaporkan di sini cuma KONFIGURASI (tetap sepanjang umur
 *      proses), bukan KONDISI. Untuk kondisi, buka kartu status di Dashboard.
 *   2. Ketahanan — kalau endpoint ini ikut menanyai Supabase, gangguan Supabase
 *      membuat healthcheck gagal dan hosting me-restart aplikasi yang sebenarnya
 *      sehat, berulang-ulang. Satu permintaan Supabase bisa makan 12,3 detik
 *      saat bermasalah (lib/supabase.ts BATAS_WAKTU_MS x 2 percobaan + jeda).
 *
 * ⚠️ WAJIB `force-dynamic`. Jawaban yang disimpan-dan-dipakai-ulang akan
 * melaporkan keadaan lama — persis kebohongan yang endpoint ini lawan.
 */
export async function GET() {
  if (!useSupabase) {
    return NextResponse.json(
      {
        ok: false,
        sumberData: "berkas",
        pesan:
          "Aplikasi berjalan TANPA database. Tulisan apa pun (koin, komentar, akun) " +
          "hilang saat aplikasi dimuat ulang. Isi env Supabase di panel hosting.",
        mulai: PROSES_MULAI,
      },
      {
        status: 503,
        headers: { "Cache-Control": "no-store", "Retry-After": "60" },
      },
    );
  }

  return NextResponse.json(
    { ok: true, sumberData: "database", mulai: PROSES_MULAI },
    { status: 200, headers: { "Cache-Control": "no-store" } },
  );
}
