# Template Prompt Aset 2.5D (`storytelling`)

Gunakan template di bawah ini saat memanggil `image-generator` atau saat menyusun **Prompt Pack** agar seluruh gerakan karakter terlihat hidup, anatomi menyatu utuh, dan tidak perlu mengunduh pose satu per satu.

---

## 1. Layer 0 — Panggung Diorama 2.5D Bersih (Rasio `9:16` atau `16:9`)

Selalu pastikan **kosong tanpa karakter, tanpa orang, tanpa hewan bergerak, dan tanpa teks/tulisan**, serta memiliki **lantai/tanah pijakan yang jelas** di sepertiga bawah frame agar `SpriteActor` bisa berdiri natural.

**Template Umum:**
> `2.5D illustrated theater diorama stage background of [DESKRIPSI LOKASI & WAKTU], clear walkable floor plane in the lower third for stage characters to stand on, [SUASANA: warm sunlit / cozy golden hour / magical glowing / moody foggy night], layered depth with subtle foreground framing on the outer edges, rich hand-painted stylized illustration texture, soft cinematic lighting, strictly empty scene, NO people, NO characters, NO text, NO watermark.`

---

## 2. Layer 3 — Sprite Sheet Multi-Gerakan `#00FF00` (Standar Utama)

**Jangan lagi membuat prompt 1 pose per file satu per satu.** Gunakan **Sprite Sheet** di atas latar belakang **solid pure `#00FF00`** tanpa kotak, tanpa garis grid, dan tanpa teks label agar `scripts/slice_sheet.py` dapat memotong otomatis seluruh fase gerak dalam 1–2 gambar per karakter.

### A. Walk Cycle Sheet (`6 Fase Langkah` — Wajib untuk tokoh yang berjalan)
Menghasilkan 6 fase langkah yang tinggi kepala & postur punggungnya identik sehingga saat dipotong dengan `slice_sheet.py --align-head` dan diputar dengan `exprCrossfadeFrames={2}`, jalan tokoh tampak mengalir halus.

**Template Walk Cycle Sheet (`2×3`, Rasio `16:9` / `3:2`):**
> `2D animation walk cycle sprite sheet of a single [CHARACTER ANCHOR: usia, pakaian lengkap, aksesori]. 6 full-body side-profile walking frames arranged neatly in 2 rows of 3 frames with wide empty space between every frame, maintaining IDENTICAL head height and upright posture across all 6 frames, on a completely flat uniform #00FF00 chroma-key green background: TOP ROW (left to right): 1. Contact Left (left leg extended forward heel touching ground, right leg trailing behind, right arm forward), 2. Passing Left (left leg straight supporting weight, right knee bent lifting foot passing forward), 3. High Stride Right (right leg swinging forward mid-air, left leg pushing off behind). BOTTOM ROW (left to right): 4. Contact Right (right leg extended forward, left leg trailing, left arm forward), 5. Passing Right (right leg straight supporting weight, left knee bent lifting foot passing forward), 6. High Stride Left (left leg swinging forward mid-air, right leg pushing off behind). Crisp dark ink outline, consistent character proportions and clothing across all 6 frames, NO overlapping characters, NO text, NO labels, NO numbers, NO grid lines, NO boxes, NO ground shadow.`

### B. Action & Emotion Pose Sheet (`8–12 Pose Cerita` — Sesuai Alur Naskah)
Semakin banyak pose unik sesuai adegan di `SCRIPT.md`, semakin tidak kaku videonya. Susun `8` pose (`2×4`) atau `9–12` pose (`3×3` / `3×4`) dalam 1 lembar.

**Template Pose Sheet (`2×4` atau `3×4`, Rasio `16:9` / `3:2`):**
> `2D character pose sheet of a single [CHARACTER ANCHOR]. [8/9/12] full-body head-to-toe poses arranged neatly in [2 rows of 4 / 3 rows of 4] poses with wide empty space between every character on a completely flat uniform #00FF00 chroma-key green background: TOP ROW (left to right): [1. pose berdiri waspada/biasa, 2. pose berbicara dengan gestur tangan terbuka, 3. pose menoleh kaget/terkejut, 4. pose menunjuk/memperingatkan]. BOTTOM ROW (left to right): [5. pose takut/gemetar mundur, 6. pose berlutut/duduk sesuai adegan, 7. pose menatap tulus/berpikir, 8. pose tersenyum lega/sorak gembira]. Crisp dark ink outline, consistent character design across all poses, NO overlapping characters, NO text, NO labels, NO grid lines, NO boxes, NO ground shadow.`

### C. Properti Mandiri / Foreground Parallax (`1:1`)
> `Single 2.5D stylized illustrated [NAMA PROPERTI: e.g. glowing brass lantern / vintage wooden desk / lush potted plant], centered with margin, crisp outline, isolated on a completely flat uniform #00FF00 chroma-key green background, NO ground shadow, NO text.`

---

## 3. Format Prompt Pack Fallback (Jika `image-generator` Terkena HTTP 503 / Kuota)

Jika `image-generator` gagal karena batas kapasitas, **jangan membuat pengganti poligon/gambar kasar**. Langsung berikan daftar berikut kepada user:
1. Tabel **Layer 0 Plates** (rasio `9:16` atau `16:9`, nama file target tepat seperti `projects/<slug>/public/plates/stage_01.png`, beserta prompt lengkap siap copy-paste).
2. Tabel **Layer 3 Sprite Sheets `#00FF00`** — cukup **1 Walk Cycle Sheet (6 fase) + 1 Pose Sheet (8–12 pose)** per tokoh utama (nama file target seperti `projects/<slug>/sprites_raw/hero_walk_sheet.png` dan `hero_poses_sheet.png`), bukan file satu per satu.
3. Berhenti sejenak dan tunggu konfirmasi user setelah file disimpan sebelum menjalankan `slice_sheet.py` dan render **Preview Motion 10 Detik**.
