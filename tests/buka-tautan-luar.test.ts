// Penjaga jalan cadangan tombol provider unduhan (lib/buka-tautan-luar.ts).
//
// KENAPA diuji: kerusakannya SENYAP — tombol yang tab barunya diblokir Chrome
// terlihat sempurna di layar, hanya tak terjadi apa-apa saat diklik (laporan
// penonton 2026-11-29). Dua cabang dijaga: tab baru berhasil (opener diputus)
// dan tab baru ditolak (pindah di tab ini, bukan diam).
import { describe, it, expect, vi } from "vitest";
import { bukaTautanLuar, type JendelaPembuka } from "../lib/buka-tautan-luar";

const URL_UJI = "https://t.me/contoh/245";

function jendela(hasilOpen: { opener: unknown } | null) {
  const open = vi.fn<JendelaPembuka["open"]>(() => hasilOpen);
  const assign = vi.fn<(url: string) => void>();
  return { open, assign, j: { open, location: { assign } } satisfies JendelaPembuka };
}

describe("bukaTautanLuar", () => {
  it("tab baru berhasil -> 'tab-baru', opener diputus, tab ini tidak berpindah", () => {
    const tab = { opener: "asal" as unknown };
    const { open, assign, j } = jendela(tab);
    expect(bukaTautanLuar(URL_UJI, j)).toBe("tab-baru");
    expect(open).toHaveBeenCalledWith(URL_UJI, "_blank");
    expect(tab.opener).toBeNull();
    expect(assign).not.toHaveBeenCalled();
  });

  it("tab baru DIBLOKIR browser (open -> null) -> buka di tab ini", () => {
    const { assign, j } = jendela(null);
    expect(bukaTautanLuar(URL_UJI, j)).toBe("tab-ini");
    expect(assign).toHaveBeenCalledWith(URL_UJI);
  });

  it("opener yang dikunci browser tidak membuat fungsi melempar", () => {
    const tab = Object.defineProperty({}, "opener", {
      get: () => "asal",
      set: () => {
        throw new Error("terkunci");
      },
    }) as { opener: unknown };
    const { assign, j } = jendela(tab);
    expect(bukaTautanLuar(URL_UJI, j)).toBe("tab-baru");
    expect(assign).not.toHaveBeenCalled();
  });
});
