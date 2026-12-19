"use client";

// Panel QC FILM — daftar pekerjaan "film mana yang belum diperiksa".
//
// KENAPA ADA (owner 2026-12-12): "aku perlu fitur QC film ... checklist yang
// harus di penuhi sebelum film tayang setelah di upload melalui dashboard
// playly ... tujuannya adalah memastikan judul, poster, film, subtitle sesuai
// dengan yang sebenar-benarnya".
//
// Panel ini SENGAJA cuma daftar + status. Pemeriksaannya sendiri terjadi di
// PlaylyQcKartu, satu film penuh layar — alasannya ditulis di berkas itu.
// Pemisahan ini juga yang membuat daftar 763 film tetap ringan: tak satu pun
// poster atau pemutar digambar sampai sebuah film benar-benar dibuka.
//
// Bawaan saringannya "Belum di-QC", bukan "Semua": panel ini daftar KERJA.
// Membukanya dengan 763 baris campur aduk memaksa admin menyaring sendiri tiap
// kali, dan yang sudah selesai cuma jadi gangguan.
import { useMemo, useRef, useState } from "react";
import {
  AlertTriangle,
  CalendarRange,
  Clock,
  ListFilter,
  ShieldCheck,
  Users,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { saringDenganKetikan } from "@/lib/pencarian";
import {
  ITEM_QC,
  LABEL_SARING_QC,
  LABEL_STATUS_QC,
  SARING_QC_BAWAAN,
  hitungQc,
  hitungTahun,
  namaSingkatAdmin,
  rekapPemeriksa,
  saringVideoQc,
  saringVideoTahun,
  statusQcVideo,
  urutUnggahanQc,
  TAHUN_SEMUA,
  type RingkasQc,
  type SaringQc,
  type StatusQc,
} from "@/lib/qc-video";
import DropdownSaringan from "./DropdownSaringan";
import KotakCariDaftar from "./KotakCariDaftar";
import PaginasiDaftar from "./PaginasiDaftar";
import PlaylyQcKartu from "./PlaylyQcKartu";
import BantuanSingkat from "./BantuanSingkat";
import {
  HALAMAN_PERTAMA,
  UKURAN_BAWAAN,
  jepitHalaman,
  potongHalaman,
  type UkuranHalaman,
} from "@/lib/paginasi";

/** Film sebatas kolom yang dipakai daftar ini — sengaja sempit, lihat catatan kepala. */
type VideoRingkas = { id: string; title: string; creator: string; uploadedAt?: string | null };

/** Warna lencana per status. Kelas ditulis UTUH — Tailwind v4 memindai kode
 *  sebagai TEKS, jadi kelas yang dirakit saat program jalan tidak pernah ikut
 *  dibangun dan warnanya hilang tanpa satu pun error. */
const NADA_STATUS: Record<StatusQc, string> = {
  belum: "border-rose-500/40 bg-rose-500/10 text-rose-200",
  sebagian: "border-amber-500/40 bg-amber-500/10 text-amber-100",
  lolos: "border-emerald-500/40 bg-emerald-500/10 text-emerald-200",
};

export default function PlaylyQcManager({
  videos,
  awalQc,
  judulKoreksi = {},
  tahun = {},
  gerbangAktif,
}: {
  videos: VideoRingkas[];
  /**
   * Keadaan QC seluruh katalog dalam bentuk sekecil mungkin (videoId -> jumlah
   * centang). Audit-trail TIDAK ikut — ia diambil per film saat kartunya
   * dibuka. Alasannya di lib/qc-video.ts pada `RingkasQc`.
   */
  awalQc: RingkasQc;
  judulKoreksi?: Record<string, string>;
  /**
   * Tahun rilis per film (videoId -> "2026"), untuk saringan tahun.
   *
   * Dirakit di server dari peta IMDb dengan cadangan judul, dan sudah
   * dinormalkan — rentang serial ("2024–2027") disederhanakan ke tahun mulai,
   * supaya "2026" dan "2026–" tidak jadi dua pilihan terpisah di dropdown.
   * Bawaannya kosong supaya pemanggil & tes lama tetap berlaku apa adanya.
   */
  tahun?: Record<string, string>;
  /** true = film yang belum lolos BENAR-BENAR ditahan dari penonton. */
  gerbangAktif: boolean;
}) {
  const [qc, setQc] = useState<RingkasQc>(awalQc);
  const [saring, setSaring] = useState<SaringQc>(SARING_QC_BAWAAN);
  const [cari, setCari] = useState("");
  /** Tahun yang dipilih; string kosong = semua tahun. */
  const [pilihTahun, setPilihTahun] = useState(TAHUN_SEMUA);
  const [halaman, setHalaman] = useState(HALAMAN_PERTAMA);
  const [ukuran, setUkuran] = useState<UkuranHalaman>(UKURAN_BAWAAN);
  /** Film yang sedang dibuka kartunya; null = belum ada yang dibuka. */
  const [dibuka, setDibuka] = useState<{ id: string; edit: boolean } | null>(null);
  const [judul, setJudul] = useState(judulKoreksi);
  const kartuRef = useRef<HTMLDivElement>(null);
  const terurut = useMemo(() => urutUnggahanQc(videos), [videos]);

  function bukaKartu(id: string, edit: boolean) {
    setDibuka({ id, edit });
    requestAnimationFrame(() => kartuRef.current?.scrollIntoView({ block: "start" }));
  }

  // Angka di tombol status dihitung atas daftar yang SUDAH tersaring tahun —
  // kalau dihitung atas seluruh katalog, admin melihat "Belum di-QC (507)"
  // lalu daftarnya cuma berisi 60 film, dan selisih itu terbaca seperti film
  // yang hilang.
  const angka = useMemo(
    () => hitungQc(saringVideoTahun(videos, tahun, pilihTahun), qc),
    [videos, qc, tahun, pilihTahun],
  );
  /** Tahun yang ada di katalog + jumlahnya, terbaru dulu. */
  const daftarTahun = useMemo(() => hitungTahun(videos, tahun), [videos, tahun]);

  const tersaring = useMemo(() => {
    // Tahun DULU, baru status: saringan tahun memotong daftar jauh lebih
    // banyak (±200 film per tahun dari 848), jadi pekerjaan sesudahnya lebih
    // ringan. Hasil akhirnya sama apa pun urutannya — ini soal ongkos.
    const menurutTahun = saringVideoTahun(terurut, tahun, pilihTahun);
    const menurutStatus = saringVideoQc(menurutTahun, qc, saring);
    // Email PEMERIKSA ikut dicari, bukan cuma judul & pengunggah — tanpa itu
    // tombol nama di kotak ringkasan akan mengetikkan nama ke kotak cari lalu
    // memulangkan NOL hasil, dan nol hasil itu terbaca seperti "ternyata dia
    // tidak mengerjakan apa-apa". `saringDenganKetikan` mencocokkan AWALAN,
    // jadi "tbchairulm" cocok dengan "tbchairulm@gmail.com".
    return saringDenganKetikan(menurutStatus, cari, (v) => [
      judul[v.id] ?? v.title,
      v.creator,
      ...(qc[v.id]?.oleh ?? []),
    ]);
  }, [terurut, qc, saring, cari, tahun, pilihTahun, judul]);

  /** Siapa sudah memeriksa berapa film — dihitung dari daftar yang sama. */
  const rekap = useMemo(() => rekapPemeriksa(videos, qc), [videos, qc]);

  // Nomor halaman dijepit SAAT RENDER, bukan lewat efek: mengganti saringan
  // atau meloloskan sebuah film bisa membuat halaman yang sedang dibuka lenyap,
  // dan membetulkannya lewat efek menyisakan satu render berisi daftar KOSONG —
  // kosong itulah yang terbaca seperti panel rusak (lib/paginasi.ts).
  const halamanAman = jepitHalaman(halaman, tersaring.length, ukuran);
  const baris = potongHalaman(tersaring, halamanAman, ukuran);

  return (
    <div className="space-y-4">
      <Button
        variant="outline"
        onClick={() => {
          setCari("");
          setPilihTahun(TAHUN_SEMUA);
          setSaring("semua");
          setHalaman(HALAMAN_PERTAMA);
        }}
      >
        <Clock aria-hidden="true" />
        Film terbaru dari Playly
      </Button>

      <BantuanSingkat
        label="Apa itu QC Film?"
        judul={
          <h2 className="text-xl font-bold text-white">
            Pemeriksaan sebelum tayang
          </h2>
        }
      >
        <p className="max-w-2xl">
          Tiap film diperiksa <strong className="text-zinc-200">empat hal</strong>{" "}
          — judul, poster, film, subtitle — dan keempatnya dicentang{" "}
          <strong className="text-zinc-200">oleh orang</strong>, bukan oleh
          mesin. Alasannya: mesin cuma bisa tahu sebuah data ADA, tidak bisa
          tahu data itu BENAR. Poster film lain yang terpasang di film ini akan
          lolos tiap pemeriksaan otomatis.
        </p>
        <p className="max-w-2xl">
          Mesin tetap membantu dengan{" "}
          <strong className="text-zinc-200">menolak centang</strong> yang
          mustahil benar — misalnya mencentang &quot;poster sudah benar&quot;
          pada film yang posternya belum ada sama sekali.
        </p>
      </BantuanSingkat>

      {/* RINGKASAN + keadaan gerbang. Ditaruh paling atas karena inilah yang
          menjawab pertanyaan pertama admin tiap membuka panel ini: "berapa lagi
          yang harus saya kerjakan, dan apa akibatnya kalau belum?" */}
      <div
        className={cn(
          "rounded-2xl border p-4",
          gerbangAktif
            ? "border-amber-500/40 bg-amber-500/10"
            : "border-zinc-700 bg-zinc-900/60",
        )}
      >
        {/* Angkanya BISA DIKLIK, dan itu bukan hiasan (owner 2026-12-12:
            "dimana kita bisa ceknya karena di QC film belum ada"). Film yang
            sudah diperiksa TIDAK terlihat di saringan bawaan "Belum di-QC",
            jadi angka ini satu-satunya petunjuk bahwa mereka ada — menjadikan
            petunjuk itu sekaligus jalan menuju daftarnya menutup jarak antara
            "tahu ada" dan "bisa lihat". */}
        <p className="flex flex-wrap items-center gap-2 text-sm font-semibold text-white">
          <ShieldCheck className="size-4 shrink-0" aria-hidden="true" />
          {angka.lolos > 0 ? (
            <button
              type="button"
              onClick={() => {
                setSaring("lolos");
                setHalaman(HALAMAN_PERTAMA);
              }}
              className="underline decoration-dotted underline-offset-4 hover:text-amber-300"
            >
              {angka.lolos} dari {angka.semua} film sudah lolos QC
            </button>
          ) : (
            <span>
              {angka.lolos} dari {angka.semua} film sudah lolos QC
            </span>
          )}
        </p>

        {/* REKAP PER ADMIN — menjawab "di-QC oleh siapa" tanpa perlu membuka
            satu pun film. Tiap nama juga tombol: menyaring daftar ke film yang
            ia sentuh. */}
        {rekap.length > 0 ? (
          <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-zinc-400">
            <span className="flex items-center gap-1.5">
              <Users className="size-3.5 shrink-0" aria-hidden="true" />
              Diperiksa oleh:
            </span>
            {rekap.map((r) => (
              <button
                key={r.email}
                type="button"
                title={`${r.email} — ${r.lolos} lolos, ${r.sebagian} masih dikerjakan. Klik untuk melihat filmnya.`}
                onClick={() => {
                  setCari(namaSingkatAdmin(r.email));
                  setSaring("semua");
                  setHalaman(HALAMAN_PERTAMA);
                }}
                className={cn(
                  "rounded-full border px-2 py-0.5 transition",
                  cari === namaSingkatAdmin(r.email)
                    ? "border-amber-500 bg-amber-500/15 text-amber-200"
                    : "border-zinc-700 text-zinc-300 hover:border-zinc-500",
                )}
              >
                {namaSingkatAdmin(r.email)}{" "}
                <span className="text-emerald-300">{r.lolos} lolos</span>
                {r.sebagian > 0 ? (
                  <span className="text-amber-300"> · {r.sebagian} jalan</span>
                ) : null}
              </button>
            ))}
          </div>
        ) : null}
        {gerbangAktif ? (
          <p className="mt-2 flex items-start gap-2 text-xs text-amber-100">
            <AlertTriangle className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
            <span>
              Gerbang <strong>AKTIF</strong>:{" "}
              {angka.belum + angka.sebagian} film yang belum lolos{" "}
              <strong>tidak terlihat oleh penonton</strong> sampai keempat
              centangnya terisi. Anda sendiri tetap bisa memutar semuanya dari
              sini.
            </span>
          </p>
        ) : (
          <p className="mt-2 text-xs text-zinc-400">
            Gerbang sedang <strong className="text-zinc-200">mati</strong> —
            semua film tetap tayang seperti biasa, dan centang di bawah cuma
            jadi catatan.
          </p>
        )}
      </div>

      {/* Baris saringan + cari, bentuknya mengikuti panel IMDb supaya admin
          tidak perlu mempelajari dua tata letak untuk pekerjaan serupa. */}
      <div className="flex flex-wrap items-center gap-3">
        <DropdownSaringan
          label="Saring menurut keadaan QC"
          ikon={ListFilter}
          nilai={saring}
          onNilai={(nilai) => {
            setSaring(nilai as SaringQc);
            setHalaman(HALAMAN_PERTAMA);
          }}
          aktif={saring !== SARING_QC_BAWAAN}
          nada="amber"
        >
          {(Object.keys(LABEL_SARING_QC) as SaringQc[]).map((s) => (
            <option key={s} value={s}>
              {LABEL_SARING_QC[s]} ({angka[s]})
            </option>
          ))}
        </DropdownSaringan>

        {/* SARINGAN TAHUN (owner 2026-12-14). Dengan 507 film belum di-QC,
            mengerjakannya berurutan dari atas tidak punya ujung yang terasa;
            memilih satu tahun memecahnya jadi tumpukan yang bisa diselesaikan.
            Hanya muncul kalau tahunnya memang diketahui — dropdown berisi satu
            pilihan tak menyelesaikan apa pun selain memenuhi layar. */}
        {daftarTahun.length > 1 ? (
          <DropdownSaringan
            label="Saring menurut tahun rilis"
            ikon={CalendarRange}
            nilai={pilihTahun}
            onNilai={(nilai) => {
              setPilihTahun(nilai);
              setHalaman(HALAMAN_PERTAMA);
            }}
            aktif={pilihTahun !== TAHUN_SEMUA}
            nada="sky"
          >
            <option value={TAHUN_SEMUA}>Semua tahun</option>
            {daftarTahun.map((t) => (
              <option key={t.tahun} value={t.tahun}>
                {t.tahun} ({t.jumlah})
              </option>
            ))}
          </DropdownSaringan>
        ) : null}

        <KotakCariDaftar
          nilai={cari}
          onNilai={(teks) => {
            setCari(teks);
            setHalaman(HALAMAN_PERTAMA);
          }}
          jumlah={tersaring.length}
          total={videos.length}
          placeholder="Cari judul atau nama pemeriksa"
        />
      </div>

      {dibuka ? (
        <div ref={kartuRef} className="scroll-mt-4">
        <PlaylyQcKartu
          key={dibuka.id + (dibuka.edit ? "-edit" : "")}
          videoId={dibuka.id}
          mulaiEdit={dibuka.edit}
          onJudul={(id, nilai) => setJudul((lama) => ({ ...lama, [id]: nilai }))}
          onTutup={() => setDibuka(null)}
          // Isinya datang dari balasan server, jadi lencana DAN nama pemeriksa
          // di daftar ikut berubah tanpa memuat ulang halaman — tanpa menebak.
          onRingkas={(videoId, ringkas) =>
            setQc((lama) => {
              const baru = { ...lama };
              if (ringkas.n > 0) baru[videoId] = ringkas;
              else delete baru[videoId];
              return baru;
            })
          }
        />
        </div>
      ) : null}

      {baris.length === 0 ? (
        <p className="rounded-2xl border border-zinc-700 bg-zinc-900/60 p-5 text-sm text-zinc-300">
          {videos.length === 0
            ? "Daftar film belum terbaca dari Playly."
            : `Tidak ada film pada saringan "${LABEL_SARING_QC[saring]}".`}
        </p>
      ) : (
        <ul className="space-y-2">
          {baris.map((v) => {
            const status = statusQcVideo(v.id, qc);
            const jumlah = qc[v.id]?.n ?? 0;
            const pemeriksa = qc[v.id]?.oleh ?? [];
            return (
              <li
                key={v.id}
                className="flex flex-wrap items-center gap-3 rounded-xl border border-zinc-700 bg-zinc-900 p-3"
              >
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-semibold text-white">
                    {(judul[v.id] ?? v.title) || "(judul kosong)"}
                  </span>
                  {/* Baris kedua: pengunggah, lalu SIAPA yang memeriksa (owner
                      2026-12-12: "agar tidak terjadi saling menyalahkan").
                      Di sini, bukan cuma di dalam kartu — pertanyaan "siapa
                      yang mengerjakan ini?" muncul justru saat ada yang sudah
                      terlanjur salah, dan menuntut orang membuka 668 kartu
                      satu per satu untuk menjawabnya sama dengan tidak
                      menjawab. Email PENUH jadi tooltip: dua admin berawalan
                      sama mustahil dibedakan dari nama pendeknya saja. */}
                  <span className="block truncate text-xs text-zinc-500">
                    {v.creator || "tanpa pengunggah"}
                    {pemeriksa.length > 0 ? (
                      <>
                        {" · "}
                        <span
                          className="text-zinc-400"
                          title={pemeriksa.join(", ")}
                        >
                          {status === "lolos" ? "diloloskan" : "dikerjakan"}{" "}
                          {pemeriksa.map(namaSingkatAdmin).join(", ")}
                        </span>
                      </>
                    ) : null}
                  </span>
                </span>

                <span
                  className={cn(
                    "shrink-0 rounded-full border px-2.5 py-1 text-xs font-semibold",
                    NADA_STATUS[status],
                  )}
                >
                  {LABEL_STATUS_QC[status]} ({jumlah}/{ITEM_QC.length})
                </span>

                <Button
                  variant="outline"
                  onClick={() => bukaKartu(v.id, true)}
                  aria-label={`Edit ${judul[v.id] ?? v.title}`}
                >
                  Edit
                </Button>
                <Button
                  variant={status === "lolos" ? "outline" : "default"}
                  onClick={() => bukaKartu(v.id, false)}
                  className="min-h-11 shrink-0 rounded-full px-4 text-sm font-semibold"
                >
                  {status === "lolos" ? "Lihat lagi" : "Periksa"}
                </Button>
              </li>
            );
          })}
        </ul>
      )}

      {tersaring.length > 0 ? (
        <PaginasiDaftar
          className="border-t border-zinc-800 pt-3"
          total={tersaring.length}
          halaman={halamanAman}
          ukuran={ukuran}
          onHalaman={setHalaman}
          onUkuran={(u) => {
            setUkuran(u);
            setHalaman(HALAMAN_PERTAMA);
          }}
          varian="gelap"
        />
      ) : null}
    </div>
  );
}
