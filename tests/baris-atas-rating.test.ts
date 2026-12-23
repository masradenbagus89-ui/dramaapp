// Penjaga BARIS POSTER PALING ATAS — ambang rating + URUTAN tampil.
//
// Owner melihat baris paling atas di produksi (2026-11-28) dan memintanya
// berisi film bermutu. Yang tergambar saat itu memuat rating 3.7 · 4.5 · 4.7 ·
// 4.8 · 4.9 — film baru, tapi bukan film yang mau ditonjolkan di tempat paling
// menonjol di situs. Owner 2026-12-23 menambahkan: isinya diurut dari rating
// TERTINGGI ke terendah, dan ambangnya dinaikkan ke 7.8.
//
// ⚠️ Kerusakannya SENYAP kalau penjaga di berkas ini lepas: barisnya tetap
// tergambar, tetap penuh, tetap terlihat terurut rapi — cuma isinya pelan-pelan
// berubah jadi bukan yang diminta. Nol error, nol halaman gagal; satu-satunya
// yang berubah adalah kesan pertama penonton.
import { describe, it, expect } from "vitest";
import {
  AMBANG_RATING_BARIS_ATAS,
  siapkanTampilanDepan,
} from "../lib/baris-atas";

type FilmUji = {
  id: string;
  poster?: string | null;
  rating?: string | null;
};

/** Film bersampul dengan rating yang ditentukan. Urutan array = urutan tahun. */
const film = (id: string, rating: string | null): FilmUji => ({
  id,
  poster: `https://contoh.test/${id}.jpg`,
  rating,
});

const siapkan = (daftar: FilmUji[], jumlahBaris = 5) =>
  siapkanTampilanDepan<FilmUji, { id: string; poster?: string | null }, { id: string }>({
    film: daftar,
    series: [],
    drama: [],
    jumlahBaris,
    jumlahFilm: 20,
  });

describe("baris poster paling atas menyaring rating rendah", () => {
  it("ambangnya 7.8 — keputusan owner, dikunci supaya tak bergeser sendiri", () => {
    // Dikunci supaya perubahan angka jadi keputusan sadar, bukan kebetulan.
    // Riwayat angkanya (6.0 terukur 2026-11-28 -> 7.8 dipilih 2026-12-23) ada
    // di komentar AMBANG_RATING_BARIS_ATAS.
    expect(AMBANG_RATING_BARIS_ATAS).toBe(7.8);
  });

  it("film ber-rating di bawah ambang TIDAK masuk baris atas", () => {
    const { barisAtas } = siapkan([
      film("bagus-1", "9.2"),
      film("jelek-1", "3.7"),
      film("bagus-2", "7.8"),
      film("jelek-2", "7.7"),
      film("bagus-3", "8.1"),
    ]);
    const id = barisAtas.map((b) => b.item.id);
    expect(id).toEqual(["bagus-1", "bagus-3", "bagus-2"]);
    expect(id, "film rating rendah menyusup ke baris atas").not.toContain(
      "jelek-1",
    );
  });

  it("tepat di ambang IKUT, sedikit di bawahnya TIDAK", () => {
    // Batas atas-bawah diuji terpisah: salah tanda pembanding (> dan >=)
    // cuma menggeser satu film dan tidak pernah memunculkan error.
    const { barisAtas } = siapkan([film("pas", "7.8"), film("kurang", "7.7")]);
    expect(barisAtas.map((b) => b.item.id)).toEqual(["pas"]);
  });

  it("rating di ATAS 10 dibuang — itu data rusak, bukan film luar biasa", () => {
    // Penting justru karena barisnya diurut rating: tanpa batas atas, satu
    // baris rusak ber-rating 99 menduduki kartu PERTAMA halaman depan
    // selamanya, dan itu tidak memunculkan error apa pun.
    const { barisAtas } = siapkan([
      film("rusak", "99"),
      film("sepuluh-pas", "10"),
      film("wajar", "8.4"),
    ]);
    const id = barisAtas.map((b) => b.item.id);
    expect(id, "rating mustahil menduduki kartu pertama").not.toContain("rusak");
    expect(id).toEqual(["sepuluh-pas", "wajar"]);
  });

  it("film TANPA rating tidak ikut, tapi tidak hilang dari situs", () => {
    const { barisAtas, filmDiDepan } = siapkan([
      film("ada-rating", "8.5"),
      film("tanpa-rating", null),
    ]);
    expect(barisAtas.map((b) => b.item.id)).toEqual(["ada-rating"]);
    // Pagar penting: tersaring dari baris ATAS bukan berarti dibuang. Tanpa
    // pemeriksaan ini, ambang di atas bisa diam-diam melenyapkan film dari
    // seluruh halaman depan.
    expect(
      filmDiDepan.map((f) => f.id),
      "film tanpa rating ikut hilang dari seksi Film Terbaru",
    ).toContain("tanpa-rating");
  });

  it("URUTAN tampil = rating TERTINGGI lebih dulu (owner 2026-12-23)", () => {
    // Sampai 2026-12-23 baris ini sengaja memakai urutan TAHUN dan ada tes yang
    // melarang diurut rating. Owner mengubah keputusannya, jadi tes itu diganti
    // yang ini — bukan sekadar dihapus, supaya arah yang benar tetap dijaga.
    const { barisAtas } = siapkan([
      film("tengah", "8.5"),
      film("terendah", "7.9"),
      film("tertinggi", "9.9"),
    ]);
    expect(barisAtas.map((b) => b.item.id)).toEqual([
      "tertinggi",
      "tengah",
      "terendah",
    ]);
  });

  it("rating SAMA tetap memakai urutan katalog (tahun terbaru dulu)", () => {
    // `sort` JavaScript stabil sejak ES2019. Diuji supaya kalau suatu hari
    // pengurutnya diganti yang tidak stabil, kartunya tidak mulai berpindah
    // tempat sendiri tiap halaman dirakit ulang.
    const { barisAtas } = siapkan([
      film("baru", "8.0"),
      film("sedang", "8.0"),
      film("lama", "8.0"),
    ]);
    expect(barisAtas.map((b) => b.item.id)).toEqual(["baru", "sedang", "lama"]);
  });

  it("diurut DULU baru dipotong, bukan sebaliknya", () => {
    // Penjaga bug senyap yang paling mudah terjadi: kalau pemotongan
    // `jumlahBaris` berjalan SEBELUM pengurutan, yang tampil adalah 2 film
    // teratas menurut tahun lalu diurut di antara mereka sendiri. Hasilnya
    // TERLIHAT benar (rating menurun rapi) padahal film ber-rating tertinggi
    // di katalog tidak pernah ikut.
    const { barisAtas } = siapkan(
      [
        film("tahun-terbaru-tapi-8.0", "8.0"),
        film("tahun-terbaru-tapi-8.1", "8.1"),
        film("tahun-lama-tapi-9.9", "9.9"),
      ],
      2,
    );
    expect(
      barisAtas.map((b) => b.item.id),
      "pemotongan berjalan sebelum pengurutan — film rating tertinggi tak ikut",
    ).toEqual(["tahun-lama-tapi-9.9", "tahun-terbaru-tapi-8.1"]);
  });

  it("JUMLAHNYA dibatasi jumlahBaris, tidak memuat seluruh katalog", () => {
    // Batas ini sempat dilepas (commit rekan 1898091) sehingga carousel memuat
    // SEMUA film yang lolos ambang. Dikembalikan owner 2026-12-23: jumlah kartu
    // ikut tumbuh bersama katalog berplafon 20.000 judul, dan gejalanya cuma
    // halaman yang makin berat — tak ada error yang melapor.
    const { barisAtas } = siapkan(
      Array.from({ length: 500 }, (_, i) => film(`f${i}`, "8.0")),
      14,
    );
    expect(barisAtas).toHaveLength(14);
  });

  it("kalau NOL film lolos ambang, baris atas tidak dikosongkan", () => {
    // Jaring pengaman: baris paling atas yang kosong membuat halaman depan
    // terbaca rusak. Lebih baik menampilkan apa adanya daripada tidak sama
    // sekali — misalnya saat kolom rating belum terisi. Makin penting sejak
    // ambangnya 7.8: makin tinggi ambang, makin mudah tersapu habis.
    const { barisAtas } = siapkan([film("a", "2.0"), film("b", null)]);
    expect(
      barisAtas.length,
      "ambang menyapu habis baris atas — halaman depan jadi bolong",
    ).toBeGreaterThan(0);
  });

  it("jaring pengaman pun tetap diurut rating, bukan acak", () => {
    const { barisAtas } = siapkan([
      film("rendah", "2.0"),
      film("agak-tinggi", "7.5"),
    ]);
    expect(barisAtas.map((b) => b.item.id)).toEqual(["agak-tinggi", "rendah"]);
  });

  it("film tanpa sampul tetap tidak ikut, ambang tidak melonggarkan itu", () => {
    // Film tanpa POSTER katalog tergambar sebagai kotak hitam. Penjaga ini
    // sempat dibalik di commit rekan 1898091 (film tanpa sampul ber-rating
    // tinggi malah duduk di kartu PERTAMA); dikembalikan owner 2026-12-23.
    const { barisAtas } = siapkan([
      { id: "tanpa-sampul", poster: null, rating: "9.9" },
      { id: "sampul-kosong", poster: "   ", rating: "9.8" },
      film("bersampul", "8.0"),
    ]);
    expect(barisAtas.map((b) => b.item.id)).toEqual(["bersampul"]);
  });
});
