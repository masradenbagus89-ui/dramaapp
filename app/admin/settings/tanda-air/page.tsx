// Halaman setelan TANDA AIR (watermark) video — /admin/settings/tanda-air
//
// PENJAGA AKSES: dijaga DI SERVER. Cookie sesi admin (ditandatangani HMAC saat
// login) diperiksa sebelum apa pun dirender, jadi orang yang belum login tidak
// pernah menerima isi halamannya — bukan sekadar "disembunyikan" sesudah
// halaman terkirim. Gerbang satu-pintu untuk seluruh /admin/* ada di
// app/admin/layout.tsx; pemeriksaan di sini SENGAJA jadi lapis kedua supaya
// halaman ini tetap berdiri sendiri kalau layout itu kelak salah di-refactor.
// Pola & alasan sama dengan app/admin/settings/playly/page.tsx.
import type { Metadata } from "next";
import { Suspense } from "react";
import { cookies } from "next/headers";
import { ADMIN_COOKIE, verifyAdminSessionToken } from "@/lib/session";
import AdminAccessDenied from "@/app/components/admin/AdminAccessDenied";
import AdminSidebar from "@/app/components/admin/AdminSidebar";
import IsiTandaAir from "./IsiTandaAir";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Tanda air video — Admin Layarindo",
  description: "Nyalakan, matikan, atau ganti logo tanda air yang tampil di atas video.",
  robots: { index: false, follow: false }, // halaman admin: jangan masuk Google
};

export default async function TandaAirSettingsPage() {
  const jar = await cookies();
  const email = await verifyAdminSessionToken(jar.get(ADMIN_COOKIE)?.value);
  if (!email) return <AdminAccessDenied />;

  return (
    <div className="mx-auto max-w-7xl gap-6 px-4 pb-10 pt-6 md:grid md:grid-cols-[220px_1fr] md:px-6">
      <AdminSidebar />

      <div className="space-y-6">
        <header>
          <p className="text-xs uppercase tracking-wider text-zinc-500">Setelan</p>
          <h1 className="mt-1 text-2xl font-bold text-white">Tanda air video</h1>
          <p className="mt-2 max-w-2xl text-sm text-zinc-400">
            <strong className="text-zinc-200">Tanda air</strong> (watermark) adalah
            logo tipis yang menempel di pojok kiri atas video — penanda bahwa
            videonya ditonton dari Layarindo. Di halaman ini logo itu bisa
            dimatikan, dinyalakan, atau diganti dengan logo lain,{" "}
            <strong className="text-zinc-200">tanpa perlu rilis ulang situs</strong>.
          </p>
          <p className="mt-2 max-w-2xl text-xs text-zinc-500">
            Berlaku untuk kedua pemutar sekaligus: video drama tegak dan video
            film. Penonton yang sedang menonton saat setelannya diubah akan
            melihat perubahannya sesudah halamannya dimuat ulang.
          </p>
        </header>

        {/* Setelan dibaca di server, tapi TIDAK menahan judul di atas supaya
            halaman tetap terasa langsung terbuka walau database lambat. */}
        <Suspense
          fallback={
            <p role="status" className="text-sm text-zinc-300">
              Setelan tanda air sedang diambil.
            </p>
          }
        >
          <IsiTandaAir />
        </Suspense>
      </div>
    </div>
  );
}
