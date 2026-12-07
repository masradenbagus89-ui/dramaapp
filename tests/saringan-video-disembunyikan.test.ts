// @vitest-environment jsdom
//
// Penjaga SARINGAN "DISEMBUNYIKAN" di panel admin video Playly.
//
// Permintaan owner 2026-12-07, disertai tangkapan layar: sembilan baris
// bercoret — video yang sudah di-hide — menumpuk di dalam saringan
// "Belum ada IMDb (76)". "bisa tidak video yang sudah di hide kamu filter jadi
// satu jadi filter belum ada IMDB tidak lagi muncul video yang sudah di hide".
//
// KENAPA PENJAGA INI ADA. Kerusakannya tidak pernah menimbulkan error: video
// yang salah tempat tetap tergambar rapi, dan admin baru sadar setelah
// menggulung puluhan baris. Dua arah yang dijaga:
//   1. Video tersembunyi TIDAK BOLEH muncul di saringan biasa — itu permintaan
//      owner, dan inilah yang membuat daftar pekerjaan bersih.
//   2. Video tersembunyi HARUS bisa ditemukan kembali di saringannya sendiri —
//      tanpa ini, menyembunyikan sebuah video berarti kehilangan jejaknya dan
//      admin tak punya jalan menampilkannya lagi.
//
// Yang ketiga, dan paling halus: ANGKA di dropdown wajib cocok dengan jumlah
// baris yang digambar. Angka yang menghitung video tersembunyi sementara
// daftarnya tidak menampilkannya adalah dua pernyataan yang sama-sama "benar"
// di layar yang sama — berkas panelnya sendiri sudah pernah kena persis itu.
import { describe, it, expect, afterEach, vi } from "vitest";
import { createElement, act } from "react";
import { createRoot, type Root } from "react-dom/client";
import PlaylyVisibilityManager from "../app/components/admin/PlaylyVisibilityManager";
import { pisahkanTersembunyi } from "../lib/saring-video-admin";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true;

const film = (n: number) => ({
  id: `v${n}`,
  // Angka dipatok 3 digit supaya "002" tidak ikut ketemu di dalam "020".
  title: `Film nomor ${String(n).padStart(3, "0")}`,
  durationSeconds: 120,
  durationLabel: "2:00",
  creator: "coklat",
  embedUrl: `https://playly.test/${n}/embed`,
  thumbnail: null,
});

let akar: Root | null = null;

/**
 * Pasang panel admin sungguhan di DOM.
 *
 * Dipasang BENAR-BENAR, bukan dibaca kodenya: yang diuji di sini adalah apa
 * yang dilihat admin di layar. Penjaga yang cuma mencocokkan teks kode akan
 * tetap hijau walau barisnya mendarat di daftar yang salah.
 */
async function pasangPanel(opsi: {
  jumlah: number;
  tersembunyi: string[];
  belumSiap?: string[];
}) {
  const wadah = document.createElement("div");
  document.body.appendChild(wadah);
  akar = createRoot(wadah);
  await act(async () => {
    akar!.render(
      createElement(PlaylyVisibilityManager, {
        videos: Array.from({ length: opsi.jumlah }, (_, i) => film(i + 1)),
        initialHidden: opsi.tersembunyi,
        belumSiapIds: opsi.belumSiap ?? [],
        fetchError: null,
        source: "mitra" as const,
        creators: ["coklat"],
      }),
    );
  });
  return {
    wadah,
    /** Pilih satu baris dropdown saringan menurut potongan tulisannya. */
    async pilihSaringan(teks: string) {
      const pilihan = [...wadah.querySelectorAll("option")].find((o) =>
        o.textContent?.includes(teks),
      );
      expect(pilihan, `pilihan "${teks}" tidak ada di dropdown`).toBeTruthy();
      const dropdown = pilihan!.closest("select")!;
      await act(async () => {
        dropdown.value = pilihan!.value;
        dropdown.dispatchEvent(new Event("change", { bubbles: true }));
      });
    },
    /** Teks baris-baris tabel yang sedang digambar. */
    isiTabel() {
      return wadah.querySelector("[data-daftar-video]")?.textContent ?? "";
    },
    /** Tulisan satu baris dropdown, mis. "Belum ada IMDb (3)". */
    labelPilihan(teks: string) {
      return (
        [...wadah.querySelectorAll("option")]
          .map((o) => o.textContent ?? "")
          .find((t) => t.includes(teks)) ?? ""
      );
    },
  };
}

afterEach(async () => {
  if (akar) {
    const a = akar;
    await act(async () => {
      a.unmount();
    });
    akar = null;
  }
  document.body.innerHTML = "";
  vi.unstubAllGlobals();
});

describe("Video yang disembunyikan keluar dari saringan biasa", () => {
  it('"Belum ada IMDb" tidak lagi memuat video yang sudah di-hide', async () => {
    // Inti permintaan owner. Tanpa ini, daftar pekerjaan admin tercampur
    // dengan judul yang memang sengaja dibuang.
    const p = await pasangPanel({ jumlah: 4, tersembunyi: ["v2"] });
    await p.pilihSaringan("Belum ada IMDb");

    const isi = p.isiTabel();
    expect(isi).toContain("Film nomor 001");
    expect(isi, "video yang di-hide masih muncul di daftar pekerjaan").
      not.toContain("Film nomor 002");
    expect(isi).toContain("Film nomor 003");
  });

  it("ANGKA di dropdown ikut turun, tidak lagi menghitung yang tersembunyi", async () => {
    // Jebakan yang sudah pernah terjadi di berkas panel ini: daftarnya betul
    // tapi angkanya dihitung dari daftar lain. Dua pernyataan yang sama-sama
    // "benar" di layar yang sama, dan tak ada yang memberi tahu mana yang
    // sedang dibaca.
    const p = await pasangPanel({ jumlah: 4, tersembunyi: ["v2"] });
    expect(p.labelPilihan("Belum ada IMDb")).toContain("(3)");
    expect(p.labelPilihan("Semua")).toContain("(3)");
  });

  it('muncul di saringannya sendiri, "Disembunyikan"', async () => {
    // Arah sebaliknya, dan sama pentingnya: kalau video tersembunyi tidak bisa
    // ditemukan lagi, menyembunyikannya sama dengan menghilangkannya — admin
    // kehilangan jalan untuk menampilkannya kembali.
    const p = await pasangPanel({ jumlah: 4, tersembunyi: ["v2"] });
    expect(p.labelPilihan("Disembunyikan")).toContain("(1)");

    await p.pilihSaringan("Disembunyikan");
    const isi = p.isiTabel();
    expect(isi).toContain("Film nomor 002");
    expect(isi).not.toContain("Film nomor 001");
  });

  it("tetap SATU tabel, bukan tabel kedua yang menumpuk", async () => {
    // Keputusan owner 2026-11-15 untuk daftar "Perlu dicek" ("jangan menumpuk
    // seperti itu") berlaku sama di sini.
    const p = await pasangPanel({ jumlah: 4, tersembunyi: ["v2"] });
    await p.pilihSaringan("Disembunyikan");
    expect(p.wadah.querySelectorAll("[data-daftar-video]")).toHaveLength(1);
  });

  it("video tersembunyi DAN belum siap hanya masuk ke Disembunyikan", async () => {
    // Keduanya bisa menumpuk. Menyembunyikan adalah keputusan sadar owner,
    // sedangkan "Perlu dicek" daftar pekerjaan yang masih harus dikerjakan —
    // jadi video begitu tidak boleh muncul dobel dan menambah pekerjaan semu.
    const p = await pasangPanel({
      jumlah: 4,
      tersembunyi: ["v2"],
      belumSiap: ["v2", "v3"],
    });
    expect(p.labelPilihan("Perlu dicek")).toContain("(1)");

    await p.pilihSaringan("Perlu dicek");
    const isi = p.isiTabel();
    expect(isi).toContain("Film nomor 003");
    expect(isi).not.toContain("Film nomor 002");
  });

  it("nol video tersembunyi → barisnya tidak ditawarkan sama sekali", async () => {
    // Pilihan yang selalu tampil tapi selalu nol melatih admin mengabaikannya.
    const p = await pasangPanel({ jumlah: 3, tersembunyi: [] });
    expect(p.labelPilihan("Disembunyikan")).toBe("");
  });
});

describe("Aturan pemisahannya sendiri", () => {
  it("memisah tanpa mengubah daftar aslinya", () => {
    // Daftar yang sama dipakai juga untuk menghitung angka di dropdown;
    // menyaring di tempat akan membuat angkanya ikut salah tanpa gejala.
    const asli = [{ id: "a" }, { id: "b" }, { id: "c" }];
    const hasil = pisahkanTersembunyi(asli, new Set(["b"]));
    expect(hasil.terlihat.map((v) => v.id)).toEqual(["a", "c"]);
    expect(hasil.tersembunyi.map((v) => v.id)).toEqual(["b"]);
    expect(asli.map((v) => v.id), "daftar asli ikut berubah").toEqual([
      "a",
      "b",
      "c",
    ]);
  });

  it("urutan aslinya dipertahankan di kedua kelompok", () => {
    const hasil = pisahkanTersembunyi(
      [{ id: "a" }, { id: "b" }, { id: "c" }, { id: "d" }],
      new Set(["a", "c"]),
    );
    expect(hasil.terlihat.map((v) => v.id)).toEqual(["b", "d"]);
    expect(hasil.tersembunyi.map((v) => v.id)).toEqual(["a", "c"]);
  });

  it("daftar sembunyi kosong → semuanya terlihat", () => {
    const hasil = pisahkanTersembunyi([{ id: "a" }, { id: "b" }], new Set());
    expect(hasil.terlihat).toHaveLength(2);
    expect(hasil.tersembunyi).toHaveLength(0);
  });
});
