import { NextRequest, NextResponse } from "next/server";
import { ambilBerkasVideoPlayly } from "@/lib/playly";
import { bacaUsiaDinyatakan, cukupUmur } from "@/lib/gerbang-usia";
import { getPlaylyVideosGabungan } from "@/lib/playly-gabungan";
import { cariFilmContoh } from "@/lib/film-contoh-lokal";
import { getPlaylySubtitleIndeksCached, setPlaylyCadangan } from "@/lib/store";
import { isAdminRequest } from "@/lib/session";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Penunjuk arah ke berkas video Playly -- BUKAN penyalur isinya.
//
// KENAPA ADA: sejak 2026-09-09 halaman /playly memutar video dengan pemutar
// DramaKu sendiri (bukan lagi <iframe> Playly), supaya menu titik tiga di
// pemutar bisa kita isi sendiri. Pemutar butuh alamat berkas mp4-nya, dan
// alamat itu hanya boleh dirakit di server: ia bertanda tangan, berumur pendek,
// dan diambil memakai setelan PLAYLY_API_URL yang tidak dikirim ke browser.
//
// KENAPA JSON, bukan menyalurkan videonya: situs ini pernah MATI TOTAL karena
// /api/teaser menyalurkan byte video lewat server -- 29,71 GB dari jatah 10 GB
// dan Vercel mem-pause seluruh project (lihat
// docs/lintasai/rencana/2026-08-26-vercel-paused-teaser-proxy.md). Di sini yang
// keluar dari Vercel cuma alamatnya (~300 byte); byte videonya mengalir
// langsung dari penyimpanan Playly ke penonton.
//
// KENAPA JSON, bukan 307 redirect seperti teaser: memutar video memicu banyak
// permintaan potongan (Range request) untuk seek. Dengan redirect setiap
// potongan menyentuh server kita; dengan JSON server disentuh SEKALI per video
// yang diklik, sisanya penonton bicara langsung ke penyimpanan Playly.

/** Id video Playly berupa angka panjang; pola longgar tapi tetap menutup path & query. */
const ID_RE = /^[A-Za-z0-9_-]{1,64}$/;

export async function GET(req: NextRequest) {
  const kueri = new URL(req.url).searchParams;
  const id = kueri.get("id")?.trim() ?? "";
  if (!ID_RE.test(id)) {
    return gagal(400, "Id video tidak valid.");
  }

  // Pernyataan usia penonton, divalidasi di boundary (rak backend §1): hanya
  // 18/21 yang lolos, selain itu dianggap "tidak menyatakan apa-apa" —
  // gagal-mengunci, tidak pernah dibulatkan ke atas jadi izin (rak owasp A10).
  const usiaDinyatakan = bacaUsiaDinyatakan(kueri.get("usia"));

  // FILM CONTOH LOCALHOST (lib/film-contoh-lokal.ts) — dilayani SEBELUM gerbang
  // & penyalin cadangan di bawah: film contoh tak boleh sampai ke Playly
  // maupun ke salinan katalog di DB produksi. Mati di produksi (NODE_ENV).
  const contoh = cariFilmContoh(id);
  if (contoh) {
    return NextResponse.json(
      { ok: true, videoUrl: contoh.embedUrl, subtitleBahasa: [] },
      { headers: { "Cache-Control": "private, no-store" } },
    );
  }

  // GERBANG (rak owasp -- IDOR): id datang dari browser, jadi tidak boleh
  // dipakai langsung untuk menanyakan berkas apa pun ke Playly. Video yang
  // disembunyikan admin atau milik kreator lain HARUS ditolak di sini; tanpa
  // gerbang ini endpoint kita berubah jadi pintu belakang ke seluruh katalog
  // Playly. Aturan "boleh tampil" sengaja dibaca dari sumber yang sama dengan
  // halaman penonton, bukan disalin ulang.
  //
  // Sejak 2026-09-15 daftar itu = GABUNGAN katalog mitra + video yang masuk
  // lewat webhook (lib/playly-gabungan.ts). Gerbangnya TIDAK melonggar: yang
  // berubah cuma isi daftar yang diizinkan, dan isinya tetap daftar tertutup
  // yang kita kurasi sendiri — baris webhook hanya bisa masuk lewat POST yang
  // lolos verifikasi kunci (lib/playly-webhook.ts), berstatus published, dan
  // tidak ada di daftar sembunyi admin. Kalau gerbang ini tetap membaca katalog
  // saja, video webhook akan TAMPIL di halaman tapi membalas 404 saat diklik.
  const { videos, semua, error, dariCadangan } = await getPlaylyVideosGabungan();

  // PRATINJAU ADMIN (owner 2026-12-12). Gerbang QC menahan film yang belum
  // diperiksa — tapi salah satu dari empat centang berbunyi "filmnya sudah saya
  // putar". Kalau gerbang ini juga mengunci admin, QC jadi mustahil: film tak
  // bisa diloloskan tanpa diputar, dan tak bisa diputar sebelum diloloskan.
  //
  // Jadi daftar izinnya BEDA PER PERAN, bukan gerbangnya yang dilonggarkan
  // (rak admin-panel §2 butir 1 — otorisasi per-aksi, bukan UI yang disembunyikan):
  //   - penonton  -> `videos` (sudah lewat sembunyi + QC)
  //   - admin     -> `semua`  (sudah lewat sembunyi, BELUM lewat QC)
  //
  // Daftar sembunyi tetap berlaku untuk keduanya: film yang sengaja dibuang
  // owner tidak ikut terbuka di sini, karena `semua` pun sudah tersaring itu.
  const admin = await isAdminRequest(req);
  const daftarIzin = admin ? semua : videos;
  if (!daftarIzin.some((v) => v.id === id)) {
    return gagal(404, "Video tidak tersedia.");
  }

  // SIMPAN SALINAN — sengaja di SINI, eksplisit, bukan diselipkan ke dalam
  // fungsi pembacanya (§3.7: yang mengubah data jangan sekaligus jadi sumber
  // jawaban; halaman tidak boleh diam-diam menulis ke database tiap digambar).
  //
  // Kenapa endpoint INI yang dipilih sebagai penulis: ia satu-satunya jalur
  // yang (a) sudah `force-dynamic`, (b) sudah membaca daftar SEGAR, dan
  // (c) dipanggil tiap kali ada penonton memutar video — jadi salinannya ikut
  // segar mengikuti pemakaian nyata, tanpa menambah satu pun panggilan ke
  // Playly.
  //
  // Dua pagar: hanya menyimpan saat pengambilan benar-benar bersih (`error`
  // null), dan tidak menyimpan ulang daftar yang ASALNYA dari salinan — kalau
  // tidak, salinan lama akan terus memperbarui tanggalnya sendiri dan terlihat
  // segar padahal isinya basi.
  //
  // `void` + `catch`: menyimpan salinan TIDAK boleh menunda atau menggagalkan
  // pemutaran video. Kegagalannya cukup dicatat di log server.
  //
  // ⚠️ YANG DISIMPAN `semua`, BUKAN `videos` — sejak gerbang QC ada. Salinan
  // ini jaring pengaman untuk saat Playly tidak menjawab, jadi ia harus
  // mewakili katalog apa adanya. Kalau yang disimpan daftar yang sudah
  // tersaring QC, tiap penyimpanan akan MENGECILKAN salinannya mengikuti
  // berapa film yang kebetulan sedang ditahan — dan pada hari pertama gerbang
  // menyala (nol film lolos) salinan 763 film akan tertimpa daftar KOSONG.
  // Gerbangnya tetap berlaku atas salinan saat ia dibaca kembali
  // (lib/playly-gabungan.ts), jadi tidak ada yang bocor karena baris ini.
  if (!error && !dariCadangan) {
    void setPlaylyCadangan(semua).catch((err: unknown) => {
      console.warn(
        `[playly] salinan daftar gagal disimpan: ${
          err instanceof Error ? err.message : String(err)
        }`,
      );
    });
  }

  const { videoUrl, usiaDiperlukan, subtitleMitra } = await ambilBerkasVideoPlayly(id, {
    usiaDinyatakan,
  });

  // GERBANG USIA (2026-12-01). Playly MENAHAN alamat berkas film bertanda
  // dewasa sampai peminta menyatakan usianya lewat header `X-Playly-Usia`
  // (diukur hari itu: tanpa header videoUrl null, dengan header terisi).
  // Sebelum ini kita tak pernah menyatakannya, jadi film 18+ selalu gagal
  // diputar — dan sempat salah disimpulkan sebagai "berkasnya hilang di sisi
  // mitra" (antrean-deploy.md:64).
  //
  // 403, dan SENGAJA BUKAN 5xx: Cloudflare MEMBUANG badan balasan 5xx dan
  // menggantinya dengan teks polos `error code: 502`, sehingga pesan apa pun
  // yang kita tulis tak pernah sampai ke penonton. Dibuktikan dengan
  // pembanding: balasan 404 route ini lolos utuh sebagai JSON.
  //
  // `perluUsia` ikut keluar supaya pemutar tahu harus menggambar gerbang yang
  // mana (18+ atau 21+), bukan menebaknya dari kalimat error.
  if (!cukupUmur(usiaDinyatakan, usiaDiperlukan)) {
    return NextResponse.json(
      {
        ok: false,
        perluUsia: usiaDiperlukan,
        error: `Film ini ditandai untuk usia ${usiaDiperlukan} tahun ke atas.`,
      },
      { status: 403, headers: { "Cache-Control": "private, no-store" } },
    );
  }

  if (!videoUrl) {
    return gagal(502, "Alamat video sedang tidak bisa diambil dari Playly.");
  }

  // SUBTITLE (owner 2026-12-07) — bahasa yang BISA ditampilkan untuk film ini.
  // Ikut di balasan ini, bukan endpoint tersendiri, supaya pemutar tidak perlu
  // menambah satu perjalanan jaringan lagi hanya untuk menyalakan menunya.
  // Milik sendiri DIDAHULUKAN: kalau kita punya, subtitle mitra tidak dipakai
  // walau ada — itulah yang membuat situs ini berhenti bergantung pada mereka.
  // Object.keys, bukan satu bahasa: sejak 2026-12-08 satu film boleh punya
  // beberapa bahasa sekaligus, dan menu pemutar menggambar semuanya.
  const milikKita = Object.keys((await getPlaylySubtitleIndeksCached())[id] ?? {}).sort();
  const subtitleBahasa = milikKita.length ? milikKita : subtitleMitra;

  return NextResponse.json(
    { ok: true, videoUrl, subtitleBahasa },
    {
      // JANGAN disimpan CDN: alamatnya bertanda tangan & berumur ~6 jam.
      // Menyimpannya berarti suatu saat penonton menerima alamat yang sudah
      // kedaluwarsa dan videonya gagal diputar tanpa sebab yang terlihat.
      headers: { "Cache-Control": "private, no-store" },
    },
  );
}

/** Balasan gagal seragam; pesannya untuk ditampilkan apa adanya di pemutar. */
function gagal(status: number, pesan: string) {
  return NextResponse.json({ ok: false, error: pesan }, { status });
}
