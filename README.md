# Remotion Video Studio (`remotion-video`)

Workspace **Remotion Studio** dengan 3 skill terpisah:
1. **`3d-stickman`** — video cerita kartun 3D (*2D stickman berkepala kacang di dunia 3D berwarna*) dengan Three.js + Python audio/STT.
2. **`remotion-motion-graphics`** — video motion graphics 2D/UI (logo animasi, promo app/produk, kinetic typography, Reel/Short/TikTok, caption footage).

---

## 1. Prasyarat & Instalasi

Pastikan tool berikut sudah terpasang di mesin Anda:
- **Node.js ≥ 22** & **npm**
- **Python 3** (dengan `numpy`, `scipy`, `faster-whisper`) — *khusus `3d-stickman`*
- **FFmpeg** (tersedia di `PATH`)
- **GPU WebGL** (render 3D memakai ANGLE) — *khusus `3d-stickman`*

Install dependensi proyek:

```bash
npm install
pip install numpy scipy faster-whisper
```

---

## 2. Pasang Skills

Semua skill ditaruh di folder global `%USERPROFILE%\.gemini\config\skills\`:

### A. Pasang `3d-stickman`
```powershell
Copy-Item -Recurse -Force .\3d-stickman "$env:USERPROFILE\.gemini\config\skills\3d-stickman"
```

### B. Pasang `remotion-motion-graphics` + `remotion-best-practices`
  ```powershell
  git clone --depth 1 https://github.com/haidrrrry/claude-remotion-skill.git "$env:TEMP\claude-remotion-skill"
  git clone --depth 1 https://github.com/remotion-dev/skills.git "$env:TEMP\remotion-dev-skills"

  Copy-Item -Recurse -Force "$env:TEMP\claude-remotion-skill\remotion-motion-graphics" "$env:USERPROFILE\.gemini\config\skills\remotion-motion-graphics"
  Copy-Item -Recurse -Force "$env:TEMP\remotion-dev-skills\skills\remotion-best-practices" "$env:USERPROFILE\.gemini\config\skills\remotion-best-practices"
  ```

*(Setelah terpasang, buka sesi baru AI CLI/agent di folder `project`.)*

---

## 3. Cara Pakai (Langsung via Prompt)
Panggil Skill **wajib dipanggil secara eksplisit** di awal prompt. misalkan `/remotion-motion-graphics` atau `\3d-stickman` kemudian **Enter**.

**Alur kerja yang dijalankan AI saat `remotion-motion-graphics` dipanggil:**
1. Memilih `rasio` (`9:16` atau `16:9`) → memilih `durasi` (`< 30 detik` atau `30–60 detik+`) → cek apakah sudah punya konsep/aset (jika belum, AI memberi **10 pilihan judul/konsep** untuk dipilih).
2. Setelah judul dipilih, AI menyusun naskah (`SCRIPT.md` + teks polos **Naskah Siap Voice-Over**), lalu **menunggu persetujuan naskah dan upload file VO** sebelum men-generate video.
