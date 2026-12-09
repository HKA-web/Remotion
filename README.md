# Remotion Video Studio (`remotion-video`)

## 1. Prasyarat & Instalasi

Pastikan tool berikut sudah terpasang di mesin Anda:
- **Node.js ≥ 22** & **npm**
- **Python 3**
- **FFmpeg**
- **GPU WebGL**

Install dependensi proyek:

```bash
npm install
pip install numpy scipy pillow opencv-python-headless faster-whisper
```

---

## 2. Deskripsi Skills

```
skills/
├── 3d-stickman/                 # video cerita kartun 3D stickman
├── documentary/                 # studio dokumenter 16:9
├── historical/                  # video pendek peta sejarah 2.5D vertikal 9:16
├── horor-storytelling/          # motion graphics horor atmosferik
├── remotion-motion-graphics/    # skill desain & alur kerja motion graphics
├── remotion-lyric-code/         # video lirik koding vertikal 9:16
├── storytelling/                # teater diorama 2.5D multi-genre (9:16 default / 16:9)
└── remotion-best-practices/     # referensi teknis resmi Remotion v4.0.548
```

Pasang semuanya sekaligus dari root repo:
```powershell
$dest = "$env:USERPROFILE\.gemini\config\skills"
Get-ChildItem .\skills -Directory | ForEach-Object {
  $to = Join-Path $dest $_.Name
  if (Test-Path $to) { Remove-Item -Recurse -Force $to }
  robocopy $_.FullName $to /E /XD node_modules 99-exports maps .git /XF SETUP-OK ENV-REPORT.md | Out-Null
}
```

*(Jika agent/IDE Anda memakai folder skill lain — misalnya Pi di `~/.pi/agent/skills/` — ganti nilai `$dest` sesuai lokasinya.)*

*(Setelah terpasang, buka sesi baru AI CLI/agent di folder `project`.)*

---

## 3. Struktur Folder Workspace

Workspace dipisahkan menjadi 3 zona agar core skill tetap bersih dan hasil video terkumpul di satu tempat:

```text
remotion-video/
├── skills/         # Core skill & engine reusable (git-tracked)
├── projects/       # File kerja, bahan VO/foto, & kode per-video (<slug>/, git-ignored)
└── outputs/        # Seluruh hasil render final terpusat (<slug>/video.mp4, git-ignored)
```

---

## 4. Cara Pakai (Langsung via Prompt)
Skill **wajib dipanggil secara eksplisit** di awal prompt, misalkan `/storytelling`, `/historical`, `/remotion-motion-graphics`, `/remotion-lyric-code`, `/horor-storytelling`, `/3d-stickman`, atau `/documentary` kemudian `Enter`.

**Alur kerja ringkas:**
- **`/storytelling`:** Teater Diorama 2.5D lintas-genre (*fiksi/non-fiksi*, default `9:16` atau `16:9`, video singkat, panjang, maupun Seri Short). Mendukung 2 gaya visual: **Stylized 2.5D Proporsional** (*walk cycle* 6-fase + pose sheet) dan **Chibi Peg-Doll 2.5D** (Teater Wayang Boneka dengan tirai beludru, papan depan `PuppetTheaterFrame`, & tangkai wayang `puppetMode`). Menggabungkan panggung diorama 2.5D + sprite sheet `#00FF00` (`slice_sheet.py` & `extract_sprites.py`), *preview motion* 10 detik (`SampleTest`), kamera panggung anti-bocor (`CameraStage` + `ParallaxLayer`), 6 mood teater dinamis (`StageMood`), subtitle sinkron kata (`stt_words.py` + `AutoSubtitle`), musik mood + 12 foley sintetis (`audio_mixer.py`), serta verifikasi QA otomatis (`verify_video.py`) ke `outputs/<slug>/`.
- **`/historical`:** Alur 4 tahap (*10 Ide Judul Viral → Naskah VO Bertimestamp & Storyboard Multi-Layer → Generate Clean Plate 3D & Sprite `#00FF00` → Render 30 FPS 5-Layer & Visual QA*). Jika `image-generator` terkena batas kapasitas (`HTTP 503`), agen otomatis menyiapkan **Prompt Pack siap copas** untuk Gemini Web/Whisk tanpa fallback poligon kasar, lalu mengekstrak RGBA, memasang *curved stick-arm* Bezier, subtitle *stroked*, dan *sparse one-shot foley*.
- **`/remotion-motion-graphics` & `/3d-stickman`:** Memilih `rasio` (`9:16` atau `16:9`) → memilih `durasi` → cek konsep/aset (atau diberi **10 pilihan judul**) → menyusun `SCRIPT.md`, lalu menunggu persetujuan naskah & upload file Voice-Over sebelum merender ke `outputs/<slug>/video.mp4`.
- **`/remotion-lyric-code`:** Kirim **file musik + judul lagu** (dan rentang detik jika ingin potongan tertentu) → inspeksi audio (`ffprobe` + kurva RMS per `0.1s`) & transkrip lirik menjadi sintaks TypeScript → render video vertikal 9:16 (`1080×1920`, `60 fps`) bergaya *ultra-macro* 3D VS Code lengkap dengan *mirror reflection*, *token-adaptive caret glow*, *layered DOF*, *IntelliSense*/*ErrorLens*, serta encoding anti-banding ke `outputs/<slug>/`.
- **`/documentary`:** Alur 8 tahap bertahap (*Topics → Research → Length & Language → Script → Shot & Asset List → Collect Material → Build → Revisions*) dengan file kerja di `projects/<slug>/` dan hasil final di `outputs/<slug>/video.mp4` (`1920×1080`, `30 fps`).
