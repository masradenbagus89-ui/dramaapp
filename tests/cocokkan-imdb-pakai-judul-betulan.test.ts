// @vitest-environment jsdom
//
// Penjaga: PENCARIAN IMDb memakai judul yang SUDAH DIBETULKAN admin
// (owner 2026-12-14, menyusul fitur edit judul hari yang sama).
//
// KENAPA ADA: judul mitra yang berantakan ("Stolen Girl (2025)") justru
// penyebab tersering pencocokan IMDb nihil, dan membetulkan judul adalah
// satu-satunya cara admin menolong mesin. Kalau pencariannya tetap memakai
// judul lama, kerja membetulkan itu TIDAK BERBUAH apa-apa — dan tidak ada satu
// pun error yang memberi tahu: hasilnya cuma tetap nihil, persis seperti
// sebelum dibetulkan.
//
// Diuji dengan MENJALANKAN panelnya, bukan membaca berkas sumber: yang
// dibuktikan di sini adalah alamat yang benar-benar dipanggil saat tombol
// ditekan, dan itu tidak kelihatan dari sumbernya.
import { describe, it, expect, afterEach, vi } from "vitest";
import { createElement, act } from "react";
import { createRoot, type Root } from "react-dom/client";
import type { PlaylyVideo } from "../lib/playly";

const { default: PlaylyCocokkanSemua } = await import(
  "../app/components/admin/PlaylyCocokkanSemua"
);

const film = (id: string, title: string) =>
  ({
    id,
    title,
    durationLabel: "1:30:00",
    creator: "coklat",
    embedUrl: `https://contoh.test/e/${id}`,
    thumbnail: "",
  }) as unknown as PlaylyVideo;

/**
 * Jalankan panel lalu tekan tombol pencarian. Memulangkan daftar alamat yang
 * dipanggil — itulah bukti judul mana yang benar-benar dicari.
 */
async function alamatYangDipanggil(
  videos: PlaylyVideo[],
  metaManual: Record<string, { judul?: string }>,
): Promise<string[]> {
  const dipanggil: string[] = [];
  vi.stubGlobal("fetch", async (url: string) => {
    dipanggil.push(String(url));
    return {
      ok: true,
      status: 200,
      json: async () => ({ kandidat: [] }),
    } as unknown as Response;
  });

  const wadah = document.createElement("div");
  document.body.appendChild(wadah);
  const akar: Root = createRoot(wadah);
  await act(async () => {
    akar.render(
      createElement(PlaylyCocokkanSemua, {
        videos,
        imdb: {},
        metaManual,
        onPerbarui: () => {},
      }),
    );
  });

  const tombol = [...wadah.querySelectorAll("button")].find((b) =>
    b.textContent?.includes("Cocokkan semua"),
  );
  expect(tombol, "tombol Cocokkan semua tidak ada").toBeTruthy();
  await act(async () => {
    tombol!.click();
  });

  await act(async () => {
    akar.unmount();
  });
  wadah.remove();
  return dipanggil;
}

describe("Cocokkan semua ke IMDb", () => {
  it("mencari memakai judul BETULAN, bukan judul mitra yang berantakan", async () => {
    const dipanggil = await alamatYangDipanggil(
      [film("v1", "Stolen Girl (2025)")],
      { v1: { judul: "The Stolen Girl" } },
    );

    const cari = dipanggil.join(" ");
    expect(cari, "judul betulan tidak dipakai mencari").toContain(
      encodeURIComponent("The Stolen Girl"),
    );
    expect(cari, "judul mitra masih dipakai mencari").not.toContain(
      encodeURIComponent("Stolen Girl (2025)"),
    );
  });

  it("video yang belum dibetulkan tetap dicari dengan judul mitra", async () => {
    // Fitur ini menambah jalan, bukan menggantinya: katalog yang belum
    // disentuh admin harus berperilaku persis seperti sebelum hari ini.
    const dipanggil = await alamatYangDipanggil([film("v1", "Mercy (2026)")], {});
    expect(dipanggil.join(" ")).toContain(encodeURIComponent("Mercy"));
  });
});

afterEach(() => {
  vi.unstubAllGlobals();
  document.body.innerHTML = "";
});
