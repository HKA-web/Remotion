---
name: 3d-stickman
description: >-
  3D STICKMAN: pembuat video cerita kartun "tokoh stickman 2D berkepala kacang di dunia 3D berwarna" (kartu tokoh
  bergaris tinta ungu tua, dunia 3D bergaris tinta hitam, langit cerah, blur latar, kamera meluncur halus, guncangan
  saat benturan) dengan three.js di dalam Remotion, dari voice-over + naskah. Format 9:16 (default, Shorts/Reels/TikTok)
  atau 16:9 (YouTube), durasi sampai 10 menit, MP4 2K (1440x2560 / 2560x1440) dengan musik orisinal + SFX hasil
  sintesis. Bukti jadi: video Kapal Vasa 1628 (90 detik, VO Indonesia). Gunakan skill ini setiap kali user ingin video
  cerita sejarah/sains/tokoh dengan karakter stickman atau kartun di dunia 3D, menyebut "3d stickman", "video kayak
  Vasa", "gaya kapal Vasa", "kartun 3D stickman", "stickman 3D", atau melampirkan VO untuk dijadikan film kartun 3D,
  meskipun tidak menyebut nama skill ini. Seluruh komunikasi dengan user memakai Bahasa Indonesia.
---

# 3D Stickman — film cerita kartun stickman di dunia 3D (three.js + Remotion)

Contoh terbukti: **Kapal Vasa (1628)**, 90 detik, VO bahasa Indonesia, 21 shot, 16:9 2K, QA 0 masalah.
Template mesin = film Vasa lengkap di `templates/film/` (kapal prosedural, pelabuhan Stockholm, raja, 30 pelaut,
kerumunan, anak dengan perahu mainan, pengadilan, museum). Film baru = salin, lalu ganti cerita, set, dan tokohnya.

## Aturan user (berlaku untuk setiap film)
- **Komunikasi dengan user selalu Bahasa Indonesia.** Bahasa VO mengikuti VO/naskah yang diberikan user.
- **Format:** 9:16 adalah default. Pakai 16:9 hanya kalau user memintanya ("landscape", "YouTube", "16:9").
  Atur di `src/videos/<nama>/format.ts` (`FORMAT = "9:16" as Format` atau `"16:9"`).
- **Durasi maksimal 10 menit** (18.000 frame pada 30 fps). Kalau VO lebih panjang, beri tahu user dan minta VO
  dipotong (atau dibagi jadi beberapa episode). Durasi film = durasi VO + ekor ~0,05 s, bukan ditarik-tarik.
- **Tanpa teks/caption/label di layar** kecuali user meminta. Gambar yang bercerita.
- **Suara VO satu nada, tidak diubah gainnya.** Mix standar: musik +3 dB (≈ 8 LU di bawah VO sebelum ducking
  −3 dB saat bicara), SFX −6 dB (≈ 14 LU di bawah VO), limiter −1,2 dBTP.
- **Lelucon harus fakta nyata yang sudah diriset** (catat sumbernya). Jangan mengarang fakta lucu.
- **Ekspor final 2K:** 9:16 → 1440x2560, 16:9 → 2560x1440, skala tepat 4/3 (`1.3333333333333333`).
- **Simpan setelah setiap langkah** (file proyek + catatan `NOTES.md` di folder proyek).
- **"Langsung kerjakan"** setelah naskah disetujui: jangan bertanya lagi di tiap langkah, laporkan di akhir.
- Cerita, tokoh, dan suara selalu milik user / orisinal. Jangan meniru film, karakter, atau channel tertentu.

## Bahan yang dibutuhkan
- **VO + naskah** (mode utama). Kalau user hanya memberi topik: riset fakta + sumber, tulis naskah (formula di
  `references/kamera-cerita.md`), minta persetujuan, lalu minta user merekam VO (skill ini tidak membuat suara).
- Lingkungan: Node ≥ 22, Python 3 + numpy/scipy + faster-whisper, ffmpeg, GPU WebGL (render memakai ANGLE).
  Remotion 4.0.539, three 0.186, postprocessing 6.39 (versi di `templates/project/package.json` sudah teruji).
  **Blender** (opsional, gratis): dipakai untuk **direct render sinematik (EEVEE/Cycles)** jika user memilih **Karakter Custom** (`scripts/blender_render.mjs`).

## Pertanyaan wajib sebelum mulai membuat video
Setiap kali user ingin membuat video cerita 3D stickman baru (jika belum disebutkan lengkap di prompt awal), **WAJIB gunakan tool `ask_question`** (interaksi tombol pilihan, JANGAN menuliskannya sebagai daftar pertanyaan teks panjang) secara berurutan 4 langkah sebelum masuk ke tahap produksi:

1. **Langkah 1 — Pilih Rasio Video (panggil `ask_question` pertama saja dulu, jangan digabung):**
   - `question`: `"Pilih rasio video yang ingin dibuat:"`
   - `options`:
     - `"(Recommended) 9:16 (Vertikal — Shorts / Reels / TikTok)"`
     - `"16:9 (Landscape — YouTube)"`
2. **Langkah 2 — Pilih Target Durasi Cerita (setelah user memilih rasio, panggil `ask_question` kedua):**
   - `question`: `"Pilih target durasi cerita:"`
   - `options`:
     - `"(Recommended) Kurang dari 60 detik (< 60 detik)"`
     - `"Lebih dari 60 detik (> 60 detik — 1 video utuh)"`
     - `"Seri Short bersambung (cerita panjang dipecah jadi beberapa Part ~60–75 detik)"`
   - *Catatan:* Jika user memilih **Seri Short bersambung**, susun naskah & produksi dalam satu proyek bersama (maksimal total 10 menit / 18.000 frame per proyek), lalu pecah per Part di `episodes.ts` / `out/episodes.json` dan render dengan mode `--episodes`.
3. **Langkah 3 — Pilih Gaya Karakter (setelah user memilih durasi, panggil `ask_question` ketiga):**
   - `question`: `"Pilih gaya karakter untuk video ini:"`
   - `options`:
     - `"(Recommended) Karakter 2D"`
     - `"Karakter Custom"`
   - *Catatan:*
     - Jika user memilih **`Karakter 2D`**: gunakan jalur standar Remotion + Three.js dengan desain sederhana bawaan **manusia kacang 2D** (`toon.ts` + `cast.ts` + `render.mjs`).
     - Jika user memilih **`Karakter Custom`**: user perlu **mengunggah contoh gambar/video referensi karakter**, lalu **adegan dan karakter langsung dirender via Blender EEVEE (`scripts/blender_render.mjs`)** agar hasil pencahayaan PBR, tekstur, *volumetric haze*, *depth of field*, dan *motion blur* optimal sesuai referensi (lalu otomatis di-mux dengan `audio/out/mix.wav` & mendukung `--episodes`). Lihat `references/blender-bridge.md`.
4. **Langkah 4 — Cek Ide Cerita & Voice-Over (setelah user memilih gaya karakter, panggil `ask_question` keempat):**
   - `question`: `"Apakah Anda sudah memiliki ide cerita/naskah beserta audio voice-over-nya?"`
   - `options`:
     - `"Sudah punya (upload voice-over & kirim naskah/ide)"`
     - `"Belum punya (berikan 10 pilihan judul cerita)"`
5. **Tindak lanjut setelah Langkah 4:**
   - **Jika user memilih sudah punya:** balas singkat meminta user untuk langsung **mengunggah (upload)** file voice-over, melampirkan/menuliskan naskah atau ide ceritanya, serta **mengunggah contoh gambar karakter** (jika di Langkah 3 memilih `Karakter Custom`).
   - **Jika user memilih belum punya:** **JANGAN pakai `ask_question`** untuk daftar judul. Tulis **10 pilihan judul cerita beserta sinopsis/gambaran singkat** masing-masing (1–2 kalimat per judul tentang alur dan hook-nya, disesuaikan dengan target durasi pilihan user `< 60 detik` atau `> 60 detik`, kategori sejarah unik, sains/fisika sehari-hari, teknologi, atau kisah tokoh nyata) langsung dalam pesan teks bernomor 1–10 agar user bisa membaca detail ceritanya lalu membalas judul yang dipilih (dan ingatkan untuk mengunggah contoh gambar karakter jika memilih `Karakter Custom`).
6. **Setelah user memilih judul:**
   - Riset fakta nyata + sumbernya, tulis naskah cerita yang **ekspresif dan hidup** (bukan gaya ensiklopedia datar: pakai kalimat percakapan bertenaga, kontras emosi seperti heran/panik/kesal/lucu/lega, jeda dramatis `...` atau `—`, tanda tanya `?`, dan tanda seru `!` seperlunya agar intonasi VO terasa bernyawa), simpan ke `SCRIPT.md` lengkap dengan **arahan ekspresi tokoh/intonasi** di tiap beat, lalu **WAJIB tampilkan juga di chat (dan cantumkan di bagian akhir `SCRIPT.md`) blok "Naskah Siap Voice-Over"** dalam format teks polos yang langsung siap direkam atau di-copy-paste ke TTS:
     - **Bersih tanpa markup/catatan:** tanpa label beat/ekspresi (`[Hook]`, `[Latar]`, `[Ekspresi: ...]`), tanpa catatan visual (`*(diikuti kilat putih)*`), tanpa bullet/bolding, dan tanpa singkatan aneh agar langsung enak dibaca/diucapkan oleh manusia maupun TTS, namun **tetap mempertahankan kalimat ekspresif serta tanda baca intonasi** (`,`, `.`, `...`, `—`, `?`, `!`).
     - **Sesuai target durasi:** `< 60 detik` sekitar 120–160 kata (~2,8–3,2 kata/detik); `> 60 detik` sekitar 180+ kata sesuai panjang cerita; **Seri Short bersambung** dipecah per Part (~160–220 kata / ~60–75 detik per Part) dengan *mini-hook* di awal dan *cliffhanger* di akhir tiap Part (kecuali Part terakhir).
     - Setelah naskah disetujui, minta user mengunggah file audio VO-nya untuk masuk ke tahap produksi.

## Alur kerja
Simpan semua di satu folder proyek, misalnya `C:\Users\<user>\Music\<nama-film>\` (di dalam folder sesi supaya
user bisa membuka file). Variabel `$S` = folder skill ini.

### 1. Fakta dan naskah
Tulis `SCRIPT.md`: tabel fakta + sumber di atas, lalu naskah per beat lengkap dengan **arahan ekspresi tokoh & intonasi** (misalnya kaget/`shock`, panik/`nervous`, kesal/`pained`, bangga/`grin`, lega/`relief`, tertawa/`laugh`) plus blok **Naskah Siap Voice-Over (Polos)**. Untuk VO yang sudah jadi, cukup salin
naskah user dan tandai beat serta ekspresinya (hook, latar, eskalasi, momen gagal, lelucon, penjelasan, akibat, penutup).

### 2. Proyek
```bash
mkdir -p <proyek>/{src/videos/<nama>,voice,audio/out,scripts,public,out}
cp -r $S/templates/project/* <proyek>/          # package.json, tsconfig, remotion.config.ts, src/index.ts, src/Root.tsx
cp $S/templates/film/* <proyek>/src/videos/<nama>/
cp $S/templates/audio/* <proyek>/audio/
cp $S/scripts/* <proyek>/scripts/
cd <proyek> && npm install
```
Di `src/Root.tsx` ganti `./videos/film/Film` menjadi `./videos/<nama>/Film`. Atur `format.ts`.
Uji dulu template Vasa apa adanya: `npx tsc --noEmit` lalu `node scripts/stills.mjs out/uji/v_ 380,1430 0.5`.
Kalau still keluar polos (hanya warna langit), baca `references/jebakan.md` bagian composer.

### 3. Suara dan timing per kata
Salin VO ke `voice/voice.wav`, lalu `python scripts/stt.py voice/voice.wav voice/words.json id "<nama sulit>"`.
Cocokkan words.json dengan naskah dan perbaiki dengan tangan. **Semua gerakan, potongan kamera, ekspresi, dan SFX
ditempel ke waktu kata**: reaksi visual jatuh 0–3 frame sebelum katanya (frame = detik × 30).

### 4. Rencana shot (`story.ts`)
Baca `references/kamera-cerita.md`. Isi:
- `TOTAL` (frame), `SHOTS` (id, a/b frame, light day/golden, crowd = siapa yang tampil), `XFADE` (crossfade saat
  pindah tempat/waktu), `FLASH_AT` (kilat putih setelah hook).
- `CAMS` per shot: key `{f, dur?, cut?, s: f => {pos, look, fov, roll}}`; `dolly`/`zoom`/`pushK` untuk push-in.
- `KICKS` (guncangan benturan), `DOF` (blur lensa per beat), status benda bergerak (contoh: `shipAt`).
- Untuk film panjang (> 2 menit) pecah per bab: `bab1.ts`, `bab2.ts`, ... yang masing-masing mengekspor potongan
  `SHOTS`/`CAMS`/`DOF`, lalu `story.ts` menggabungkannya. Satu shot rata-rata 3–6 detik → ~100–150 shot untuk
  10 menit; gunakan ulang set dan sudut kamera, jangan membangun dunia baru per shot.
- Untuk **Mode Seri Short (`--episodes`)**: tentukan batas frame tiap Part di `episodes.ts` (`EPISODES = [{ id: "part1", start, end }, ...]`) tepat di jeda kalimat dari `words.json` (minimal 0,25 s hening, bukan di tengah kata atau `XFADE`), dan ekspor juga ke `out/episodes.json` untuk skrip render.

### 5. Dunia (`world.ts` + pembangun set)
Baca `references/mesin.md`. Pertahankan bagian umum (langit, air, cahaya kamera-relatif, update cast/efek), ganti
bagian khusus cerita: `harbour.ts` (contoh pembangun set/kota), `ship.ts` (contoh properti prosedural besar yang
dianimasikan). Bangun benda dari geometri + tekstur Canvas2D yang dilukis (tanpa aset luar). Rumah, pohon, kota
siap pakai ada di `build.ts` (`house`, `prop` pohon kartun, `Batch`, `boxGeo`, `quad`, `setSight`).

### 6. Tokoh & Render Visual
- **Mode Karakter 2D (default — Remotion + Three.js):** Kartu billboard 2D yang dilukis per frame di `cast.ts` + `toon.ts`: kepala kacang, badan bean, tungkai garis, tangan titik tinta, 14 ekspresi, gestur tangan (`up`, `cheer`, `point`, `shrug`, `fist`, `hold`), topi, gaun, tubuh `adult`/`stout`/`kid`. Ekspresi diganti per kata dengan `cue(t, [[detik, ekspresi], ...])`. Detail di `references/mesin.md`.
- **Mode Karakter Custom (Direct Render Blender EEVEE — Optimal):** Bangun karakter, set 3D, pencahayaan PBR, *volumetric haze*, *DOF*, dan *motion blur* langsung di skrip Python Blender `blender/scene.py` mengikuti referensi user, cek tampilan still lewat `node scripts/blender_render.mjs blender/scene.py out/uji.png --still=36`, lalu render animasi final langsung dari Blender lewat `node scripts/blender_render.mjs blender/scene.py out/<Nama>.mp4 30` (atau tambah `--episodes` untuk Mode Seri Short). *(Opsi sekunder: jika hanya ingin menyisipkan aset `.glb` ke scene Three.js, gunakan `scripts/blender_build.mjs` + `glb_bridge.ts`.)* Detail di `references/blender-bridge.md`.

### 7. Cek tampilan (still) — ulangi sampai rapi
`node scripts/stills.mjs out/r1/v_ <frame,...> 0.5` → buka `out/r1/v_sheet.jpg`. Ambil 1 frame per shot (lebih
untuk shot penting). Periksa daftar di `references/tampilan.md` (warna, tinta, tokoh terbaca, tidak ada benda di
depan lensa, horizon, framing format). Perbaiki, render ulang still yang bermasalah saja. Biasanya 3–4 ronde.

### 8. Audio
Salin dan sesuaikan `audio/film_audio.py` (contoh Vasa): konstanta waktu dari story.ts, musik per bagian cerita,
event SFX, mix. Jalankan dari folder `audio/` (`python film_audio.py`, beberapa menit). Detail di `references/audio.md`.
**Kunci dulu semua waktu gambar** sebelum audio; perubahan waktu sesudahnya = jalankan audio lagi.

### 9. Preview penuh + QA
`node scripts/render.mjs out/preview.mp4 0.5` (cepat), lalu `python -I scripts/qa.py out/preview.mp4 out/qa_preview`.
Tulis dulu `out/shots.json` dari story.ts (`{"cuts": [frame key ber-cut], "xfade": {"frame": lebar},
"flash": [FLASH_AT], "shots": [frame awal tiap shot]}`) dan berikan sebagai argumen ketiga, supaya cut yang
direncanakan tidak dilaporkan sebagai "pop".
QA melaporkan frame hitam/putih/beku/pop + loudness dan membuat lembar kontak per shot. Lihat semua lembar
kontak: masalah gerak (kamera masuk ke dalam benda, benda menutupi lensa) hanya terlihat di sini.

### 10. Final 2K
- **Mode Karakter 2D (Remotion + Three.js):**
  - Video tunggal: `node scripts/render.mjs out/<Nama>_2K.mp4 4/3` (render per potongan 1 menit, bisa dilanjutkan, otomatis mux dengan `audio/out/mix.wav`).
  - Mode Seri Short: `node scripts/render.mjs out/<Nama> 4/3 --episodes` (cukup 1x bundle untuk semua Part, otomatis potong + fade halus `mix.wav` atau pakai `mix_<id>.wav`).
- **Mode Karakter Custom (Direct Render Blender EEVEE):**
  - Video tunggal: `node scripts/blender_render.mjs blender/scene.py out/<Nama>_Blender.mp4 30` (render PNG sequence dari Blender + encode MP4 + otomatis mux dengan `audio/out/mix.wav`).
  - Mode Seri Short: `node scripts/blender_render.mjs blender/scene.py out/<Nama> 30 --episodes` (otomatis memotong rentang frame & audio per Part sesuai `out/episodes.json`).
- Jalankan QA pada file final (`python -I scripts/qa.py out/<Nama>_part1.mp4 out/qa_part1 out/shots.json <startFrame>`). Perkiraan waktu Remotion dengan GTX 1050 Ti: 1080p ≈ 0,3 s/frame, 2K ≈ 0,5 s/frame; Blender EEVEE ≈ 1–2 s/frame (jalankan di background).

### 11. Serahkan
Beri link file final, ringkas isi per shot, hasil QA, dan apa yang belum dikerjakan. Perbarui `NOTES.md` dan
memori. Tawarkan membersihkan folder temp bundle (`D:/remotion-tmp/remotion-webpack-bundle-*`) setelah user
selesai merevisi (tanya dulu sebelum menghapus).

## Referensi
- `references/mesin.md` — peta file mesin, API tokoh/efek/dunia, apa yang diganti untuk film baru.
- `references/kamera-cerita.md` — formula naskah, tata bahasa kamera, cara menulis shot, film panjang.
- `references/tampilan.md` — nilai tampilan (warna, tinta, lensa, tokoh) + daftar cek still.
- `references/audio.md` — musik, SFX, mix, loudness.
- `references/jebakan.md` — masalah yang sudah pernah terjadi dan solusinya (baca sebelum debug).
- `references/blender-bridge.md` — panduan jembatan Blender headless → `.glb` → Three.js/Remotion untuk mode Karakter Custom.
