# Classroom Style — acuan visual

## Palet

- Dinding krem hangat polos (sekitar #F3E5C3), lantai dan meja kayu cokelat muda (#D9A066 / #B97F4A),
  garis luar cokelat tua tipis konsisten pada semua elemen — kartun datar tanpa gradasi berisik dan tanpa 3D.
- Papan tulis hijau tua (#2E6B4F sampai #35785A) dengan pantulan cahaya diagonal sangat tipis,
  bingkai kayu cokelat, penghapus dan kapur warna-warni kecil di rel bawah papan.
- Jam dinding: lingkaran putih, pinggiran merah (#C1272D), jarum hitam, jarum detik merah tipis.
  Jam adalah benda pemicu baku untuk topik waktu; untuk topik lain ganti benda pemicunya, posisinya tetap di atas papan.
- Bendera segitiga merah-putih berselang-seling di langit-langit, dua kelompok mengapit jam.
- Kapur: putih untuk tulisan utama, kuning untuk angka / kata yang dilingkari atau ditekankan,
  merah muda / merah untuk pertanyaan polos murid, biru muda untuk gambar peta / diagram / garis waktu.
- Subtitle: pil hitam membulat (#1A1A1A, sedikit transparan), teks putih tebal, kata aktif kuning (#FFD23F).

## Karakter tetap (standar flat-premium, ditetapkan 2026-12-09)

Karakter digambar LENGKAP dan detail seperti referensi aslinya — versi sederhana (badan trapesium
polos, kepala bulat tanpa rambut/telinga, motif batik besar) sudah dinilai user "kasar" dan tidak
boleh dipakai lagi.

- **Guru:** laki-laki Indonesia dewasa, rambut hitam pendek TERISI PENUH dengan poni bergerigi,
  telinga dua sisi, alis, kacamata bulat dengan gagang ke telinga, hidung, kumis, senyum, pipi merah
  muda. Torso berbentuk bahu-pinggang (bukan trapesium) berkerah V dan kancing, baju batik cokelat
  bermotif RAPAT kecil (belah ketupat kecil + titik, dua nada cokelat, terpotong mengikuti bentuk
  baju dan lengan). Lengan kiri menggantung dengan tangan; lengan kanan terentang, tangannya
  terlihat menggenggam tongkat penunjuk kayu panjang berujung merah (tongkat digambar di bawah
  tangan). Celana panjang biru tua dua kaki dengan lipatan, sepatu hitam membulat.
  Berdiri di kanan papan. Jangan ganti kostum antar bagian.
- **Murid penanya:** anak SD laki-laki, kulit sawo matang, rambut hitam belah samping dengan poni
  bergerigi, telinga, alis, hidung, senyum, pipi merah muda. Kemeja putih berkerah V, dasi merah di
  bawah kerah, lengan pendek + lengan bawah + tangan di atas meja. Duduk di bangku kanan; dialah yang
  mengangkat tangan — lengannya digambar utuh dari bahu, bermanset putih di pangkal, tangan + ibu
  jari di ujung, bukan garis lurus — dan punya gelembung pikir.
- **Murid pendamping:** sama lengkapnya, kulit lebih terang, duduk di kiri, tersenyum tenang sebagai
  reaksi penonton. Karakter tambahan memakai kelengkapan dan proporsi yang sama.
- Proporsi kepala besar khas kartun anak, mata titik / oval hitam. Semua karakter digambar vektor
  datar dengan pose yang bisa dipakai ulang (duduk, angkat tangan, kaget, paham); kepala boleh
  miring / angguk sekitar ±3° secara eased pada beat pertanyaan dan penutup.

## Garis, arsiran, dan kedalaman (standar flat-premium)

- **Garis luar:** sekitar 2,5 px pada skala 1080 untuk karakter, meja, jam, dan bingkai papan
  (bendera sekitar 2 px), konsisten, semua sambungan dan ujung membulat. Bentuk digambar dengan
  lengkung halus, bukan polyline bersudut. Garis 4 px versi awal dilarang: terasa kasar.
- **Arsiran dua nada (2.5D hanya di pewarnaan):** satu nada lebih gelap, datar tanpa gradasi, di
  sisi kanan torso dan celana guru, sisi kanan kemeja murid, bawah rambut, dan sisi meja. Ditambah
  bayangan lembut blur opasitas sekitar 0,13–0,18 di bawah jam, bingkai papan, meja, dan karakter.
  Tidak ada volume 3D dan tidak ada shading realistis.
- **Sisi tipis:** bingkai papan dan semua meja punya muka atas lebih terang dan sisi kanan lebih
  gelap, sehingga terbaca sebagai kotak tipis. Muka depan dan semua isi kapur tetap datar 100%.
- **Parallax:** 3 lapisan kedalaman mengikuti kamera — belakang ±0,85 (dinding, bunting, jam),
  tengah ±0,94 (papan + kapur + meja guru + guru satu lapisan, supaya tongkat tetap sejajar papan),
  depan ±1,07 (murid, meja murid, gelembung pikir). Lapisan belakang di-overscan agar tidak ada
  celah tepi di posisi kamera mana pun.

## Tata letak tetap

- Komposisi lebar baku: jam di tengah atas, papan besar di tengah, meja guru di kiri bawah papan,
  guru di kanan papan, dua meja murid di barisan depan bawah. Simpan komposisi ini di semua beat lebar.
- Watermark kecil di kanan bawah, bawaan referensi adalah `kreatorlab.id` dengan ikon ungu kecil di kirinya;
  ganti hanya kalau user menyebut merek lain, dan jangan perbesar.
- Zona aman bawah untuk subtitle pil (satu baris, maksimal sekitar 5 kata); jangan taruh tulisan papan penting di zona itu.
- Gelembung pikir: awan putih bergaris cokelat di atas kepala murid penanya, ekor titik-titik ke kepalanya,
  isi pertanyaan dalam huruf kapital, kata kuncinya (angka / kata tanya) berwarna merah dan lebih besar.
  **Aturan margin wajib:** awan harus cukup besar relatif terhadap teksnya (acuan v3: awan diskala
  sekitar 1,22x dan huruf diperkecil) sampai semua baris teks duduk penuh di dalam awan dengan
  margin jelas di semua sisi pada setiap frame — teks menyentuh / terpotong tepi awan adalah cacat
  yang pernah terjadi dan wajib ditolak saat QA.
- **Aturan tongkat wajib:** ujung tongkat berhenti di bawah / di samping kata atau elemen yang
  ditunjuk, dan badan tongkat bergerak lewat bawah baris teks papan. Tongkat melintasi huruf
  tulisan papan adalah cacat yang pernah terjadi dan wajib ditolak saat QA.

## Tulisan kapur di papan

- Huruf kapur tulis tangan, putih, sedikit tidak rata seperti kapur asli; judul zaman / bab memakai huruf
  kapital kapur yang lebih besar dan tebal di tengah atas papan.
- Persamaan dikenal ditulis dulu (`1 jam = 60 menit`), lalu angka jawabannya dilingkari kapur kuning
  tepat saat narator menekankannya.
- Pertanyaan polos ditulis ulang di papan dengan kapur merah muda dan dilingkari, supaya pertanyaan
  murid menjadi judul masalahnya, bukan hanya gelembung pikir.
- Gambar jawaban (peta dua sungai, garis waktu, diagram sederhana) digambar dengan kapur biru muda
  garis putus-putus / bertitik, label tempat ditulis miring kecil di samping garisnya, dan daerah
  asal jawaban diarsir garis kapur putih di ujung gambar.
- Setiap tulisan / gambar muncul dengan animasi digambar bertahap, selesai sebelum kamera bergerak pergi.
  Tidak ada elemen papan baru muncul di 0,5 detik terakhir sebuah beat.

## Kamera dan gerak

- Tanpa hard cut di dalam satu bagian: zoom in ke jam / benda pemicu, turun ke papan, zoom out ke kelas
  lebar untuk pertanyaan murid, lalu zoom in kembali ke papan untuk gambar jawaban.
- Jarum detik jam boleh bergerak selama beat pembuka; selain itu gerak latar dibuat hemat supaya
  perhatian tetap ke papan dan karakter yang sedang bicara / bertanya.
- Transisi pergantian isi papan dilakukan saat kamera rapat ke papan (papan memenuhi frame), sehingga
  pergantian dari persamaan ke peta terasa seperti guru menghapus dan menggambar ulang.
