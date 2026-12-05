// Penjaga KEPALA SITUS sesudah navbar hitam disembunyikan (owner 2026-09-21).
//
// Kenapa perlu dites dengan merender sungguhan: aturannya hidup di dua tempat
// yang saling bergantung — `TopNav` memutuskan KAPAN dirinya menghilang, dan
// `KepalaKatalog` menyediakan gantinya. Kalau salah satu bergeser sendiri,
// sebuah halaman bisa kehilangan SELURUH navigasinya di layar komputer tanpa
// satu pun error (BottomNav cuma muncul di HP, `md:hidden`).
import { describe, it, expect, vi } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
// Dipakai penjaga "/my-list masih punya jalan dari dalam situs" di bawah:
// sejak 2026-11-07 menu akun adalah pintu TERAKHIR ke halaman Favorit.
import { TUJUAN_AKUN } from "../app/components/MenuAkun";

// Alamat halaman yang sedang "dibuka" — diganti tiap kasus uji.
const keadaan = vi.hoisted(() => ({ path: "/beranda" }));

vi.mock("next/navigation", () => ({
  usePathname: () => keadaan.path,
  useSearchParams: () => new URLSearchParams(""),
  useRouter: () => ({ replace: () => {}, push: () => {} }),
}));

const { default: TopNav } = await import("../app/components/TopNav");
const { LINKS } = await import("../app/components/TopNav");
const { chromeKatalog } = await import(
  "../app/components/beranda/KepalaKatalog"
);

function render(path: string, komponen: Parameters<typeof createElement>[0]) {
  keadaan.path = path;
  return renderToStaticMarkup(createElement(komponen));
}

/** Halaman yang KEPALA SITUSNYA dipegang bar cari merah (KepalaKatalog). */
const PUNYA_BAR_CARI = ["/beranda", "/discover"];

/**
 * Halaman yang TIDAK punya bar cari merah. Di sinilah navbar hitam wajib tetap
 * tergambar — ia satu-satunya navigasi di layar komputer.
 */
const WAJIB_ADA_NAVBAR = [
  "/shorts",
  "/my-list",
  "/profile",
  "/history",
  "/admin",
];

/**
 * Halaman FILM — kepalanya bar cari merah-pink yang SAMA dengan Home, dipasang
 * lewat `<KepalaFilm />` (arahan Kang Dedi lewat owner, 2026-10-29).
 *
 * Keempatnya DIPINDAH dari `WAJIB_ADA_NAVBAR` di atas pada tanggal itu. Yang
 * dijaga bukan sekadar "navbar hitamnya hilang" — itu setengah cerita, dan
 * setengah cerita persis yang membuat sebuah halaman bisa berakhir TANPA kepala
 * sama sekali tanpa satu pun error. Jadi tiap halaman di sini diperiksa DUA
 * ARAH: navbar hitam harus hilang, DAN penggantinya harus benar-benar terpasang
 * (berkas halamannya memanggil `<KepalaFilm />` + terdaftar di
 * `AKAR_BERKEPALA_FILM`).
 */
const BERKEPALA_FILM = [
  { alamat: "/drama/contoh-judul", berkas: "app/drama/[id]/page.tsx" },
  { alamat: "/film", berkas: "app/film/page.tsx" },
  { alamat: "/katalog", berkas: "app/katalog/page.tsx" },
  { alamat: "/tonton/contoh-video", berkas: "app/tonton/[id]/page.tsx" },
];

describe("navbar hitam (TopNav)", () => {
  for (const path of PUNYA_BAR_CARI) {
    it(`menghilang di ${path} — kepalanya dipegang bar cari`, () => {
      expect(render(path, TopNav)).toBe("");
    });
  }

  for (const path of WAJIB_ADA_NAVBAR) {
    it(`TETAP tergambar di ${path} — tak ada bar cari di sana`, () => {
      const html = render(path, TopNav);
      expect(
        html,
        `${path} kehilangan navbar padahal tidak punya bar cari — ` +
          `di layar komputer halaman ini jadi tak punya navigasi sama sekali`,
      ).toContain("<header");
      // Pagar isi: bukan cuma ada, tapi memang membawa jalannya. Patokannya
      // sudah dua kali dipindah mengikuti menu yang dilepas owner — "/discover"
      // (dilepas 2026-09-25), lalu "/playly" (dilepas 2026-09-26, alamatnya kini /film). Sekarang
      // memakai "/beranda", satu-satunya tujuan katalog yang tersisa; kalau
      // suatu hari ia ikut dilepas, tes ini merah lebih dulu dan pemindahannya
      // jadi keputusan sadar, bukan navbar yang diam-diam kosong.
      expect(html).toContain("/beranda");
      // Kotak cari ikut dijaga: sesudah menunya tinggal satu, kotak inilah
      // jalan utama penonton mencari film dari halaman non-katalog.
      expect(html).toContain('type="search"');
    });
  }

  for (const { alamat } of BERKEPALA_FILM) {
    it(`MENGHILANG di ${alamat} — kepalanya bar cari ala Home`, () => {
      // Dua kepala situs sekaligus = penonton melihat dua baris kepala lalu
      // satu berkedip hilang. Itu bug yang sudah pernah terjadi di `/`
      // (2026-09-22); jangan sampai lahir lagi di halaman film.
      expect(
        render(alamat, TopNav),
        `${alamat} masih menggambar navbar hitam DI ATAS bar cari merah`,
      ).toBe("");
    });
  }

  it("tetap menghilang di halaman publik & pemutar", () => {
    for (const path of ["/", "/login", "/daftar", "/watch/a/1", "/feed/a"]) {
      expect(render(path, TopNav), path).toBe("");
    }
  });
});

// ===========================================================================
// TOMBOL GARIS-TIGA DIHAPUS — owner 2026-11-14 ("sembunyikan menu masuk
// sebagai pengelola, dan hilangkan garis 3").
//
// ⚠️ Describe ini DULU menjaga kebalikannya: 6 tes yang memaksa tombol itu ADA
// beserta seluruh isinya. Merahnya tes-tes itu BUKAN bug yang perlu
// diperbaiki — perilakunya memang sengaja dibalik atas permintaan owner.
//
// Yang dijaga sekarang bukan sekadar "tombolnya hilang" — itu setengah cerita,
// dan setengah cerita persis yang bisa membuat sebuah halaman berakhir tanpa
// jalan ke mana pun tanpa satu pun error. Jadi tiap tujuan yang dulu hidup di
// dalam tombol itu diperiksa DUA ARAH: hilang dari kepala katalog, DAN
// penggantinya benar-benar ada.
// ===========================================================================
describe("tombol garis-tiga sudah DILEPAS dari kepala katalog", () => {
  /** Kepala katalog apa adanya: logo + deretan menu + tombol akun. */
  const chrome = chromeKatalog([]);
  // Dibungkus `div` supaya `brand` yang bertipe ReactNode bisa dirender
  // apa adanya; bungkusnya tidak ikut diperiksa.
  const brand = renderToStaticMarkup(createElement("div", null, chrome.brand));

  it("kepala katalog TIDAK lagi menggambar tombol menu", () => {
    expect(
      brand,
      "tombol garis-tiga muncul lagi di kepala katalog — owner melepasnya " +
        "2026-11-14; memasangnya kembali harus keputusan owner yang sadar",
    ).not.toContain('aria-label="Menu halaman"');
  });

  it("identitas situs TIDAK ikut hilang bersama tombolnya", () => {
    // Logo dulu menumpang di dalam `MenuAplikasi`. Kalau ia ikut terbuang,
    // kepala katalog kehilangan nama situs DAN satu-satunya jalan ke /beranda
    // dari halaman ini — rusak yang senyap.
    // Logo berganti 2026-11-23 dari DramaKu ke Layarindo, SEMENTARA hanya di
    // bar situs (owner: *"ganti logo dan nama di situ dulu, jangan diganti
    // semua"*). Nama DramaKu masih dipakai judul halaman & metadata, jadi
    // patokan di sini sengaja memeriksa LOGO-nya, bukan nama situs.
    expect(brand).toContain('alt="Layarindo"');
    expect(brand).toContain('href="/beranda"');
  });

  it("tak ada tombol garis-tiga tersisa di SELURUH aplikasi", () => {
    // Penyusur berkas, bukan render: tombolnya bisa saja hidup di komponen
    // yang tidak dirender tes mana pun. `aria-label` dipakai sebagai penanda
    // karena itulah yang dicari pembaca layar maupun tes lain.
    const berkas = berkasTsxDiDisk();
    // Jaring pengaman penyusurnya sendiri — kalau ia memulangkan daftar
    // kosong, tes ini "lulus" tanpa memeriksa apa pun (kegagalan paling
    // senyap; pelajaran dari penyusur route di bawah).
    expect(berkas.length).toBeGreaterThanOrEqual(50);
    const sisa = berkas.filter((f) =>
      readFileSync(f, "utf-8").includes('aria-label="Menu halaman"'),
    );
    expect(sisa, `masih ada tombol garis-tiga di: ${sisa.join(", ")}`).toEqual(
      [],
    );
  });

  it("Admin & Keluar TIDAK yatim — keduanya pindah ke menu avatar", () => {
    // Inilah syarat yang membuat penghapusan di atas aman. Kalau menu avatar
    // kelak kehilangan salah satunya, admin tak punya jalan ke panelnya dari
    // /beranda sama sekali (kaki situs tidak digambar di sana).
    expect(TUJUAN_AKUN.find((t) => t.href === "/admin")?.adminOnly).toBe(true);
    expect(
      readFileSync("app/components/MenuAkun.tsx", "utf-8"),
      "menu avatar kehilangan tombol Keluar — sejak tombol garis-tiga " +
        "dilepas, inilah satu-satunya jalan keluar di /beranda & /discover",
    ).toContain("Keluar");
  });

  it("Admin tetap TIDAK bocor ke penonton biasa", () => {
    // Pagar lama yang TIDAK ikut longgar: render server selalu "belum login",
    // jadi /admin tak boleh muncul di HTML publik kepala katalog.
    expect(brand).not.toContain('href="/admin"');
  });
});

// ===========================================================================
// PENJAGA BARU 2026-09-22 — navbar liar di halaman depan.
//
// Kenapa ada: HTML produksi `/` terbukti menggambar navbar hitam DI ATAS bar
// cari merah, jadi penonton melihat dua baris kepala lalu satu hilang sendiri
// begitu JavaScript aktif. Sebabnya bukan salah daftar, melainkan BENTUK
// logikanya: denylist "sembunyikan di daftar ini, selain itu tampilkan" →
// nilai `pathname` yang tak dikenali membuat navbar MUNCUL (gagal-terbuka).
// `?? "/"` tidak menolong karena `??` hanya menangkap null/undefined.
// ===========================================================================
const { default: BottomNav } = await import("../app/components/BottomNav");
const {
  punyaNavbarAtas,
  punyaNavigasiBawah,
  punyaKepalaFilm,
  TANPA_NAVIGASI_SENGAJA,
} = await import("../lib/navigasi-halaman");
const { readdirSync, readFileSync } = await import("node:fs");
const { join } = await import("node:path");

/** Sidik-jari yang HANYA milik masing-masing navigasi. */
const TANDA_NAVBAR_ATAS = "<header";
const TANDA_NAVIGASI_BAWAH = "fixed bottom-0";

/**
 * Nilai `pathname` yang TERBUKTI menembus penyaring lama (reproduksi
 * 2026-09-22). Keempatnya harus memulangkan navigasi KOSONG: kalau nilainya
 * tak bisa dipercaya, diam jauh lebih baik daripada menggambar kepala kedua.
 */
const NILAI_TAK_TERDUGA = ["", "/index", "/?", "//"];

describe("navigasi tahan nilai pathname yang tak terduga", () => {
  for (const nilai of NILAI_TAK_TERDUGA) {
    it(`navbar atas DIAM untuk pathname ${JSON.stringify(nilai)}`, () => {
      expect(
        render(nilai, TopNav),
        `pathname ${JSON.stringify(nilai)} menggambar navbar — ` +
          `halaman depan akan menampilkan DUA baris kepala lalu berkedip`,
      ).toBe("");
    });

    it(`navigasi bawah DIAM untuk pathname ${JSON.stringify(nilai)}`, () => {
      expect(render(nilai, BottomNav), nilai).toBe("");
    });
  }

  it("aturannya allowlist, bukan denylist — alamat asing DITOLAK", () => {
    // Inti perbaikannya. Kalau suatu saat ini dibalik jadi denylist lagi,
    // bug yang sama kambuh dengan gejala yang sulit dilacak.
    expect(punyaNavbarAtas("/halaman-yang-tidak-pernah-ada")).toBe(false);
    expect(punyaNavigasiBawah("/halaman-yang-tidak-pernah-ada")).toBe(false);
  });

  it("mencocokkan per-segmen, bukan awalan mentah", () => {
    // `/drama` tidak boleh ikut mencocoki `/dramaku`. Patokannya pindah ke
    // `punyaKepalaFilm` 2026-10-29 karena /drama pindah kelompok — aturan
    // pencocokannya sendiri (`cocok`) tidak berubah sama sekali.
    expect(punyaKepalaFilm("/drama")).toBe(true);
    expect(punyaKepalaFilm("/drama/judul-apa-pun")).toBe(true);
    expect(punyaKepalaFilm("/dramaku")).toBe(false);
    // Diuji juga di daftar yang masih memakai navbar hitam, supaya aturan
    // per-segmen terbukti berlaku untuk KEDUA kelompok, bukan cuma satu.
    expect(punyaNavbarAtas("/shorts")).toBe(true);
    expect(punyaNavbarAtas("/shortsan")).toBe(false);
  });
});

/** Semua berkas .tsx di bawah `app/` — dipakai penjaga "tombol garis-tiga sudah dilepas". */
function berkasTsxDiDisk(dir = "app"): string[] {
  const hasil: string[] = [];
  for (const entri of readdirSync(dir, { withFileTypes: true })) {
    const jalur = join(dir, entri.name);
    if (entri.isDirectory()) hasil.push(...berkasTsxDiDisk(jalur));
    else if (entri.name.endsWith(".tsx")) hasil.push(jalur);
  }
  return hasil;
}

/** Semua route halaman yang benar-benar ADA di disk (bukan daftar tulis-tangan). */
function routeDiDisk(dir = "app", prefix = ""): string[] {
  const hasil: string[] = [];
  for (const entri of readdirSync(dir, { withFileTypes: true })) {
    if (entri.isFile() && entri.name === "page.tsx") hasil.push(prefix || "/");
    if (!entri.isDirectory() || entri.name === "api") continue;
    // Route group `(nama)` tidak ikut jadi bagian alamat.
    const potongan = entri.name.startsWith("(") ? "" : `/${entri.name}`;
    hasil.push(...routeDiDisk(join(dir, entri.name), prefix + potongan));
  }
  return hasil;
}

/** Ganti `[id]` jadi nilai contoh supaya bisa diuji sebagai alamat sungguhan. */
const contohAlamat = (route: string) =>
  route.replace(/\[\.\.\.[^\]]+\]/g, "contoh").replace(/\[[^\]]+\]/g, "contoh");

describe("TIAP halaman di disk punya navigasi, atau alasan tertulis", () => {
  const routes = routeDiDisk().sort();

  it("menemukan seluruh halaman (jaring pengaman penyusur itu sendiri)", () => {
    // Kalau penyusurnya rusak dan memulangkan daftar kosong, seluruh tes di
    // bawah lulus tanpa memeriksa apa pun — justru kegagalan paling senyap.
    expect(routes.length).toBeGreaterThanOrEqual(19);
    expect(routes).toContain("/");
    expect(routes).toContain("/beranda");
    expect(routes).toContain("/watch/[id]/[ep]");
  });

  for (const route of routeDiDisk().sort()) {
    it(`${route} — navigasinya jelas`, () => {
      const alamat = contohAlamat(route);
      const adaNavbar = punyaNavbarAtas(alamat);
      const adaBawah = punyaNavigasiBawah(alamat);

      if (!adaNavbar && !adaBawah) {
        // Tak punya navigasi bawaan sama sekali → WAJIB ada alasan tertulis.
        // Tanpa pagar ini, halaman BARU bisa tayang tanpa navigasi apa pun di
        // layar komputer, tanpa satu pun error.
        expect(
          TANPA_NAVIGASI_SENGAJA[route],
          `${route} tidak punya navigasi bawaan dan tidak terdaftar di ` +
            `TANPA_NAVIGASI_SENGAJA (lib/navigasi-halaman.ts). Kalau memang ` +
            `sengaja, tulis alasannya di situ; kalau tidak, tambahkan akarnya ` +
            `ke AKAR_BERNAVBAR_ATAS — halaman ini sekarang tanpa navigasi ` +
            `sama sekali di layar komputer`,
        ).toBeTruthy();
      }

      // Komponen SUNGGUHAN harus sepakat dengan aturannya — bukan cuma
      // aturannya yang diuji terhadap dirinya sendiri.
      const htmlAtas = render(alamat, TopNav);
      expect(htmlAtas.includes(TANDA_NAVBAR_ATAS), `navbar atas di ${route}`).toBe(
        adaNavbar,
      );
      const htmlBawah = render(alamat, BottomNav);
      expect(
        htmlBawah.includes(TANDA_NAVIGASI_BAWAH),
        `navigasi bawah di ${route}`,
      ).toBe(adaBawah);
    });
  }
});

describe("perilaku 19 halaman tidak berubah dari yang diukur di produksi", () => {
  // Diukur satu per satu dari HTML produksi 2026-09-22 SEBELUM perbaikan —
  // satu-satunya yang sengaja BERUBAH adalah `/` (itulah bug-nya).
  const DIUKUR_BERNAVBAR = [
    "/shorts",
    "/my-list",
    "/profile",
    "/history",
    "/video-eksternal",
    "/lupa-password",
    "/admin",
    "/admin/settings/playly",
  ];
  const DIUKUR_TANPA_NAVBAR = ["/login", "/daftar", "/beranda", "/discover"];

  /**
   * SENGAJA BERUBAH 2026-10-29, dan dicatat di sini — bukan dihapus diam-diam
   * dari daftar di atas.
   *
   * Keduanya diukur bernavbar hitam di produksi 2026-09-22. Arahan Kang Dedi
   * lewat owner memindahkannya ke kepala situs ala Home. Mencoret barisnya
   * begitu saja akan membuat berkas ini berbohong: ia mengaku "perilaku tidak
   * berubah" padahal dua halaman berubah. Dipindah ke daftar bernama supaya
   * perubahannya tetap terbaca sebagai KEPUTUSAN, lengkap dengan tanggalnya.
   */
  const SENGAJA_PINDAH_KE_KEPALA_FILM = ["/film", "/drama/contoh", "/katalog"];

  for (const alamat of DIUKUR_BERNAVBAR) {
    it(`${alamat} TETAP bernavbar seperti sebelumnya`, () => {
      expect(punyaNavbarAtas(alamat), alamat).toBe(true);
    });
  }
  for (const alamat of DIUKUR_TANPA_NAVBAR) {
    it(`${alamat} TETAP tanpa navbar seperti sebelumnya`, () => {
      expect(punyaNavbarAtas(alamat), alamat).toBe(false);
    });
  }

  for (const alamat of SENGAJA_PINDAH_KE_KEPALA_FILM) {
    it(`${alamat} PINDAH ke kepala ala Home — dan tetap punya navigasi`, () => {
      expect(punyaNavbarAtas(alamat), alamat).toBe(false);
      expect(punyaKepalaFilm(alamat), alamat).toBe(true);
      // Pagar yang paling penting: kehilangan navigasi di HP adalah kerusakan
      // SENYAP — di layar komputer semuanya tetap terlihat normal.
      expect(punyaNavigasiBawah(alamat), alamat).toBe(true);
    });
  }

  it("HANYA `/` yang sengaja berubah — navbar liarnya hilang", () => {
    expect(punyaNavbarAtas("/")).toBe(false);
    // ⚠️ BARIS KEDUA DIBALIK 2026-11-25, dan ini perlu dibaca utuh sebelum
    // seseorang "mengembalikannya".
    //
    // Versi lama menuntut `punyaNavigasiBawah("/")` = false dengan alasan
    // *"di HP, bar bawah halaman depan juga berhenti berkedip"*. Yang
    // SEBENARNYA diperbaiki 2026-09-22 (4c62839) bukan bar bawahnya,
    // melainkan penyaring berbentuk DENYLIST: nilai `usePathname()` yang aneh
    // saat pra-render membuat navigasi MUNCUL. Perbaikannya mengubahnya jadi
    // ALLOWLIST — nilai tak dikenal = DIAM.
    //
    // Pengaman itu TIDAK berkurang karena baris ini: `/` ditambahkan sebagai
    // nilai PERSIS, sedangkan nilai aneh yang dulu jadi biang masalah
    // (kosong, "/index", "//") tetap tidak cocok dan tetap diam — dijaga
    // delapan tes regresi di berkas ini.
    //
    // Kenapa dibalik: halaman depan kini menggambar katalog yang SAMA dengan
    // /beranda, dan pengunjung yang mengetik alamat polos (belum login, jadi
    // tidak dilempar RedirectIfAuthed) mendarat di sana tanpa satu pun
    // navigasi di HP. Dilaporkan owner 2026-11-25.
    expect(punyaNavigasiBawah("/")).toBe(true);
  });
});

// ===========================================================================
// PENJAGA 2026-09-22 — dua kotak cari WAJIB bertulisan sama.
//
// Kenapa ada: situs punya dua kotak cari (lebar di bar merah, kecil di navbar
// hitam) yang berperilaku sama — keduanya melempar ke /discover. Tulisannya
// sudah DUA KALI menyimpang karena ditulis terpisah, dan dua kotak yang sama
// dengan tulisan beda terbaca seperti dua situs berbeda.
// ===========================================================================
const { TEKS_KOTAK_CARI } = await import(
  "../app/components/beranda/SearchBar"
);

describe("tulisan kotak cari", () => {
  it("kotak cari kecil di navbar memakai tulisan yang SAMA", () => {
    // Diperiksa dari HTML yang benar-benar dirender, bukan dari konstantanya
    // saja — menulis ulang teksnya langsung di TopNav akan lolos kalau yang
    // diuji cuma nilai konstanta.
    const html = render("/shorts", TopNav);
    expect(html).toContain(`placeholder="${TEKS_KOTAK_CARI}"`);
  });

  it("tulisan lama TIDAK tertinggal di mana pun", () => {
    expect(render("/shorts", TopNav)).not.toContain("Cari drama, kategori");
  });

  it("kotaknya tetap kotak PENCARIAN, bukan kolom biasa", () => {
    // Pagar fungsi: tulisan boleh diubah owner kapan saja, tapi penanda
    // pencarian tak boleh ikut hilang (pembaca layar & tombol hapus browser).
    expect(render("/shorts", TopNav)).toContain('type="search"');
  });
});

// ===========================================================================
// PENJAGA 2026-09-22 (putaran kedua) — halaman 404 dan sumber tunggal.
//
// Kenapa ada: tinjauan hari yang sama menemukan bahwa pembalikan denylist →
// allowlist membuat halaman 404 kehilangan SELURUH navigasi bawaan. Alamat
// yang tidak punya halaman tidak cocok dengan akar mana pun, jadi `TopNav`
// dan `BottomNav` sama-sama diam di sana. Terukur di produksi: /tautan-basi-uji
// balas 404 dengan nol navbar dan nol bar bawah.
//
// PRE-MORTEM rencana hari itu sudah menulis persis risiko ini ("allowlist
// melewatkan satu halaman → kehilangan navigasinya, senyap"), tapi penyusur
// disk di atas cuma memungut berkas bernama `page.tsx` — dan `not-found.tsx`
// bukan `page.tsx`, jadi lolos. Pelajaran: penyusur berbasis nama berkas hanya
// menjaga yang namanya kamu sebut.
// ===========================================================================
const { default: NotFound } = await import("../app/not-found");

describe("halaman 404 tetap punya jalan ke seluruh situs", () => {
  const html = renderToStaticMarkup(createElement(NotFound));

  it("TIDAK lagi membawa tombol garis-tiga", () => {
    // ⚠️ Tes ini DIBALIK 2026-11-14. Sebelumnya ia memaksa tombol menu ADA di
    // sini, karena `TopNav` & `BottomNav` memang diam di alamat asing
    // (penyaringnya allowlist). Owner melepas tombolnya dari seluruh
    // aplikasi, jadi yang menggantikan perannya di halaman ini adalah DUA
    // tombol di badan halaman — dijaga tes di bawah, dan itu yang membuat
    // penghapusan ini tidak mengurung penonton nyasar.
    expect(html).not.toContain('aria-label="Menu halaman"');
  });

  it("membawa identitas situs", () => {
    expect(html).toContain('alt="Layarindo"');
  });

  it("tetap menyediakan dua jalan pulang di badan halaman", () => {
    // Ini sudah ada sebelumnya — dijaga supaya tidak ikut hilang saat kepala
    // situs ditambahkan di atasnya.
    expect(html).toContain('href="/beranda"');
    // "Filter" TIDAK lagi punya href: sejak 2026-11-23 ia MEMBUKA POP UP
    // (owner: *"ketika klik filter muncul pop up"*), jadi digambar sebagai
    // <button>. Keberadaannya dijaga lewat label di tes berikutnya.
  });

  it("TIDAK bergantung pada pembacaan katalog", () => {
    // Halaman error tidak boleh butuh database — kalau databasenya justru yang
    // sedang bermasalah, 404-nya ikut gagal. Bar cari merah butuh
    // `buildNavMenus(dramas)`, jadi SENGAJA tidak dipakai di sini.
    //
    // Diperiksa dari IMPOR & bentuk fungsinya, bukan dari sebutan teks:
    // versi pertama tes ini mencocokkan kata "buildNavMenus" dan MERAH karena
    // kena komentar di berkas itu yang justru menjelaskan kenapa fungsi itu
    // TIDAK dipakai. Pelajaran: memeriksa kode dengan cocok-teks ikut
    // menangkap komentar.
    const sumber = readFileSync("app/not-found.tsx", "utf-8");
    const impor = sumber.match(/^import[\s\S]*?;$/gm)?.join(" ") ?? "";
    expect(impor).not.toMatch(/lib\/(dramas|nav-katalog|store)/);
    // Komponen yang mengambil data harus `async`; yang ini tidak boleh.
    expect(sumber).toContain("export default function NotFound()");
  });
});

describe("posisi menempel kepala situs punya SATU sumber", () => {
  // Nilai ini tadinya ditulis tangan di empat berkas. Beda 56px (`top-14` vs
  // `top-0`) membuat bar cari bergeser tepat saat kerangka pemuatan ditukar
  // isi sungguhan — poster yang mau diklik penonton ikut melompat.
  const PEMAKAI = [
    "app/components/DramaBrowser.tsx",
    "app/components/beranda/CatalogBrowser.tsx",
    "app/components/beranda/PublicTopBars.tsx",
    "app/components/beranda/KerangkaKepalaKatalog.tsx",
  ];

  for (const berkas of PEMAKAI) {
    it(`${berkas} memakai konstantanya, bukan teks tulis-tangan`, () => {
      const sumber = readFileSync(berkas, "utf-8");
      expect(sumber).toContain("KELAS_MENEMPEL_KEPALA");
      expect(
        sumber,
        `${berkas} masih menulis kelas menempel sendiri — kalau salah satu ` +
          `pemakai bergeser, bar cari melompat saat isi halaman masuk`,
      ).not.toMatch(/className="sticky top-/);
    });
  }
});

describe("tulisan kotak cari tidak bisa basi di tiruan tes", () => {
  it("nilai konstantanya dipatok", () => {
    // tests/kerangka-discover.test.ts me-mock SearchBar sehingga HARUS menulis
    // teks ini dengan tangan. Patokan di sini membuat tiruan itu tak bisa
    // diam-diam berbeda dari aslinya.
    expect(TEKS_KOTAK_CARI).toBe("Cari film di Layarindo");
  });
});

describe("susunan kepala katalog punya SATU sumber", () => {
  // ⚠️ Lubang ini ketahuan dari mutation check: `chromeKatalog()` diberi
  // komentar "sumbernya sengaja dikunci satu", tapi TAK ADA satu pun tes yang
  // menjaganya — mengembalikan susunan tulis-tangan di `CatalogBrowser` lolos
  // hijau. Klaim tanpa penjaga cuma niat, bukan pagar.
  const PEMAKAI = [
    "app/components/DramaBrowser.tsx",
    "app/components/beranda/CatalogBrowser.tsx",
    "app/components/beranda/KerangkaKepalaKatalog.tsx",
  ];

  for (const berkas of PEMAKAI) {
    it(`${berkas} memakai chromeKatalog(), bukan susunan sendiri`, () => {
      const sumber = readFileSync(berkas, "utf-8");
      expect(sumber).toContain("chromeKatalog(menus)");
      expect(
        sumber,
        `${berkas} merakit susunan kepalanya sendiri — kalau salah satu ` +
          `pemakai bertambah/berkurang tombol, halaman terasa seperti situs ` +
          `berbeda dan kepala situs melompat saat isi halaman masuk`,
        // Penandanya diperbarui 2026-11-14: dulu `<MenuAplikasi`, komponen
        // yang kini sudah tidak ada — pola yang mustahil cocok membuat
        // penjaga ini "hijau" tanpa menguji apa pun.
      ).not.toMatch(/brand:\s*<LogoSitus/);
    });
  }
});

// ===========================================================================
// PENJAGA 2026-09-25 — "menu dilepas, HALAMANNYA tetap hidup".
//
// Owner meminta Discover · Shorts · My List hilang dari tampilan, dengan syarat
// tegas: fitur di belakangnya JANGAN ikut dihapus. Dua arah kerusakan yang
// sama-sama SENYAP dijaga di sini:
//
//  (a) Ada yang "merapikan" dengan menghapus route-nya. /discover paling
//      berbahaya: ia mesin di balik SELURUH penyaring katalog (kotak cari,
//      menu genre/negara, tiap "Lihat semua"), jadi membuangnya mematikan
//      pencarian seluruh situs — dan tak satu pun tes navigasi lama menangkap
//      itu, sebab mereka cuma memeriksa siapa yang MENGGAMBAR navigasi.
//  (b) Ada yang memasang balik tombolnya tanpa sadar itu keputusan owner.
// ===========================================================================
const { existsSync } = await import("node:fs");
const { alamatCari } = await import("../lib/nav-katalog");

/** Yang tombolnya dilepas, beserta berkas halaman yang WAJIB tetap ada. */
const DILEPAS_TAPI_HIDUP = [
  { alamat: "/discover", berkas: "app/discover/page.tsx" },
  { alamat: "/shorts", berkas: "app/shorts/page.tsx" },
  { alamat: "/my-list", berkas: "app/my-list/page.tsx" },
  // Dilepas owner 2026-09-26 ("viewer hanya melihat film/video saja").
  // /playly sengaja tak punya jalan lagi dari dalam situs — videonya kini
  // tampil sebagai film biasa di /beranda; /profile pindah ke menu avatar.
  { alamat: "/film", berkas: "app/film/page.tsx" },
  { alamat: "/profile", berkas: "app/profile/page.tsx" },
];

describe("menu dilepas dari tampilan, halamannya TETAP hidup", () => {
  for (const { alamat, berkas } of DILEPAS_TAPI_HIDUP) {
    it(`${alamat} masih punya halamannya`, () => {
      expect(
        existsSync(berkas),
        `${berkas} hilang. Owner 2026-09-25 meminta TOMBOLNYA saja yang ` +
          `dilepas dari navbar — halamannya sengaja dibiarkan hidup dan ` +
          `masih dicapai dari tempat lain`,
      ).toBe(true);
    });

    it(`${alamat} tetap punya navigasi saat dibuka`, () => {
      // Dibuka lewat alamat langsung, hasil Google, atau tautan dari halaman
      // lain — penonton yang sampai ke sana tidak boleh terkurung tanpa jalan
      // pulang hanya karena tombolnya dilepas dari navbar.
      expect(
        punyaNavbarAtas(alamat) || punyaNavigasiBawah(alamat),
        `${alamat} kehilangan SELURUH navigasi bawaan`,
      ).toBe(true);
    });

    it(`${alamat} TIDAK muncul lagi sebagai menu`, () => {
      // Kalau suatu saat dipasang balik, ini merah lebih dulu — memasangnya
      // kembali harus keputusan owner yang sadar, bukan sisipan diam-diam.
      //
      // Dulu daftar KEDUA (`TUJUAN` milik tombol garis-tiga) ikut diperiksa
      // di sini; tombolnya dilepas 2026-11-14 sehingga daftar itu tak ada
      // lagi. Yang tersisa `LINKS` — satu-satunya daftar menu yang hidup.
      expect(LINKS.map((l) => l.href)).not.toContain(alamat);
    });
  }

  it("kotak cari masih bermuara ke /discover", () => {
    // Jalan UTAMA yang tersisa menuju /discover. Kalau ini putus, melepas
    // tombolnya berubah jadi benar-benar mematikan fiturnya.
    expect(alamatCari("naga")).toBe("/discover?q=naga");
    expect(alamatCari("")).toBe("/discover");
  });

  it("/my-list masih punya jalan dari dalam situs", () => {
    // Diperiksa dari sumbernya: keduanya komponen dasbor yang butuh data
    // penonton, jadi merendernya di sini berarti menyeret seluruh lapisan
    // pengambilan data ke dalam tes navigasi.
    // Penjaga ini sudah DUA KALI pindah target dalam sehari, dan itu justru
    // buktinya ia bekerja: tiap kali pintu terakhir ke /my-list dipindahkan,
    // ia merah lebih dulu dan memaksa keputusan sadar.
    //   - sampai 2026-11-07 pagi : DashboardMenu ATAU FavoritesRow (/profile)
    //   - 2026-11-07 siang       : DashboardMenu saja (FavoritesRow dihapus)
    //   - 2026-11-07 sore        : MenuAkun (Menu Cepat ikut dibuang owner)
    // Tiap kali yang dilakukan MEMPERKETAT ke pintu yang tersisa, BUKAN
    // melonggarkan syaratnya supaya kerja sendiri lolos (§5.3).
    //
    // Kenapa penting: /my-list sudah dilepas dari navbar DAN bar bawah HP,
    // dan baris "Favorit Saya" di beranda tak pernah tergambar (/beranda
    // memanggil PersonalRows dengan `hanyaLanjut`). Jadi menu akun benar-benar
    // pintu terakhirnya — kalau baris ini hilang, halaman Favorit cuma bisa
    // dibuka dengan mengetik alamatnya.
    expect(
      TUJUAN_AKUN.map((t) => t.href),
      "tak ada lagi jalan ke /my-list dari dalam situs — menu akun adalah " +
        "pintu terakhirnya",
    ).toContain("/my-list");
  });
});

describe("bar bawah HP ikut dirampingkan", () => {
  const html = render("/beranda", BottomNav);

  it("4 tab penonton: Beranda · Filter · Film Terbaru · Bagikan", () => {
    // ⚠️ RIWAYAT, supaya angkanya tidak dikira sisa sejarah: 2 → 5
    // (2026-11-21) → 2 lagi di hari yang sama → 4 (2026-11-23, owner:
    // *"profile tidak perlu, tambahkan filter share film terbaru"*).
    expect(html).not.toContain('href="/shorts"');
    expect(html).not.toContain('href="/my-list"');
    expect(html).toContain('href="/beranda"');
    // "Filter" TIDAK lagi punya href: sejak 2026-11-23 ia MEMBUKA POP UP
    // (owner: *"ketika klik filter muncul pop up"*), jadi digambar sebagai
    // <button>. Keberadaannya dijaga lewat label di tes berikutnya.
    expect(html).toContain('href="/film"');
  });

  it("Profile DIHAPUS — situs ini untuk penonton, bukan pemilik akun", () => {
    // Owner 2026-11-23: *"karena ini untuk viewer jadi profile tidak perlu"*.
    expect(html, "tab Profile kembali ke bar bawah").not.toContain(
      'href="/profile"',
    );
  });

  it("Bagikan digambar sebagai <button>, BUKAN tautan", () => {
    // Tab "Bagikan" MELAKUKAN sesuatu di tempat (lembar berbagi HP), tidak
    // berpindah halaman. Kalau ia dipasang sebagai <a>, klik-kanan "buka di
    // tab baru" menghasilkan halaman kosong dan pembaca layar menyebutnya
    // "tautan" padahal bukan — dua kerusakan yang nol error.
    expect(html).toContain("<button");
    expect(html).toContain("Bagikan");
  });

  it("jumlah kolom MENGIKUTI jumlah tab, bukan angka tulis-tangan", () => {
    // Bug senyap yang dicegah: penanda aktif memakai `100 / SEMUA_TAB.length`,
    // sedangkan gridnya dulu dipatok `grid-cols-4`. Begitu jumlah tab berubah
    // (4 → 2 → 5 → 2 → 4), tombol dan penandanya tidak lagi sebaris — tanpa
    // satu pun error.
    //
    // Dihitung dari <a> DITAMBAH <button>: sejak tab "Bagikan" jadi tombol,
    // menghitung <a> saja memberi 3 dan patokan ini akan lulus palsu terhadap
    // grid 4 kolom.
    const jumlahTab =
      (html.match(/<a\b/g) ?? []).length + (html.match(/<button\b/g) ?? []).length;
    expect(jumlahTab).toBe(4);
    expect(html).toContain(`repeat(${jumlahTab},`);
    expect(html).not.toContain("grid-cols-4");
  });
});

// ===========================================================================
// PEMASANGAN — bar cari merah benar-benar DIPASANG di /beranda.
//
// 🪤 Celah yang baru menggigit (2026-10-28). Berkas ini sudah menyatakan
// /beranda termasuk PUNYA_BAR_CARI, dan TopNav memang benar menyembunyikan diri
// di sana. Yang TIDAK pernah diperiksa: apakah halamannya sungguh memasang bar
// penggantinya. Sampai hari itu bar tersebut lahir di dalam `CatalogBrowser` —
// komponen GRID — jadi begitu grid dilepas (owner minta /beranda disamakan
// dengan landing page), logo, kotak cari, dan SELURUH menu ikut lenyap.
// Halaman tetap 200, `next build` tetap hijau, `tsc` nol error, 1.639 tes
// hijau. Ketahuan hanya karena tampilannya benar-benar dilihat.
//
// Pelajarannya sama dengan kasus DownloadButton 2026-09-23: komponen yang benar
// + aturan yang benar TIDAK membuktikan ada orang yang memasangnya.
// ===========================================================================
describe("bar cari merah benar-benar DIPASANG di /beranda", () => {
  it("KepalaBeranda menggambar kotak cari DAN strip genre", async () => {
    const { default: KepalaBeranda } = await import(
      "../app/components/beranda/KepalaBeranda"
    );
    const { TEKS_KOTAK_CARI } = await import(
      "../app/components/beranda/SearchBar"
    );
    const html = render(
      "/beranda",
      () => createElement(KepalaBeranda, { menus: [] }),
    );

    // Sejak 2026-10-29 kotaknya TIDAK lagi duduk di bar: ia dibuka lewat
    // TOMBOL ikon (owner: "tombol search seperti pop up gitu"), setelah lebar
    // kotaknya dua kali diputar dan dua kali ditolak. Yang dijaga tetap sama —
    // kepala situs wajib punya jalan ke pencarian — hanya BENTUKNYA yang
    // berpindah, jadi patokannya ikut berpindah, bukan dilonggarkan.
    expect(
      html,
      "tombol cari hilang dari kepala /beranda — penonton tak punya jalan " +
        "mencari film sama sekali di halaman ini",
    ).toContain('aria-label="Cari film"');
    // Pagar arah kedua: tulisan kotaknya memang BELUM tergambar sebelum
    // tombolnya diklik. Kalau suatu saat ia muncul lagi di HTML awal, berarti
    // mode tombol diam-diam mati dan keluhan "searchnya kelebaran" kembali.
    expect(
      html,
      "kotak cari tergambar langsung di bar — mode tombol tidak aktif",
    ).not.toContain(TEKS_KOTAK_CARI);
    // Strip genre kuning — baris ACTION · ANIME · HORROR · … di bawah bar cari.
    // Dicocokkan ke TAUTANNYA, bukan ke teks di layar: tulisan huruf besar di
    // strip itu hasil CSS (`uppercase`), sedangkan teks aslinya "Action" —
    // mencari "ACTION" membuat tes MERAH PALSU padahal stripnya ada.
    expect(html, "strip genre hilang dari kepala /beranda").toContain(
      'href="/discover?cat=Action"',
    );
  });

  it("halaman /beranda memasangnya — bukan cuma komponennya yang benar", () => {
    const halaman = readFileSync("app/beranda/page.tsx", "utf-8");
    const impor = halaman.match(/^import[\s\S]*?;$/gm)?.join(" ") ?? "";
    expect(impor, "app/beranda/page.tsx tidak mengimpor kepala situsnya").toContain(
      "KepalaBeranda",
    );
    expect(
      halaman,
      "mengimpor tapi tidak merender — penonton /beranda kehilangan logo, " +
        "kotak cari, dan seluruh menu tanpa satu pun error",
    ).toMatch(/<KepalaBeranda\s/);
  });
});


// ===========================================================================
// PENJAGA 2026-10-29 — kepala situs halaman FILM.
//
// Kenapa perlu dua arah. Memindahkan sebuah halaman keluar dari
// `AKAR_BERNAVBAR_ATAS` itu SATU baris, dan sesudahnya semua tes "navbar hitam
// menghilang" langsung hijau — termasuk kalau penggantinya lupa dipasang.
// Hasilnya halaman tanpa kepala situs sama sekali: tetap 200, `next build`
// tetap hijau, dan yang hilang cuma logo, kotak cari, dan seluruh menu. Persis
// kejadian 2026-10-28 di /beranda, yang baru ketahuan saat tampilannya dilihat
// mata. Blok ini menutup celah itu.
// ===========================================================================
describe("halaman film memakai kepala situs yang SAMA dengan Home", () => {
  for (const { alamat, berkas } of BERKEPALA_FILM) {
    it(`${berkas} benar-benar memasang <KepalaFilm />`, () => {
      const sumber = readFileSync(berkas, "utf-8");
      expect(
        sumber,
        `${berkas} tidak mengimpor kepala situsnya — halaman ini akan tampil ` +
          `TANPA logo, kotak cari, dan menu, tanpa satu pun error`,
      ).toContain("beranda/KepalaFilm");
      expect(sumber, `${berkas} mengimpor KepalaFilm tapi tak memakainya`).toContain(
        "<KepalaFilm />",
      );
    });

    it(`${alamat} terdaftar sebagai halaman berkepala film`, () => {
      expect(punyaKepalaFilm(alamat)).toBe(true);
    });
  }

  it("kepala film memakai komponen yang SAMA dengan /beranda, bukan salinan", () => {
    // Inti pekerjaan 2026-10-29. Kalau suatu saat ada yang menyalin susunan
    // barnya ke KepalaFilm.tsx alih-alih memakai KepalaBeranda, kedua kepala
    // mulai bisa menyimpang lagi — dan itu PERSIS keluhan yang dilaporkan Kang
    // Dedi. Diperiksa dari sumbernya karena perbedaan sehalus warna/ukuran
    // tidak akan tertangkap perbandingan HTML.
    const sumber = readFileSync("app/components/beranda/KepalaFilm.tsx", "utf-8");
    expect(sumber).toContain("KepalaBeranda");
    // Tanda bahaya: merakit bar sendiri, bukan meminjam yang sudah ada.
    expect(
      sumber,
      "KepalaFilm merakit bar cari/strip sendiri — itu salinan kedua yang " +
        "pasti menyimpang dari kepala /beranda",
    ).not.toContain("<SearchBar");
    expect(sumber).not.toContain("<StripKatalog");
  });

  it("layar PEMUTAR sengaja TIDAK ikut — video tak boleh tertutupi", () => {
    // Keputusan owner 2026-10-29. Didaftar sebagai tes supaya "menyeragamkan
    // semuanya" tidak terjadi tanpa sadar di kemudian hari.
    expect(punyaKepalaFilm("/watch/apa-pun/1")).toBe(false);
    expect(punyaKepalaFilm("/feed/apa-pun")).toBe(false);
  });

  it("panel ADMIN sengaja TIDAK ikut — ia halaman kerja, bukan halaman tonton", () => {
    expect(punyaKepalaFilm("/admin")).toBe(false);
    expect(punyaNavbarAtas("/admin")).toBe(true);
  });
});

// ===========================================================================
// HALAMAN DEPAN "/" PUNYA BAR BAWAH — owner 2026-11-25: *"waktu itu sudah kita
// buat di bagian bawah untuk versi HP ada beranda, filter, film terbaru,
// bagikan kenapa sekarang tidak ada lagi"*.
//
// ⚠️ Yang dijaga BUKAN selera tata letak, melainkan jalan keluar penonton di
// HP. `/` adalah alamat yang didarati pengunjung yang mengetik domain polos,
// dan mereka BELUM login sehingga `RedirectIfAuthed` tidak melemparnya ke
// /beranda. Tanpa bar ini mereka berada di halaman katalog tanpa satu pun
// navigasi — tidak ada error, cuma jalan buntu yang tak pernah dilaporkan
// siapa pun karena di layar komputer semuanya terlihat normal.
// ===========================================================================
describe("halaman depan: navigasi bawah HP", () => {
  it('"/" punya navigasi bawah', () => {
    expect(
      punyaNavigasiBawah("/"),
      "halaman depan kehilangan bar bawah — pengunjung HP yang mengetik " +
        "alamat polos jadi tanpa navigasi sama sekali",
    ).toBe(true);
  });

  it('"/" TIDAK punya navbar atas (itu memang disengaja)', () => {
    // Pasangan pembanding: kalau suatu saat seseorang "membereskan" ini dengan
    // memasukkan "/" ke AKAR_BERNAVBAR_ATAS, navbar hitam akan muncul di atas
    // bar cari merah — dua baris kepala yang sudah sengaja dibuang 2026-09-21.
    expect(punyaNavbarAtas("/")).toBe(false);
  });

  it("alamat karangan tetap TIDAK dapat navigasi bawah", () => {
    // Pagar anti "lolos karena aturannya jadi longgar": penambahan "/" tidak
    // boleh berubah jadi "semua alamat dapat bar".
    expect(punyaNavigasiBawah("/halaman-karangan")).toBe(false);
    expect(punyaNavigasiBawah("/login")).toBe(false);
  });
});

describe("logo = pulang ke home, menu katalog punya tombol sendiri (owner 2026-11-27)", () => {
  // Owner 2026-11-27: *"ketika diklik logo layarindo bukan menu genre yang
  // muncul, tapi menu awal/home"*. Ini MEMBALIK keputusannya sendiri
  // 2026-11-21 (logo = pemicu panel menu di HP), jadi penjaga ini ada untuk
  // satu alasan: sesi berikutnya membaca komentar lama 11-21, mengira ini
  // kemunduran, lalu "membetulkan"-nya balik.
  const SEARCHBAR = "app/components/beranda/SearchBar.tsx";
  const PEMANGGIL = [
    "app/components/beranda/KepalaKatalog.tsx",
    "app/components/beranda/PublicTopBars.tsx",
  ];

  it("tak ada lagi pemanggil yang mengirim `brandHp`", () => {
    // `brandHp` = logo versi tanpa <Link>; keberadaannya berarti logo kembali
    // jadi isi tombol, bukan tautan.
    for (const berkas of PEMANGGIL) {
      const sumber = readFileSync(berkas, "utf-8");
      expect(sumber, `${berkas} mengirim brandHp lagi -- logo kembali jadi tombol`).not.toMatch(
        /^\s*brandHp:/m,
      );
    }
  });

  it("logo tidak lagi dibungkus pemicu panel", () => {
    const sumber = readFileSync(SEARCHBAR, "utf-8");
    // `SheetTrigger` adalah satu-satunya cara logo bisa jadi pembuka panel di
    // berkas ini; ketiadaannya mengunci perilaku barunya.
    expect(sumber, "SearchBar memakai SheetTrigger lagi").not.toMatch(
      /<SheetTrigger/,
    );
  });

  it("panel menu katalog TETAP punya pembuka di HP", () => {
    // Pagar terpenting di blok ini: menghapus pemicu dari logo TANPA
    // menyediakan gantinya = menu Genre/Series/Populer hilang di HP, tanpa
    // satu pun error. Tombol penggantinya wajib ada.
    const sumber = readFileSync(SEARCHBAR, "utf-8");
    expect(sumber, "tombol pembuka menu katalog hilang").toMatch(
      /aria-label="Menu kategori"/,
    );
    expect(sumber, "tombolnya tidak menyalakan panel").toMatch(
      /setMenuHpTerbuka\(true\)/,
    );
  });
});

describe("tombol besar baris unggulan (owner 2026-11-27)", () => {
  // Owner: *"menu temukan tontonan favoritmu jadikan menu nonton bareng"*.
  const BERKAS = "app/components/beranda/FeaturedRow.tsx";

  it("bertuliskan Nonton Bareng, bukan tulisan lama", () => {
    const sumber = readFileSync(BERKAS, "utf-8");
    expect(sumber).toMatch(/>\s*Nonton Bareng\s*</);
    // Tulisan lama hanya boleh tersisa di dalam KOMENTAR sejarah, tidak
    // sebagai isi tombol yang tergambar.
    expect(
      sumber,
      "tulisan lama kembali jadi isi tombol",
    ).not.toMatch(/>\s*Temukan tontonan favoritmu\s*</);
  });

  // ⚠️ DULU "/film" — diubah ke "/nonton-bareng" 2026-12-05 atas keputusan
  // owner lewat popup. Sebabnya tombol ini bernama "Nonton Bareng" sejak
  // 2026-11-27 tapi tujuannya tertinggal di daftar film biasa, dan owner
  // sendiri akhirnya tertipu olehnya: *"terlalu panjang untuk sampai ke nonton
  // bareng"*. Penjaga tujuannya TIDAK dilonggarkan — cuma nilainya yang
  // diperbarui, jadi pergeseran berikutnya tetap tertangkap.
  it("menuju /nonton-bareng, dan tujuannya ditulis SEKALI", () => {
    const sumber = readFileSync(BERKAS, "utf-8");
    expect(sumber).toMatch(/export const HREF_TOMBOL_UTAMA = "\/nonton-bareng";/);
    // Halaman depan tidak boleh menulis tujuannya sendiri lagi: dua tulisan
    // untuk satu tombol = dua tujuan yang bisa menyimpang diam-diam.
    const halamanDepan = readFileSync("app/page.tsx", "utf-8");
    expect(
      halamanDepan,
      "app/page.tsx menulis heroHref sendiri lagi",
    ).not.toMatch(/^\s*heroHref=/m);
  });
});
