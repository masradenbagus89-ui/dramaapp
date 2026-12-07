import { NextRequest, NextResponse } from "next/server";
import { gunzipSync } from "node:zlib";
import { isAdminRequest, getAdminEmail } from "@/lib/session";
import { guardMutation } from "@/lib/request-guard";
import { BATAS_SUBTITLE_BYTE, keVtt, buangIklan } from "@/lib/playly-subtitle";
import {
  pecahJudul,
  ringkasBahasaTersedia,
  susunKandidat,
  type BahasaTersedia,
} from "@/lib/subtitle-cari";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * CARI SUBTITLE OTOMATIS (owner 2026-12-07: "kamu buatkan tombol Cari subtitle
 * otomatis").
 *
 * Mencarikan berkas subtitle Indonesia untuk sebuah film, supaya admin tidak
 * perlu menelusurinya sendiri satu per satu.
 *
 * ⚠️ TIDAK PERNAH MEMASANG SENDIRI — ia hanya MENAWARKAN. Alasannya diukur,
 * bukan kehati-hatian kosong: pada 2026-12-07 pencarian "The Runner" memulangkan
 * 97 hasil dan tiga teratas adalah "Maze Runner The Scorch Trials (2015)",
 * "Blade Runner 2099 S01E08", baru film yang benar. Memasang hasil teratas
 * otomatis = memasang subtitle film lain, tanpa satu pun error; yang melihat
 * akibatnya cuma penonton, lewat dialog yang tidak nyambung.
 *
 * KENAPA rest.opensubtitles.org, bukan api.opensubtitles.com: diuji hari itu
 * juga — api.opensubtitles.com membalas 403 "You cannot consume this service"
 * tanpa kunci berbayar, SubDL 403 not_authorized, sub.wyzie.io 401 API key
 * required. Hanya endpoint ini yang melayani tanpa kunci, jadi owner tidak perlu
 * mendaftar atau membayar apa pun.
 *
 * ⚠️ BATAS JUJUR: endpoint tanpa kunci itu layanan lama yang bisa dimatikan
 * sewaktu-waktu oleh pemiliknya. Kalau itu terjadi, yang muncul adalah pesan
 * gagal yang bisa dibaca admin — BUKAN daftar kosong yang terbaca seperti
 * "filmnya memang tak punya subtitle". Bedanya penting saat mendiagnosa nanti.
 *
 * Catatan rak owasp (skills/owasp/SKILL.md) + backend (skills/backend/SKILL.md):
 *   §1 broken access — kedua handler memeriksa sesi admin DI DALAM route.
 *   §4 anti-SSRF — browser TIDAK PERNAH mengirim alamat. Ia mengirim id berupa
 *     angka, dan server merakit sendiri alamat unduhnya dari konstanta di bawah
 *     (dibuktikan 2026-12-07: /en/download/file/<id>.gz membalas 200 gzip tanpa
 *     token). Jadi tidak ada satu pun alamat dari luar yang disentuh fetch.
 *   §4 zip bomb — hasil dekompresi DIBATASI lewat `maxOutputLength`. Berkas
 *     gzip 1 KB bisa mengembang jadi ratusan MB dan menghabiskan memori server.
 *   §1 A10 gagal-aman — tiap kegagalan membalas pesan, tidak pernah meloloskan
 *     isi yang belum lolos pemeriksaan.
 *
 * Kontrak:
 *   GET  ?judul=<teks>&tahun=<4 digit>&imdb=<angka>  -> { ok, kandidat[] }
 *   POST { id: "<angka>" }                           -> { ok, teks, iklanDibuang }
 * POST sengaja TIDAK menyimpan: isinya dipulangkan ke panel supaya admin
 * membaca sekilas lalu menekan Simpan lewat jalur yang sudah ada. Satu pintu
 * simpan, satu pagar — pintu kedua yang lebih longgar akan jadi pintu yang
 * dipakai.
 */

const SUMBER = "https://rest.opensubtitles.org";
const UNDUH_BASE = "https://dl.opensubtitles.org/en/download/file";

/**
 * User-Agent yang dituntut OpenSubtitles. Bisa diganti lewat env tanpa ubah
 * kode kalau suatu saat kita mendaftarkan UA sendiri; tanpa env pun jalan.
 */
const UA = process.env.OPENSUBTITLES_UA?.trim() || "TemporaryUserAgent";

/** Bahasa yang dicari. "ind" = kode OpenSubtitles untuk bahasa Indonesia. */
const BAHASA_SUMBER: Record<string, string> = { id: "ind", en: "eng", zh: "chi" };

const CARI_TIMEOUT_MS = 15_000;
const UNDUH_TIMEOUT_MS = 20_000;

/** Id berkas di penyedia: angka saja. Inilah SATU-SATUNYA yang datang dari browser. */
const ID_BERKAS_RE = /^\d{1,20}$/;

export async function GET(req: NextRequest) {
  if (!(await isAdminRequest(req))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const q = new URL(req.url).searchParams;
  const judulMentah = q.get("judul")?.trim() ?? "";
  const lang = (q.get("lang")?.trim() ?? "id").toLowerCase();
  const imdb = (q.get("imdb")?.trim() ?? "").replace(/^tt/i, "");

  if (judulMentah.length < 2 || judulMentah.length > 200) {
    return NextResponse.json({ error: "Judul film belum terbaca." }, { status: 422 });
  }
  const sublang = BAHASA_SUMBER[lang];
  if (!sublang) {
    return NextResponse.json({ error: "Bahasa itu belum didukung pencarian." }, { status: 422 });
  }

  const { judul, tahun } = pecahJudul(judulMentah);

  // Nomor IMDb didahulukan kalau ada: ia menunjuk film TERTENTU, sedangkan
  // judul cuma kata kunci. Hasilnya tetap digabung, bukan menggantikan —
  // diukur 2026-12-07, pencarian lewat IMDb bisa memulangkan film yang berbeda
  // juga kalau nomornya keliru dicocokkan admin sebelumnya.
  const jalur = [
    ...(/^\d{5,10}$/.test(imdb) ? [`imdbid-${imdb}/sublanguageid-${sublang}`] : []),
    `query-${encodeURIComponent(judul)}/sublanguageid-${sublang}`,
  ];

  const terkumpul: unknown[] = [];
  let adaYangBerhasil = false;
  for (const path of jalur) {
    const hasil = await cariDiSumber(path);
    if (hasil) {
      adaYangBerhasil = true;
      terkumpul.push(...hasil);
    }
  }

  if (!adaYangBerhasil) {
    // 502, bukan daftar kosong: layanan di hulu yang gagal, dan admin perlu
    // tahu bedanya dari "filmnya memang tak punya subtitle".
    return NextResponse.json(
      {
        error:
          "Layanan pencari subtitle sedang tidak menjawab. Coba lagi beberapa saat, " +
          "atau tempel subtitlenya manual.",
      },
      { status: 502 },
    );
  }

  // Satu berkas bisa muncul dari dua jalur sekaligus (IMDb + judul).
  const unik = new Map<string, unknown>();
  for (const baris of terkumpul) {
    const id = (baris as { IDSubtitleFile?: unknown } | null)?.IDSubtitleFile;
    if (id != null) unik.set(String(id), baris);
  }

  const kandidat = susunKandidat([...unik.values()], { judul, tahun });

  // NIHIL untuk bahasa yang diminta? Cari sekali lagi TANPA saringan bahasa,
  // lalu beri tahu bahasa apa yang sebenarnya tersedia.
  //
  // KENAPA (owner 2026-12-07, menguji "Dead Howling 2026"): pencarian Indonesia
  // memulangkan nol dan panel cuma berkata "tidak ketemu" — padahal film yang
  // sama punya 9 subtitle bahasa lain, 3 di antaranya Inggris. Pesan buntu itu
  // menyembunyikan jalan yang terbuka. Panggilan tambahan ini HANYA terjadi saat
  // nihil, jadi pencarian yang berhasil tidak ikut membayar ongkosnya.
  let bahasaLain: BahasaTersedia[] = [];
  if (kandidat.length === 0) {
    const semua = await cariDiSumber(`query-${encodeURIComponent(judul)}`);
    bahasaLain = ringkasBahasaTersedia(semua ?? []).filter((b) => b.kode !== lang);
  }

  return NextResponse.json({
    ok: true,
    judulDicari: judul,
    tahun: tahun ?? "",
    kandidat,
    bahasaLain,
    // Dipakai panel untuk memilih kalimat yang BENAR saat nihil: menyarankan
    // "cocokkan dulu ke IMDb" pada film yang sudah punya nomor IMDb adalah
    // saran kosong, dan saran kosong membuat admin mengira sudah buntu.
    pakaiImdb: /^\d{5,10}$/.test(imdb),
  });
}

export async function POST(req: NextRequest) {
  const blocked = guardMutation(req, {
    bucket: "playly:subtitle-cari",
    limit: 20,
    windowMs: 60_000,
  });
  if (blocked) return blocked;

  if (!(await getAdminEmail(req))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: { id?: unknown };
  try {
    body = (await req.json()) as typeof body;
  } catch {
    return NextResponse.json({ error: "Isi permintaan tidak bisa dibaca." }, { status: 400 });
  }

  const id = String(body.id ?? "").trim();
  if (!ID_BERKAS_RE.test(id)) {
    return NextResponse.json({ error: "Berkas subtitle belum dipilih." }, { status: 422 });
  }

  const unduh = await ambilBerkas(id);
  if (!unduh.ok) return NextResponse.json({ error: unduh.error }, { status: 502 });

  const vtt = keVtt(unduh.nilai);
  if (!vtt.ok) {
    return NextResponse.json(
      { error: `Berkas itu terunduh tapi isinya tidak terbaca sebagai subtitle. ${vtt.error}` },
      { status: 422 },
    );
  }

  // Dibersihkan di sini HANYA supaya angkanya bisa ditampilkan ke admin sebelum
  // menyimpan. Pembersihan yang MENGIKAT tetap terjadi di `siapkanSubtitle`
  // (jalur simpan), jadi melewati endpoint ini tidak melewatkan pagar apa pun.
  const bersih = buangIklan(vtt.nilai);

  return NextResponse.json({
    ok: true,
    teks: bersih.teks,
    iklanDibuang: bersih.dibuang,
  });
}

/** Satu panggilan pencarian; null = layanan tidak menjawab (bukan "nihil hasil"). */
async function cariDiSumber(path: string): Promise<unknown[] | null> {
  try {
    const res = await fetch(`${SUMBER}/search/${path}`, {
      headers: { "User-Agent": UA, Accept: "application/json" },
      cache: "no-store",
      signal: AbortSignal.timeout(CARI_TIMEOUT_MS),
    });
    if (!res.ok) return null;
    const data = await res.json();
    return Array.isArray(data) ? data : [];
  } catch {
    return null;
  }
}

/**
 * Unduh + buka berkas .gz milik satu id.
 *
 * Alamatnya DIRAKIT DI SINI dari konstanta + id berupa angka — browser tidak
 * pernah mengirim alamat apa pun, jadi tidak ada yang bisa mengarahkan server
 * ini ke tempat lain.
 */
async function ambilBerkas(
  id: string,
): Promise<{ ok: true; nilai: string } | { ok: false; error: string }> {
  let res: Response;
  try {
    res = await fetch(`${UNDUH_BASE}/${id}.gz`, {
      headers: { "User-Agent": UA },
      cache: "no-store",
      // Terbukti 2026-12-07 membalas 200 langsung. Pengalihan ditolak, bukan
      // diikuti: ia satu-satunya cara alamat yang kita rakit sendiri bisa
      // berubah jadi alamat orang lain.
      redirect: "manual",
      signal: AbortSignal.timeout(UNDUH_TIMEOUT_MS),
    });
  } catch {
    return { ok: false, error: "Berkas subtitlenya tidak bisa diunduh (layanan tidak menjawab)." };
  }

  if (res.status >= 300 && res.status < 400) {
    return {
      ok: false,
      error: "Layanan subtitle mengalihkan unduhan ke tempat lain; demi keamanan tidak diikuti.",
    };
  }
  if (!res.ok) {
    return { ok: false, error: `Layanan subtitle membalas kode ${res.status}.` };
  }

  const buf = Buffer.from(await res.arrayBuffer());
  if (buf.byteLength > BATAS_SUBTITLE_BYTE) {
    return { ok: false, error: "Berkas subtitlenya terlalu besar." };
  }

  // gzip? (dua byte pertama 0x1f 0x8b). Yang tidak terkompresi dipakai apa adanya.
  if (buf[0] !== 0x1f || buf[1] !== 0x8b) {
    return { ok: true, nilai: buf.toString("utf-8") };
  }

  try {
    // maxOutputLength = pagar zip bomb: tanpa ini, berkas gzip beberapa KB bisa
    // mengembang jadi ratusan MB dan menjatuhkan server.
    return {
      ok: true,
      nilai: gunzipSync(buf, { maxOutputLength: BATAS_SUBTITLE_BYTE }).toString("utf-8"),
    };
  } catch {
    return {
      ok: false,
      error: "Berkas subtitlenya rusak atau ukurannya mengembang jauh melebihi batas.",
    };
  }
}
