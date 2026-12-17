// Tes pengunci perilaku untuk integrasi Playly (lib/playly.ts).
//
// Empat hal yang dijaga di sini, karena kalau longgar diam-diam akibatnya
// nyata (kunci bocor / halaman palsu ikut tampil di situs kita):
//   1. PENYAMARAN kunci — yang tampil tidak boleh cukup untuk dipakai orang.
//   2. ENKRIPSI — hasilnya harus bisa dibuka lagi, DAN harus gagal kalau
//      kunci pengacaknya berbeda (bukan diam-diam menghasilkan teks ngawur).
//   3. PAGAR DOMAIN — hanya domain Playly yang boleh masuk <iframe>.
//   4. PENERJEMAH JSON — bentuk balasan Playly belum pasti, jadi beberapa
//      bentuk yang lazim harus tetap terbaca.
import { describe, it, expect } from "vitest";
import crypto from "node:crypto";
import {
  PLAYLY_KEY_PREFIX,
  PlaylyError,
  decryptSecret,
  encryptSecret,
  formatDuration,
  isAllowedPlaylyEmbedUrl,
  isValidPlaylyKey,
  maskPlaylyKey,
  DEFAULT_PLAYLY_EMBED_PATH,
  normalizePlaylyVideos,
  petaBerbatasPlayly,
  PLAYLY_MAKS_BERSAMAAN,
  normalizeThumbnail,
  parseAllowedHosts,
  parseDurationSeconds,
  playlyKeyError,
  readEncryptionKey,
  readPlaylyConfig,
} from "../lib/playly";

const IZIN = ["playly-dashboard.vercel.app"];
const POLA = {
  baseUrl: "https://playly-dashboard.vercel.app",
  pattern: "/embed/{id}",
};

// Kunci pengacak khusus tes — TIDAK dibaca dari env, jadi tes tidak bergantung
// pada setelan mesin yang menjalankannya.
const KUNCI_TES = crypto.randomBytes(32);
const KUNCI_LAIN = crypto.randomBytes(32);

describe("isValidPlaylyKey / playlyKeyError — bentuk kunci", () => {
  it("kunci normal diterima", () => {
    expect(isValidPlaylyKey("plyk_a1b2c3d4e5f6json")).toBe(true);
    expect(playlyKeyError("plyk_a1b2c3d4e5f6json")).toBeNull();
  });

  it("tanda hubung dan garis bawah TETAP boleh (banyak kunci API memakainya)", () => {
    expect(isValidPlaylyKey("plyk_ab-cd_ef-gh12")).toBe(true);
  });

  it("tanpa awalan plyk_ ditolak, dengan pesan yang menyebut awalannya", () => {
    expect(isValidPlaylyKey("sk_live_abcdefgh")).toBe(false);
    expect(playlyKeyError("sk_live_abcdefgh")).toContain(PLAYLY_KEY_PREFIX);
  });

  it("kunci kepotong (terlalu pendek) ditolak", () => {
    expect(isValidPlaylyKey("plyk_abc")).toBe(false);
    expect(playlyKeyError("plyk_abc")).toContain("terlalu pendek");
  });

  it("ada spasi/baris baru ditolak — biasanya salah tempel", () => {
    expect(isValidPlaylyKey("plyk_abcdefgh ijkl")).toBe(false);
    expect(isValidPlaylyKey("plyk_abcdefgh\nijkl")).toBe(false);
  });

  it("kosong ditolak", () => {
    expect(isValidPlaylyKey("   ")).toBe(false);
    expect(playlyKeyError("")).toContain("belum diisi");
  });
});

describe("maskPlaylyKey — bentuk yang aman ditampilkan", () => {
  it("hanya 4 karakter terakhir yang terlihat", () => {
    expect(maskPlaylyKey("plyk_a1b2c3d4e5f6json")).toBe("plyk_••••••••json");
  });

  it("bagian tengah kunci tidak pernah ikut tampil", () => {
    const tersamar = maskPlaylyKey("plyk_rahasiabangetjangansampaibocor");
    expect(tersamar).not.toContain("rahasiabanget");
    expect(tersamar).not.toContain("jangansampai");
  });

  it("kunci pendek disamarkan seluruhnya (tanpa membocorkan ekor)", () => {
    expect(maskPlaylyKey("plyk_abc")).toBe("plyk_••••••••");
  });

  it("kunci kosong -> teks kosong", () => {
    expect(maskPlaylyKey("")).toBe("");
  });
});

describe("readEncryptionKey — kunci pengacak dari env", () => {
  it("terima 64 karakter hex", () => {
    const hex = crypto.randomBytes(32).toString("hex");
    expect(readEncryptionKey({ PLAYLY_ENCRYPTION_KEY: hex })?.length).toBe(32);
  });

  it("terima base64 yang panjangnya pas 32 byte", () => {
    const b64 = crypto.randomBytes(32).toString("base64");
    expect(readEncryptionKey({ PLAYLY_ENCRYPTION_KEY: b64 })?.length).toBe(32);
  });

  it("panjang salah / kosong -> null (bukan kunci setengah jadi)", () => {
    expect(readEncryptionKey({ PLAYLY_ENCRYPTION_KEY: "terlalupendek" })).toBeNull();
    expect(readEncryptionKey({ PLAYLY_ENCRYPTION_KEY: "" })).toBeNull();
    expect(readEncryptionKey({})).toBeNull();
  });
});

describe("encryptSecret / decryptSecret — simpan kunci dalam keadaan teracak", () => {
  const KUNCI_API = "plyk_a1b2c3d4e5f6json";

  it("hasil acakan bisa dibuka lagi jadi teks semula", () => {
    const teracak = encryptSecret(KUNCI_API, KUNCI_TES);
    expect(decryptSecret(teracak, KUNCI_TES)).toBe(KUNCI_API);
  });

  it("hasil acakan TIDAK memuat kunci aslinya", () => {
    const teracak = encryptSecret(KUNCI_API, KUNCI_TES);
    expect(teracak).not.toContain(KUNCI_API);
    expect(teracak).not.toContain("a1b2c3d4");
    expect(teracak.startsWith("v1.")).toBe(true);
  });

  it("dua kali mengacak teks yang sama menghasilkan teks berbeda (ada IV acak)", () => {
    expect(encryptSecret(KUNCI_API, KUNCI_TES)).not.toBe(
      encryptSecret(KUNCI_API, KUNCI_TES),
    );
  });

  it("kunci pengacak berbeda -> GAGAL, bukan menghasilkan teks ngawur", () => {
    const teracak = encryptSecret(KUNCI_API, KUNCI_TES);
    expect(() => decryptSecret(teracak, KUNCI_LAIN)).toThrow(PlaylyError);
  });

  it("data yang diubah orang di database -> ditolak (ada segel/auth tag)", () => {
    const teracak = encryptSecret(KUNCI_API, KUNCI_TES);
    const [v, iv, isi, tag] = teracak.split(".");
    // Huruf terakhir DIGANTI dengan yang pasti berbeda, bukan ditimpa "AA".
    // Versi lama menimpa 2 huruf terakhir dengan "AA": kalau hasil enkripsi
    // kebetulan SUDAH berakhir "AA" (IV acak -> terjadi 1 dari ~6.500 run,
    // diukur 200.000 percobaan), teks "diutak-atik" itu identik dengan aslinya
    // -> dekripsi wajar berhasil -> tes merah tanpa ada yang rusak. Tes penjaga
    // yang bisa merah sendiri melatih orang mengabaikannya.
    const isiDiutak = `${v}.${iv}.${isi.slice(0, -1)}${isi.endsWith("A") ? "B" : "A"}.${tag}`;
    expect(isiDiutak).not.toBe(teracak); // pagar: pastikan memang ada yang diubah
    expect(() => decryptSecret(isiDiutak, KUNCI_TES)).toThrow(PlaylyError);
  });

  it("format tidak dikenali -> ditolak dengan jelas", () => {
    expect(() => decryptSecret("bukan-format-kami", KUNCI_TES)).toThrow(PlaylyError);
  });
});

describe("parseDurationSeconds & formatDuration — durasi macam-macam bentuk", () => {
  it("angka detik apa adanya", () => {
    expect(parseDurationSeconds(125)).toBe(125);
    expect(parseDurationSeconds("125")).toBe(125);
  });

  it('teks "menit:detik" dan "jam:menit:detik"', () => {
    expect(parseDurationSeconds("2:05")).toBe(125);
    expect(parseDurationSeconds("1:02:05")).toBe(3725);
  });

  it("bentuk tak dikenali -> null (jangan mengarang angka)", () => {
    expect(parseDurationSeconds("dua menit")).toBeNull();
    expect(parseDurationSeconds(null)).toBeNull();
    expect(parseDurationSeconds(undefined)).toBeNull();
  });

  it("detik diubah jadi teks tampilan", () => {
    expect(formatDuration(125)).toBe("2:05");
    expect(formatDuration(3725)).toBe("1:02:05");
    expect(formatDuration(0)).toBe("0:00");
  });

  it('durasi tidak diketahui tampil "-", bukan "0:00" yang menyesatkan', () => {
    expect(formatDuration(null)).toBe("-");
  });
});

describe("isAllowedPlaylyEmbedUrl — pagar domain untuk iframe", () => {
  it("domain Playly lolos", () => {
    expect(
      isAllowedPlaylyEmbedUrl("https://playly-dashboard.vercel.app/embed/1", IZIN),
    ).toBe(true);
  });

  it("subdomain Playly ikut lolos", () => {
    expect(
      isAllowedPlaylyEmbedUrl("https://cdn.playly-dashboard.vercel.app/embed/1", IZIN),
    ).toBe(true);
  });

  it("domain lain DITOLAK", () => {
    expect(isAllowedPlaylyEmbedUrl("https://situs-jahat.example/embed/1", IZIN)).toBe(
      false,
    );
  });

  it('domain yang cuma "mirip" di ujung nama DITOLAK', () => {
    expect(
      isAllowedPlaylyEmbedUrl("https://jahatplayly-dashboard.vercel.app/x", IZIN),
    ).toBe(false);
  });

  it("http (bukan https) DITOLAK", () => {
    expect(
      isAllowedPlaylyEmbedUrl("http://playly-dashboard.vercel.app/embed/1", IZIN),
    ).toBe(false);
  });

  it("daftar izin kosong = tolak semua (bukan izinkan semua)", () => {
    expect(
      isAllowedPlaylyEmbedUrl("https://playly-dashboard.vercel.app/embed/1", []),
    ).toBe(false);
  });
});

describe("normalizePlaylyVideos — terjemahkan balasan Playly", () => {
  it("bentuk { data: [...] } dengan embedUrl langsung", () => {
    const { videos, rejected } = normalizePlaylyVideos(
      {
        data: [
          {
            id: "v1",
            title: "Cinta di Ujung Senja",
            duration: 754,
            creator: "Studio Playly",
            embedUrl: "https://playly-dashboard.vercel.app/embed/v1",
            thumbnail: "https://playly-dashboard.vercel.app/t/v1.jpg",
          },
        ],
      },
      IZIN,
      POLA,
    );

    expect(rejected).toHaveLength(0);
    expect(videos).toHaveLength(1);
    expect(videos[0]).toMatchObject({
      id: "v1",
      title: "Cinta di Ujung Senja",
      durationSeconds: 754,
      durationLabel: "12:34",
      creator: "Studio Playly",
      embedUrl: "https://playly-dashboard.vercel.app/embed/v1",
    });
  });

  it("array polos di akar juga terbaca", () => {
    const { videos } = normalizePlaylyVideos(
      [{ id: "v2", title: "Eps 2", embed: "https://playly-dashboard.vercel.app/embed/v2" }],
      IZIN,
      POLA,
    );
    expect(videos.map((v) => v.id)).toEqual(["v2"]);
  });

  it("nama field alternatif (video_id, judul, creator_name) tetap dikenali", () => {
    const { videos } = normalizePlaylyVideos(
      {
        items: [
          {
            video_id: "v3",
            judul: "Judul Indonesia",
            creator_name: "Kang Dedi",
            duration: "3:00",
            player_url: "https://playly-dashboard.vercel.app/embed/v3",
          },
        ],
      },
      IZIN,
      POLA,
    );
    expect(videos[0]).toMatchObject({
      id: "v3",
      title: "Judul Indonesia",
      creator: "Kang Dedi",
      durationLabel: "3:00",
    });
  });

  it("kode tempel <iframe> diambil src-nya", () => {
    const { videos } = normalizePlaylyVideos(
      [
        {
          id: "v4",
          title: "Dari iframe",
          embed:
            '<iframe src="https://playly-dashboard.vercel.app/embed/v4" allowfullscreen></iframe>',
        },
      ],
      IZIN,
      POLA,
    );
    expect(videos[0].embedUrl).toBe("https://playly-dashboard.vercel.app/embed/v4");
  });

  it("tanpa embedUrl, alamat dirakit dari id memakai pola", () => {
    const { videos } = normalizePlaylyVideos(
      [{ id: "v5", title: "Tanpa embed" }],
      IZIN,
      POLA,
    );
    expect(videos[0].embedUrl).toBe("https://playly-dashboard.vercel.app/embed/v5");
  });

  it("video dari domain lain DIBUANG, dan alasannya dicatat", () => {
    const { videos, rejected } = normalizePlaylyVideos(
      [
        { id: "aman", embedUrl: "https://playly-dashboard.vercel.app/embed/aman" },
        { id: "jahat", embedUrl: "https://situs-jahat.example/embed/x" },
      ],
      IZIN,
      POLA,
    );
    expect(videos.map((v) => v.id)).toEqual(["aman"]);
    expect(rejected).toHaveLength(1);
    expect(rejected[0].reason).toContain("domain");
  });

  it("item tanpa id maupun embed dibuang dengan alasan jelas", () => {
    const { videos, rejected } = normalizePlaylyVideos(
      [{ title: "Cuma judul" }],
      IZIN,
      POLA,
    );
    expect(videos).toHaveLength(0);
    expect(rejected[0].reason).toContain("tidak ada alamat embed");
  });

  it("balasan aneh (bukan daftar) -> hasil kosong, bukan error", () => {
    expect(normalizePlaylyVideos(null, IZIN, POLA).videos).toEqual([]);
    expect(normalizePlaylyVideos("teks biasa", IZIN, POLA).videos).toEqual([]);
    expect(normalizePlaylyVideos({ pesan: "hai" }, IZIN, POLA).videos).toEqual([]);
  });

  it("durasi tidak dikirim -> label '-', bukan angka karangan", () => {
    const { videos } = normalizePlaylyVideos(
      [{ id: "v6", embedUrl: "https://playly-dashboard.vercel.app/embed/v6" }],
      IZIN,
      POLA,
    );
    expect(videos[0].durationSeconds).toBeNull();
    expect(videos[0].durationLabel).toBe("-");
  });
});


describe("SAMPUL DARI seo.thumbnailUrl — penjaga regresi 2026-10-06", () => {
  // Latar: /api/videos TERNYATA sudah membawa alamat poster, tapi BERSARANG di
  // dalam objek "seo" (diperiksa langsung ke Playly 2026-10-06: terisi di 169
  // dari 172 video, alamatnya polos tanpa tanda tangan jadi tidak kedaluwarsa).
  // Kode lama cuma membaca field DATAR, jadi tiap sampul tampak "tidak ada" dan
  // halaman menanyakannya satu per satu ke /api/public-video — 172 panggilan
  // serentak yang justru membuat Playly timeout dan mengosongkan SEMUA poster.
  const POSTER = "https://pub-92310c1a9f1b4569a8c2a8c637651aa3.r2.dev/thumbs/x.jpg";

  it("alamat poster di seo.thumbnailUrl ikut terbaca", () => {
    const { videos } = normalizePlaylyVideos(
      {
        videos: [
          {
            id: "v1",
            title: "Maryam",
            embedUrl: "https://playly-dashboard.vercel.app/embed/v1",
            seo: { thumbnailUrl: POSTER },
          },
        ],
      },
      IZIN,
      POLA,
    );
    expect(videos[0].thumbnail).toBe(POSTER);
  });

  it("bentuk DATAR tetap menang kalau dua-duanya ada", () => {
    // Field datar lebih spesifik; yang bersarang cuma cadangan. Kalau urutannya
    // terbalik, balasan Playly versi lain bisa menimpa sampul yang sudah benar.
    const datar = "https://playly-dashboard.vercel.app/t/datar.jpg";
    const { videos } = normalizePlaylyVideos(
      {
        videos: [
          {
            id: "v1",
            title: "Maryam",
            embedUrl: "https://playly-dashboard.vercel.app/embed/v1",
            thumbnail: datar,
            seo: { thumbnailUrl: POSTER },
          },
        ],
      },
      IZIN,
      POLA,
    );
    expect(videos[0].thumbnail).toBe(datar);
  });

  it("tanpa sampul di mana pun: null, bukan error", () => {
    const { videos } = normalizePlaylyVideos(
      {
        videos: [
          {
            id: "v1",
            title: "Tanpa poster",
            embedUrl: "https://playly-dashboard.vercel.app/embed/v1",
            seo: { uploadDate: "2026-10-02T14:27:49.478Z" },
          },
        ],
      },
      IZIN,
      POLA,
    );
    expect(videos[0].thumbnail).toBeNull();
  });
});

describe("petaBerbatasPlayly — jangan pernah membanjiri Playly lagi", () => {
  // Latar: Promise.all atas 172 video melepas semuanya sekaligus. Tim Playly
  // mengukurnya dari sisi mereka (2026-10-06): permintaan antre, sebagian lewat
  // batas tunggu 8 detik kita, lalu seluruh sampul kosong. Batas mereka 120
  // permintaan/menit per IP dan mereka minta maksimal 3-5 bersamaan.
  it("jumlah yang berjalan BERSAMAAN tidak pernah lewat batas", async () => {
    let sedangJalan = 0;
    let puncak = 0;
    const hasil = await petaBerbatasPlayly(
      Array.from({ length: 50 }, (_, i) => i),
      async (n) => {
        sedangJalan++;
        puncak = Math.max(puncak, sedangJalan);
        await new Promise((r) => setTimeout(r, 1));
        sedangJalan--;
        return n * 2;
      },
      4,
    );
    expect(puncak).toBeLessThanOrEqual(4);
    expect(hasil).toHaveLength(50);
  });

  it("urutan hasil mengikuti urutan masukan, bukan urutan selesai", async () => {
    // Penting: pemanggil mencocokkan hasil dengan video lewat posisinya.
    const hasil = await petaBerbatasPlayly(
      [30, 1, 20, 2],
      async (ms) => {
        await new Promise((r) => setTimeout(r, ms));
        return ms;
      },
      2,
    );
    expect(hasil).toEqual([30, 1, 20, 2]);
  });

  it("daftar kosong: tidak menggantung, memulangkan array kosong", async () => {
    await expect(petaBerbatasPlayly([], async (x) => x)).resolves.toEqual([]);
  });

  it("bawaannya ikut PLAYLY_MAKS_BERSAMAAN, dan angkanya masuk akal", () => {
    // Dijaga supaya tak ada yang diam-diam menaikkannya kembali ke "semua
    // sekaligus" — yang membuat Playly timeout sejak awal.
    expect(PLAYLY_MAKS_BERSAMAAN).toBeGreaterThanOrEqual(1);
    expect(PLAYLY_MAKS_BERSAMAAN).toBeLessThanOrEqual(5);
  });
});

describe("readPlaylyConfig — setelan dari env", () => {
  it("tanpa env apa pun, pakai alamat Playly bawaan", () => {
    const c = readPlaylyConfig({});
    expect(c.baseUrl).toBe("https://playly-hosting-video.up.railway.app");
    expect(c.videosUrl).toBe(
      "https://playly-hosting-video.up.railway.app/api/videos",
    );
    expect(c.allowedHosts).toContain("playly-hosting-video.up.railway.app");
  });

  // PENJAGA PINDAH ALAMAT (2026-09-29). Ketiganya menahan kemunduran yang
  // masing-masing rusak SENYAP — tak ada error, cuma video/sampul yang hilang.
  it("domain Playly LAMA tetap diterima selama masa pindah", () => {
    // Alamat lama masih hidup dan masih dipakai sampul video lama. Menghapusnya
    // dari daftar = video tersimpan & sampul lama ditolak pagar <iframe>.
    expect(readPlaylyConfig({}).allowedHosts).toContain(
      "playly-dashboard.vercel.app",
    );
  });

  it("aplikasi Railway milik orang lain TIDAK ikut lolos", () => {
    // Pencocokan host memakai akhiran. Kalau yang didaftarkan "up.railway.app",
    // situs Railway siapa pun bisa disisipkan ke <iframe> kita.
    const c = readPlaylyConfig({});
    expect(isAllowedPlaylyEmbedUrl("https://situs-lain.up.railway.app/x", c.allowedHosts)).toBe(false);
    expect(
      isAllowedPlaylyEmbedUrl(
        "https://playly-hosting-video.up.railway.app/id/1/embed",
        c.allowedHosts,
      ),
    ).toBe(true);
  });

  it("PLAYLY_API_URL dipakai, garis miring di ujung dirapikan", () => {
    const c = readPlaylyConfig({ PLAYLY_API_URL: "https://playly.contoh.com/" });
    expect(c.videosUrl).toBe("https://playly.contoh.com/api/videos");
  });

  it("PLAYLY_EMBED_HOSTS MENAMBAH domain, tidak menghapus domain resmi", () => {
    const c = readPlaylyConfig({ PLAYLY_EMBED_HOSTS: "cdn.contoh.com" });
    expect(c.allowedHosts).toContain("playly-dashboard.vercel.app");
    expect(c.allowedHosts).toContain("cdn.contoh.com");
  });

  it("PLAYLY_EMBED_PATH bisa mengganti pola alamat player", () => {
    const c = readPlaylyConfig({ PLAYLY_EMBED_PATH: "/v/{id}/play" });
    expect(c.embedPattern.pattern).toBe("/v/{id}/play");
  });
});

describe("parseAllowedHosts — baca daftar domain dari env", () => {
  it("pisah pakai koma/spasi + huruf kecil", () => {
    expect(parseAllowedHosts("A.com, b.com  c.com")).toEqual(["a.com", "b.com", "c.com"]);
  });

  it("tahan kalau ditulis lengkap dengan https:// dan garis miring", () => {
    expect(parseAllowedHosts("https://player.contoh.com/embed")).toEqual([
      "player.contoh.com",
    ]);
  });

  it("kosong/undefined -> daftar kosong", () => {
    expect(parseAllowedHosts("")).toEqual([]);
    expect(parseAllowedHosts(undefined)).toEqual([]);
  });
});


// =====================================================================
// PENGUNCI BUG NYATA (2026-08-25): video Playly sungguhan TIDAK PERNAH
// muncul di DramaKu karena dua salah tebak yang saling menutupi:
//   a. alamat pemutar ditebak "/embed/<id>", aslinya "/id/<id>/embed";
//   b. Playly mengirim "embedUrl" RELATIF ("/id/123/embed"), sedangkan
//      penerjemah kita cuma menerima yang diawali "https://" -> semua
//      video dibuang diam-diam dengan alasan "alamat tidak bisa dibaca".
// Bentuk data di bawah disalin dari balasan Playly ASLI hari itu, jadi
// kalau Playly mengubah bentuknya lagi, tes ini yang merah lebih dulu —
// bukan halaman admin yang mendadak kosong tanpa penjelasan.
// =====================================================================
describe("balasan Playly ASLI — bentuk yang dulu bikin video hilang", () => {
  const THUMB_JPEG = "data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBD";

  it("embedUrl RELATIF dilengkapi jadi alamat penuh (dulu dibuang)", () => {
    const { videos, rejected } = normalizePlaylyVideos(
      {
        ok: true,
        count: 1,
        videos: [
          {
            id: 1787642113102,
            title: "Transformers 8 Rise of the Unicron",
            thumb: THUMB_JPEG,
            duration: "2:20",
            creator: "coklat",
            watchUrl: "/id/1787642113102",
            embedUrl: "/id/1787642113102/embed",
          },
        ],
      },
      IZIN,
      POLA,
    );

    expect(rejected).toHaveLength(0);
    expect(videos).toHaveLength(1);
    expect(videos[0]).toMatchObject({
      id: "1787642113102", // id angka pun dipakai sebagai teks
      title: "Transformers 8 Rise of the Unicron",
      durationSeconds: 140,
      durationLabel: "2:20",
      creator: "coklat",
      embedUrl: "https://playly-dashboard.vercel.app/id/1787642113102/embed",
      thumbnail: THUMB_JPEG,
    });
  });

  it("embedUrlFull (alamat penuh) menang atas embedUrl relatif", () => {
    const { videos } = normalizePlaylyVideos(
      [
        {
          id: 1787548316429,
          title: "Trailer",
          embedUrl: "/id/1787548316429/embed",
          embedUrlFull: "https://playly-dashboard.vercel.app/id/1787548316429/embed",
        },
      ],
      IZIN,
      POLA,
    );
    expect(videos[0].embedUrl).toBe(
      "https://playly-dashboard.vercel.app/id/1787548316429/embed",
    );
  });

  it("tanpa alamat embed, alamat dirakit pakai pola Playly yang benar", () => {
    const { videos } = normalizePlaylyVideos(
      [{ id: 1786765416899, title: "pesona alam yg estetik" }],
      IZIN,
      { baseUrl: "https://playly-dashboard.vercel.app", pattern: DEFAULT_PLAYLY_EMBED_PATH },
    );
    expect(videos[0].embedUrl).toBe(
      "https://playly-dashboard.vercel.app/id/1786765416899/embed",
    );
  });

  it("alamat relatif TIDAK bisa dipakai menyelundupkan domain lain", () => {
    // "//jahat.example.com/x" terbaca browser sebagai domain LAIN, bukan path.
    const { videos, rejected } = normalizePlaylyVideos(
      [{ id: "x1", title: "Palsu", embedUrl: "//jahat.example.com/id/x1/embed" }],
      IZIN,
      POLA,
    );
    expect(videos).toHaveLength(0);
    expect(rejected[0].reason).toBe("domain player belum diizinkan");
  });
});

describe("normalizeThumbnail — sampul boleh data URI, tapi bukan SVG", () => {
  it("data URI gambar raster diterima apa adanya", () => {
    const png = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUg==";
    expect(normalizeThumbnail(png)).toBe(png);
  });

  it("SVG ditolak — bisa memuat <script> kalau alamatnya dibuka langsung", () => {
    expect(
      normalizeThumbnail("data:image/svg+xml;base64,PHN2Zz48c2NyaXB0Pg=="),
    ).toBeNull();
  });

  it("alamat relatif dilengkapi memakai alamat dasar Playly", () => {
    expect(
      normalizeThumbnail("/thumbs/a.jpg", "https://playly-dashboard.vercel.app"),
    ).toBe("https://playly-dashboard.vercel.app/thumbs/a.jpg");
  });

  it("http biasa (tidak aman) tetap ditolak", () => {
    expect(normalizeThumbnail("http://playly-dashboard.vercel.app/a.jpg")).toBeNull();
  });
});

describe("readPlaylyConfig — katalog publik & pola bawaan", () => {
  it("alamat katalog publik ikut disusun dari alamat dasar", () => {
    expect(readPlaylyConfig({}).catalogUrl).toBe(
      "https://playly-hosting-video.up.railway.app/api/catalog",
    );
  });

  it("pola bawaan sudah yang terverifikasi, bukan tebakan lama", () => {
    expect(readPlaylyConfig({}).embedPattern.pattern).toBe("/id/{id}/embed");
  });
});

// POSTER KATALOG 2:3 (pemberitahuan Playly 2026-12-16): dibaca terpisah dari
// thumb, dan thumb tidak pernah menjadi cadangannya.
describe("poster katalog terpisah dari thumb", () => {
  const THUMB = "https://playly-dashboard.vercel.app/api/thumb?k=t.jpg";
  const POSTER_2X3 = "https://playly-dashboard.vercel.app/api/thumb?k=p.jpg";
  const baca = (extra: Record<string, unknown>) =>
    normalizePlaylyVideos(
      {
        videos: [
          {
            id: "v1",
            title: "Maryam",
            embedUrl: "https://playly-dashboard.vercel.app/embed/v1",
            ...extra,
          },
        ],
      },
      IZIN,
      POLA,
    ).videos[0];

  it("field `poster` mengisi poster, `thumb` mengisi thumbnail", () => {
    const v = baca({ thumb: THUMB, poster: POSTER_2X3 });
    expect(v.poster).toBe(POSTER_2X3);
    expect(v.thumbnail).toBe(THUMB);
  });

  it("poster null tetap null walau thumb ada", () => {
    expect(baca({ thumb: THUMB, poster: null }).poster).toBeNull();
  });

  it("`poster` TIDAK lagi dibaca sebagai thumb (dulu ada di THUMB_KEYS)", () => {
    expect(baca({ poster: POSTER_2X3 }).thumbnail).toBeNull();
  });

  it("poster bersarang di `seo` ikut terbaca, sama seperti thumb", () => {
    expect(baca({ seo: { poster: POSTER_2X3 } }).poster).toBe(POSTER_2X3);
  });
});
