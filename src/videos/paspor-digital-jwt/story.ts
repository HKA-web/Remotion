// Linimasa cerita "Paspor Digital yang Mustahil Dipalsukan: Cara Kerja JWT" (9:16 vertikal, 30 fps, 3.202 frame = 106.73 detik).
// Setiap potongan kamera, ekspresi wajah, gestur, dan status properti ditempel langsung ke timestamp kata di voice/words.json.
import { W as FW, H as FH } from "./format";

export const FPS = 30;
export const TOTAL = 3202; // 106.733 s (VO 106.684 s + ekor ~0.05 s)
export const D0 = 0;
export type V3 = [number, number, number];

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const easeOut = (u: number) => 1 - (1 - clamp01(u)) ** 3;

// ---------------- lokasi zona panggung ----------------
export const HOOK_AT: V3 = [-26, D0, 0];
export const HALL_AT: V3 = [0, D0, -4.4];
export const BOOK_TABLE: V3 = [0, D0, -1.6];
export const DRINK_BAR: V3 = [-2.5, D0, -6.6];
export const ARCHIVE_DESK: V3 = [1.4, D0, -6.6];
export const ARCHIVE_RACK: V3 = [0.2, D0, -8.1];
export const ARCH_AT: V3 = [26, D0, 0];

// ---------------- timing kata kunci (detik dari words.json) ----------------
export const T_SWITCH_PAGE = 0.88;     // "berpindah halaman"
export const T_SERVER_FORGET = 4.46;   // "langsung lupa"
export const T_WHO_YOU = 4.92;         // "siapa dirimu"
export const T_BLINK_EYE = 6.60;       // "sekejap mata"
export const T_YEAR_2015 = 8.10;       // "2015"
export const T_JWT_NAME = 11.92;       // "JWT"
export const T_RECOGNIZE = 15.78;      // "tetap mengenali penggunanya"
export const T_NO_DB_BOOK = 18.04;     // "buku tamu database"
export const T_CONCERT_HALL = 21.22;   // "gedung konser raksasa"
export const T_QUEUE_DOOR = 24.36;     // "mengantre di pintu masuk"
export const T_WRITE_NAME = 26.28;     // "mencatat nama"
export const T_TAKE_DRINK = 29.64;     // "mengambil minum"
export const T_GUARD_RUN = 32.72;      // "berlari lagi ke ruang arsip"
export const T_CHECK_ONE = 35.96;      // "satu per satu"
export const T_RUSH_HOUR = 37.90;      // "datang bersamaan di jam sibuk"
export const T_CLERK_PANIC = 40.48;    // "kewalahan menumpuk berkas"
export const T_LONG_QUEUE = 42.56;     // "antrean memanjang keluar gedung"
export const T_TABLE_BREAK = 45.94;    // "akhirnya jebol tertimbun kertas"
export const T_DOOR_JAM = 49.00;       // "langsung macet total"
export const T_JWT_ARRIVE = 51.48;     // "JWT hadir"
export const T_PASSPORT = 53.50;       // "paspor digital pribadi"
export const T_EXPIRY = 56.16;         // "masa berlaku"
export const T_BASE64 = 59.92;         // "base 64"
export const T_READ_ANYONE = 61.54;    // "bisa dibaca siapa saja"
export const T_STORE_PASS = 63.36;     // "menyimpan kata sandi"
export const T_FOREHEAD = 66.22;       // "kode rahasia di dahi sendiri"
export const T_NAUGHTY = 68.54;        // "pengunjung nakal"
export const T_SCRIBBLE_ADMIN = 69.48; // "mencoret statusnya menjadi admin dengan spidol"
export const T_SERVER_STAMP = 72.46;   // "server mencap ujung paspor"
export const T_CRYPTO_SEAL = 74.18;    // "segel tanda tangan kriptografi"
export const T_CHANGE_CHAR = 77.70;    // "mengubah satu huruf saja"
export const T_MATH_BROKEN = 82.02;    // "langsung berantakan"
export const T_KICK_OUT = 83.88;       // "seketika mengusirnya keluar"
export const T_SMART_SEAL = 85.96;     // "segel pintar ini"
export const T_WORLD_SERVERS = 87.42;  // "server terpisah di seluruh dunia"
export const T_SOLO_CHECK = 90.10;     // "memeriksa jutaan pengunjung secara mandiri"
export const T_NO_PHONE = 92.96;       // "saling menelepon ke ruang arsip pusat"
export const T_SMOOTH_APP = 96.22;     // "terbuka mulus"
export const T_WAVE_PASSPORT = 101.44; // "melambaikan paspor digital bersegel"
export const T_VERY_FORGET = 105.60;   // "sangat pelupa"

// ---------------- status properti dinamis dunia ----------------
export type HallState = {
  guestTableMode: "intact" | "broken" | "none";
  gateJammed: boolean;       // palang darurat pintu macet di Shot 12
  scannerGate: boolean;      // gerbang pemindai paspor aktif di Shot 16, 18, 19, 22, 23
  scannerStatus: "idle" | "ok" | "alarm";
  multiGates: boolean;       // 3 gerbang server mandiri berjajar di Shot 20
  hallDoorsOpen: number;     // 0 = tertutup, 1 = terbuka lebar
  stackLevel: number;        // 0..1 tinggi tumpukan kertas ruang arsip
  archivePeaceful: boolean;  // ruang arsip rapi + cangkir teh & telepon diam di Shot 21
  archDisplay: "monument" | "passport" | "glass" | "forehead" | "stamp" | "none";
  stampPress: number;        // 0 = terangkat, 1 = menghantam paspor
  sealGlow: boolean;         // segel emas di paspor meja stempel menyala setelah dicap
};

export const hallStateAt = (id: number, t: number): HallState => {
  const broken = (id === 11 && t >= T_TABLE_BREAK) || id === 12;
  const guestTableMode =
    id >= 4 && id <= 12
      ? broken
        ? "broken"
        : "intact"
      : "none";

  const scannerGate = id === 16 || id === 18 || id === 19 || id === 22 || id === 23;
  const scannerStatus: "idle" | "ok" | "alarm" =
    id === 19 && t >= T_MATH_BROKEN - 0.15
      ? "alarm"
      : id === 22 || id === 23
        ? "ok"
        : "idle";

  const archDisplay: HallState["archDisplay"] =
    id === 3
      ? "monument"
      : id === 13
        ? "passport"
        : id === 14
          ? "glass"
          : id === 15
            ? "forehead"
            : id === 17
              ? "stamp"
              : "none";

  const stampHit = id === 17 ? smooth((t - (T_SERVER_STAMP + 0.12)) / 0.16) * (1 - 0.65 * smooth((t - (T_SERVER_STAMP + 0.55)) / 0.35)) : 0;

  return {
    guestTableMode,
    gateJammed: id === 12 && t >= T_DOOR_JAM - 0.6,
    scannerGate,
    scannerStatus,
    multiGates: id === 20,
    hallDoorsOpen: id === 12 ? 0.08 : id >= 20 ? 1.0 : id >= 4 && id <= 11 ? 0.65 : 0.5,
    stackLevel:
      id === 8
        ? 0.45
        : id === 9
          ? 0.55 + 0.45 * smooth((t - 37.2) / 3.8)
          : id >= 10 && id <= 12
            ? 1.0
            : 0.15,
    archivePeaceful: id === 21,
    archDisplay,
    stampPress: stampHit,
    sealGlow: id === 17 && t >= T_SERVER_STAMP + 0.22,
  };
};

// ---------------- daftar 23 shot ----------------
export type Light = "day" | "golden";
export type Crowd =
  | "hook_tap"
  | "hook_forget"
  | "ietf_2015"
  | "hall_establish"
  | "queue_wide"
  | "write_book"
  | "want_drink"
  | "guard_run"
  | "clerk_panic"
  | "queue_outside"
  | "table_break"
  | "door_jam"
  | "jwt_passport"
  | "base64_glass"
  | "forehead_pin"
  | "scribble_admin"
  | "crypto_stamp"
  | "hand_fake"
  | "alarm_kick"
  | "world_servers"
  | "archive_chill"
  | "smooth_open"
  | "finale_wave";

export type ShotDef = { id: number; a: number; b: number; light: Light; crowd: Crowd };
export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 100, light: "day", crowd: "hook_tap" },              // 0.00-3.33s: Andi pindah halaman di aplikasi HP
  { id: 2, a: 100, b: 224, light: "day", crowd: "hook_forget" },         // 3.33-7.47s: Satpam server seketika lupa siapa Andi
  { id: 3, a: 224, b: 412, light: "day", crowd: "ietf_2015" },           // 7.47-13.73s: 2015 standar JSON Web Token / JWT diterbitkan
  { id: 4, a: 412, b: 608, light: "day", crowd: "hall_establish" },      // 13.73-20.27s: Mengenali pengguna tanpa buku tamu database
  { id: 5, a: 608, b: 766, light: "day", crowd: "queue_wide" },          // 20.27-25.53s: Gedung konser raksasa & antrean pintu masuk
  { id: 6, a: 766, b: 845, light: "day", crowd: "write_book" },          // 25.53-28.17s: Mencatat nama di buku tamu yang sama
  { id: 7, a: 845, b: 950, light: "day", crowd: "want_drink" },          // 28.17-31.67s: Ingin ambil minum / masuk ruangan lain
  { id: 8, a: 950, b: 1107, light: "day", crowd: "guard_run" },          // 31.67-36.90s: Penjaga lari ke arsip cek satu per satu
  { id: 9, a: 1107, b: 1256, light: "day", crowd: "clerk_panic" },       // 36.90-41.87s: Jam sibuk, petugas arsip kewalahan menumpuk berkas
  { id: 10, a: 1256, b: 1320, light: "day", crowd: "queue_outside" },    // 41.87-44.00s: Antrean memanjang mengular keluar gedung
  { id: 11, a: 1320, b: 1420, light: "day", crowd: "table_break" },      // 44.00-47.33s: Meja buku tamu jebol tertimbun kertas!
  { id: 12, a: 1420, b: 1508, light: "day", crowd: "door_jam" },         // 47.33-50.27s: Seluruh pintu masuk gedung macet total!
  { id: 13, a: 1508, b: 1712, light: "day", crowd: "jwt_passport" },     // 50.27-57.07s: Untungnya JWT memberi paspor digital pribadi
  { id: 14, a: 1712, b: 1882, light: "day", crowd: "base64_glass" },     // 57.07-62.73s: Sayangnya hanya Base64, tembus dibaca siapa saja
  { id: 15, a: 1882, b: 2027, light: "day", crowd: "forehead_pin" },     // 62.73-67.57s: Sama seperti menulis kode rahasia di dahi sendiri
  { id: 16, a: 2027, b: 2160, light: "day", crowd: "scribble_admin" },   // 67.57-72.00s: Pengunjung nakal mencoret status admin pakai spidol
  { id: 17, a: 2160, b: 2293, light: "day", crowd: "crypto_stamp" },     // 72.00-76.43s: Server mencap ujung paspor dgn segel kriptografi
  { id: 18, a: 2293, b: 2407, light: "day", crowd: "hand_fake" },        // 76.43-80.23s: Orang iseng mengubah satu huruf di paspornya
  { id: 19, a: 2407, b: 2561, light: "day", crowd: "alarm_kick" },       // 80.23-85.37s: Segel matematis berantakan & satpam mengusir keluar!
  { id: 20, a: 2561, b: 2759, light: "golden", crowd: "world_servers" }, // 85.37-91.97s: Banyak server dunia memeriksa mandiri
  { id: 21, a: 2759, b: 2835, light: "golden", crowd: "archive_chill" }, // 91.97-94.50s: Tanpa perlu menelepon ruang arsip pusat
  { id: 22, a: 2835, b: 3015, light: "golden", crowd: "smooth_open" },   // 94.50-100.50s: Aplikasi terbuka mulus tanpa ketik ulang sandi
  { id: 23, a: 3015, b: TOTAL, light: "golden", crowd: "finale_wave" },  // 100.50-106.73s: Melambaikan paspor bersegel ke satpam pelupa
];

export const XFADE: Record<number, number> = { 4: 10, 13: 10, 16: 10, 20: 12 };
export const FLASH_AT = 224;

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

// ---------------- kamera vertikal 9:16 ----------------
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
const full = (c: Shot): Cam => ({ fov: 46, roll: 0, ...c });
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
    // Hook 1: Andi menekan layar HP di depan pos gerbang server, Satpam menyapa di latar belakang
    { f: 0, s: (f) => dolly([-25.85, 1.65, 5.6], [-26.0, 1.42, -0.4], pushK(f, 0, 0.0024, 0.0045, 24), { fov: 48, roll: -0.022 }) },
  ],
  2: [
    // Hook 2: Close-up Satpam di depan gerbang server tiba-tiba bengong lupa total siapa Andi
    { f: 100, s: (f) => dolly([-26.28, 1.68, 3.05], [-26.35, 1.60, -1.1], pushK(f, 100, 0.0024, 0.0048, 26), { fov: 48, roll: 0.028 }) },
  ],
  3: [
    // Latar 1: Arsitek IETF 2015 di depan monumen 3-blok warna JWT memamerkan Paspor Digital
    { f: 224, s: (f) => dolly([26.0, 1.68, 5.5], [26.0, 1.48, -0.8], pushK(f, 224, 0.0022), { fov: 48, roll: -0.02 }) },
    { f: 350, dur: 30, s: (f) => dolly([26.3, 1.72, 4.7], [26.0, 1.52, -1.0], pushK(f, 350, 0.0024, 0.0045, 24), { fov: 46, roll: 0.024 }) },
  ],
  4: [
    // Latar 2: Establishing vertikal Gedung Konser Raksasa & pemisahan buku tamu depan vs ruang arsip
    { f: 406, s: (f) => zoom([0.0, 6.4, 13.8], [0.0, 1.9, -4.4], 54, pushK(f, 406, 0.0020), { roll: -0.018 }) },
  ],
  5: [
    // Eskalasi 1a: Barisan pengunjung mengantre di pintu masuk gedung konser
    { f: 608, s: (f) => dolly([1.3, 2.15, 7.6], [0.0, 1.38, -1.6], pushK(f, 608, 0.0022), { fov: 52, roll: 0.024 }) },
  ],
  6: [
    // Eskalasi 1b: Close-up meja pintu masuk — pengunjung menulis nama di buku tamu besar yang sama
    { f: 766, s: (f) => dolly([-0.45, 2.02, 1.65], [0.05, 1.18, -1.55], pushK(f, 766, 0.0024, 0.0042, 22), { fov: 50, roll: -0.026 }) },
  ],
  7: [
    // Eskalasi 2a: Di DALAM lobi dekat stan minuman, pengunjung mau ambil minum tapi disetop Satpam
    { f: 845, s: (f) => dolly([-2.0, 1.88, -4.48], [-2.05, 1.38, -7.0], pushK(f, 845, 0.0022), { fov: 62, roll: 0.022 }) },
  ],
  8: [
    // Eskalasi 2b: Di DALAM ruang arsip, Satpam berlari bolak-balik mengecek bundel catatan satu per satu
    { f: 950, s: (f) => dolly([0.1, 1.82, -4.68], [0.35, 1.38, -7.6], pushK(f, 950, 0.0022), { fov: 58, roll: -0.028 }) },
    { f: 1035, dur: 28, s: (f) => dolly([0.35, 1.76, -4.75], [0.55, 1.38, -7.7], pushK(f, 1035, 0.0024), { fov: 56, roll: 0.024 }) },
  ],
  9: [
    // Eskalasi 3a: Di DALAM ruang arsip, petugas arsip kewalahan dikepung menara tumpukan berkas
    { f: 1107, s: (f) => dolly([1.28, 1.88, -4.18], [1.35, 1.42, -6.55], pushK(f, 1107, 0.0020, 0.0038, 24), { fov: 60, roll: -0.03 }) },
  ],
  10: [
    // Eskalasi 3b: Sudut tinggi luar gedung — antrean padat mengular keluar halaman alun-alun
    { f: 1256, s: (f) => zoom([-2.6, 5.6, 13.2], [0.2, 1.35, 0.8], 54, pushK(f, 1256, 0.0024), { roll: 0.026 }) },
  ],
  11: [
    // Momen Gagal 1: Meja buku tamu jebol patah tertimbun kertas berhamburan!
    { f: 1320, s: (f) => dolly([0.15, 1.85, 2.8], [0.0, 1.18, -1.6], pushK(f, 1320, 0.0022, 0.0055, 24), { fov: 48, roll: -0.035 }) },
  ],
  12: [
    // Momen Gagal 2: Seluruh pintu masuk gedung palang darurat & macet total, kertas berserakan
    { f: 1420, s: (f) => dolly([-0.2, 2.05, 5.2], [0.0, 1.35, -2.2], pushK(f, 1420, 0.0022), { fov: 52, roll: 0.028 }) },
  ],
  13: [
    // Lelucon Fakta 1 (Untungnya): Di ARCH_AT, JWT memberi Paspor Digital Pribadi beridentitas & masa berlaku
    { f: 1502, s: (f) => dolly([26.0, 1.68, 5.6], [26.0, 1.42, -0.2], pushK(f, 1502, 0.0022), { fov: 48, roll: -0.02 }) },
    { f: 1615, dur: 28, s: (f) => dolly([25.85, 1.64, 4.9], [26.0, 1.42, -0.2], pushK(f, 1615, 0.0024), { fov: 46, roll: 0.022 }) },
  ],
  14: [
    // Lelucon Fakta 2 (Sayangnya Base64): Paspor kaca transparan diintip orang kiri-kanan dengan mudah
    { f: 1712, s: (f) => dolly([26.0, 1.66, 5.4], [26.0, 1.38, 0.0], pushK(f, 1712, 0.0022), { fov: 50, roll: -0.024 }) },
  ],
  15: [
    // Lelucon Fakta 3 (Dahi sendiri): Close-up kocak kode rahasia tertempel di dahi pengunjung polos
    { f: 1882, s: (f) => dolly([25.95, 1.62, 3.6], [26.0, 1.48, 0.4], pushK(f, 1882, 0.0022, 0.005, 26), { fov: 44, roll: 0.03 }) },
  ],
  16: [
    // Analogi 1: Pengunjung nakal di halaman konser mencoret paspornya jadi mahkota admin pakai spidol
    { f: 2021, s: (f) => dolly([-0.25, 1.64, 4.6], [-0.1, 1.38, 0.8], pushK(f, 2021, 0.0023), { fov: 46, roll: -0.026 }) },
  ],
  17: [
    // Analogi 2: Mesin Stempel Kriptografi Emas Server mencap ujung paspor asli hingga berkilau
    { f: 2160, s: (f) => dolly([26.05, 1.82, 5.45], [26.0, 1.35, -0.3], pushK(f, 2160, 0.0022, 0.0048, 24), { fov: 50, roll: 0.028 }) },
  ],
  18: [
    // Mekanisme 1: Pengunjung nakal menyodorkan paspor yang sudah diubah satu huruf ke gerbang Satpam
    { f: 2293, s: (f) => dolly([0.2, 1.68, 3.6], [0.05, 1.42, -1.2], pushK(f, 2293, 0.0024), { fov: 48, roll: -0.022 }) },
  ],
  19: [
    // Mekanisme 2: Segel matematis pecah merah berantakan & Satpam mengusir pengunjung nakal keluar!
    { f: 2407, s: (f) => dolly([-0.15, 1.80, 4.95], [-0.08, 1.42, -1.1], pushK(f, 2407, 0.0022, 0.0052, 24), { fov: 52, roll: 0.032 }) },
  ],
  20: [
    // Akibat 1 (Golden): 3 gerbang server mandiri berjajar memeriksa pengunjung serentak dengan centang hijau
    { f: 2555, s: (f) => zoom([0.0, 6.0, 13.6], [0.0, 1.85, -2.5], 56, pushK(f, 2555, 0.0019), { roll: -0.02 }) },
  ],
  21: [
    // Akibat 2 (Golden): Ruang arsip pusat tenang, petugas santai minum teh di samping telepon diam
    { f: 2759, s: (f) => dolly([1.35, 1.85, -4.52], [1.35, 1.32, -6.7], pushK(f, 2759, 0.0024), { fov: 58, roll: 0.022 }) },
  ],
  22: [
    // Penutup 1 (Golden): Aplikasi di HP Andi terbuka mulus, melangkah santai tanpa ketik sandi ulang
    { f: 2835, s: (f) => dolly([-0.25, 1.72, 5.6], [-0.05, 1.42, 0.4], pushK(f, 2835, 0.0022), { fov: 48, roll: -0.022 }) },
  ],
  23: [
    // Penutup 2 (Golden): Andi melambaikan paspor bersegel rahasia kepada Satpam yang kembali pelupa
    { f: 3015, s: (f) => dolly([0.1, 1.82, 5.8], [0.0, 1.48, -1.2], pushK(f, 3015, 0.0018), { fov: 50, roll: 0.018 }) },
    { f: 3115, dur: 56, s: (f) => dolly([-0.08, 2.02, 6.8], [0.0, 1.52, -1.4], pushK(f, 3115, 0.0016), { fov: 52, roll: -0.016 }) },
  ],
};

// Guncangan benturan: meja buku tamu jebol (45.94 s), stempel kriptografi menghantam (72.68 s), alarm segel pecah (82.02 s) & tendang keluar (83.88 s)
const KICKS: [number, number][] = [
  [T_TABLE_BREAK, 0.46],
  [T_SERVER_STAMP + 0.22, 0.48],
  [T_MATH_BROKEN, 0.46],
  [T_KICK_OUT, 0.45],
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
  { f: 100, cInf: 13 },
  { f: 224, cInf: 10 },
  { f: 412, cInf: 0 },
  { f: 608, cInf: 7 },
  { f: 766, cInf: 11 },
  { f: 845, cInf: 10 },
  { f: 950, cInf: 9 },
  { f: 1107, cInf: 10 },
  { f: 1256, cInf: 0 },
  { f: 1320, cInf: 8 },
  { f: 1420, cInf: 7 },
  { f: 1508, cInf: 10 },
  { f: 1712, cInf: 10 },
  { f: 1882, cInf: 13 },
  { f: 2027, cInf: 11 },
  { f: 2160, cInf: 11 },
  { f: 2293, cInf: 10 },
  { f: 2407, cInf: 9 },
  { f: 2561, cInf: 0 },
  { f: 2759, cInf: 11 },
  { f: 2835, cInf: 10 },
  { f: 3015, cInf: 8 },
];
export const dofAt = (f: number) => {
  let i = 0;
  while (i + 1 < DOF.length && f >= DOF[i + 1].f) i++;
  const d = DOF[i], p = DOF[Math.max(0, i - 1)];
  const k = d.dur ? Math.min(1, (f - d.f) / d.dur) : 1;
  return { cInf: p.cInf + (d.cInf - p.cInf) * k, focus: d.focus };
};
