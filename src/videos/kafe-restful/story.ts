// Linimasa cerita "Kafe Restful" (16:9, 30 fps): 18 shot yang ditempel langsung ke timestamp kata VO (voice/words.json).
// Tata bahasa kamera: smootherstep glide 18-50 f, hard cut untuk reframe besar, setiap hold pelan maju (pushK),
// guncangan benturan (KICKS) mereda dalam 7 frame, reaksi visual jatuh 0-3 frame sebelum katanya.
import * as THREE from "three";
import { W as FW, H as FH } from "./format";
import type { TablePropState } from "./cafeSet";

export const FPS = 30;
export const TOTAL = 2376; // 79.20 s (VO 79.07 s, kata terakhir 78.94 s)
export const D0 = 0;       // elevasi dasar alun-alun kafe (m)
export type V3 = [number, number, number];

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const easeOut = (u: number) => 1 - (1 - clamp01(u)) ** 3;

// ---------------- lokasi set ----------------
export const HOOK_TABLE: V3 = [-28, D0, -2];
export const BUDI_TABLE: V3 = [0, D0, 0.2];
export const NEIGHBOR_TABLE: V3 = [4.8, D0, 1.8];
export const COUNTER_AT: V3 = [0, D0, -7.8];
export const DEMO_AT: V3 = [0, D0, 13];

// ---------------- timing kata kunci (detik) ----------------
export const T_HOOK_TURN = 4.68;      // "berbalik ke dapur"
export const T_HOOK_BLANK = 5.28;     // menatap kosong di hook
export const T_BUDI_ARRIVE = 7.36;    // "Budi datang"
export const T_ORDER_ONE = 11.20;     // "satu kopi susu"
export const T_WAITER_NOD = 14.00;    // "mengangguk ramah"
export const T_WAITER_TURN = 15.30;   // "berbalik dua langkah"
export const T_STARE = 16.82;         // "menatap Budi seperti orang asing"
export const T_SLEEPY = 20.55;        // "kurang tidur"
export const T_HEARTBREAK = 22.02;    // "patah hati"
export const T_NAME_CARD = 25.26;     // "nama"
export const T_TABLE_MARKER = 26.08;  // "nomor meja"
export const T_RECEIPT = 27.06;       // "bukti pembayarannya"
export const T_RETURN_COFFEE = 29.80; // "pelayan kembali membawa kopi"
export const T_ASK_AGAIN = 31.96;     // "bertanya lagi siapa Budi"
export const T_KESAL = 36.60;         // "Budi kesal"
export const T_AKTA = 38.78;          // "akta kelahiran"
export const T_STRAW = 40.42;         // "minta sedotan"
export const T_LAUGH = 43.28;         // "ikut tertawa"
export const T_STATELESS = 52.72;     // "stateless"
export const T_TOSS_NOTE = 56.52;     // "menyimpan catatan"
export const T_PACKETS = 59.70;       // "setiap permintaan sudah membawa semua datanya"
export const T_ONE_WAITER = 66.55;    // "dari satu"
export const T_THOUSAND = 67.32;      // "menjadi seribu"
export const T_DELIVER_FIN = 75.70;   // "tanpa pernah lupa pesananmu"
export const T_SHOW_RECEIPT = 77.42;  // "kalau kamu bawa struknya"

export const tablePropsAt = (id: number, t: number): TablePropState => ({
  hookCup: id <= 2,
  budiCup: (id === 10 && t >= 31.9) || id === 11 || id === 12 || (id === 18 && t >= 75.8),
  budiItems:
    id === 8
      ? (t >= T_RECEIPT ? 3 : t >= T_TABLE_MARKER ? 2 : t >= T_NAME_CARD ? 1 : 0)
      : id >= 9 && id <= 12
        ? 3
        : id === 18
          ? 3
          : 0,
  budiScroll: id === 11 && t >= T_AKTA,
  plazaTables: id === 17,
});

// ---------------- shots ----------------
export type Light = "day" | "golden";
export type Crowd =
  | "hook"
  | "arrival"
  | "order1"
  | "forget1"
  | "excuses"
  | "repeat"
  | "deliver1"
  | "deliver2"
  | "joke"
  | "laugh"
  | "stateless_intro"
  | "stateless_brain"
  | "stateless_packets"
  | "multiply"
  | "busy_cafe"
  | "finale";

export type ShotDef = { id: number; a: number; b: number; light: Light; crowd: Crowd };
export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 108, light: "day", crowd: "hook" },                  // Hook 1: pelayan ramah di restoran
  { id: 2, a: 108, b: 182, light: "day", crowd: "hook" },                // Hook 2: berbalik ke dapur, langsung lupa
  { id: 3, a: 182, b: 312, light: "day", crowd: "arrival" },             // Latar: Kafe Restful & Budi datang
  { id: 4, a: 312, b: 402, light: "day", crowd: "order1" },              // Eskalasi 1: pesan 1 kopi susu tanpa gula
  { id: 5, a: 402, b: 504, light: "day", crowd: "forget1" },             // Lupa 1a: mengangguk ramah, berbalik 2 langkah
  { id: 6, a: 504, b: 574, light: "day", crowd: "forget1" },             // Lupa 1b: menatap Budi seperti orang asing
  { id: 7, a: 574, b: 690, light: "day", crowd: "excuses" },             // Eskalasi 2: kurang tidur / patah hati
  { id: 8, a: 690, b: 857, light: "day", crowd: "repeat" },              // Eskalasi 3: ulang nama, nomor meja, bukti bayar
  { id: 9, a: 857, b: 956, light: "day", crowd: "deliver1" },            // Gagal 1: pelayan kembali membawa kopi
  { id: 10, a: 956, b: 1079, light: "day", crowd: "deliver2" },          // Gagal 2: bertanya lagi siapa Budi & pesanannya
  { id: 11, a: 1079, b: 1252, light: "day", crowd: "joke" },             // Lelucon: bawa akta kelahiran setiap minta sedotan
  { id: 12, a: 1252, b: 1409, light: "day", crowd: "laugh" },            // Reaksi: teman meja sebelah ikut tertawa
  { id: 13, a: 1409, b: 1656, light: "day", crowd: "stateless_intro" },  // Twist: aturan utama stateless dalam REST API
  { id: 14, a: 1656, b: 1766, light: "day", crowd: "stateless_brain" },  // Mekanisme 1: tidak simpan catatan di kepala
  { id: 15, a: 1766, b: 1877, light: "day", crowd: "stateless_packets" },// Mekanisme 2: tiap permintaan bawa datanya sendiri
  { id: 16, a: 1877, b: 2097, light: "day", crowd: "multiply" },         // Akibat: menggandakan pelayan 1 -> 1.000
  { id: 17, a: 2097, b: 2250, light: "golden", crowd: "busy_cafe" },     // Penutup 1: sibuk melayani jutaan tamu sekaligus
  { id: 18, a: 2250, b: TOTAL, light: "golden", crowd: "finale" },       // Penutup 2: kopi disajikan + bawa struknya!
];

export const XFADE: Record<number, number> = { 13: 10, 16: 10, 17: 12 };
export const FLASH_AT = 180;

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

// ---------------- kamera ----------------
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
const full = (c: Shot): Cam => ({ fov: 48, roll: 0, ...c });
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

const pushK = (f: number, f0: number, rate: number, punch = 0, n = 32) => {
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
    { f: 0, s: (f) => dolly([-28.0, 1.75, 5.8], [-28.0, 1.32, -1.9], pushK(f, 0, 0.0022), { fov: 48, roll: -0.02 }) },
  ],
  2: [
    { f: 108, s: (f) => dolly([-26.8, 1.78, 3.8], [-28.3, 1.38, -2.5], pushK(f, 108, 0.0025, 0.005, 24), { fov: 52, roll: 0.03 }) },
  ],
  3: [
    { f: 182, s: (f) => zoom([11.5, 6.8, 14.5], [0.0, 2.1, -5.0], 52, pushK(f, 182, 0.0025), { roll: -0.02 }) },
    { f: 220, cut: true, s: (f) => dolly([-2.2, 1.85, 8.8], [-1.2, 1.32, 0.2], pushK(f, 220, 0.002), { fov: 52 }) },
    { f: 245, dur: 58, s: (f) => dolly([0.0, 1.78, 7.6], [0.0, 1.32, 0.2], pushK(f, 245, 0.002), { fov: 50, roll: 0.02 }) },
  ],
  4: [
    { f: 312, s: (f) => dolly([0.0, 1.72, 7.0], [0.0, 1.32, 0.2], pushK(f, 312, 0.0025), { fov: 48, roll: -0.025 }) },
  ],
  5: [
    { f: 402, s: (f) => dolly([0.9, 1.68, 4.5], [1.15, 1.35, 0.2], pushK(f, 402, 0.0022), { fov: 44 }) },
    { f: 458, dur: 24, s: (f) => dolly([3.2, 1.85, 4.6], [1.8, 1.35, -1.4], pushK(f, 458, 0.0022), { fov: 48, roll: 0.03 }) },
  ],
  6: [
    { f: 504, s: (f) => dolly([0.3, 1.88, 8.4], [0.65, 1.42, -0.8], pushK(f, 504, 0.003, 0.005, 24), { fov: 56, roll: -0.035 }) },
  ],
  7: [
    { f: 574, s: (f) => dolly([-0.6, 1.68, 3.8], [-1.15, 1.42, 0.2], pushK(f, 574, 0.0022), { fov: 44 }) },
    { f: 612, cut: true, s: (f) => dolly([2.45, 1.72, 2.8], [2.6, 1.48, -1.8], pushK(f, 612, 0.0024), { fov: 46, roll: 0.03 }) },
  ],
  8: [
    { f: 690, s: (f) => dolly([0.0, 1.75, 6.8], [0.0, 1.3, 0.2], pushK(f, 690, 0.0022), { fov: 48 }) },
    { f: 754, dur: 26, s: (f) => dolly([0.0, 1.65, 6.1], [0.0, 1.28, 0.2], pushK(f, 754, 0.0025), { fov: 48, roll: -0.025 }) },
  ],
  9: [
    {
      f: 857,
      s: (f) => {
        const u = smooth((T(f) - 28.57) / 3.25);
        const wz = -5.6 + u * 5.8;
        return dolly([2.8, 1.85, wz + 5.2], [0.2, 1.35, wz], pushK(f, 857, 0.0018), { fov: 52, roll: 0.02 });
      },
    },
  ],
  10: [
    { f: 956, s: (f) => dolly([0.2, 1.78, 8.0], [0.2, 1.42, 0.2], pushK(f, 956, 0.0028, 0.005, 28), { fov: 52, roll: 0.035 }) },
  ],
  11: [
    { f: 1079, s: (f) => dolly([-1.05, 1.68, 3.8], [-1.15, 1.42, 0.2], pushK(f, 1079, 0.0026), { fov: 46, roll: -0.03 }) },
    { f: 1142, cut: true, s: (f) => dolly([-0.1, 1.75, 7.6], [-0.1, 1.32, 0.2], pushK(f, 1142, 0.0024, 0.006, 26), { fov: 52, roll: 0.04 }) },
  ],
  12: [
    { f: 1252, s: (f) => dolly([4.8, 1.85, 8.2], [4.8, 1.35, 1.8], pushK(f, 1252, 0.0022), { fov: 50 }) },
    { f: 1315, dur: 60, s: (f) => dolly([2.8, 2.5, 12.2], [2.0, 1.35, 0.6], pushK(f, 1315, 0.0018), { fov: 54, roll: -0.025 }) },
  ],
  13: [
    { f: 1403, s: (f) => dolly([0.2, 1.82, 22.0], [0.2, 1.48, 13.0], pushK(f, 1403, 0.0022), { fov: 52 }) },
    { f: 1530, dur: 32, s: (f) => dolly([0.25, 1.84, 21.6], [0.2, 1.48, 13.0], pushK(f, 1530, 0.0022, 0.004, 28), { fov: 52, roll: 0.03 }) },
  ],
  14: [
    { f: 1656, s: (f) => dolly([0.4, 1.72, 17.8], [0.4, 1.45, 13.0], pushK(f, 1656, 0.0025), { fov: 50, roll: -0.03 }) },
  ],
  15: [
    { f: 1766, s: (f) => dolly([0.0, 2.0, 29.2], [0.0, 1.35, 16.5], pushK(f, 1766, 0.0018), { fov: 54 }) },
  ],
  16: [
    { f: 1871, s: (f) => dolly([0.0, 2.1, 25.5], [0.0, 1.35, 18.0], pushK(f, 1871, 0.0024), { fov: 48 }) },
    { f: 2006, dur: 78, s: (f) => dolly([6.5, 6.2, 42.0], [0.0, 1.6, 16.0], pushK(f, 2006, 0.0018), { fov: 54, roll: 0.03 }) },
  ],
  17: [
    { f: 2090, s: (f) => dolly([-10.5, 5.2, 29.0], [0.0, 1.4, 11.5], pushK(f, 2090, 0.0018), { fov: 54 }) },
    { f: 2100, dur: 145, s: (f) => dolly([7.5, 4.8, 27.0], [0.0, 1.4, 11.0], pushK(f, 2100, 0.0018), { fov: 54, roll: -0.02 }) },
  ],
  18: [
    { f: 2250, s: (f) => dolly([0.0, 1.75, 6.9], [0.0, 1.35, 0.2], pushK(f, 2250, 0.0022), { fov: 48, roll: -0.02 }) },
    { f: 2320, dur: 24, s: (f) => dolly([0.0, 1.7, 6.2], [0.0, 1.35, 0.2], pushK(f, 2320, 0.0025), { fov: 48, roll: 0.025 }) },
  ],
};

// Guncangan benturan: slam akta, gelombang pelayan seribu, dan tepuk struk penutup
const KICKS: [number, number][] = [
  [5.28, 0.45],
  [38.80, 0.85],
  [67.35, 0.65],
  [77.45, 0.45],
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

// ---------------- lensa DOF (blur dimatikan total: cInf = 0) ----------------
export type Dof = { f: number; dur?: number; cInf: number; focus?: (f: number) => V3 };
export const DOF: Dof[] = [{ f: 0, cInf: 0 }];
export const dofAt = (_f: number) => ({ cInf: 0, focus: undefined as ((f: number) => V3) | undefined });
