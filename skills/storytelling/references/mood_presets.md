# Mood Presets Panggung Teater (`StageMood.tsx`)

Suasana panggung **tidak dikunci** ke satu genre. Setiap adegan di timeline dapat berpindah *mood* secara halus mengikuti emosi naskah:

| Preset ID | Cocok Untuk Adegan | Tint / Gradasi Panggung | Vignette | Spotlight | Partikel Atmosfer | Gaya Kamera Disarankan |
|---|---|---|---|---|---|---|
| `cerah_ceria` | Pembuka ceria, komedi, pagi hari, *slice of life* | Hangat cerah (`rgba(255,244,214,0.08)`) | Tipis (`0.12`) | Lembut lebar (`0.15`) | Debu emas / kelopak (`gold_dust`) | Pan lincah, *spring pop* aktif |
| `drama_hangat` | Nostalgia, keluarga, pengakuan hati, penutup hangat | Keemasan senja (`rgba(255,180,95,0.16)`) | Sedang (`0.28`) | Hangat fokus ke tokoh (`0.35`) | Partikel cahaya lembut (`bokeh_soft`) | Push-in lambat, *micro-breathing* halus |
| `fantasi_ajaib` | Dunia sihir, *sci-fi*, penemuan ajaib | Biru-ungu bercahaya (`rgba(110,160,255,0.15)`) | Sedang (`0.25`) | Pendar magis (`0.40`) | Kunang-kunang / bintang (`fireflies`) | Pull-back lebar menampakkan diorama |
| `aksi_panik` | Kejar-kejaran, benturan, pengkhianatan, kejutan besar | Kontras tinggi (`rgba(255,90,60,0.12)`) | Kuat (`0.38`) | Tajam (`0.45`) | Garis angin / percikan (`sparks`) | Cut cepat, *whip-pan*, *shake* & kilat |
| `misteri_tegang` | Investigasi, rahasia, dialog penuh curiga | Dingin slate-biru (`rgba(50,80,120,0.22)`) | Kuat (`0.45`) | Sorot sempit ke wajah (`0.55`) | Kabut tipis bergerak (`mist`) | Push-in ketat, *tilt* 2–4° |
| `malam_mencekam` | Horor, hutan malam, ancaman, mimpi buruk | Gelap pekat (`rgba(12,16,32,0.42)`) | Pekat (`0.68`) | Sorot dramatis (`0.70`) | Hujan / kabut tebal (`rain` / `mist`) | Tahan lama lalu *zoom* mendadak |
