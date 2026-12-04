# Remotion Video Studio (`remotion-video`)

Workspace **Remotion Studio** dengan 3 skill terpisah:
1. **`3d-stickman`** — video cerita kartun 3D (*2D stickman berkepala kacang di dunia 3D berwarna*) dengan Three.js + Python audio/STT.
2. **`remotion-motion-graphics`** — video motion graphics 2D/UI (logo animasi, promo app/produk, kinetic typography, Reel/Short/TikTok, caption footage).
3. **`documentary`** — studio video dokumenter YouTube 16:9 (2–20 menit) bergaya meja arsip kontinu, peta sejarah, dan kamera meluncur halus.

---

## 1. Prasyarat & Instalasi

Pastikan tool berikut sudah terpasang di mesin Anda:
- **Node.js ≥ 22** & **npm**
- **Python 3**
- **FFmpeg**
- **GPU WebGL**

Install dependensi proyek:

```bash
npm install
pip install numpy scipy faster-whisper
```

---

## 2. Pasang Skills

```
skills/
├── 3d-stickman/                 # video cerita kartun 3D stickman
├── documentary/                 # studio dokumenter YouTube 16:9 (dossier + peta sejarah)
├── remotion-motion-graphics/    # skill desain & alur kerja motion graphics (sudah dikustomisasi)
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
Panggil Skill **wajib dipanggil secara eksplisit** di awal prompt. misalkan `/remotion-motion-graphics`, `/3d-stickman`, atau `/documentary` kemudian `Enter`.

**Alur kerja ringkas:**
- **`/remotion-motion-graphics` & `/3d-stickman`:** Memilih `rasio` (`9:16` atau `16:9`) → memilih `durasi` → cek konsep/aset (atau diberi **10 pilihan judul**) → menyusun `SCRIPT.md`, lalu menunggu persetujuan naskah & upload file Voice-Over sebelum merender ke `outputs/<slug>/video.mp4`.
- **`/documentary`:** Alur 8 tahap bertahap (*Topics → Research → Length & Language → Script → Shot & Asset List → Collect Material → Build → Revisions*) dengan file kerja di `projects/<slug>/` dan hasil final di `outputs/<slug>/video.mp4` (`1920×1080`, `30 fps`).
