// @vitest-environment jsdom
//
// Penjaga PENGATUR KECEPATAN di pemutar kartu QC (owner 2026-12-12: "kamu
// tambahkan tombol dipercepat").
//
// KENAPA PERLU DIJAGA: centang "Film" menuntut filmnya benar-benar diputar,
// tapi yang dinilai cuma "yang keluar benar film ini" — pertanyaan sedetik,
// bukan 1 jam 40 menit. Kalau pengaturnya diam-diam berhenti bekerja, tak ada
// error apa pun: filmnya tetap jalan, cuma pelan, dan pemeriksaan 800 film
// jadi mustahil diselesaikan siapa pun.
//
// 🪤 Jebakan utamanya: `playbackRate` milik ELEMEN video, dan elemen baru
// selalu lahir di 1×. Tanpa pemasangan ulang, membuka film berikutnya kembali
// ke kecepatan normal SEMENTARA TOMBOLNYA MASIH MENYALA "4×" — layar berbohong
// tentang apa yang sedang terjadi.
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { createElement as h, act } from "react";
import { createRoot, type Root } from "react-dom/client";
import PlaylyQcKartu from "../app/components/admin/PlaylyQcKartu";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const anyGlobal = globalThis as any;
anyGlobal.IS_REACT_ACT_ENVIRONMENT = true;

const FAKTA = {
  ok: true,
  fakta: {
    judul: "Brothers Under Fire (2026)",
    poster: "https://m.media-amazon.com/images/contoh.jpg",
    tahun: "2026",
    kreator: "ayy",
    bahasaSubtitle: ["en", "id"],
    berkasBelumSiap: false,
  },
  centang: {},
  status: "belum",
  lolosPada: null,
  lolosOleh: null,
  diubahOleh: null,
  diubahPada: null,
};

let container: HTMLDivElement;
let root: Root;

beforeEach(() => {
  // Tiruan jaringan: fakta film + alamat video. Keduanya jalur BACA.
  vi.stubGlobal(
    "fetch",
    vi.fn(async (url: string) => {
      if (String(url).includes("/api/admin/playly/qc")) {
        return new Response(JSON.stringify(FAKTA), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        });
      }
      return new Response(
        JSON.stringify({ ok: true, videoUrl: "https://contoh.invalid/film.mp4" }),
        { status: 200, headers: { "Content-Type": "application/json" } },
      );
    }),
  );
  container = document.createElement("div");
  document.body.appendChild(container);
  root = createRoot(container);
});

afterEach(() => {
  act(() => root.unmount());
  container.remove();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

async function bukaKartu(videoId = "123") {
  await act(async () => {
    root.render(
      h(PlaylyQcKartu, { videoId, onTutup: () => {}, onRingkas: () => {} }),
    );
  });
}

/** Klik tombol "Putar filmnya" supaya elemen <video> benar-benar tergambar. */
async function putar() {
  const tombol = [...container.querySelectorAll("button")].find((b) =>
    b.textContent?.includes("Putar filmnya"),
  );
  expect(tombol, "tombol Putar filmnya tidak ada").toBeTruthy();
  await act(async () => {
    tombol!.dispatchEvent(new MouseEvent("click", { bubbles: true }));
  });
}

const tombolKecepatan = (label: string) =>
  [...container.querySelectorAll("button")].find((b) => b.textContent === label);

describe("pengatur kecepatan pemutar QC", () => {
  it("tidak tergambar sebelum filmnya diputar", async () => {
    await bukaKartu();
    // Sebelum ada video, pengatur kecepatan tidak punya apa pun untuk diatur —
    // menampilkannya cuma membuat tombol yang diklik lalu tidak terjadi apa-apa.
    expect(container.textContent).not.toContain("Kecepatan:");
  });

  it("muncul begitu videonya siap, dengan 1× sebagai bawaan", async () => {
    await bukaKartu();
    await putar();
    expect(container.textContent).toContain("Kecepatan:");
    expect(tombolKecepatan("1×")?.getAttribute("aria-pressed")).toBe("true");
    expect(tombolKecepatan("4×")?.getAttribute("aria-pressed")).toBe("false");
  });

  it("mengklik 2× BENAR-BENAR mengubah kecepatan elemen videonya", async () => {
    // Yang diuji bukan tombolnya menyala — itu bagian yang gampang. Yang mahal
    // kalau salah: tombol menyala tapi filmnya tetap berjalan 1×.
    await bukaKartu();
    await putar();
    await act(async () => {
      tombolKecepatan("2×")!.dispatchEvent(new MouseEvent("click", { bubbles: true }));
    });
    const video = container.querySelector("video") as HTMLVideoElement;
    expect(video.playbackRate).toBe(2);
    expect(tombolKecepatan("2×")?.getAttribute("aria-pressed")).toBe("true");
    expect(tombolKecepatan("1×")?.getAttribute("aria-pressed")).toBe("false");
  });

  it("koma desimal Indonesia dipakai di label, bukan titik", async () => {
    await bukaKartu();
    await putar();
    expect(tombolKecepatan("1,5×"), "label 1,5× tidak ketemu").toBeTruthy();
    expect(tombolKecepatan("1.5×"), "masih memakai titik desimal").toBeFalsy();
  });

  it("berhenti di 4× — di atas itu browser membisukan suara", async () => {
    // Salah satu centang QC menilai subtitle cocok dengan SUARANYA. Kecepatan
    // yang mematikan alat ukurnya sendiri bukan kecepatan yang berguna.
    await bukaKartu();
    await putar();
    expect(tombolKecepatan("8×")).toBeFalsy();
    expect(tombolKecepatan("16×")).toBeFalsy();
    expect(tombolKecepatan("4×")).toBeTruthy();
  });

  it("🪤 server membalas HALAMAN HTML → pesan Indonesia, bukan 'Unexpected token'", async () => {
    // Tangkapan layar KEDUA dari owner. Saat Railway membangun ulang,
    // gerbangnya membalas halaman HTML. Kode lama memanggil r.json() apa
    // adanya, jadi pesan mesin `Unexpected token '<', "<!DOCTYPE "...` bocor
    // utuh ke layar admin.
    //
    // Diuji lewat JALUR LENGKAP (klik tombol -> fetch -> layar), bukan cuma
    // memanggil penerjemahnya: yang gampang terlupa justru pemasangannya.
    vi.stubGlobal(
      "fetch",
      vi.fn(async (url: string) => {
        if (String(url).includes("/api/admin/playly/qc")) {
          return new Response(JSON.stringify(FAKTA), {
            status: 200,
            headers: { "Content-Type": "application/json" },
          });
        }
        // Halaman error gateway: status 200 pun tetap HTML.
        return new Response("<!DOCTYPE html><html><body>Bad Gateway</body></html>", {
          status: 502,
          headers: { "Content-Type": "text/html; charset=utf-8" },
        });
      }),
    );

    await bukaKartu();
    await putar();

    const teks = container.textContent ?? "";
    expect(teks).not.toContain("Unexpected token");
    expect(teks).not.toContain("DOCTYPE");
    expect(teks).toMatch(/dinyalakan ulang/i);
  });

  it("🪤 kecepatan DIPASANG ULANG saat video siap, bukan ikut hilang", async () => {
    // Inti jebakannya. `playbackRate` milik elemen; elemen baru mulai di 1×.
    // Tanpa pemasangan ulang di onLoadedMetadata, tombol menyala "2×"
    // sementara filmnya berjalan 1× — layar berbohong tanpa satu pun error.
    await bukaKartu();
    await putar();
    await act(async () => {
      tombolKecepatan("2×")!.dispatchEvent(new MouseEvent("click", { bubbles: true }));
    });

    const video = container.querySelector("video") as HTMLVideoElement;
    // Tiru elemen yang baru lahir: kembalikan ke bawaan, lalu picu peristiwa
    // "metadata siap" seperti yang dilakukan browser sungguhan.
    video.playbackRate = 1;
    await act(async () => {
      video.dispatchEvent(new Event("loadedmetadata"));
    });

    expect(video.playbackRate, "kecepatan tidak dipasang ulang").toBe(2);
  });
});
