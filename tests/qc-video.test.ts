// Penjaga ATURAN QC FILM (owner 2026-12-12: "fitur QC film ... checklist yang
// harus di penuhi sebelum film tayang").
//
// ⚠️ Yang paling mahal kalau salah ada DUA ARAH, dan keduanya senyap:
//   1. film yang BELUM diperiksa dihitung "lolos" -> ia tayang ke penonton
//      dengan judul/poster yang mungkin salah. Tak ada error apa pun;
//   2. film yang SUDAH diperiksa dihitung "belum" -> ia tertahan selamanya,
//      dan admin yang sudah mencentang keempatnya tidak punya petunjuk kenapa.
// Karena itu tes di bawah memeriksa kedua arah, bukan cuma jalur bahagia.
import { describe, it, expect } from "vitest";
import {
  ITEM_QC,
  LABEL_STATUS_QC,
  PERNYATAAN_ITEM_QC,
  adalahItemQc,
  bolehDicentang,
  hitungQc,
  hitungTahun,
  jumlahCentang,
  namaSingkatAdmin,
  normalkanTahun,
  pemeriksaVideo,
  pisahkanLolosQc,
  rekapPemeriksa,
  ringkasQc,
  saringVideoQc,
  saringVideoTahun,
  statusDariJumlah,
  TAHUN_SEMUA,
  tahunDariJudul,
  statusQcVideo,
  sudahLolosQc,
  type PlaylyQcMap,
} from "../lib/qc-video";

/** Satu centang lengkap dengan audit-trailnya, seperti yang benar-benar tersimpan. */
const cap = (oleh = "owner@contoh.id") => ({
  oleh,
  pada: "2026-12-12T00:00:00.000Z",
});

/** Film yang keempat itemnya sudah dicentang. */
const LOLOS = {
  centang: {
    judul: cap(),
    poster: cap(),
    film: cap(),
    subtitle: cap(),
  },
};

const v = (id: string) => ({ id, title: `Judul ${id}` });

describe("menghitung centang dari catatan penuh", () => {
  it("film tanpa entri sama sekali = nol centang", () => {
    expect(jumlahCentang("x", {})).toBe(0);
    expect(jumlahCentang("x")).toBe(0);
  });

  it("tiga dari empat dihitung tiga", () => {
    const qc: PlaylyQcMap = {
      a: { centang: { judul: cap(), poster: cap(), film: cap() } },
    };
    expect(jumlahCentang("a", qc)).toBe(3);
  });

  it("KUNCI SAMPAH tidak pernah ikut dihitung", () => {
    // Pagar untuk dokumen yang terlanjur membawa kunci asing (bentuk lama,
    // salah ketik, kiriman yang lolos validasi versi sebelumnya). Kalau kunci
    // apa pun ikut dihitung, film di bawah ini terbaca LOLOS padahal tak satu
    // pun item sungguhan diperiksa — film tayang tanpa pernah di-QC.
    const qc = {
      a: {
        centang: {
          ngawur1: cap(),
          ngawur2: cap(),
          ngawur3: cap(),
          ngawur4: cap(),
        },
      },
    } as unknown as PlaylyQcMap;
    expect(jumlahCentang("a", qc)).toBe(0);
    expect(sudahLolosQc("a", ringkasQc(qc))).toBe(false);
  });

  it("entri rusak (centang hilang / bukan objek) dihitung nol, bukan melempar", () => {
    const rusak = { a: {}, b: { centang: null } } as unknown as PlaylyQcMap;
    expect(jumlahCentang("a", rusak)).toBe(0);
    expect(jumlahCentang("b", rusak)).toBe(0);
  });
});

describe("ringkasan yang diseberangkan ke browser", () => {
  it("membawa jumlah + NAMA pemeriksa, tanpa audit-trail per item", () => {
    // Inti penghematannya: catatan penuh menyimpan siapa + KAPAN untuk tiap
    // centang (±300 byte/film). Ringkasan cuma jumlah + nama unik (±25 byte).
    // Kalau suatu saat waktu ikut diseberangkan lagi, 229 KB mengalir ulang
    // tiap panel dibuka — masalah "panel admin loading lama" yang sudah dibayar.
    const hasil = ringkasQc({ a: LOLOS });
    expect(hasil).toEqual({ a: { n: 4, oleh: ["owner@contoh.id"] } });
    // Penjaga eksplisit: tidak boleh ada stempel waktu yang ikut menyeberang.
    expect(JSON.stringify(hasil)).not.toMatch(/\d{4}-\d{2}-\d{2}T/);
  });

  it("nama pemeriksa UNIK walau satu orang mencentang beberapa item", () => {
    const hasil = ringkasQc({ a: LOLOS });
    expect(hasil.a.oleh).toEqual(["owner@contoh.id"]);
  });

  it("film yang dikerjakan BEBERAPA admin membawa semuanya, urut item", () => {
    // Keadaan normal, bukan kelainan: satu orang memeriksa poster, yang lain
    // menonton filmnya. Keduanya harus terbaca — itu seluruh guna fitur ini.
    const hasil = ringkasQc({
      a: {
        centang: {
          judul: cap("budi@contoh.id"),
          poster: cap("siti@contoh.id"),
          film: cap("budi@contoh.id"),
        },
      },
    });
    expect(hasil.a).toEqual({ n: 3, oleh: ["budi@contoh.id", "siti@contoh.id"] });
  });

  it("kunci sampah tidak menyumbang nama pemeriksa", () => {
    const qc = {
      a: { centang: { ngawur: cap("hantu@contoh.id") } },
    } as unknown as PlaylyQcMap;
    expect(pemeriksaVideo("a", qc)).toEqual([]);
  });

  it("nama pendek dipotong di @, email aneh dipulangkan apa adanya", () => {
    expect(namaSingkatAdmin("mas.radenbagus89@gmail.com")).toBe("mas.radenbagus89");
    expect(namaSingkatAdmin("admin@dramaku.com")).toBe("admin");
    // Tanpa "@" tidak ada yang bisa dipotong — jangan memulangkan kosong,
    // karena nama kosong di daftar terbaca seperti "tidak ada yang memeriksa".
    expect(namaSingkatAdmin("tanpa-at")).toBe("tanpa-at");
    expect(namaSingkatAdmin("@kosong.com")).toBe("@kosong.com");
  });

  it("film tanpa centang TIDAK ikut dikirim — nol adalah bawaan", () => {
    const qc: PlaylyQcMap = { a: LOLOS, b: { centang: {} } };
    expect(Object.keys(ringkasQc(qc))).toEqual(["a"]);
  });

  it("peta kosong tetap kosong, bukan error", () => {
    expect(ringkasQc({})).toEqual({});
    expect(ringkasQc()).toEqual({});
  });
});

describe("rekap 'siapa memeriksa berapa film'", () => {
  const DAFTAR = [v("a"), v("b"), v("c"), v("d")];
  const ringkas = ringkasQc({
    a: LOLOS,
    b: { centang: { judul: cap("budi@contoh.id"), poster: cap("siti@contoh.id") } },
    c: { centang: { judul: cap("budi@contoh.id") } },
  });

  it("memisahkan film yang LOLOS dari yang masih dikerjakan", () => {
    const hasil = rekapPemeriksa(DAFTAR, ringkas);
    expect(hasil).toContainEqual({ email: "budi@contoh.id", lolos: 0, sebagian: 2 });
    expect(hasil).toContainEqual({ email: "siti@contoh.id", lolos: 0, sebagian: 1 });
    expect(hasil).toContainEqual({ email: "owner@contoh.id", lolos: 1, sebagian: 0 });
  });

  it("film yang dikerjakan BERDUA dihitung untuk KEDUA orangnya", () => {
    // Ini rekap KETERLIBATAN ("siapa menyentuh apa"), bukan pembagian jatah.
    // Jadi jumlah seluruh baris boleh melebihi jumlah film — dan itu benar.
    const hasil = rekapPemeriksa([v("b")], ringkas);
    expect(hasil.map((r) => r.email).sort()).toEqual([
      "budi@contoh.id",
      "siti@contoh.id",
    ]);
  });

  it("diurut terbanyak dulu, lalu abjad saat berimbang", () => {
    // Urutan yang berubah-ubah sendiri tiap muat ulang membuat orang mengira
    // angkanya ikut berubah.
    const hasil = rekapPemeriksa(DAFTAR, ringkas);
    expect(hasil[0].email).toBe("budi@contoh.id"); // 2 film
    expect(hasil.slice(1).map((r) => r.email)).toEqual([
      "owner@contoh.id",
      "siti@contoh.id",
    ]);
  });

  it("film tanpa catatan tidak menyumbang siapa pun", () => {
    expect(rekapPemeriksa([v("d")], ringkas)).toEqual([]);
    expect(rekapPemeriksa(DAFTAR, {})).toEqual([]);
  });

  it("catatan milik film yang sudah tidak ada diabaikan", () => {
    // Sama seperti hitungQc: peta bisa memuat film yang sudah hilang dari
    // Playly, dan angka yang lebih besar dari isi daftar terbaca seperti ada
    // pekerjaan tersembunyi yang tak bisa ditemukan.
    expect(rekapPemeriksa([v("a")], ringkasQc({ hantu: LOLOS }))).toEqual([]);
  });
});

describe("menilai status film", () => {
  it("nol centang = BELUM di-QC", () => {
    expect(statusQcVideo("x", {})).toBe("belum");
    expect(statusQcVideo("x")).toBe("belum");
    expect(sudahLolosQc("x", {})).toBe(false);
  });

  it("tiga dari empat = 'sebagian', BUKAN lolos", () => {
    const ringkas = ringkasQc({
      a: { centang: { judul: cap(), poster: cap(), film: cap() } },
    });
    expect(statusQcVideo("a", ringkas)).toBe("sebagian");
    expect(sudahLolosQc("a", ringkas)).toBe(false);
  });

  it("keempatnya = lolos", () => {
    const ringkas = ringkasQc({ a: LOLOS });
    expect(statusQcVideo("a", ringkas)).toBe("lolos");
    expect(sudahLolosQc("a", ringkas)).toBe(true);
  });

  it("angka di luar 0..4 TIDAK pernah dibaca sebagai lolos", () => {
    // Gagal-aman untuk dokumen rusak: 5, -1, atau NaN harus menahan filmnya,
    // bukan meloloskannya. Ditulis "harus genap empat", bukan "minimal empat".
    for (const aneh of [5, 9, -1, NaN]) {
      expect(
        sudahLolosQc("a", { a: { n: aneh, oleh: [] } }),
        String(aneh),
      ).toBe(false);
    }
    expect(statusDariJumlah(5)).toBe("sebagian");
    expect(statusDariJumlah(0)).toBe("belum");
    expect(statusDariJumlah(4)).toBe("lolos");
  });
});

describe("gerbang: memisahkan yang boleh tayang", () => {
  const ringkas = ringkasQc({
    b: LOLOS,
    c: { centang: { judul: cap() } },
  });

  it("hanya film yang lolos yang masuk 'tampil'", () => {
    const { tampil, ditahan } = pisahkanLolosQc([v("a"), v("b"), v("c")], ringkas);
    expect(tampil.map((x) => x.id)).toEqual(["b"]);
    expect(ditahan.map((x) => x.id)).toEqual(["a", "c"]);
  });

  it("ringkasan KOSONG menahan SEMUA — gagal-aman, bukan fail-open", () => {
    // Ini sisi yang benar untuk gagal. Peta kosong berarti "kita tidak tahu
    // film mana yang sudah diperiksa"; meloloskan film dalam ketidaktahuan
    // persis kebalikan dari tujuan fitur ini.
    const { tampil, ditahan } = pisahkanLolosQc([v("a"), v("b")], {});
    expect(tampil).toEqual([]);
    expect(ditahan).toHaveLength(2);
  });

  it("tidak mengubah daftar aslinya", () => {
    const asli = [v("a"), v("b")];
    pisahkanLolosQc(asli, ringkas);
    expect(asli.map((x) => x.id)).toEqual(["a", "b"]);
  });
});

describe("saringan & angka di panel", () => {
  const DAFTAR = [v("a"), v("b"), v("c"), v("d")];
  const ringkas = ringkasQc({
    b: LOLOS,
    c: { centang: { judul: cap(), poster: cap() } },
  });

  it("'belum' hanya yang nol centang", () => {
    expect(saringVideoQc(DAFTAR, ringkas, "belum").map((x) => x.id)).toEqual([
      "a",
      "d",
    ]);
  });

  it("'sebagian' hanya yang sedang dikerjakan", () => {
    expect(saringVideoQc(DAFTAR, ringkas, "sebagian").map((x) => x.id)).toEqual([
      "c",
    ]);
  });

  it("'lolos' hanya yang genap empat", () => {
    expect(saringVideoQc(DAFTAR, ringkas, "lolos").map((x) => x.id)).toEqual([
      "b",
    ]);
  });

  it("'semua' memulangkan salinan utuh", () => {
    const hasil = saringVideoQc(DAFTAR, ringkas, "semua");
    expect(hasil.map((x) => x.id)).toEqual(["a", "b", "c", "d"]);
    expect(hasil).not.toBe(DAFTAR);
  });

  it("angka tiap tombol berjumlah sama dengan isi daftar", () => {
    const n = hitungQc(DAFTAR, ringkas);
    expect(n).toEqual({ semua: 4, belum: 2, sebagian: 1, lolos: 1 });
    // Kalau ketiganya tidak berjumlah `semua`, ada film yang tidak muncul di
    // saringan mana pun — hilang dari daftar kerja tanpa ada yang tahu.
    expect(n.belum + n.sebagian + n.lolos).toBe(n.semua);
  });

  it("catatan QC milik film yang sudah tidak ada tidak menggelembungkan angka", () => {
    const n = hitungQc([v("a")], ringkasQc({ hantu: LOLOS }));
    expect(n.semua).toBe(1);
    expect(n.lolos).toBe(0);
    expect(n.belum).toBe(1);
  });
});

describe("mesin menolak centang yang mustahil benar", () => {
  const LENGKAP = {
    judul: "Film Contoh",
    poster: "https://m.media-amazon.com/images/contoh.jpg",
    berkasBelumSiap: false,
    bahasaSubtitle: ["id"],
  };

  it("semua boleh dicentang saat datanya lengkap", () => {
    for (const item of ITEM_QC) {
      expect(bolehDicentang(item, LENGKAP).boleh, item).toBe(true);
    }
  });

  it("judul kosong (termasuk cuma spasi) tidak bisa dicentang", () => {
    expect(bolehDicentang("judul", { ...LENGKAP, judul: "" }).boleh).toBe(false);
    expect(bolehDicentang("judul", { ...LENGKAP, judul: "   " }).boleh).toBe(false);
  });

  it("poster kosong tidak bisa dicentang, dan alasannya menyebut langkahnya", () => {
    const hasil = bolehDicentang("poster", { ...LENGKAP, poster: "" });
    expect(hasil.boleh).toBe(false);
    // Alasan yang cuma berbunyi "tidak valid" membuat admin mengklik berulang.
    expect(hasil.alasan).toMatch(/IMDb/i);
  });

  it("berkas yang Playly nyatakan hilang menutup centang 'film'", () => {
    const hasil = bolehDicentang("film", { ...LENGKAP, berkasBelumSiap: true });
    expect(hasil.boleh).toBe(false);
    expect(hasil.alasan).toMatch(/Playly/);
  });

  it("'film' tetap boleh dicentang saat berkasnya BELUM diperiksa", () => {
    // Disengaja: yang mencentang sedang menonton filmnya sendiri. Menutup
    // centang hanya karena pemeriksaan otomatis belum selesai akan menghentikan
    // pekerjaan QC tanpa alasan yang sah.
    const { berkasBelumSiap: _abaikan, ...tanpaInfo } = LENGKAP;
    expect(bolehDicentang("film", tanpaInfo).boleh).toBe(true);
  });

  it("tanpa satu pun subtitle, centang subtitle tertutup", () => {
    expect(
      bolehDicentang("subtitle", { ...LENGKAP, bahasaSubtitle: [] }).boleh,
    ).toBe(false);
    const { bahasaSubtitle: _abaikan, ...tanpaSub } = LENGKAP;
    expect(bolehDicentang("subtitle", tanpaSub).boleh).toBe(false);
  });

  it("item tak dikenal TIDAK PERNAH boleh dicentang", () => {
    expect(bolehDicentang("apa-saja" as never, LENGKAP).boleh).toBe(false);
  });
});

describe("saringan tahun", () => {
  describe("menormalkan tahun dari IMDb", () => {
    it("rentang serial disederhanakan ke tahun MULAI", () => {
      // ⚠️ IMDb memulangkan rentang untuk serial. Diukur di katalog produksi
      // 2026-12-14: 14 film memakai bentuk ini. Tanpa penormalan, "2026" dan
      // "2026–" jadi DUA pilihan terpisah di dropdown, dan admin yang memilih
      // salah satunya diam-diam kehilangan film yang sebenarnya setahun.
      expect(normalkanTahun("2024–2027")).toBe("2024");
      expect(normalkanTahun("2026–")).toBe("2026");
      expect(normalkanTahun("2023")).toBe("2023");
    });

    it("nilai kosong/aneh jadi string kosong, bukan 'NaN'", () => {
      for (const aneh of ["", "   ", "tidak diketahui", "20", undefined as never]) {
        expect(normalkanTahun(aneh), String(aneh)).toBe("");
      }
    });
  });

  describe("tahun dari judul — cadangan untuk film tanpa IMDb", () => {
    it("membaca angka dalam kurung di UJUNG judul", () => {
      expect(tahunDariJudul("Dead Howling (2026)")).toBe("2026");
      expect(tahunDariJudul("Under Paris (2024)  ")).toBe("2024");
    });

    it("🪤 angka di judul BUKAN tahun rilis — jangan dibaca", () => {
      // Aturan selonggar "empat angka di mana saja" akan membaca "Blade Runner
      // 2049" sebagai tahun 2049. Salahnya SENYAP: filmnya cuma pindah ke
      // kelompok tahun yang keliru, tanpa satu pun error.
      expect(tahunDariJudul("Blade Runner 2049")).toBe("");
      expect(tahunDariJudul("2012")).toBe("");
      expect(tahunDariJudul("Avengers 2019 Edition")).toBe("");
    });

    it("judul tanpa tahun memulangkan kosong", () => {
      expect(tahunDariJudul("Qodrat")).toBe("");
      expect(tahunDariJudul("")).toBe("");
    });
  });

  describe("daftar & penyaringan", () => {
    const DAFTAR = [v("a"), v("b"), v("c"), v("d")];
    const TAHUN = { a: "2026", b: "2025", c: "2026" }; // d sengaja tanpa tahun

    it("tahun diurut TERBARU dulu, dengan jumlahnya", () => {
      expect(hitungTahun(DAFTAR, TAHUN)).toEqual([
        { tahun: "2026", jumlah: 2 },
        { tahun: "2025", jumlah: 1 },
      ]);
    });

    it("film tanpa tahun tidak membuat baris sendiri di dropdown", () => {
      // Ia tetap terjangkau lewat "Semua tahun"; baris "(tanpa tahun)" lebih
      // sering menimbulkan pertanyaan daripada menyelesaikan pekerjaan.
      expect(hitungTahun(DAFTAR, TAHUN).map((t) => t.tahun)).not.toContain("");
    });

    it("menyaring hanya film pada tahun yang dipilih", () => {
      expect(saringVideoTahun(DAFTAR, TAHUN, "2026").map((x) => x.id)).toEqual(["a", "c"]);
      expect(saringVideoTahun(DAFTAR, TAHUN, "2025").map((x) => x.id)).toEqual(["b"]);
    });

    it("'semua tahun' memulangkan salinan utuh, termasuk yang tanpa tahun", () => {
      const hasil = saringVideoTahun(DAFTAR, TAHUN, TAHUN_SEMUA);
      expect(hasil.map((x) => x.id)).toEqual(["a", "b", "c", "d"]);
      expect(hasil).not.toBe(DAFTAR);
    });

    it("bekerja berdampingan dengan saringan status QC", () => {
      // Dua saringan dipakai bersama di panel; yang dijaga di sini: keduanya
      // MENYEMPIT, bukan saling menimpa.
      const ringkas = ringkasQc({ a: LOLOS, b: LOLOS });
      const tahun2026 = saringVideoTahun(DAFTAR, TAHUN, "2026");
      expect(saringVideoQc(tahun2026, ringkas, "lolos").map((x) => x.id)).toEqual(["a"]);
      expect(saringVideoQc(tahun2026, ringkas, "belum").map((x) => x.id)).toEqual(["c"]);
    });

    it("peta tahun kosong = tidak ada yang disaring keluar", () => {
      expect(hitungTahun(DAFTAR, {})).toEqual([]);
      expect(saringVideoTahun(DAFTAR, {}, TAHUN_SEMUA)).toHaveLength(4);
    });
  });
});

describe("penjaga di boundary API", () => {
  it("menerima persis keempat nama item yang sah", () => {
    for (const item of ITEM_QC) expect(adalahItemQc(item)).toBe(true);
  });

  it("menolak nama asing, angka, null, dan objek", () => {
    for (const asing of ["Judul", "poster ", "", null, undefined, 1, {}, []]) {
      expect(adalahItemQc(asing), String(asing)).toBe(false);
    }
  });
});

describe("daftar item & labelnya utuh", () => {
  it("empat item, persis yang diminta owner", () => {
    expect([...ITEM_QC]).toEqual(["judul", "poster", "film", "subtitle"]);
  });

  it("tiap item punya kalimat pernyataan yang bisa dibaca admin", () => {
    for (const item of ITEM_QC) {
      // Kalimatnya harus BERBENTUK PERNYATAAN, bukan sekadar nama field —
      // centang yang cuma berbunyi "Poster" gampang diklik tanpa dilihat.
      expect(PERNYATAAN_ITEM_QC[item].length, item).toBeGreaterThan(20);
    }
  });

  it("centang 'film' menanyakan IKLAN/WATERMARK, bukan cuma 'film yang benar'", () => {
    // ⭐ Owner 2026-12-14 menemukan "Under Paris" membawa iklan situs lain
    // ("Support MELONGMOVIE...") yang TERBAKAR di gambar videonya (hardsub) —
    // tidak ada kode di sisi kita yang bisa membuangnya, satu-satunya jalan
    // mengganti berkasnya di Playly.
    //
    // Kalimat lamanya cuma menanyakan "benar film ini atau bukan", dan menurut
    // pertanyaan itu film tersebut LOLOS: filmnya memang benar. Centang yang
    // pertanyaannya kurang lengkap akan meloloskan hal yang paling ingin
    // dicegah — dan itu tidak memunculkan error apa pun.
    expect(PERNYATAAN_ITEM_QC.film).toMatch(/iklan|watermark/i);
    // Yang lama tetap ditanyakan: dua-duanya harus ikut, bukan saling ganti.
    expect(PERNYATAAN_ITEM_QC.film).toMatch(/trailer|salah film/i);
  });

  it("label status memakai kata yang owner pakai sendiri", () => {
    expect(LABEL_STATUS_QC.belum).toBe("Belum di-QC");
    expect(LABEL_STATUS_QC.lolos).toBe("Sudah tayang");
  });
});
