// @vitest-environment jsdom
//
// Penjaga tombol "Sambungkan ulang" di Nonton Bareng (owner 2026-12-05:
// *"di fitur nonton bareng bisa kamu tambahkan tombol refresh/reconnecting"*).
//
// KENAPA mesin yang menjaga, bukan cukup dicoba sekali. Tombol ini jenis yang
// GAGAL TANPA GEJALA: halaman tetap 200, build tetap hijau, tombolnya tetap
// terlihat dan tetap bisa ditekan — yang hilang cuma efeknya. Kalau suatu hari
// `putaran` dicabut dari dependency `useEffect` di useNobar.ts (perubahan yang
// terlihat seperti pembersihan tak berbahaya), tombolnya jadi hiasan: diklik,
// berputar sebentar, lalu tidak terjadi apa-apa. Penonton yang koneksinya putus
// akan menekannya berkali-kali sambil mengira dirinya yang salah.
//
// Yang diuji di sini perilaku yang TIDAK kelihatan di layar: socket lama
// benar-benar diputus, socket baru benar-benar dibuat, dan tiketnya diambil
// ulang (tiket lama basi 60 detik — memakai yang lama = ditolak server).
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { createElement as h, act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { readFileSync } from "node:fs";

// ─────────────────────────────────────────────────────────── socket palsu ──
// Socket.IO sungguhan membuka WebSocket ke server lain; di tes yang dipakai
// cuma JEJAKNYA: berapa socket dibuat, dan yang lama disconnect atau tidak.
type SoketPalsu = {
  url: string;
  on: ReturnType<typeof vi.fn>;
  emit: ReturnType<typeof vi.fn>;
  connect: ReturnType<typeof vi.fn>;
  disconnect: ReturnType<typeof vi.fn>;
  removeAllListeners: ReturnType<typeof vi.fn>;
  active: boolean;
  timeout: () => { emitWithAck: () => Promise<number> };
};

const dibuat: SoketPalsu[] = [];

vi.mock("socket.io-client", () => ({
  io: (url: string): SoketPalsu => {
    const s: SoketPalsu = {
      url,
      on: vi.fn(),
      emit: vi.fn(),
      connect: vi.fn(),
      disconnect: vi.fn(),
      removeAllListeners: vi.fn(),
      active: false,
      timeout: () => ({ emitWithAck: async () => Date.now() }),
    };
    dibuat.push(s);
    return s;
  },
}));

const { useNobar } = await import("../app/components/nobar/useNobar");

// eslint-disable-next-line @typescript-eslint/no-explicit-any
(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true;

const TOKEN = "a".repeat(64);

let container: HTMLDivElement;
let root: Root;
let fetchPalsu: ReturnType<typeof vi.fn>;
let api: ReturnType<typeof useNobar> | null = null;

/** Komponen setipis mungkin: tugasnya cuma membocorkan nilai balik hook ke tes. */
function Uji() {
  api = useNobar(TOKEN, true);
  return null;
}

async function pasang() {
  await act(async () => {
    root.render(h(Uji));
  });
}

beforeEach(() => {
  dibuat.length = 0;
  api = null;
  let n = 0;
  fetchPalsu = vi.fn(async () => ({
    ok: true,
    status: 200,
    json: async () => ({ tiket: `tiket-${++n}`, url: "https://nobar.test" }),
  }));
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  (globalThis as any).fetch = fetchPalsu;
  container = document.createElement("div");
  document.body.appendChild(container);
  root = createRoot(container);
});

afterEach(() => {
  act(() => root.unmount());
  container.remove();
  vi.restoreAllMocks();
});

describe("useNobar.sambungUlang", () => {
  it("memutus socket lama lalu membuat socket BARU dengan tiket BARU", async () => {
    await pasang();
    expect(dibuat).toHaveLength(1);
    expect(fetchPalsu).toHaveBeenCalledTimes(1);
    const lama = dibuat[0];

    await act(async () => {
      api!.sambungUlang();
    });

    // Tiga-tiganya harus benar. Socket baru tanpa memutus yang lama = dua
    // koneksi hidup sekaligus ke Room yang sama (penonton tampak dobel);
    // socket baru dengan tiket lama = ditolak server sesudah 60 detik.
    expect(lama.disconnect).toHaveBeenCalled();
    expect(dibuat).toHaveLength(2);
    expect(fetchPalsu).toHaveBeenCalledTimes(2);
  });

  it("UJI-BALIK: tanpa menekan tombol, TIDAK ada socket kedua", async () => {
    // Tanpa pasangan ini, tes di atas tak bisa dibedakan dari komponen yang
    // memang membuat socket baru terus-menerus karena sebab lain.
    await pasang();
    await act(async () => {
      await Promise.resolve();
    });

    expect(dibuat).toHaveLength(1);
    expect(fetchPalsu).toHaveBeenCalledTimes(1);
  });

  it("langsung mengubah status layar jadi 'menyambung' — bukan diam saja", async () => {
    await pasang();
    await act(async () => {
      api!.sambungUlang();
    });

    // Yang dilihat penonton sesudah menekan tombol. Kalau nilai ini tak
    // berubah, tombolnya terasa mati walau koneksinya sedang dikerjakan.
    expect(api!.koneksi).toBe("menyambung");
  });
});

describe("tombolnya terpasang di layar Room", () => {
  const RUANG = "app/components/nobar/RuangNobar.tsx";
  const isi = () => readFileSync(RUANG, "utf-8");

  it("digambar TEPAT SEKALI dan benar-benar disambungkan ke room.sambungUlang", () => {
    const berkas = isi();

    expect(berkas.match(/<TombolSambungUlang\b/g) ?? []).toHaveLength(1);
    // Tombol yang terpasang tapi `onKlik`-nya lupa disambungkan = tombol mati
    // yang lolos build maupun typecheck kalau propnya opsional.
    expect(berkas).toContain("onKlik={room.sambungUlang}");
  });

  it("sebagai tombol IKON-SAJA, wajib punya aria-label + title", () => {
    // Sejak owner memintanya jadi ikon (2026-12-05), tombol ini tak lagi punya
    // teks yang terbaca. Tanpa `aria-label`, pembaca layar cuma menyebut
    // "tombol" — penonton tunanetra kehilangan satu-satunya kendali koneksinya,
    // dan TIDAK ADA gejala apa pun di layar orang lain. `title` menutup lubang
    // kedua: ikon panah melingkar gampang dikira "muat ulang halaman".
    const berkas = isi();
    const awal = berkas.indexOf("function TombolSambungUlang");
    const akhir = berkas.indexOf("function LencanaSinkron");
    expect(awal).toBeGreaterThan(-1);
    expect(akhir).toBeGreaterThan(awal);
    const tombol = berkas.slice(awal, akhir);

    expect(tombol).toMatch(/aria-label=/);
    expect(tombol).toMatch(/title="Sambungkan ulang/);
    // Ikonnya dekoratif — kalau ikut dibacakan, pembaca layar menyebutnya dua kali.
    expect(tombol).toContain('aria-hidden="true"');
  });

  it("berdiri di baris lencana koneksi, bukan terkubur di bawah video", () => {
    const berkas = isi();
    const iLencana = berkas.indexOf("<LencanaKoneksi koneksi={room.koneksi}");
    const iTombol = berkas.indexOf("<TombolSambungUlang koneksi=");

    expect(iLencana).toBeGreaterThan(-1);
    expect(iTombol).toBeGreaterThan(iLencana);
    // Tak ada penutup blok di antaranya = keduanya masih satu baris flex,
    // jadi tombol muncul tepat di sebelah tulisan "Terputus" yang memicunya.
    expect(berkas.slice(iLencana, iTombol)).not.toContain("</div>");
  });
});
