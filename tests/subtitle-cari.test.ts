// Penjaga "Cari subtitle otomatis" (lib/subtitle-cari.ts + buangIklan).
//
// Dua kerusakan SENYAP yang dikunci di sini — keduanya diukur dari balasan
// rest.opensubtitles.org sungguhan pada 2026-12-07:
//
// 1) SALAH FILM. Mencari "The Runner" memulangkan 97 hasil, tiga teratas
//    "Maze Runner The Scorch Trials (2015)", "Blade Runner 2099 S01E08", baru
//    "The Runner 2026" yang benar. Kalau urutannya tidak dinilai, admin akan
//    menekan hasil pertama dan memasang subtitle film lain — tidak ada error,
//    penonton cuma melihat dialog yang tak nyambung.
// 2) IKLAN IKUT TERPASANG. 4 dari 4 berkas yang diunduh menyelipkan cue promosi
//    ("Watch Online Movies and Series for FREE" + www.osdb.link/lm) di detik
//    ke-6. Tanpa dibuang, iklan situs lain tampil di pemutar Layarindo.
import { describe, it, expect } from "vitest";
import {
  nilaiKecocokan,
  pecahJudul,
  ringkasBahasaTersedia,
  susunKandidat,
} from "../lib/subtitle-cari";
import { buangIklan, siapkanSubtitle } from "../lib/playly-subtitle";

/** Cuplikan bentuk balasan NYATA rest.opensubtitles.org (field dipangkas seperlunya). */
const BALASAN_NYATA = [
  {
    IDSubtitleFile: "1954981177",
    SubFileName: "Maze Runner The Scorch Trials (2015) BluRay.srt",
    MovieName: "Maze Runner: The Scorch Trials",
    MovieYear: "2015",
    SubSize: "91074",
    SubFormat: "srt",
    SubDownloadsCnt: "5000",
    SubDownloadLink: "https://dl.opensubtitles.org/en/download/src-api/filead/1954981177.gz",
    MovieKind: "movie",
  },
  {
    IDSubtitleFile: "1962768660",
    SubFileName: "Blade.Runner.2099.S01E08.Share.the.Fantasy.AMZN.WEB.H264-CAKES.id.srt",
    MovieName: "Blade Runner 2099",
    MovieYear: "2025",
    SubSize: "35222",
    SubFormat: "srt",
    SubDownloadsCnt: "800",
    SubDownloadLink: "https://dl.opensubtitles.org/en/download/src-api/filead/1962768660.gz",
    MovieKind: "episode",
  },
  {
    IDSubtitleFile: "1962583844",
    SubFileName: "The.Runner.2026.AMZN.WEB.H264-CUPCAKES.id-id.srt",
    MovieName: "The Runner",
    MovieYear: "2026",
    SubSize: "62002",
    SubFormat: "srt",
    SubDownloadsCnt: "120",
    SubDownloadLink: "https://dl.opensubtitles.org/en/download/src-api/filead/1962583844.gz",
    MovieKind: "movie",
  },
];

describe("susunKandidat — yang BENAR harus naik ke atas", () => {
  it("menaikkan The Runner 2026 di atas Maze Runner & Blade Runner", () => {
    const hasil = susunKandidat(BALASAN_NYATA, { judul: "The Runner", tahun: "2026" });
    expect(hasil[0].namaBerkas).toContain("The.Runner.2026");
    // Diuji-balik atas kejadian nyata: tanpa penilaian, Maze Runner (5000
    // unduhan) yang akan duduk di urutan pertama.
    expect(hasil[0].namaBerkas).not.toContain("Maze");
  });

  it("menandai mana yang episode serial, bukan film utuh", () => {
    const hasil = susunKandidat(BALASAN_NYATA, { judul: "The Runner", tahun: "2026" });
    const blade = hasil.find((k) => k.judulFilm === "Blade Runner 2099");
    expect(blade?.episode).toBe(true);
  });

  it("membuang format yang pemutar tidak bisa pakai", () => {
    const hasil = susunKandidat(
      [{ ...BALASAN_NYATA[2], SubFormat: "ass" }],
      { judul: "The Runner" },
    );
    expect(hasil).toEqual([]);
  });

  it("melewati baris cacat tanpa menggagalkan seluruh pencarian", () => {
    const hasil = susunKandidat(
      [null, "bukan objek", { SubFormat: "srt" }, BALASAN_NYATA[2]],
      { judul: "The Runner", tahun: "2026" },
    );
    expect(hasil).toHaveLength(1);
  });

  it("pulang kosong kalau balasannya bukan daftar (bentuk layanan luar berubah)", () => {
    expect(susunKandidat({ error: "apa pun" }, { judul: "x" })).toEqual([]);
    expect(susunKandidat(null, { judul: "x" })).toEqual([]);
  });

  it("membatasi jumlah yang ditawarkan", () => {
    const banyak = Array.from({ length: 50 }, (_, i) => ({
      ...BALASAN_NYATA[2],
      IDSubtitleFile: String(i),
    }));
    expect(susunKandidat(banyak, { judul: "The Runner" }, 12)).toHaveLength(12);
  });
});

describe("ringkasBahasaTersedia — jalan keluar saat bahasa yang diminta nihil", () => {
  // Kasus NYATA yang memicu fitur ini (owner, 2026-12-07): "Dead Howling 2026"
  // nol subtitle Indonesia, tapi 9 subtitle bahasa lain — 3 di antaranya
  // Inggris. Pesan "tidak ketemu" saja menyembunyikan jalan yang terbuka.
  const CAMPUR = [
    { SubFormat: "srt", SubLanguageID: "eng" },
    { SubFormat: "srt", SubLanguageID: "eng" },
    { SubFormat: "srt", SubLanguageID: "eng" },
    { SubFormat: "srt", SubLanguageID: "chi" },
    { SubFormat: "srt", SubLanguageID: "ger" }, // tak didukung panel
    { SubFormat: "ass", SubLanguageID: "eng" }, // format tak dipakai
  ];

  it("menghitung tiap bahasa yang didukung, terbanyak di atas", () => {
    expect(ringkasBahasaTersedia(CAMPUR)).toEqual([
      { kode: "en", label: "English", jumlah: 3 },
      { kode: "zh", label: "Mandarin", jumlah: 1 },
    ]);
  });

  it("tidak menawarkan bahasa yang panel tidak punya pilihannya", () => {
    // Menawarkan bahasa yang tak bisa dipilih = memberi tahu ada jalan lalu
    // menutupnya.
    expect(ringkasBahasaTersedia(CAMPUR).some((b) => b.label === "ger")).toBe(false);
  });

  it("tidak menghitung format yang pemutar tak bisa pakai", () => {
    expect(ringkasBahasaTersedia(CAMPUR).find((b) => b.kode === "en")?.jumlah).toBe(3);
  });

  it("menggabungkan varian kode Mandarin jadi satu", () => {
    const h = ringkasBahasaTersedia([
      { SubFormat: "srt", SubLanguageID: "chi" },
      { SubFormat: "srt", SubLanguageID: "zht" },
      { SubFormat: "srt", SubLanguageID: "zhe" },
    ]);
    expect(h).toEqual([{ kode: "zh", label: "Mandarin", jumlah: 3 }]);
  });

  it("pulang kosong untuk balasan cacat", () => {
    expect(ringkasBahasaTersedia(null)).toEqual([]);
    expect(ringkasBahasaTersedia([null, "x", {}])).toEqual([]);
  });
});

describe("nilaiKecocokan", () => {
  const dasar = { namaBerkas: "", judulFilm: "The Runner", tahun: "2026", unduhan: 0 };

  it("memberi nilai tinggi saat judul & tahun sama", () => {
    expect(nilaiKecocokan(dasar, { judul: "The Runner", tahun: "2026" })).toBeGreaterThan(90);
  });

  it("menurunkan nilai saat tahunnya berbeda", () => {
    const sama = nilaiKecocokan(dasar, { judul: "The Runner", tahun: "2026" });
    const beda = nilaiKecocokan(dasar, { judul: "The Runner", tahun: "2015" });
    expect(beda).toBeLessThan(sama);
  });

  it("tidak terkecoh kata umum — 'The' saja bukan kecocokan", () => {
    const skor = nilaiKecocokan(
      { namaBerkas: "", judulFilm: "The Notebook", tahun: "2004", unduhan: 0 },
      { judul: "The Runner", tahun: "2026" },
    );
    expect(skor).toBeLessThan(40);
  });
});

describe("pecahJudul — bersihkan judul katalog jadi kata kunci", () => {
  it("memisahkan tahun dari judul", () => {
    expect(pecahJudul("After the Hunt (2025)")).toEqual({ judul: "After the Hunt", tahun: "2025" });
  });

  it("membuang penanda mutu & grup rilis", () => {
    const h = pecahJudul("Pitfall 2025 1080p WEB-DL x264");
    expect(h.judul).toBe("Pitfall");
    expect(h.tahun).toBe("2025");
  });

  it("tidak mengosongkan judul yang isinya hanya tahun", () => {
    expect(pecahJudul("2012").judul).toBe("2012");
  });
});

describe("buangIklan — iklan penyedia tidak boleh tampil ke penonton", () => {
  // Bentuk NYATA cue iklan yang ditemukan di berkas OpenSubtitles.
  const DENGAN_IKLAN = [
    "WEBVTT",
    "",
    "1",
    "00:00:06.000 --> 00:00:12.074",
    "Watch Online Movies and Series for FREE",
    "www.osdb.link/lm",
    "",
    "2",
    "00:01:00.000 --> 00:01:03.000",
    "Dialog film yang sungguhan.",
  ].join("\n");

  it("membuang cue iklan UTUH, bukan cuma barisnya", () => {
    const h = buangIklan(DENGAN_IKLAN);
    expect(h.dibuang).toBe(1);
    expect(h.teks).not.toContain("osdb.link");
    // Nomor & waktunya ikut hilang — cue kosong akan tetap menggambar kotak
    // subtitle kedip-kedip di layar.
    expect(h.teks).not.toContain("00:00:06.000");
    expect(h.teks).toContain("Dialog film yang sungguhan.");
  });

  it("tidak pernah membuang header WEBVTT", () => {
    expect(buangIklan(DENGAN_IKLAN).teks.startsWith("WEBVTT")).toBe(true);
  });

  it("membiarkan berkas bersih apa adanya", () => {
    const bersih = "WEBVTT\n\n1\n00:00:01.000 --> 00:00:02.000\nHalo";
    const h = buangIklan(bersih);
    expect(h.dibuang).toBe(0);
    expect(h.teks).toBe(bersih);
  });

  it("membuang iklan penyedia yang BELUM pernah dikenali, lewat jaring 'domain di menit pertama'", () => {
    // Kasus NYATA (owner, 2026-12-08): subtitle Mandarin "Fast X" miliknya
    // membawa iklan `getray.app` di detik ke-6. Ia lolos seluruh daftar
    // penanda dan tampil ke penonton. Penyedia iklan baru akan terus muncul,
    // jadi daftar nama saja tidak akan pernah cukup.
    const vtt = [
      "WEBVTT",
      "",
      "1",
      "00:00:06.000 --> 00:00:12.074",
      "厌倦了搜索字幕?",
      "Ray即刻生成字幕:  getray.app",
      "",
      "2",
      "00:00:55.138 --> 00:00:58.641",
      "父亲愿意为儿子做任何事。",
    ].join("\n");

    const h = buangIklan(vtt);
    expect(h.dibuang).toBe(1);
    expect(h.teks).not.toContain("getray.app");
    expect(h.teks).toContain("父亲愿意为儿子做任何事。");
  });

  it("TIDAK membuang dialog ber-alamat-web yang muncul SETELAH menit pertama", () => {
    // Batas waktu itulah yang membedakan iklan dari dialog. Kalimat film yang
    // menyebut situs di menit ke-50 harus utuh.
    const vtt = [
      "WEBVTT",
      "",
      "1",
      "00:50:00.000 --> 00:50:03.000",
      "Cek saja di tokoonline.com nanti malam.",
    ].join("\n");

    const h = buangIklan(vtt);
    expect(h.dibuang).toBe(0);
    expect(h.teks).toContain("tokoonline.com");
  });

  it("HARGA YANG DISENGAJA: dialog ber-alamat-web di menit PERTAMA ikut terbuang", () => {
    // Ini bukan kelalaian, melainkan pertukaran yang dipilih sadar 2026-12-08.
    //   - Tidak membuang  -> iklan penyedia baru (mis. getray.app) tampil ke
    //     SELURUH penonton di detik-detik pembuka film.
    //   - Membuang        -> satu baris pembuka bisa hilang, dan hanya kalau
    //     film sungguhan menyebut alamat web dalam 60 detik pertama — hal yang
    //     nyaris tidak pernah terjadi (pembukaan film biasanya kredit/musik).
    // Kalau suatu saat ini terbukti merepotkan, yang disetel DETIK_RAWAN_IKLAN,
    // bukan aturannya dibuang.
    const dialog = "WEBVTT\n\n1\n00:00:01.000 --> 00:00:02.000\nBuka saja www.tokoonline.com nanti.";
    const h = buangIklan(dialog);
    expect(h.dibuang).toBe(1);

    // Perlindungannya ada di batas waktu: cue yang sama di menit ke-50 utuh.
    const lambat = "WEBVTT\n\n1\n00:50:00.000 --> 00:50:02.000\nBuka saja www.tokoonline.com nanti.";
    expect(buangIklan(lambat).dibuang).toBe(0);
  });

  it("ikut jalan lewat siapkanSubtitle, apa pun pintu masuknya", () => {
    const srt = "1\n00:00:06,000 --> 00:00:12,074\nWatch Online Movies and Series for FREE\nwww.osdb.link/lm\n\n2\n00:01:00,000 --> 00:01:03,000\nDialog asli.";
    for (const sumber of ["tempel", "alamat", "cari"] as const) {
      const h = siapkanSubtitle({
        lang: "id",
        isi: srt,
        sumber,
        sekarang: "2026-12-07T00:00:00.000Z",
      });
      expect(h.ok).toBe(true);
      if (!h.ok) return;
      expect(h.nilai.vtt).not.toContain("osdb.link");
      expect(h.nilai.iklanDibuang).toBe(1);
      expect(h.nilai.vtt).toContain("Dialog asli.");
    }
  });
});
