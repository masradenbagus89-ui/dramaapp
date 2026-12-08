import { NextRequest, NextResponse } from "next/server";
import { gunzipSync } from "node:zlib";
import { getAdminEmail } from "@/lib/session";
import { guardMutation } from "@/lib/request-guard";
import {
  bahasaSah,
  BATAS_SUBTITLE_BYTE,
  siapkanSubtitle,
} from "@/lib/playly-subtitle";
import { pilihTerbaikDariImdb, rapikanImdbId, UKURAN_BATCH } from "@/lib/subtitle-massal";
import { setPlaylyVideoSubtitle } from "@/lib/store";
import { segarkanCachePublik } from "@/lib/cache-publik";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * ISI SUBTITLE MASSAL — satu giliran kerja (owner 2026-12-08: "saya harus isi
 * satu persatu dan itu take time, bisa kamu buat jadi otomatis bro").
 *
 * ⚠️ HANYA LEWAT NOMOR IMDb. Tidak ada jalan mundur ke pencarian judul di sini,
 * dan itu disengaja: diukur 2026-12-08, pencarian judul "The Runner"
 * memulangkan 29 film berbeda dengan film yang benar di urutan ketiga. Satu
 * klik massal yang memakai judul akan memasang subtitle film SALAH ke puluhan
 * judul sekaligus — tanpa error, dan tak seorang pun tahu sampai penonton
 * mengeluh. Film tanpa nomor IMDb dilewati dan dilaporkan, bukan ditebak.
 *
 * KENAPA PER GILIRAN, bukan sekali jalan untuk 775 film: tiap film menuntut dua
 * panggilan ke layanan luar, dan satu permintaan HTTP yang menggantung
 * belasan menit pasti diputus hosting di tengah — menyisakan sebagian film
 * terisi tanpa ada yang tahu sampai mana. Panel memanggil endpoint ini
 * berulang sampai daftarnya habis, dan kemajuannya terlihat di layar.
 *
 * Catatan rak owasp + backend:
 *   §1 broken access — sesi admin dicek DI DALAM handler.
 *   §4 anti-SSRF — alamat unduh DIRAKIT server dari id angka; browser tidak
 *     pernah mengirim alamat apa pun.
 *   §4 zip bomb — `maxOutputLength` membatasi hasil dekompresi.
 *   §1 A10 gagal-aman — film yang gagal dilaporkan apa adanya dan DILEWATI;
 *     tidak ada jalan yang menyimpan isi yang belum lolos pemeriksaan.
 *
 * Kontrak:
 *   POST { lang, film: [{ videoId, imdbId, judul }] }  (maks UKURAN_BATCH)
 *     -> { ok, hasil: [{ videoId, judul, status, keterangan }], indeks }
 *   status: "terisi" | "nihil" | "gagal"
 */

const SUMBER = "https://rest.opensubtitles.org";
const UNDUH_BASE = "https://dl.opensubtitles.org/en/download/file";
const UA = process.env.OPENSUBTITLES_UA?.trim() || "TemporaryUserAgent";
const BAHASA_SUMBER: Record<string, string> = { id: "ind", en: "eng", zh: "chi" };
const CARI_TIMEOUT_MS = 15_000;
const UNDUH_TIMEOUT_MS = 20_000;

/** Jeda antar film dalam satu giliran — sopan ke layanan yang kita pakai gratis. */
const JEDA_MS = 400;

const ID_VIDEO_RE = /^[A-Za-z0-9_-]{1,64}$/;

type BarisHasil = {
  videoId: string;
  judul: string;
  status: "terisi" | "nihil" | "gagal";
  keterangan: string;
};

export async function POST(req: NextRequest) {
  const blocked = guardMutation(req, {
    bucket: "playly:subtitle-massal",
    limit: 40,
    windowMs: 60_000,
  });
  if (blocked) return blocked;

  if (!(await getAdminEmail(req))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: { lang?: unknown; film?: unknown };
  try {
    body = (await req.json()) as typeof body;
  } catch {
    return NextResponse.json({ error: "Isi permintaan tidak bisa dibaca." }, { status: 400 });
  }

  const lang = String(body.lang ?? "id").trim().toLowerCase();
  const sublang = bahasaSah(lang) ? BAHASA_SUMBER[lang] : undefined;
  if (!sublang) {
    return NextResponse.json({ error: "Bahasa itu belum didukung pencarian." }, { status: 422 });
  }

  if (!Array.isArray(body.film) || body.film.length === 0) {
    return NextResponse.json({ error: "Tidak ada film yang dikirim." }, { status: 422 });
  }
  if (body.film.length > UKURAN_BATCH) {
    // Ditolak, bukan dipotong diam-diam: panel yang mengirim lebih dari batas
    // berarti ada yang salah di sisi pemanggil, dan memotongnya tanpa bilang
    // membuat sebagian film tak pernah diproses tanpa ada yang sadar.
    return NextResponse.json(
      { error: `Maksimal ${UKURAN_BATCH} film per giliran.` },
      { status: 422 },
    );
  }

  const hasil: BarisHasil[] = [];
  let indeks: Awaited<ReturnType<typeof setPlaylyVideoSubtitle>> | null = null;
  let adaYangTersimpan = false;

  for (const [i, mentah] of (body.film as unknown[]).entries()) {
    const f = (mentah ?? {}) as Record<string, unknown>;
    const videoId = String(f.videoId ?? "").trim();
    const judul = String(f.judul ?? "").trim() || videoId;
    const imdbId = rapikanImdbId(f.imdbId);

    if (!ID_VIDEO_RE.test(videoId) || !imdbId) {
      hasil.push({
        videoId,
        judul,
        status: "gagal",
        keterangan: "Nomor IMDb tidak sah — film ini dilewati.",
      });
      continue;
    }

    if (i > 0) await jeda(JEDA_MS);

    try {
      const baris = await satuFilm(imdbId, sublang);
      if (!baris) {
        hasil.push({
          videoId,
          judul,
          status: "nihil",
          keterangan: "Belum ada subtitle untuk film ini.",
        });
        continue;
      }

      const siap = siapkanSubtitle({
        lang,
        isi: baris.isi,
        geserDetik: 0,
        sumber: "cari",
        sekarang: new Date().toISOString(),
      });
      if (!siap.ok) {
        hasil.push({ videoId, judul, status: "gagal", keterangan: siap.error });
        continue;
      }

      indeks = await setPlaylyVideoSubtitle(videoId, siap.nilai.lang, siap.nilai);
      adaYangTersimpan = true;
      hasil.push({
        videoId,
        judul,
        status: "terisi",
        keterangan:
          `${Math.round(Buffer.byteLength(siap.nilai.vtt, "utf-8") / 1024)} KB` +
          (siap.nilai.iklanDibuang ? ` · ${siap.nilai.iklanDibuang} iklan dibuang` : ""),
      });
    } catch (err) {
      hasil.push({
        videoId,
        judul,
        status: "gagal",
        keterangan: err instanceof Error ? err.message : "Gagal diproses.",
      });
    }
  }

  // Cache disegarkan SEKALI per giliran, bukan per film: menyegarkannya tiap
  // film berarti puluhan kali kerja untuk hasil akhir yang sama persis.
  if (adaYangTersimpan) segarkanCachePublik();

  return NextResponse.json({ ok: true, hasil, indeks });
}

function jeda(ms: number) {
  return new Promise((r) => setTimeout(r, ms));
}

/** Cari + unduh subtitle satu film lewat nomor IMDb. null = tidak ada yang layak. */
async function satuFilm(
  imdbId: string,
  sublang: string,
): Promise<{ isi: string } | null> {
  const res = await fetch(`${SUMBER}/search/imdbid-${imdbId}/sublanguageid-${sublang}`, {
    headers: { "User-Agent": UA, Accept: "application/json" },
    cache: "no-store",
    signal: AbortSignal.timeout(CARI_TIMEOUT_MS),
  });
  if (!res.ok) throw new Error(`Layanan subtitle membalas ${res.status}.`);

  const pilihan = pilihTerbaikDariImdb(await res.json());
  if (!pilihan) return null;

  // Alamat DIRAKIT di sini dari id angka — tidak ada alamat dari luar yang
  // pernah disentuh fetch (rak owasp §4, anti-SSRF).
  const unduh = await fetch(`${UNDUH_BASE}/${pilihan.id}.gz`, {
    headers: { "User-Agent": UA },
    cache: "no-store",
    redirect: "manual",
    signal: AbortSignal.timeout(UNDUH_TIMEOUT_MS),
  });
  if (unduh.status >= 300 && unduh.status < 400) {
    throw new Error("Unduhan dialihkan ke tempat lain; demi keamanan tidak diikuti.");
  }
  if (!unduh.ok) throw new Error(`Unduhan membalas ${unduh.status}.`);

  const buf = Buffer.from(await unduh.arrayBuffer());
  if (buf.byteLength > BATAS_SUBTITLE_BYTE) throw new Error("Berkasnya terlalu besar.");

  if (buf[0] !== 0x1f || buf[1] !== 0x8b) return { isi: buf.toString("utf-8") };
  try {
    return {
      isi: gunzipSync(buf, { maxOutputLength: BATAS_SUBTITLE_BYTE }).toString("utf-8"),
    };
  } catch {
    throw new Error("Berkasnya rusak atau mengembang melebihi batas.");
  }
}
