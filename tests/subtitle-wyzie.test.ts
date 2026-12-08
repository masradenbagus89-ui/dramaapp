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
  kunciWyzie,
  pilihWyzie,
  urlCariWyzie,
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
