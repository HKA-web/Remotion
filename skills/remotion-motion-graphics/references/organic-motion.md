# Organic Motion — Kosakata Visual yang "Hidup"

Library `motion-patterns.md` mengurus *craft* (easing, stagger, grade, grain).
File ini mengurus **variasi bentuk & gerak** supaya video tidak berakhir sebagai
"kotak + garis lurus + fade". Komponen siap pakai ada di
`templates/project/src/components/Organic.tsx` (salin bersama template).

Dependensi tambahan (sudah ada di `templates/project/package.json`):
```bash
npm i @remotion/paths @remotion/noise @remotion/shapes
```

## Isi
1. Prinsip: kenapa video AI terasa kaku
2. Katalog komponen `Organic.tsx`
3. Resep per jenis konten (pilih kosakata visual)
4. Teknik lanjutan (morph path, Lottie, 3D, efek)
5. Gotcha & performa

---

## 1. Prinsip — 6 hal yang membuat animasi terasa hidup
| Prinsip | Implementasi di Remotion |
|---|---|
| **Kurva, bukan garis lurus** | Semua penghubung pakai cubic bezier / Catmull-Rom (`smoothPath`, `CurvedConnector`). Garis lurus hanya untuk grid/chart. |
| **Digambar, bukan muncul** | Garis & ikon masuk dengan *draw-on* `evolvePath()` dari `@remotion/paths`, bukan fade. |
| **Massa & fisika** | Squash & stretch (`ElasticPop`), gravitasi + drag (`Burst`), lendutan tali (`Thread`). |
| **Tidak ada yang benar-benar diam** | Noise (`@remotion/noise`) untuk goyang alami — lebih organik dari `Math.sin` murni yang terasa mekanis. |
| **Kedalaman** | Orbit dengan skala/blur sesuai kedalaman, parallax 3 lapis, partikel atmosfer depan & belakang. |
| **Tekstur tangan** | Coretan "boiling line" (`Scribble`) — jitter seeded yang berganti setiap 2–4 frame. |

Aturan deterministik: **jangan pernah pakai `Math.random()`** — selalu `random(seed)`
dari `remotion` atau `noise2D/3D(seed, …)` agar setiap frame sama saat render ulang.

---

## 2. Katalog komponen (`Organic.tsx`)

### `Thread` — benang/tali melengkung yang bergoyang
Ujung terkunci, tengah melendut (`sag`) + goyang noise (`sway`). Bisa membawa
manik-manik (`bead`) yang berjalan bolak-balik di sepanjang benang.
```tsx
<Thread from={{x: 80, y: 300}} to={{x: 1000, y: 340}} sag={180} sway={70}
  bead delay={5} drawSeconds={1.4} />
```
Pakai untuk: menghubungkan dua ide, "benang merah" cerita, kabel/jaringan,
tali jemuran berisi kartu (gantung `ElasticPop` di titik-titik benang).

### `CurvedConnector` — panah lengkung yang digambar
Kepala panah **mengikuti ujung goresan** (`getTangentAtLength`), lalu pulsa
cahaya mengalir dari A ke B. `sCurve` untuk bentuk S, `dashed` untuk garis
putus-putus yang berjalan (efek aliran data).
```tsx
<CurvedConnector from={a} to={b} bend={-200} sCurve delay={20} />
```

### `NoiseBlob` — gumpalan organik bernapas
Pengganti lingkaran/kotak latar ikon atau angka. `wobble` 0.05 (tenang) – 0.3 (liar).
```tsx
<NoiseBlob size={460} wobble={0.16}><Counter … /></NoiseBlob>
```

### `FlowParticles` — debu, kunang-kunang, konstelasi
Melayang mengikuti medan noise, berkelip. `linkDistance > 0` menggambar garis
antar partikel yang berdekatan (kesan jaringan/AI/neuron). Taruh di lapisan
background (opacity 0.3–0.5) **dan** satu lapis kecil di depan untuk kedalaman.

### `WaveRibbon` — gelombang berlapis
`mode="fill"` untuk laut/cairan di bawah layar, `mode="stroke"` untuk gelombang
suara/sinyal/grafik hidup.

### `Orbit` — elemen mengorbit dengan kedalaman
Item di depan lebih besar, tajam, terang; di belakang lebih kecil & blur.
Cocok untuk ekosistem tools, tech stack, fitur di sekitar logo.

### `TextOnPath` — teks meluncur di jalur lengkung
`d` dalam koordinat komposisi. Untuk judul melengkung, slogan di sekitar logo,
teks mengikuti jalan/sungai.

### `Scribble` — coretan tangan
`kind="underline" | "circle" | "zigzag"`. Pakai untuk menyorot SATU kata hero
(pengganti kotak highlight). `boilEvery={3}` = efek animasi tradisional.

### `ElasticPop` — masuk dengan squash & stretch
Deformasi dihitung dari kecepatan spring, jadi elemen benar-benar terasa
"mendarat". Pakai untuk ikon, stiker, emoji-pengganti (SVG), kartu.

### `Burst` — ledakan konfeti/serpihan
Gravitasi + hambatan udara, bentuk campur (bulat, pita, segitiga). Untuk
momen PAYOFF/angka besar/CTA. Maksimal 1–2 kali per video.

### `Ripple` — cincin memancar
Notifikasi, sinyal, titik "tap", lokasi di peta.

### Helper
- `smoothPath(points, closed?, tension?)` — titik apa pun → kurva mulus.
- `useDrawProgress(delay, seconds)` — progres 0→1 untuk `evolvePath`.

---

## 3. Resep — pilih kosakata visual per beat
Saat menyusun `SCRIPT.md`, tulis untuk **setiap beat** satu "primitif organik"
utama. Jangan pakai primitif yang sama di dua beat berturut-turut.

| Jenis konten / beat | Primitif yang disarankan |
|---|---|
| Hook / pembuka | `ElasticPop` judul + `Scribble` di kata hero + `FlowParticles` |
| Hubungan sebab-akibat, alur proses | `CurvedConnector` berantai (stagger 6–10 frame), node = `NoiseBlob` kecil |
| Cerita / "benang merah" / timeline | `Thread` melintang layar, kartu tergantung di titik benang |
| Statistik / angka besar | Counter di dalam `NoiseBlob` + `Ripple` saat angka mendarat |
| Ekosistem / daftar tools | `Orbit` mengelilingi logo pusat |
| Data / suara / AI | `WaveRibbon mode="stroke"` + `FlowParticles linkDistance` |
| Payoff / perayaan | `Burst` + `ElasticPop` + glow pada satu elemen hero |
| CTA / penutup | `TextOnPath` melengkung atau `Scribble circle` di tombol CTA |
| Transisi antar scene | blob/gelombang menyapu layar (mask wipe organik) — lihat §4 |

Minimum per video: **≥ 3 primitif organik berbeda** (≥ 2 untuk logo sting < 6 dtk).

---

## 4. Teknik lanjutan

### Morph bentuk (path → path)
```tsx
import { interpolatePath } from "@remotion/paths";
const d = interpolatePath(progress, pathA, pathB); // progress dari spring
```
Untuk morph multi-keyframe yang bisa diedit di Studio, pakai `interpolatePaths()`
inline — lihat `../remotion-best-practices/remotion-interactivity/REFERENCE.md`.

### Gerak di sepanjang jalur (motion path)
```tsx
const total = getLength(d);
const pt = getPointAtLength(d, total * p);        // posisi
const tan = getTangentAtLength(d, total * p);     // arah
const rot = Math.atan2(tan.y, tan.x) * 180 / Math.PI;
// pesawat kertas, roket, kursor, bola yang mengikuti kurva
```
`getPointAtLength`/`getTangentAtLength` bisa mengembalikan `null` → beri fallback (`?? from`).

### Bentuk siap pakai
`@remotion/shapes`: `makeStar`, `makeHeart`, `makePolygon`, `makeCircle`, … mengembalikan
`{ path }` — langsung bisa di-`evolvePath` (digambar) atau di-morph.

### Transisi organik (mask wipe blob)
Buat path blob besar (radius > diagonal layar) dari `smoothPath(..., true)` dan
skalakan 0 → 1 dengan `theme.ease.inOut` dalam 10–14 frame; pakai sebagai
`clipPath: path(...)` untuk scene berikutnya, atau sebagai shape warna brand yang menyapu.

### Lottie, 3D & efek
- Animasi karakter/ikon kompleks: `@remotion/lottie` (file JSON dari LottieFiles).
- Objek 3D: `@remotion/three` — lihat `../remotion-best-practices/remotion-markup/3d.md`.
- Distorsi, blur, glow WebGL: `@remotion/effects` — lihat `../remotion-best-practices/remotion-markup/effects.md`.

---

## 5. Gotcha & performa
- `FlowParticles` dengan `linkDistance` adalah O(n²): jaga `count ≤ 60`.
- Hindari `filter: blur()` besar pada banyak elemen sekaligus — render jadi lambat.
  Blur background sekali saja (lapisan BgMesh).
- `evolvePath` pada stroke `round` bisa menyisakan titik di progres 0 → komponen
  sudah menyembunyikan dengan `opacity={p > 0.001 ? 1 : 0}`; tiru pola ini.
- ID `<defs>` (gradien, textPath) harus unik per instance — beri `seed`/`id` berbeda.
- Gerak organik tetap patuh aturan hold: setelah elemen hero mendarat, kecilkan
  amplitudo goyang (`sway`, `wobble`) agar mata bisa membaca.
- Tetap satu warna hero per frame; primitif organik default memakai warna `text`/
  `textDim`, pakai `primary` hanya untuk satu elemen fokus.
