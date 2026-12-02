# Naskah Video Motion Graphics: Perang Protokol — Webhook vs WebSocket

- **Rasio:** 9:16 (Vertikal — Shorts / Reels / TikTok)
- **Target Durasi:** ~50–55 detik (30 fps)
- **Gaya Visual:** *Dark Blueprint* teknologi dengan aksen neon biru (WebSocket) dan neon oranye (Webhook), tipografi *kinetic* kontras tinggi, animasi *node-to-node*, dan *split-screen* perbandingan.

---

## Rincian Beat & Catatan Visual

### 1. Hook (0:00 – 0:06)
- **Visual:** Latar *blueprint* gelap dengan *grid* halus. Di sisi atas muncul node **Webhook** (oranye) yang menembakkan satu pulsa cahaya cepat; di sisi bawah muncul terowongan **WebSocket** (biru) dengan paket data *ping-pong* bolak-balik super cepat. Teks judul besar **"PERANG PROTOKOL"** masuk dengan efek *spring scale* dan sedikit *camera shake* saat dua jalur bertemu di tengah.
- **Narasi:**
  > Sama-sama kirim data otomatis... tapi kenapa cara kerja Webhook dan WebSocket justru bertolak belakang?! Bayangkan—di balik layar aplikasimu, sedang terjadi perang protokol!

### 2. Webhook — HTTP Request Sekali Jalan (0:06 – 0:20)
- **Visual:** Kamera bergeser fokus ke sisi oranye. Ikon **Server Pengirim** dan **Callback URL** muncul *staggered*. Saat ikon *event* (simbol centang transaksi) menyala, satu paket `POST /webhook` meluncur dari kiri ke kanan, menyalakan node tujuan, lalu garis koneksi langsung terputus (*snap* + *scale out*).
- **Narasi:**
  > Pertama, Webhook! Anggap saja ini kurir kilat sekali jalan. Begitu ada kejadian—misalnya pembayaran sukses—server pengirim langsung menembakkan data ke URL tujuan, lalu... ceklek! Koneksi langsung ditutup! Hemat, ringan, tanpa perlu jalur yang terus-terusan dibuka.

### 3. WebSocket — Koneksi Dua Arah (0:20 – 0:34)
- **Visual:** Transisi *wipe* vertikal ke sisi biru. Animasi *Handshake* singkat (`HTTP Upgrade`) berubah menjadi pipa cahaya dua arah yang tetap menyala (*idle breathing glow*). Paket data kecil meluncur bolak-balik bersamaan antara **Client** dan **Server** disertai *counter* latensi `~12 ms` di sudut.
- **Narasi:**
  > Nah, beda cerita sama WebSocket! Protokol ini langsung membuka terowongan dua arah secara permanen. Cukup satu kali jabat tangan di awal... setelah itu, client dan server bebas saling melempar data dalam hitungan milidetik—tanpa mengulang request dari nol!

### 4. Perbandingan & Use Case (0:34 – 0:46)
- **Visual:** Layar terbelah dua atas-bawah (*split-screen*).
  - **Atas (Oranye — Webhook):** Kartu *UI* muncul berurutan: `Event-Driven`, `Payment Gateway`, `Update Sistem`.
  - **Bawah (Biru — WebSocket):** Kartu *UI* muncul berurutan: `Real-Time 2 Arah`, `Live Chat`, `Grafik Harga & Game`.
- **Narasi:**
  > Jadi, kapan harus pakai yang mana? Pakai Webhook untuk notifikasi berbasis event, seperti payment gateway atau update sistem. Pilih WebSocket saat kamu butuh interaksi real-time tanpa henti—seperti live chat, grafik harga, atau game online!

### 5. Payoff & CTA (0:46 – 0:54)
- **Visual:** Kedua kartu menyatu ke tengah membentuk satu ringkasan visual tajam dengan teks besar **"TEPAT ARSITEKTURNYA"**, lalu ikon *bookmark* animatif berkedip halus sebagai penutup.
- **Narasi:**
  > Ingat... bukan soal mana yang paling canggih, tapi mana yang paling pas untuk arsitekturmu! Simpan video ini sekarang, biar nggak salah pilih protokol lagi!

---

## Naskah Siap Voice-Over

Sama-sama kirim data otomatis... tapi kenapa cara kerja Webhook dan WebSocket justru bertolak belakang?! Bayangkan—di balik layar aplikasimu, sedang terjadi perang protokol! Pertama, Webhook! Anggap saja ini kurir kilat sekali jalan. Begitu ada kejadian—misalnya pembayaran sukses—server pengirim langsung menembakkan data ke URL tujuan, lalu... ceklek! Koneksi langsung ditutup! Hemat, ringan, tanpa perlu jalur yang terus-terusan dibuka. Nah, beda cerita sama WebSocket! Protokol ini langsung membuka terowongan dua arah secara permanen. Cukup satu kali jabat tangan di awal... setelah itu, client dan server bebas saling melempar data dalam hitungan milidetik—tanpa mengulang request dari nol! Jadi, kapan harus pakai yang mana? Pakai Webhook untuk notifikasi berbasis event, seperti payment gateway atau update sistem. Pilih WebSocket saat kamu butuh interaksi real-time tanpa henti—seperti live chat, grafik harga, atau game online! Ingat... bukan soal mana yang paling canggih, tapi mana yang paling pas untuk arsitekturmu! Simpan video ini sekarang, biar nggak salah pilih protokol lagi!
