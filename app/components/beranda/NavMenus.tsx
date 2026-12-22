"use client";

import Link from "next/link";
import { isiBarMenu, type NavMenu } from "@/lib/nav-katalog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * Deretan menu dropdown di bar cari — pola situs katalog streaming: satu baris
 * berisi logo, kotak cari, lalu menu penyaring yang membuka daftar saat diklik.
 *
 * Komponen ini sengaja TIDAK tahu apa-apa soal katalog: isinya datang jadi dari
 * `buildNavMenus` (lib/nav-katalog.ts). Pemisahan itu yang membuat aturan
 * "jangan gambar menu kosong" bisa diuji tanpa browser.
 *
 * Deretannya digeser ke samping kalau tak muat (overflow-x-auto).
 *
 * ⚠️ DIUBAH 2026-11-21 — komentar lama di sini berbunyi "BUKAN dilipat ke
 * tombol hamburger: menu yang butuh dua klik untuk terlihat sama saja dengan
 * menu yang disembunyikan". Owner MEMBALIK keputusan itu untuk HP saja:
 * *"ketika di klik D keluar genre, series, populer, negara"* — barisnya
 * memakan ruang tinggi yang ia inginkan untuk poster. Komponen INI tidak
 * berubah sedikit pun; yang menyembunyikan & membukanya ada di
 * `SearchBar.tsx` (`brandHp` + `menuHpTerbuka`). Di layar komputer deretan
 * ini tetap tergambar penuh seperti semula.
 *
 * Keberatan lama tetap berlaku dan sudah dijawab, bukan diabaikan: logo
 * pembukanya membawa panah kecil sebagai penanda, supaya menu ini tidak jadi
 * menu yang tak pernah ditemukan siapa pun.
 */
/**
 * Kelas grid per jumlah kolom. Ditulis UTUH sebagai teks, bukan dirangkai
 * (`grid-cols-${n}`): Tailwind memindai kode sebagai teks biasa, jadi nama
 * kelas yang baru terbentuk saat program berjalan TIDAK pernah ikut ke CSS —
 * hasilnya menu tetap satu kolom, tanpa satu pun error.
 *
 * Jenjangnya naik bertahap mengikuti lebar layar. Tahun (angka 4 huruf)
 * memakai sel sempit. Genre dan Negara memakai sel lebar (`lebarNama`) supaya
 * "Fiksi Ilmiah" dan "Uni Emirat Arab" tetap SATU baris — kalau terbungkus,
 * tingginya naik dan scrollbar yang diminta owner hilang justru kembali.
 *
 * Di HP keduanya mulai 2 kolom, bukan 4: 4 kolom pada lebar 393px memotong
 * nama. 2 kolom untuk 24 nama = 12 baris, masih muat di tinggi layar HP.
 */
const KELAS_KOLOM: Record<number, string> = {
  2: "grid grid-cols-1 gap-x-1 sm:w-[21rem] sm:grid-cols-2",
  3: "grid grid-cols-1 gap-x-1 sm:w-[21rem] sm:grid-cols-2 lg:w-[30rem] lg:grid-cols-3",
  4: "grid grid-cols-2 gap-x-1 w-[13rem] sm:w-[23rem] sm:grid-cols-4",
};

/** 4 kolom seperti Tahun, tetapi selnya cukup untuk nama negara/genre. */
const KELAS_EMPAT_NAMA =
  "grid grid-cols-2 gap-x-1 w-[22rem] whitespace-nowrap sm:w-[36rem] sm:grid-cols-4";

function kelasKolom(menu: NavMenu): string | undefined {
  if (!menu.kolom) return undefined;
  if (menu.kolom === 4 && menu.lebarNama) return KELAS_EMPAT_NAMA;
  return KELAS_KOLOM[menu.kolom];
}

export default function NavMenus({ menus }: { menus: NavMenu[] }) {
  if (menus.length === 0) return null;

  return (
    <nav
      aria-label="Menu katalog"
      className="no-scrollbar flex items-center gap-0.5 overflow-x-auto"
    >
      {isiBarMenu(menus).map((m) =>
        "tautan" in m ? (
          // Tautan langsung (tanpa dropdown) — rupanya sama dengan pemicu menu
          // supaya bar tetap terbaca satu baris seragam, minus panahnya.
          <Link
            key={m.key}
            href={m.href}
            className="flex h-9 shrink-0 items-center rounded-sm px-2.5 text-[13px] font-semibold text-white transition-colors outline-none hover:bg-emas-500/15 focus-visible:bg-emas-500/15"
          >
            {m.label}
          </Link>
        ) : (
        <DropdownMenu key={m.key}>
          <DropdownMenuTrigger className="group flex h-9 shrink-0 items-center gap-1 rounded-sm px-2.5 text-[13px] font-semibold text-white transition-colors outline-none hover:bg-emas-500/15 focus-visible:bg-emas-500/15 data-[state=open]:bg-emas-500/20">
            {m.label}
            {/* Panah ikut berputar saat menu terbuka — penanda "ini bisa dibuka"
                yang dipahami tanpa perlu dijelaskan. */}
            <ChevronDown className="size-3 transition-transform duration-150 group-data-[state=open]:rotate-180" />
          </DropdownMenuTrigger>
          <DropdownMenuContent
            align="start"
            className={cn(
              // Tinggi dibatasi TINGGI LAYAR, bukan angka tetap: dropdown yang
              // lebih panjang dari layar membuat pilihan terakhir mustahil
              // dicapai di HP — ia tergambar di bawah tepi layar dan daftarnya
              // tidak ikut bergulir bersama halaman.
              "max-h-[min(70vh,34rem)] min-w-44 overflow-y-auto border-gelap-700 bg-gelap-900 text-zinc-200",
              kelasKolom(m),
            )}
          >
            {m.items.map((item) =>
              /* JUDUL KELOMPOK (benua) — bukan tautan. `col-span-full` supaya
                 ia memotong SELURUH lebar kisi, bukan menempati satu sel dan
                 membuat negara di sebelahnya terbaca seolah milik kelompok
                 lain. Dipasang 2026-11-25 saat menu Negara berhenti dipotong
                 di 24 nama dan memuat seluruh 57 negara. */
              item.kepalaGrup ? (
                <div
                  key={`grup-${item.label}`}
                  className="col-span-full px-2 pt-2 pb-1 text-[10px] font-bold uppercase tracking-wider text-emas-400 first:pt-0"
                >
                  {item.label}
                </div>
              ) : (
                <DropdownMenuItem
                  /* Kunci memakai label + href, bukan href saja: beberapa baris
                     kini berbagi alamat yang sama (judul kelompok memakai
                     TUJUAN), dan kunci kembar membuat React menggambar daftar
                     yang salah tanpa satu pun error. */
                  key={`${item.label}-${item.href}`}
                  asChild
                  className="cursor-pointer text-sm focus:bg-zinc-800 focus:text-emas-400"
                >
                  <Link href={item.href}>{item.label}</Link>
                </DropdownMenuItem>
              ),
            )}
          </DropdownMenuContent>
        </DropdownMenu>
        ),
      )}
    </nav>
  );
}
