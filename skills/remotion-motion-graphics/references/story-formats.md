# Story Formats & Blueprints

Panduan layout, ritme visual, dan gaya garis untuk setiap pilihan tema pada **Langkah 3 (`ask_question`)**. Selalu patuhi 5-layer stack (`BgMesh` → konten → `Grade` → `Grain` + `Vignette`), safe zone 9:16, dan ekstraksi timestamp Whisper jika menggunakan audio VO.

---

## 1. Podcast Clip — Audio Waveform + Word-by-Word Highlight (9:16 Reels/TikTok)
- **Visual:**
  - **Atas:** Kartu foto narasumber dengan efek **Ken Burns** halus (`scale 1→1.08`) + nama & jabatan (*mono tag*).
  - **Tengah:** Teks besar per **2–4 kata** (`WordReveal` / `@remotion/captions` per halaman) dengan kata kunci menyala warna *hero* tepat saat diucapkan berdasarkan timestamp Whisper.
  - **Bawah (di atas safe-zone bawah):** Gelombang suara (`WaveRibbon mode="stroke"`) yang bergerak halus mengikuti ritme audio.
- **Gaya garis:** Tegas & bersih — bingkai kartu presisi, garis pembatas tipis `evolvePath`, tanpa `Scribble` bergoyang.
- **Cocok untuk:** Cuplikan opini tajam 20–45 detik dari podcast/interview tanpa rekaman video kamera.

## 2. Kinetic Typography — Full-Screen Statement (9:16 atau 16:9)
- **Visual:**
  - Layar penuh diisi tipografi display tebal (`Space Grotesk` / `Cabinet Grotesk`, 76–132px).
  - Setiap frasa masuk bergantian dengan efek *rise + scale* (`WordReveal` / `Entrance`).
  - Kata penekanan (*punchline*) membesar dengan **garis bawah vektor tegas** (`evolvePath`) atau **sorotan pill** di belakangnya.
  - Gunakan transisi cepat (*whip pan* / *scale-through*) antar kalimat, serta foto *Ken Burns* hanya sebagai penguat di beat tertentu agar tidak monoton.
- **Gaya garis:** 100% vektor tegas (`evolvePath` garis lurus/pill, panah lurus `bend={0}`), **tanpa ilustrasi kartun** dan tanpa `Scribble` bergoyang.
- **Cocok untuk:** Monolog motivasi, *hot take* developer/bisnis, atau narasi cepat bergaya Ali Abdaal / Alex Hormozi.

## 3. Editorial Quote Card — Minimalist & Premium (15–20 detik)
- **Visual:**
  - Latar mesh gelap atau hangat + tekstur *film grain*.
  - Tanda kutip SVG yang digambar bertahap (`evolvePath`).
  - Teks kutipan muncul baris demi baris sesuai jeda VO/musik, diikuti nama tokoh di bawahnya (opsional potret editorial *Ken Burns*).
  - Musik ambient lembut + *shimmer/bass hit* saat inti kutipan muncul.
- **Gaya garis:** Halus, tipis, dan simetris (pembatas horizontal tipis + ikon kutip SVG draw-on).
- **Cocok untuk:** Konten harian Instagram Reels/LinkedIn dari kutipan buku, tokoh teknologi, atau insight pendiri startup.

## 4. Video Podcast + Dynamic Captions (Compositing Footage)
- **Visual:**
  - Video rekaman pembicara asli (`<OffthreadVideo src={staticFile(...)} />`) di-crop 9:16 sebagai layer aset.
  - Ditambah `Grade` + `Grain` agar warna estetik dan menyatu.
  - *Lower-third* nama & jabatan pembicara yang muncul elegan dengan garis aksen vektor `evolvePath`.
  - Subtitle besar di tengah-bawah (*safe zone*) yang menyorot kata aktif secara real-time dari timestamp Whisper.
- **Gaya garis:** Minimalis & *broadcast-ready* — jangan menaruh dekorasi yang menutupi wajah pembicara.
- **Cocok untuk:** Cuplikan video podcast, wawancara, atau *talking-head* Reels/Shorts.

## 5. Explainer / Promo Produk / Tech News
- **Visual & Aturan Anti-Monoton:**
  - **Dilarang** mengulang pola layout yang sama (mis. "badge atas → judul → kartu tengah") di 2 scene berturut-turut.
  - Rotasikan variasi: *hook tipografi raksasa*, *mockup UI / terminal / kode*, *counter metrik besar*, *split-screen perbandingan*, dan *diagram alur*.
  - Setiap 2–4 detik wajib ada respons visual baru yang mengikuti kata kunci VO.
- **Gaya garis:**
  - Topik teknologi/bisnis/berita: gunakan **Mode Tegas** (`evolvePath` lurus/pill, `CurvedConnector` arsitektural rapi yang terjangkar pada elemen).
  - Topik cerita santai/komunitas: boleh memakai **Mode Organik** (`NoiseBlob`, `Orbit`, `Thread` yang terjangkar pada elemen, `ElasticPop`).
