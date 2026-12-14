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
import { readFileSync } from "node:fs";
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

  it("subtitle BENAR-BENAR dipasang ke pemutar, bukan cuma didaftar namanya", async () => {
    // ⭐ Inti perbaikan 2026-12-14. Kartu ini dulu cuma menulis "Subtitle
    // terpasang: Inggris, Indonesia, Tionghoa" — daftar nama yang membuktikan
    // berkasnya ADA, bukan teksnya COCOK. Owner mencentang "subtitle-nya jalan,
    // bahasanya cocok", lalu menemukan sub Indonesia tidak cocok sesudah film
    // tayang. Daftar nama TIDAK BOLEH jadi dasar centang itu lagi.
    await bukaKartu();
    await putar();
    const track = [...container.querySelectorAll("track")];
    expect(track.length, "tidak ada <track> sama sekali").toBe(2);
    expect(track.map((t) => t.getAttribute("srclang")).sort()).toEqual(["en", "id"]);
  });

  it("subtitle disalurkan lewat alamat KITA — kalau tidak, browser menolaknya diam-diam", () => {
    // <track> tunduk aturan CORS: berkas dari domain lain ditolak browser TANPA
    // pesan apa pun di layar. Gejalanya persis sama dengan "subtitle tidak ada".
    // Pola ini dipakai juga oleh pemutar penonton (PlaylyPlayer).
    const src = readFileSync("app/components/admin/PlaylyQcKartu.tsx", "utf8");
    expect(src).toContain("/api/playly/subtitle?id=");
  });

  it("memakai endpoint PENONTON, supaya yang di-QC = yang dilihat penonton", () => {
    // Jalur admin tersendiri berarti suatu saat keduanya bisa menyajikan teks
    // berbeda — dan QC-nya memeriksa yang salah tanpa ada yang tahu.
    const src = readFileSync("app/components/admin/PlaylyQcKartu.tsx", "utf8");
    expect(src).not.toMatch(/\/api\/admin\/[a-z/]*subtitle/);
  });

  it("Indonesia dinyalakan sendiri — bukan menunggu admin mencari tombolnya", async () => {
    await bukaKartu();
    await putar();
    const tombolId = [...container.querySelectorAll("button")].find(
      (b) => b.textContent === "Indonesia",
    );
    expect(tombolId, "tombol bahasa Indonesia tidak ada").toBeTruthy();
    expect(tombolId?.getAttribute("aria-pressed")).toBe("true");
  });

  it("bisa berpindah bahasa dan mematikannya", async () => {
    await bukaKartu();
    await putar();
    const tombol = (teks: string) =>
      [...container.querySelectorAll("button")].find((b) => b.textContent === teks);

    await act(async () => {
      tombol("Inggris")!.dispatchEvent(new MouseEvent("click", { bubbles: true }));
    });
    expect(tombol("Inggris")?.getAttribute("aria-pressed")).toBe("true");
    expect(tombol("Indonesia")?.getAttribute("aria-pressed")).toBe("false");

    await act(async () => {
      tombol("Mati")!.dispatchEvent(new MouseEvent("click", { bubbles: true }));
    });
    expect(tombol("Mati")?.getAttribute("aria-pressed")).toBe("true");
    expect(tombol("Indonesia")?.getAttribute("aria-pressed")).toBe("false");
  });

  it("🪤 layar sunyi dibedakan dari subtitle rusak lewat jumlah baris", async () => {
    // ⭐ Laporan kedua owner 2026-12-14: "sudah saya hidupkan tapi subtitle ga
    // keluar". Ditelusuri ke datanya — subtitlenya BENAR (1.052 baris), dan
    // posisinya (28:21) jatuh tepat di JEDA SUNYI: dialog terakhir berakhir
    // 28:03, berikutnya baru 28:32. Film itu punya 50 jeda >20 detik.
    //
    // Jadi layar sedang benar, tapi DIAM — dan diam tidak bisa dibedakan dari
    // rusak. Angka inilah yang membedakannya.
    await bukaKartu();
    await putar();

    const video = container.querySelector("video") as HTMLVideoElement;
    // jsdom tidak memuat berkas <track>, jadi cue-nya dipalsukan di sini —
    // yang diuji LAYARNYA, bukan pengurai VTT milik browser.
    const trackId = Object.defineProperty(
      { language: "id", mode: "showing", cues: { length: 1052 } },
      "x",
      {},
    );
    Object.defineProperty(video, "textTracks", {
      configurable: true,
      value: [trackId],
    });

    // Nyalakan ulang supaya pembacanya berjalan atas track palsu di atas.
    const tombolId = [...container.querySelectorAll("button")].find(
      (b) => b.textContent === "Indonesia",
    );
    await act(async () => {
      tombolId!.dispatchEvent(new MouseEvent("click", { bubbles: true }));
    });
    await act(async () => {
      await new Promise((r) => setTimeout(r, 400));
    });

    expect(container.textContent).toMatch(/1\.052 baris termuat/);
    // Dan kalimat yang menjawab kebingungannya secara langsung.
    expect(container.textContent).toMatch(/layar kosong bukan berarti rusak/i);
  });

  it("🪤 angka baris muncul TANPA mengklik tombol bahasa apa pun", async () => {
    // ⭐ Bug yang dilaporkan owner 2026-12-14 ("sudah tapi belum keluar juga"),
    // dan yang LOLOS dari 16 tes sebelumnya karena semuanya mengklik tombol
    // dulu. Bahasa bawaan disetel lewat setSubAktif biasa saat kartu dibuka —
    // jalur itu TIDAK memanggil penghitung baris, jadi admin yang tidak
    // menyentuh tombol apa pun (keadaan paling umum, karena Indonesia sudah
    // menyala sendiri) melihat "memuat..." SELAMANYA.
    //
    // Jalur bawaan justru yang paling sering dipakai, jadi justru itu yang
    // paling wajib dijaga.
    await bukaKartu();
    await putar();

    const video = container.querySelector("video") as HTMLVideoElement;
    Object.defineProperty(video, "textTracks", {
      configurable: true,
      value: [{ language: "id", mode: "disabled", cues: { length: 1052 } }],
    });

    // Tiru browser: metadata video siap. TIDAK ada tombol yang diklik.
    await act(async () => {
      video.dispatchEvent(new Event("loadedmetadata"));
    });
    await act(async () => {
      await new Promise((r) => setTimeout(r, 400));
    });

    expect(
      container.textContent,
      "masih 'memuat...' — penghitung baris tidak jalan di jalur bawaan",
    ).not.toMatch(/memuat/);
    expect(container.textContent).toMatch(/1\.052 baris termuat/);
  });

  it("🪤 berkas subtitle yang GAGAL diambil langsung mengaku, tidak diam", async () => {
    // Diam terbaca persis seperti "sedang sunyi". Berkas yang gagal harus
    // menyatakan dirinya gagal, bukan menunggu 5 detik lalu menyerah diam-diam.
    await bukaKartu();
    await putar();
    const trackId = [...container.querySelectorAll("track")].find(
      (t) => t.getAttribute("srclang") === "id",
    );
    expect(trackId, "track Indonesia tidak ada").toBeTruthy();
    // `bubbles: true` WAJIB: React memasang penangkapnya di akar pohon, dan
    // event `error` bawaan tidak merambat. Tanpa ini tesnya merah bukan karena
    // kodenya salah, melainkan karena tiruannya yang tidak setia.
    await act(async () => {
      trackId!.dispatchEvent(new Event("error", { bubbles: true }));
    });
    expect(container.textContent).toMatch(/0 baris/);
  });

  it("tombol 'Lompat ke dialog' tersedia saat subtitle termuat", async () => {
    // Tanpa ini, memeriksa subtitle berarti MENUNGGU — dan di film dengan 50
    // jeda panjang, menunggu di tempat yang salah terbaca seperti "tidak
    // jalan". Dengan 800+ film, menunggu bukan cara yang bisa diselesaikan.
    await bukaKartu();
    await putar();
    const video = container.querySelector("video") as HTMLVideoElement;
    Object.defineProperty(video, "textTracks", {
      configurable: true,
      value: [{ language: "id", mode: "showing", cues: { length: 7 } }],
    });
    const tombolId = [...container.querySelectorAll("button")].find(
      (b) => b.textContent === "Indonesia",
    );
    await act(async () => {
      tombolId!.dispatchEvent(new MouseEvent("click", { bubbles: true }));
    });
    await act(async () => {
      await new Promise((r) => setTimeout(r, 400));
    });
    expect(container.textContent).toContain("Lompat ke dialog");
  });

  it("berkas subtitle yang KOSONG dilaporkan sebagai masalah, bukan didiamkan", async () => {
    // 0 baris berarti berkasnya gagal dimuat atau memang kosong — itu keadaan
    // yang BERBEDA dari sunyi, dan harus menyebut langkah perbaikannya.
    await bukaKartu();
    await putar();
    const video = container.querySelector("video") as HTMLVideoElement;
    Object.defineProperty(video, "textTracks", {
      configurable: true,
      value: [{ language: "id", mode: "showing", cues: { length: 0 } }],
    });
    const tombolId = [...container.querySelectorAll("button")].find(
      (b) => b.textContent === "Indonesia",
    );
    await act(async () => {
      tombolId!.dispatchEvent(new MouseEvent("click", { bubbles: true }));
    });
    await act(async () => {
      await new Promise((r) => setTimeout(r, 6000));
    });
    expect(container.textContent).toMatch(/0 baris/);
    expect(container.textContent).toMatch(/menu Subtitle/i);
  });

  it("pemilih bahasa TIDAK tampil sebelum filmnya diputar", async () => {
    // Tombol yang diklik lalu tidak terjadi apa-apa lebih membingungkan
    // daripada tidak ada tombol: belum ada pemutar untuk menampilkan apa pun.
    await bukaKartu();
    expect(container.textContent).not.toContain("Subtitle:");
    // Tapi keberadaan subtitlenya tetap disebut, lengkap dengan cara mengujinya.
    expect(container.textContent).toContain("Putar filmnya");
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
