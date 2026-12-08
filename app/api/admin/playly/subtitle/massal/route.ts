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
import {
  adaKunciWyzie,
  bacaBalasanWyzie,
  kunciWyzie,
  pilihWyzie,
  urlCariWyzie,
} from "@/lib/subtitle-wyzie";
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
const JEDA_MS = 700;

/** Jeda sebelum mencoba ulang panggilan yang gagal sementara. */
const JEDA_ULANG_MS = 1_500;

const ID_VIDEO_RE = /^[A-Za-z0-9_-]{1,64}$/;

/** Pesan tunggal untuk keadaan "kuota penyedia habis" — dipakai route & panel. */
export const PESAN_KUOTA =
  "Batas unduhan harian penyedia subtitle sudah tercapai — mereka menuntut verifikasi manusia. " +
  "Yang sudah terisi tetap tersimpan. Coba lagi besok, atau pasang kunci API supaya batasnya jauh lebih besar.";

/**
 * Kuota penyedia habis.
 *
 * Kelas sendiri, bukan sekadar pesan, karena akibatnya BERBEDA dari kegagalan
 * biasa: seluruh giliran harus DIHENTIKAN. Meneruskan 400 film berikutnya
 * berarti membuat admin menunggu belasan menit untuk kegagalan yang sudah
 * pasti — dan membebani penyedia yang sudah jelas menolak.
 */
class GalatKuota extends Error {
  constructor() {
    super(PESAN_KUOTA);
    this.name = "GalatKuota";
  }
}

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
  let kuotaHabis = false;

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
      // Jalur berkunci DULU (kuota 1.000/hari, 15 sumber); kalau kuncinya tidak
      // dipasang atau tidak ketemu, jatuh ke jalur lama tanpa kunci.
      const baris = (await lewatWyzie(imdbId, lang)) ?? (await satuFilm(imdbId, sublang));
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
      // Kuota habis = berhenti SEKARANG, termasuk film berikutnya di giliran
      // ini. Panel ikut berhenti lewat tanda `kuotaHabis` di balasan.
      if (err instanceof GalatKuota) {
        kuotaHabis = true;
        break;
      }
    }
  }

  // Cache disegarkan SEKALI per giliran, bukan per film: menyegarkannya tiap
  // film berarti puluhan kali kerja untuk hasil akhir yang sama persis.
  if (adaYangTersimpan) segarkanCachePublik();

  // `kuotaHabis` memberi tahu panel untuk BERHENTI, bukan melanjutkan giliran
  // berikutnya. Tanpa ini admin menunggu belasan menit untuk ratusan kegagalan
  // yang sudah pasti.
  return NextResponse.json({
    ok: true,
    hasil,
    indeks,
    kuotaHabis,
    // Supaya panel bisa memberi tahu admin jalur mana yang sedang dipakai.
    // Kuncinya sendiri TIDAK pernah ikut keluar — hanya ada-tidaknya.
    pakaiKunci: adaKunciWyzie(),
    ...(kuotaHabis ? { pesanKuota: PESAN_KUOTA } : {}),
  });
}

function jeda(ms: number) {
  return new Promise((r) => setTimeout(r, ms));
}

/**
 * Panggil layanan luar; ulangi SEKALI kalau gagalnya bersifat sementara.
 *
 * KENAPA ADA (owner 2026-12-08): menjalankan 702 film berarti ~1.400 panggilan
 * beruntun dari SATU alamat server. Logika yang sama diuji dari komputer biasa
 * berhasil 10 dari 10, jadi yang berbeda adalah beban & alamat asalnya — dan
 * layanan gratis wajar membatasi itu. Sekali coba-ulang dengan jeda lebih
 * panjang menyelamatkan kegagalan sesaat tanpa mengubah apa pun untuk
 * panggilan yang memang sehat.
 *
 * ⚠️ HANYA mengulang kegagalan SEMENTARA: galat jaringan/timeout, 429 (terlalu
 * sering), dan 5xx. Status seperti 403/404 tidak diulang — mengulanginya cuma
 * menggandakan beban untuk jawaban yang sudah pasti sama.
 */
async function cobaUlang(buat: () => Promise<Response>, apa: string): Promise<Response> {
  let res: Response | null = null;
  let galat: unknown = null;

  for (let percobaan = 0; percobaan < 2; percobaan++) {
    if (percobaan > 0) await jeda(JEDA_ULANG_MS);
    try {
      res = await buat();
      if (res.ok || res.status < 400) return res;
      if (res.status !== 429 && res.status < 500) {
        throw new Error(`Layanan subtitle membalas ${res.status} saat ${apa}.`);
      }
      galat = new Error(`Layanan subtitle membalas ${res.status} saat ${apa}.`);
    } catch (e) {
      // Pesan yang kita lempar sendiri di atas tidak boleh diulang.
      if (e instanceof Error && e.message.startsWith("Layanan subtitle membalas")) throw e;
      galat = e;
    }
  }

  if (res && (res.ok || res.status < 400)) return res;
  throw galat instanceof Error
    ? galat
    : new Error(`Gagal menghubungi layanan subtitle saat ${apa}.`);
}

/** Cari + unduh subtitle satu film lewat nomor IMDb. null = tidak ada yang layak. */
/**
 * Jalur BERKUNCI (Wyzie) — dicoba lebih dulu kalau kuncinya terpasang.
 *
 * KENAPA ADA: jalur tanpa kunci berhenti di ~31 film per hari karena pelindung
 * anti-bot penyedia. Kunci Wyzie gratis memberi 1.000 permintaan/hari dan
 * mencari ke 15 sumber sekaligus, jadi seluruh katalog bisa selesai dalam satu
 * jalan.
 *
 * Memulangkan null = kunci tidak ada ATAU tidak ketemu, dan pemanggil lanjut
 * mencoba jalur lama. Gagal-AMAN: kunci yang salah tidak pernah menghentikan
 * seluruh fitur, cuma membuatnya kembali ke perilaku sebelumnya.
 */
async function lewatWyzie(
  imdbId: string,
  lang: string,
): Promise<{ isi: string } | null> {
  const kunci = kunciWyzie();
  if (!kunci) return null;

  const res = await cobaUlang(
    () =>
      fetch(urlCariWyzie(imdbId, lang, kunci), {
        headers: { Accept: "application/json" },
        cache: "no-store",
        signal: AbortSignal.timeout(CARI_TIMEOUT_MS),
      }),
    "pencarian",
  );

  let mentah: unknown;
  try {
    mentah = await res.json();
  } catch {
    return null; // bentuk tak terduga -> jatuh ke jalur lama, bukan menebak
  }

  const pilihan = pilihWyzie(bacaBalasanWyzie(mentah), lang);
  if (!pilihan) return null;

  // Alamatnya SUDAH lolos periksaAlamatSubtitle di bacaBalasanWyzie (https +
  // tolak jaringan internal). Pengalihan tetap tidak diikuti.
  const unduh = await cobaUlang(
    () =>
      fetch(pilihan.alamat, {
        cache: "no-store",
        redirect: "manual",
        signal: AbortSignal.timeout(UNDUH_TIMEOUT_MS),
      }),
    "unduhan",
  );
  if (unduh.status >= 300 && unduh.status < 400) return null;

  const buf = Buffer.from(await unduh.arrayBuffer());
  if (buf.byteLength > BATAS_SUBTITLE_BYTE) throw new Error("Berkasnya terlalu besar.");
  if (buf[0] !== 0x1f || buf[1] !== 0x8b) return { isi: buf.toString("utf-8") };
  try {
    return { isi: gunzipSync(buf, { maxOutputLength: BATAS_SUBTITLE_BYTE }).toString("utf-8") };
  } catch {
    return null;
  }
}

async function satuFilm(
  imdbId: string,
  sublang: string,
): Promise<{ isi: string } | null> {
  const res = await cobaUlang(
    () =>
      fetch(`${SUMBER}/search/imdbid-${imdbId}/sublanguageid-${sublang}`, {
        headers: { "User-Agent": UA, Accept: "application/json" },
        cache: "no-store",
        signal: AbortSignal.timeout(CARI_TIMEOUT_MS),
      }),
    "pencarian",
  );

  // ⚠️ BALASAN YANG BUKAN DAFTAR ADALAH KEGAGALAN, BUKAN "TIDAK ADA SUBTITLE".
  //
  // Versi pertama meneruskan apa pun ke `pilihTerbaikDariImdb`, yang memulangkan
  // null untuk balasan non-array — dan null di sini dibaca sebagai "nihil".
  // Akibatnya layanan yang MENOLAK kita (halaman blokir, error JSON) dilaporkan
  // ke admin sebagai "Belum ada subtitle untuk film ini". Owner menjalankan 702
  // film pada 2026-12-08 dan mendapat "306 tidak ada" yang tidak bisa dipercaya
  // justru karena ini. Kesalahan diagnosa jauh lebih mahal daripada kegagalan
  // itu sendiri: ia menyuruh orang mencari di tempat yang salah.
  let mentah: unknown;
  try {
    mentah = await res.json();
  } catch {
    throw new Error("Balasan layanan subtitle tidak terbaca sebagai JSON (mungkin diblokir).");
  }
  if (!Array.isArray(mentah)) {
    throw new Error(
      "Layanan subtitle membalas bentuk yang tidak dikenali — biasanya tanda permintaan kita sedang ditolak, bukan tanda filmnya tak punya subtitle.",
    );
  }

  const pilihan = pilihTerbaikDariImdb(mentah);
  if (!pilihan) return null; // daftar KOSONG yang sah = memang tidak ada

  // Alamat DIRAKIT di sini dari id angka — tidak ada alamat dari luar yang
  // pernah disentuh fetch (rak owasp §4, anti-SSRF).
  const unduh = await cobaUlang(
    () =>
      fetch(`${UNDUH_BASE}/${pilihan.id}.gz`, {
        headers: { "User-Agent": UA },
        cache: "no-store",
        redirect: "manual",
        signal: AbortSignal.timeout(UNDUH_TIMEOUT_MS),
      }),
    "unduhan",
  );
  if (unduh.status >= 300 && unduh.status < 400) {
    // ⚠️ DIKENALI 2026-12-08 dari produksi: 406 film gagal dengan pesan lama
    // "dialihkan ke tempat lain", yang tidak menjelaskan apa pun ke admin.
    // Rantai aslinya diikuti sampai habis dan ternyata:
    //   dl.opensubtitles.org -> /captcha2/ -> /.within.website/ -> 401
    //   "Making sure you're not a bot!"
    // Artinya BATAS UNDUHAN HARIAN tercapai dan penyedia menuntut verifikasi
    // manusia. Mengikuti pengalihan tidak menolong (ujungnya halaman verifikasi,
    // bukan berkas), dan mengakalinya tidak boleh dilakukan.
    const tujuan = unduh.headers.get("location") ?? "";
    if (/captcha|within\.website/i.test(tujuan)) throw new GalatKuota();
    throw new Error("Unduhan dialihkan ke tempat lain; demi keamanan tidak diikuti.");
  }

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
