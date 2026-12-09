---
name: blueprint_explainer
description: >-
  BLUEPRINT EXPLAINER: pembuat video edukasi vertikal pendek bergaya blueprint seperti video
  referensi VOYNANN tentang lift (lembar biru tua, garis gambar kerja putih, penampang mesin /
  bangunan utuh dalam satu diagram, kamera zoom out dan menyusuri diagram, label teknis dengan
  garis penunjuk, subtitle karaoke kata per kata dengan kata aktif berwarna kuning, aksen merah
  hanya untuk bahaya). Format 9:16 untuk TikTok / Reels / Shorts, satu topik per
  video atau per seri LEMBAR, dan topiknya WAJIB dibatasi pada **cara kerja suatu alat**:
  alat, perangkat, perkakas, atau mesin buatan manusia yang punya mekanisme dan bagian-bagian
  yang bisa digambar penampangnya (contoh: lift, kloset siram, eskalator, mesin cuci, rem cakram,
  pompa air, kunci pintu, kompor gas). Naskah Indonesia kalimat pendek dengan hook pertanyaan
  menakutkan, pembalikan "hampir mustahil", lalu daftar pengaman / cara kerja bernomor. Gunakan
  skill ini setiap kali user ingin video "seperti video lift itu", "gaya blueprint",
  "video VOYNANN", "penampang / gambar kerja yang hidup", atau video cara kerja suatu alat
  dengan gaya yang sama, meskipun tidak menyebut nama skill ini. Jangan pakai skill ini untuk
  topik yang bukan alat — fenomena alam, konsep sains abstrak, sejarah, atau pertanyaan umum
  "kenapa" tanpa alatnya — topik seperti itu di luar cakupan skill ini. Seluruh komunikasi
  dengan user memakai Bahasa Indonesia.
---

# Blueprint Explainer — video cara kerja suatu alat, vertikal gaya blueprint

Contoh referensi: video lift 10 detik, 9:16, header `VOYNANN • LIFT | LEMBAR 01/02 | CARA KERJA`, watermark `kreatorlab.id`, narasi terpotong di "Pertama, lift nggak cuma..." dan dijawab dengan 4 lapis pengaman. Video baru meniru *sistem produksinya*, bukan menyalin merek, teks, atau diagram lift-nya kecuali user memang melanjutkan seri yang sama.

## Aturan user (berlaku untuk setiap video)

- **Komunikasi dengan user selalu Bahasa Indonesia.** Panggil user sesuai ingatannya, dan berhenti di setiap gerbang tahap sampai user menyetujui, menjawab angka, `lanjut`, atau `start`.

- **Satu topik cara kerja per video, dan topiknya harus cara kerja suatu alat.** Alat di sini adalah benda buatan manusia yang dipakai untuk melakukan suatu pekerjaan dan punya mekanisme yang bisa dibedah: bagian-bagian bernama, bagian yang bergerak atau mengalirkan sesuatu, dan urutan kerja dari input sampai hasil. Contoh yang cocok: lift, eskalator, kloset siram, mesin cuci, setrika, pompa air, rem sepeda, gembok, jam mekanik, payung otomatis. Contoh yang TIDAK cocok dan harus ditolak atau diarahkan ke format lain: fenomena alam (kenapa langit biru, kenapa ada petir), konsep abstrak (kenapa waktu terasa cepat), sejarah dan tokoh, serta cara kerja tubuh / organ makhluk hidup. Kalau user mengusulkan topik di luar alat, jelaskan singkat kenapa tidak cocok dengan skill ini dan tawarkan padanan alatnya bila ada (misalnya "kenapa AC dingin" menjadi "cara kerja AC"), lalu berhenti menunggu pilihan user. Jangan memaksakan diagram penampang pada topik yang tidak punya alat.

- Kalau topik alatnya panjang, pecah jadi seri `LEMBAR 01/02`, `02/02`, dan seterusnya, dan akhiri setiap lembar selain yang terakhir tepat di tengah kalimat atau tepat sebelum jawaban, persis seperti referensi.

- **Fakta dicek dulu, tidak dikarang.** Setiap angka, ambang batas, dan nama sistem wajib punya sumber yang dicatat di `research.md`. Kalau sumber berbeda pendapat, pakai rentang (misalnya 4 sampai 8 tali) dan catat ketidakpastiannya.

- **Naskah tidak diubah saat membuat versi ekspresif atau VO.** Versi ekspresif hanya menambahkan arahan intonasi dalam kurung siku. Istilah asing dieja fonetik untuk pengucapan Indonesia di naskah spoken, tanpa mengubah naskah asli.

- **Jangan render VO sebelum naskah disetujui user.** Tanyakan persetujuan naskah dan pilihan suara sebagai dua keputusan yang jelas, lalu render sekali dengan suara yang sama untuk semua lembar dalam satu seri.

## Format baku

- **Kanvas:** 1080 x 1920, 9:16, **60 fps sebagai bawaan** (ditetapkan 2026-12-09 setelah user menyetujui sampel V5). Referensi aslinya 540 x 960 pada 60 fps, jangan ulangi resolusi rendah itu untuk hasil final, dan jangan turunkan fps-nya: kehalusan gerak referensi datang dari 60 fps.

- **Durasi:** hook saja 8 sampai 12 detik, satu lembar lengkap 30 sampai 60 detik, satu seri penuh maksimal sekitar 90 detik. Durasi video sama dengan durasi VO ditambah ekor 0,5 detik.

- **Ekspor:** MP4 H.264 + AAC stereo 48 kHz, CRF 14 sampai 16, nama file `outputs/<slug>/video.mp4`, plus simpan `script.md`, `script-ekspresif.md`, dan `credits.txt` berisi sumber fakta.

- **Mesin render wajib: Remotion + SVG vektor** (ditetapkan 2026-12-09, pelajaran dari sampel kloset siram V1-V5). Diagram digambar sebagai SVG vektor di Remotion, garis putih tipis 2 sampai 3 px pada skala 1080, latar biru tua polos sekitar #0D3560 dengan grid sangat tipis. **Jangan** merender diagram sebagai gambar raster / frame PNG hasil program gambar (misalnya PIL): hasilnya pecah saat zoom dan terasa kasar walaupun diberi supersampling dan CRF rendah — itu sudah dicoba di V2-V4 dan ditolak user. Jangan pakai gradasi berisik, bayangan tebal, atau ekstrusi 3D pada diagram blueprint.

## Tahap gerbang (1 tahap per giliran, lalu berhenti)

| # | Tahap | Output, lalu STOP |
|---|---|---|
| 1 | **Topik dan riset** | 1 topik alat terpilih (lolos cek cakupan alat di atas), pertanyaan hook-nya, daftar sistem / bagian alat yang akan dijelaskan, dan `research.md` berisi fakta + sumber |
| 2 | **Naskah** | `script.md` mengikuti formula di `references/blueprint-script.md`, dihitung jumlah kata dan estimasi detiknya |
| 3 | **VO** | Versi ekspresif untuk persetujuan, lalu setelah disetujui render VO dengan suara yang dipilih user untuk seri itu |
| 4 | **Storyboard diagram** | `storyboard.md` berisi satu diagram penampang utuh, posisi setiap label, gerakan kamera per beat, dan elemen yang menyala per kata kunci |
| 5 | **Build** | User mengetik `start`, baru bangun proyek Remotion, selaraskan kata per kata, dan render draf still per beat untuk QA |
| 6 | **Final dan revisi** | Render final, cek still, kirim video, dan catat revisi per timestamp kalau user memintanya |

## Cara membangun visualnya

- Gambar seluruh alat sebagai **satu diagram penampang SVG utuh** dalam satu sistem koordinat, bukan slide terpisah. Kabin, poros, motor, pemberat, rel, dan dasar lorong pada contoh lift semuanya hidup di diagram yang sama, dan kamera yang bergerak di atasnya.

- Gerakkan kamera hanya dengan zoom dan pan halus di atas diagram itu, diinterpolasi kontinu (easing halus seperti smootherstep / spring Remotion) pada 60 fps, tanpa loncatan per frame. Pola wajib referensi adalah mulai rapat pada detail berbahaya, lalu zoom out sampai seluruh penampang terlihat saat narator berkata alasannya ada di balik dinding / di balik permukaan.

- Animasikan garis dengan efek gambar kerja yang sedang digambar, label muncul dengan garis penunjuk dari label ke bagian yang dimaksud, dan bagian yang sedang dibahas menyala kuning atau putih terang sementara bagian lain tetap redup.

- Pakai stickman sederhana di dalam mesin hanya untuk memberi skala manusia dan titik empati, bukan sebagai karakter cerita.

- Tampilkan subtitle karaoke di sepertiga bawah, kata yang sedang diucapkan berwarna kuning dan kata lain putih, disinkronkan dari timestamp kata per kata VO. Jangan pakai subtitle blok statis.

- Baca `references/blueprint-style.md` sebelum build untuk palet, tipografi, header, watermark, zona aman, dan aturan aksen merah.

## Timing dari suara

- Perlakukan VO sebagai sumber timing satu-satunya. Selaraskan kata per kata dengan faster-whisper seperti pada skill documentary, simpan sebagai `words.json`, dan turunkan `timeline.json` darinya dengan `frame = round(sec * fps)`.

- Ikat setiap beat visual ke kata kunci pertamanya, bukan ke perkiraan detik. Sorotan diagram, kemunculan label, dan pergantian warna subtitle harus jatuh pada kata yang sama.

- Pakai ulang pelajaran render Remotion di workspace ini yang tercatat di `AGENTS.md`, termasuk browser headless lokal, konkurensi 1, dan render per chunk pendek untuk video panjang, sebelum menyatakan render tidak bisa jalan.

## QA sebelum final

- Ekstrak still di tengah setiap beat dan periksa tidak ada label terpotong tepi, tidak ada garis penunjuk menembus teks, tidak ada subtitle menutupi bagian diagram yang sedang dibahas, dan header serta watermark terbaca tapi tidak bersaing dengan isi.

- Periksa fakta sekali lagi dari still final, terutama angka pada label dan urutan sistem bernomor di naskah, storyboard, dan gambar harus sama persis.

- Periksa file hasil dengan `ffprobe` dan laporkan durasi, resolusi, fps, dan codec apa adanya. Jangan klaim selesai sebelum file final ada dan still QA bersih.

## Lokasi kerja

- Simpan proyek per video di `~/workspace/blueprint-explainer/projects/<slug>/` berisi `STATUS.md`, `research.md`, `script.md`, `script-ekspresif.md`, `storyboard.md`, `vo/`, dan `src/`.

- Simpan output final di `~/workspace/blueprint-explainer/outputs/<slug>/`. Simpan skill ini tetap bersih dan reusable, jangan taruh file proyek di dalam folder skill.

## Available connectors

- Use `muse.connector_search` to find other connectors and `muse.skill_search` to find related skills.

- If nothing here fits, look on the web for a maintained API or MCP server and set it up with [Custom Connectors and MCPs](/opt/muse/skills/custom-connector-setup/SKILL.md), or build a custom connector.
