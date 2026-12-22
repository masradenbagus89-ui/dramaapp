import Link from "next/link";
import { Film } from "lucide-react";
import { IKON_KOSONG, TEKS_SEKUNDER } from "@/app/components/beranda/shell";

/**
 * Kotak pesan saat halaman Nonton Bareng tak punya yang bisa ditawarkan
 * (fitur mati, server gangguan, daftar kosong).
 *
 * SENGAJA bukan `notFound()`. /nonton-bareng adalah tujuan tombol besar di
 * beranda; membalasnya dengan 404 membuat tombol itu jadi jalan buntu dan
 * terbaca sebagai situs rusak. Lebih jujur: katakan apa adanya, lalu antarkan
 * ke halaman yang pasti berguna (bawaan /film).
 */
export default function KotakKosongNobar({
  judul,
  teks,
  tautan = { href: "/film", label: "Lihat semua film" },
}: {
  judul: string;
  teks: string;
  tautan?: { href: string; label: string };
}) {
  return (
    <div className="mx-auto mt-10 max-w-md rounded-2xl border border-zinc-800 bg-zinc-900/60 p-8 text-center">
      <Film className={`mx-auto h-10 w-10 ${IKON_KOSONG}`} aria-hidden="true" />
      <h2 className="mt-4 text-lg font-bold text-white terang:text-zinc-900">{judul}</h2>
      <p className={`mt-2 text-sm ${TEKS_SEKUNDER}`}>{teks}</p>
      <Link
        href={tautan.href}
        className="mt-5 inline-block rounded-full bg-rose-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-rose-500"
      >
        {tautan.label}
      </Link>
    </div>
  );
}
