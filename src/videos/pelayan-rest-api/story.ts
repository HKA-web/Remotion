// Linimasa cerita "Pelayan Restoran Bernama REST API" (9:16 vertikal, 30 fps, 2.895 frame = 96.50 detik).
// Setiap cut, pergerakan kamera, ekspresi, dan aksi ditempel langsung ke timestamp kata di voice/words.json.
import * as THREE from "three";
import { W as FW, H as FH } from "./format";

export const FPS = 30;
export const TOTAL = 2895; // 96.50 s (VO 96.44 s, kata terakhir 96.26 s)
export const D0 = 0;
export type V3 = [number, number, number];

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const easeOut = (u: number) => 1 - (1 - clamp01(u)) ** 3;

// ---------------- lokasi set ----------------
export const HOOK_AT: V3 = [-26, D0, 0];
export const BISTRO_AT: V3 = [0, D0, -4.2];
export const MAIN_TABLE: V3 = [0, D0, 1.4];
export const SIDE_TABLE_L: V3 = [-3.6, D0, 2.2];
export const SIDE_TABLE_R: V3 = [3.6, D0, 2.0];
export const KITCHEN_FRIDGE: V3 = [-2.6, D0, -6.5];
export const KITCHEN_STOVE: V3 = [0.0, D0, -7.2];
export const KITCHEN_CASHIER: V3 = [2.8, D0, -6.4];
export const ARCH_AT: V3 = [26, D0, 0];

// ---------------- timing kata kunci (detik dari words.json) ----------------
export const T_CLICK_BTN = 1.32;       // "klik tombol"
export const T_FORBIDDEN = 3.12;       // "tidak pernah diizinkan"
export const T_TOUCH_DB = 4.34;        // "menyentuh database"
export const T_ROY = 8.96;             // "Roy Fielding"
export const T_SEPARATE = 12.00;       // "memisahkan dunia pengguna"
export const T_NO_WAITER = 16.88;      // "tanpa pelayan"
export const T_RUSH_IN = 19.50;        // "bebas menerobos langsung masuk"
export const T_PRACTICAL = 22.50;      // "Awalnya terasa praktis"
export const T_FRIDGE_OPEN = 24.42;    // "tamu bisa mengambil makanan sendiri"
export const T_MISCHIEF = 29.46;       // "ada tamu yang iseng"
export const T_CHANGE_RECIPE = 30.52;  // "mengubah resep koki"
export const T_PRICE_ZERO = 32.42;     // "label harga jadi nol rupiah"
export const T_MESS_BOOKS = 34.62;     // "mengacak-acak buku kas"
export const T_EXPLODE = 37.00;        // "meledak penuh asap"
export const T_CONFUSED = 39.64;       // "kebingungan"
export const T_POTS_MESS = 41.74;      // "panci dan bumbu mendadak berantakan"
export const T_MODERN_RULE = 47.06;    // "aturan ketat pemisahan"
export const T_UNPACK_KEY = 53.42;     // "dibongkar hanya lewat file aplikasinya"
export const T_WAITER_ENTER = 57.32;   // "pelayan bernama REST API"
export const T_SIT_MENU = 61.08;       // "duduk manis di meja, membaca menu"
export const T_PASS_ORDER = 63.96;     // "menitipkan permintaan lewat pelayan"
export const T_CHECK_AUTH = 67.02;     // "memeriksa izin tamu"
export const T_LOCKED_KITCHEN = 69.34; // "dapur yang terkunci rapat"
export const T_SERVE_NEAT = 71.84;     // "mengantarkan hasil masakan yang rapi"
export const T_SCALE_KITCHEN = 78.28;  // "diganti atau diperbesar kapan saja"
export const T_NO_COOK = 82.48;        // "belajar memasak dari nol"
export const T_ORDER_APP = 85.88;      // "memesan makanan lewat aplikasi"
export const T_POLITE_GUEST = 89.08;   // "aplikasimu cuma tamu yang sopan"
export const T_SAFE_KITCHEN = 94.02;   // "menjaga dapurnya tidak ikut terbakar"

// ---------------- status dunia & properti dinamis ----------------
export type BistroState = {
  hookSlam: number;      // 0 = terbuka sedikit, 1 = pintu besi database membanting tertutup
  doorOpen: number;      // 0 = pintu dapur tertutup, 1 = terbuka lebar
  barrierUp: boolean;    // pagar/tali pembatas di antara ruang makan dan pintu dapur
  fridgeOpen: number;    // 0..1 sudut buka pintu kulkas
  priceZero: boolean;    // papan harga konter kasir berubah jadi 0
  kitchenExploded: boolean; // kompor gosong/berantakan
  kitchenScale: number;  // 1.0 normal -> 1.38 saat diperbesar di Shot 19-22
  padlockOn: boolean;    // gembok emas besar di pintu/loket dapur
  tableMeal: boolean;    // piring saji rapi di meja utama
  tableMenu: boolean;    // buku menu terbuka di meja utama
  archShield: boolean;   // perisai & dinding pemisah Shot 12
  archLeakBox: boolean;  // kotak aplikasi berisi kunci bocor Shot 13
  archKeyTaken: boolean; // kunci emas sudah ditarik keluar di Shot 13
};

export const bistroStateAt = (id: number, t: number): BistroState => ({
  hookSlam: id === 1 ? 0.15 : id === 2 ? smooth((t - (T_TOUCH_DB - 0.1)) / 0.35) : 1,
  doorOpen: id >= 5 && id <= 11 ? 1 : id === 4 ? smooth((t - 13.5) / 1.2) * 0.45 : 0,
  barrierUp: id <= 4 || id >= 14,
  fridgeOpen: id === 7 ? 0.58 + 0.27 * smooth((t - 22.8) / 1.1) : id >= 8 && id <= 11 ? 0.85 : 0,
  priceZero: (id === 9 && t >= T_PRICE_ZERO) || id === 10 || id === 11,
  kitchenExploded: (id === 10 && t >= T_EXPLODE) || id === 11,
  kitchenScale:
    id === 19
      ? 1 + 0.38 * smooth((t - T_SCALE_KITCHEN) / 1.8)
      : id >= 20
        ? 1.38
        : 1,
  padlockOn: id >= 14,
  tableMeal: (id === 18 && t >= 73.6) || id === 19 || id === 20 || id === 22,
  tableMenu: id === 15 || id === 16 || id === 18,
  archShield: id === 12,
  archLeakBox: id === 13,
  archKeyTaken: id === 13 && t >= T_UNPACK_KEY,
});

// ---------------- shots ----------------
export type Light = "day" | "golden";
export type Crowd =
  | "hook1"
  | "hook2"
  | "roy"
  | "establish"
  | "no_waiter"
  | "rush_in"
  | "fridge"
  | "recipe"
  | "cashier"
  | "explode"
  | "chaos"
  | "modern_rule"
  | "key_leak"
  | "waiter_enter"
  | "sit_menu"
  | "check_auth"
  | "locked_kitchen"
  | "serve_neat"
  | "scale_up"
  | "no_cook"
  | "app_order"
  | "finale";

export type ShotDef = { id: number; a: number; b: number; light: Light; crowd: Crowd };
export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 130, light: "day", crowd: "hook1" },                  // 0.00-4.33s: klik tombol HP di luar gerbang server
  { id: 2, a: 130, b: 211, light: "day", crowd: "hook2" },                // 4.33-7.03s: dilarang menyentuh database langsung
  { id: 3, a: 211, b: 360, light: "day", crowd: "roy" },                  // 7.03-12.00s: Roy Fielding 2000 merumuskan REST
  { id: 4, a: 360, b: 464, light: "day", crowd: "establish" },            // 12.00-15.47s: memisahkan ruang pengguna & dapur data
  { id: 5, a: 464, b: 560, light: "day", crowd: "no_waiter" },            // 15.47-18.67s: restoran tanpa pelayan, pintu terbuka
  { id: 6, a: 560, b: 671, light: "day", crowd: "rush_in" },              // 18.67-22.37s: tamu bebas menerobos masuk dapur
  { id: 7, a: 671, b: 835, light: "day", crowd: "fridge" },               // 22.37-27.83s: awalnya praktis ambil langsung dari kulkas
  { id: 8, a: 835, b: 956, light: "day", crowd: "recipe" },               // 27.83-31.87s: tamu iseng mengubah resep koki
  { id: 9, a: 956, b: 1080, light: "day", crowd: "cashier" },             // 31.87-36.00s: menukar harga jadi 0 & acak buku kas
  { id: 10, a: 1080, b: 1160, light: "day", crowd: "explode" },           // 36.00-38.67s: dapur meledak penuh asap
  { id: 11, a: 1160, b: 1332, light: "day", crowd: "chaos" },             // 38.67-44.40s: tamu lain bingung, panci & bumbu berantakan
  { id: 12, a: 1332, b: 1478, light: "day", crowd: "modern_rule" },       // 44.40-49.27s: untungnya ada aturan ketat pemisahan
  { id: 13, a: 1478, b: 1686, light: "day", crowd: "key_leak" },          // 49.27-56.20s: sayangnya kunci DB di file app dibongkar
  { id: 14, a: 1686, b: 1805, light: "day", crowd: "waiter_enter" },      // 56.20-60.17s: peran pelayan bernama REST API
  { id: 15, a: 1805, b: 1995, light: "day", crowd: "sit_menu" },          // 60.17-66.50s: duduk manis, baca menu, titip permintaan
  { id: 16, a: 1995, b: 2056, light: "day", crowd: "check_auth" },        // 66.50-68.53s: pelayan memeriksa izin tamu
  { id: 17, a: 2056, b: 2146, light: "day", crowd: "locked_kitchen" },    // 68.53-71.53s: meneruskan ke dapur terkunci rapat
  { id: 18, a: 2146, b: 2256, light: "day", crowd: "serve_neat" },        // 71.53-75.20s: mengantar hasil masakan yang rapi
  { id: 19, a: 2256, b: 2440, light: "golden", crowd: "scale_up" },       // 75.20-81.33s: dapur diganti/diperbesar kapan saja
  { id: 20, a: 2440, b: 2535, light: "golden", crowd: "no_cook" },        // 81.33-84.50s: tanpa memaksa tamu masak dari nol
  { id: 21, a: 2535, b: 2670, light: "golden", crowd: "app_order" },      // 84.50-89.00s: pesan makanan lewat aplikasi
  { id: 22, a: 2670, b: TOTAL, light: "golden", crowd: "finale" },        // 89.00-96.50s: tamu sopan & REST API penjaga dapur
];

export const XFADE: Record<number, number> = { 4: 10, 12: 10, 14: 10, 19: 10 };
export const FLASH_AT = 211;

export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];
export const layersAt = (f: number): { id: number; alpha: number }[] => {
  for (const s of SHOTS) {
    const x = XFADE[s.id];
    if (x && f >= s.a - x / 2 && f < s.a + x / 2) {
      return [{ id: s.id - 1, alpha: 1 }, { id: s.id, alpha: (f - (s.a - x / 2) + 1) / (x + 1) }];
    }
  }
  return [{ id: shotAt(f).id, alpha: 1 }];
};

// ---------------- kamera (framing vertikal 9:16) ----------------
export type Cam = { pos: V3; look: V3; fov: number; roll: number };
type Shot = Partial<Cam> & { pos: V3; look: V3 };
type Key = { f: number; dur?: number; cut?: boolean; s: (f: number) => Shot };

export const glide = (u: number) => { const x = clamp01(u); return x * x * x * (x * (6 * x - 15) + 10); };
const mixC = (a: Cam, b: Cam, k: number): Cam => ({
  pos: a.pos.map((v, i) => v + (b.pos[i] - v) * k) as V3,
  look: a.look.map((v, i) => v + (b.look[i] - v) * k) as V3,
  fov: a.fov + (b.fov - a.fov) * k,
  roll: a.roll + (b.roll - a.roll) * k,
});
const full = (c: Shot): Cam => ({ fov: 44, roll: 0, ...c });
const run = (keys: Key[], f: number) => {
  let cur = full(keys[0].s(f));
  for (let i = 1; i < keys.length; i++) {
    const k = keys[i];
    if (f < k.f) break;
    cur = k.cut ? full(k.s(f)) : mixC(cur, full(k.s(f)), glide((f - k.f) / (k.dur ?? 24)));
  }
  return cur;
};
const T = (f: number) => f / FPS;

const pushK = (f: number, f0: number, rate: number, punch = 0, n = 30) => {
  const x = Math.max(0, f - f0);
  let s = rate * x;
  if (punch > rate) for (let i = 0; i < Math.min(x, n); i++) s += (punch - rate) * Math.max(0, Math.min(1, (i + 0.5) / 8, (n - i - 0.5) / 8));
  return Math.exp(-s);
};
const dolly = (pos: V3, look: V3, k: number, rest: Partial<Cam> = {}): Shot => ({
  pos: [look[0] + (pos[0] - look[0]) * k, look[1] + (pos[1] - look[1]) * k, look[2] + (pos[2] - look[2]) * k],
  look,
  ...rest,
});
const zoom = (pos: V3, look: V3, fov: number, k: number, rest: Partial<Cam> = {}): Shot => ({
  pos,
  look,
  fov: (360 / Math.PI) * Math.atan(Math.tan((fov * Math.PI) / 360) * k),
  ...rest,
});

const CAMS: Record<number, Key[]> = {
  1: [
    // Hook 1: Riko di foreground menekan HP, gerbang server DB di belakang atas
    { f: 0, s: (f) => dolly([-25.8, 1.6, 5.9], [-26.0, 1.38, -0.4], pushK(f, 0, 0.0024, 0.004, 24), { fov: 48, roll: -0.025 }) },
  ],
  2: [
    // Hook 2: Close-up di depan pintu besi/rak database yang membanting tertutup + silang merah
    { f: 130, s: (f) => dolly([-25.9, 1.65, 2.9], [-26.0, 1.52, -2.2], pushK(f, 130, 0.0026, 0.005, 24), { fov: 46, roll: 0.03 }) },
  ],
  3: [
    // Latar 1: Roy Fielding di depan papan arsitektur REST
    { f: 211, s: (f) => dolly([26.0, 1.65, 5.4], [26.0, 1.45, -0.8], pushK(f, 211, 0.0022), { fov: 48, roll: -0.02 }) },
    { f: 286, dur: 32, s: (f) => dolly([26.4, 1.72, 4.6], [26.0, 1.52, -1.2], pushK(f, 286, 0.0022), { fov: 46, roll: 0.025 }) },
  ],
  4: [
    // Latar 2: Establishing vertikal pemisahan area makan depan & dapur belakang
    { f: 354, s: (f) => zoom([0.0, 6.2, 13.5], [0.0, 1.8, -4.5], 54, pushK(f, 354, 0.0022), { roll: -0.02 }) },
  ],
  5: [
    // Eskalasi 1a: Pintu dapur terbuka lebar, tamu di teras melongo gembira
    { f: 464, s: (f) => dolly([0.0, 1.9, 7.6], [0.0, 1.4, -2.2], pushK(f, 464, 0.0025), { fov: 52, roll: 0.025 }) },
  ],
  6: [
    // Eskalasi 1b: Tamu menerobos masuk lewat pintu dapur terbuka (pandangan lurus menembus pintu)
    { f: 560, s: (f) => dolly([0.0, 1.95, 0.6], [0.0, 1.35, -6.2], pushK(f, 560, 0.0022), { fov: 52, roll: -0.025 }) },
  ],
  7: [
    // Eskalasi 2: Di DALAM dapur lurus menghadap kulkas terbuka lebar + tamu
    { f: 671, s: (f) => dolly([-1.95, 1.7, -4.3], [-2.15, 1.32, -6.5], pushK(f, 671, 0.002), { fov: 62 }) },
    { f: 748, dur: 28, s: (f) => dolly([-1.9, 1.68, -4.4], [-2.15, 1.32, -6.5], pushK(f, 748, 0.0022), { fov: 62, roll: 0.025 }) },
  ],
  8: [
    // Eskalasi 3a: Di DALAM dapur depan kompor & panci koki yang diacak-acak
    { f: 835, s: (f) => dolly([0.05, 1.8, -4.55], [0.05, 1.32, -7.2], pushK(f, 835, 0.0024, 0.004, 24), { fov: 58, roll: -0.03 }) },
  ],
  9: [
    // Eskalasi 3b: Di DALAM dapur lurus menghadap konter kasir, label harga 0 & buku kas
    { f: 956, s: (f) => dolly([2.55, 1.78, -4.35], [2.55, 1.4, -6.4], pushK(f, 956, 0.002, 0.004, 24), { fov: 62, roll: 0.025 }) },
  ],
  10: [
    // Momen Gagal 1: Ledakan dapur & awan asap tinggi dilihat dari dalam dapur
    { f: 1080, s: (f) => dolly([0.0, 1.85, -4.45], [0.0, 1.55, -7.4], pushK(f, 1080, 0.0018, 0.005, 22), { fov: 62, roll: -0.035 }) },
  ],
  11: [
    // Momen Gagal 2: Di DALAM dapur, tamu kebingungan di tengah panci & bumbu berserakan
    { f: 1160, s: (f) => dolly([0.0, 2.05, -4.45], [0.0, 1.25, -7.5], pushK(f, 1160, 0.002), { fov: 62, roll: 0.025 }) },
  ],
  12: [
    // Lelucon Fakta 1: Pemisahan ketat dengan dinding kaca & perisai di ARCH_AT
    { f: 1326, s: (f) => dolly([26.0, 1.78, 6.5], [26.0, 1.42, 0.0], pushK(f, 1326, 0.0022), { fov: 52, roll: -0.02 }) },
  ],
  13: [
    // Lelucon Fakta 2: Kotak aplikasi dibongkar & kunci emas DB dicuri
    { f: 1478, s: (f) => dolly([26.1, 1.68, 5.8], [26.05, 1.32, 0.2], pushK(f, 1478, 0.0022), { fov: 50 }) },
    { f: 1595, dur: 24, s: (f) => dolly([26.3, 1.62, 5.1], [26.1, 1.3, 0.2], pushK(f, 1595, 0.0026, 0.005, 26), { fov: 48, roll: 0.03 }) },
  ],
  14: [
    // Penjelasan Intro: Pelayan REST API masuk panggung bistro yang bersih
    { f: 1680, s: (f) => dolly([0.0, 1.68, 3.8], [0.0, 1.42, -2.0], pushK(f, 1680, 0.0024, 0.004, 24), { fov: 46, roll: -0.025 }) },
  ],
  15: [
    // Penjelasan Analogi: Tamu duduk manis di kursi membaca menu & menitipkan request lewat pelayan
    { f: 1805, s: (f) => dolly([-0.05, 1.75, 6.7], [-0.05, 1.38, 1.2], pushK(f, 1805, 0.0022), { fov: 52 }) },
    { f: 1900, dur: 28, s: (f) => dolly([0.05, 1.72, 6.2], [0.0, 1.38, 1.2], pushK(f, 1900, 0.0024), { fov: 51, roll: 0.025 }) },
  ],
  16: [
    // Mekanisme 1: Close-up pelayan memeriksa izin tamu
    { f: 1995, s: (f) => dolly([0.85, 1.62, 3.6], [0.85, 1.48, 0.8], pushK(f, 1995, 0.0028), { fov: 42, roll: -0.03 }) },
  ],
  17: [
    // Mekanisme 2: Pelayan meneruskan ke loket dapur yang terkunci gembok rapat
    { f: 2056, s: (f) => dolly([2.6, 1.78, 0.6], [2.0, 1.48, -4.1], pushK(f, 2056, 0.0024), { fov: 46, roll: 0.025 }) },
  ],
  18: [
    // Mekanisme 3: Pelayan mengantarkan hidangan rapi ke meja
    { f: 2146, s: (f) => dolly([-0.05, 1.78, 6.7], [-0.05, 1.38, 1.2], pushK(f, 2146, 0.0022), { fov: 54, roll: -0.02 }) },
  ],
  19: [
    // Akibat 1 (Golden): Sudut 3/4 agak tinggi — tamu tenang di depan, dapur di belakang membesar mulus!
    { f: 2250, s: (f) => zoom([-3.2, 6.2, 13.5], [0.0, 2.5, -4.8], 56, pushK(f, 2250, 0.0018), { roll: 0.02 }) },
  ],
  20: [
    // Akibat 2 (Golden): Tamu santai makan di kursi, tidak perlu belajar masak dari nol
    { f: 2440, s: (f) => dolly([-0.38, 1.72, 5.5], [-0.42, 1.45, 1.3], pushK(f, 2440, 0.0024), { fov: 48, roll: -0.025 }) },
  ],
  21: [
    // Penutup 1 (Golden): Memesan lewat aplikasi HP dengan senyum tenang di kursi
    { f: 2535, s: (f) => dolly([-0.35, 1.72, 5.7], [-0.42, 1.42, 1.3], pushK(f, 2535, 0.0024), { fov: 48, roll: 0.02 }) },
  ],
  22: [
    // Penutup 2 (Golden): Framing heroik vertikal — Riko sopan di kursi depan, Pelayan REST API & dapur aman di belakang
    { f: 2670, s: (f) => dolly([0.05, 1.88, 6.6], [-0.05, 1.52, -1.2], pushK(f, 2670, 0.0018), { fov: 52, roll: -0.015 }) },
    { f: 2780, dur: 60, s: (f) => dolly([-0.05, 2.15, 7.8], [-0.05, 1.55, -1.8], pushK(f, 2780, 0.0015), { fov: 53, roll: 0.015 }) },
  ],
};

// Guncangan benturan: pintu database membanting (4.82 s), ledakan dapur (37.00 s), kunci dibongkar (53.42 s)
const KICKS: [number, number][] = [
  [4.82, 0.55],
  [37.00, 0.90],
  [53.42, 0.45],
];
export const kickAt = (t: number) => {
  let a = 0;
  for (const [t0, g] of KICKS) {
    const n = Math.floor((t - t0) * FPS + 1e-6);
    if (n >= 0 && n < 7) a += g * (n % 2 ? -1 : 1) * (1 - n / 7) ** 1.5;
  }
  return a;
};
export const camAt = (id: number, f: number): Cam => {
  const c = run(CAMS[id], f), a = kickAt(T(f));
  if (!a) return c;
  const d: V3 = [c.look[0] - c.pos[0], c.look[1] - c.pos[1], c.look[2] - c.pos[2]];
  const L = Math.hypot(...d), h = Math.hypot(d[0], d[2]) || 1;
  const m = (3 / (360 * FH / Math.min(FW, FH))) * Math.tan((c.fov * Math.PI) / 360) * L * a;
  return { ...c, look: [c.look[0] - (d[2] / h) * m, c.look[1] + 0.6 * m, c.look[2] + (d[0] / h) * m], roll: c.roll + a * 0.004 };
};

// ---------------- lensa DOF ----------------
export type Dof = { f: number; dur?: number; cInf: number; focus?: (f: number) => V3 };
export const DOF: Dof[] = [
  { f: 0, cInf: 10 },
  { f: 130, cInf: 12 },
  { f: 211, cInf: 10 },
  { f: 360, cInf: 0 },
  { f: 464, cInf: 8 },
  { f: 560, cInf: 6 },
  { f: 671, cInf: 10 },
  { f: 835, cInf: 11 },
  { f: 956, cInf: 11 },
  { f: 1080, cInf: 4 },
  { f: 1160, cInf: 8 },
  { f: 1332, cInf: 9 },
  { f: 1478, cInf: 11 },
  { f: 1686, cInf: 11 },
  { f: 1805, cInf: 10 },
  { f: 1995, cInf: 13 },
  { f: 2056, cInf: 10 },
  { f: 2146, cInf: 10 },
  { f: 2256, cInf: 0 },
  { f: 2440, cInf: 12 },
  { f: 2535, cInf: 10 },
  { f: 2670, cInf: 8 },
];
export const dofAt = (f: number) => {
  let i = 0;
  while (i + 1 < DOF.length && f >= DOF[i + 1].f) i++;
  const d = DOF[i], p = DOF[Math.max(0, i - 1)];
  const k = d.dur ? Math.min(1, (f - d.f) / d.dur) : 1;
  return { cInf: p.cInf + (d.cInf - p.cInf) * k, focus: d.focus };
};
