// Penjaga jalur subtitle BERKUNCI (lib/subtitle-wyzie.ts).
//
// KENAPA PENTING: Wyzie merangkum 15 sumber, jadi alamat berkas yang ia
// pulangkan bisa menunjuk host MANA PUN. Daftar-host-boleh yang sempit
// mustahil disusun, sehingga satu-satunya pagar adalah pemeriksaan alamat yang
// sama dengan alamat ketikan admin: wajib https, dan tolak apa pun yang
// mengarah ke dalam jaringan server sendiri.
//
// Bentuk balasan Wyzie BELUM pernah dilihat utuh (endpointnya menolak tanpa
// kunci, dan kuncinya milik owner), jadi pembacanya harus GAGAL-AMAN: bentuk
// tak dikenal menghasilkan daftar kosong, bukan tebakan.
import { describe, it, expect } from "vitest";
import {
  adaKunciWyzie,
  bacaBalasanWyzie,
  bacaPenolakanWyzie,
  headerWyzie,
  kunciWyzie,
  pilihWyzie,
  urlCariWyzie,
  WYZIE_BASE,
} from "../lib/subtitle-wyzie";

describe("urlCariWyzie", () => {
  it("menambahkan awalan tt kalau belum ada", () => {
    const u = new URL(urlCariWyzie("5433140", "id", "KUNCI"));
    expect(u.searchParams.get("id")).toBe("tt5433140");
    expect(u.searchParams.get("language")).toBe("id");
    expect(u.searchParams.get("key")).toBe("KUNCI");
  });

  it("tidak menggandakan awalan tt", () => {
    const u = new URL(urlCariWyzie("tt5433140", "id", "K"));
    expect(u.searchParams.get("id")).toBe("tt5433140");
  });

  it("menerima BEBERAPA bahasa dalam satu pencarian, urutannya dipertahankan", () => {
    // Ongkos pencarian tetap 1 permintaan walau bahasanya tiga — inilah
    // penghematannya. Urutan penting: bahasa yang diminta harus paling depan
    // supaya kalau penyedia cuma menghormati yang pertama, hasilnya tetap
    // benar, bukan bahasa lain yang salah label.
    const u = new URL(urlCariWyzie("tt1", ["zh", "id", "en"], "K"));
    expect(u.searchParams.get("language")).toBe("zh,id,en");
  });

  it("membuang bahasa kembar & spasi (kembar = sumber dihitung dua kali, nol manfaat)", () => {
    const u = new URL(urlCariWyzie("tt1", [" ID ", "id", "", "en"], "K"));
    expect(u.searchParams.get("language")).toBe("id,en");
  });
});

describe("bacaBalasanWyzie — pagar alamat", () => {
  const baris = (o: Record<string, unknown>) => ({
    language: "id",
    format: "srt",
    source: "opensubtitles",
    ...o,
  });

  it("menerima baris yang alamatnya https publik", () => {
    const h = bacaBalasanWyzie([baris({ url: "https://cdn.contoh.com/a.srt" })]);
    expect(h).toHaveLength(1);
    expect(h[0].alamat).toBe("https://cdn.contoh.com/a.srt");
    expect(h[0].sumber).toBe("opensubtitles");
  });

  it("mengenali beberapa nama field alamat yang lazim", () => {
    for (const k of ["url", "link", "download", "file", "src", "subtitle", "href"]) {
      const h = bacaBalasanWyzie([baris({ [k]: "https://cdn.contoh.com/a.srt" })]);
      expect(h, `field ${k} tidak terbaca`).toHaveLength(1);
    }
  });

  it("MENOLAK alamat yang mengarah ke jaringan server sendiri (anti-SSRF)", () => {
    for (const jahat of [
      "https://127.0.0.1/a.srt",
      "https://localhost/a.srt",
      "https://169.254.169.254/latest/meta-data/",
      "https://10.1.2.3/a.srt",
      "https://192.168.0.5/a.srt",
      "http://cdn.contoh.com/a.srt", // http polos
    ]) {
      expect(bacaBalasanWyzie([baris({ url: jahat })]), jahat).toEqual([]);
    }
  });

  it("membuang format yang pemutar tak bisa pakai", () => {
    expect(bacaBalasanWyzie([baris({ format: "ass", url: "https://c.com/a.ass" })])).toEqual([]);
  });

  it("GAGAL-AMAN untuk bentuk yang tak dikenali — kosong, bukan tebakan", () => {
    expect(bacaBalasanWyzie(null)).toEqual([]);
    expect(bacaBalasanWyzie({ hasil: [] })).toEqual([]);
    expect(bacaBalasanWyzie([null, "teks", 42])).toEqual([]);
    // Ada barisnya, tapi tak satu pun field alamat yang dikenali.
    expect(bacaBalasanWyzie([baris({ sesuatu: "https://c.com/a.srt" })])).toEqual([]);
  });
});

describe("pilihWyzie — bahasa disaring ULANG di sisi kita", () => {
  const s = (lang: string) => ({ lang, format: "srt", alamat: "https://c.com/a.srt", sumber: "x" });

  it("memilih bahasa yang diminta", () => {
    expect(pilihWyzie([s("en"), s("id")], "id")?.lang).toBe("id");
  });

  it("menerima varian berimbuhan (id-ID)", () => {
    expect(pilihWyzie([s("id-id")], "id")?.lang).toBe("id-id");
  });

  it("TIDAK memulangkan bahasa lain kalau yang diminta tak ada", () => {
    // Kalau ini longgar, subtitle Inggris tersimpan berlabel Indonesia dan
    // penonton memilih Indonesia lalu mendapat teks Inggris — tanpa error.
    expect(pilihWyzie([s("en"), s("zh")], "id")).toBeNull();
  });

  it("baris TANPA label bahasa DIBUANG, bukan dipakai untuk bahasa apa pun", () => {
    // Diperketat 2026-12-09. Versi lama menerimanya, dengan anggapan penyedia
    // sudah menyaring di sisinya. Anggapan itu runtuh sejak satu pencarian
    // meminta BEBERAPA bahasa sekaligus: balasannya memang bercampur, jadi
    // baris tanpa label bisa dipasang sebagai bahasa APA PUN yang ditanyakan.
    expect(pilihWyzie([s("")], "id")).toBeNull();
    expect(pilihWyzie([s("")], "en")).toBeNull();
    // Yang berlabel benar tetap dipilih walau ada baris tanpa label di depannya.
    expect(pilihWyzie([s(""), s("id")], "id")?.lang).toBe("id");
  });
});

describe("kunci dari env", () => {
  it("mengenali kunci yang terpasang", () => {
    expect(adaKunciWyzie({ WYZIE_API_KEY: "abc" })).toBe(true);
    expect(kunciWyzie({ WYZIE_API_KEY: "  abc  " })).toBe("abc");
  });

  it("env kosong / spasi dianggap TIDAK terpasang", () => {
    expect(adaKunciWyzie({})).toBe(false);
    expect(adaKunciWyzie({ WYZIE_API_KEY: "   " })).toBe(false);
  });
});

describe("WYZIE_BASE — alamat yang MELAYANI, bukan yang mengalihkan", () => {
  it("memakai sub.wyzie.io, bukan sub.wyzie.ru", () => {
    // Diukur 2026-12-09: `.ru` membalas 301 ke `.io`. Jawabannya tetap benar,
    // tapi tiap pencarian jadi dua perjalanan jaringan — untuk 786 film itu 786
    // perjalanan sia-sia. Tes ini merah kalau alamatnya dikembalikan ke `.ru`.
    expect(WYZIE_BASE).toBe("https://sub.wyzie.io");
    expect(urlCariWyzie("tt1", "id", "K")).toContain("https://sub.wyzie.io/search?");
    expect(urlCariWyzie("tt1", "id", "K")).not.toContain("wyzie.ru");
  });
});

describe("headerWyzie — menjelaskan diri supaya kunci tidak ditahan", () => {
  it("mengirim User-Agent bernama + Referer situs sendiri", () => {
    const h = headerWyzie("https://layarindo.online");
    expect(h["User-Agent"]).toContain("Layarindo");
    expect(h["User-Agent"]).toContain("layarindo.online");
    expect(h.Referer).toBe("https://layarindo.online/");
    expect(h.Accept).toBe("application/json");
  });

  it("tidak menggandakan garis miring di ujung", () => {
    expect(headerWyzie("https://a.test///").Referer).toBe("https://a.test/");
  });
});

describe("bacaPenolakanWyzie — satu angka, sebab yang berbeda-beda", () => {
  // KENAPA SEKSI INI PENTING: 2026-12-08 satu sesi penuh habis untuk menebak
  // arti "429". Penjaga di bawah mengunci bahwa tiap sebab punya LANGKAH
  // PERBAIKAN sendiri, bukan satu pesan seragam.
  it("429 ber-reset_at = jatah harian, dan waktunya dibawa keluar", () => {
    const p = bacaPenolakanWyzie(429, {
      code: 429,
      message: "Daily request limit reached",
      reset_at: "2026-12-10T00:00:00Z",
    });
    expect(p?.sebab).toBe("jatah-harian");
    expect(p?.kembaliPada).toBe("2026-12-10T00:00:00Z");
    expect(p?.pesan).toContain("1.000");
    expect(p?.pesan).toContain("07.00 WIB");
  });

  it("429 bertulisan daily TANPA reset_at tetap dibaca jatah harian", () => {
    expect(bacaPenolakanWyzie(429, { message: "Daily request limit reached" })?.sebab).toBe(
      "jatah-harian",
    );
  });

  it("429 biasa = terlalu sering, dan pesannya BERBEDA dari jatah harian", () => {
    const rapat = bacaPenolakanWyzie(429, { message: "Too many requests" });
    const harian = bacaPenolakanWyzie(429, { reset_at: "2026-12-10T00:00:00Z" });
    expect(rapat?.sebab).toBe("terlalu-sering");
    // Inti perbaikannya: dua keadaan ini menuntut tindakan berbeda, jadi
    // pesannya TIDAK BOLEH sama. Kalau kelak disatukan, tes ini merah.
    expect(rapat?.pesan).not.toBe(harian?.pesan);
    expect(rapat?.pesan).toContain("KECEPATAN");
  });

  it("403 'Key on hold' menunjuk cara memulihkannya", () => {
    const p = bacaPenolakanWyzie(403, { code: 403, message: "Key on hold" });
    expect(p?.sebab).toBe("kunci-ditahan");
    expect(p?.pesan).toContain("sub.wyzie.io/verify");
  });

  it("403 kunci tidak sah dibedakan dari kunci yang dibatasi", () => {
    expect(bacaPenolakanWyzie(403, { message: "Invalid API key" })?.sebab).toBe("kunci-salah");
    expect(
      bacaPenolakanWyzie(403, { message: "Request not allowed for this key" })?.sebab,
    ).toBe("kunci-dibatasi");
  });

  it("401 = kunci TIDAK terkirim, dibedakan dari 403 kunci salah", () => {
    // Langkah perbaikannya berbeda: 401 = env-nya kosong/tak terbaca server,
    // 403 = isinya yang salah. Satu pesan untuk keduanya menyuruh admin
    // memeriksa hal yang keliru.
    const p = bacaPenolakanWyzie(401, { code: 401, message: "API key required" });
    expect(p?.sebab).toBe("kunci-hilang");
    expect(p?.pesan).toContain("WYZIE_API_KEY");
    expect(p?.pesan).not.toBe(bacaPenolakanWyzie(403, { message: "Invalid API key" })?.pesan);
  });

  it("403 'free plan' = sumber berbayar, BUKAN tuduhan kunci tidak sah", () => {
    // Tanpa cabang ini pesannya menuduh kuncinya rusak, dan admin mencari
    // masalah di tempat yang salah padahal kuncinya baik-baik saja.
    const p = bacaPenolakanWyzie(403, {
      code: 403,
      message: "Provider not available on free plan",
    });
    expect(p?.sebab).toBe("sumber-berbayar");
    expect(p?.pesan).toContain("charlie");
    expect(p?.pesan).not.toMatch(/tidak sah/);
  });

  it("404 BUKAN urusan fungsi ini — ia jawaban sah, ditangani pemanggil", () => {
    // Tabel galat resmi: 404 = "No subtitles found". Kalau suatu saat ia
    // dipetakan jadi penolakan di sini, film tanpa subtitle akan kembali
    // terbaca sebagai kerusakan.
    expect(bacaPenolakanWyzie(404, { code: 404, message: "No subtitles found" })).toBeNull();
  });

  it("402 = saldo berbayar habis, bukan jatah harian", () => {
    const p = bacaPenolakanWyzie(402, { message: "Balance used up" });
    expect(p?.sebab).toBe("saldo-habis");
    expect(p?.pesan).toContain("topup");
  });

  it("status lain BUKAN penolakan yang dikenali -> null, bukan menebak", () => {
    expect(bacaPenolakanWyzie(500, { message: "boom" })).toBeNull();
    expect(bacaPenolakanWyzie(404, null)).toBeNull();
    // Body yang bukan objek tidak boleh membuatnya melempar.
    expect(bacaPenolakanWyzie(429, "bukan objek")?.sebab).toBe("terlalu-sering");
  });

  it("tiap pesan MENYEBUT NAMA penyedianya", () => {
    // Pesan lama cuma berkata "layanan subtitle", padahal ada DUA jalur —
    // dan justru itu yang membuat laporan kegagalan tak bisa didiagnosa.
    const semua = [
      bacaPenolakanWyzie(429, { reset_at: "2026-12-10T00:00:00Z" }),
      bacaPenolakanWyzie(429, { message: "slow down" }),
      bacaPenolakanWyzie(403, { message: "Key on hold" }),
      bacaPenolakanWyzie(403, { message: "Invalid API key" }),
      bacaPenolakanWyzie(403, { message: "Request not allowed for this key" }),
      bacaPenolakanWyzie(402, {}),
    ];
    for (const p of semua) expect(p?.pesan).toMatch(/Wyzie/);
  });
});
