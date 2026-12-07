# Panduan Visual dan Kreatif — Horor Storytelling

Baca file ini sebelum membangun scene. Isinya adalah arah kreatif horor atmosferik (berlaku untuk **cerita mistis / urban legend** maupun **fakta / kasus horor**). Sesuaikan dengan aset user dan topik; jangan memaksakan layout yang sama di setiap scene.

## Daftar isi
1. Membaca video referensi
2. Gaya default horor (gelap & atmosferik)
3. Tipografi kinetik horor
4. Menganimasikan aset & atmosfer
5. Transisi gelap
6. Sinkronisasi dengan voiceover
7. Musik & mixing audio horor

## 1. Membaca video referensi

Referensi adalah tolok ukur kualitas dan mood, bukan cetakan. Yang diambil adalah prinsipnya: palet gelap, ritme potongan, hierarki tipografi, pencahayaan/vignette, dan cara ketegangan dibangun.

Yang dilarang: menyalin adegan satu per satu, memakai komposisi yang sama persis, atau meniru urutan animasi frame demi frame.

## 2. Gaya default horor (berdasarkan `Referensi Motion Graphic.mp4`)

Secara default (jika user tidak membawa referensi gaya atau gambar sendiri), gunakan preset atmosfer **Crimson Noir** yang terinspirasi langsung dari `references/Referensi Motion Graphic.mp4`, tetap sinematik, menekan, dan elegan (bukan efek *gore* murahan atau *jumpscare* klip video acak):

- **Latar belakang (Crimson Noir):** Merah darah sangat gelap bertekstur hingga arang pekat (`#1A0202` di tepi vignette, `#6E0905` → `#9E0B06` di pusat *spotlight* redup), atau gunakan alternatif biru-hijau malam (`#070709`, `#0C0E12`, `#0A1010`) hanya bila cerita/user memintanya secara eksplisit.
- **Garis arsitektural / lineup:** Garis horizontal tipis bernuansa gelap di latar belakang (*lineup* / skala ruang) dan kabut/asap tipis di bagian lantai untuk memberi kedalaman.
- **Tipografi utama:** Putih pudar atau krem tua (`#EAE6DF`, `#D6D1C7`) agar kontras nyaman di layar gelap tanpa menyilaukan.
- **Warna aksen:**
  - **Merah darah / putih kontras** (`#C41E3A`, `#EAE6DF`) untuk kata kunci mencekam, penanda waktu, atau detail krusial.
  - **Hijau kabut / biru pucat** (`#4F7766` / `#5A7D8C`) sebagai opsi sekunder bila nuansa cerita menuntut suasana dingin/supranatural.
- **Karakter & ilustrasi siluet bawaan:** Gunakan aset PNG siluet noir beraksen putih kontras di `assets/siluet/` (hasil ekstraksi `Referensi Motion Graphic.mp4`: `siluet_01_pria_besar.png`, `siluet_02_wanita_topeng.png`, `siluet_03_pria_jas.png`, `siluet_04_remaja_topi.png`, `siluet_05_ibu_tas.png`). Pada momen eskalasi/klimaks, proyeksikan **bayangan karakter yang membesar di dinding belakang** (mengikuti efek *spotlight* pada video referensi).
- **Lapisan atmosfer wajib:** *vignette* tepi gelap, *film grain* / *noise* halus, bayangan lembut (*deep drop shadow*), dan cahaya redup yang kadang sedikit meredup (*subtle flicker*).
- **Pembeda sub-genre:**
  - *Cerita mistis / urban legend:* lebih banyak ruang gelap kosong, siluet `assets/siluet/`, kabut tipis, bayangan dinding membesar, *Ken Burns* lambat, dan ritme jeda yang panjang.
  - *Fakta / kasus horor:* tambahan garis arsitektural tipis, penanda tanggal/lokasi/koordinat, angka statistik kontras, dan sorotan kata kunci bergaya berkas investigasi modern.

Hindari tampilan "slideshow" yang diulang-ulang dan **hindari warna neon ceria atau animasi memantul (*bouncy*)**.

Kalau tidak ada gambar dari user, gunakan siluet dari `assets/siluet/` untuk tokoh/sosok, dan bangun properti pendukung (mis. cermin, pintu, lorong, peta skematik gelap, bingkai foto redup, tipografi kinetik) lewat kode dengan gaya *Crimson Noir* yang serasi. Jujurlah bahwa visual tersebut memakai siluet dari video referensi bawaan dan grafis properti buatan kode.

## 3. Tipografi kinetik horor

Tipografi adalah pembangun ketegangan, bukan sekadar subtitle.

Teknik yang cocok untuk horor:
- **Shadow mask reveal:** teks muncul perlahan dari balik kegelapan/bayangan.
- **Slow tracking expansion:** spasi antar huruf melebar pelan (`letter-spacing`) seiring ketegangan naik.
- **Subtle flicker / pulse:** kedipan cahaya redup singkat (1–3 frame) pada kata kunci klimaks, tanpa efek glitch berlebihan yang bikin pusing.
- **Penekanan selektif:** sorot 1–2 kata paling mengerikan dengan warna aksen merah gelap atau perubahan ukuran/bobot.

Aturan:
- Gunakan font modern/editorial yang tegas dan terbaca jelas di latar gelap (misalnya serif tajam untuk nuansa klasik/mistis, atau sans-serif condensed tebal untuk kasus/kronologi). Pakai font asli lewat kode, bukan teks hasil generate gambar.
- Pertahankan ejaan dan makna naskah persis.
- Pecah teks menjadi frasa pendek (maksimal beberapa kata per tampil). Jangan menampilkan satu paragraf utuh sekaligus.
- **Dilarang** memakai easing memantul/ceria (*bounce* / *overshoot* kartun). Gunakan *ease-out* lambat, *ease-in-out* berat, atau *linear drift* sangat pelan untuk kesan mengintai.

## 4. Menganimasikan aset & atmosfer (2.5D Parallax Noir)

Mengikuti bahasa visual pada `references/Referensi Motion Graphic.mp4`, aset tidak boleh diam di atas kanvas datar, melainkan ditempatkan di dalam **panggung 2.5D (`CameraStage`)**:

- **Kamera aktif menyapu (`CameraStage` + `sampleCamera`):** Gunakan keyframe `pan` (geser menyusuri tokoh/objek dari dekat) lalu `pull-back` (*zoom out* ke *wide shot*) atau `push-in` ke detail mencekam.
- **Karakter Bersendi Bergerak Per Frame (`PuppetActor`):** Untuk tokoh/siluet yang berjalan, menoleh, atau mengangkat tangan tanpa aset video luar, gunakan `PuppetActor` (rig SVG bersendi lengkap dengan paha, lutut, lengan, siku, kepala, properti, dan **bayangan artikulasi di dinding** yang ikut melangkah di setiap frame).
- **Kedalaman & Bayangan Jatuh (`ParallaxActor`):** Untuk aset gambar cut-out PNG tunggal milik user, bungkus dengan `ParallaxActor` agar memiliki bayangan lembut di dinding belakang yang bergeser dengan kecepatan *parallax* berbeda, disertai gerak napas/ayunan hidup.
- **Kabut lantai & debu (`MistFloor` + `DustMotes`):** Selalu sertakan lapisan kabut mengalir di bagian bawah layar dan partikel debu halus di kegelapan.
- **Animasi cut-out / SVG terpisah:** Jika membuat ilustrasi lewat kode (pintu, lampu gantung, siluet wajah, jam dinding), pisahkan elemennya agar bisa bergerak independen (lampu berayun, pintu terbuka perlahan, jarum jam berputar).
- **Set Panggung Teater & Objek Fisik Cerita (Wajib):** Jangan hanya menaruh karakter di depan dinding kosong. Rakit properti panggung *Crimson Noir* di `src/components/HororProps.tsx` sesuai kebutuhan naskah:
  - *Bangunan & perabot:* fasad bangunan beratap/bertiang, papan nama redup, dinding bilik/kayu, meja, bangku, toples/ceret, atau puing terbakar.
  - *Kendaraan:* siluet truk/mobil/kereta lengkap dengan roda, kabin, getaran mesin, marka jalan bergerak, dan sorot lampu depan menembus kabut.
  - *Latar alam & properti kunci:* rumpun tebu/pohon yang bergoyang pelan oleh angin, nisan pemakaman jauh di lapisan *parallax*, uap kopi naik, daun kering jatuh, serta kaca spion dengan skala siluet utuh (tidak terpotong tepi bingkai).
  - *Konsistensi skala & garis lantai (`GROUND_BOTTOM`):* Tetapkan satu garis lantai bersama agar bangunan, roda kendaraan, kaki meja, dan kaki karakter berpijak di level yang sama (tidak melayang). Jaga proporsi realistis: bangunan minimal ~2× tinggi manusia normal, kendaraan truk/mobil lebih tinggi atau sebanding secara wajar dengan tokoh, dan seluruh karakter manusia normal memakai skala tinggi yang seragam kecuali jika naskah secara eksplisit menyebut sosok raksasa/tinggi besar.
  - *Penempatan rapi:* pastikan properti meja/gelas/lampu tidak menumpuk di belakang kepala tokoh atau menabrak zona aman teks.
- **Perlakuan gambar foto user:** Jika memakai foto utuh, gunakan `SlowKenBurns` (scale `1.00 → 1.07`) + *color grade* gelap/kontras tinggi agar menyatu dengan panggung horor.
- **Micro camera shake:** getaran kamera halus (`MicroShake`) hanya pada momen benturan suara/klimaks.

## 5. Transisi gelap

Pilihan transisi yang menjaga ketegangan:
- *Dip-to-black* (meredup ke gelap pekat 0,3–0,6 detik lalu muncul scene baru)
- *Light flicker* (lampu berkedip redup lalu berganti adegan)
- *Shadow wipe / mask reveal* terarah
- *Match cut* berbasis garis, tanggal, atau titik fokus
- *Slow cross-dissolve* untuk perpindahan waktu atau suasana mistis

Semua transisi harus muat di dalam durasi total yang sudah dihitung di Tahap 4 `SKILL.md`. Durasi video tidak boleh melar karena transisi.

## 6. Sinkronisasi dengan voiceover

Voiceover adalah acuan timing utama, sedangkan durasi total video ditetapkan di Tahap 4 `SKILL.md` (durasi suara + pembuka dan penutup, tanpa batas maksimum).

Untuk setiap frasa penting:
- Munculkan kata kunci tepat saat (atau 1–2 frame sebelum) kata itu diucapkan.
- Manfaatkan jeda hening narator untuk menahan visual gelap sejenak agar rasa tegang meresap.
- Jangan menumpuk efek visual berlebihan saat narator menyampaikan detail penting.

## 7. Musik & mixing audio horor

- **Voiceover wajib dominan dan jernih.** Turunkan audio latar (*ducking* via `sidechaincompress`) saat narator berbicara.
- **Atmosfer audio horor:** gunakan *dark ambient*, *sub-bass drone*, gesekan/angin pelan, atau detak jantung berjarak — **hindari** musik ritmis ceria atau beat cepat.
- **SFX hemat namun tajam:** *low boom/thud*, *riser* pelan sebelum klimaks, atau *click/static* singkat; jangan menabrak suara narator dan jangan *clipping* (`max_volume` harus di bawah `0 dBFS`).
- Jangan mempercepat suara atau memotong kata demi mengejar durasi.
- Audio latar fade-out perlahan di akhir dan berakhir tepat di detik terakhir video.

Kalau user tidak punya musik: buat *dark ambient / drone* sintetis sederhana sesuai panduan di `render-dan-verifikasi.md`, dan katakan terus terang bahwa itu audio sintetis sederhana.
