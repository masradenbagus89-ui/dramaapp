// @vitest-environment jsdom
//
// Penjaga ALASAN BERHENTI di panel "Isi otomatis semua film".
//
// KENAPA ADA (bug 2026-12-09, ketemu dari tangkapan layar owner): isi massal
// berhenti dan layar cuma menulis "1 / 722 film · 0 terisi · 1 gagal · selesai"
// — TANPA satu kata pun tentang sebabnya. Owner tak punya jalan untuk tahu
// apakah itu kerusakan atau hal biasa.
//
// Tiga sebabnya, dan ketiganya dijaga di sini:
//  1. Alasannya disimpan ke state `pesan`, yang HANYA digambar di dalam kartu
//     film yang sedang dibuka — jadi pesannya benar, tersimpan, dan tak
//     pernah terlihat.
//  2. Saat berhenti, `setLaporan` dilewati oleh `break`, sehingga film yang
//     memicu berhentinya tidak masuk daftar "lihat daftarnya" — satu-satunya
//     tempat yang memuat pesan mentah penyedia berikut angka statusnya.
//  3. Baris kemajuan tidak menyebut BAHASA, padahal angkanya beku sejak
//     pekerjaan dimulai sementara baris "siap diisi" ikut dropdown sekarang.
//     Keduanya lalu terbaca saling bertentangan padahal dua-duanya benar.
//
// ⚠️ Semuanya kerusakan SENYAP: tak satu pun memunculkan error.
import { describe, it, expect, vi, afterEach } from "vitest";
import { createElement, act } from "react";
import { createRoot, type Root } from "react-dom/client";
import PlaylySubtitleManager, {
  type InfoImdbSubtitle,
} from "../app/components/admin/PlaylySubtitleManager";
import type { PlaylyVideo } from "../lib/playly";

const PESAN_KUOTA =
  "Jatah harian kunci Wyzie sudah habis (paket gratis = 1.000 permintaan per hari UTC).";

const film = (n: number): PlaylyVideo =>
  ({
    id: `v${n}`,
    title: `Film ${n}`,
    durationSeconds: 120,
    durationLabel: "2:00",
    creator: "coklat",
    embedUrl: `https://playly.test/${n}/embed`,
    thumbnail: null,
  }) as PlaylyVideo;

const imdbSemua = (jumlah: number): Record<string, InfoImdbSubtitle> => {
  const out: Record<string, InfoImdbSubtitle> = {};
  for (let n = 1; n <= jumlah; n++) {
    out[`v${n}`] = { imdbId: `tt${1000000 + n}`, title: `Film ${n}`, year: "2026" };
  }
  return out;
};

/** Balasan endpoint massal yang BERHENTI karena penyedia menolak. */
function balasanBerhenti() {
  return new Response(
    JSON.stringify({
      ok: true,
      hasil: [
        {
          videoId: "v1",
          judul: "Film 1",
          status: "gagal",
          keterangan: "Wyzie membalas 500 saat pencarian.",
        },
      ],
      kuotaHabis: true,
      pesanKuota: PESAN_KUOTA,
      pakaiKunci: true,
    }),
    { status: 200, headers: { "Content-Type": "application/json" } },
  );
}

afterEach(() => vi.restoreAllMocks());

/** Pasang panel, tekan "Isi otomatis semua", pulangkan wadah + akarnya. */
async function jalankan(jumlah = 3) {
  vi.stubGlobal("fetch", async () => balasanBerhenti());

  const wadah = document.createElement("div");
  document.body.appendChild(wadah);
  const akar: Root = createRoot(wadah);
  await act(async () => {
    akar.render(
      createElement(PlaylySubtitleManager, {
        videos: Array.from({ length: jumlah }, (_, i) => film(i + 1)),
        initialIndeks: {},
        imdb: imdbSemua(jumlah),
      }),
    );
  });

  const tombol = [...wadah.querySelectorAll("button")].find((b) =>
    b.textContent?.includes("Isi otomatis semua"),
  );
  expect(tombol, "tombol isi massal tidak ketemu").toBeTruthy();
  await act(async () => {
    tombol!.click();
  });

  return { wadah, akar };
}

const bersihkan = async (wadah: HTMLElement, akar: Root) => {
  await act(async () => akar.unmount());
  wadah.remove();
};

describe("panel isi massal menjelaskan KENAPA ia berhenti", () => {
  it("alasan berhenti tampil TANPA perlu membuka kartu film", async () => {
    const { wadah, akar } = await jalankan();

    // Nol kartu film dibuka — justru itu keadaan yang dulu menyembunyikan
    // pesannya.
    expect(wadah.textContent).toContain(PESAN_KUOTA);

    await bersihkan(wadah, akar);
  });

  it("film yang memicu berhentinya MASUK daftar, lengkap dengan pesan mentahnya", async () => {
    const { wadah, akar } = await jalankan();

    // Angka statusnya (500) cuma ada di sini; ringkasan "Sebab paling sering"
    // sengaja menggantinya dengan N supaya pesan sejenis mengelompok.
    expect(wadah.textContent).toContain("Wyzie membalas 500 saat pencarian.");
    expect(wadah.textContent).toContain("Film 1");

    await bersihkan(wadah, akar);
  });

  it("baris kemajuan MENYEBUT bahasanya", async () => {
    const { wadah, akar } = await jalankan();

    expect(wadah.textContent).toContain("1 / 3 film");
    // Tanpa label ini, angka beku "1 / 3" terbaca bertentangan dengan baris
    // "siap diisi" yang ikut dropdown sekarang.
    expect(wadah.textContent).toMatch(/1 \/ 3 film\s*\(Indonesia\)/);

    await bersihkan(wadah, akar);
  });

  it("ganti bahasa SESUDAH berjalan: angka lama tetap berlabel bahasa lamanya", async () => {
    const { wadah, akar } = await jalankan();

    const dropdown = [...wadah.querySelectorAll("select")].find((s) =>
      [...s.options].some((o) => o.textContent?.includes("Mandarin")),
    );
    expect(dropdown, "dropdown bahasa tidak ketemu").toBeTruthy();
    const opsi = [...dropdown!.options].find((o) => o.textContent?.includes("Mandarin"))!;
    await act(async () => {
      dropdown!.value = opsi.value;
      dropdown!.dispatchEvent(new Event("change", { bubbles: true }));
    });

    // Hasil lama TETAP berlabel Indonesia — bukan ikut berganti jadi Mandarin
    // dan membuat laporan yang sudah lewat jadi berbohong.
    expect(wadah.textContent).toMatch(/1 \/ 3 film\s*\(Indonesia\)/);
    // Sementara baris "siap diisi" ikut pilihan yang SEKARANG.
    expect(wadah.textContent).toContain("Untuk bahasa Mandarin");

    await bersihkan(wadah, akar);
  });
});
