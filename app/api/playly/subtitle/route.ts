import { NextRequest, NextResponse } from "next/server";
import { getPlaylyHiddenIdsCached, getPlaylySubtitle } from "@/lib/store";
import { buangIklan, geserWaktu, keVtt } from "@/lib/playly-subtitle";
import { ambilSubtitlePlaylyMitra } from "@/lib/playly";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * PENYALUR SUBTITLE untuk pemutar film (owner 2026-12-07).
 *
 * Dipasang di <track> milik PlaylyPlayer. Disalurkan lewat alamat kita sendiri
 * — BUKAN alamat aslinya — karena <track> tunduk aturan CORS: berkas subtitle
 * dari domain lain akan ditolak browser tanpa pesan apa pun di layar, dan
 * memasang `crossOrigin` pada <video> demi itu justru bisa membuat VIDEONYA
 * gagal dimuat (alasan yang sama sudah dicatat di lib/subtitles.ts:1-4).
 *
 * URUTAN SUMBER — ini inti "tidak bergantung mitra":
 *   1. subtitle milik KITA (playly:subtitle:<id>) — selalu menang;
 *   2. kalau belum ada: subtitle kiriman Playly, kalau mereka menyediakannya;
 *   3. kalau dua-duanya kosong: 404, dan menu pemutar tetap menampilkan "Mati".
 * Kalau Playly putus total, langkah 1 tetap jalan.
 *
 * GERBANG: video yang SENGAJA disembunyikan admin ditolak di sini, memakai
 * daftar yang sama dengan halaman penonton. Sengaja memakai daftar sembunyi
 * (satu dokumen kecil) dan BUKAN gerbang katalog penuh seperti
 * /api/playly/video — katalog penuh menyentuh API Playly tiap panggilan,
 * sedangkan yang dijaga di sini hanya teks dialog, bukan alamat berkas film.
 * Batas yang disengaja: id yang tak pernah ada di katalog akan dibalas 404
 * karena memang tak punya subtitle, bukan karena diperiksa.
 */

/** Id video Playly: angka panjang; pola longgar tapi menutup path & query. */
const ID_RE = /^[A-Za-z0-9_-]{1,64}$/;
/** Kode bahasa yang masuk akal, mis. "id", "en", "zh". */
const LANG_RE = /^[a-z]{2,5}$/i;

export async function GET(req: NextRequest) {
  const q = new URL(req.url).searchParams;
  const id = q.get("id")?.trim() ?? "";
  const lang = (q.get("lang")?.trim() ?? "id").toLowerCase();

  if (!ID_RE.test(id) || !LANG_RE.test(lang)) {
    return new NextResponse("Parameter tidak valid", { status: 400 });
  }

  const tersembunyi = await getPlaylyHiddenIdsCached();
  if (tersembunyi.includes(id)) {
    return new NextResponse("Subtitle tidak tersedia", { status: 404 });
  }

  // 1 — milik sendiri, bahasa yang diminta.
  const milikKita = await getPlaylySubtitle(id, lang, { revalidate: 300 });
  if (milikKita) {
    return balasVtt(geserWaktu(bersihkan(milikKita.vtt), milikKita.geserDetik));
  }

  // 2 — cadangan dari mitra.
  const mitra = await ambilSubtitlePlaylyMitra(id, lang);
  if (mitra) {
    // Tetap lewat keVtt: isi dari mitra belum tentu VTT yang sah, dan berkas
    // SRT yang diteruskan apa adanya akan diterima browser lalu diabaikan
    // diam-diam — subtitle "ada" tapi tak pernah muncul.
    const rapi = keVtt(mitra);
    if (rapi.ok) return balasVtt(bersihkan(rapi.nilai));
  }

  return new NextResponse("Subtitle tidak tersedia", { status: 404 });
}

/**
 * Pagar iklan di TITIK KELUAR — lapis kedua, bukan pengganti.
 *
 * Lapis pertama ada di `siapkanSubtitle` (saat admin menyimpan). Tapi aturan
 * iklan terus diperketat seiring penyedia baru ketahuan, dan subtitle yang
 * SUDAH tersimpan tidak ikut dibersihkan ulang — dibuktikan 2026-12-08:
 * subtitle Mandarin "Fast X" yang sudah tersimpan masih membawa iklan
 * `getray.app` di detik ke-6, tampil ke setiap penonton.
 *
 * Dengan pagar di sini, aturan terbaru berlaku untuk SELURUH subtitle tanpa
 * ada yang perlu menyimpan ulang apa pun. Ongkosnya satu operasi teks per
 * permintaan, dan balasannya ber-cache 300 detik.
 */
function bersihkan(vtt: string): string {
  return buangIklan(vtt).teks;
}

function balasVtt(isi: string) {
  return new NextResponse(isi, {
    status: 200,
    headers: {
      "Content-Type": "text/vtt; charset=utf-8",
      // Boleh disimpan CDN: isinya tidak bertanda tangan dan tidak kedaluwarsa,
      // beda dengan alamat berkas film di /api/playly/video.
      "Cache-Control": "public, max-age=300",
    },
  });
}
