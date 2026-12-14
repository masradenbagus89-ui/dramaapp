// @vitest-environment jsdom
//
// Penjaga PAGINASI tabel link download (owner 2026-12-14: "bagian filter ini
// lama loadingnya").
//
// ⭐ KENAPA ADA, dan kenapa penjaganya penting: keluhannya muncul di panel QC,
// tapi sebabnya di SINI. Tabel ini dulu merender SELURUH katalog sekaligus —
// diukur di Chrome 2026-12-14: 488 film x 11 kolom berisi kotak isian =
// **21.212 elemen**, yaitu **76% dari seluruh halaman admin** (28.087 elemen).
//
// Yang membuatnya mahal bukan tabelnya sendiri, melainkan bahwa panel ini IKUT
// DIMUAT walau admin sedang membuka panel lain: panel yang tidak dibuka
// disembunyikan, bukan dilepas (PlaylyBagianAktif). Jadi admin yang cuma ingin
// meng-QC tetap membayar 21 ribu elemen tabel link download.
//
// 🪤 Yang dijaga di sini TIDAK memunculkan error kalau rusak. Tabel yang
// kembali merender semua film tetap "berfungsi" — cuma halamannya pelan, dan
// pelan itu akan dilaporkan sebagai keluhan di bagian yang SALAH lagi.
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { createElement as h, act } from "react";
import { createRoot, type Root } from "react-dom/client";
import PlaylyUnduhanTabel from "../app/components/admin/PlaylyUnduhanTabel";
import type { PlaylyVideo } from "../lib/playly";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const anyGlobal = globalThis as any;
anyGlobal.IS_REACT_ACT_ENVIRONMENT = true;

/** Katalog seukuran produksi — 488 film, angka nyata saat keluhan masuk. */
const VIDEOS: PlaylyVideo[] = Array.from({ length: 488 }, (_, i) => ({
  id: String(1790000000000 + i),
  title: `Film Uji ${i}`,
  durationSeconds: 120,
  durationLabel: "2:00",
  creator: "ayy",
  embedUrl: `https://contoh.invalid/${i}`,
  thumbnail: null,
}));

const DOMAIN = { google: [], telegram: [], cast: [], mega: [], sendcm: [] };

let container: HTMLDivElement;
let root: Root;

beforeEach(() => {
  container = document.createElement("div");
  document.body.appendChild(container);
  root = createRoot(container);
});

afterEach(() => {
  act(() => root.unmount());
  container.remove();
  vi.restoreAllMocks();
});

async function pasang() {
  await act(async () => {
    root.render(
      h(PlaylyUnduhanTabel, {
        videos: VIDEOS,
        links: [],
        domain: DOMAIN,
        onTersimpan: () => {},
      }),
    );
  });
}

const barisTabel = () => container.querySelectorAll("tbody tr").length;

describe("tabel link download tidak lagi merender seluruh katalog", () => {
  it("hanya menggambar satu halaman, bukan 488 baris", async () => {
    await pasang();
    const baris = barisTabel();
    expect(baris).toBeGreaterThan(0);
    expect(
      baris,
      `tabel menggambar ${baris} baris dari ${VIDEOS.length} film — paginasinya lepas, ` +
        `dan halaman admin kembali berat untuk SEMUA panel`,
    ).toBeLessThanOrEqual(50);
  });

  it("jumlah kotak isian ikut turun drastis", async () => {
    await pasang();
    // 11 kolom per baris, 10 di antaranya kotak link. 488 film = 4.880 kotak.
    const kotak = container.querySelectorAll("tbody input").length;
    expect(kotak).toBeLessThanOrEqual(50 * 10);
    expect(kotak).toBeLessThan(1000);
  });

  it("paginasinya benar-benar tergambar, bukan cuma memotong diam-diam", async () => {
    // Memotong tanpa menyediakan cara ke halaman berikutnya = film di halaman
    // 2 ke atas menjadi mustahil dijangkau. Itu lebih buruk dari lambat.
    await pasang();
    expect(container.textContent).toContain("Baris:");
  });

  it("'Tabel cepat (semua film)' tetap bisa menampilkan semua lewat pilihan baris", async () => {
    // Paginasi TIDAK boleh menghilangkan guna mode ini. Pilihan 500 harus ada,
    // supaya admin yang memang ingin melihat seluruh katalog tetap bisa.
    await pasang();
    const pilihan = [...container.querySelectorAll("option")].map((o) => o.textContent);
    expect(pilihan).toContain("500");
  });

  it("menaikkan baris per halaman benar-benar menambah baris yang tergambar", async () => {
    await pasang();
    const sebelum = barisTabel();
    const select = [...container.querySelectorAll("select")].find((s) =>
      [...s.options].some((o) => o.textContent === "500"),
    );
    expect(select, "pemilih baris per halaman tidak ketemu").toBeTruthy();
    await act(async () => {
      select!.value = "500";
      select!.dispatchEvent(new Event("change", { bubbles: true }));
    });
    expect(barisTabel()).toBeGreaterThan(sebelum);
    expect(barisTabel()).toBe(VIDEOS.length);
  });
});
