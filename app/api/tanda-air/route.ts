// GET /api/tanda-air — setelan tanda air (watermark) untuk pemutar video.
//
// Kontrak:
//   200 { ok: true, setelan: { aktif: boolean, urlLogo: string } }
//   503 { error: string }  + Retry-After  → setelan tidak bisa dibaca
//
// Terbuka untuk siapa pun DENGAN SENGAJA: isinya cuma "logo apa yang digambar
// di atas video" — nol data pribadi, nol secret, dan setiap penonton memang
// harus bisa membacanya. Yang dijaga sesi admin adalah jalur MENULIS-nya
// (app/api/admin/tanda-air).
//
// ⚠️ DUA HAL DI BAWAH MENOPANG SELURUH KEGUNAAN TOMBOLNYA — jangan dilonggarkan
// demi "mengurangi beban":
//
// 1. `dynamic = "force-dynamic"`. Tanpa ini Next boleh menjawab dengan hasil
//    yang dirakit saat BUILD, jadi owner menekan Non-aktif dan logonya tetap
//    muncul sampai deploy berikutnya. Ini bukan kekhawatiran teoretis: bug
//    persis begitu nyaris tayang 2026-12-05 pada halaman /nonton-bareng
//    (`nobarAktif()` beku dari waktu build), dan gejalanya menipu — situs
//    sehat, nol error, cuma satu jawaban yang berbohong.
// 2. `Cache-Control: no-store`. Tanpa ini browser atau CDN di depan kita boleh
//    menyimpan jawaban lama dan terus menyajikannya sesudah setelannya diubah.
//    Pola & alasan yang sama dipakai `guardFitur` di lib/request-guard.ts.
import { NextResponse } from "next/server";
import { getSetelanTandaAir } from "@/lib/store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Dipasang di SEMUA balasan, termasuk yang gagal. Lihat alasan nomor 2 di atas. */
const TANPA_SIMPAN = { "Cache-Control": "no-store" } as const;

export async function GET() {
  try {
    const setelan = await getSetelanTandaAir();
    return NextResponse.json({ ok: true, setelan }, { headers: TANPA_SIMPAN });
  } catch (err) {
    // 503, BUKAN 200 berisi setelan karangan.
    //
    // Godaannya: membalas `{ aktif: false }` supaya pemutar "tetap jalan".
    // Itu keliru — ia menyamarkan gangguan sebagai keputusan owner, dan kalau
    // database terganggu berjam-jam tak ada satu pun tanda bahwa jawaban yang
    // diterima penonton bukan setelan yang sebenarnya.
    // Keselamatannya dikerjakan DI SISI PENONTON: komponen tanda air tidak
    // menggambar apa pun selama jawaban sahih belum tiba (gagal-AMAN,
    // OWASP A10:2025), jadi pemutar tetap normal tanpa route ini berbohong.
    //
    // Pesan yang keluar sengaja generik — rincian error (nama host database,
    // isi query) hanya masuk log server, tidak pernah ke body balasan.
    console.error(
      "[tanda-air] setelan gagal dibaca:",
      err instanceof Error ? err.message : String(err),
    );
    return NextResponse.json(
      { error: "Setelan tanda air sedang tidak bisa dibaca." },
      { status: 503, headers: { ...TANPA_SIMPAN, "Retry-After": "30" } },
    );
  }
}
