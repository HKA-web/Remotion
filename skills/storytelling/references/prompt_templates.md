# Template Prompt Aset 2.5D (`storytelling`)

Gunakan template di bawah ini saat memanggil `image-generator` atau saat menyusun **Prompt Pack** agar seluruh gerakan karakter terlihat hidup, anatomi menyatu utuh, dan tidak perlu mengunduh pose satu per satu.

---

## 1. Layer 0 — Stage Plate Sheet Panggung Diorama 2.5D (Sekali Generate!)

**Jangan lagi membuat prompt plate satu per satu untuk tiap adegan** jika cerita memiliki lebih dari 1 latar. Gabungkan seluruh latar adegan menjadi **1 lembar Stage Plate Sheet** (grid `2×2` untuk 4 adegan, atau `2×3` untuk 6 adegan; rasio lembar sama dengan rasio tiap panel: `9:16` untuk `2×2` portrait atau `16:9` untuk `2×2` landscape) lalu potong otomatis menggunakan `scripts/slice_sheet.py --plates`. (Jika seluruh cerita hanya 1 lokasi tetap, cukup 1 gambar tunggal).

Selalu pastikan **kosong tanpa karakter, tanpa orang, tanpa hewan bergerak, tanpa teks/label, dan tanpa garis bingkai tebal**.

**Template Stage Plate Sheet (`Stylized 2.5D Proporsional` — `2×2` atau `2×3`):**
> `2.5D illustrated theater diorama stage background sheet containing [4 / 6] distinct scene plates arranged neatly in a [2 rows by 2 columns / 2 rows by 3 columns] edge-to-edge grid with consistent hand-painted art style and clear walkable floor plane in the lower third of each panel: TOP ROW (left to right): [1. DESKRIPSI LATAR & WAKTU ADEGAN 1], [2. DESKRIPSI LATAR & WAKTU ADEGAN 2]. BOTTOM ROW (left to right): [3. DESKRIPSI LATAR & WAKTU ADEGAN 3], [4. DESKRIPSI LATAR & WAKTU ADEGAN 4]. Rich hand-painted stylized illustration texture, soft cinematic lighting, strictly empty scenes, NO people, NO characters, NO text, NO labels, NO numbers, NO thick borders, NO watermark.`

**Template Stage Plate Sheet (`Chibi Peg-Doll 2.5D` — Latar Lukisan Panggung Wayang Boneka, `2×2` atau `2×3`):**
> `2.5D hand-painted miniature puppet theater backdrop sheet containing [4 / 6] distinct painted stage scenery panels arranged neatly in a [2 rows by 2 columns / 2 rows by 3 columns] edge-to-edge grid, crafted like layered painted cardboard and wooden diorama stage scenery lit by warm theatrical stage lights: TOP ROW (left to right): [1. DESKRIPSI LATAR PANGGUNG ADEGAN 1], [2. DESKRIPSI LATAR PANGGUNG ADEGAN 2]. BOTTOM ROW (left to right): [3. DESKRIPSI LATAR PANGGUNG ADEGAN 3], [4. DESKRIPSI LATAR PANGGUNG ADEGAN 4]. Rich storybook gouache texture, consistent art style across all panels, strictly empty stage backdrops, NO curtains in frame, NO puppets, NO people, NO characters, NO text, NO labels, NO numbers, NO thick borders, NO watermark.`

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

### C. Chibi Peg-Doll Pose & Expression Sheet (`8–12 Pose` — Khusus Mode Wayang Boneka)
Jika user memilih **Chibi Peg-Doll 2.5D**, **jangan buat Walk Cycle berkaki**. Buat boneka pion kayu/wayang tanpa kaki (bagian bawah membulat rata seperti pion/wayang golek) dengan variasi ekspresi wajah dan gestur tangan di atas `#00FF00` (tangkai wayang & panggung tirai ditambahkan otomatis oleh `<SpriteActor puppetMode />` dan `<PuppetTheaterFrame />`).

**Template Chibi Peg-Doll Pose Sheet (`2×4` atau `3×4`, Rasio `16:9` / `3:2`):**
> `2D character pose sheet of a single cute chibi wooden peg-doll puppet [CHARACTER ANCHOR: usia, pakaian lengkap, aksesori], rounded peg-doll torso base with NO legs and NO feet (classic wooden peg puppet silhouette). [8/9/12] poses arranged neatly in [2 rows of 4 / 3 rows of 4] with wide empty space between every puppet on a completely flat uniform #00FF00 chroma-key green background: TOP ROW (left to right): [1. ekspresi netral/ramah, 2. berbicara riang dengan tangan terangkat, 3. menoleh kaget/terkejut, 4. menunjuk/memperingatkan]. BOTTOM ROW (left to right): [5. takut/gemetar, 6. cemberut/kesal melipat tangan, 7. sedih/menangis, 8. tersenyum lega/sorak gembira]. Crisp dark ink outline, consistent peg-doll design across all poses, NO wooden stick under the doll, NO overlapping puppets, NO text, NO labels, NO grid lines, NO boxes, NO ground shadow.`

### D. Properti Mandiri / Foreground Parallax (`1:1`)
> `Single 2.5D stylized illustrated [NAMA PROPERTI: e.g. glowing brass lantern / vintage wooden desk / lush potted plant], centered with margin, crisp outline, isolated on a completely flat uniform #00FF00 chroma-key green background, NO ground shadow, NO text.`

---

## 3. Format Prompt Pack Fallback (Jika `image-generator` Terkena HTTP 503 / Kuota)

Jika `image-generator` gagal karena batas kapasitas, **jangan membuat pengganti poligon/gambar kasar**. Langsung berikan daftar berikut kepada user:
1. **1 Stage Plate Sheet (Layer 0)** — gabungkan seluruh latar adegan dalam 1 gambar grid (`2×2` atau `2×3`, nama file target `projects/<slug>/sprites_raw/stage_sheet.png`) agar user cukup **1× generate** (kecuali cerita hanya 1 lokasi, cukup `public/plates/stage_01.png`).
2. **Layer 3 Sprite Sheets `#00FF00`** — cukup **1 Walk Cycle Sheet (6 fase) + 1 Pose Sheet (8–12 pose)** per tokoh utama untuk *Stylized 2.5D Proporsional*, atau **1 Chibi Peg-Doll Pose Sheet (8–12 pose)** per tokoh utama untuk *Chibi Peg-Doll 2.5D* (nama file target `projects/<slug>/sprites_raw/hero_walk_sheet.png` dan `hero_poses_sheet.png`), bukan file satu per satu.
3. Berhenti sejenak dan tunggu konfirmasi user setelah file disimpan sebelum menjalankan `slice_sheet.py` (`--plates` untuk `stage_sheet.png` dan mode normal untuk sprite karakter) lalu render **Preview Motion 10 Detik**.
