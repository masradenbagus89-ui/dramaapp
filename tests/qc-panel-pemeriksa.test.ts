// @vitest-environment jsdom
//
// Penjaga TAMPILNYA NAMA PEMERIKSA di panel QC (owner 2026-12-12: "bisa kamu
// masukan juga admin siapa yang melakukan qc di film tersebut agar tidak
// terjadi saling menyalahkan").
//
// ⚠️ Kenapa panelnya BENAR-BENAR DIJALANKAN (createRoot + act), bukan dibaca
// sebagai teks: nama pemeriksa hanya muncul pada film yang statusnya "sebagian"
// atau "lolos", sedangkan saringan BAWAAN panel ini "Belum di-QC". Jadi
// pemeriksaan yang cuma membaca HTML render pertama akan selalu NIHIL — dan
// nihil itu terbaca seperti "fiturnya tidak jalan", padahal daftarnya memang
// sedang menyaring film yang lain. Menggantinya menuntut saringannya benar-
// benar diklik.
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { createElement as h, act } from "react";
import { createRoot, type Root } from "react-dom/client";
import PlaylyQcManager from "../app/components/admin/PlaylyQcManager";
import type { RingkasQc } from "../lib/qc-video";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const anyGlobal = globalThis as any;
anyGlobal.IS_REACT_ACT_ENVIRONMENT = true;

const VIDEOS = [
  { id: "a", title: "Film Belum Disentuh", creator: "ayy" },
  { id: "b", title: "Film Dikerjakan Berdua", creator: "ayy" },
  { id: "c", title: "Film Sudah Lolos", creator: "coklat" },
];

const QC: RingkasQc = {
  b: { n: 2, oleh: ["admin@dramaku.com", "mas.radenbagus89@gmail.com"] },
  c: { n: 4, oleh: ["mas.radenbagus89@gmail.com"] },
};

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

async function pasang(gerbangAktif = true) {
  await act(async () => {
    root.render(
      h(PlaylyQcManager, { videos: VIDEOS, awalQc: QC, gerbangAktif }),
    );
  });
}

/** Ganti saringan lewat dropdown-nya, seperti admin melakukannya. */
async function pilihSaringan(nilai: string) {
  const select = container.querySelector("select") as HTMLSelectElement;
  await act(async () => {
    select.value = nilai;
    select.dispatchEvent(new Event("change", { bubbles: true }));
  });
}

describe("nama admin yang memeriksa tampil di daftar", () => {
  it("saringan BAWAAN cuma menampilkan film yang belum disentuh", async () => {
    await pasang();
    const teks = container.textContent ?? "";
    expect(teks).toContain("Film Belum Disentuh");
    // Dua film lain memang disaring keluar — ini yang bikin pemeriksaan
    // berbasis HTML render pertama selalu nihil.
    expect(teks).not.toContain("Film Dikerjakan Berdua");
    expect(teks).not.toContain("Film Sudah Lolos");
  });

  it("film yang dikerjakan BERDUA menyebut KEDUA namanya", async () => {
    await pasang();
    await pilihSaringan("sebagian");
    const teks = container.textContent ?? "";
    expect(teks).toContain("Film Dikerjakan Berdua");
    // Nama pendek (sebelum @) yang tampil, supaya baris tidak kepanjangan.
    expect(teks).toContain("dikerjakan admin, mas.radenbagus89");
  });

  it("email PENUH tetap bisa dibaca lewat tooltip", async () => {
    // Nama pendek saja tidak cukup: dua admin berawalan sama mustahil
    // dibedakan, dan itu persis kebalikan dari tujuan fitur ini.
    await pasang();
    await pilihSaringan("sebagian");
    const judul = [...container.querySelectorAll("[title]")].map((e) =>
      e.getAttribute("title"),
    );
    expect(judul).toContain("admin@dramaku.com, mas.radenbagus89@gmail.com");
  });

  it("film yang LOLOS berbunyi 'diloloskan', bukan 'dikerjakan'", async () => {
    // Bedanya bukan gaya bahasa: "diloloskan" menyatakan siapa yang
    // BERTANGGUNG JAWAB film ini tayang — pertanyaan yang muncul saat ada
    // yang salah. "dikerjakan" cuma menyatakan pekerjaan masih berjalan.
    await pasang();
    await pilihSaringan("lolos");
    const teks = container.textContent ?? "";
    expect(teks).toContain("Film Sudah Lolos");
    expect(teks).toContain("diloloskan mas.radenbagus89");
    expect(teks).not.toContain("dikerjakan mas.radenbagus89");
  });

  it("film yang belum disentuh TIDAK menyebut nama siapa pun", async () => {
    // Menyebut nama pada film yang belum diperiksa = menuduh orang atas
    // pekerjaan yang tidak pernah ia lakukan.
    await pasang();
    const baris = [...container.querySelectorAll("li")].find((li) =>
      li.textContent?.includes("Film Belum Disentuh"),
    );
    expect(baris?.textContent).not.toMatch(/dikerjakan|diloloskan/);
  });

  it("angka ringkasan menghitung yang lolos saja", async () => {
    await pasang();
    expect(container.textContent).toContain("1 dari 3 film sudah lolos QC");
  });

  it("peringatan gerbang menyebut berapa film yang ditahan", async () => {
    await pasang(true);
    expect(container.textContent).toContain("2 film yang belum lolos");
  });

  it("gerbang mati: kalimatnya berubah, tidak lagi mengaku menahan", async () => {
    await pasang(false);
    const teks = container.textContent ?? "";
    expect(teks).toContain("Gerbang sedang");
    expect(teks).not.toContain("tidak terlihat oleh penonton");
  });
});
