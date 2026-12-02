# Paspor Digital JWT (`PasporDigitalJwt`) — Catatan Produksi

## Spesifikasi Akhir
- **Judul:** Paspor Digital yang Mustahil Dipalsukan: Cara Kerja JWT
- **Composition ID:** `PasporDigitalJwt` (`src/videos/paspor-digital-jwt/`)
- **File Video Final 2K:** `outputs/paspor-digital-jwt/PasporDigitalJwt_2K.mp4`
- **Resolusi & Frame Rate:** `1440x2560` (9:16 2K, skala `4/3` dari `1080x1920`), `30 fps`
- **Durasi:** `106.733 detik` (`3.202 frame`, tepat VO `106.684 s` + ekor `~0.05 s`)
- **Kilat Putih (`FLASH_AT`):** Frame `224` (`7.47 s`)
- **Hasil QA Akhir (`qa.py`):** **3.202 frame, 0 masalah** (0 hitam, 0 putih, 0 beku >= 12, 0 pop)
- **Loudness Audio:** VO `-24.93 LUFS` (gain asli utuh), Musik `-35.91 LUFS` (`-8 LU` + ducking `-3 dB`), SFX `-38.79 LUFS` (`-14 LU`), Mix Final `-24.6 LUFS` (`LRA 5.5 LU`, True Peak `-7.2 dBFS`)

## Progres Langkah
- [x] Riset fakta RFC 7519 / RFC 7515 / Base64URL & penulisan `SCRIPT.md`
- [x] Konversi VO ke `voice/voice.wav` (48 kHz PCM) & transkripsi kata `voice/words.json` (269 kata dirapikan)
- [x] Penyusunan 23 shot vertikal di `story.ts`
- [x] Pembangunan set Gedung Konser, Ruang Arsip, & Mesin Stempel Kriptografi di `hallSet.ts`, `town.ts`, `world.ts`, dan karakter/efek di `cast.ts`
- [x] Pemeriksaan tampilan still (`stills.mjs` ronde 1–3)
- [x] Sintesis musik orisinal (Tema Grand Concert F mayor 120 bpm) + SFX + mix loudness di `audio/film_audio.py`
- [x] Render preview + QA per frame (`qa.py`) + perbaikan pop z-fighting Shot 9
- [x] Render final 2K (`outputs/paspor-digital-jwt/PasporDigitalJwt_2K.mp4`) + QA akhir (**0 masalah**)
