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
import { jelaskanGagal } from "../app/components/admin/PlaylyQcKartu";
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

// ===========================================================================
// MENEMUKAN jejaknya — owner 2026-12-12: "agar kita bisa tahu film ini di QC
// oleh siapa dimana kita bisa ceknya karena di QC film belum ada".
//
// Datanya memang sudah ada; yang tidak ada adalah JALAN MENUJUNYA. Saringan
// bawaan "Belum di-QC" menyembunyikan tiap film yang sudah punya catatan, jadi
// panel terbaca seolah nol orang pernah mengerjakan apa pun. Menjelaskannya
// dengan kalimat "ganti saringannya" sudah dicoba dua kali dan tidak terpakai.
// ===========================================================================
describe("jalan menuju 'siapa yang meng-QC' ada di layar, bukan di penjelasan", () => {
  it("rekap per admin tampil TANPA mengganti saringan apa pun", async () => {
    // Inti perbaikannya: jawabannya terlihat begitu panel dibuka, pada
    // saringan BAWAAN — bukan sesudah admin menebak harus mengklik apa.
    await pasang();
    const teks = container.textContent ?? "";
    expect(teks).toContain("Diperiksa oleh:");
    expect(teks).toContain("mas.radenbagus89");
    expect(teks).toContain("admin");
    // Angkanya ikut: 1 film lolos + 1 masih jalan untuk mas.radenbagus89.
    expect(teks).toMatch(/1 lolos/);
  });

  it("mengklik angka 'sudah lolos QC' membuka daftar film yang lolos", async () => {
    await pasang();
    // Sebelum diklik, film yang lolos memang tidak terlihat.
    expect(container.textContent).not.toContain("Film Sudah Lolos");

    const tombol = [...container.querySelectorAll("button")].find((b) =>
      b.textContent?.includes("sudah lolos QC"),
    );
    expect(tombol, "angka ringkasan bukan tombol").toBeTruthy();
    await act(async () => {
      tombol!.dispatchEvent(new MouseEvent("click", { bubbles: true }));
    });
    expect(container.textContent).toContain("Film Sudah Lolos");
    expect(container.textContent).toContain("diloloskan mas.radenbagus89");
  });

  it("mengklik nama admin menyaring ke film yang ia sentuh", async () => {
    await pasang();
    const tombol = [...container.querySelectorAll("button")].find((b) =>
      b.textContent?.startsWith("admin "),
    );
    expect(tombol, "nama admin bukan tombol").toBeTruthy();
    await act(async () => {
      tombol!.dispatchEvent(new MouseEvent("click", { bubbles: true }));
    });
    // "admin@dramaku.com" hanya menyentuh film b.
    expect(container.textContent).toContain("Film Dikerjakan Berdua");
    expect(container.textContent).not.toContain("Film Belum Disentuh");
  });

  it("angka tidak jadi tombol saat belum ada satu pun yang lolos", async () => {
    // Tombol yang membuka daftar KOSONG cuma membuat orang mengira panelnya
    // rusak. Lebih jujur: tidak bisa diklik sama sekali.
    await act(async () => {
      root.render(
        h(PlaylyQcManager, { videos: VIDEOS, awalQc: {}, gerbangAktif: true }),
      );
    });
    const tombol = [...container.querySelectorAll("button")].find((b) =>
      b.textContent?.includes("sudah lolos QC"),
    );
    expect(tombol).toBeUndefined();
    expect(container.textContent).toContain("0 dari 3 film sudah lolos QC");
  });
});

// ===========================================================================
// PESAN GAGAL — owner 2026-12-12 mengirim tangkapan layar berisi "Failed to
// fetch" dan bertanya "ini apa maksudnya". Pertanyaan itu sendiri sudah
// membuktikan pesannya gagal sebagai pesan (AGENTS.md §1.7).
// ===========================================================================
describe("kegagalan dijelaskan dalam bahasa yang bisa ditindak", () => {
  it("fetch yang TIDAK SAMPAI ke server tidak lagi berbunyi 'Failed to fetch'", () => {
    // Inilah yang owner lihat. TypeError = permintaannya tak pernah sampai.
    const pesan = jelaskanGagal(new TypeError("Failed to fetch"), "cadangan");
    expect(pesan).not.toContain("Failed to fetch");
    expect(pesan).toMatch(/terputus|tidak sampai/i);
    // Wajib menyebut LANGKAH, bukan cuma mengabarkan kerusakan.
    expect(pesan).toMatch(/coba lagi/i);
  });

  it("nama error browser lain ikut tertangani — yang dicocokkan JENISnya", () => {
    // Chrome "Failed to fetch", Firefox "NetworkError...", Safari "Load
    // failed". Menerjemahkan dari TEKS pasti meleset di salah satunya.
    for (const teks of ["Failed to fetch", "NetworkError when attempting to fetch resource.", "Load failed"]) {
      expect(jelaskanGagal(new TypeError(teks), "cadangan")).toMatch(/terputus/i);
    }
  });

  it("kehabisan waktu dibedakan dari sambungan putus", () => {
    const timeout = new DOMException("The operation timed out.", "TimeoutError");
    expect(jelaskanGagal(timeout, "cadangan")).toMatch(/lama menjawab/i);
  });

  it("pesan dari SERVER KITA diteruskan apa adanya", () => {
    // Pesan server sudah berbahasa Indonesia dan sudah menyebut langkahnya —
    // menimpanya dengan kalimat umum membuang keterangan yang berguna.
    const dariServer = new Error("Film tidak ada di katalog.");
    expect(jelaskanGagal(dariServer, "cadangan")).toBe("Film tidak ada di katalog.");
  });

  it("balasan HTML tidak lagi bocor sebagai 'Unexpected token' ke layar", () => {
    // Inilah tangkapan layar KEDUA dari owner: `Unexpected token '<',
    // "<!DOCTYPE "... is not valid JSON`. Terjadi saat Railway membangun ulang
    // dan gerbangnya membalas halaman HTML, bukan data.
    const dariJsonParse = new SyntaxError(
      `Unexpected token '<', "<!DOCTYPE "... is not valid JSON`,
    );
    const pesan = jelaskanGagal(dariJsonParse, "cadangan");
    expect(pesan).not.toContain("Unexpected token");
    expect(pesan).not.toContain("DOCTYPE");
    expect(pesan).toMatch(/dinyalakan ulang/i);
    expect(pesan).toMatch(/coba lagi/i);
  });

  it("error tanpa pesan jatuh ke kalimat cadangan, bukan string kosong", () => {
    // Kotak merah yang KOSONG lebih membingungkan daripada pesan apa pun.
    expect(jelaskanGagal(new Error(""), "Data film tidak terbaca.")).toBe(
      "Data film tidak terbaca.",
    );
    expect(jelaskanGagal(null, "Data film tidak terbaca.")).toBe(
      "Data film tidak terbaca.",
    );
    expect(jelaskanGagal("teks mentah", "Data film tidak terbaca.")).toBe(
      "Data film tidak terbaca.",
    );
  });
});
