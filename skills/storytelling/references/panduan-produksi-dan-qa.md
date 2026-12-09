# Panduan Produksi, Tata Panggung & QA — `storytelling`

Baca panduan ini sebelum menyusun komposisi Remotion dan me-render MP4 agar video bebas dari cacat komposisi, halo hijau, atau gerakan kaku.

---

## 1. Hukum Tata Panggung Teater 2.5D (Anti-Kaku & Anti-Berantakan)

1. **Konsistensi Garis Lantai (`GROUND_Y`) & Proporsi Realistis:**
   - Pada panggung `9:16` (`1340×2380` dengan overscan 24%), tetapkan garis pijakan lantai utama sekitar `y = 1750..1950` (atau `y = 980..1120` untuk `16:9`).
   - **Khusus Mode `Chibi Peg-Doll 2.5D` (Teater Wayang Boneka):** Pasang `<PuppetTheaterFrame />` di luar `<CameraStage>` (di bawah `<AutoSubtitle />`), aktifkan `puppetMode={true}` pada setiap `<SpriteActor />`, dan posisikan `GROUND_Y` tepat di bibir papan panggung depan (`y ≈ 1870..1920` untuk `9:16`, atau `y ≈ 1030..1070` untuk `16:9`) agar dasar boneka menapak rapi di balik papan panggung dan tangkai kayunya tertutup penuh.
   - Seluruh aktor yang berdiri sejajar wajib memakai `y` dan `height` yang konsisten (misal `height = 560–680` px untuk *medium-wide shot* di 9:16).
   - Aktor yang berdiri lebih depan (lebih dekat ke kamera) memiliki nilai `y` sedikit lebih besar dan `height` ~10–15% lebih tinggi; `SpriteActor` otomatis mengurutkan `zIndex` berdasarkan `y`.
   - Jaga skala terhadap bangunan/pintu di *Layer 0*: tinggi tokoh tidak boleh melebihi kusen pintu atau atap rumah pada diorama.
2. **Zona Aman UI Vertikal `9:16` (TikTok / Shorts / Reels):**
   - Jangan menaruh wajah tokoh atau `callouts` di `12%` paling atas, `18%` paling bawah (area caption/deskripsi aplikasi), atau `10%` tepi kanan (area tombol Like/Share).
   - `AutoSubtitle` sudah dikunci aman di `bottomPercent = 14%` dengan margin kiri-kanan `7%`.
3. **Ritme Anti-Statis (Perubahan Tiap 2–4 Detik) & Bebas Goyangan Idle:**
   - Dilarang membiarkan panggung diam tanpa reaksi > 4 detik, namun **jangan menggoyang-goyangkan karakter atau kamera saat kondisi *idle*** (tidak ada *bobbing* atau *drift* sinus di luar animasi berjalan `walkRanges` / pergantian frame pose).
   - Tempelkan reaksi visual **0–2 frame sebelum kata kunci** di `words.json`: pergantian ekspresi (`expressions`), balon kata singkat (`callouts`), lompatan kecil (`hopHeight: 35`), sorot lampu bergeser (`spotlightX/Y`), atau dorongan kamera (`zoom: 1.04 -> 1.14`).
4. **Overscan Panggung (`CameraStage`):**
   - `CameraStage` secara default membuat panggung `1.24×` lebih besar dari layar dan melakukan *edge-clamp* otomatis. Pastikan gambar *Layer 0* (`<Img />`) dipasang dengan `width: "100%", height: "100%", objectFit: "cover"` di dalam `ParallaxLayer` agar seluruh area overscan tertutup penuh.

---

## 2. Daftar Cek Visual Still (`--stills`) Sebelum Render Penuh

Jalankan render lembar kontak terlebih dahulu:
```powershell
node skills\storytelling\scripts\render_theater.mjs "outputs\<slug>\qa\still_" --stills=30,180,360,540,720 --scale=0.5
```
Buka `outputs\<slug>\qa\still_sheet.jpg` dan periksa 6 poin wajib:
1. **Bebas Halo Hijau & Bolong Baju:** Tidak ada garis hijau neon di rambut/bahu sprite, dan pakaian/aksesori berwarna hijau/teal di dalam tubuh tokoh tidak ikut terhapus.
2. **Pijakan Kaki Masuk Akal:** Kaki tokoh dan bayangan kontaknya menapak di lantai/tanah diorama, bukan melayang di dinding atau langit.
3. **Wajah Terbaca Jelas:** Ukuran tokoh cukup besar di layar (tinggi tokoh minimal ~30–40% tinggi layar pada *medium shot*), tidak tertutup `StageMood` vignette yang terlalu gelap.
4. **Tidak Ada Tepi Hitam Bocor:** Keempat sudut frame tertutup latar diorama sepenuhnya saat kamera pan/rotate.
5. **Balon Kata & Subtitle Tidak Terpotong:** `callouts` di atas kepala tokoh dan `AutoSubtitle` tidak keluar dari batas kiri-kanan frame.
6. **Transisi Mood Halus:** Saat cerita berpindah dari adegan ceria ke tegang/malam, gunakan `transitionFrames: 24..36` pada `MoodCue` (atau `SceneTransition` pada perpindahan lokasi).

---

## 3. Standar Audio & Verifikasi Akhir (`verify_video.py`)

1. **Keseimbangan Mix (`audio_mixer.py`):**
   - Voice-over tetap jernih di depan (`0 dB` referensi, tanpa dipercepat/dipotong).
   - Musik mood berada ~9 LU di bawah VO dan otomatis *ducking* `-3,5 dB` saat narator berbicara.
   - Foley SFX hanya dipicu pada *visual hit* utama (tokoh muncul `pop`, pindah kamera `whoosh`, pintu `door_creak`, petir `thunder_boom`, keajaiban `magic_chime`) sekitar ~13 LU di bawah VO, dibatasi *look-ahead limiter* `-1,2 dBTP`.
2. **Verifikasi Wajib Pasca-Render:**
   ```powershell
   python skills\storytelling\scripts\verify_video.py "outputs\<slug>\video.mp4" "outputs\<slug>\qa" --expected-frames $FRAMES
   ```
   - Pastikan `"passed": true` pada `qa_report.json` (`issues: []`), jumlah frame terbaca sesuai target, `true_peak_dBFS <= -0.5`, serta tidak ada `mid_black` atau `freeze_at` yang tidak disengaja.
   - Jangan pernah mengklaim video selesai sebelum `outputs\<slug>\video.mp4` terverifikasi oleh `verify_video.py` dan `qa_sheet.jpg` diperiksa secara visual.
