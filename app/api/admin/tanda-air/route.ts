// Setelan TANDA AIR (watermark) logo di atas video — jalur ADMIN (baca + tulis).
//
// Kontrak:
//   GET                                      -> 200 { ok: true, setelan }
//   POST { aktif: boolean, urlLogo?: string } -> 200 { ok: true, setelan }
//   401 bukan sesi admin · 403 asal tak dikenal · 429 terlalu sering
//   400 isi permintaan tak terbaca / nilai tak sah · 500 gagal menyimpan
//
// Isinya bukan data rahasia dan bukan milik per-pengguna, tapi jalur tulisnya
// tetap dijaga sesi admin karena ia MENGUBAH apa yang dilihat SELURUH
// pengunjung situs — pola & alasan yang sama dengan
// app/api/admin/playly/hidden/route.ts.
//
// KENAPA 400 untuk nilai yang tak sah, bukan 422: seluruh route admin project
// ini memakai 400 untuk kegagalan validasi (`admin/ads`, `admin/playly/hidden`,
// `admin/durasi`). Standar backend lintasAI menyarankan 422 tapi mewajibkan
// SATU pilihan yang konsisten — dan di project ini pilihan itu sudah 400.
// Menyimpang di satu route membuat panel admin harus mengenal dua bentuk
// kegagalan untuk hal yang sama.
import { NextRequest, NextResponse } from "next/server";
import { isAdminRequest, getAdminEmail } from "@/lib/session";
import { guardMutation } from "@/lib/request-guard";
import { getSetelanTandaAir, saveSetelanTandaAir } from "@/lib/store";
import { periksaUrlLogo } from "@/lib/tanda-air";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  if (!(await isAdminRequest(req))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const setelan = await getSetelanTandaAir();
    return NextResponse.json({ ok: true, setelan });
  } catch (err) {
    console.error(
      "[admin/tanda-air] setelan gagal dibaca:",
      err instanceof Error ? err.message : String(err),
    );
    return NextResponse.json(
      { error: "Setelan tanda air gagal dibaca. Muat ulang halaman ini." },
      { status: 500 },
    );
  }
}

export async function POST(req: NextRequest) {
  // Anti-CSRF (asal permintaan) + pembatas laju per-IP. Batasnya longgar
  // dibanding kebutuhan nyata — menyimpan setelan ini hitungan kali per bulan,
  // bukan per menit — jadi 30/menit cukup menahan banjir tanpa pernah
  // mengganggu owner yang mengubah-ubah setelannya beberapa kali berturutan.
  const blocked = guardMutation(req, {
    bucket: "tanda-air:simpan",
    limit: 30,
    windowMs: 60_000,
  });
  if (blocked) return blocked;

  // Identitas dari cookie sesi yang DITANDATANGANI server, bukan dari body —
  // supaya pemanggil tidak bisa mengaku jadi admin dengan mengarang isi.
  const email = await getAdminEmail(req);
  if (!email) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: { aktif?: unknown; urlLogo?: unknown };
  try {
    body = (await req.json()) as typeof body;
  } catch {
    return NextResponse.json(
      { error: "Isi permintaan tidak bisa dibaca." },
      { status: 400 },
    );
  }

  // Sengaja HARUS boolean asli. Teks "false" bernilai BENAR di JavaScript, jadi
  // menerimanya apa adanya akan MENYALAKAN logo yang justru diminta mati —
  // kerusakan senyap: panel melapor "tersimpan", hasilnya kebalikannya.
  if (typeof body.aktif !== "boolean") {
    return NextResponse.json(
      { error: "Nilai 'aktif' harus true atau false." },
      { status: 400 },
    );
  }

  if (body.urlLogo !== undefined && typeof body.urlLogo !== "string") {
    return NextResponse.json(
      { error: "Alamat logo harus berupa teks." },
      { status: 400 },
    );
  }

  // Aturannya tinggal SATU di lib/tanda-air.ts dan dipakai juga oleh panel
  // admin saat owner mengetik, jadi yang dilihat owner persis yang ditegakkan
  // server. Alasan penolakan diteruskan apa adanya karena ia sudah ditulis
  // dalam bahasa yang bisa dibaca owner, bukan istilah teknis.
  const periksa = periksaUrlLogo(String(body.urlLogo ?? ""));
  if (!periksa.ok) {
    return NextResponse.json({ error: periksa.alasan }, { status: 400 });
  }

  try {
    const setelan = { aktif: body.aktif, urlLogo: periksa.nilai };
    await saveSetelanTandaAir(setelan);
    // SENGAJA TIDAK memanggil segarkanCachePublik(): tanda air tidak pernah
    // ikut dirakit ke dalam halaman — ia dibaca browser penonton dari
    // /api/tanda-air yang memang tanpa cache. Membuang cache seluruh halaman
    // publik di sini berarti membangun ulang semua halaman tanpa satu pun
    // alasan (lib/cache-publik.ts membatasinya untuk perubahan KATALOG).
    return NextResponse.json({ ok: true, setelan });
  } catch (err) {
    console.error(
      "[admin/tanda-air] gagal menyimpan:",
      err instanceof Error ? err.message : String(err),
    );
    return NextResponse.json(
      { error: "Setelan gagal disimpan. Coba lagi." },
      { status: 500 },
    );
  }
}
