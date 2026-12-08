---
name: storytelling
description: >-
  STORYTELLING (Teater Diorama 2.5D): pembuat video cerita fiksi maupun non-fiksi dalam format 9:16 (default,
  Shorts/Reels/TikTok) atau 16:9 (YouTube) dengan karakter ilustrasi 2.5D (cutout sprite #00FF00 + ekspresi
  berganti) di atas panggung diorama 2.5D beresolusi tinggi, digerakkan lewat Remotion dengan suasana/mood panggung
  teater yang dinamis mengikuti alur naskah (cerah, hangat, fantasi, aksi, misteri, maupun gelap), lengkap dengan
  musik mood & foley sintetis. ATURAN TRIGGER KETAT: Aktifkan skill ini JIKA user memanggil `/storytelling`, menyebut
  skill `storytelling`, atau meminta video cerita fiksi/dongeng/drama bergaya teater diorama 2.5D. Jangan gunakan
  untuk menggantikan `historical` (peta sejarah), `documentary` (meja arsip), `3d-stickman` (kartun Three.js), atau
  `horor-storytelling` (khusus motion-graphics horor Crimson Noir). Seluruh komunikasi dengan user memakai Bahasa Indonesia.
---

# Storytelling — Teater Diorama 2.5D (Remotion + AI Sprites)

Skill ini mengubah cerita **fiksi** (fantasi, drama, komedi, misteri, dongeng, *slice of life*, *sci-fi*, maupun horor berkarakter) dan kisah naratif menjadi video animasi **Teater Diorama 2.5D** siap tayang (`MP4`, H.264 + AAC, 30 fps) di **Remotion** (`1080×1920` default `9:16`, atau `1920×1080` `16:9`).

Seluruh latar panggung (**Layer 0**) dan tokoh/properti (**Layer 3**) menggunakan **ilustrasi 2.5D beresolusi tinggi** (`image-generator` + ekstraksi *chroma-key* `#00FF00` kelas produksi), dipadukan dengan kamera panggung kontinu (`CameraStage` bebas bocor tepi hitam), pencahayaan & atmosfer teater lintas-genre (`StageMood`), musik mood + 12 jenis *foley SFX* (`audio_mixer.py`), serta verifikasi QA otomatis (`verify_video.py`).

## Lokasi Kerja (Workspace `remotion-video`)
- **Core skill (git-tracked):** `skills/storytelling/`
- **File kerja per-proyek:** `projects/<slug>/` (`SCRIPT.md`, `voice/`, `sprites_raw/`, `public/plates/`, `public/sprites/`, `audio/`, `src/`)
- **Output final terpusat:** `outputs/<slug>/video.mp4` (atau `outputs/<slug>/<Nama>_part1.mp4` untuk mode seri) + `outputs/<slug>/qa/`

## Aturan Dasar
- **Komunikasi dengan user selalu Bahasa Indonesia.** Bahasa VO mengikuti naskah/VO user.
- **Rasio default:** `9:16` (`1080×1920`). Gunakan `16:9` (`1920×1080`) jika user memintanya.
- **Durasi presisi mengikuti VO:** `durasi_total = ceil(durasi_VO + pembuka_0.4s + penutup_0.8s)`, `FRAMES = durasi_total × 30`. Suara VO tidak boleh dipotong atau dipercepat. Untuk mode **Seri Short bersambung**, bagi titik potong di `episodes.json` tepat pada jeda hening antar-kalimat (`>= 0.25 s`).
- **Subtitle opsional:** Default tanpa teks berlebihan agar gambar yang bercerita (`AutoSubtitle enabled={false}`), aktifkan `enabled={true}` bila user meminta subtitle/caption.
- **Dilarang keras membuat fallback gambar poligon/kotak kasar (`PIL.ImageDraw` / CSS shapes untuk tokoh).** Jika `image-generator` terkena batas kapasitas (`HTTP 503` / kuota), segera berikan **Prompt Pack** lengkap sesuai `references/prompt_templates.md` dan tunggu user menaruh asetnya.

---

## Pertanyaan Wajib Sebelum Mulai (`ask_question` Bertahap)

Setiap kali user memanggil `/storytelling` tanpa spesifikasi lengkap, **WAJIB panggil tool `ask_question` satu per satu secara berurutan** (jangan digabung dan jangan ditulis sebagai daftar teks panjang):

1. **Langkah 1 — Pilih Rasio Video:**
   - `question`: `"Pilih rasio video yang ingin dibuat:"`
   - `options`:
     - `"(Recommended) 9:16 (Vertikal 1080×1920 — Shorts / Reels / TikTok)"`
     - `"16:9 (Landscape 1920×1080 — YouTube)"`
2. **Langkah 2 — Pilih Target Durasi:**
   - `question`: `"Pilih target durasi cerita:"`
   - `options`:
     - `"(Recommended) Singkat (< 60 detik)"`
     - `"Menengah / Panjang (> 60 detik — 1 video utuh)"`
     - `"Seri Short bersambung (cerita panjang dipecah jadi beberapa Part ~60–75 detik)"`
3. **Langkah 3 — Pilih Gaya Karakter 2.5D & Teks Layar:**
   - `question`: `"Pilih gaya visual karakter 2.5D:"`
   - `options`:
     - `"(Recommended) Stylized 2.5D Proporsional (ilustrasi utuh dengan kaki & multi-ekspresi)"`
     - `"Anime / Webtoon 2.5D (ilustrasi dramatis)"`
     - `"Chibi Peg-Doll 2.5D (gaya boneka pion lucu dengan lengan garis)"`
4. **Langkah 4 — Cek Ide Cerita & Voice-Over:**
   - `question`: `"Apakah Anda sudah memiliki ide cerita/naskah beserta audio voice-over-nya?"`
   - `options`:
     - `"Sudah punya (upload voice-over & kirim naskah/ide)"`
     - `"Belum punya (berikan 10 pilihan judul cerita)"`

**Tindak lanjut setelah Langkah 4:**
- **Jika sudah punya:** minta user mengunggah audio VO dan menuliskan naskah/topik (serta catatan apakah ingin menampilkan subtitle di layar).
- **Jika belum punya:** tulis **10 pilihan judul cerita menarik + sinopsis 1–2 kalimat** (variasi genre fiksi fantasi, misteri, komedi unik, drama hangat, *sci-fi*, atau kisah legenda) langsung dalam teks bernomor 1–10 (jangan pakai `ask_question` untuk daftar judul), lalu tunggu user memilih nomor.

---

## Arsitektur 5-Layer Teater Diorama 2.5D

1. **Layer 0 — Panggung Diorama 2.5D Bersih (`ParallaxLayer depth={-0.15}`):** Ilustrasi latar panggung kosong dengan bidang lantai pijakan yang jelas di sepertiga bawah layar (`width: "100%", height: "100%", objectFit: "cover"`).
2. **Layer 1 — Properti Parallax Midground/Foreground (`ParallaxLayer depth={0.25}`):** Objek terpisah (meja depan, semak, tiang, lampu, pintu) untuk menciptakan efek kedalaman ruang saat kamera bergerak.
3. **Layer 2 — Atmosfer & Pencahayaan Teater Dinamis (`StageMood.tsx` & `SceneTransition`):** Berinterpolasi halus antar-adegan menggunakan `MoodCue[]` (`cerah_ceria`, `drama_hangat`, `fantasi_ajaib`, `aksi_panik`, `misteri_tegang`, `malam_mencekam`) lengkap dengan *spotlight*, *vignette*, *MistFloor* (kabut lantai), partikel spesifik (*fireflies*, *bokeh*, *gold dust*, *sparks*, *rain*), *film grain*, dan kilat putih. Detail di `references/mood_presets.md`.
4. **Layer 3 — Aktor Sprite 2.5D Hidup (`SpriteActor.tsx`):** PNG RGBA hasil `scripts/extract_sprites.py`. Mendukung lintasan gerak `keyframes` + lompatan parabolik `hopHeight`, pergantian ekspresi `expressions` dengan *micro squash-and-stretch*, `walkRanges` untuk *walk cycle* eksplisit (tokoh tetap stabil tanpa goyangan *idle* saat diam/berbicara), balon kata/pikiran `callouts`, serta bayangan kontak otomatis.
5. **Layer 4 — Kamera Panggung Anti-Bocor, Subtitle & Audio (`CameraStage.tsx` + `AutoSubtitle.tsx`):** Kamera *easeInOutCubic* (`pan`, `zoom`, `rotate`, `cut`, *impact shake* — bebas goyangan sinus saat *idle*) dengan *auto-overscan* 24% & *edge-clamp* sehingga **tidak pernah bocor tepi hitam**, dipadukan dengan musik mood + *foley* dari `scripts/audio_mixer.py`.

---

## Alur Produksi (5 Tahap Wajib)

### Tahap 1: Naskah & Mood Cue Sheet (`projects/<slug>/SCRIPT.md`)
1. Tulis naskah yang hidup dan ekspresif (percakapan bertenaga, jeda `...` / `—`, kontras emosi) sesuai target durasi (`< 60s` ≈ 120–160 kata; Seri Short ≈ 160–210 kata per Part dengan *cliffhanger* di akhir tiap Part).
2. Sertakan tabel **Mood & Scene Plan** (per beat: *Layer 0 Plate*, *MoodId*, *Tokoh + Ekspresi*, *Foley SFX*) serta **Character Anchor** baku untuk setiap tokoh.
3. **WAJIB tampilkan di chat (dan di akhir `SCRIPT.md`) blok "Naskah Siap Voice-Over"** dalam format teks polos tanpa label beat/ekspresi/catatan visual (tanpa tulisan `Part 1:` ikut dibaca, cukup pisahkan jelas) agar siap langsung direkam atau di-copy ke TTS.
4. Setelah naskah disetujui dan user mengunggah file VO, ukur durasi asli via `ffprobe` dan ekstrak timing per kata:
   ```powershell
   python skills\storytelling\scripts\stt_words.py "projects\<slug>\voice\vo.mp3" "projects\<slug>\voice\words.json" id "<nama tokoh>" --script-file "projects\<slug>\voice\plain.txt"
   ```

### Tahap 2: Generate Diorama (`Layer 0`) & Sprite Sheet Multi-Gerakan (`Layer 3`)
1. Ikuti `references/prompt_templates.md`. **Gunakan Sprite Sheet Multi-Gerakan** (1 *Walk Cycle Sheet* 6 fase langkah + 1 *Pose Sheet* 8–12 pose cerita per tokoh utama) agar tidak perlu mengunduh pose satu per satu dan seluruh gerakan karakter kaya variasi.
2. Uji 1 plate dulu di `image-generator`; jika sukses, generate seluruh *Layer 0 plates* (simpan ke `projects/<slug>/public/plates/`) dan *Layer 3 `#00FF00` sprite sheets* (simpan ke `projects/<slug>/sprites_raw/`). Jika `HTTP 503`, keluarkan **Prompt Pack** lengkap berisi *plates* + *sprite sheets* dan tunggu user.
3. Potong & ekstrak seluruh *sprite sheet* ke PNG RGBA transparan (gunakan `--align-head` untuk *walk cycle* agar pusat kepala & telapak kaki terkunci seragam):
   ```powershell
   python skills\storytelling\scripts\slice_sheet.py "projects\<slug>\sprites_raw\hero_walk_sheet.png" "projects\<slug>\public\sprites\walk" --prefix hero_walk --rows 2 --cols 3 --align-head
   python skills\storytelling\scripts\slice_sheet.py "projects\<slug>\sprites_raw\hero_poses_sheet.png" "projects\<slug>\public\sprites\poses" --prefix hero_pose --rows 2 --cols 4
   ```
   Untuk properti tunggal (bukan sheet), gunakan `extract_sprites.py`:
   ```powershell
   python skills\storytelling\scripts\extract_sprites.py "projects\<slug>\sprites_raw\props" "projects\<slug>\public\sprites\props"
   ```

### Tahap 3: Preview Motion & Walk-Cycle (`10 Detik`) Sebelum Produksi Penuh
1. Salin `skills/storytelling/templates/project/*` ke `projects/<slug>/`.
2. Buat komposisi uji singkat `SampleTest` (`300 frame`, `10 detik`, `30 fps`) yang menampilkan tokoh berjalan memakai 6-frame *walk cycle* (`exprCrossfadeFrames={2}` + `walkRange`) diikuti beberapa transisi pose utama di atas salah satu *Layer 0 plate*.
3. Render preview cepat dan kirim link-nya ke user untuk mengecek kehalusan gerak per frame:
   ```powershell
   $env:FILM_COMP="SampleTest"; node ..\..\skills\storytelling\scripts\render_theater.mjs "..\..\outputs\<slug>\preview_motion.mp4"; Remove-Item Env:\FILM_COMP
   ```
4. **WAJIB tunggu konfirmasi user** bahwa gerakan *preview* sudah cukup halus ("sudah ok / lanjut") sebelum lanjut ke Tahap 4 & 5.

### Tahap 4: Komposisi Teater Remotion Penuh & Cek Still Visual
1. Baca `references/panduan-produksi-dan-qa.md`.
2. Susun timeline kamera, `MOOD_TIMELINE`, `SpriteActor` (memakai `walkRanges` untuk *walk cycle* + pergantian pose beragam sesuai alur, tokoh diam stabil tanpa goyangan *idle* di luar `walkRanges`, reaksi jatuh 0–2 frame sebelum kata kunci di `words.json`, perubahan visual tiap 2–4 detik), `SceneTransition`, dan `AutoSubtitle`.
3. Jalankan typecheck (`npx tsc --noEmit`) lalu render **lembar kontak still** untuk memeriksa framing, pijakan kaki, dan kebersihan chroma-key:
   ```powershell
   node skills\storytelling\scripts\render_theater.mjs "outputs\<slug>\qa\still_" --stills=30,180,360,540,720 --scale=0.5
   ```
   Buka `outputs\<slug>\qa\still_sheet.jpg` dan perbaiki koordinat/skala bila ada yang kurang pas sebelum lanjut ke render penuh.

### Tahap 5: Mixing Audio Mood + Foley, Render Final MP4 & Verifikasi QA
1. Tulis `projects/<slug>/audio/audio_plan.json` (path `"voice": "../voice/vo.mp3"` dan `"words": "../voice/words.json"` **relatif terhadap folder `audio/`**, berisi daftar rentang detik `moods` dan waktu `sfx` seperti `pop`, `whoosh`, `footstep`, `door_creak`, `thunder_boom`, `magic_chime`, `heartbeat`, `wind_gust`), lalu jalankan synthesizer & mixer 48 kHz:
   ```powershell
   python skills\storytelling\scripts\audio_mixer.py "projects\<slug>\audio\audio_plan.json" "projects\<slug>\audio\mix.wav"
   ```
2. Render MP4 final (otomatis per chunk di `D:/remotion-tmp` + mux AAC 256 kbps; jika melakukan render ulang setelah mengubah kode TSX, bersihkan `D:\remotion-tmp\_chunks\*` terlebih dahulu agar chunk lama tidak dipakai ulang):
   - **Video tunggal:**
     ```powershell
     node skills\storytelling\scripts\render_theater.mjs "outputs\<slug>\video.mp4" --audio="projects\<slug>\audio\mix.wav"
     ```
   - **Mode Seri Short (`--episodes`):**
     ```powershell
     node skills\storytelling\scripts\render_theater.mjs "outputs\<slug>\<Nama>" --episodes="projects\<slug>\episodes.json" --audio="projects\<slug>\audio\mix.wav"
     ```
3. Jalankan verifikasi QA otomatis (`ffprobe`, `blackdetect`, `freezedetect`, `ebur128`, dan `qa_sheet.jpg`):
   ```powershell
   python skills\storytelling\scripts\verify_video.py "outputs\<slug>\video.mp4" "outputs\<slug>\qa" --expected-frames $FRAMES
   ```
4. Periksa `outputs/<slug>/qa/qa_sheet.jpg` dan pastikan `"passed": true` pada `qa_report.json` sebelum menyerahkan link hasil final ke user.

---

## Referensi & Skrip Bawaan
- `references/mood_presets.md` — Tabel 6 preset suasana panggung teater dinamis (`StageMood`).
- `references/prompt_templates.md` — Template prompt *Layer 0* diorama, *Layer 3* `#00FF00` *Character Anchor*, & aturan *Prompt Pack*.
- `references/panduan-produksi-dan-qa.md` — Hukum tata panggung (`GROUND_Y`, zona aman 9:16, ritme anti-statis) & daftar cek QA.
- `scripts/stt_words.py` — Ekstraktor timestamp kata `faster-whisper` + fallback `ffmpeg silencedetect`.
- `scripts/extract_sprites.py` — Ekstraktor *flood-fill chroma-key* `#00FF00` + *edge spill suppression* ke RGBA PNG.
- `scripts/slice_sheet.py` — Pemotong otomatis *Sprite Sheet* (`2×3` / `2×4` / `3×4`) + `--align-head` pengunci pusat kepala & kaki untuk *walk cycle*.
- `scripts/audio_mixer.py` — Synthesizer musik 6 mood + 12 *foley SFX* + *auto-ducked VO mixer* (`-1.2 dBTP`).
- `scripts/render_theater.mjs` — Renderer Remotion chunked (`--stills`, video tunggal, & `--episodes` Seri Short).
- `scripts/verify_video.py` — Verifikator QA MP4 otomatis (`ffprobe`, `ebur128`, deteksi hitam/beku, & `qa_sheet.jpg`).
