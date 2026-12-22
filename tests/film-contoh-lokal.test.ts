// Penjaga FILM CONTOH LOCALHOST (lib/film-contoh-lokal.ts).
//
// Kerusakan yang ditakutkan di sini SENYAP & berbahaya: film "[Contoh]" yang
// tampil di situs asli, atau tersalin ke cadangan katalog di DB produksi
// (localhost memakai Supabase yang sama). Keduanya tak membuat error apa pun.
import { afterEach, describe, expect, it, vi } from "vitest";
import { readFileSync } from "node:fs";
import DAFTAR from "../lib/film-contoh-lokal.json";
import { cariFilmContoh, denganFilmContoh, filmContohAktif } from "../lib/film-contoh-lokal";

const baca = (f: string) => readFileSync(f, "utf-8");
const kodeSaja = (f: string) => baca(f).replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, "");

afterEach(() => vi.unstubAllEnvs());

describe("pagar ganda", () => {
  it("MATI di produksi walau FILM_CONTOH_LOKAL=1 ikut terpasang", () => {
    expect(filmContohAktif({ NODE_ENV: "production", FILM_CONTOH_LOKAL: "1" } as never)).toBe(false);
  });

  it("mati di `next dev` biasa — harus dinyalakan dengan sadar", () => {
    expect(filmContohAktif({ NODE_ENV: "development" } as never)).toBe(false);
    expect(filmContohAktif({ NODE_ENV: "development", FILM_CONTOH_LOKAL: "true" } as never)).toBe(false);
  });

  it("hidup hanya bila dev + FILM_CONTOH_LOKAL=1", () => {
    expect(filmContohAktif({ NODE_ENV: "development", FILM_CONTOH_LOKAL: "1" } as never)).toBe(true);
  });

  it("mode mati: daftar dikembalikan UTUH & id contoh tak dikenali", () => {
    vi.stubEnv("FILM_CONTOH_LOKAL", "");
    const asli = [{ id: "x" }] as never[];
    expect(denganFilmContoh(asli)).toBe(asli);
    expect(cariFilmContoh(DAFTAR[0].id)).toBeNull();
  });
});

describe("mode hidup", () => {
  it("film contoh di depan, tanpa ganda, berjudul [Contoh]", () => {
    vi.stubEnv("FILM_CONTOH_LOKAL", "1");
    const hasil = denganFilmContoh([{ id: "film-asli" }] as never[]);
    expect(hasil.map((v) => v.id)).toEqual([...DAFTAR.map((f) => f.id), "film-asli"]);
    for (const f of hasil.slice(0, DAFTAR.length)) expect(f.title.startsWith("[Contoh]")).toBe(true);
    expect(denganFilmContoh(hasil)).toHaveLength(hasil.length);
  });

  it("id lolos pola id video yang dipakai route & Nonton Bareng", () => {
    for (const f of DAFTAR) expect(f.id).toMatch(/^[A-Za-z0-9_-]{1,64}$/);
  });
});

describe("tak pernah sampai ke DB produksi / Playly", () => {
  it("hanya `videos` yang diberi film contoh — `semua` (yang disalin ke DB) tidak", () => {
    const kode = kodeSaja("lib/playly-gabungan.ts");
    expect(kode).toContain("return { ...hasil, videos: denganFilmContoh(hasil.videos) };");
    expect(kode).not.toMatch(/semua:\s*denganFilmContoh/);
    // Hanya SATU pemakaian: versi ber-cache untuk halaman. Gerbang pemutar
    // (tanpa cache) yang juga menyalin cadangan tidak disentuh.
    expect(kode.match(/denganFilmContoh\(/g)).toHaveLength(1);
  });

  it("route pemutar melayani film contoh SEBELUM menyalin cadangan & bertanya ke Playly", () => {
    const kode = kodeSaja("app/api/playly/video/route.ts");
    const contoh = kode.indexOf("cariFilmContoh(id)");
    expect(contoh).toBeGreaterThan(-1);
    expect(contoh).toBeLessThan(kode.indexOf("setPlaylyCadangan("));
    expect(contoh).toBeLessThan(kode.indexOf("ambilBerkasVideoPlayly("));
  });

  it("berkas video contoh tidak ikut repo", () => {
    expect(baca(".gitignore")).toMatch(/^public\/film-contoh\/$/m);
  });
});
