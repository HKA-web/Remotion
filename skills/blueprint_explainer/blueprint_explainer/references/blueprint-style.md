# Blueprint Style — acuan visual

## Palet

- Latar blueprint biru tua pekat polos, sekitar #0D3560 (rentang aman #0B2B4A sampai #123A5F), dengan grid gambar kerja tipis yang nyaris tidak terlihat. Latar harus polos, bukan gradasi.

- Garis diagram putih keabu-abuan hasil gambar vektor (SVG di Remotion), ketebalan tipis konsisten sekitar 2 sampai 3 px pada skala 1080, ujung bersih. Tidak ada gradien modern, tidak ada neon, tidak ada bayangan 3D, dan tidak ada gambar raster: garis raster terbukti pecah saat zoom dan ditolak user pada sampel V2-V4 (2026-12-09); standar halusnya adalah sampel V5 — Remotion, vektor, 60 fps.

- Kuning hanya untuk kata subtitle yang sedang diucapkan, bagian diagram yang sedang dibahas, dan angka urutan yang sedang disebut.

- Merah hanya untuk bahaya di hook, misalnya tali putus, panah jatuh, dan label pertanyaan seperti JATUH?. Jangan pakai merah untuk dekorasi atau sistem pengaman.

- Hijau tidak dipakai, supaya kuning dan merah tetap menjadi satu-satunya sinyal.

## Tata letak tetap

- Header satu baris di atas, huruf kapital kecil dan rata, formatnya `MEREK • TOPIK | LEMBAR xx/xx | CARA KERJA`. Merek dan topik mengikuti proyek user, bawaan referensi adalah VOYNANN.

- Watermark kecil di kanan bawah, bawaan referensi adalah `kreatorlab.id`, diganti hanya kalau user menyebut merek lain.

- Zona aman atas untuk header, zona aman bawah sekitar sepertiga frame untuk subtitle karaoke dua baris maksimal. Diagram utama hidup di ruang tengah di antara keduanya.

- Label teknis selalu di luar badan diagram bila memungkinkan, dihubungkan garis penunjuk tipis ke bagiannya, dan tidak pernah menumpuk label lain.

## Kamera dan gerak

- Satu diagram utuh, satu dunia. Kamera zoom out dari detail ke penampang penuh untuk pembalikan, lalu pan dan zoom in bergantian ke setiap sistem sesuai urutan narasi.

- Gerak halus tanpa hard cut di dalam satu lembar. Potongan antar lembar boleh berupa akhir kalimat terpotong yang disambung lembar berikutnya.

- Setiap beat memberi waktu diagram selesai digambar sebelum kamera pergi. Tidak ada elemen baru muncul di 0,5 detik terakhir sebuah beat.

## Tipografi

- Judul dan label memakai huruf sans tegas kapital, subtitle memakai sans tebal dengan garis tepi gelap tipis agar terbaca di atas garis diagram.

- Angka pada label harus sama dengan angka di naskah. Tulis satuan dan rentang apa adanya, jangan membulatkan angka keselamatan.
