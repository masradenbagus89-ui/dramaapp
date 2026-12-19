import { NextRequest } from "next/server";
import { beforeEach, expect, it, vi } from "vitest";
import type { QcVideo } from "../lib/qc-video";

const { baca, tulis, sesi } = vi.hoisted(() => ({
  baca: vi.fn(),
  tulis: vi.fn(),
  sesi: vi.fn(),
}));

vi.mock("../lib/supabase", () => ({
  useSupabase: true,
  eq: (value: string) => "eq." + value,
  sbSelect: baca,
  sbRpc: tulis,
}));
vi.mock("../lib/session", () => ({ getAdminEmail: sesi }));
vi.mock("../lib/request-guard", () => ({ guardMutation: () => null }));
vi.mock("../lib/playly-berkas-siap", () => ({ idVideoBelumSiap: vi.fn() }));
vi.mock("../lib/playly-gabungan", () => ({
  getPlaylyVideosGabunganCached: async () => ({
    semua: [{ id: "film-1", title: "Film awal", poster: "https://example.test/awal.jpg" }],
  }),
}));
vi.mock("../lib/cache-publik", () => ({ segarkanCachePublik: vi.fn() }));

const { PATCH } = await import("../app/api/admin/playly/qc/route");
const revisi = "2026-12-18T08:00:00.000Z";
const cap = { oleh: "admin@example.test", pada: revisi };
const lama: QcVideo = {
  centang: { judul: cap, poster: cap, film: cap, subtitle: cap },
  lolosPada: revisi,
  diubahPada: revisi,
};

function ubah(perubahan: Record<string, unknown>) {
  return PATCH(new NextRequest("http://localhost/api/admin/playly/qc", {
    method: "PATCH",
    body: JSON.stringify({ videoId: "film-1", revisi, ...perubahan }),
  }));
}

beforeEach(() => {
  vi.resetAllMocks();
  sesi.mockResolvedValue(cap.oleh);
  baca.mockResolvedValue([{ value: { "film-1": lama } }]);
  tulis.mockResolvedValue(true);
});

it("menyimpan poster bersama pembatalan centang poster dalam satu operasi", async () => {
  const poster = "https://example.test/baru.jpg";
  const response = await ubah({ poster });
  expect(response.status).toBe(200);
  expect(await response.json()).toMatchObject({ poster, centang: { judul: cap, film: cap, subtitle: cap } });
  expect(tulis).toHaveBeenCalledExactlyOnceWith("playly_qc_simpan", {
    p_video_id: "film-1",
    p_lama: lama,
    p_baru: expect.objectContaining({
      koreksi: { poster },
      centang: { judul: cap, film: cap, subtitle: cap },
      lolosPada: revisi,
      diubahOleh: cap.oleh,
    }),
  });
});

it("membuka ulang pemeriksaan video dan subtitle saat berkas film salah", async () => {
  const response = await ubah({ ulangiFilm: true });
  expect(response.status).toBe(200);
  expect((await response.json()).centang).toEqual({ judul: cap, poster: cap });
});

it("menolak sesi kosong, URL yang bukan HTTPS, dan revisi usang sebelum menulis", async () => {
  sesi.mockResolvedValueOnce(null);
  expect((await ubah({ judul: "Judul baru" })).status).toBe(401);
  expect((await ubah({ poster: "http://example.test/baru.jpg" })).status).toBe(400);
  expect((await ubah({ judul: "Judul baru", revisi: null })).status).toBe(409);
  expect(tulis).not.toHaveBeenCalled();
});

it("mengembalikan konflik bila admin lain menyimpan selama permintaan berjalan", async () => {
  tulis.mockResolvedValueOnce(false);
  expect((await ubah({ judul: "Judul baru" })).status).toBe(409);
});
