import { NextRequest, NextResponse } from "next/server";
import { getAdminEmail, isAdminRequest } from "@/lib/session";
import { guardMutation } from "@/lib/request-guard";
import {
  getPlaylyQc,
  getPlaylySubtitleIndeks,
  setPlaylyQcCentang,
  simpanKoreksiQc,
} from "@/lib/store";
import { getPlaylyVideosGabunganCached } from "@/lib/playly-gabungan";
import { parseJudulManual } from "@/lib/meta-video-manual";
import { normalizeThumbnail } from "@/lib/playly";
import { idVideoBelumSiap } from "@/lib/playly-berkas-siap";
import { segarkanCachePublik } from "@/lib/cache-publik";
import {
  ITEM_QC,
  adalahItemQc,
  jumlahCentang,
  pemeriksaVideo,
  statusDariJumlah,
  type ItemQc,
  type KoreksiQc,
} from "@/lib/qc-video";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Centang / batal-centang SATU item QC sebuah film.
 *
 * KENAPA SATU ITEM PER PERMINTAAN, bukan mengirim keempatnya sekaligus: tiap
 * centang adalah pernyataan terpisah yang ditandatangani admin ("saya sudah
 * melihat sendiri posternya"). Mengirimnya sebagai satu paket membuat admin
 * yang baru memeriksa dua hal tetap menyimpan empat — dan audit-trail-nya jadi
 * bohong. Ongkosnya empat permintaan kecil per film; itu murah dibanding
 * catatan yang tak bisa dipercaya.
 *
 * ⚠️ ENDPOINT INI MENGUBAH APA YANG DILIHAT PENONTON. Centang keempat membuat
 * sebuah film muncul di situs; membatalkan satu centang menariknya kembali.
 * Karena itu dijaga sesi admin + guardMutation, sama seperti `playly/hidden`.
 *
 * Kontrak:
 *   POST { videoId: string, item: "judul"|"poster"|"film"|"subtitle",
 *          dicentang: boolean }
 *     -> 200 { ok: true, status, lolos, centang }
 *        400 { error }  isi permintaan tak terbaca / tak sah
 *        401 { error }  bukan admin
 *        403/429        dari guardMutation (asal tak dikenal / terlalu sering)
 *        500 { error }  gagal tak terduga
 *
 * Balasannya membawa keadaan TERBARU film itu supaya browser tidak perlu
 * menebak hasilnya sendiri — kalau layar menghitung ulang sendiri, ia bisa
 * menampilkan "Sudah tayang" untuk film yang penyimpanannya barusan gagal.
 *
 * CATATAN PENYIMPANGAN dari skills/backend/SKILL.md §1 (kegagalan validasi isi
 * seharusnya 422, bukan 400): project ini konsisten memakai 400 — terhitung 93
 * pemakaian `status: 400` berbanding 7 `status: 422` di app/api, dan kedua
 * route tetangganya (`playly/hidden`, `playly/belum-siap`) sudah memakai 400
 * untuk kasus yang sama persis. Mengikuti rak di SATU endpoint justru membuat
 * panel admin menghadapi dua konvensi berbeda. Kenyataan kode menang (§4.3).
 */

/**
 * Bentuk videoId yang diterima. Sempit dengan sengaja: nilai ini jadi KUNCI di
 * dokumen yang menentukan film tayang atau tidak, jadi ia data tak-tepercaya
 * sampai divalidasi (rak backend §1). Diverifikasi 2026-12-12 atas 763 video
 * produksi — seluruhnya cocok (13 karakter, angka), jadi ketatnya pola ini
 * tidak mengunci satu pun film yang ada.
 */
const POLA_ID = /^[A-Za-z0-9_-]{1,64}$/;

/**
 * Fakta satu film yang diperiksa admin: apa yang BENAR-BENAR dilihat penonton.
 *
 * KENAPA SATU FILM PER PERMINTAAN, bukan dikirim semua sekaligus lewat props
 * halaman: poster adalah alamat sepanjang ±110 karakter, dan 763 film berarti
 * ±100 KB yang dibayar ULANG tiap panel dibuka. Itu persis keluhan yang sudah
 * pernah ditangani owner ("panel admin loading lama", 2026-11-14) dan yang
 * melahirkan daftar-putih FIELD_IMDB_ADMIN — daftar yang SENGAJA membuang
 * `poster` dari data admin. Mengambilnya per film saat filmnya dibuka menjaga
 * penghematan itu tetap utuh, sekaligus memberi QC gambar yang ia butuhkan.
 *
 * GET -> 200 { ok: true, fakta, centang, status }
 *        400 { error } id tak sah
 *        401 { error } bukan admin
 *        404 { error } film tak ada di katalog kita
 *
 * `berkasBelumSiap` memakai jalur yang sama dengan panel IMDb
 * (lib/playly-berkas-siap.ts) — satu permintaan ke Playly, diingat 5 menit.
 */
export async function GET(req: NextRequest) {
  if (!(await isAdminRequest(req))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const id = new URL(req.url).searchParams.get("id")?.trim() ?? "";
  if (!POLA_ID.test(id)) {
    return NextResponse.json({ error: "Id video tidak valid." }, { status: 400 });
  }

  try {
    // `semua`, BUKAN `videos`: panel QC justru mengerjakan film yang DITAHAN
    // gerbang. Memakai daftar tersaring di sini membuat tiap film yang belum
    // di-QC membalas 404 — satu-satunya film yang memang ingin dibuka.
    const { semua } = await getPlaylyVideosGabunganCached();
    const video = semua.find((v) => v.id === id);
    if (!video) {
      return NextResponse.json(
        { error: "Film tidak ada di katalog." },
        { status: 404 },
      );
    }

    const [indeksSubtitle, qc, berkas] = await Promise.all([
      getPlaylySubtitleIndeks(),
      getPlaylyQc(),
      // Gagal memeriksa berkas BUKAN alasan menggagalkan seluruh panel: tanpa
      // jawabannya, centang "Film" tetap boleh ditekan — dan itu benar, karena
      // yang mencentang sedang menonton filmnya sendiri. Matanya bukti yang
      // lebih kuat daripada pemeriksaan otomatis mana pun.
      idVideoBelumSiap([id]).catch(() => ({ ids: [] as string[] })),
    ]);

    const koreksi = qc[id]?.koreksi;
    return NextResponse.json({
      ok: true,
      fakta: {
        // Dokumen QC tanpa cache menjaga bahwa revisi dan koreksi berasal dari versi yang sama.
        judul: koreksi?.judul ?? video.title,
        poster: koreksi?.poster ?? video.poster ?? "",
        tahun: video.year ?? "",
        kreator: video.creator,
        bahasaSubtitle: Object.keys(indeksSubtitle[id] ?? {}),
        berkasBelumSiap: berkas.ids.includes(id),
      },
      centang: qc[id]?.centang ?? {},
      status: statusDariJumlah(jumlahCentang(id, qc)),
      lolosPada: qc[id]?.lolosPada ?? null,
      lolosOleh: qc[id]?.lolosOleh ?? null,
      // Aksi terakhir — termasuk saat seseorang MEMBATALKAN centang, yang
      // tidak meninggalkan jejak di `centang` karena entrinya dihapus.
      diubahOleh: qc[id]?.diubahOleh ?? null,
      diubahPada: qc[id]?.diubahPada ?? null,
    });
  } catch (err) {
    console.error("[playly:qc] gagal membaca fakta film:", err);
    return NextResponse.json(
      { error: "Gagal membaca data film." },
      { status: 500 },
    );
  }
}

export async function POST(req: NextRequest) {
  // Anti-CSRF (asal harus domain sendiri) + pembatas laju per-IP; 429-nya
  // sudah membawa `Retry-After` (lib/request-guard.ts). Batasnya 120 per
  // menit: satu film = 4 centang, jadi angka ini memberi ruang ~30 film per
  // menit — jauh di atas kecepatan orang yang benar-benar melihat layar, tapi
  // tetap menutup skrip yang membanjiri.
  const blocked = guardMutation(req, {
    bucket: "playly:qc",
    limit: 120,
    windowMs: 60_000,
  });
  if (blocked) return blocked;

  // Identitas dari cookie sesi yang ditandatangani server, BUKAN dari body
  // (rak backend §2 butir 2 — anti-IDOR). Di sini ia bukan sekadar pagar
  // akses: email inilah yang masuk ke audit-trail ("siapa yang meloloskan film
  // ini"), dan identitas yang bisa dikarang pengirim membuat seluruh catatan
  // itu tak menjawab apa pun.
  const email = await getAdminEmail(req);
  if (!email) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: { videoId?: unknown; item?: unknown; dicentang?: unknown; revisi?: unknown };
  try {
    body = (await req.json()) as typeof body;
  } catch {
    return NextResponse.json(
      { error: "Isi permintaan tidak bisa dibaca." },
      { status: 400 },
    );
  }

  const videoId = typeof body?.videoId === "string" ? body.videoId.trim() : "";
  if (!POLA_ID.test(videoId)) {
    return NextResponse.json({ error: "Video belum dipilih." }, { status: 400 });
  }

  // Allowlist nama item (lib/qc-video.ts): kunci asing yang lolos ke dokumen
  // akan diabaikan penghitung, sehingga filmnya tidak pernah bisa lolos QC —
  // dan tidak ada satu pun pesan di layar yang menjelaskan kenapa.
  if (!adalahItemQc(body.item)) {
    return NextResponse.json(
      { error: "Item QC tidak dikenal." },
      { status: 400 },
    );
  }

  // Sengaja HARUS boolean asli, alasan sama dengan `hidden` di route
  // tetangganya: menerima teks "false" lalu menganggapnya benar akan
  // MELOLOSKAN film yang justru sedang ditarik kembali oleh admin.
  if (typeof body.dicentang !== "boolean") {
    return NextResponse.json(
      { error: "Nilai 'dicentang' harus true atau false." },
      { status: 400 },
    );
  }

  if (body.revisi !== undefined && !revisiSah(body.revisi)) {
    return NextResponse.json({ error: "Versi data QC tidak valid." }, { status: 400 });
  }

  try {
    const entri = await setPlaylyQcCentang(
      videoId,
      body.item,
      body.dicentang,
      email,
      body.revisi,
    );
    if (!entri) return konflikQc();
    // Film yang baru lolos harus muncul di situs tanpa menunggu TTL habis,
    // dan film yang centangnya dicabut harus hilang secepat itu juga. Pola
    // yang sama dipakai route `hidden` — satu-satunya alasan ia ada di sana.
    segarkanCachePublik();

    // Dihitung dari entri yang BARU SAJA disimpan, bukan dari peta lama:
    // balasan yang menilai keadaan sebelum penyimpanan akan membuat layar
    // menampilkan status yang tertinggal satu klik.
    const peta = { [videoId]: entri };
    const n = jumlahCentang(videoId, peta);
    return NextResponse.json({
      ok: true,
      status: statusDariJumlah(n),
      lolos: n === ITEM_QC.length,
      centang: entri.centang,
      // Siapa saja yang centangnya masih menyala — dipakai layar untuk
      // memperbarui nama di DAFTAR tanpa memuat ulang halaman. Dihitung di
      // server supaya daftar dan kartu mustahil menyebut nama yang berbeda.
      pemeriksa: pemeriksaVideo(videoId, peta),
      diubahOleh: entri.diubahOleh ?? null,
      diubahPada: entri.diubahPada ?? null,
    });
  } catch (err) {
    // Pesan generik ke klien; detail dalam dicatat di log server saja, tidak
    // ikut keluar lewat body respons (rak backend §1 butir "Rahasia").
    console.error("[playly:qc] gagal menyimpan centang:", err);
    return NextResponse.json(
      { error: "Gagal menyimpan centang QC." },
      { status: 500 },
    );
  }
}


function revisiSah(revisi: unknown): revisi is string | null {
  return revisi === null || (typeof revisi === "string" && revisi.length <= 32);
}

function konflikQc() {
  return NextResponse.json(
    { error: "Data QC sudah berubah. Muat ulang kartu sebelum melanjutkan." },
    { status: 409 },
  );
}

function bacaPoster(value: unknown): string | null {
  if (typeof value !== "string" || value.length > 2048 || !/^https:\/\//i.test(value.trim())) {
    return null;
  }
  const poster = normalizeThumbnail(value);
  if (!poster) return null;
  const url = new URL(poster);
  return url.username || url.password ? null : poster;
}

/** PATCH menyimpan koreksi dan mencabut centang terkait dalam satu penulisan. */
export async function PATCH(req: NextRequest) {
  const blocked = guardMutation(req, { bucket: "playly:qc", limit: 120, windowMs: 60_000 });
  if (blocked) return blocked;
  const email = await getAdminEmail(req);
  if (!email) return NextResponse.json({ error: "Sesi admin berakhir. Silakan masuk lagi." }, { status: 401 });

  const body: {
    videoId?: unknown;
    judul?: unknown;
    poster?: unknown;
    ulangiFilm?: unknown;
    ulangiSubtitle?: unknown;
    revisi?: unknown;
  } | null = await req.json().catch(() => null);
  const id = body?.videoId;
  if (!body || typeof id !== "string" || !POLA_ID.test(id) || !revisiSah(body.revisi)) {
    return NextResponse.json({ error: "Data edit QC tidak valid. Buka ulang kartu film." }, { status: 400 });
  }

  const perubahan: KoreksiQc = {};
  const ulangi: ItemQc[] = [];
  if (body.judul !== undefined) {
    const judul = typeof body.judul === "string" && parseJudulManual(body.judul);
    if (!judul) return NextResponse.json({ error: "Judul wajib diisi dan panjangnya harus sesuai batas." }, { status: 400 });
    perubahan.judul = judul;
    ulangi.push("judul");
  }
  if (body.poster !== undefined) {
    const poster = bacaPoster(body.poster);
    if (!poster) return NextResponse.json({ error: "Masukkan URL poster HTTPS yang valid." }, { status: 400 });
    perubahan.poster = poster;
    ulangi.push("poster");
  }
  if (body.ulangiFilm === true) ulangi.push("film", "subtitle");
  else if (body.ulangiSubtitle === true) ulangi.push("subtitle");
  if (ulangi.length === 0) {
    return NextResponse.json({ error: "Ubah judul atau poster, atau pilih item yang perlu diperiksa ulang." }, { status: 400 });
  }

  try {
    const { semua } = await getPlaylyVideosGabunganCached();
    const video = semua.find((v) => v.id === id);
    if (!video) return NextResponse.json({ error: "Film tidak ada di katalog." }, { status: 404 });

    const entri = await simpanKoreksiQc(id, perubahan, ulangi, email, body.revisi);
    if (!entri) return konflikQc();
    segarkanCachePublik();
    return NextResponse.json({
      ok: true,
      judul: entri.koreksi?.judul ?? video.title,
      poster: entri.koreksi?.poster ?? video.poster ?? "",
      centang: entri.centang,
      pemeriksa: pemeriksaVideo(id, { [id]: entri }),
      diubahPada: entri.diubahPada,
      diubahOleh: entri.diubahOleh,
    });
  } catch (err) {
    console.error("[playly:qc] edit gagal:", err instanceof Error ? err.name : "unknown");
    return NextResponse.json({ error: "Perubahan QC belum tersimpan. Coba lagi." }, { status: 500 });
  }
}
