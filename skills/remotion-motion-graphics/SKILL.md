---
name: remotion-motion-graphics
description: >-
  Pembuat dan editor video motion graphics profesional dengan Remotion (React + TypeScript): logo animasi, promo app/produk,
  Reel/Short/TikTok, kinetic typography, UI animation, dan compositing footage + caption.
  ATURAN TRIGGER KETAT: Hanya aktifkan skill ini JIKA user secara eksplisit memanggil atau menyebut nama skill
  `remotion-motion-graphics` (misalnya "pakai skill remotion-motion-graphics"). Jika user tidak memanggil skill ini,
  perlakukan sebagai prompt biasa dan JANGAN aktifkan skill ini. Jangan aktifkan untuk video cerita kartun 3D stickman
  (gunakan `3d-stickman` untuk itu). Seluruh komunikasi dengan user memakai Bahasa Indonesia.
---

# Remotion Motion Graphics

Remotion renders React components frame-by-frame into video. Code quality is not the
bottleneck — **motion design craft is**. Untrained generation produces linear easing,
opacity-only fades, simultaneous entrances, flat colors, and no texture. That is the
"generic AI video" look. This skill exists to prevent it.

## Aturan komunikasi & referensi teknis (`remotion-best-practices`)
- **Komunikasi dengan user selalu Bahasa Indonesia.**
- **Terhubung langsung ke `remotion-best-practices`:** Saat membuat proyek, menulis React markup Remotion, memakai `@remotion/captions`, `@remotion/transitions`, Elements, Maps, atau menjalankan Studio/Render, **wajib baca dan jadikan [remotion-best-practices](../remotion-best-practices/SKILL.md) sebagai referensi teknis resmi Remotion** (tetap patuhi 11 aturan motion craft di bawah sebagai standar desain utama). Baca hanya file referensi yang relevan dengan tugas saat itu, bukan seluruh isi best-practices.

### Prioritas saat konflik dengan `remotion-best-practices`
Skill ini = **desain & alur kerja**; best-practices = **detail API teknis**. Jika instruksi keduanya bertabrakan, ikuti tabel ini (best-practices TIDAK diubah karena akan tertimpa saat upgrade):

| Topik | Yang berlaku | Keterangan |
|---|---|---|
| Setup proyek baru | **Skill ini** — salin `templates/project/` | Abaikan `npx create-video --blank` dari `remotion-create`; template sudah berisi theme, Layers, Motion, Organic, script SFX. |
| Render & verifikasi | **Skill ini** — render + ekstrak frame + inspeksi WAJIB (Step 4–5) | Abaikan "only render if the user is very explicit": memanggil skill ini untuk membuat video = izin eksplisit untuk render. Render final MP4 tetap di `outputs/<nama-project>/`. |
| Preview Studio | **Best-practices** — buka Studio (`npx remotion studio`) setelah proyek bisa jalan | Studio untuk user memantau/mengarahkan; tidak menggantikan loop verifikasi frame. |
| Struktur kode & nilai desain | **Skill ini** — warna/easing/spring/font dari `theme.ts`, komponen reusable | Jangan inline hex/easing walau panduan Interactivity menyarankan nilai inline. |
| Interactivity (`Interactive.*`) | **Hybrid** | Pakai `Interactive.Div` + `name` deskriptif + teks inline HANYA untuk teks hero/headline & CTA agar user bisa mengedit copy di Studio. Animasi prosedural (Organic, partikel, blob, kurva, counter) tetap komponen programatik — beri tahu user bagian itu tidak bisa diedit di Studio. |
| Komposisi multi-scene, captions, transitions, maps, 3D, effects, Lottie, Elements, render lanjutan, lisensi, upgrade | **Best-practices** | Ikuti API & pola resminya, lalu terapkan aturan craft skill ini di atasnya. |
| Layout & ukuran teks | **Skill ini dulu** (`design-rules.md`), best-practices `video-layout.md` sebagai pelengkap | Safe zone 9:16 dan ukuran hero dari design-rules diutamakan. |
| Komunikasi | **Skill ini** — selalu Bahasa Indonesia | |

## Pertanyaan wajib sebelum mulai membuat video
Setiap kali user memanggil skill ini untuk membuat video motion graphics baru (jika rasio, durasi, tema/format visual, dan konsep/aset belum disebutkan lengkap di prompt awal), **WAJIB gunakan tool `ask_question`** (interaksi tombol pilihan, JANGAN menuliskannya sebagai daftar pertanyaan teks panjang) secara berurutan 4 langkah sebelum masuk ke tahap produksi:

1. **Langkah 1 — Pilih Rasio Video (panggil `ask_question` pertama saja dulu, jangan digabung):**
   - `question`: `"Pilih rasio video yang ingin dibuat:"`
   - `options`:
     - `"(Recommended) 9:16 (Vertikal — Shorts / Reels / TikTok)"`
     - `"16:9 (Landscape — YouTube / Presentasi)"`
2. **Langkah 2 — Pilih Target Durasi Video (setelah user memilih rasio, panggil `ask_question` kedua):**
   - `question`: `"Pilih target durasi video:"`
   - `options`:
     - `"(Recommended) Pendek (< 30 detik — Logo sting / Hook / Reel singkat)"`
     - `"Sedang / Panjang (30–60 detik+ — Explainer / Promo lengkap)"`
3. **Langkah 3 — Pilih Tema / Format Visual Video (setelah user memilih durasi, panggil `ask_question` ketiga):**
   - `question`: `"Pilih tema / format visual video yang diinginkan:"`
   - `options`:
     - `"(Recommended) Kinetic Typography — Full-Screen Statement (tipografi tebal, punchline + garis vektor tegas, transisi cepat)"`
     - `"Podcast Clip — Audio Waveform + Word-by-Word Highlight (foto narasumber Ken Burns + teks 2–4 kata sinkron Whisper + WaveRibbon)"`
     - `"Editorial Quote Card — Minimalist & Premium (latar mesh/grain, kutipan SVG bertahap, ambient lembut)"`
     - `"Video Podcast + Dynamic Captions (compositing footage <OffthreadVideo> + color grade + lower-third + subtitle real-time)"`
     - `"Explainer / Promo Produk / Tech News (diagram, mockup UI, counter angka, kombinasi visual terstruktur)"`
4. **Langkah 4 — Cek Konsep, Naskah & Aset (setelah user memilih tema/format visual, panggil `ask_question` keempat):**
   - `question`: `"Apakah Anda sudah memiliki konsep/naskah atau aset (logo/gambar/footage/audio)?"`
   - `options`:
     - `"Sudah punya (kirim brief, naskah, atau aset)"`
     - `"Belum punya (berikan 10 pilihan konsep sesuai tema pilihan)"`
5. **Tindak lanjut setelah Langkah 4:**
   - **Jika user memilih sudah punya:** balas singkat dalam Bahasa Indonesia meminta user mengirimkan brief/naskah sekaligus **mengunggah (upload) file voice-over (VO)** / aset (logo, gambar, footage) — **JANGAN langsung men-generate video sebelum bahan & VO diterima**.
   - **Jika user memilih belum punya:** **JANGAN pakai `ask_question`** untuk daftar konsep. Tulis **10 pilihan judul/konsep video motion graphics beserta gambaran singkat** masing-masing (1–2 kalimat per konsep tentang hook, gaya visual, dan alur animasinya, disesuaikan dengan rasio, durasi, dan tema/format visual pilihan user) langsung dalam pesan teks bernomor 1–10 agar user bisa membaca detailnya lalu membalas nomor/judul yang dipilih. **BERHENTI di sini dan tunggu user memilih judul.**
6. **Setelah user memilih judul/konsep (WAJIB sebelum generate video):**
   - **JANGAN langsung membuat proyek atau men-generate kode video setelah user memilih judul.**
   - Susun **naskah (script)** yang ekspresif, padat, dan sesuai hook serta tema visual pilihan user, simpan ke `SCRIPT.md` lengkap dengan **catatan visual/beat** di tiap bagian (ikuti panduan di `references/story-formats.md` — cantumkan gaya garis tegas/organik atau elemen utamanya per beat), lalu **WAJIB tampilkan juga di chat (dan cantumkan di bagian akhir `SCRIPT.md`) blok "Naskah Siap Voice-Over"** dalam format teks polos yang langsung siap direkam atau di-copy-paste ke TTS (tambahkan tag ekspresi ElevenLabs bila user meminta):
     - **Bersih tanpa markup/catatan:** tanpa label beat (`[Hook]`, `[Payoff]`), tanpa catatan visual (`*(teks muncul)*`), tanpa bullet/bolding, namun **tetap mempertahankan kalimat ekspresif serta tanda baca intonasi** (`,`, `.`, `...`, `—`, `?`, `!`).
     - **Sesuai target durasi:** `< 30 detik` sekitar 55–85 kata (~2,8–3,2 kata/detik); `30–60 detik+` sekitar 90–180+ kata sesuai panjang target.
   - **Tutup pesan dengan meminta user menyetujui/merevisi naskah dan mengunggah (upload) file audio Voice-Over (VO)-nya** untuk masuk ke tahap produksi/generate video (kecuali jika user secara eksplisit menyatakan ingin video tanpa VO). Baru setelah naskah disetujui dan VO diunggah, lanjut ke Step 1–5 produksi!

## Non-negotiable rules (apply to EVERY composition)

1. **NEVER use linear interpolation.** Every `interpolate()` gets an easing curve;
   every entrance prefers `spring()`. Always `extrapolateLeft/Right: "clamp"`.
2. **Entrances animate 2–3 properties together** (opacity + translateY + scale).
   A lone fade is forbidden.
3. **Stagger everything.** Lists, words, rays, cards: 3–6 frame offsets. Nothing
   enters simultaneously.
4. **Exits exist and are faster than entrances** (~10 frames vs ~20).
5. **Five-layer stack in every scene**, bottom to top: background mesh → assets →
   graphics/type → color grade → grain + vignette. Never a flat solid background.
6. **Every still image gets Ken Burns** (slow scale 1→1.08 + pan). Every video asset
   uses `<OffthreadVideo>`, never `<Video>`.
7. **Idle elements breathe**: anything on screen >2s gets sin-wave micro-motion.
8. **All timing derives from `fps`** via `useVideoConfig()`. No magic frame numbers.
9. **One theme object** at the top of the project (colors, easings, spring presets,
   fonts). Never inline a hex color or easing in a component.
10. **Render, extract frames, LOOK at them, fix, re-render.** Never deliver an
    unverified render. This loop is mandatory — see Verification below.
11. **Gaya garis & visual kontekstual (Tegas vs Organik — jangan memaksa melengkung).**
    Pilih kosakata visual sesuai tema yang dipilih user (detail di `references/story-formats.md` & `references/organic-motion.md`):
    - **Mode Tegas (Kinetic Typography, Tech News, Editorial Quote, UI/Produk):** utamakan garis vektor tegas (`evolvePath` lurus/pill/bingkai presisi), panah konektor rapi (`bend={0}` atau lengkung arsitektural halus), tanpa `Scribble` bergoyang kartun atau `Thread` bergelombang.
    - **Mode Organik (Cerita santai, komunitas, ekosistem kreatif):** boleh memakai `NoiseBlob`, `Thread`, `Orbit`, `Scribble`, `ElasticPop` secara terukur.
    - **Aturan jangkar wajib:** Setiap garis, pembatas, atau panah konektor WAJIB memiliki fungsi struktural dan menempel pada elemen yang sudah tampil — DILARANG menggambar garis/benang mengambang di ruang kosong.
    - Tetap gunakan minimal ≥ 2–3 elemen dinamis non-kotak (mis. `evolvePath` draw-on, `WaveRibbon`, `FlowParticles`, `CurvedConnector`, `Burst`, `Ripple`, `KenBurns`) dan hindari elemen yang identik di dua beat berturut-turut.
12. **Sinkronisasi VO WAJIB via Whisper (dilarang menebak timestamp).**
    Setiap kali video memiliki file audio Voice-Over (VO), WAJIB ekstrak timestamp per kata asli menggunakan `npx remotion ffmpeg` + Python `faster-whisper` sebelum menulis `captions.ts`, batas scene di `theme.ts`, delay animasi kata kunci, dan `SFX_CUES`. JANGAN pernah mengestimasi `startMs`/`endMs` secara manual dari jumlah kata.
13. **Variasi layout & kreativitas anti-monoton.**
    DILARANG mengulang komposisi layout yang sama (mis. "badge atas → judul → kartu tengah") di 2 scene berturut-turut. Rotasikan pola visual sesuai kalimat VO: *full-screen kinetic type*, *full-bleed photo/footage + overlay*, *split-screen perbandingan*, *counter/diagram/UI mockup*, dan transisi dinamis (*whip pan*, *scale-through*, *mask wipe*). Setiap 2–4 detik wajib ada respons visual baru yang selaras dengan frasa kunci VO.

## Workflow

### Step 1 — Scope
Determine: duration, fps (30 default; 60 only for heavy fast motion), dimensions
(1080×1920 Reels/Shorts, 1920×1080 landscape), what assets exist (images, footage,
audio, logos), and whether this is a new composition or an edit to an existing project.
If editing an existing project: read `src/` fully first, find the theme (or create one),
and refactor violations of the rules above before adding features.

### Step 2 — Setup (Hemat Token via `templates/project/`)
Untuk proyek baru, **salin starter template dari folder skill ini** (`templates/project/*`) ke folder proyek target agar tidak menulis ulang komponen dasar (`Layers.tsx`, `Motion.tsx`, `Organic.tsx`, `theme.ts`, `gen-sfx.mjs`, `gen-track.mjs`):
```bash
# Salin templates/project/* ke folder proyek, lalu:
npm install   # sudah termasuk @remotion/paths, @remotion/noise, @remotion/shapes
# opsional: npm install @remotion/transitions @remotion/motion-blur @remotion/lottie
```
Sesuaikan `src/theme.ts` dengan palet brand user. Struktur: `src/index.ts` (registerRoot) → `src/Root.tsx` (Composition, duration/fps/size) → `src/scenes/*.tsx` → `src/components/*.tsx`. User assets masuk ke `public/`, dimuat via `staticFile()`.
Setelah `npm install` dan Composition pertama terdaftar, **buka Remotion Studio** (`npx remotion studio src/index.ts`, proses background) agar user bisa memantau — lihat `../remotion-best-practices/remotion-studio/REFERENCE.md`.

### Step 3 — Build
Read `references/story-formats.md` for layout blueprints & line styles matching the selected visual theme, `references/motion-patterns.md` for reusable component implementations (BgMesh, Grade, Grain, Vignette, KenBurns, WordReveal, Stagger, Counter, Spark, transitions, parallax), `references/organic-motion.md` when using organic primitives, and `references/design-rules.md` for palettes, typography, pacing, and sound design. Cross-check technical Remotion APIs with [remotion-best-practices](../remotion-best-practices/SKILL.md).

Scene rhythm: HIT → hold (15–20 still frames) → build → HIT. Something must move
in the first 15 frames. Never >90 frames without a new visual element.

### Step 4 — Render
Simpan hasil video ke folder `outputs/<nama-project>/` (buat foldernya jika belum ada):
```bash
npx remotion render src/index.ts <CompId> outputs/<nama-project>/video.mp4 --codec h264 --crf 17
```
Remotion needs a Chromium binary. If its auto-download fails (sandboxes, offline CI),
find one and pass it explicitly:
```bash
npx remotion render ... --browser-executable=<path>
```

### Step 5 — VERIFY (mandatory, never skip)
Extract frames at key moments and visually inspect each one:
```bash
for f in 15 45 90 150; do
  npx remotion still src/index.ts <CompId> outputs/<nama-project>/check_$f.png --frame $f --overwrite
done
```
If system ffmpeg is available:
```bash
ffmpeg -v error -ss 1.5 -i outputs/<nama-project>/video.mp4 -frames:v 1 outputs/<nama-project>/check_1.png
```
Look for, and fix, in order of frequency:
- **Spacing bugs**: `gap`/`margin` in `em` resolves against the PARENT font-size (often 16px), not the text size — use px values in flex containers around big type.
- Text overflowing or touching frame edges (keep critical content in middle 75% vertically for 9:16).
- Elements visible before their entrance or after their exit (missing clamp).
- Color/contrast failures: hero color on >1 element per frame, dim text unreadable over the grade.
- Layer order mistakes (grain/vignette must be on top, grade above content).
Fix → re-render → re-extract → re-inspect. Only deliver after a clean pass.
Then run the final checklist at the bottom of `references/design-rules.md`.

### Editing the user's existing footage
Put the file in `public/`, render it as the asset layer with `<OffthreadVideo src={staticFile("clip.mp4")} />`, set composition duration from the clip length, and stack graphics/grade/grain above it. Get the clip's duration and fps with `ffprobe` before setting up the composition. For word-synced captions over speech, see `references/motion-patterns.md` and `../remotion-best-practices/remotion-captions/REFERENCE.md`.

## Reference files
- `../remotion-best-practices/SKILL.md` — referensi teknis resmi Remotion (router ke markup, captions, elements, maps, studio, render).
- `references/story-formats.md` — blueprint layout, ritme, dan gaya garis (tegas vs organik) untuk 5 tema/format visual utama.
- `references/motion-patterns.md` — library komponen copy-paste (backgrounds, grade/grain/vignette, Ken Burns, text reveals, counters, transitions, parallax, audio sync, captions).
- `references/organic-motion.md` — kosakata visual organik: benang, kurva, blob, partikel, gelombang, orbit, coretan tangan, fisika, morph, resep per beat.
- `references/design-rules.md` — palet warna, tipografi, arsitektur scene, sound design, pre-delivery checklist.
- `assets/theme.ts` — template tema default.
- `templates/project/` — starter proyek Remotion siap salin.

## Common failure modes to actively avoid
- **Emoji as icons.** Draw glyphs with CSS/SVG in theme colors, or verify every emoji against the extracted frames.
- **No SFX assets is not a reason to ship silent.** Run `node scripts/gen-sfx.mjs && node scripts/gen-track.mjs` from `templates/project/scripts/` into `public/sfx/`.
- Generating one giant component instead of themed, reusable pieces.
- **"Kotak & garis" syndrome**: semua elemen berupa card persegi + garis lurus + fade. Ganti latar card dengan `NoiseBlob`, garis lurus dengan `CurvedConnector`/`Thread`, highlight kotak dengan `Scribble`, fade dengan draw-on/`ElasticPop`.
- `Math.random()` di komponen — hasil render berkedip/acak tiap frame. Selalu `random(seed)` / `noise2D(seed, …)`.
- `durationInFrames` mismatch between Composition and scene content (dead air).
- Forgetting `--overwrite` on re-renders, then inspecting the stale file.
- Fonts: never rely on system defaults for hero text; load a display font via `@remotion/google-fonts` or `@font-face` + `staticFile`.
- Trying to "describe" the result to the user instead of rendering and verifying it.
