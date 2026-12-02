# Remotion Video Studio (`remotion-video`)

Workspace **Remotion Studio** + skill **`3d-stickman`** untuk membuat video cerita kartun 3D (*2D stickman berkepala kacang di dunia 3D berwarna*).

---

## 1. Prasyarat & Instalasi

Pastikan tool berikut sudah terpasang di mesin Anda:
- **Node.js ≥ 22** & **npm**
- **Python 3** (dengan `numpy`, `scipy`, `faster-whisper`)
- **FFmpeg** (tersedia di `PATH`)
- **GPU WebGL** (render 3D memakai ANGLE)

Install dependensi proyek:

```bash
npm install
pip install numpy scipy faster-whisper
```

---

## 2. Pasang Skill `3d-stickman` ke AI CLI / Agent

Salin (atau symlink) folder [`3d-stickman/`](./3d-stickman) ke direktori skills milik AI CLI/agent yang Anda pakai, misalnya:

- **Antigravity / Gemini** (Windows PowerShell):
  ```powershell
  Copy-Item -Recurse -Force .\3d-stickman "$env:USERPROFILE\.gemini\config\skills\3d-stickman"
  ```
- **Agent Skills standar (`~/.agents/skills`)** (Linux/macOS):
  ```bash
  ln -s "$(pwd)/3d-stickman" ~/.agents/skills/3d-stickman
  ```

*(Setelah terpasang, restart/buka sesi baru AI CLI/agent di folder `remotion-video` ini.)*

---

## 3. Cara Pakai (Langsung via Prompt)

Buka folder project ini di AI CLI/agent Anda, lalu cukup kirim prompt dalam Bahasa Indonesia, misalnya:

- *"Buatkan video 3d stickman tentang sejarah ditemukannya kopi."*
- *"Bikin kartun 3D gaya Kapal Vasa format 16:9 untuk YouTube."*
- Atau lampirkan file voice-over (`voice.wav` / `.mp3`) + naskah dengan prompt: *"Jadikan VO ini video 3d stickman."*

Agent akan otomatis memandu Anda memilih rasio (`9:16` default Shorts/Reels/TikTok atau `16:9` YouTube), target durasi (`< 60 detik` atau `> 60 detik`), menyusun/memproses naskah & timing kata, membangun adegan 3D + audio, mengecek kualitas visual (`stills` + `qa`), hingga merender video final 2K ke `outputs/`.