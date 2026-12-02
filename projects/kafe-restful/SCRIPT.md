# Kafe Restful — Naskah & Beat

## Fakta & Sumber
| Fakta | Sumber |
|---|---|
| Prinsip **Stateless** dalam arsitektur REST mewajibkan setiap permintaan (request) dari klien membawa seluruh informasi yang dibutuhkan server untuk memahaminya, tanpa bergantung pada state/konteks sesi yang tersimpan di server. | Roy Thomas Fielding, *Architectural Styles and the Design of Network-based Software Architectures* (UC Irvine PhD Dissertation, 2000), Bab 5.1.3 *Stateless*. |
| Karena server tidak menyimpan session state antar-permintaan, permintaan dapat ditangani oleh server mana saja dalam klaster sehingga memudahkan skalabilitas horizontal (menggandakan server/pelayan tanpa sinkronisasi memori sesi). | Fielding (2000), Bab 5.1.3; MDN Web Docs & HTTP Semantics (RFC 9110). |

## Naskah per Beat (dari VO User)
- **[Hook]** Bayangkan makan di restoran yang pelayannya langsung lupa wajahmu satu detik setelah berbalik ke dapur. *(diikuti kilat putih)*
- **[Latar]** Suatu pagi, Budi datang ke Kafe Restful yang terkenal sangat cepat.
- **[Eskalasi 1]** Budi memesan satu kopi susu tanpa gula.
- **[Momen Lupa 1]** Pelayan itu mengangguk ramah, berbalik dua langkah, lalu menatap Budi seperti orang asing.
- **[Eskalasi 2]** Budi mengira pelayan ini cuma kurang tidur atau baru patah hati.
- **[Eskalasi 3]** Jadi ia mengulang lagi, lengkap dengan nama, nomor meja, dan bukti pembayarannya.
- **[Momen Gagal]** Anehnya, saat pelayan kembali membawa kopi, ia bertanya lagi siapa Budi dan apa yang ia pesan sebelumnya.
- **[Lelucon]** Lama-lama Budi kesal, rasanya ia harus membawa akta kelahiran setiap kali minta sedotan.
- **[Reaksi]** Teman-teman di meja sebelah ikut tertawa melihat kafe yang kelihatannya paling pelupa sedunia ini.
- **[Penjelasan — Twist]** Tapi ternyata, ingatan pendek itu bukan kesalahan—melainkan aturan utama bernama stateless dalam REST API.
- **[Penjelasan — Mekanisme]** Pelayan tidak perlu menyimpan catatan siapa pun di kepalanya, karena setiap permintaan sudah membawa semua datanya sendiri.
- **[Akibat — Skalabilitas]** Akibatnya, kafe itu bisa langsung menggandakan pelayannya dari satu menjadi seribu tanpa ada yang kebingungan.
- **[Penutup — Callback]** Jadi, pelayan itu bukan pelupa—dia cuma terlalu sibuk melayani jutaan tamu sekaligus tanpa pernah lupa pesananmu... kalau kamu bawa struknya.
