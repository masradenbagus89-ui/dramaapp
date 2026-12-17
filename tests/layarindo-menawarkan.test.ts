// Penjaga strip "Layarindo Menawarkan" — owner 2026-11-23, dengan gambar
// acuan: judul di tengah + tiga chip pintasan, menggantikan panel lipat
// "Lanjutkan Menonton" di /beranda.
//
// ⚠️ KENAPA PENJAGA INI ADA, dan pelajarannya datang dari berkas tetangganya
// sendiri: tombol "Judul A-Z" di `FilterKatalog` menunjuk `?sort=judul`
// berminggu-minggu, padahal nilai yang dikenal /discover adalah `title`. Nilai
// tak dikenal dijatuhkan DIAM-DIAM ke "relevance" oleh `parseSort`
// (lib/discover.ts:18), jadi tombolnya diklik lalu menampilkan seluruh katalog
// seolah bekerja. Tes penjaganya saat itu cuma memastikan teks "sort=judul"
// ADA — bukan bahwa nilainya SAH, sehingga ia hijau di atas tombol yang mati.
//
// Strip ini punya TIGA chip dengan kelemahan yang sama persis, jadi patokannya
// dicocokkan ke `SORT_OPTIONS` — sumber kebenaran yang dibaca /discover —
// bukan ke daftar teks yang disalin.
import { describe, it, expect } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { readFileSync } from "node:fs";
import LayarindoMenawarkan, {
  JudulMenawarkan,
} from "../app/components/beranda/LayarindoMenawarkan";
import {
  RATING_OPTIONS,
  SORT_OPTIONS,
  bacaFilter,
  filterAndSortDramas,
  parseKind,
  parseSort,
} from "../lib/discover";
import { saringFilm } from "../lib/film-jelajah";
import { TAB_TANPA_TOMBOL } from "../app/components/beranda/BadanKatalog";
import type { PlaylyVideoPublik } from "../lib/playly-publik";
import { tanpaKomentar } from "./bantu/tanpa-komentar";

/** Satu film contoh seadanya — cuma dipakai memastikan `kind=movie` tak ikut membuangnya. */
const filmUji = (): PlaylyVideoPublik => ({
  id: "v1",
  title: "Film Layar Lebar",
  durationSeconds: 7200,
  durationLabel: "2:00:00",
  creator: "",
  embedUrl: "https://contoh.test/embed",
  thumbnail: null,
  poster: null,
  dramaTitle: null,
  dramaHref: null,
  episode: null,
  year: "2026",
  genre: null,
  kategori: null,
  rating: "8.0",
  contentRating: null,
  country: null,
  quality: null,
});

// ⚠️ DIRENDER DUA BAGIAN sejak 2026-11-24: owner meminta judulnya pindah ke
// TENGAH di baris sendiri, jadi `JudulMenawarkan` dipisah dari chipnya.
// Pemisahan itu syarat teknis: hanya sebagai anak LANGSUNG kisi, kelima chip
// (tiga dari sini + REKOMENDASI & <tahun>) bisa selebar kolom yang sama.
const htmlJudul = renderToStaticMarkup(createElement(JudulMenawarkan));
const htmlChip = renderToStaticMarkup(
  createElement(LayarindoMenawarkan, { tahunBaru: "2025-2026" }),
);
const html = htmlJudul + htmlChip;
// KOMENTAR DIBUANG dari keduanya: kedua berkas memuat catatan riwayat yang
// MENGUTIP kode lama & nilai yang salah sebagai contoh. Tanpa ini, kutipan di
// komentar itulah yang dinilai penjaga — bukan kode yang benar-benar jalan.
const SUMBER = tanpaKomentar(
  readFileSync("app/components/beranda/LayarindoMenawarkan.tsx", "utf-8"),
);
const BERANDA = tanpaKomentar(readFileSync("app/beranda/page.tsx", "utf-8"));

describe("bentuk yang diminta owner", () => {
  it("judulnya 'Layarindo Menawarkan'", () => {
    expect(html).toContain("Menawarkan");
    expect(html).toContain("Layarindo");
  });

  it("tiga pintasan yang disebut di gambar acuan tergambar semua", () => {
    for (const label of ["Kualitas Terbaik", "Update Terbaru", "Terpopuler"]) {
      expect(html, `chip "${label}" hilang`).toContain(label);
    }
  });

  it("terpasang di /beranda — bukan sekadar ada berkasnya", () => {
    // Pelajaran mahal repo ini (tests/filter-katalog.test.ts): komponen yang
    // ada & teruji TIDAK sama dengan komponen yang bisa dilihat orangnya.
    // Tombol FILTER pernah sempurna selama empat hari tanpa pernah terlihat
    // owner karena cuma terpasang di halaman yang dia tak pernah buka.
    // ⚠️ TEMPATNYA PINDAH 2026-11-23 putaran kedua: dari `slotAtas` di
    // app/beranda/page.tsx ke `slotBarisTab` di BadanKatalog.tsx, saat owner
    // menyederetkannya dengan tombol tab. Diperiksa di BadanKatalog karena di
    // sanalah ia kini dipasang — DUA kali (isi <Suspense fallback> + versi
    // browsernya), dan keduanya wajib, kalau tidak barisnya berganti isi tepat
    // saat halaman selesai dimuat.
    const badan = tanpaKomentar(
      readFileSync("app/components/beranda/BadanKatalog.tsx", "utf-8"),
    );
    expect(badan).toContain('from "./LayarindoMenawarkan"');
    expect(badan).toContain("import LayarindoMenawarkan");
    expect(
      // 🪤 Bukan `[^}]*`: propnya sendiri memuat `}` (`tahunBaru={tahunBaru}`),
      // jadi pola itu berhenti terlalu cepat dan menghitung NOL — terbaca
      // seperti chipnya tidak terpasang sama sekali.
      (badan.match(/slotBarisTab=\{<LayarindoMenawarkan[\s\S]*?\/>\}/g) ?? []).length,
      "harus dipasang DUA kali: fallback Suspense + versi browser",
    ).toBe(2);
    // ⚠️ `tahunBaru` WAJIB dioper di KEDUANYA (owner 2026-11-29). Kalau cuma
    // satu, chip "Kualitas Terbaik" berganti alamat tepat saat halaman selesai
    // dimuat — batas tahunnya hilang/muncul sendiri, tanpa satu pun error.
    expect(
      // Pola dilonggarkan 2026-11-29: chipnya kini menerima prop KEDUA
      // (`tahunTeratas`), dan pola yang memaku daftar prop lengkap akan merah
      // tiap kali chipnya diberi pengaturan baru — merah karena alasan yang
      // salah. Yang dijaga di sini cuma "batas tahunnya dioper dua kali".
      (badan.match(/tahunBaru=\{tahunBaru\}/g) ?? []).length,
      "batas tahun chip Kualitas Terbaik tidak dioper di kedua pemasangan",
    ).toBe(2);
    expect(
      (badan.match(/slotJudulBaris=\{<JudulMenawarkan \/>\}/g) ?? []).length,
      "judulnya juga wajib DUA kali — kalau tidak, barisnya berganti isi tepat saat halaman selesai dimuat",
    ).toBe(2);
  });
});

describe("tiap chip benar-benar MENYARING", () => {
  /**
   * ⚠️ DIBACA DARI ALAMAT YANG TERGAMBAR, bukan dari teks kode sumber
   * (diubah 2026-11-29). Ketiga penjaga di bawah dulu memungut pola
   * `sort=([a-z]+)` dari berkas `.tsx`. Itu patah begitu alamatnya dirakit
   * lewat `URLSearchParams` — dan patahnya ke arah yang berbahaya: pola yang
   * tak menemukan apa-apa menghasilkan daftar KOSONG, dan daftar kosong
   * membuat "nol nilai nyasar" terlihat seperti lulus. Membaca hasil render
   * menutup lubang itu sekaligus menguji yang benar-benar diklik penonton.
   */
  const sortChip = [
    ...renderToStaticMarkup(
      createElement(LayarindoMenawarkan, { tahunBaru: "2025-2026" }),
    ).matchAll(/[?&](?:amp;)?sort=([a-z]+)/g),
  ].map((m) => m[1]);

  it("semua nilai `sort` dikenali /discover", () => {
    const sah = SORT_OPTIONS.map((o) => o.value) as readonly string[];
    // EMPAT sejak "Rekomendasi" pindah dari tombol tab jadi chip (owner
    // 2026-11-29 sore).
    expect(sortChip.length, "tak ada satu pun tautan sort").toBe(4);
    const nyasar = sortChip.filter((v) => !sah.includes(v));
    expect(
      nyasar,
      `nilai sort tak dikenal — chip-nya akan diklik lalu menampilkan ` +
        `seluruh katalog. Yang sah: ${sah.join(", ")}`,
    ).toEqual([]);
  });

  it("keempatnya mendarat di DAFTAR yang berbeda", () => {
    // Chip bernama beda yang membuka daftar sama = tombol yang berbohong.
    // Gampang terjadi lewat salin-tempel.
    //
    // ⚠️ Yang dibandingkan ALAMAT UTUH, bukan nilai `sort` saja (diubah
    // 2026-11-29 sore). "Kualitas Terbaik" dan "Rekomendasi" sama-sama
    // `sort=rating` dan itu memang benar — bedanya ada di ambang rating &
    // batas tahun. Membandingkan `sort` saja akan merah pada susunan yang
    // sebenarnya betul.
    const alamat = [
      ...renderToStaticMarkup(
        createElement(LayarindoMenawarkan, { tahunBaru: "2025-2026" }),
      ).matchAll(/href="([^"]+)"/g),
    ].map((m) => m[1]);
    expect(alamat.length).toBe(4);
    expect(
      new Set(alamat).size,
      `ada chip yang mendarat di alamat yang sama: ${alamat.join(" | ")}`,
    ).toBe(4);
  });

  it("parseSort memulangkan nilai itu APA ADANYA, bukan jatuh ke relevance", () => {
    // Pemeriksaan terakhir, lewat fungsi yang SUNGGUHAN dipakai /discover —
    // bukan lewat daftar. Inilah yang akan merah kalau suatu saat
    // `SORT_OPTIONS` diubah tapi chip-nya tertinggal.
    for (const v of sortChip) {
      expect(parseSort(v), `sort=${v} jatuh diam-diam ke relevance`).toBe(v);
    }
  });
});

describe("tak ada jalan yang terputus saat panel lama dilepas", () => {
  it("/history tetap bisa dicapai dari dalam situs", () => {
    // Panel lama memuat baris "Lanjut Menonton" yang menautkan ke /history.
    // Kalau itu satu-satunya jalan, melepas panelnya = mengubur halaman
    // riwayat hidup-hidup: ia sudah tidak ada di bar bawah HP maupun navbar.
    // Diperiksa SEBELUM panelnya ditukar, bukan sesudah ada yang melapor.
    const menu = readFileSync("app/components/MenuAkun.tsx", "utf-8");
    expect(
      menu,
      "/history tak punya jalan lain — melepas panel beranda menguburnya",
    ).toContain('href: "/history"');
  });
});

// ---------------------------------------------------------------------------
// ISI HASIL KLIK tiap chip — owner 2026-11-29.
//
// Owner menandai baris chip ini di tangkapan layar (*"bagian ini yang
// dirubah"*) dan meminta seksi beranda di bawahnya dikembalikan apa adanya.
// Yang dikunci di sini: tiap chip membawa penyaring yang BENAR-BENAR sesuai
// kalimat owner, bukan sekadar nama yang cocok.
//
// ⚠️ Penjaga lama di atas cuma memastikan nilai `sort`-nya SAH. Itu tidak
// cukup lagi: "Kualitas Terbaik" dengan `sort=rating` saja memulangkan seluruh
// katalog diurutkan rating — film tahun 1955 pun ikut, padahal owner meminta
// "tahun 2026 sampai 2025".
// ---------------------------------------------------------------------------
describe("chip membawa penyaring yang diminta owner (2026-11-29)", () => {
  /**
   * Chip + alamatnya, dibaca dari HTML yang BENAR-BENAR tergambar.
   *
   * 🪤 `&amp;` WAJIB dikembalikan jadi `&` dulu. HTML meng-escape pemisah
   * parameter, jadi `?sort=rating&rating=7` tergambar sebagai
   * `?sort=rating&amp;rating=7` — dan `URLSearchParams` membacanya sebagai
   * parameter bernama "amp;rating". Tanpa langkah ini penjaga di bawah
   * melaporkan "batas rating hilang" pada alamat yang sebenarnya BENAR:
   * alat ukurnya yang salah, bukan kodenya.
   */
  const chipDari = (markup: string) =>
    new Map(
      [...markup.matchAll(/<a[^>]*href="([^"]+)"[^>]*>(?:<svg[\s\S]*?<\/svg>)?([^<]*)</g)].map(
        (m) => [m[2].trim(), m[1].replaceAll("&amp;", "&")] as const,
      ),
    );

  // Dirender DENGAN batas tahun, seperti yang dioper BadanKatalog dari katalog
  // sungguhan — bukan dengan bawaannya, kalau tidak yang diuji justru keadaan
  // "katalog tanpa tahun" yang tidak pernah terjadi di produksi.
  const chip = chipDari(
    renderToStaticMarkup(
      createElement(LayarindoMenawarkan, { tahunBaru: "2025-2026" }),
    ),
  );

  it('"Kualitas Terbaik" menyaring rating TINGGI dan dua tahun terbaru', () => {
    const href = chip.get("Kualitas Terbaik");
    expect(href, "chip Kualitas Terbaik hilang").toBeTruthy();
    const q = new URL(href!, "https://x").searchParams;

    expect(q.get("sort"), "tidak diurutkan dari rating").toBe("rating");
    // Ambangnya WAJIB salah satu nilai yang dikenal `RATING_OPTIONS`; nilai
    // asing dijatuhkan diam-diam ke "all" oleh `parseRatingKey`, dan chipnya
    // akan terlihat bekerja sambil memulangkan katalog apa adanya.
    const ambang = q.get("rating");
    expect(
      RATING_OPTIONS.map((o) => o.value) as readonly string[],
      `ambang "${ambang}" tidak dikenal /discover`,
    ).toContain(ambang!);
    expect(Number(ambang), "ambang rating terlalu rendah untuk disebut 'terbaik'")
      .toBeGreaterThanOrEqual(7);

    // Inti permintaan owner: "tahun 2026 sampai 2025".
    expect(q.get("year"), "batas tahun tidak ikut — film 1955 pun ikut lolos").toBe(
      "2025-2026",
    );
  });

  it('"Update Terbaru" TANPA saringan genre — owner: "semua genre boleh masuk"', () => {
    const q = new URL(chip.get("Update Terbaru")!, "https://x").searchParams;
    expect(q.get("sort")).toBe("terbaru");
    expect(q.get("genre"), "ada saringan genre padahal semua genre boleh masuk").toBeNull();
    expect(q.get("cat"), "ada saringan kategori padahal semua genre boleh masuk").toBeNull();
  });

  it('"Terpopuler" diurutkan dari jumlah penonton', () => {
    const q = new URL(chip.get("Terpopuler")!, "https://x").searchParams;
    expect(q.get("sort")).toBe("populer");
  });

  it("penyaring tiap chip BENAR-BENAR dikenal /discover, bukan cuma terlihat benar", () => {
    // Diperiksa lewat `bacaFilter` — fungsi yang SUNGGUHAN dipakai halaman
    // tujuan. Inilah yang merah kalau suatu saat nama kuncinya berubah.
    for (const [label, href] of chip) {
      const sp = new URL(href, "https://x").searchParams;
      const f = bacaFilter(sp);
      for (const kunci of [...sp.keys()]) {
        expect(
          String(f[kunci as keyof typeof f]),
          `chip "${label}": nilai ?${kunci}=${sp.get(kunci)} dijatuhkan diam-diam`,
        ).toBe(sp.get(kunci));
      }
    }
  });

  it("katalog tanpa tahun: batas tahun DILEPAS, chipnya tetap berisi", () => {
    // Jaring pengaman. Chip yang memulangkan nol judul terbaca seperti chip
    // rusak — lebih baik daftar yang lebih luas daripada halaman kosong.
    const polos = chipDari(
      renderToStaticMarkup(createElement(LayarindoMenawarkan, { tahunBaru: null })),
    );
    const q = new URL(polos.get("Kualitas Terbaik")!, "https://x").searchParams;
    expect(q.get("year")).toBeNull();
    expect(q.get("rating"), "ambang rating ikut hilang padahal datanya ada").toBe("7");
  });
});

// ---------------------------------------------------------------------------
// FILM SAJA — owner 2026-11-29 sore, menunjuk tangkapan layar dengan tiga chip
// dikotaki merah: *"ketika saya klik update terbaru dracin nya ga usah kamu
// masukan, terpopuler, rekomendasi sama dracin nya ga usah kamu masukan juga
// cukup film2 saja"*.
//
// ⚠️ KENAPA DIJAGA: hilangnya satu parameter `kind=movie` TIDAK memunculkan
// error apa pun — chipnya tetap bisa diklik dan tetap memulangkan halaman
// penuh. Yang berubah cuma drama yang menyelinap kembali ke daftar, dan itu
// hanya ketahuan kalau ada manusia yang memeriksanya satu per satu.
// ---------------------------------------------------------------------------
describe("tiap chip memulangkan FILM SAJA (owner 2026-11-29 sore)", () => {
  const chip = [
    ...renderToStaticMarkup(
      createElement(LayarindoMenawarkan, { tahunBaru: "2025-2026" }),
    ).matchAll(/<a[^>]*href="([^"]+)"[^>]*>(?:<svg[\s\S]*?<\/svg>)?([^<]*)</g),
  ].map((m) => ({ label: m[2].trim(), href: m[1].replaceAll("&amp;", "&") }));

  it("keempat chip yang owner sebut tergambar semua", () => {
    expect(chip.map((c) => c.label)).toEqual([
      "Kualitas Terbaik",
      "Update Terbaru",
      "Terpopuler",
      "Rekomendasi",
    ]);
  });

  it("semuanya membawa kind=movie", () => {
    for (const { label, href } of chip) {
      expect(
        new URL(href, "https://x").searchParams.get("kind"),
        `chip "${label}" tidak membatasi ke film — dracin akan ikut masuk`,
      ).toBe("movie");
    }
  });

  it("nilai kind-nya DIKENAL /discover, bukan teks asing", () => {
    // Nilai asing dijatuhkan diam-diam ke "all" oleh `parseKind`, dan chipnya
    // akan terlihat bekerja sambil tetap memasukkan dracin.
    for (const { label, href } of chip) {
      const v = new URL(href, "https://x").searchParams.get("kind")!;
      expect(parseKind(v), `chip "${label}": kind=${v} jatuh diam-diam`).toBe(v);
    }
  });

  it("kind=movie benar-benar MEMBUANG drama & MEMPERTAHANKAN film", () => {
    // Diuji lewat kedua penyaring yang SUNGGUHAN dipakai halaman tujuan —
    // bukan lewat daftar. Katalog drama produksi nol yang ber-`kind: "movie"`,
    // jadi hasilnya memang "film saja".
    const drama = [
      { id: "serial", title: "Drama Serial", kind: undefined },
      { id: "film-katalog", title: "Film Katalog", kind: "movie" as const },
    ] as unknown as Parameters<typeof filterAndSortDramas>[0];
    expect(
      filterAndSortDramas(drama, { kind: "movie" }).map((d) => d.id),
      "drama berseri ikut lolos — dracin akan muncul lagi",
    ).toEqual(["film-katalog"]);

    // Sisi film: `kind=movie` TIDAK boleh ikut membuang film.
    expect(saringFilm([filmUji()], { kind: "movie" })).toHaveLength(1);
    expect(saringFilm([filmUji()], { kind: "series" })).toHaveLength(0);
  });

  it('chip "Rekomendasi" tombol tabnya dilepas — tak ada dua tombol kembar', () => {
    // Perannya diambil alih chip di atas. Kalau tombol tabnya ikut tergambar,
    // ada DUA tombol bertulisan "REKOMENDASI" bersebelahan — terbaca seperti
    // salah cetak, dan yang satu lagi tidak memfilter film.
    expect(
      TAB_TANPA_TOMBOL,
      "tombol tab REKOMENDASI masih digambar di sebelah chipnya",
    ).toContain("rekomendasi");
  });
});

// ---------------------------------------------------------------------------
// Chip TAHUN TERBARU ("2026") — owner 2026-11-29 menandai kotak kosong tepat
// di sebelah "Rekomendasi" dan meminta chip itu ada di sana.
//
// 🪤 KENAPA WAJIB DIJAGA: chip ini DULU ADA tapi HILANG-MUNCUL SENDIRI. Ia
// lahir sebagai tombol TAB dari `daftarTab`, yang menambahkan tab tahun hanya
// kalau `tahunTerbaru(dramas)` menemukan tahun 4-angka di katalog DRAMA. Saat
// halaman dibangun, katalog dibaca dari cadangan `data/dramas.json` — 0 dari
// 34 judul di sana punya tahun. Jadi HTML hasil build nol chip tahun, lalu
// chipnya muncul sendiri 60 detik kemudian saat halaman disegarkan dari
// database. Nol error, cuma tombol yang kadang ada kadang tidak.
// ---------------------------------------------------------------------------
describe('chip tahun terbaru "2026" (owner 2026-11-29)', () => {
  const chipDari = (markup: string) =>
    [
      ...markup.matchAll(
        /<a[^>]*href="([^"]+)"[^>]*>(?:<svg[\s\S]*?<\/svg>)?([^<]*)</g,
      ),
    ].map((m) => ({ label: m[2].trim(), href: m[1].replaceAll("&amp;", "&") }));

  const chip = chipDari(
    renderToStaticMarkup(
      createElement(LayarindoMenawarkan, {
        tahunBaru: "2025-2026",
        tahunTeratas: "2026",
      }),
    ),
  );

  it("tergambar sebagai chip TERAKHIR, sesudah Rekomendasi", () => {
    expect(chip.map((c) => c.label)).toEqual([
      "Kualitas Terbaik",
      "Update Terbaru",
      "Terpopuler",
      "Rekomendasi",
      "2026",
    ]);
  });

  it("menyaring tahun itu, dan film saja", () => {
    const q = new URL(chip.at(-1)!.href, "https://x").searchParams;
    expect(q.get("year"), "chip tahun tidak membawa penyaring tahun").toBe("2026");
    expect(q.get("kind"), "dracin akan ikut masuk").toBe("movie");
  });

  it("TIDAK digambar kalau katalog tak punya tahun sama sekali", () => {
    // Lebih baik chipnya absen daripada chip bertuliskan "null".
    const polos = chipDari(
      renderToStaticMarkup(
        createElement(LayarindoMenawarkan, {
          tahunBaru: null,
          tahunTeratas: null,
        }),
      ),
    );
    expect(polos).toHaveLength(4);
    expect(polos.map((c) => c.label)).not.toContain("");
  });

  it("tombol TAB tahun dilepas — tak ada dua tombol bertulisan sama", () => {
    // Tanpa ini, setiap kali halaman disegarkan dari database (katalog hidup
    // PUNYA tahun) akan muncul tombol tab "2026" kedua di sebelah chipnya.
    expect(
      TAB_TANPA_TOMBOL,
      "tombol tab tahun masih digambar — akan kembar dengan chipnya",
    ).toContain("tahun");
  });

  it("dioper di KEDUA pemasangan chip", () => {
    // Kalau cuma satu, chipnya muncul/hilang tepat saat halaman selesai
    // dimuat — persis gejala yang baru saja diperbaiki.
    const badan = tanpaKomentar(
      readFileSync("app/components/beranda/BadanKatalog.tsx", "utf-8"),
    );
    expect(
      (badan.match(/tahunTeratas=\{tahunTeratas\}/g) ?? []).length,
      "batas tahun chip tidak dioper di kedua pemasangan",
    ).toBe(2);
  });
});
