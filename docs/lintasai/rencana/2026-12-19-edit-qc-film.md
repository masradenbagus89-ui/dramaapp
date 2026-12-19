# Rencana edit QC Film dan antrean Playly

Pre-mortem. Koreksi gagal berguna jika poster baru langsung dianggap lolos berdasarkan pemeriksaan lama.

## Hasil dan ruang lingkup

- Junior developer — simpan koreksi judul/poster dan cabut centang terkait dalam satu operasi pada dokumen QC. Pertahankan jejak pelolosan pertama.
- Non-developer — admin bisa memperbaiki judul dan poster dari kartu QC. Film atau subtitle yang salah bisa dikembalikan untuk diperiksa ulang, dengan berkas asli dikelola dari Playly atau panel Subtitle.
- Terverifikasi melalui `lib/qc-video.ts`, `lib/playly-gabungan.ts` dan `lib/playly.ts` bahwa pemeriksaan, poster publik, dan waktu unggahan punya sumber yang terpisah.
- Waktu unggahan Playly menjadi acuan antrean. Film tanpa tanggal tetap bisa diakses lewat saringan biasa.

## Lima pokok

1. UI — tombol Edit per film dan Film terbaru di atas.
2. Alur — ubah judul/poster atau tandai film/subtitle untuk diperiksa ulang.
3. Data — koreksi katalog dan centang disimpan bersama.
4. Akses — server memakai sesi admin, memvalidasi masukan, dan menolak penyimpanan dari kartu yang sudah usang.
5. Dampak — katalog publik memakai koreksi dan tetap tunduk pada gerbang QC.

## Tahapan

1. Siapkan penyimpanan koreksi dan lindungi pembaruan bersamaan.
2. Hubungkan judul/poster ke katalog dan antrean ke tanggal Playly.
3. Pasang tombol serta formulir di halaman QC Film.
4. Jalankan pemeriksaan tipe, tes dan build.
