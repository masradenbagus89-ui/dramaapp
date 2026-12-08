import { NextRequest, NextResponse } from "next/server";
import { isAdminRequest, getAdminEmail } from "@/lib/session";
import { guardMutation } from "@/lib/request-guard";
import {
  getPlaylySubtitle,
  getPlaylySubtitleIndeks,
  setPlaylyVideoSubtitle,
} from "@/lib/store";
import {
  bahasaSah,
  BATAS_SUBTITLE_BYTE,
  periksaAlamatSubtitle,
  siapkanSubtitle,
} from "@/lib/playly-subtitle";
import { segarkanCachePublik } from "@/lib/cache-publik";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * SUBTITLE MILIK SENDIRI untuk film Playly (owner 2026-12-07).
 *
 * Kenapa endpoint ini ada: menu Subtitle di pemutar film dipatok "Mati" untuk
 * SEMUA film karena dulu Playly tak pernah mengirim berkas subtitle. Inilah
 * pintu admin mengisinya sendiri, sehingga situs berhenti menunggu mitra.
 *
 * DUA CARA ISI, SATU PAGAR. Admin boleh menempel TEKS subtitle, atau menempel
 * ALAMAT berkasnya. Keduanya bermuara ke `siapkanSubtitle` yang sama — kalau
 * dipisah, pintu yang lebih longgar akan jadi satu-satunya pintu yang dipakai
 * penyerang.
 *
 * ⚠️ ALAMAT DIAMBIL SEKALI DI SINI, BUKAN SAAT PENONTON MEMUTAR. Keputusan
 * paling penting di berkas ini, tiga alasannya:
 *   1. keamanan — `fetch(alamat dari user)` adalah pola yang ditandai rak owasp
 *      §4 (anti-SSRF). Dengan diambil di sini, yang bisa memicunya cuma admin
 *      yang sudah login, bukan tiap penonton yang menekan play;
 *   2. tahan putus — alamat subtitle di internet sering mati. Sekali isinya
 *      tersimpan, subtitle tetap jalan walau sumbernya hilang;
 *   3. cepat — penonton membaca dari database kita, tidak menunggu server lain.
 *
 * Catatan rak owasp (skills/owasp/SKILL.md) + backend (skills/backend/SKILL.md):
 *   §1 broken access — otorisasi dicek DI DALAM handler, bukan mengandalkan
 *     middleware saja (CVE-2025-29927).
 *   §1 A10 gagal-aman — tiap `catch` membalas error dan TIDAK menyimpan apa pun.
 *   §4 mass assignment — yang dibaca dari body hanya field yang disebut di
 *     bawah, dan semuanya lewat `siapkanSubtitle`, bukan disimpan apa adanya.
 *   §4 anti-SSRF — alamat wajib lolos `periksaAlamatSubtitle` (https saja, tolak
 *     jaringan internal), redirect TIDAK diikuti, ada timeout, dan unduhan
 *     dipotong di batas ukuran.
 *
 * Kontrak:
 *   GET                       -> { ok: true, indeks }       (daftar ringkas, tanpa isi)
 *   GET ?videoId=<id>         -> { ok: true, subtitle }     (isi satu film, null kalau belum ada)
 *   POST { videoId, lang, teks|alamat, geserDetik? } -> { ok: true, indeks }
 *   POST { videoId, hapus: true }                    -> { ok: true, indeks }
 */

/** Id video Playly: angka panjang; pola longgar tapi menutup path & query. */
const ID_RE = /^[A-Za-z0-9_-]{1,64}$/;

/** Batas tunggu saat mengambil berkas subtitle dari alamat yang ditempel admin. */
const AMBIL_TIMEOUT_MS = 12_000;

export async function GET(req: NextRequest) {
  if (!(await isAdminRequest(req))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const videoId = new URL(req.url).searchParams.get("videoId")?.trim() ?? "";
    if (videoId) {
      if (!ID_RE.test(videoId)) {
        return NextResponse.json({ error: "Id video tidak sah." }, { status: 400 });
      }
      const lang = new URL(req.url).searchParams.get("lang")?.trim().toLowerCase() ?? "id";
      if (!bahasaSah(lang)) {
        return NextResponse.json({ error: "Kode bahasa tidak sah." }, { status: 400 });
      }
      return NextResponse.json({ ok: true, subtitle: await getPlaylySubtitle(videoId, lang) });
    }
    return NextResponse.json({ ok: true, indeks: await getPlaylySubtitleIndeks() });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Gagal membaca subtitle.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const blocked = guardMutation(req, {
    bucket: "playly:subtitle",
    limit: 30,
    windowMs: 60_000,
  });
  if (blocked) return blocked;

  // Identitas dari cookie sesi yang ditandatangani server, BUKAN dari body —
  // supaya pemanggil tidak bisa mengaku admin dengan mengarang isi.
  const email = await getAdminEmail(req);
  if (!email) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: {
    videoId?: unknown;
    lang?: unknown;
    teks?: unknown;
    alamat?: unknown;
    geserDetik?: unknown;
    hapus?: unknown;
  };
  try {
    body = (await req.json()) as typeof body;
  } catch {
    return NextResponse.json({ error: "Isi permintaan tidak bisa dibaca." }, { status: 400 });
  }

  const videoId = String(body.videoId ?? "").trim();
  if (!ID_RE.test(videoId)) {
    return NextResponse.json({ error: "Video belum dipilih." }, { status: 400 });
  }

  // HAPUS satu BAHASA saja — bahasa lain milik film yang sama tidak tersentuh.
  if (body.hapus === true) {
    const langHapus = String(body.lang ?? "id").trim().toLowerCase();
    if (!bahasaSah(langHapus)) {
      return NextResponse.json({ error: "Kode bahasa tidak sah." }, { status: 422 });
    }
    try {
      const indeks = await setPlaylyVideoSubtitle(videoId, langHapus, null);
      segarkanCachePublik();
      return NextResponse.json({ ok: true, indeks });
    } catch (err) {
      const message = err instanceof Error ? err.message : "Gagal menghapus subtitle.";
      return NextResponse.json({ error: message }, { status: 500 });
    }
  }

  const alamatMentah = String(body.alamat ?? "").trim();
  let isi = String(body.teks ?? "");
  let sumber: "tempel" | "alamat" = "tempel";
  let alamat = "";

  if (alamatMentah) {
    const cek = periksaAlamatSubtitle(alamatMentah);
    if (!cek.ok) {
      // 422, bukan 400: permintaannya TERBACA dengan baik, isinya yang tak lolos
      // pemeriksaan (rak backend §1 status code).
      return NextResponse.json({ error: cek.error }, { status: 422 });
    }
    const unduh = await ambilBerkasSubtitle(cek.nilai);
    if (!unduh.ok) {
      // 502: yang gagal layanan di hulu (server tempat berkas subtitle berada),
      // bukan permintaan admin dan bukan server kita.
      return NextResponse.json({ error: unduh.error }, { status: 502 });
    }
    isi = unduh.nilai;
    sumber = "alamat";
    alamat = cek.nilai;
  }

  if (!isi.trim()) {
    return NextResponse.json(
      { error: "Belum ada isi subtitle. Tempel teksnya, atau isi alamat berkasnya." },
      { status: 422 },
    );
  }

  const siap = siapkanSubtitle({
    lang: body.lang ?? "id",
    isi,
    geserDetik: body.geserDetik,
    sumber,
    alamat,
    sekarang: new Date().toISOString(),
  });
  if (!siap.ok) {
    return NextResponse.json({ error: siap.error }, { status: 422 });
  }

  try {
    // Bahasanya diambil dari hasil `siapkanSubtitle`, bukan dari body mentah:
    // di sanalah ia sudah dikecilkan hurufnya & divalidasi, jadi nama dokumen
    // dan isi dokumen mustahil menyebut bahasa yang berbeda.
    const indeks = await setPlaylyVideoSubtitle(videoId, siap.nilai.lang, siap.nilai);
    segarkanCachePublik();
    return NextResponse.json({ ok: true, indeks });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Gagal menyimpan subtitle.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

/**
 * Unduh berkas subtitle dari alamat yang SUDAH lolos `periksaAlamatSubtitle`.
 *
 * Pagar lapis kedua ada di sini, karena pemeriksaan alamat tadi fungsi murni
 * dan hanya bisa menilai alamat yang TERTULIS:
 *   - `redirect: "manual"` — tanpa ini, pemeriksaan alamat cuma menjaga pintu
 *     PERTAMA: server tujuan boleh membalas "302, lanjut ke 169.254.169.254"
 *     dan server kita akan menurutinya;
 *   - timeout — alamat yang menggantung tidak boleh menahan permintaan admin;
 *   - batas ukuran dibaca BERTAHAP, bukan `res.text()` lalu diukur: berkas
 *     1 GB yang menyamar sebagai subtitle akan menghabiskan memori server
 *     sebelum sempat ditolak.
 */
async function ambilBerkasSubtitle(
  url: string,
): Promise<{ ok: true; nilai: string } | { ok: false; error: string }> {
  let res: Response;
  try {
    res = await fetch(url, {
      headers: { Accept: "text/vtt, application/x-subrip, text/plain, */*" },
      cache: "no-store",
      redirect: "manual",
      signal: AbortSignal.timeout(AMBIL_TIMEOUT_MS),
    });
  } catch {
    return {
      ok: false,
      error: "Alamat itu tidak bisa dihubungi (mati, terlalu lama menjawab, atau salah ketik).",
    };
  }

  if (res.status >= 300 && res.status < 400) {
    return {
      ok: false,
      error:
        "Alamat itu mengalihkan ke tempat lain, dan pengalihan sengaja tidak diikuti demi keamanan. " +
        "Buka alamatnya di browser, lalu tempel alamat berkas yang terakhir terbuka.",
    };
  }
  if (!res.ok) {
    return {
      ok: false,
      error: `Server subtitle membalas kode ${res.status}. Berkasnya mungkin sudah dihapus.`,
    };
  }

  // Tolak lebih awal kalau servernya jujur menyebut ukuran.
  const panjang = Number(res.headers.get("content-length") ?? 0);
  if (panjang > BATAS_SUBTITLE_BYTE) {
    return {
      ok: false,
      error: "Berkas di alamat itu terlalu besar untuk sebuah subtitle (batas 0,5 MB).",
    };
  }

  const body = res.body;
  if (!body) return { ok: false, error: "Server subtitle tidak mengirim isi apa pun." };

  const potongan: Uint8Array[] = [];
  let total = 0;
  try {
    for await (const bagian of body as unknown as AsyncIterable<Uint8Array>) {
      total += bagian.byteLength;
      if (total > BATAS_SUBTITLE_BYTE) {
        return {
          ok: false,
          error: "Berkas di alamat itu terlalu besar untuk sebuah subtitle (batas 0,5 MB).",
        };
      }
      potongan.push(bagian);
    }
  } catch {
    return { ok: false, error: "Pengunduhan berkas subtitle terputus di tengah jalan." };
  }

  return { ok: true, nilai: Buffer.concat(potongan).toString("utf-8") };
}
