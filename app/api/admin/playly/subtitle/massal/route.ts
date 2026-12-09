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
  bacaPenolakanWyzie,
  headerWyzie,
  kunciWyzie,
  type PenolakanWyzie,
  pilihWyzie,
  urlCariWyzie,
} from "@/lib/subtitle-wyzie";
import { SITE_URL } from "@/lib/site";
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

/** Jeda bawaan saat kena 429 dan penyedia tidak menyebut `Retry-After`. */
const JEDA_429_MS = 5_000;

/**
 * Batas masuk akal untuk MENUNGGU satu permintaan.
 *
 * `Retry-After` yang lebih panjang dari ini berarti pembatasannya bukan soal
 * laju melainkan kuota periode — menunggunya akan menggantung permintaan admin
 * sampai diputus hosting. Lebih jujur: berhenti dan beri tahu.
 */
const JEDA_429_MAKS_MS = 15_000;

/**
 * Berapa film berturut-turut boleh kena 429 sebelum seluruh pekerjaan berhenti.
 *
 * KENAPA ADA: tanpa penghenti, 376 film digilas satu per satu walau penyedia
 * sudah jelas menolak sejak film pertama — nol hasil, belasan menit terbuang,
 * dan pembatasannya makin dalam karena kita terus mengetuk.
 */
const BATAS_429_BERUNTUN = 3;

const ID_VIDEO_RE = /^[A-Za-z0-9_-]{1,64}$/;

/**
 * Pesan tunggal untuk keadaan "kuota penyedia habis" — dipakai route & panel.
 *
 * PENYEDIANYA DISEBUT NAMANYA dengan sengaja. Ada DUA jalur di berkas ini
 * (Wyzie yang berkunci dan OpenSubtitles yang tanpa kunci), dan pesan lama
 * cuma berkata "penyedia subtitle" — sehingga membaca laporan kegagalan tidak
 * memberi tahu jalur mana yang mentok. Itu menghabiskan satu sesi penuh pada
 * 2026-12-08 untuk menebak sesuatu yang seharusnya tertulis.
 */
export const PESAN_KUOTA =
  "Batas unduhan harian OpenSubtitles (jalur tanpa kunci) sudah tercapai — mereka menuntut " +
  "verifikasi manusia. Yang sudah terisi tetap tersimpan. Coba lagi besok, atau pasang kunci " +
  "API Wyzie supaya batasnya jauh lebih besar.";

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

/** Pesan untuk keadaan "penyedia menolak karena terlalu sering / kuota periode". */
export const PESAN_429 =
  "Penyedia subtitle menolak karena permintaan terlalu sering (429) — biasanya tanda jatah " +
  "hari ini sudah terpakai. Yang sudah terisi tetap tersimpan. Coba lagi beberapa jam lagi " +
  "atau besok; tidak ada yang perlu diperbaiki.";

/**
 * Penyedia membalas 429.
 *
 * Kelas sendiri supaya pemanggil bisa MENGHITUNGNYA: satu-dua kali wajar
 * (laju sesaat), tetapi beruntun berarti percuma diteruskan.
 */
class Galat429 extends Error {
  constructor(apa: string) {
    super(`OpenSubtitles menolak karena terlalu sering (429) saat ${apa}.`);
    this.name = "Galat429";
  }
}

/**
 * Wyzie menolak dengan sebab yang SUDAH JELAS (jatah harian habis, kunci
 * ditahan, kunci salah, saldo habis).
 *
 * Kelas sendiri karena akibatnya sama untuk semua sebab itu: jalur berkunci
 * mati untuk giliran ini, jadi meneruskan ratusan film berikutnya hanya
 * membuang waktu admin dan memperdalam pembatasan di sisi penyedia. Pesannya
 * sudah bahasa yang dibaca admin — tinggal diteruskan ke panel.
 */
class GalatWyzie extends Error {
  constructor(readonly penolakan: PenolakanWyzie) {
    super(penolakan.pesan);
    this.name = "GalatWyzie";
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
  /** 429 berturut-turut. Di-nol-kan tiap ada film yang lolos — lihat BATAS_429_BERUNTUN. */
  let beruntun429 = 0;
  /** Pesan berhenti yang ditampilkan panel; berbeda antara kuota & laju. */
  let pesanBerhenti = PESAN_KUOTA;
  /**
   * SAKLAR jalur cadangan: true = OpenSubtitles (tanpa kunci) sudah menyatakan
   * jatah hariannya habis, jadi berhenti mengetuknya untuk giliran ini.
   *
   * Dipisahkan dari `kuotaHabis` dengan sengaja. Jatah jalur cadangan yang
   * habis BUKAN alasan menghentikan pekerjaan selama jalur berkunci masih
   * sehat — itu persis kegagalan yang dibetulkan 2026-12-09.
   */
  let tanpaKunciHabis = false;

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
      // Jalur berkunci DULU — SATU pencarian mencakup semua bahasa didukung.
      const dariKunci = await lewatWyzie(imdbId, lang);
      const kunciHidup = dariKunci.jalur !== "mati";
      /** bahasa -> isi mentah yang siap diperiksa & disimpan. */
      const temuan: Record<string, string> =
        dariKunci.jalur === "isi" ? { ...dariKunci.isi } : {};

      // Jalur cadangan tanpa kunci dicoba HANYA untuk bahasa yang DIMINTA, dan
      // hanya kalau masih ada gunanya: kuncinya tidak terpasang (satu-satunya
      // jalan), atau jatah cadangannya belum dinyatakan habis.
      if (!temuan[lang] && (!kunciHidup || !tanpaKunciHabis)) {
        try {
          const baris = await satuFilm(imdbId, sublang);
          if (baris) temuan[lang] = baris.isi;
        } catch (e) {
          // Jatah harian OpenSubtitles habis (~31 film) sementara kunci Wyzie
          // masih melayani: matikan saja jalur cadangannya, JANGAN hentikan
          // seluruh pekerjaan. Kalau kuncinya memang tidak terpasang, galatnya
          // diteruskan apa adanya — di situ tidak ada jalan lain lagi.
          if (e instanceof GalatKuota && kunciHidup) tanpaKunciHabis = true;
          else throw e;
        }
      }

      // Tiap bahasa yang ketemu diperiksa & disimpan sendiri-sendiri. Satu
      // bahasa tambahan yang isinya tak lolos pemeriksaan tidak boleh
      // menggagalkan bahasa yang diminta — dan sebaliknya.
      const tersimpan: string[] = [];
      let galatDiminta = "";
      let ringkasDiminta = "";

      for (const [b, teks] of Object.entries(temuan)) {
        const siap = siapkanSubtitle({
          lang: b,
          isi: teks,
          geserDetik: 0,
          sumber: "cari",
          sekarang: new Date().toISOString(),
        });
        if (!siap.ok) {
          if (b === lang) galatDiminta = siap.error;
          continue;
        }
        indeks = await setPlaylyVideoSubtitle(videoId, siap.nilai.lang, siap.nilai);
        adaYangTersimpan = true;
        tersimpan.push(siap.nilai.lang);
        if (b === lang) {
          ringkasDiminta =
            `${Math.round(Buffer.byteLength(siap.nilai.vtt, "utf-8") / 1024)} KB` +
            (siap.nilai.iklanDibuang ? ` · ${siap.nilai.iklanDibuang} iklan dibuang` : "");
        }
      }

      // Bahasa TAMBAHAN yang ikut tersimpan disebut apa adanya: tanpa ini
      // admin tidak punya cara tahu bahwa film itu sudah selesai untuk bahasa
      // lain juga, lalu menjalankan putaran bahasa itu untuk film yang sudah
      // beres — membakar jatah untuk nol hasil.
      const tambahan = tersimpan.filter((b) => b !== lang).sort();
      const catatanTambahan = tambahan.length ? ` · +${tambahan.join(", ")} ikut tersimpan` : "";

      if (tersimpan.includes(lang)) {
        // Satu film yang lolos membuktikan penyedia masih melayani kita, jadi
        // hitungan penolakan beruntun dimulai lagi dari nol.
        beruntun429 = 0;
        hasil.push({
          videoId,
          judul,
          status: "terisi",
          keterangan: ringkasDiminta + catatanTambahan,
        });
        continue;
      }

      if (galatDiminta) {
        hasil.push({ videoId, judul, status: "gagal", keterangan: galatDiminta + catatanTambahan });
        continue;
      }

      hasil.push({
        videoId,
        judul,
        status: "nihil",
        keterangan:
          (kunciHidup && tanpaKunciHabis
            ? "Tidak ada di Wyzie, dan jalur cadangan tanpa kunci sudah habis jatah hariannya."
            : "Belum ada subtitle untuk film ini.") + catatanTambahan,
      });
    } catch (err) {
      hasil.push({
        videoId,
        judul,
        status: "gagal",
        keterangan: err instanceof Error ? err.message : "Gagal diproses.",
      });
      // Wyzie menolak dengan sebab yang jelas = berhenti SEKARANG, dan pakai
      // pesannya sendiri: ia sudah menyebut sebab + langkah perbaikannya
      // (jatah harian / kunci ditahan / saldo habis), bukan sekadar "ditolak".
      if (err instanceof GalatWyzie) {
        kuotaHabis = true;
        pesanBerhenti = err.penolakan.pesan;
        break;
      }

      // Kuota habis = berhenti SEKARANG, termasuk film berikutnya di giliran
      // ini. Panel ikut berhenti lewat tanda `kuotaHabis` di balasan.
      if (err instanceof GalatKuota) {
        kuotaHabis = true;
        break;
      }

      // 429 BERUNTUN = penyedia menolak secara konsisten, bukan kedipan.
      // Meneruskan hanya membakar jatah dan waktu untuk nol hasil.
      if (err instanceof Galat429) {
        beruntun429++;
        if (beruntun429 >= BATAS_429_BERUNTUN) {
          kuotaHabis = true;
          pesanBerhenti = PESAN_429;
          break;
        }
      } else {
        beruntun429 = 0;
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
    ...(kuotaHabis ? { pesanKuota: pesanBerhenti } : {}),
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

      // 429 = "terlalu sering". DITANGANI KHUSUS, bukan disamakan dengan 5xx.
      //
      // Owner menjalankan 701 film pada 2026-12-08 dan mendapat 376 kegagalan
      // BERUNTUN, semuanya 429, nol berhasil. Versi sebelumnya MEMPERBURUK
      // keadaan: tiap film dicoba dua kali dengan jeda 1,5 detik, jadi 376 film
      // membakar ~750 permintaan tambahan ke layanan yang SUDAH menolak —
      // memperdalam pembatasan sambil membuat admin menunggu sia-sia.
      if (res.status === 429) {
        const tunggu = msRetryAfter(res) ?? JEDA_429_MS;
        // Menunggu hanya masuk akal untuk pembatasan sesaat. Jeda panjang
        // (tanda kuota harian, bukan laju) tidak ditunggu di sini — pemanggil
        // yang menghentikan seluruh pekerjaan.
        if (percobaan === 0 && tunggu <= JEDA_429_MAKS_MS) {
          await jeda(tunggu);
          continue;
        }
        throw new Galat429(apa);
      }

      if (res.status < 500) {
        throw new Error(`OpenSubtitles membalas ${res.status} saat ${apa}.`);
      }
      galat = new Error(`OpenSubtitles membalas ${res.status} saat ${apa}.`);
    } catch (e) {
      // Galat yang kita lempar sendiri di atas tidak boleh diulang.
      if (e instanceof Galat429) throw e;
      if (e instanceof Error && e.message.startsWith("OpenSubtitles membalas")) throw e;
      galat = e;
    }
  }

  if (res && (res.ok || res.status < 400)) return res;
  throw galat instanceof Error
    ? galat
    : new Error(`Gagal menghubungi layanan subtitle saat ${apa}.`);
}

/**
 * Header `Retry-After` dalam milidetik, atau null kalau tidak ada/tak terbaca.
 *
 * Dihormati karena ia jawaban PENYEDIA sendiri tentang kapan boleh kembali —
 * menebak sendiri berarti kembali terlalu cepat (memperdalam pembatasan) atau
 * terlalu lambat (pekerjaan jadi berjam-jam tanpa alasan).
 */
function msRetryAfter(res: Response): number | null {
  const h = res.headers.get("retry-after");
  if (!h) return null;
  const detik = Number(h.trim());
  if (Number.isFinite(detik) && detik >= 0) return Math.round(detik * 1000);
  // Bentuk tanggal HTTP juga sah menurut standar.
  const waktu = Date.parse(h);
  return Number.isFinite(waktu) ? Math.max(0, waktu - Date.now()) : null;
}

/** Baca body sebagai JSON; null kalau bukan JSON (halaman blokir, body kosong). */
async function bacaJsonAman(res: Response): Promise<unknown> {
  try {
    return await res.json();
  } catch {
    return null;
  }
}

/** Satu permintaan ke Wyzie, beserta apa yang sedang dikerjakannya. */
type PintaWyzie = {
  url: string;
  /**
   * Dipakai di pesan galat ("pencarian"/"unduhan"). Alamatnya sendiri TIDAK
   * pernah ikut ke pesan mana pun: di dalamnya ada kunci API (rak backend §1,
   * "Rahasia: secret TAK PERNAH masuk log atau body respons error").
   */
  apa: string;
  timeoutMs: number;
  /** true = jangan ikuti pengalihan (dipakai untuk unduhan). */
  tolakPengalihan?: boolean;
};

/**
 * Panggil Wyzie, dan terjemahkan penolakannya jadi sebab yang bisa
 * ditindaklanjuti.
 *
 * KENAPA TIDAK memakai `cobaUlang`: kebijakan mengulangnya BERBEDA. Penolakan
 * Wyzie yang sudah jelas (jatah harian habis, kunci ditahan, saldo habis)
 * adalah jawaban FINAL — mengulanginya tidak mengubah hasil dan justru
 * memperdalam pembatasan, hal yang dokumentasi resminya memang melarang. Yang
 * diulang sekali hanya kegagalan SEMENTARA: galat jaringan dan 5xx.
 *
 * Ini pola "saklar" dari rak backend §2 butir 6 (layanan luar rapuh):
 * berhenti mengetuk pintu yang sudah jelas dikunci.
 */
async function ambilWyzie(pinta: PintaWyzie): Promise<Response> {
  let galat: unknown = null;

  for (let percobaan = 0; percobaan < 2; percobaan++) {
    if (percobaan > 0) await jeda(JEDA_ULANG_MS);

    let res: Response;
    try {
      res = await fetch(pinta.url, {
        headers: headerWyzie(SITE_URL),
        cache: "no-store",
        redirect: pinta.tolakPengalihan ? "manual" : "follow",
        signal: AbortSignal.timeout(pinta.timeoutMs),
      });
    } catch (e) {
      galat = e;
      continue;
    }

    if (res.status < 400) return res;

    const tolak = bacaPenolakanWyzie(res.status, await bacaJsonAman(res));
    if (tolak) {
      // Hanya "terlalu rapat" yang masuk akal ditunggu — dan menunggu
      // `Retry-After` memang saran resmi penyedianya sendiri. Jatah harian
      // TIDAK ditunggu: resetnya bisa belasan jam, dan menunggunya akan
      // menggantung permintaan admin sampai diputus hosting.
      const tunggu = msRetryAfter(res);
      if (
        tolak.sebab === "terlalu-sering" &&
        percobaan === 0 &&
        tunggu !== null &&
        tunggu <= JEDA_429_MAKS_MS
      ) {
        await jeda(tunggu);
        continue;
      }
      throw new GalatWyzie(tolak);
    }

    // Bukan penolakan yang dikenali: 4xx = jawaban final, 5xx = layak diulang.
    const pesan = `Wyzie membalas ${res.status} saat ${pinta.apa}.`;
    if (res.status < 500) throw new Error(pesan);
    galat = new Error(pesan);
  }

  throw galat instanceof Error ? galat : new Error(`Gagal menghubungi Wyzie saat ${pinta.apa}.`);
}

/**
 * Hasil jalur berkunci — TIGA keadaan, bukan dua.
 *
 * ⚠️ KENAPA DIBEDAKAN (bug yang dibetulkan 2026-12-09). Versi lama memulangkan
 * `null` untuk "kunci tidak terpasang" DAN untuk "Wyzie menjawab baik tapi
 * film ini tidak ada di sana". Pemanggilnya memperlakukan keduanya sama: jatuh
 * ke jalur tanpa kunci. Akibatnya satu film yang kebetulan tidak ada di Wyzie
 * menyeret pekerjaan ke OpenSubtitles — yang jatah hariannya cuma ~31 film —
 * lalu `GalatKuota` dari jalur cadangan itu MENGHENTIKAN SELURUH giliran,
 * padahal kunci Wyzie-nya masih sehat dan masih punya ratusan jatah. Dengan
 * tiga keadaan ini, "tidak ada di Wyzie" bisa dijawab apa adanya.
 */
type HasilWyzie =
  | { jalur: "mati" }
  | { jalur: "nihil" }
  /** Isi mentah per bahasa, mis. `{ id: "...", en: "..." }`. */
  | { jalur: "isi"; isi: Record<string, string> };

/** Bahasa yang panel ini bisa menyimpan. */
const BAHASA_DIDUKUNG = ["id", "en", "zh"] as const;

/**
 * Bahasa apa saja yang ikut dicari dalam SATU permintaan.
 *
 * KENAPA SEKALIGUS (keputusan owner 2026-12-09, jalur "tetap gratis, bertahap"):
 * dokumentasi Wyzie menerima beberapa bahasa dalam satu pencarian
 * (`language=en,es`) dan ongkosnya tetap **1 permintaan**. Mencarinya satu per
 * satu berarti 3 pencarian untuk film yang SAMA — dua di antaranya duplikasi
 * murni. Untuk 786 film itu **1.572 permintaan terbuang** dari jatah yang cuma
 * 1.000 per hari UTC.
 *
 * ⚠️ Bahasa yang DIMINTA selalu paling depan. Itu pagar gagal-aman: kalau
 * penyedia suatu saat cuma menghormati bahasa pertama, yang kita dapat tetap
 * yang diminta — perilakunya turun jadi sama seperti sebelumnya, bukan jadi
 * SALAH.
 */
function daftarBahasaCari(diminta: string): string[] {
  return [diminta, ...BAHASA_DIDUKUNG.filter((b) => b !== diminta)];
}

/**
 * Unduh satu berkas subtitle dari Wyzie jadi teks.
 *
 * Dipisah dari pencariannya karena satu pencarian kini bisa menghasilkan
 * BEBERAPA berkas (satu per bahasa).
 */
async function unduhWyzie(alamat: string): Promise<string> {
  // Alamatnya SUDAH lolos periksaAlamatSubtitle di bacaBalasanWyzie (https +
  // tolak jaringan internal). Pengalihan tetap tidak diikuti.
  const unduh = await ambilWyzie({
    url: alamat,
    apa: "unduhan",
    timeoutMs: UNDUH_TIMEOUT_MS,
    tolakPengalihan: true,
  });
  if (unduh.status >= 300 && unduh.status < 400) {
    // Diukur 2026-12-09: alamat unduh Wyzie (`/c/...`) menjawab LANGSUNG —
    // tanpa `tok` ia membalas 401 JSON, bukan mengalihkan. Jadi cabang ini
    // semestinya tak pernah kena. Kalau toh kena, ia DILAPORKAN sebagai
    // kegagalan: versi lama memulangkannya sebagai "tidak ada subtitle", dan
    // penyamaran itu bisa membuat seluruh katalog terbaca "tak punya subtitle"
    // tanpa satu pun gejala.
    throw new Error("Wyzie mengalihkan unduhan ke tempat lain; demi keamanan tidak diikuti.");
  }

  const buf = Buffer.from(await unduh.arrayBuffer());
  if (buf.byteLength > BATAS_SUBTITLE_BYTE) throw new Error("Berkasnya terlalu besar.");
  if (buf[0] !== 0x1f || buf[1] !== 0x8b) return buf.toString("utf-8");
  try {
    return gunzipSync(buf, { maxOutputLength: BATAS_SUBTITLE_BYTE }).toString("utf-8");
  } catch {
    throw new Error("Berkas subtitle dari Wyzie rusak atau mengembang melebihi batas.");
  }
}

/**
 * Jalur BERKUNCI (Wyzie) — dicoba lebih dulu kalau kuncinya terpasang.
 *
 * KENAPA ADA: jalur tanpa kunci berhenti di ~31 film per hari karena pelindung
 * anti-bot penyedia. Kunci Wyzie gratis memberi 1.000 permintaan per hari UTC,
 * jadi jauh lebih banyak film bisa dikerjakan dalam satu jalan.
 *
 * SATU pencarian mencakup semua bahasa yang didukung, lalu tiap bahasa yang
 * ketemu diunduh. Jadi film yang sudah dikunjungi SELESAI untuk semua bahasa —
 * tidak perlu dikunjungi lagi di putaran bahasa lain.
 *
 * Melempar `GalatWyzie` kalau Wyzie menolak dengan sebab yang jelas; pemanggil
 * MENGHENTIKAN giliran, karena film berikutnya pasti ditolak juga.
 */
async function lewatWyzie(imdbId: string, diminta: string): Promise<HasilWyzie> {
  const kunci = kunciWyzie();
  if (!kunci) return { jalur: "mati" };

  const bahasa = daftarBahasaCari(diminta);
  const res = await ambilWyzie({
    url: urlCariWyzie(imdbId, bahasa, kunci),
    apa: "pencarian",
    timeoutMs: CARI_TIMEOUT_MS,
  });

  const daftar = bacaBalasanWyzie(await bacaJsonAman(res));
  const isi: Record<string, string> = {};

  for (const [urutan, b] of bahasa.entries()) {
    const pilihan = pilihWyzie(daftar, b);
    if (!pilihan) continue;
    try {
      isi[b] = await unduhWyzie(pilihan.alamat);
    } catch (e) {
      // Penolakan penyedia (jatah habis, kunci ditahan) WAJIB naik apa pun
      // bahasanya — ia menghentikan seluruh pekerjaan. Begitu pula kegagalan
      // pada bahasa yang DIMINTA (urutan 0), karena itu tujuan utamanya.
      // Tapi berkas rusak pada bahasa TAMBAHAN tidak boleh menggagalkan film
      // yang bahasa utamanya sudah berhasil didapat.
      if (e instanceof GalatWyzie || urutan === 0) throw e;
    }
  }

  return Object.keys(isi).length ? { jalur: "isi", isi } : { jalur: "nihil" };
}

/** Cari + unduh subtitle satu film lewat nomor IMDb. null = tidak ada yang layak. */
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
      "OpenSubtitles membalas bentuk yang tidak dikenali — biasanya tanda permintaan kita sedang ditolak, bukan tanda filmnya tak punya subtitle.",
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
