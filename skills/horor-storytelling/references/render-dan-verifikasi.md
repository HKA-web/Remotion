# Render dan Verifikasi — Horor Storytelling

Baca file ini sebelum membangun dan me-render. Semua perintah di bawah disesuaikan untuk lingkungan **Windows (PowerShell)** dan workspace `remotion-video` (serta kompatibel dengan pipeline alternatif). Jangan menjalankan perintah yang bergantung pada tool yang belum dicek ada.

## Daftar isi
1. Cek lingkungan
2. Memilih pipeline render
3. Mengukur dan menganalisis voiceover
4. Menganalisis video referensi
5. Menyusun frame secara deterministik
6. Mixing audio dan ekspor (MP4)
7. Verifikasi file hasil ekspor
8. Generator musik latar horor (Dark Ambient / Drone)
9. Jebakan umum

## 1. Cek lingkungan (PowerShell)

Jalankan pengecekan awal di workspace `remotion-video`:

```powershell
node -v
ffmpeg -version | Select-Object -First 1
ffprobe -version | Select-Object -First 1
python --version
python -c "import PIL, numpy; print('PIL+numpy ok')"
python -c "import faster_whisper; print('faster-whisper ok')"
```

Catatan:
- Workspace `remotion-video` sudah memiliki **Remotion** (`package.json`), sehingga untuk font tambahan bisa menggunakan `@remotion/google-fonts` atau font sistem Windows (`C:\Windows\Fonts`).
- Jika berada di lingkungan tanpa akses jaringan untuk unduhan eksternal, gunakan font lokal yang sudah tersedia atau paket yang sudah terpasang.

## 2. Pipeline Render Utama: Remotion (`templates/project/`)

**Wajib menggunakan Remotion** sebagai mesin render utama agar setiap frame dianimasikan secara sinematik di React (`useCurrentFrame()` / `fps`), bukan slide statis:

1. **Siapkan proyek dari starter template:**
   Salin seluruh isi `skills/horor-storytelling/templates/project/` ke `projects/<slug>/` (berisi `theme.ts`, `components/Layers.tsx`, `components/HororMotion.tsx`, `Root.tsx`, `index.ts`).
2. **Install dependensi & typecheck:**
   ```powershell
   cd projects\<slug>
   npm install
   npx tsc --noEmit
   ```
3. **Render video visual dari Remotion:**
   ```powershell
   npx remotion render src/index.ts Main "out\visual.mp4" --codec h264 --crf 17
   ```
4. **Alternatif darurat (hanya jika Remotion/Chromium gagal total di mesin target):**
   Gunakan Python (`Pillow` + `numpy`) atau HTML/CSS headless yang merender frame `t = nomor_frame / 30` dengan animasi penuh (partikel, Ken Burns, easing, grain) — tetap dilarang membuat slideshow gambar diam.

Output final yang sudah di-mux audio selalu disimpan di:
`outputs/<slug>/video.mp4`

## 3. Mengukur dan menganalisis voiceover

Ukur durasi asli voiceover (dalam detik):

```powershell
$VO_DUR = [double](ffprobe -v error -show_entries format=duration -of csv=p=0 "projects\<slug>\vo.mp3")
$DUR = [math]::Ceiling($VO_DUR + 2.5)
$FRAMES = $DUR * 30
$FADE_ST = [math]::Round($DUR - 2.5, 3)
"voiceover=$VO_DUR  total=$DUR detik  frame=$FRAMES"
```

Tidak ada batas maksimal durasi (berlaku untuk video singkat < 60 detik maupun video panjang beberapa menit).

Analisis ritme & timestamp kata:
1. **Prioritas 1 (`faster-whisper`):** Jika `faster-whisper` tersedia, ekstrak timestamp kata per kata ke `projects/<slug>/words.json` agar tipografi kinetik horor menempel tepat pada tiap kata kunci.
2. **Fallback (`ffmpeg silencedetect`):** Jika tidak ada alat alignment, deteksi jeda antar kalimat:

```powershell
ffmpeg -i "projects\<slug>\vo.mp3" -af "silencedetect=noise=-35dB:d=0.25" -f null - 2>&1 | Select-String "silence_"
```

Lalu distribusikan waktu kata di dalam tiap segmen secara proporsional, dan beri tahu user bahwa timing per kata adalah perkiraan.

**Tanpa voiceover:** Jangan mengarang suara. Sarankan user membuat suara dari naskah polos yang disetujui lalu mengunggah hasilnya. Jika user tetap meminta draf tanpa suara, hitung perkiraan durasi dari jumlah kata (~2,1 kata/detik untuk ritme horor) dan beri label jelas bahwa itu draf.

## 4. Menggunakan & menganalisis video referensi

Video referensi bawaan skill berada di `skills/horor-storytelling/references/Referensi Motion Graphic.mp4`, dan 5 aset siluet karakter PNG transparan hasil ekstraksinya tersedia di `skills/horor-storytelling/assets/siluet/`:
- `siluet_01_pria_besar.png`
- `siluet_02_wanita_topeng.png`
- `siluet_03_pria_jas.png`
- `siluet_04_remaja_topi.png`
- `siluet_05_ibu_tas.png`

Untuk memakai aset siluet tersebut di Remotion:
1. Salin `skills/horor-storytelling/assets/siluet/*.png` ke `public/assets/<slug>/siluet/` lalu muat menggunakan `<Img src={staticFile("assets/<slug>/siluet/siluet_03_pria_jas.png")} />`.
2. Jika ingin mengekstrak ulang dari `Referensi Motion Graphic.mp4`, jalankan:
   ```powershell
   python skills\horor-storytelling\scripts\extract_silhouettes.py
   ```

Jika user membawa video referensi baru (`projects/<slug>/referensi.mp4`), analisis frame-nya terlebih dahulu:

```powershell
ffprobe -v error -show_entries stream=width,height,r_frame_rate,duration -of default=nw=1 "projects\<slug>\referensi.mp4"
New-Item -ItemType Directory -Force "projects\<slug>\ref" | Out-Null
ffmpeg -i "projects\<slug>\referensi.mp4" -vf "fps=2,scale=480:-1" "projects\<slug>\ref\%03d.png"
```

Pelajari palet, kontras gelap, ukuran teks, dan ritme potongannya sebagai inspirasi—bukan untuk disalin shot per shot.

## 5. Menyusun frame secara deterministik

- Gunakan satu fungsi waktu murni (di Remotion: `useCurrentFrame()` + `fps`; di Python: `render(t)`) tanpa angka acak yang berubah-ubah tiap render (pakai *fixed seed* untuk *film grain* atau *flicker*).
- Gunakan fungsi *easing* yang halus dan berat (*ease-out*, *ease-in-out* kubik); hindari *bounce* atau gerak linear cepat kecuali untuk *drift* kamera super lambat.
- Pasang timeline dari Tahap 5 sebagai data terstruktur (`startSec`, `endSec`, teks, aset, intensitas atmosfer) agar mudah disetel ulang.
- Render seluruh frame `0` sampai `FRAMES - 1`. Frame terakhir harus menutup suasana secara elegan (misalnya meredup ke gelap), bukan terpotong mendadak.

## 6. Mixing audio dan ekspor (MP4)

Voiceover digeser mulai di detik ke-1 (`adelay=1000:all=1`), di-pad sampai akhir video (`$DUR`), dan audio latar (*dark ambient*) di-loop, diturunkan volumenya, di-duck saat ada suara (`sidechaincompress`), serta fade-out 2,5 detik di akhir.

Jika render visual menghasilkan file video bisu sementara (`projects\<slug>\visual.mp4` atau urutan PNG `frames/%05d.png`), gabungkan dengan audio via `ffmpeg`:

```powershell
# Contoh jika input berupa urutan frame PNG (frames/%05d.png) + VO + Dark Ambient
ffmpeg -y -framerate 30 -i "projects\<slug>\frames\%05d.png" `
  -i "projects\<slug>\vo.mp3" `
  -stream_loop -1 -i "projects\<slug>\ambient.wav" `
  -filter_complex "[1:a]adelay=1000:all=1,apad=whole_dur=$DUR,atrim=0:$DUR,asetpts=PTS-STARTPTS,asplit=2[vo1][vo2];[2:a]atrim=0:$DUR,asetpts=PTS-STARTPTS,volume=0.35,afade=t=out:st=$($FADE_ST):d=2.5[bg];[bg][vo1]sidechaincompress=threshold=0.03:ratio=8:attack=20:release=300[duck];[duck][vo2]amix=inputs=2:duration=longest:dropout_transition=0,volume=2,alimiter=limit=0.95[aout]" `
  -map 0:v -map "[aout]" `
  -c:v libx264 -preset slow -crf 18 -pix_fmt yuv420p -r 30 -frames:v $FRAMES `
  -c:a aac -b:a 192k -ar 48000 -t $DUR `
  -movflags +faststart "outputs\<slug>\video.mp4"
```

Catatan penting:
- **Versi FFmpeg:** `amix` di ffmpeg 6.x membagi volume dengan jumlah input sehingga butuh `volume=2` (di ffmpeg 7.0+ boleh pakai `normalize=0` tanpa `volume=2`). Cek `ffmpeg -version` dulu.
- **Jika video visual sudah dirender oleh Remotion (`visual.mp4`):** ganti `-framerate 30 -i "projects\<slug>\frames\%05d.png"` dengan `-i "projects\<slug>\visual.mp4"`, lalu pastikan `-r 30 -frames:v $FRAMES -t $DUR` tetap dipasang agar durasi dan jumlah frame presisi.
- **Tanpa musik latar:** hapus input ambient dan cabang `[bg]`, lalu pakai `[1:a]adelay=1000:all=1,apad=whole_dur=$DUR,atrim=0:$DUR,afade=t=out:st=$([math]::Round($DUR - 0.5, 3)):d=0.5[aout]`.
- **Tanpa voiceover (draf):** gunakan hanya audio ambient dengan fade-out di akhir, dan beri label draf.

## 7. Verifikasi file hasil ekspor

Jangan mengandalkan durasi perkiraan. Ukur langsung file `outputs\<slug>\video.mp4`:

```powershell
$OUT = "outputs\<slug>\video.mp4"

# Metadata container & stream
ffprobe -v error -show_entries format=duration:stream=codec_type,codec_name,width,height,r_frame_rate,avg_frame_rate,duration,nb_frames -of default=nw=1 $OUT

# Jumlah frame yang benar-benar terbaca (wajib sama dengan $FRAMES)
ffprobe -v error -count_frames -select_streams v:0 -show_entries stream=nb_read_frames -of csv=p=0 $OUT
```

Deteksi cacat visual & audio:

```powershell
# Frame hitam (wajar hanya di pembuka/penutup/dip-to-black yang direncanakan)
ffmpeg -i $OUT -vf "blackdetect=d=0.1:pix_th=0.05" -an -f null - 2>&1 | Select-String "black_"

# Frame beku panjang yang tidak disengaja
ffmpeg -i $OUT -vf "freezedetect=n=-60dB:d=1.5" -an -f null - 2>&1 | Select-String "freeze_"

# Keheningan panjang & cek risiko clipping (max_volume mendekati 0 dB)
ffmpeg -i $OUT -af "silencedetect=noise=-50dB:d=1.5" -vn -f null - 2>&1 | Select-String "silence_"
ffmpeg -i $OUT -af "volumedetect" -vn -f null - 2>&1 | Select-String "mean_volume|max_volume"
```

Inspeksi visual frame kunci (awal, tiap pergantian scene, klimaks, dan frame terakhir):

```powershell
New-Item -ItemType Directory -Force "outputs\<slug>\qa" | Out-Null
ffmpeg -i $OUT -vf "fps=1/3,scale=640:-1" "outputs\<slug>\qa\check_%03d.png"
ffmpeg -ss ([math]::Round($DUR - 0.1, 2)) -i $OUT -frames:v 1 "outputs\<slug>\qa\last.png"
```

Lihat langsung gambar-gambar di `outputs\<slug>\qa\` untuk memastikan teks terbaca di latar gelap, tidak terpotong tepi, dan atmosfer horor konsisten.

## 8. Generator musik latar horor (Dark Ambient / Drone)

Hanya digunakan jika user tidak menyediakan musik latar. Buat *dark ambient drone* 48 kHz (WAV) dengan Python `numpy` + `scipy` (atau `ffmpeg`):
- **Sub-bass drone:** gelombang sinus + harmonik lembut di frekuensi rendah (`45 Hz` dan `67.5 Hz` dengan modulasi LFO sangat lambat ~0,12 Hz).
- **Ketegangan disonan tipis:** nada pad pelan dengan interval minor kedua / tritone (`92.5 Hz` + `98 Hz` bervolume sangat rendah) untuk rasa tidak nyaman.
- **Tekstur udara/angin gelap:** *bandpass-filtered noise* lembut di area `180–450 Hz` dengan modulasi volume pelan.
- **Opsional (untuk klimaks):** denyut sub-bass lembut menyerupai detak jantung pelan (`55–65 BPM`).

Katakan terus terang ke user bahwa ini adalah audio *dark ambient* sintetis sederhana, dan sarankan musik horor bebas royalti jika ingin hasil lebih kaya.

## 9. Jebakan umum

- **VFR (variable frame rate):** selalu paksa CFR dengan `-r 30`. Pastikan `r_frame_rate` dan `avg_frame_rate` sama-sama `30/1`.
- **Durasi meleset 1 frame:** pastikan jumlah frame yang dirender sama persis dengan `DUR * 30`.
- **Teks terlalu redup atau tenggelam:** jaga kontras teks utama di latar gelap (minimal putih pudar `#EAE6DF` di atas latar `#070709`), jangan menaruh teks gelap di atas *vignette*.
- **Terlalu banyak efek glitch:** gunakan *flicker*/getaran kamera secara hemat hanya di momen kunci agar tidak melelahkan mata.
- **Teks Bahasa Indonesia terpotong di tepi:** ukur lebar teks atau bungkus dengan *safe zone* padding minimal 8–10% dari lebar layar.
