// Penjaga aturan subtitle film Playly (lib/playly-subtitle.ts).
//
// Dua hal di berkas itu rusak SENYAP kalau salah, jadi dikunci di sini:
//   1. koma vs titik pada milidetik — browser membuang baris yang salah tanda
//      tanpa satu pun error, subtitle cuma "tidak muncul";
//   2. pagar alamat anti-SSRF — kalau longgar, server kita bisa dipancing
//      menembak alamat di dalam jaringannya sendiri, dan itu tak terlihat
//      dari layar mana pun.
import { describe, it, expect } from "vitest";
import {
  bahasaFilm,
  normalkanIndeksSubtitle,
  ringkasSubtitle,
  BATAS_GESER_DETIK,
  BATAS_SUBTITLE_BYTE,
  geserWaktu,
  keVtt,
  periksaAlamatSubtitle,
  siapkanSubtitle,
} from "../lib/playly-subtitle";

const SRT = "1\n00:00:01,000 --> 00:00:04,000\nHalo dunia\n\n2\n00:00:05,500 --> 00:00:08,250\nBaris kedua";

describe("keVtt — ubah SRT jadi VTT", () => {
  it("menukar koma milidetik jadi titik", () => {
    const h = keVtt(SRT);
    expect(h.ok).toBe(true);
    if (!h.ok) return;
    expect(h.nilai).toContain("00:00:01.000 --> 00:00:04.000");
    expect(h.nilai).toContain("00:00:05.500 --> 00:00:08.250");
    // Diuji-balik: TIDAK boleh ada koma tersisa di baris waktu.
    expect(h.nilai).not.toMatch(/\d{2}:\d{2}:\d{2},\d/);
  });

  it("menambahkan header WEBVTT kalau belum ada", () => {
    const h = keVtt(SRT);
    expect(h.ok && h.nilai.startsWith("WEBVTT")).toBe(true);
  });

  it("tidak menambah header dua kali untuk berkas yang sudah VTT", () => {
    const h = keVtt("WEBVTT\n\n00:00:01.000 --> 00:00:02.000\nSudah vtt");
    expect(h.ok).toBe(true);
    if (!h.ok) return;
    expect(h.nilai.match(/WEBVTT/g)?.length).toBe(1);
  });

  it("membuang BOM supaya WEBVTT tetap di posisi pertama", () => {
    const h = keVtt("﻿" + SRT);
    expect(h.ok && h.nilai.startsWith("WEBVTT")).toBe(true);
  });

  it("menyamakan akhir baris CRLF dari berkas Windows", () => {
    const h = keVtt(SRT.replace(/\n/g, "\r\n"));
    expect(h.ok).toBe(true);
    if (!h.ok) return;
    expect(h.nilai).not.toContain("\r");
  });

  it("menolak isi yang bukan subtitle, dengan alasan yang bisa dibaca orang awam", () => {
    const h = keVtt("ini cuma tulisan biasa tanpa waktu");
    expect(h.ok).toBe(false);
    if (h.ok) return;
    expect(h.error).toMatch(/tidak dikenali sebagai subtitle/i);
  });

  it("tidak rusak oleh teks subtitle yang mengandung $& (pola pengganti regex)", () => {
    // Diuji-balik atas jebakan nyata: String.replace dengan pengganti berupa
    // TEKS akan menafsirkan $& sebagai "sisipkan yang barusan cocok".
    const h = keVtt("1\n00:00:01,000 --> 00:00:02,000\nHarga $5 & $& diskon");
    expect(h.ok).toBe(true);
    if (!h.ok) return;
    expect(h.nilai).toContain("Harga $5 & $& diskon");
  });
});

describe("geserWaktu — betulkan subtitle yang tidak sinkron", () => {
  const vtt = keVtt(SRT);

  it("memajukan seluruh baris sekian detik", () => {
    if (!vtt.ok) throw new Error("persiapan gagal");
    const g = geserWaktu(vtt.nilai, 2);
    expect(g).toContain("00:00:03.000 --> 00:00:06.000");
    expect(g).toContain("00:00:07.500 --> 00:00:10.250");
  });

  it("tidak pernah menghasilkan waktu negatif saat dimundurkan melewati nol", () => {
    if (!vtt.ok) throw new Error("persiapan gagal");
    const g = geserWaktu(vtt.nilai, -10);
    // Dicari pola ANGKA negatif, bukan tanda minus apa pun: panah "-->" di tiap
    // baris waktu juga memakai minus, jadi melarang "-" mentah akan selalu
    // gagal walau kodenya benar.
    expect(g).not.toMatch(/-\d{2}:\d{2}/);
    expect(g).toContain("00:00:00.000");
  });

  it("mengembalikan isi apa adanya kalau geser 0", () => {
    if (!vtt.ok) throw new Error("persiapan gagal");
    expect(geserWaktu(vtt.nilai, 0)).toBe(vtt.nilai);
  });
});

describe("periksaAlamatSubtitle — pagar anti-SSRF", () => {
  it("menerima alamat https biasa", () => {
    expect(periksaAlamatSubtitle("https://contoh.com/film.srt").ok).toBe(true);
  });

  it("menolak http polos", () => {
    const h = periksaAlamatSubtitle("http://contoh.com/film.srt");
    expect(h.ok).toBe(false);
  });

  for (const jahat of [
    "https://localhost/x.srt",
    "https://127.0.0.1/x.srt",
    "https://169.254.169.254/latest/meta-data/",
    "https://10.0.0.5/x.srt",
    "https://192.168.1.1/x.srt",
    "https://172.16.0.9/x.srt",
    "https://mesin.internal/x.srt",
    "https://printer.local/x.srt",
  ]) {
    it(`menolak alamat ke dalam jaringan sendiri: ${jahat}`, () => {
      expect(periksaAlamatSubtitle(jahat).ok).toBe(false);
    });
  }

  it("menolak teks yang bukan tautan", () => {
    expect(periksaAlamatSubtitle("film.srt").ok).toBe(false);
  });
});

describe("siapkanSubtitle — pagar gabungan sebelum disimpan", () => {
  const dasar = { sumber: "tempel" as const, sekarang: "2026-12-07T00:00:00.000Z" };

  it("meloloskan kiriman yang wajar", () => {
    const h = siapkanSubtitle({ ...dasar, lang: "ID", isi: SRT });
    expect(h.ok).toBe(true);
    if (!h.ok) return;
    expect(h.nilai.lang).toBe("id"); // dikecilkan hurufnya
    expect(h.nilai.vtt).toContain("WEBVTT");
  });

  it("menolak kode bahasa ngawur", () => {
    expect(siapkanSubtitle({ ...dasar, lang: "bahasa indonesia", isi: SRT }).ok).toBe(false);
  });

  it("menolak berkas yang melewati batas ukuran", () => {
    const besar = SRT + "\n" + "a".repeat(BATAS_SUBTITLE_BYTE);
    const h = siapkanSubtitle({ ...dasar, lang: "id", isi: besar });
    expect(h.ok).toBe(false);
    if (h.ok) return;
    expect(h.error).toMatch(/terlalu besar/i);
  });

  it("menolak geser waktu di luar batas", () => {
    const h = siapkanSubtitle({ ...dasar, lang: "id", isi: SRT, geserDetik: BATAS_GESER_DETIK + 1 });
    expect(h.ok).toBe(false);
  });

  it("menghitung ukuran dalam BYTE, bukan jumlah huruf", () => {
    // Diuji-balik: aksara Mandarin 3 byte per huruf. Kalau dihitung per huruf,
    // berkas ini lolos padahal byte-nya sudah melewati batas.
    const perHurufLolos = "我".repeat(Math.floor(BATAS_SUBTITLE_BYTE / 2));
    const h = siapkanSubtitle({ ...dasar, lang: "zh", isi: SRT + "\n" + perHurufLolos });
    expect(h.ok).toBe(false);
  });
});

describe("indeks banyak bahasa — penjaga bug 2026-12-08", () => {
  // Owner melapor: "tadi saya juga sudah buat subtitle bahasa indonesia lalu
  // saya tambah mandarin kenapa yang keluar cuma 1 bahasa". Penyimpanan lama
  // menaruh SATU subtitle per film, jadi bahasa kedua MENIMPA yang pertama —
  // tanpa error, tanpa peringatan, dan subtitle yang sudah diisi HILANG.
  const info = (lang: string) => ({
    lang,
    bytes: 1000,
    geserDetik: 0,
    sumber: "tempel" as const,
    alamat: "",
    diperbaruiPada: "2026-12-08T00:00:00.000Z",
  });

  it("membaca bentuk LAMA (satu bahasa langsung di bawah videoId)", () => {
    // Data yang terlanjur tersimpan sebelum perbaikan harus TETAP terbaca —
    // kalau tidak, subtitle yang sudah diisi owner terbaca "belum ada".
    const hasil = normalkanIndeksSubtitle({ vid1: info("id") });
    expect(hasil).toEqual({ vid1: { id: info("id") } });
  });

  it("membaca bentuk BARU (peta per bahasa)", () => {
    const hasil = normalkanIndeksSubtitle({
      vid1: { id: info("id"), zh: info("zh") },
    });
    expect(Object.keys(hasil.vid1).sort()).toEqual(["id", "zh"]);
  });

  it("dua bahasa dalam satu film tidak saling menghapus", () => {
    const hasil = normalkanIndeksSubtitle({ vid1: { id: info("id"), zh: info("zh") } });
    expect(bahasaFilm(hasil, "vid1")).toEqual(["id", "zh"]);
  });

  it("membuang kode bahasa yang tidak masuk akal", () => {
    const hasil = normalkanIndeksSubtitle({
      vid1: { id: info("id"), "bukan-bahasa": info("x") },
    });
    expect(bahasaFilm(hasil, "vid1")).toEqual(["id"]);
  });

  it("film tanpa entri memulangkan daftar kosong, bukan error", () => {
    expect(bahasaFilm({}, "tidak-ada")).toEqual([]);
  });

  it("tahan terhadap isi cacat", () => {
    expect(normalkanIndeksSubtitle(null)).toEqual({});
    expect(normalkanIndeksSubtitle({ vid1: null, vid2: "teks" })).toEqual({});
  });

  it("ringkasSubtitle menghitung ukuran dari isi VTT-nya", () => {
    const r = ringkasSubtitle({
      lang: "id",
      vtt: "WEBVTT\n\nhalo",
      geserDetik: 1.5,
      sumber: "cari",
      alamat: "",
      diperbaruiPada: "2026-12-08T00:00:00.000Z",
    });
    expect(r.bytes).toBe(Buffer.byteLength("WEBVTT\n\nhalo", "utf-8"));
    expect(r.geserDetik).toBe(1.5);
    expect(r.lang).toBe("id");
  });
});
