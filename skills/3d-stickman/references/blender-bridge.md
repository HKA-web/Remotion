# Alur Karakter Custom via Blender (`3d-stickman`)

Dokumen ini menjelaskan alur **Direct Render Blender EEVEE** (jalur utama & optimal saat user memilih **`Karakter Custom`** pada Langkah 3 `ask_question`), serta opsi sekunder ekspor `.glb` ke Three.js.

## 1. Jalur Utama (Optimal): Direct Render via Blender EEVEE
Kenapa langsung render di Blender? Karena Blender EEVEE/Cycles memiliki **pencahayaan PBR nyata, tekstur prosedural Shader Nodes, *volumetric haze/fog*, *depth of field*, *AgX color management*, dan *motion blur* asli**—jauh lebih mendekati referensi sinematik dibandingkan shader kartun Three.js.

### Langkah Produksi
1. User memilih **`Karakter Custom`** di Langkah 3 `ask_question` dan mengunggah gambar/video referensi.
2. Buat skrip scene Blender di `blender/scene.py` yang mendukung argumen `--mode still|anim --out <path> [--frame N]`:
   - Set engine ke `BLENDER_EEVEE` (fallback `BLENDER_EEVEE_NEXT`), view transform `AgX`, dan resolusi sesuai rasio (`9:16` → `1080x1920` / preview `540x960`; `16:9` → `1920x1080`).
   - Di Blender 5.x, untuk interpolasi keyframe linear gunakan `bpy.context.preferences.edit.keyframe_new_interpolation_type = "LINEAR"` (jangan akses `action.fcurves` langsung karena API *layered actions* baru).
   - Aktifkan *Motion Blur* (`scene.render.use_motion_blur = True`) dan *Volumetric Scatter* di World Shader bila suasana membutuhkan kabut cahaya.
   - Jika butuh anatomi manusia fotorealistis penuh, dapat mengimpor *base mesh* `.fbx`/`.glb` (misalnya dari Mixamo) ke dalam skrip `blender/scene.py` (`bpy.ops.import_scene.gltf(...)`).
3. Uji tampilan dulu lewat still (1 frame cepat):
   ```bash
   node scripts/blender_render.mjs blender/scene.py out/uji_f36.png --still=36
   ```
4. Render animasi final + otomatis mux dengan `audio/out/mix.wav`:
   - **Video tunggal:**
     ```bash
     node scripts/blender_render.mjs blender/scene.py out/<Nama>_Blender.mp4 30
     ```
   - **Mode Seri Short (`--episodes`):**
     ```bash
     node scripts/blender_render.mjs blender/scene.py out/<Nama> 30 --episodes
     ```

## 2. Deteksi Executable Blender Otomatis
Baik `scripts/blender_render.mjs` maupun `scripts/blender_build.mjs` otomatis mencari Blender dari:
1. `process.env.BLENDER_BIN`
2. `blender` di `PATH` sistem
3. Folder instalasi Windows di `C:\Program Files\Blender Foundation`, `D:\Program Files\Blender Foundation`, `C:\`, `D:\` (termasuk `D:\Blender 5.3\blender.exe`).

## 3. Opsi Sekunder: Ekspor `.glb` ke Three.js (`glb_bridge.ts`)
Jika suatu saat ingin menggabungkan aset 3D Blender ke dalam scene Three.js/Remotion (`world.ts`):
1. Salin `templates/blender/character_template.py` ke `blender/<tokoh>.py` (pakai *Vertex Group + Armature Modifier* agar posisi mesh tidak bergeser saat ekspor glTF).
2. Ekspor `.glb`: `node scripts/blender_build.mjs blender/<tokoh>.py public/models/<tokoh>.glb`.
3. Muat di `world.ts` memakai `loadGlb("models/<tokoh>.glb")` + `new GlbActor(asset, { toon: true, ink: true })` dan animasikan secara deterministik dengan `pose(clipName, t, true)`.
