# Paspor Digital yang Mustahil Dipalsukan: Cara Kerja JWT — Naskah & Beat

- **Format:** 9:16 (Vertikal — Shorts / Reels / TikTok)
- **Target Durasi VO:** ± 85–95 detik (~272 kata, kecepatan bicara natural ~2,8–3,2 kata/detik)
- **Catatan Visual:** Tanpa teks/caption/label di layar; seluruh cerita disampaikan lewat aksi 3D Stickman, properti paspor/stempel/gedung, dan ekspresi wajah.

## Fakta & Sumber
| Fakta | Sumber |
|---|---|
| **JSON Web Token (JWT)** distandarisasi sebagai **RFC 7519** oleh IETF pada **Mei 2015** (disusun oleh Michael B. Jones, John Bradley, dan Nat Sakimura) sebagai format ringkas dan aman-URL untuk merepresentasikan klaim identitas antar dua pihak. | IETF RFC 7519 — *JSON Web Token (JWT)*, Mei 2015 ([rfc-editor.org/rfc/rfc7519](https://www.rfc-editor.org/rfc/rfc7519)). |
| Autentikasi **stateless** dengan JWT memungkinkan server memverifikasi identitas dan klaim pengguna langsung dari tanda tangan kriptografi token tanpa harus melakukan pencarian ke penyimpanan sesi (*session store*) di database pada setiap permintaan, sehingga memudahkan penskalaan sistem terdistribusi. | RFC 7519 & dokumentasi resmi [jwt.io](https://jwt.io/introduction). |
| JWT standar (JWS, RFC 7515) terdiri atas tiga bagian berurutan yang dipisahkan titik: **Header**, **Payload**, dan **Signature**. Header dan Payload hanya **dikodekan menggunakan Base64URL** (bukan dienkripsi), sehingga siapa pun dapat mendekode dan membaca isinya—sehingga data rahasia seperti kata sandi tidak boleh ditaruh di dalamnya tanpa enkripsi JWE (RFC 7516). | IETF RFC 7519, RFC 7515 (JWS), RFC 7516 (JWE), dan panduan keamanan Auth0 / [jwt.io](https://jwt.io/introduction). |
| Mekanisme **Signature** (misalnya HMAC-SHA256 atau RS256) dihitung dari gabungan Header dan Payload yang telah dikodekan bersama kunci rahasia/privat server. Jika satu karakter saja pada Payload diubah oleh penyerang (misalnya mengubah status menjadi `admin`), hasil perhitungan tanda tangan ulang tidak akan cocok sehingga server langsung menolak token tersebut. | IETF RFC 7515 (JWS) & dokumentasi verifikasi tanda tangan [jwt.io](https://jwt.io/introduction). |

## Naskah Voice-Over per Beat

- **[Hook]**
  Setiap kali kamu berpindah halaman di sebuah aplikasi, server sebenarnya langsung lupa siapa dirimu hanya dalam sekejap mata. *(diikuti kilat putih)*

- **[Latar]**
  Tahun dua ribu lima belas, standar resmi bernama JSON Web Token atau JWT diterbitkan untuk membuat aplikasi web modern tetap mengenali penggunanya tanpa harus memeriksa buku tamu database berulang kali.

- **[Eskalasi 1]**
  Bayangkan sebuah gedung konser raksasa, di mana jutaan pengunjung harus mengantre di pintu masuk hanya untuk mencatat nama di buku tamu yang sama.

- **[Eskalasi 2]**
  Setiap kali seseorang ingin mengambil minum atau masuk ke ruangan lain, penjaga pintu harus berlari lagi ke ruang arsip untuk mengecek ulang catatan itu satu per satu.

- **[Eskalasi 3]**
  Ketika jutaan orang datang bersamaan di jam sibuk, petugas arsip pun kewalahan menumpuk berkas hingga antrean memanjang keluar gedung.

- **[Momen Gagal]**
  Meja buku tamu itu akhirnya jebol tertimbun kertas, membuat seluruh pintu masuk gedung langsung macet total.

- **[Lelucon Fakta]**
  Untungnya JWT hadir memberi setiap pengunjung paspor digital pribadi berisi identitas dan masa berlaku. Sayangnya, isi paspor ini hanya dikodekan dengan Base enam puluh empat yang bisa dibaca siapa saja, jadi menyimpan kata sandi di dalamnya sama seperti menulis kode rahasia di dahi sendiri.

- **[Penjelasan — Analogi]**
  Supaya tidak ada pengunjung nakal yang mencoret statusnya menjadi admin dengan spidol, server mencap ujung paspor itu dengan segel tanda tangan kriptografi rahasia.

- **[Penjelasan — Mekanisme]**
  Begitu ada orang iseng mengubah satu huruf saja di dalam paspornya, hitungan segel matematis di pintu masuk langsung berantakan dan satpam seketika mengusirnya keluar.

- **[Akibat]**
  Berkat segel pintar ini, banyak server terpisah di seluruh dunia bisa memeriksa jutaan pengunjung secara mandiri tanpa harus saling menelepon ke ruang arsip pusat.

- **[Penutup — Callback]**
  Jadi setiap kali aplikasimu terbuka mulus tanpa memintamu mengetik ulang kata sandi, ingatlah, kamu cuma sedang melambaikan paspor digital bersegel rahasia kepada satpam yang sebenarnya sangat pelupa.

## Naskah Siap Voice-Over

```text
Setiap kali kamu berpindah halaman di sebuah aplikasi, server sebenarnya langsung lupa siapa dirimu hanya dalam sekejap mata.
Tahun dua ribu lima belas, standar resmi bernama JSON Web Token atau JWT diterbitkan untuk membuat aplikasi web modern tetap mengenali penggunanya tanpa harus memeriksa buku tamu database berulang kali.
Bayangkan sebuah gedung konser raksasa, di mana jutaan pengunjung harus mengantre di pintu masuk hanya untuk mencatat nama di buku tamu yang sama.
Setiap kali seseorang ingin mengambil minum atau masuk ke ruangan lain, penjaga pintu harus berlari lagi ke ruang arsip untuk mengecek ulang catatan itu satu per satu.
Ketika jutaan orang datang bersamaan di jam sibuk, petugas arsip pun kewalahan menumpuk berkas hingga antrean memanjang keluar gedung.
Meja buku tamu itu akhirnya jebol tertimbun kertas, membuat seluruh pintu masuk gedung langsung macet total.
Untungnya JWT hadir memberi setiap pengunjung paspor digital pribadi berisi identitas dan masa berlaku. Sayangnya, isi paspor ini hanya dikodekan dengan Base enam puluh empat yang bisa dibaca siapa saja, jadi menyimpan kata sandi di dalamnya sama seperti menulis kode rahasia di dahi sendiri.
Supaya tidak ada pengunjung nakal yang mencoret statusnya menjadi admin dengan spidol, server mencap ujung paspor itu dengan segel tanda tangan kriptografi rahasia.
Begitu ada orang iseng mengubah satu huruf saja di dalam paspornya, hitungan segel matematis di pintu masuk langsung berantakan dan satpam seketika mengusirnya keluar.
Berkat segel pintar ini, banyak server terpisah di seluruh dunia bisa memeriksa jutaan pengunjung secara mandiri tanpa harus saling menelepon ke ruang arsip pusat.
Jadi setiap kali aplikasimu terbuka mulus tanpa memintamu mengetik ulang kata sandi, ingatlah, kamu cuma sedang melambaikan paspor digital bersegel rahasia kepada satpam yang sebenarnya sangat pelupa.
```

## Naskah Siap Voice-Over (ElevenLabs v3 Audio Tags)

```text
[curious] Setiap kali kamu berpindah halaman di sebuah aplikasi, [whispers] server sebenarnya langsung lupa siapa dirimu... hanya dalam sekejap mata.
[matter-of-fact] Tahun dua ribu lima belas, standar resmi bernama JSON Web Token atau JWT diterbitkan untuk membuat aplikasi web modern tetap mengenali penggunanya tanpa harus memeriksa buku tamu database berulang kali.
[calm] Bayangkan sebuah gedung konser raksasa, di mana jutaan pengunjung harus mengantre di pintu masuk hanya untuk mencatat nama di buku tamu yang sama.
[rushed] Setiap kali seseorang ingin mengambil minum atau masuk ke ruangan lain, penjaga pintu harus berlari lagi ke ruang arsip untuk mengecek ulang catatan itu satu per satu.
[frustrated] Ketika jutaan orang datang bersamaan di jam sibuk, petugas arsip pun kewalahan menumpuk berkas hingga antrean memanjang keluar gedung.
[gasps] [dramatic] Meja buku tamu itu akhirnya jebol tertimbun kertas, membuat seluruh pintu masuk gedung langsung macet total!
[relieved] Untungnya, JWT hadir memberi setiap pengunjung paspor digital pribadi berisi identitas dan masa berlaku. [deadpan] Sayangnya, isi paspor ini hanya dikodekan dengan Base enam puluh empat yang bisa dibaca siapa saja, [sarcastic] jadi menyimpan kata sandi di dalamnya sama seperti menulis kode rahasia di dahi sendiri.
[serious tone] Supaya tidak ada pengunjung nakal yang mencoret statusnya menjadi admin dengan spidol, server mencap ujung paspor itu dengan segel tanda tangan kriptografi rahasia.
[excited] Begitu ada orang iseng mengubah satu huruf saja di dalam paspornya, hitungan segel matematis di pintu masuk langsung berantakan dan satpam seketika mengusirnya keluar!
[amazed] Berkat segel pintar ini, banyak server terpisah di seluruh dunia bisa memeriksa jutaan pengunjung secara mandiri tanpa harus saling menelepon ke ruang arsip pusat.
[playful] Jadi setiap kali aplikasimu terbuka mulus tanpa memintamu mengetik ulang kata sandi, ingatlah—[light chuckle] kamu cuma sedang melambaikan paspor digital bersegel rahasia kepada satpam yang sebenarnya sangat pelupa.
```
