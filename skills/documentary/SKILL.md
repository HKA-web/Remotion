---
name: documentary
description: >-
  Studio produksi video dokumenter YouTube 16:9 (1920x1080, 30 fps, durasi 2–20 menit) bergaya
  meja arsip gelap kontinu (dossier), foto cetak arsip, label mesin tik, lingkaran pena merah,
  benang penghubung, peta sejarah (1700–2010), dan kamera meluncur halus tanpa hard cut.
  ATURAN TRIGGER KETAT: Aktifkan skill ini JIKA user secara eksplisit memanggil `/documentary`
  atau menyebut `documentary` / "video dokumenter dossier". Jangan aktifkan untuk video kartun
  `3d-stickman` atau motion graphics singkat `remotion-motion-graphics`. Seluruh komunikasi
  dengan user memakai Bahasa Indonesia.
---

# Documentary Videos Studio (Dossier)

Skill produksi dokumenter berdurasi 2–20 menit di atas satu dunia meja arsip kontinu: foto arsip dijatuhkan ke meja, label mesin tik di pita redaksi, lingkaran pena merah, benang, stempel, peta sejarah dengan sorotan negara & rute, serta kamera yang meluncur halus antar elemen.

## Lokasi Kerja (Penting — Pemisahan 3 Zona)
- **Core engine & tools (tetap bersih, reusable):** `skills/documentary/` (`00-setup/`, `01-assets/maps/`, `02-videos/_example-ww2/`, `02-videos/_ledger.md` — jika skill dibaca dari `~/.gemini/config/skills/documentary/`, selalu jalankan perintah terhadap folder `skills/documentary/` di workspace aktif).
- **Proyek per-video (regenerable, git-ignored):** `projects/<slug>/` (`STATUS.md`, `research.md`, `script*.md/txt`, `assets.md`, `plan.md`, `in/`, `vo/`, serta arsip `src/` & `public/` setelah build selesai).
- **Output final terpusat (git-ignored):** `outputs/<slug>/` (`video.mp4`, `voiceover-trimmed.mp3`, `credits.txt`, `qa/`).
- **Komunikasi dengan user:** selalu **Bahasa Indonesia** (naskah video bisa Bahasa Indonesia atau Inggris sesuai pilihan user).

## 0. Startup (wajib di awal sesi baru)
1. Cek apakah `skills/documentary/00-setup/SETUP-OK` dan `skills/documentary/ENV-REPORT.md` sudah ada. Jika belum, jalankan:
   ```powershell
   powershell -ExecutionPolicy Bypass -File .\skills\documentary\00-setup\setup.ps1
   ```
   Lalu buka `skills/documentary/99-exports/selftest.jpg` untuk memastikan visualnya bersih.
2. Baca `skills/documentary/02-videos/_ledger.md` agar tidak mengulang topik atau pola layout dari video sebelumnya.
3. Sampaikan singkat status siap + estimasi kecepatan render dari `ENV-REPORT.md`, lalu masuk ke **Stage 1**.

## 1. The Stage Gate (8 Tahap — 1 Tahap per Giliran)
Kerjakan **tepat satu tahap per giliran**, tampilkan hasilnya, lalu **BERHENTI dan tunggu persetujuan user** (`lanjut` / `next` / `ok` / nomor pilihan / revisi). Simpan progres tiap proyek di `projects/<slug>/STATUS.md`.

| # | Tahap | Masukan User | Output yang Diberikan, lalu STOP |
|---|---|---|---|
| 1 | **Topics** | (opsional niche) | 10 ide topik bernomor (`Judul \| era \| hook \| map-friendly?`) |
| 2 | **Research** | nomor / topik sendiri | Ringkasan, timeline bertanggal (+ lon/lat peta), tokoh, angka, fakta sengketa, sumber (`projects/<slug>/research.md`) |
| 3 | **Length & Language** | pilih lewat `ask_question` | Pilihan durasi 2–20 menit + bahasa VO (ID/EN) + estimasi waktu render |
| 4 | **Script** | pilihan durasi | Naskah lengkap `script.md` + `script_spoken.txt` (angka dieja penuh untuk VO/TTS) + panduan rekam |
| 5 | **Shot & Asset List** | persetujuan naskah | Daftar `assets.md`: A. Dibuat AI (peta, ikon, label, SFX), B. Download foto arsip (query siap copy), C. Prompt gambar AI (hanya jika foto asli tidak ada) |
| 6 | **Collect Material** | upload VO + foto arsip | Cek file di `projects/<slug>/in/`, beri checklist ✅ diterima / ❌ kurang. Jangan build sebelum user ketik **start** |
| 7 | **Build** | ketik **"start"** | Build lengkap sesuai `references/dossier-pipeline.md` → `outputs/<slug>/video.mp4` + `voiceover-trimmed.mp3` + `credits.txt` + arsip `src/public` ke `projects/<slug>/` & bersihkan core skill (`archive_video.py`) |
| 8 | **Revisions** | catatan waktu `mm:ss` | Muat ulang `projects/<slug>/{src,public}` ke engine bila perlu, perbaiki bagian/chunk yang diminta, render ulang ke `outputs/<slug>/video.mp4`, arsipkan & update `_ledger.md` |

- Pada **Stage 3**, gunakan tool `ask_question` untuk memilih target durasi (`2–3 menit`, `5 menit`, `8–10 menit`, `12–20 menit`) dan bahasa VO (`Bahasa Indonesia` / `English`).
- Pada **Stage 4**, baca `references/dossier-script.md` terlebih dahulu.
- Pada **Stage 7**, baca `references/dossier-pipeline.md`, `references/dossier-voice-sync.md`, `references/dossier-style.md`, dan `references/dossier-creative-toolkit.md` sesuai kebutuhan tiap langkah.

## 2. Hard Rules (Berlaku untuk Setiap Video)
1. **Format:** `1920×1080`, `16:9`, `30 fps`, H.264 + AAC. Durasi video = durasi VO setelah trim + `1.0 s` tail.
2. **Voice drives everything:** Semua timing berasal dari timestamp kata per kata (`words.json` via `00-setup/tools/voice/align.py` berbasis `faster-whisper`); `frame = round(sec * 30)`. Gunakan `timeline.json` sebagai satu-satunya sumber timing.
3. **One continuous world per chapter:** Elemen diletakkan pada koordinat meja tetap; kamera meluncur (*glide*) antar elemen (foto lama mengecil & bergeser ~1 s sebelum foto baru mendarat). Peta berada di meja yang sama; kamera terbang ke atasnya. Tidak ada *hard cut* kecuali transisi *light-burn* cepat antar-chapter.
4. **Anti-template:** Per beat, pikirkan 3 variasi dan pilih yang paling jarang dipakai di `02-videos/_ledger.md`. Dua beat bersebelahan tidak boleh memakai layout, entrance, atau gerak kamera yang sama.
5. **Visual hygiene:** Jarak antar label minimal `36 px`, tidak ada teks terpotong tepi frame, tidak ada garis setengah jadi saat beat selesai, tidak ada elemen baru dalam `0.9 s` terakhir sebelum kamera pergi, tanpa watermark. Wajib inspeksi `still` / `contact_sheets.py` sebelum render final.
6. **Palette discipline:** Meja charcoal/sepia, kertas cream, tinta gelap, dan **SATU aksen merah**. Warna peta hanya untuk negara yang sedang dibahas (agresor merah, pembela biru, sekutu hijau, netral ochre). Tanpa warna neon atau gradien modern.
7. **IP & Kejujuran:** Gunakan foto arsip domain publik/CC yang diunduh user (minimal `800–1000 px`); nyatakan ketidakpastian riset secara terbuka; jangan pernah mengklaim bisa "mendengar" audio (level SFX diukur lewat LUFS `ffmpeg`).

## Reference Files (Progressive Disclosure)
- `references/dossier-script.md` — aturan penulisan naskah dokumenter, cold open, chapter, `script_spoken.txt`.
- `references/dossier-style.md` — palet warna, aturan kamera kontinu, tipografi, dan mixing SFX.
- `references/dossier-creative-toolkit.md` — katalog komponen `kit.tsx` (`World.tsx` pattern) & variasi layout anti-template.
- `references/dossier-voice-sync.md` — trim jeda (`trim.py`), alignment kata `faster-whisper` (`align.py`), dan skema `timeline.json`.
- `references/dossier-pipeline.md` — pipeline Stage 7 lengkap (voice prep → alignment → plan → assets → build → mix → QA → `render_long.py`).
- `02-videos/_example-ww2/` — contoh referensi struktur `World.tsx`, `timeline.json`, dan `words.json`.
