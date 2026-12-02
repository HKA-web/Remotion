# Catatan Proyek — Kafe Restful (3D Stickman, 9:16)

- Format: `9:16` (1080×1920 desain, ekspor final 2K `1440×2560` skala `4/3`, 30 fps, 2.376 frame / 79,20 detik); efek blur lensa dimatikan total (`cInf = 0` di `story.ts` dan `lens: false` di `Film.tsx`).
- VO: dari file MP3 user, dikonversi ke `voice/voice.wav` (48 kHz mono, 79,07 detik); transkrip kata di `voice/words.json` (183 kata, selesai 78,94 detik).
- Visual: tanpa teks/caption/label di layar; ke-18 kamera `story.ts` disesuaikan untuk *framing* vertikal 9:16 agar seluruh tokoh, papan diagram *stateless*, dan kerumunan tidak terpotong di tepi layar.
- Audio: `audio/film_audio.py` menghasilkan musik kafe orisinal F mayor (112 bpm), SFX hasil sintesis (langkah kaki, letupan pop, gedebuk meja, kelontang cangkir, keramaian kafe, kicau burung), dan mix `audio/out/mix.wav` (`voice_LUFS: -24.88`, `music_LUFS: -35.83`, `sfx_LUFS: -38.79`, `mix_LUFS: -24.58`, `mix_dBTP: -10.28`).
- QA Final (`D:/remotion-tmp/qa_kafe_916_final/qa.json`): 2.376 frame; 0 frame hitam, 0 frame putih, 0 frame beku; 2 frame `pop` ringan (`0,094–0,103`) di `f 2031–2032` saat animasi kemunculan 130 pelayan serempak di Shot 16. Loudness: `-24,6 LUFS`, LRA `3,0 LU`, True Peak `-10,3 dBFS`.
- Keluaran utama: `outputs/kafe-restful/KafeRestful_2K.mp4` (`1440×2560`, 79,20 s, H.264 + AAC, 296,8 MB).
