"use client";

// Logika "buat Room Nonton Bareng" — SATU sumber untuk dua pemakainya:
// tombol di halaman film (TombolNobar) dan halaman pilih-film (PilihFilmNobar).
//
// KENAPA diekstrak, bukan disalin: keduanya mengerjakan urutan yang sama persis
// (rapikan nama → POST /api/watch-room → pindah ke Room). Disalin dua kali,
// aturannya pelan-pelan menyimpang — salah satu lupa diperbarui saat pesan
// galat atau alamat endpoint berubah, dan tak ada error yang melaporkannya.
import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { readUser } from "@/lib/auth";
import { MAKS_PANJANG_NAMA, rapikanNama } from "@/nobar-server/src/kontrak";

export function useBuatRoom() {
  const router = useRouter();
  const [nama, setNama] = useState("");
  const [galat, setGalat] = useState<string | null>(null);
  const [proses, setProses] = useState(false);
  // Bawaan MATI: Room yang tampil di daftar publik bisa dimasuki orang asing,
  // jadi Host harus memilihnya dengan sadar (keputusan pemilik 2026-12-22).
  const [publik, setPublik] = useState(false);
  // Nilai <input type="datetime-local"> ("2026-12-27T20:00", jam BROWSER).
  // Kosong = mulai sekarang.
  const [jadwal, setJadwal] = useState("");

  // Penonton yang sudah login tak perlu mengetik namanya lagi — alur ini
  // dijual sebagai "cepat", dan mengetik nama tiap kali membatalkan itu.
  useEffect(() => setNama((n) => n || (readUser()?.name ?? "").slice(0, MAKS_PANJANG_NAMA)), []);

  const buat = useCallback(
    async (videoId: string) => {
      if (!rapikanNama(nama)) {
        setGalat(`Isi nama 1-${MAKS_PANJANG_NAMA} huruf, tanpa alamat web.`);
        return;
      }
      setProses(true);
      setGalat(null);
      try {
        const res = await fetch("/api/watch-room", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ videoId, nama, publik, jadwalMulai: jadwalKeEpoch(publik, jadwal) }),
        });
        const data = (await res.json().catch(() => ({}))) as { token?: string; error?: string };
        if (!res.ok || !data.token) {
          setGalat(data.error ?? "Room gagal dibuat.");
          setProses(false);
          return;
        }
        // `proses` SENGAJA dibiarkan menyala sampai halaman berpindah: mematikannya
        // di sini membuat tombol menyala lagi selama perpindahan, dan klik kedua
        // membuat Room KEDUA yang tak pernah dipakai siapa pun.
        router.push(`/watch-room/${data.token}`);
      } catch {
        setGalat("Gagal menghubungi server. Cek koneksi lalu coba lagi.");
        setProses(false);
      }
    },
    [nama, publik, jadwal, router],
  );

  return { nama, setNama, publik, setPublik, jadwal, setJadwal, galat, setGalat, proses, buat };
}

/**
 * Jadwal hanya ikut terkirim untuk Room publik — kalau Host sempat mengisi jam
 * lalu mencabut centang publik, jadwalnya ikut gugur (server menolak Room
 * privat berjadwal). `new Date("2026-12-27T20:00")` dibaca dalam jam BROWSER
 * Host, jadi yang terkirim jam absolut yang memang ia maksud.
 */
function jadwalKeEpoch(publik: boolean, jadwal: string): number | null {
  if (!publik || !jadwal) return null;
  const ms = new Date(jadwal).getTime();
  return Number.isFinite(ms) ? ms : null;
}
