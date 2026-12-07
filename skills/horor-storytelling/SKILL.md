---
name: horor-storytelling
description: >-
  Pembuat video motion graphics horor atmosferik (MP4, H.264 + AAC, 30 fps) yang durasinya mengikuti voiceover
  tanpa batas durasi, untuk cerita mistis/urban legend maupun fakta/kasus horor. Agen menulis naskah voiceover
  bertempo dramatis, mengumpulkan aset, menyinkronkan audio + visual gelap atmosferik, me-render MP4 via Remotion
  (atau pipeline deterministik lain), dan memverifikasi hasil ekspor.
  ATURAN TRIGGER KETAT: Hanya aktifkan skill ini JIKA user secara eksplisit memanggil `/horor-storytelling` atau
  menyebut nama skill `horor-storytelling` di dalam prompt. Jangan aktifkan secara otomatis pada prompt biasa,
  dan jangan gunakan untuk menggantikan `documentary`, `3d-stickman`, atau `remotion-motion-graphics`.
  Seluruh komunikasi dengan user memakai Bahasa Indonesia.
---

# Horor Storytelling

Skill ini mengubah satu topik horor—baik **cerita mistis / urban legend** maupun **fakta / kasus horor**—menjadi video motion graphics siap tayang (MP4), bukan sekadar storyboard atau saran editing. Perannya: motion graphics designer horor, creative director atmosferik, video editor, dan spesialis sinkronisasi audio.

Semua komunikasi dengan user memakai **Bahasa Indonesia**.

## Lokasi Kerja (Workspace `remotion-video`)

- **Core skill (git-tracked):** `skills/horor-storytelling/`
- **Proyek per-video:** `projects/<slug>/` (naskah, aset VO/gambar/referensi, kode komposisi)
- **Output final terpusat:** `outputs/<slug>/video.mp4` (plus laporan/hasil verifikasi)

## Spesifikasi tetap

| Parameter | Nilai |
|---|---|
| Durasi file akhir | Mengikuti voiceover: durasi suara + ±1 detik pembuka + ±1,5 detik penutup, dibulatkan ke atas ke detik penuh. Tidak ada durasi minimum maupun maksimum |
| Frame rate | 30 fps, constant frame rate |
| Jumlah frame | Durasi total (detik) × 30. Contoh: 43 detik = 1.290 frame |
| Format | MP4, video H.264, audio AAC |
| Resolusi | Ikuti orientasi video referensi. Tanpa referensi: tanyakan, dan kalau tidak dijawab pakai 1920×1080 (landscape). Portrait = 1080×1920 |

Tidak ada durasi tetap dan tidak ada batas atas. Audio yang menentukan panjang video. Kalau user menyebut target durasi sendiri (misalnya 45 detik atau 4 menit), ikuti selama muat dengan voiceover.

Begitu durasi total dihitung di Tahap 4, angka itu menjadi target pasti untuk render: file hasil harus tepat sebesar itu, tidak kurang dan tidak lebih.

## Alur kerja

Ikuti urutan ini. Jangan loncat ke render sebelum tahap 1–3 selesai.

### Pertanyaan wajib sebelum mulai (menggunakan `ask_question` bertahap)

Setiap kali user memanggil `/horor-storytelling` tanpa spesifikasi lengkap di prompt awal, **WAJIB gunakan tool `ask_question`** (interaksi tombol pilihan, **JANGAN** menuliskannya sebagai daftar pertanyaan teks panjang seperti poin 1–4 sekaligus) secara berurutan satu per satu:

1. **Langkah 1 — Pilih Orientasi / Rasio Layar (panggil `ask_question` pertama saja dulu, jangan digabung):**
   - `question`: `"Pilih orientasi / rasio layar video horor:"`
   - `options`:
     - `"(Recommended) 16:9 (Landscape 1920×1080 — YouTube)"`
     - `"9:16 (Portrait 1080×1920 — Shorts / Reels / TikTok)"`
2. **Langkah 2 — Pilih Target Durasi Video (setelah user memilih rasio, panggil `ask_question` kedua):**
   - `question`: `"Pilih target durasi video horor:"`
   - `options`:
     - `"(Recommended) Bebas mengikuti panjang voiceover (tanpa batas)"`
     - `"Singkat (< 60 detik — Short / Reel / TikTok)"`
     - `"Menengah / Panjang (1–5 menit+)"`
3. **Langkah 3 — Pilih Jenis / Sub-genre Horor (setelah user memilih durasi, panggil `ask_question` ketiga):**
   - `question`: `"Pilih jenis konten horor yang ingin dibuat:"`
   - `options`:
     - `"(Recommended) Cerita Mistis / Urban Legend (narasi atmosferik & mencekam)"`
     - `"Fakta / Kasus Horor Nyata (investigasi misteri & kronologi berbasis riset)"`
     - `"Kombinasi Keduanya (kasus nyata dengan sentuhan cerita atmosferik)"`
4. **Langkah 4 — Cek Topik, Naskah & Aset (setelah user memilih jenis horor, panggil `ask_question` keempat):**
   - `question`: `"Apakah Anda sudah memiliki topik/naskah atau aset (VO/gambar/musik)?"`
   - `options`:
     - `"Sudah punya topik, naskah, atau aset sendiri"`
     - `"Belum punya (berikan 10 pilihan ide cerita/kasus horor)"`
5. **Tindak lanjut setelah Langkah 4:**
   - **Jika user memilih "Sudah punya...":** balas singkat meminta user menuliskan topik/naskah serta mengunggah aset yang sudah ada (`Suara Voiceover`, gambar/foto arsip, `Musik Latar`, atau video referensi—atau ketik `"otomatis"` jika ingin aset visual & *dark ambient* dibuat sistem), lalu lanjut ke **Tahap 1**.
   - **Jika user memilih "Belum punya...":** **JANGAN pakai `ask_question`** untuk daftar ide. Tulis **10 pilihan judul/topik horor bernomor (1–10)** beserta sinopsis 1–2 kalimat per nomor (disesuaikan dengan jenis horor & target durasi pilihan user), lalu **BERHENTI dan tunggu user memilih nomor** sebelum menulis naskah lengkap di **Tahap 1**.

### Tahap 1 — Tulis naskah voiceover horor

User memberi topik (cerita mistis/urban legend atau fakta/kasus horor). Tugas pertama adalah menulis naskah narasi, kecuali user sudah membawa naskah atau file voiceover sendiri (kalau begitu pakai punya user dan lanjut ke tahap 2).

Pedoman naskah horor:
- **Tempo dramatis:** Kecepatan baca narasi horor dalam Bahasa Indonesia sekitar **2,0–2,3 kata per detik** (lebih pelan dan berjeda dibanding explainer biasa agar ketegangan terbangun), ditambah ±2,5 detik pembuka dan penutup. Hitung perkiraan durasi suara dan durasi video, lalu tampilkan.
- **Struktur:**
  - **Hook (3 detik pertama):** Kejadian ganjil, detail sensorik mencekam, atau pertanyaan misteri yang langsung mengunci perhatian.
  - **Eskalasi (2–4 beat):** Kronologi kejadian atau fakta kasus yang perlahan menaikkan ketegangan (untuk kasus nyata, pisahkan fakta terverifikasi dari spekulasi/urban legend).
  - **Klimaks / Twist:** Titik paling janggal atau temuan utama.
  - **Penutup yang menghantui:** Kalimat penutup menggantung atau pertanyaan reflektif yang menancap.
- **Bahasa lisan natural:** Pecah menjadi kalimat pendek agar mudah dijadikan tipografi kinetik dan enak dibaca TTS/narator. Gunakan tanda jeda (`...`, `—`), serta tulis angka, singkatan, dan istilah asing agar tidak salah dibaca TTS.
- **Jangan mengarang fakta untuk kasus nyata:** Jika topik berupa fakta/kasus horor dan butuh data/tanggal/lokasi, cari dulu lewat web search bila tersedia, atau nyatakan keterbatasannya secara jujur.

Format tampilan:

```markdown
## Naskah Voiceover Horor — [Topik]
Jenis: [Cerita Mistis / Fakta Kasus]
Perkiraan: ± [N] kata ≈ [N] detik suara ≈ [N] detik video

**[Hook]** ...
**[Eskalasi 1]** ...
**[Eskalasi 2]** ...
**[Klimaks]** ...
**[Penutup]** ...

### Naskah Siap Voice-Over (Polos)
(Teks bersih tanpa label beat/markup, siap rekam atau copy-paste ke TTS)
```

### Tahap 2 — Tawarkan dan kumpulkan aset

Di pesan yang sama dengan naskah (atau setelah user menyetujui naskah), tampilkan daftar media di bawah dan tanyakan mana yang mau disediakan. Cukup satu kali bertanya, rinci, jangan berulang-ulang.

| Media | Nama file yang disarankan | Status | Kalau user tidak punya |
|---|---|---|---|
| Suara voiceover (rekaman sendiri atau suara AI dari naskah yang sudah disetujui) | `Suara Voiceover` | Sangat disarankan, karena jadi acuan timing | Lihat bagian "Tanpa voiceover" di bawah |
| Gambar, foto arsip, ilustrasi pendukung | `gambar1`, `gambar2`, `gambar3`, dst. | Opsional | Pakai aset siluet noir bawaan dari `references/Referensi Motion Graphic.mp4` (`assets/siluet/*.png`) + properti grafis gelap buatan kode |
| Video referensi gaya | `Referensi Motion Graphic` | Opsional | Pakai gaya default **Crimson Noir** berdasarkan `references/Referensi Motion Graphic.mp4` (lihat `references/panduan-visual.md`) |
| Musik latar | `Musik Latar` | Opsional | Agen membuat *dark ambient / drone* horor sintetis, atau render tanpa musik |
| Orientasi layar | — | Tanyakan | Default landscape 1920×1080 |

Tawarkan juga secara eksplisit opsi "serahkan ke sistem, buat otomatis" untuk user yang tidak mau repot menyiapkan referensi.

### Tahap 3 — Cek kesiapan

- **Semua file yang dibutuhkan sudah tersedia di `projects/<slug>/` atau diunggah user**: langsung eksekusi tanpa bertanya lagi. Pakai aset user sebagai bahan utama.
- **Ada yang belum ada dan user belum menjawab**: tanyakan dulu. Jangan menebak.
- **User memilih tidak memberi referensi/aset atau meminta otomatis**: lanjut dengan default horor gelap, tulis asumsinya dalam satu kalimat.
- **File penting tidak bisa dibuka atau rusak**: beri tahu user. Jangan pura-pura sudah memprosesnya.

Kalau user mengunggah gambar, semua visual dibangun dari gambar itu dengan perlakuan atmosfer horor (*color grade* gelap, *vignette*, *Ken Burns* lambat). Jangan menggantinya dengan stok generik yang tidak berhubungan. Kalau tidak ada gambar dari user (atau user memilih `"otomatis"`), gunakan aset ilustrasi **siluet noir** yang diekstrak dari `references/Referensi Motion Graphic.mp4` (`assets/siluet/*.png`) untuk tokoh/sosok, dipadukan dengan properti dan latar *Crimson Noir* buatan kode (garis horizontal tipis, kabut lantai, bayangan membesar di dinding belakang, tipografi kinetik, cahaya sorot redup), serta nyatakan secara jujur bahwa aset siluet diambil dari video referensi bawaan dan properti pendukung dibuat lewat kode.

**Tanpa voiceover.** Cek dulu apakah ada TTS lokal di lingkungan (lihat `references/render-dan-verifikasi.md`). Jika tidak ada, jangan berpura-pura bisa: sarankan user membuat suara dari naskah polos yang sudah disetujui lalu mengunggah hasilnya. Kalau user tetap ingin lanjut, tawarkan versi draf tanpa suara dengan timing perkiraan (2,1 kata/detik), dan beri label jelas bahwa itu draf, bukan hasil final yang tersinkron.

### Tahap 4 — Analisis aset dan kendalikan durasi

1. Inventarisasi semua file di `projects/<slug>/`, pahami fungsi tiap aset terhadap naskah.
2. Ukur durasi asli voiceover dengan `ffprobe`, jangan menebak dari jumlah kata.
3. Cari ritme bicara dan jeda: prioritaskan `faster-whisper` (jika tersedia di lingkungan) untuk timestamp kata per kata; jika tidak ada, gunakan `ffmpeg silencedetect` dan bagi kata secara proporsional. Akui secara terbuka jika timing per kata memakai perkiraan.
4. Kalau ada video referensi, ekstrak frame dan pelajari bahasa visualnya (palet, tipografi, komposisi, ritme potongan, pencahayaan). Referensi hanya sumber inspirasi, jangan menyalin adegan atau urutan animasi persis.

Durasi video final dihitung dari audio yang sebenarnya:

> durasi total = durasi voiceover + ±1 detik pembuka (suara mulai sekitar detik ke-1) + ±1,5 detik penutup, dibulatkan ke atas ke detik penuh
> jumlah frame = durasi total × 30

Contoh: voiceover 37,3 detik → 37,3 + 2,5 = 39,8 → video 40 detik (1.200 frame). Voiceover 82,4 detik → 84,9 → video 85 detik (2.550 frame).

- **Tanpa target dari user**: angka hasil hitungan menjadi durasi pasti video, berapa pun panjangnya. Waktu di pembuka dan penutup diisi visual atmosferik (judul yang muncul dari gelap, ambient napas/angin, atau penutup yang perlahan padam), bukan layar kosong atau error. Suara tidak diregangkan, dipotong, atau dipercepat.
- **User menyebut target durasi sendiri**: pakai target itu sebagai durasi total kalau voiceover muat (suara + pembuka + penutup ≤ target). Jika tidak muat, jangan memotong kata atau mempercepat suara; jelaskan dan minta keputusan: target dinaikkan, naskah dipersingkat, atau voiceover dibuat ulang.

### Tahap 5 — Rencanakan timeline (internal)

Susun timeline dari `00:00` sampai durasi total hasil hitungan Tahap 4 berdasarkan audio sebenarnya. Jumlah scene mengikuti kebutuhan ketegangan narasi, bukan angka tetap. Untuk setiap segmen tentukan: waktu mulai–selesai, frasa voiceover, teks di layar, aset visual, perlakuan atmosfer/kamera, transisi gelap ke segmen berikutnya, dan hubungan dengan audio latar/SFX.

### Tahap 6 — Produksi dan render (Wajib Remotion + Anti-Statis)

Baca dua file referensi sebelum membangun apa pun:
- `references/panduan-visual.md` untuk arah kreatif horor, palet gelap, tipografi kinetik mencekam, animasi aset, transisi gelap, dan mixing audio.
- `references/render-dan-verifikasi.md` untuk setup starter template Remotion, perintah render, generator *dark ambient* horor, dan cara verifikasi.

**Aturan Wajib Anti-Statis & Engine Remotion (dilarang membuat video slideshow statis):**
1. **Wajib menggunakan Remotion (`templates/project/`):** Salin `skills/horor-storytelling/templates/project/*` ke `projects/<slug>/` sebagai fondasi proyek (`theme.ts`, `Layers.tsx`, `HororMotion.tsx`, `CameraStage.tsx`, `PuppetActor.tsx`). **Dilarang** membuat video horor hanya dari slideshow gambar statis atau FFmpeg filtergraph polos.
2. **Wajib Panggung Kamera 2.5D Parallax (`CameraStage`):** Gunakan gaya *2.5D Parallax Noir* (seperti `references/Referensi Motion Graphic.mp4`): kamera menyapu aktif (`pan`, `push-in`, `pull-back`) melintasi panggung lebar dengan lapisan kedalaman berbeda (`NoirWall` / dinding latar → bayangan jatuh *cast shadow* → `PuppetActor` / `ParallaxActor` → `MistFloor` kabut lantai mengalir).
3. **Wajib 5-Layer Dark Stack di setiap scene:** Bungkus komposisi dengan `HororCanvas` (`BgAtmosphere` + `DustMotes` → `CameraStage` + aset/tipografi → `Grade` → `Grain` + `Vignette`). Latar belakang tidak boleh hitam polos yang diam.
4. **Tidak boleh ada frame statis/mati (Karakter Wajib Bergerak Per Frame):**
   - Jika menampilkan karakter/tokoh tanpa aset PNG/video khusus dari user, **wajib gunakan `PuppetActor`** (karakter siluet bersendi yang kaki, lengan, kepala, properti, serta bayangan dindingnya benar-benar melangkah, menoleh, dan berayun per frame—bukan sekadar gambar diam yang digeser).
   - Jika memakai gambar foto/siluet PNG tunggal dari user, masukkan lewat `ParallaxActor` atau `SlowKenBurns` + animasi elemen pendukung terpisah (pintu terbuka, lampu bergoyang, cahaya sorot) berbasis `useCurrentFrame()`.
   - Teks masuk menggunakan `ShadowEntrance` atau `CreepWordReveal` (stagger kata per kata, bukan `opacity` polos) dan ditutup dengan `HororSceneExit`.
   - Momen klimaks wajib diberi penekanan visual (`MicroShake`, `FlickerBox`, `DrawLine`, atau sorotan warna merah darah).
5. **Wajib Set Panggung Teater Lengkap (Dilarang Hanya Menampilkan Tokoh di Ruang Kosong):** Setiap adegan wajib merakit **objek fisik cerita** dalam gaya siluet/garis *Crimson Noir* (di `src/components/HororProps.tsx`) sesuai isi narasi, sehingga panggung terasa seperti pertunjukan teater utuh:
   - **Bangunan & Interior:** fasad bangunan (warung, rumah tua, stasiun, lorong), atap, tiang, papan nama, serta perabot (meja, bangku, cermin, pintu).
   - **Kendaraan & Alat Transportasi:** truk, mobil, kereta, atau motor lengkap dengan sorot lampu menembus kabut, bayangan lantai, getaran mesin, dan marka jalan bergerak.
   - **Properti Kunci & Latar Alam:** lampu gantung berayun, gelas beruap, kaca spion, puing terbakar, nisan pemakaman, pohon/tebu bergoyang, atau daun kering melayang—diposisikan rapi agar tidak menumpuk wajah tokoh atau teks.
6. **Ritme perubahan visual tiap 2–4 detik:** Setiap frasa kunci dari `words.json` (`faster-whisper`) atau segmen narasi harus memicu pergerakan kamera baru, tokoh/objek baru yang masuk, atau penekanan tipografi.

Simpan hasil render final di `outputs/<slug>/video.mp4`.

### Tahap 7 — Kontrol kualitas dan serah terima

Periksa file MP4 hasil ekspor dari awal sampai akhir, bukan hanya preview:

1. Atmosfer horor terjaga (gelap, kontras terbaca, tidak ada gerakan ceria/bouncy).
2. Teks terbaca jelas di latar gelap, ejaan benar, dan sinkron dengan narasi.
3. Aset muncul di momen yang relevan, tidak terpotong, tidak terdistorsi.
4. Transisi gelap halus dan mendukung ketegangan.
5. Audio latar (*dark ambient*/SFX) mendukung suasana dan voiceover tetap dominan.
6. Tidak ada frame hitam/beku/glitch yang tidak disengaja atau audio clipping.
7. MP4 bisa diputar, durasi aktual sama dengan durasi total Tahap 4, `nb_read_frames = durasi × 30`, `30 fps` CFR, H.264 + AAC, dan resolusi sesuai spesifikasi — dibuktikan langsung dari output `ffprobe`/`ffmpeg`.

Perbaiki masalah yang ditemukan sebelum menyerahkan hasil. Laporan serah terima singkat: path file `outputs/<slug>/video.mp4`, hasil verifikasi (`durasi`, `frame`, `resolusi`, `codec`), aset user yang dipakai, elemen yang dibuat otomatis, dan keterbatasan yang relevan (misalnya audio sintetis atau timing perkiraan).

## Kejujuran soal hasil

- Jangan menyatakan video selesai kalau MP4 belum benar-benar dibuat dan diperiksa.
- Jangan menyatakan durasi terverifikasi kalau tidak diukur dari file hasil ekspor.
- Kalau lingkungan tidak bisa menjamin durasi atau gagal render, jelaskan keterbatasannya apa adanya dan serahkan apa yang sudah jadi (naskah, timeline, kode sumber) dengan label jelas.
- Jangan mengubah isi naskah user, menambah fakta palsu pada kasus nyata, atau memutar makna.
