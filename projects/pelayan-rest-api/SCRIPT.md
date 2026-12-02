# Pelayan Restoran Bernama REST API — Naskah & Beat

- **Format:** 9:16 (Vertikal — Shorts / Reels / TikTok)
- **Target Durasi VO:** ± 65–75 detik (~203 kata, kecepatan bicara natural ~2,8–3,2 kata/detik)
- **Catatan Visual:** Tanpa teks/caption/label di layar; seluruh cerita disampaikan lewat aksi 3D Stickman dan ekspresi wajah.

## Fakta & Sumber
| Fakta | Sumber |
|---|---|
| Prinsip **Client-Server** adalah batasan pertama dalam arsitektur REST untuk memisahkan urusan antarmuka pengguna (klien) dan urusan penyimpanan data (server), sehingga keduanya dapat berkembang independen serta meningkatkan portabilitas UI dan skalabilitas server. | Roy Thomas Fielding, *Architectural Styles and the Design of Network-based Software Architectures* (UC Irvine PhD Dissertation, 2000), Bab 5.1.2 *Client-Server*. |
| Aplikasi klien (mobile/web) selalu dianggap lingkungan tidak tepercaya (*untrusted*). Menghubungkan aplikasi langsung ke database berisiko kebocoran kredensial karena file aplikasi (APK/IPA/frontend) dapat didekompilasi (*reverse engineering*), memicu akses tanpa otorisasi (BOLA/IDOR), manipulasi logika/harga, serta serangan langsung ke mesin database. | OWASP Mobile Top 10 (*Insecure Data Storage* / *Improper Credential Usage*) & OWASP API Security Top 10 (*Broken Object Level Authorization*). |
| Arsitektur multi-lapis menempatkan lapisan API/backend sebagai penjaga gerbang untuk autentikasi, otorisasi, validasi input, dan pembatasan akses, sementara database terisolasi di jaringan privat di belakang server. | OWASP API Security Top 10 & praktik standar arsitektur *Client–API–Database*. |

## Naskah Voice-Over per Beat

- **[Hook]**
  Di internet, satu klik tombol di hapemu sebenarnya tidak pernah diizinkan menyentuh database server secara langsung. *(diikuti kilat putih)*

- **[Latar]**
  Tahun dua ribu, ilmuwan komputer Roy Fielding merumuskan aturan arsitektur REST yang memisahkan dunia pengguna dari dapur penyimpanan data.

- **[Eskalasi 1]**
  Bayangkan restoran tanpa pelayan, di mana semua tamu bebas menerobos langsung masuk ke dapur.

- **[Eskalasi 2]**
  Awalnya terasa praktis karena tamu bisa mengambil makanan sendiri langsung dari kulkas.

- **[Eskalasi 3]**
  Tapi tak lama, ada tamu yang iseng mengubah resep koki, menukar label harga jadi nol rupiah, dan mengacak-acak buku kas.

- **[Momen Gagal]**
  Dapur pun meledak penuh asap, sementara tamu lain kebingungan karena seluruh panci dan bumbu mendadak berantakan.

- **[Lelucon Fakta]**
  Untungnya di arsitektur modern ada aturan ketat pemisahan ini; sayangnya, aplikasi yang nekat menyimpan kunci database tetap bisa dibongkar hanya lewat file aplikasinya.

- **[Penjelasan — Analogi]**
  Di sinilah peran pelayan bernama REST API: tamu cukup duduk manis di meja, membaca menu, lalu menitipkan permintaan lewat pelayan.

- **[Penjelasan — Mekanisme]**
  Pelayan memeriksa izin tamu, meneruskannya ke dapur yang terkunci rapat, lalu mengantarkan hasil masakan yang rapi ke meja.

- **[Akibat]**
  Berkat pemisahan klien dan server ini, dapur bisa diganti atau diperbesar kapan saja tanpa memaksa tamu belajar memasak dari nol.

- **[Penutup — Callback]**
  Jadi lain kali kamu memesan makanan lewat aplikasi, ingatlah—aplikasimu cuma tamu yang sopan, dan REST API adalah pelayan yang menjaga dapurnya tidak ikut terbakar.

## Naskah Siap Voice-Over (Polos)

```text
Di internet, satu klik tombol di hapemu sebenarnya tidak pernah diizinkan menyentuh database server secara langsung.
Tahun dua ribu, ilmuwan komputer Roy Fielding merumuskan aturan arsitektur REST yang memisahkan dunia pengguna dari dapur penyimpanan data.
Bayangkan restoran tanpa pelayan, di mana semua tamu bebas menerobos langsung masuk ke dapur.
Awalnya terasa praktis karena tamu bisa mengambil makanan sendiri langsung dari kulkas.
Tapi tak lama, ada tamu yang iseng mengubah resep koki, menukar label harga jadi nol rupiah, dan mengacak-acak buku kas.
Dapur pun meledak penuh asap, sementara tamu lain kebingungan karena seluruh panci dan bumbu mendadak berantakan.
Untungnya di arsitektur modern ada aturan ketat pemisahan ini. Sayangnya, aplikasi yang nekat menyimpan kunci database tetap bisa dibongkar hanya lewat file aplikasinya.
Di sinilah peran pelayan bernama REST API. Tamu cukup duduk manis di meja, membaca menu, lalu menitipkan permintaan lewat pelayan.
Pelayan memeriksa izin tamu, meneruskannya ke dapur yang terkunci rapat, lalu mengantarkan hasil masakan yang rapi ke meja.
Berkat pemisahan klien dan server ini, dapur bisa diganti atau diperbesar kapan saja tanpa memaksa tamu belajar memasak dari nol.
Jadi lain kali kamu memesan makanan lewat aplikasi, ingatlah, aplikasimu cuma tamu yang sopan, dan REST API adalah pelayan yang menjaga dapurnya tidak ikut terbakar.
```
