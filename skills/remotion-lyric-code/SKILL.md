---
name: remotion-lyric-code
description: Motion design skill for creating 9:16 ultra-macro 3D VS Code lyric-coding videos in Remotion synced to any song. Use when the user provides a music file and song title and wants an aesthetic code-typing video with mirror line reflection, token-adaptive cursor glow, layered depth-of-field, IntelliSense popups, and beat-synced camera motion.
---

# Remotion Lyric-Code Motion Design Skill

Gunakan skill ini setiap kali pengguna mengirim **file musik + judul lagu** dan meminta dibuatkan **video lirik koding** bergaya sinematik *ultra-macro* 3D VS Code (`1080×1920`, `60 fps`).

---

## 1. Alur Kerja Wajib (Dari Audio ke Video)

1. **Inspeksi Audio Terlebih Dahulu (Jangan Menebak)**:
   - Ukur durasi tepat dengan `ffprobe` dan analisis kurva RMS/peak per `0.1s` menggunakan `ffmpeg` + Node untuk menemukan titik *beat drop*, tempo BPM, dan akhir lagu.
   - Potong/dengarkan segmen audio (`5–10` detik per klip) agar setiap kata lirik dan timestamp pergantian frasa 100% akurat.
2. **Adaptasi Tema & Kecepatan Ketik Sesuai Mood Lagu**:
   - **Lagu Sedih / Orkestra / Ballad**: Palet *Midnight Obsidian* (`#030407` / `#06080E`), biru es + lavender + merah mawar redup (`#FB7185`), ketikan mengalir halus (`smooth flow`), sudut kamera 3D lembut, dan penutup *unreachable code* / *bokeh fade* (hindari terminal outro jika tidak diminta).
   - **Lagu Phonk / EDM / Montagem / Bass Drop**: Palet *Nocturnal Neon* (`#020305`), cyan + ungu + crimson, ketikan berubah menjadi *beat-chopped bursts* di ketukan bass, *kick-synced zoom micro-punch*, dan *tilt snap* bergantian sudut.
3. **Tulis Lirik Langsung Sebagai Sintaks TypeScript**:
   - Hindari teks teknis/kode acak yang tidak nyambung dengan lagu. Ubah **lirik asli lagu** menjadi rantai fungsi/metode TypeScript yang ekspresif (contoh: `dimelo(que.esLoQue("quieresHoy"));`, `await anotherLife.makeYouStay(withMe);`).
   - Sesuaikan nama file, tab, dan breadcrumb dengan identitas pengguna jika ada (misal `src > User > TS judul_lagu.ts`).

---

## 2. Empat Lapisan Visual Utama (Wajib)

1. **Kamera Ultra-Macro 3D Follow-Cam (`60 fps`)**:
   - Zoom `2.6x – 3.4x` pada `1080×1920` dengan `perspective: 1450px`, `rotateX/Y/Z` halus mengikuti kursor menggunakan *causal exponential smoothing* (`lookback` lebih panjang saat lagu pelan, lebih cepat saat *drop*).
   - Tetap berada di skala *ultra-macro* hingga akhir (atau *pull-back* halus hanya jika sesuai mood).
2. **Active-Line Glass Bar & Mirror Reflection**:
   - Baris aktif diberi bingkai kaca tipis (`borderTop` / `borderBottom` halus) dan **pantulan cermin terbalik** tepat di bawahnya (`transform: scaleY(-1)`, `opacity: 0.34`, `filter: blur(0.75px)`, `maskImage: linear-gradient(to top, rgba(0,0,0,0.95) 0%, transparent 80%)`).
3. **Token-Adaptive Caret Glow & Highlight Box**:
   - Warna kursor `|` dan pendar *radial bloom* berubah otomatis mengikuti warna token yang sedang diketik (`keyword`, `function`, `string`, `variable`).
   - Gunakan kotak *highlight* tipis pada kata kunci atau tanda kurung penutup di momen klimaks, serta *ErrorLens-style pill* atau popup *IntelliSense* di titik jeda vokal.
4. **Layered Depth-of-Field (DOF)**:
   - Baris aktif `blur(0px)` tajam, sedangkan baris di atas/bawahnya mengalami blur bertingkat (`1.2px – 3.5px`) dan redup sesuai jarak dari baris aktif.

---

## 3. Standar Encoding Anti-Pecah (`remotion.config.ts`)

Untuk menjaga latar gelap, pendar cahaya, dan teks monospace tetap tajam di Windows Player maupun kompresi TikTok/Reels:
- `Config.setVideoImageFormat("png")`
- `Config.setPixelFormat("yuv420p")`
- `Config.setColorSpace("bt709")`
- `Config.setX264Preset("slow")`
- `Config.setVideoBitrate("16M")`, `Config.setEncodingMaxRate("24M")`, `Config.setEncodingBufferSize("32M")`
- `overrideFfmpegCommand` (`pre-stitcher`): `-g 60 -keyint_min 60 -sc_threshold 0 -tune animation -profile:v high -level 4.2`
- **Jangan** memakai `FilmGrainOverlay` agar bitrate tidak terbuang ke noise acak.
- Selalu render *still frame* verifikasi di momen kunci (intro, IntelliSense, pill, akhir) dan cek minimal 1 frame hasil decode MP4 final sebelum selesai.
