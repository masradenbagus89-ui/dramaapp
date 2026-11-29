// Buka alamat milik pihak luar (provider unduhan) di tab baru, dengan jalan
// cadangan ke tab yang sama kalau browser MENOLAK membuka tab baru.
//
// KENAPA ADA (2026-11-29): penonton di Chrome/Edge melaporkan "klik tombol
// provider tidak terjadi apa-apa" + notifikasi kecil "Pop-up diblokir" — padahal
// tombolnya `<a target="_blank">` biasa yang di Chrome bersih terbukti membuka
// tab baru. Chrome bisa memblokir SEMUA tab baru dari satu situs (mis. intervensi
// "abusive experience", ekstensi, kebijakan kantor), dan itu di luar kendali
// kode kita. Navigasi di tab sendiri TIDAK PERNAH diblokir pemblokir pop-up,
// jadi itu cadangannya: penonton meninggalkan halaman, tapi tetap sampai ke
// filmnya — bukan diam tanpa penjelasan.
//
// KENAPA `window.open` TANPA fitur "noopener": dengan "noopener" browser SELALU
// mengembalikan null (berhasil maupun diblokir), jadi penolakan tak bisa
// dibedakan. Gantinya `opener` diputus manual tepat sesudah tab dibuka —
// sebelum halaman provider sempat dimuat — supaya situs tujuan tetap tak bisa
// menyetir tab kita lewat `window.opener` (tabnabbing). Batasnya: alamat asal
// ikut terkirim sebagai referrer (dibatasi Referrer-Policy bawaan browser
// = hanya domain, bukan jalur halaman), beda dengan `rel="noreferrer"`.

export type HasilBukaTautan = "tab-baru" | "tab-ini";

/** Bagian `window` yang dipakai — dipisah supaya bisa diuji tanpa browser. */
export type JendelaPembuka = {
  open: (url: string, target: string) => { opener: unknown } | null;
  location: { assign: (url: string) => void };
};

export function bukaTautanLuar(url: string, jendela: JendelaPembuka): HasilBukaTautan {
  const tab = jendela.open(url, "_blank");
  if (tab) {
    try {
      tab.opener = null;
    } catch {
      // Beberapa browser mengunci properti ini; tab tetap terbuka.
    }
    return "tab-baru";
  }
  jendela.location.assign(url);
  return "tab-ini";
}
