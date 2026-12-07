import { getSetelanTandaAir } from "@/lib/store";
import { SETELAN_TANDA_AIR_BAWAAN } from "@/lib/tanda-air";
import FormTandaAir from "@/app/components/admin/FormTandaAir";

/**
 * Pembaca setelan tanda air. Dipanggil di dalam Suspense supaya judul halaman
 * tidak menunggu database.
 *
 * Setelan dibaca DI SERVER lalu dioper ke form sebagai nilai awal, jadi saat
 * halaman tergambar saklarnya sudah berada di posisi yang benar — bukan
 * berkedip dari "mati" ke "nyala" sesudah data menyusul. Pola sama dengan
 * app/admin/settings/playly/IsiKunciPlayly.tsx.
 */
export default async function IsiTandaAir() {
  let setelan;
  try {
    setelan = await getSetelanTandaAir();
  } catch (err) {
    // Gagal baca TIDAK menjatuhkan halaman admin: tanpa penanganan ini owner
    // melihat layar error dan kehilangan satu-satunya jalan mematikan tanda
    // air justru saat ada gangguan. Form tetap dibuka dengan setelan bawaan
    // dan peringatan jujur di atasnya.
    console.warn(
      "[admin] setelan tanda air gagal dibaca:",
      err instanceof Error ? err.name : "unknown",
    );
    return (
      <>
        <p
          role="alert"
          className="rounded-xl border border-amber-500/40 bg-amber-500/10 p-3 text-sm text-amber-100"
        >
          Setelan yang sedang berlaku belum terbaca dari database, jadi yang
          ditampilkan di bawah adalah nilai bawaan. Muat ulang halaman ini
          sebelum menyimpan, supaya tidak menimpa setelan yang sudah ada.
        </p>
        <FormTandaAir setelanAwal={SETELAN_TANDA_AIR_BAWAAN} />
      </>
    );
  }

  return <FormTandaAir setelanAwal={setelan} />;
}
