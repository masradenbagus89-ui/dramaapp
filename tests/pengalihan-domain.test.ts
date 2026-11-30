// Penjaga permanen untuk pengalihan domain (dipasang 2026-11-30).
//
// KENAPA ADA: sampai hari ini logika ini hidup di dalam next.config.ts, tempat
// yang TIDAK BISA disentuh tes sama sekali — padahal ia menentukan ke mana
// SELURUH pengunjung situs dialihkan. Satu host salah di daftarnya = situs
// mengalihkan dirinya ke tempat yang salah, dan karena 308 DISIMPAN BROWSER,
// kerusakannya tidak selesai begitu kodenya diperbaiki.
//
// DUA hal yang dikunci:
//   1. ALAMAT RESMI tidak pernah mengalihkan dirinya sendiri — apa pun isi
//      `NEXT_PUBLIC_SITE_URL`. Kalau pagar ini jebol, situs melempar pengunjung
//      ke dirinya sendiri tanpa henti.
//   2. SEMUA alamat non-resmi menunjuk ke yang resmi, termasuk `layarindo.com`
//      yang akan dipakai untuk shortlink — itulah yang memindahkan nilai Google
//      ke `layarindo.online`, bukan membuangnya.
//
// Owner memutuskan 2026-11-30 bahwa `layarindo.online` menjadi alamat resmi.
// Blok "ROLLBACK" di bawah menguji keadaan sebaliknya DENGAN SENGAJA: kalau
// env dikembalikan ke `.com`, perilakunya harus tetap waras.
import { describe, expect, it } from "vitest";
import {
  ALAMAT_LAMA,
  pengalihanDomainLama,
} from "../lib/pengalihan-domain";

const RAILWAY = "dramaapp-production-9e88.up.railway.app";

/** Host apa saja yang dialihkan untuk sebuah alamat resmi. */
function hostYangDialihkan(situs: string | undefined): string[] {
  return pengalihanDomainLama(situs).map((r) => r.has[0].value);
}

describe("belum pindah domain — nol pengalihan, bukan error", () => {
  it("env kosong = sah", () => {
    expect(pengalihanDomainLama("")).toEqual([]);
    expect(pengalihanDomainLama(undefined)).toEqual([]);
    expect(pengalihanDomainLama("   ")).toEqual([]);
  });

  it("alamat rusak tidak melempar — lib/site.ts yang memberi pesan jelas", () => {
    expect(pengalihanDomainLama("bukan-url")).toEqual([]);
    expect(pengalihanDomainLama("http://")).toEqual([]);
  });
});

describe("ROLLBACK: kalau env dikembalikan ke layarindo.com", () => {
  const SITUS = "https://layarindo.com";

  it("layarindo.com TIDAK mengalihkan dirinya sendiri", () => {
    expect(hostYangDialihkan(SITUS)).not.toContain("layarindo.com");
  });

  it("www + alamat Railway lama tetap dialihkan ke layarindo.com", () => {
    const host = hostYangDialihkan(SITUS);
    expect(host).toContain("www.layarindo.com");
    expect(host).toContain(RAILWAY);
  });

  it("tujuannya layarindo.com, bukan yang lain", () => {
    for (const r of pengalihanDomainLama(SITUS)) {
      expect(r.destination).toBe("https://layarindo.com/:path");
    }
  });
});

describe("KEADAAN RESMI (keputusan owner 2026-11-30): layarindo.online", () => {
  const SITUS = "https://layarindo.online";

  it("layarindo.com ikut dialihkan — inilah yang memindahkan nilai Google", () => {
    const host = hostYangDialihkan(SITUS);
    expect(host).toContain("layarindo.com");
    expect(host).toContain("www.layarindo.com");
  });

  it("layarindo.online TIDAK mengalihkan dirinya sendiri", () => {
    expect(hostYangDialihkan(SITUS)).not.toContain("layarindo.online");
  });

  it("semua tujuan menunjuk ke layarindo.online", () => {
    const semua = pengalihanDomainLama(SITUS);
    expect(semua.length).toBe(ALAMAT_LAMA.length - 1);
    for (const r of semua) {
      expect(r.destination).toBe("https://layarindo.online/:path");
    }
  });
});

describe("bentuk aturan yang tidak boleh berubah", () => {
  const SEMUA = pengalihanDomainLama("https://layarindo.com");

  it("/api/* dikecualikan — webhook & robot memanggil alamat lama langsung", () => {
    for (const r of SEMUA) {
      expect(r.source).toBe("/:path((?!api/).*)");
    }
  });

  it("308 permanen, bukan 307 — supaya nilai pencarian ikut pindah", () => {
    for (const r of SEMUA) {
      expect(r.permanent).toBe(true);
    }
  });

  it("dicocokkan berdasarkan host", () => {
    for (const r of SEMUA) {
      expect(r.has).toHaveLength(1);
      expect(r.has[0].type).toBe("host");
    }
  });

  it("garis miring di ujung alamat resmi dibuang supaya tujuan tak jadi //:path", () => {
    const [r] = pengalihanDomainLama("https://layarindo.com///");
    expect(r.destination).toBe("https://layarindo.com/:path");
  });
});
