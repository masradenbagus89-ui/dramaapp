// Penjaga ROOM PUBLIK Nonton Bareng (pemilik akun 2026-12-22).
//
// Yang paling berbahaya di fitur ini SENYAP: link Room privat yang ikut
// tampil, atau tombol Gabung yang diam-diam menuju pemutar/chat tiruan.
// Keduanya tak membuat error apa pun. Aturan server (Room privat tak pernah
// jadi kartu) dijaga di tests/nobar-kontrak.test.ts + nobar-server/test.
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { readFileSync } from "node:fs";
import {
  HREF_BUAT_ROOM,
  HREF_JELAJAHI,
  JEDA_SEGARKAN_MS,
  formatJadwal,
  roomPenuh,
  saringRoom,
  waktuBerlalu,
  waktuMenuju,
} from "../lib/room-publik";
import { TAUTAN_NOBAR, buildNavMenus, isiBarMenu, type NavMenu } from "../lib/nav-katalog";
import { daftarRoomPublik } from "../lib/nobar";

const baca = (f: string) => readFileSync(f, "utf-8");
/** Isi berkas tanpa komentar — komentar boleh MENYEBUT yang dilarang kode. */
const kodeSaja = (f: string) => baca(f).replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, "");

const HALAMAN = "app/nonton-bareng/page.tsx";
const DAFTAR = "app/components/nobar/DaftarRoomPublik.tsx";
const TOKEN = "A".repeat(43);

describe("aturan tampilan", () => {
  it("waktu berlalu ditulis seperti manusia", () => {
    expect(waktuBerlalu(0, 30_000)).toBe("baru saja");
    expect(waktuBerlalu(0, 8 * 60_000)).toBe("8 menit yang lalu");
    expect(waktuBerlalu(0, 2 * 60 * 60_000 + 5)).toBe("2 jam yang lalu");
    // Jam server & browser bisa meleset — angka negatif tak boleh tampil.
    expect(waktuBerlalu(10_000, 0)).toBe("baru saja");
  });

  it("penuh dihitung dari peserta TERDAFTAR, sama dengan penolakan server", () => {
    expect(roomPenuh({ peserta: 20, kapasitas: 20 })).toBe(true);
    expect(roomPenuh({ peserta: 19, kapasitas: 20 })).toBe(false);
  });

  it("cari judul tak peduli huruf besar & spasi tepi", () => {
    const r = [{ judul: "Avengers: Infinity War" }, { judul: "Love Reset" }];
    expect(saringRoom(r, "  avengers ")).toEqual([r[0]]);
    expect(saringRoom(r, "")).toEqual(r);
  });

  it("jadwal SELALU ditulis dalam WIB, apa pun zona waktu mesinnya", () => {
    // 13.00 UTC = 20.00 WIB. Server produksi berjalan dalam UTC.
    expect(formatJadwal(Date.UTC(2026, 11, 27, 13, 0))).toBe("Min, 27 Des, 20.00 WIB");
  });

  it("hitung mundur jadwal", () => {
    const J = 60 * 60_000;
    expect(waktuMenuju(25 * 60_000, 0)).toBe("dalam 25 menit");
    expect(waktuMenuju(3 * J, 0)).toBe("dalam 3 jam");
    expect(waktuMenuju(50 * J, 0)).toBe("dalam 2 hari");
    expect(waktuMenuju(0, 10)).toBe("segera");
  });

  it("memuat ulang tak lebih rapat dari 30 detik", () => {
    expect(JEDA_SEGARKAN_MS).toBeGreaterThanOrEqual(30_000);
  });
});

describe("navbar: Nonton Bareng di antara Tahun dan Lainnya", () => {
  const menu = (key: string): NavMenu => ({ key, label: key, items: [] });

  it("disisipkan tepat sebelum 'lainnya'", () => {
    const urut = isiBarMenu([menu("genre"), menu("tahun"), menu("lainnya")]).map((m) => m.key);
    expect(urut).toEqual(["genre", "tahun", TAUTAN_NOBAR.key, "lainnya"]);
  });

  it("tanpa menu 'lainnya' → di akhir; katalog kosong → bar tetap kosong", () => {
    expect(isiBarMenu([menu("genre")]).map((m) => m.key)).toEqual(["genre", TAUTAN_NOBAR.key]);
    expect(isiBarMenu([])).toEqual([]);
  });

  it("menuju halaman Room Publik", () => {
    expect(TAUTAN_NOBAR.href).toBe("/nonton-bareng");
    expect(TAUTAN_NOBAR.label).toBe("Nonton Bareng");
  });

  it("BUKAN menu dropdown — aturan menu (min. 2 pilihan) tak dilonggarkan", () => {
    const drama = { id: "d", title: "D", year: "2026" } as never;
    expect(buildNavMenus([drama]).map((m) => m.key)).not.toContain(TAUTAN_NOBAR.key);
  });

  it("navbar desktop DAN panel HP memakai urutan yang sama", () => {
    expect(baca("app/components/beranda/NavMenus.tsx")).toContain("isiBarMenu(menus)");
    expect(baca("app/components/beranda/MenuKatalogHp.tsx")).toContain("isiBarMenu(menus)");
  });
});

describe("daftarRoomPublik — gagal AMAN", () => {
  beforeEach(() => {
    vi.stubEnv("NOBAR_SECRET", "x".repeat(40));
    vi.stubEnv("NOBAR_PUBLIC_URL", "https://nobar.test");
  });
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  });
  const balas = (status: number, isi: unknown) =>
    vi.stubGlobal("fetch", vi.fn(async () => new Response(JSON.stringify(isi), { status })));

  it("server gangguan = null, BUKAN daftar kosong", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => { throw new Error("mati"); }));
    expect(await daftarRoomPublik()).toBeNull();
    balas(404, { error: "Tidak ditemukan." }); // nobar-server lama tanpa jalur ini
    expect(await daftarRoomPublik()).toBeNull();
  });

  it("kartu berbentuk aneh dibuang — token liar tak boleh jadi tautan", async () => {
    const sah = { token: TOKEN, judul: "J", videoId: "v", namaHost: "H", online: 2, peserta: 2, kapasitas: 20, dibuat: 1 };
    const jadwal = { token: TOKEN, judul: "J", videoId: "v", namaHost: null, jadwalMulai: 9 };
    balas(200, {
      ruang: [sah, { ...sah, token: "../admin" }, { ...sah, online: -1 }, null],
      terjadwal: [jadwal, { ...jadwal, token: "x" }, { ...jadwal, jadwalMulai: "besok" }],
      totalRuang: 1,
      totalMenonton: 2,
    });
    const hasil = await daftarRoomPublik();
    expect(hasil?.ruang).toEqual([sah]);
    expect(hasil?.terjadwal).toEqual([jadwal]);
    expect(hasil?.totalMenonton).toBe(2);
  });

  it("nobar-server lama tanpa `terjadwal` = nol jadwal, BUKAN gangguan", async () => {
    balas(200, { ruang: [], totalRuang: 0, totalMenonton: 0 });
    expect(await daftarRoomPublik()).toEqual({ ruang: [], terjadwal: [], totalRuang: 0, totalMenonton: 0 });
  });
});

describe("halaman /nonton-bareng", () => {
  it("DINAMIS — 'siapa menonton' tak boleh dibekukan saat build", () => {
    const kode = kodeSaja(HALAMAN);
    expect(kode).toContain('export const dynamic = "force-dynamic"');
    expect(kode).not.toMatch(/export const revalidate/);
  });

  it("tak pernah jalan buntu: fitur mati, gangguan, dan tiap tab kosong dijawab", () => {
    const kode = kodeSaja(HALAMAN);
    expect(kode).not.toContain("notFound");
    expect(kode).toContain("nobarAktif()");
    expect(kode).toContain("!data");
    // Kosong ditangani PER TAB di komponen daftar — Live bisa kosong sementara Terjadwal berisi.
    const daftar = kodeSaja(DAFTAR);
    expect(daftar).toContain("Belum ada room publik yang live");
    expect(daftar).toContain("Belum ada jadwal nonton bareng");
  });

  it("Jelajahi judul → BERANDA (alamat logo situs); konstanta di lib, BUKAN di berkas klien", () => {
    // Ekspor dari berkas "use client" sampai di komponen server sebagai
    // referensi klien, bukan teks: tautannya rusak tanpa error.
    // Pemilik akun 2026-12-22: "kenapa tidak ke beranda masuknya".
    expect(HREF_JELAJAHI).toBe("/beranda");
    expect(baca("app/components/beranda/KepalaKatalog.tsx")).toContain('LogoSitus({ href = "/beranda" }');
    expect(kodeSaja(HALAMAN)).toContain('import { HREF_JELAJAHI } from "@/lib/room-publik"');
    expect(kodeSaja(DAFTAR)).not.toMatch(/export const HREF_JELAJAHI/);
  });

  it("kotak 'belum ada room' tetap membuka pemilih film — halaman itu tak boleh yatim", () => {
    expect(HREF_BUAT_ROOM).toBe("/nonton-bareng/pilih");
    expect(kodeSaja(DAFTAR)).toContain('tautan={{ href: HREF_BUAT_ROOM, label: "Buat room" }}');
  });

  it("dua tab: Live & Terjadwal", () => {
    const kode = kodeSaja(DAFTAR);
    expect(kode).toContain('label="Live"');
    expect(kode).toContain('label="Terjadwal"');
  });

  it("GABUNG & Lihat room = halaman /watch-room yang SUDAH ADA, bukan pemutar/chat baru", () => {
    const kode = kodeSaja(DAFTAR);
    expect(kode.match(/href=\{`\/watch-room\/\$\{k\.token\}`\}/g)).toHaveLength(2);
    for (const terlarang of ["PlaylyPlayer", "ChatNobar", "useNobar", "useSinkronVideo", "/api/watch-room"]) {
      expect(kode, `${terlarang} dipakai di daftar Room`).not.toContain(terlarang);
    }
  });

  it("hanya membaca rahasia di server — komponen klien tak mengimpor lib/nobar", () => {
    expect(kodeSaja(DAFTAR)).not.toContain('from "@/lib/nobar"');
  });
});

describe("pilihan publik saat buat Room", () => {
  it("bawaan MATI dan dikirim ke API", () => {
    const hook = baca("app/components/nobar/useBuatRoom.ts");
    expect(hook).toContain("useState(false)");
    expect(hook).toContain("JSON.stringify({ videoId, nama, publik, jadwalMulai: jadwalKeEpoch(publik, jadwal) })");
    // Jadwal gugur kalau Room tidak publik — server menolak Room privat berjadwal.
    expect(hook).toContain("if (!publik || !jadwal) return null;");
  });

  it("halaman Room memberi keterangan jadwal yang diputuskan di SERVER", () => {
    expect(baca("app/watch-room/[token]/page.tsx")).toContain("jadwal > Date.now() ? jadwal : null");
    expect(baca("app/components/nobar/RuangNobar.tsx")).toContain("Dijadwalkan mulai");
  });

  it("API hanya meneruskan `true` persis", () => {
    expect(baca("app/api/watch-room/route.ts")).toContain("publik: badan?.publik === true");
  });

  it("kedua form pembuat Room memakai kotak centang yang sama", () => {
    for (const f of ["app/components/nobar/TombolNobar.tsx", "app/components/nobar/PilihFilmNobar.tsx"]) {
      expect(baca(f), f).toContain("<PilihanRoomPublik publik={publik} setPublik={setPublik} jadwal={jadwal} setJadwal={setJadwal} />");
    }
  });
});
