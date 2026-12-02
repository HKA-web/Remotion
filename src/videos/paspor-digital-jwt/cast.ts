// Penempatan tokoh 3D Stickman dan efek visual komik tanpa teks untuk "Paspor Digital yang Mustahil Dipalsukan: Cara Kerja JWT":
// Andi (pengguna), Satpam Server Pelupa, Arsitek IETF 2015, Petugas Arsip, Pengunjung Nakal Berspidol, Pengunjung Dahi Kode, dan Kerumunan Konser.
import * as THREE from "three";
import {
  Pen, bodyFront, bodySide, INK, SKINS, fxBurst, fxPuff, fxStars, fxShadow, fxContact,
  Outfit, Expr, FrontOpts, SideOpts,
} from "../../engine/toon";
import {
  FPS, D0, smooth, clamp01,
  HOOK_AT, ARCH_AT, BOOK_TABLE, ARCHIVE_DESK,
  T_SWITCH_PAGE, T_SERVER_FORGET, T_WHO_YOU, T_BLINK_EYE, T_JWT_NAME, T_NO_DB_BOOK,
  T_WRITE_NAME, T_TAKE_DRINK, T_GUARD_RUN, T_CHECK_ONE, T_CLERK_PANIC,
  T_TABLE_BREAK, T_DOOR_JAM, T_PASSPORT, T_BASE64, T_FOREHEAD,
  T_SCRIBBLE_ADMIN, T_SERVER_STAMP, T_CRYPTO_SEAL, T_MATH_BROKEN, T_KICK_OUT,
  T_SMOOTH_APP, T_WAVE_PASSPORT, T_VERY_FORGET, SHOTS,
} from "./story";
import { NOINK } from "../../engine/ink";
import { cardShade, blobMaterial, CARD_K } from "../../engine/cardshade";

// ---------------- canvas pool ----------------
type Entry = { cv: HTMLCanvasElement; tex: THREE.CanvasTexture; w: number; h: number };
export type Req = { key: string; w: number; h: number; k: number; draw: (p: Pen) => void; tex?: THREE.CanvasTexture };
const makeEntry = (w: number, h: number): Entry => {
  const cv = document.createElement("canvas");
  cv.width = w; cv.height = h;
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  return { cv, tex, w, h };
};
export class Pool {
  private live = new Map<string, Entry>();
  private free: Entry[] = [];
  private reqs: Req[] = [];
  req(key: string, w: number, h: number, k: number, draw: (p: Pen) => void) {
    const r: Req = { key: `${w}x${h}|${key}`, w, h, k, draw };
    this.reqs.push(r);
    return r;
  }
  flush() {
    const want = new Map<string, Req[]>();
    for (const r of this.reqs) { const l = want.get(r.key); if (l) l.push(r); else want.set(r.key, [r]); }
    for (const [key, e] of this.live) if (!want.has(key)) { this.live.delete(key); this.free.push(e); }
    for (const [key, rs] of want) {
      let e = this.live.get(key);
      if (!e) {
        const r = rs[0], i = this.free.findIndex((x) => x.w === r.w && x.h === r.h);
        e = i >= 0 ? this.free.splice(i, 1)[0] : makeEntry(r.w, r.h);
        const g = e.cv.getContext("2d")!;
        g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, e.w, e.h); g.setTransform(r.k, 0, 0, r.k, 0, 0);
        r.draw(new Pen(g));
        e.tex.needsUpdate = true;
        this.live.set(key, e);
      }
      for (const r of rs) r.tex = e.tex;
    }
    this.reqs = [];
  }
}

// ---------------- sprite meshes ----------------
const blank = (() => { const c = document.createElement("canvas"); c.width = c.height = 2; return new THREE.CanvasTexture(c); })();
export const SU = 0.00216;
const BODY = (() => { const g = new THREE.PlaneGeometry(600 * SU, 1000 * SU); g.translate(0, (975 - 500) * SU, 0); return g; })();
const CARD = new THREE.PlaneGeometry(1, 1);
const ROOTS = new Set<THREE.Object3D>();
export class Actor {
  mesh: THREE.Mesh; mat: THREE.MeshLambertMaterial; dmat: THREE.MeshDepthMaterial; r: Req | null = null;
  constructor(parent: THREE.Object3D, geo: THREE.BufferGeometry = BODY) {
    this.mat = cardShade(new THREE.MeshLambertMaterial({ map: blank, alphaTest: 0.5, side: THREE.DoubleSide }));
    this.mat.alphaToCoverage = false;
    this.dmat = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: blank, alphaTest: 0.5, side: THREE.DoubleSide });
    this.mesh = new THREE.Mesh(geo, this.mat);
    this.mesh.customDepthMaterial = this.dmat;
    this.mesh.onBeforeRender = (r) => {
      const rt = r.getRenderTarget();
      CARD_K.uPx.value = rt ? Math.min(rt.width, rt.height) / 1080 : Math.min(r.domElement.width, r.domElement.height) / 1080;
    };
    this.mesh.castShadow = false; this.mesh.receiveShadow = true; this.mesh.visible = false;
    this.mesh.rotation.order = "YXZ"; this.mesh.renderOrder = 1; this.mesh.layers.set(NOINK);
    parent.add(this.mesh);
    ROOTS.add(parent);
  }
  bind() { const t = this.r?.tex; if (t) { this.mat.map = t; this.dmat.map = t; } }
}
export class Fx {
  mesh: THREE.Mesh; mat: THREE.MeshBasicMaterial; soft: THREE.MeshBasicMaterial; blob: THREE.MeshBasicMaterial; r: Req | null = null;
  constructor(parent: THREE.Object3D) {
    this.mat = new THREE.MeshBasicMaterial({ map: blank, alphaTest: 0.5, side: THREE.DoubleSide });
    this.mat.alphaToCoverage = false;
    this.soft = new THREE.MeshBasicMaterial({ map: blank, transparent: true, depthWrite: false, side: THREE.DoubleSide });
    this.blob = blobMaterial(blank);
    this.mesh = new THREE.Mesh(CARD, this.mat);
    this.mesh.visible = false; this.mesh.layers.set(NOINK);
    parent.add(this.mesh);
  }
  use(soft: boolean) { this.mesh.material = soft ? this.soft : this.mat; }
  bind() {
    const t = this.r?.tex;
    if (!t) return;
    if (this.r!.key.includes("|blob|")) {
      if (t.generateMipmaps) { t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; t.needsUpdate = true; }
      this.blob.map = t; this.mesh.material = this.blob; this.mesh.renderOrder = 0.5;
    } else { this.mat.map = t; this.soft.map = t; this.mesh.renderOrder = 0; }
  }
}

export type Place = {
  key: string; draw: (p: Pen) => void; x: number; y: number; z: number;
  scale?: number; mirror?: boolean; yaw?: number; roll?: number; size?: [number, number, number];
};
export type FxPlace = {
  key: string; cw: number; ch: number; draw: (p: Pen) => void;
  x: number; y: number; z: number; w: number; h: number; flat?: boolean; rot?: number; soft?: boolean;
};
export type CamInfo = { pos: THREE.Vector3; right: THREE.Vector3; fwd: THREE.Vector3; sun?: THREE.Vector3 };
export type Stage = { places: Place[]; fx: FxPlace[] };

const hh = (i: number, s = 0) => { const v = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return v - Math.floor(v); };
const q = (v: number, n = 60) => Math.round(v * n) / n;
const tier = (d: number): [number, number, number] =>
  d < 3.2 ? [1800, 3000, 3.0] : d < 6.5 ? [1080, 1800, 1.8] : d < 16 ? [480, 800, 0.8] : d < 45 ? [240, 400, 0.4] : [150, 250, 0.25];

// ---------------- pakaian tokoh ----------------
const ANDI: Outfit = { jacket: "#2f6fb5", pants: "#343b4d", boots: "#3a2a22", hat: "hair", hair: "#2a201a", skin: SKINS[1] };
const GUARD: Outfit = { jacket: "#234378", pants: "#262d3d", boots: INK, hat: "shako", belt: "#e8bc4c", buttons: "#e8bc4c", moustache: "#3d2a1d", skin: SKINS[0], build: "stout" };
const ARCHITECT: Outfit = { jacket: "#7a5236", pants: "#3b3f52", boots: "#3a2a22", hat: "hair", hair: "#4a3222", moustache: "#4a3222", buttons: "#e8bc4c", bowtie: "#c83e37", skin: SKINS[0] };
const CLERK: Outfit = { jacket: "#2e7d6b", pants: "#38404f", boots: "#3a2a22", hat: "hair", hair: "#3b2820", apron: "#f3ead8", skin: SKINS[2] };
const SERVER_OP: Outfit = { jacket: "#2c5aa0", pants: "#2b3242", boots: INK, hat: "cap", cap: "#e8bc4c", buttons: "#e8bc4c", skin: SKINS[1] };
const NAUGHTY: Outfit = { jacket: "#e07228", pants: "#333846", boots: "#4a3426", hat: "cap", cap: "#d93832", skin: SKINS[2] };
const NAIVE_GUY: Outfit = { jacket: "#6a8d48", pants: "#3b3f52", boots: "#3a2a22", hat: "hair", hair: "#5a3b2a", skin: SKINS[0] };

const GUEST_COATS = ["#d96b43", "#7b5ac9", "#3f8f7a", "#d25a6a", "#4f84b8", "#c9963b", "#6aa05a", "#a85a8c"];
const GUEST = (v: number): Outfit => {
  const o: Outfit = { jacket: GUEST_COATS[v % GUEST_COATS.length], pants: v % 2 ? "#3b3f52" : "#4a403a", boots: "#3a2a22", skin: SKINS[v % 4] };
  if (v % 3 === 0) return { ...o, hat: "cap", cap: ["#2f6fb5", "#e2453c", "#e8bc4c"][v % 3] };
  if (v % 4 === 1) return { ...o, hat: "hair", hair: ["#5a3b2a", "#2a201a", "#b88a3a"][v % 3], dress: ["#5a8fc2", "#e85d75"][v % 2] };
  return { ...o, hat: "hair", hair: ["#3b2820", "#6a482c", "#2a201a"][v % 3] };
};
const GUESTS = Array.from({ length: 14 }, (_, v) => GUEST(v));

const W_ANDI = { i: 1, o: ANDI, okey: "andi" };
const W_GUARD = { i: 2, o: GUARD, okey: "guard" };
const W_GUARD2 = { i: 12, o: GUARD, okey: "guard2" };
const W_GUARD3 = { i: 13, o: GUARD, okey: "guard3" };
const W_ARCH = { i: 3, o: ARCHITECT, okey: "arch" };
const W_CLERK = { i: 4, o: CLERK, okey: "clerk" };
const W_SRV = { i: 5, o: SERVER_OP, okey: "srvop" };
const W_NAUGHTY = { i: 6, o: NAUGHTY, okey: "naughty" };
const W_NAIVE = { i: 7, o: NAIVE_GUY, okey: "naive" };
const W_GUESTS = GUESTS.map((o, idx) => ({ i: 20 + idx, o, okey: `guest${idx}` }));

// ---------------- cahaya kartu & kedip ----------------
const SUN = new THREE.Vector3(0.5, 0.75, -0.4).normalize();
const tmp = new THREE.Vector3();
let LNAME: "day" | "golden" = "day";

const findSun = (cam: CamInfo, out: THREE.Vector3) => {
  if (cam.sun) return out.copy(cam.sun).normalize();
  return out;
};
const light2D = (cam: CamInfo, mirror: boolean) => {
  const sx = SUN.dot(cam.right) * (mirror ? -1 : 1), sy = -SUN.y;
  return Math.round(Math.atan2(sy, sx) / (Math.PI / 4)) * (Math.PI / 4);
};
const viewOf = (cam: CamInfo, x: number, z: number, dx: number, dz: number) => {
  const tx = cam.pos.x - x, tz = cam.pos.z - z, tl = Math.hypot(tx, tz) || 1;
  const c = (tx * dx + tz * dz) / tl;
  return { side: Math.abs(c) < 0.57, mirror: dx * cam.right.x + dz * cam.right.z < 0 };
};

const LEAD = 2 / FPS;
const LID = [0.5, 1, 1, 0.5];
const lidAt = (t: number, i: number) => {
  const f = Math.round(t * FPS);
  let s = Math.round(-60 * hh(i, 9));
  for (let n = 0; s <= f && n < 500; n++) {
    const k = f - s;
    if (k >= 0 && k < 4) return LID[k];
    s += Math.round(15 + 54 * hh(i * 31 + n, 13));
  }
  return 0;
};
const fkey = (o: object) => JSON.stringify(o, (_k, v) => (typeof v === "number" ? q(v, 120) : v));
const cue = <T,>(t: number, list: [number, T][]): T => {
  let e = list[0][1];
  for (const [ts, x] of list) if (t >= ts - LEAD) e = x;
  return e;
};

type Who = { i: number; o: Outfit; okey: string };
const person = (
  cam: CamInfo, who: Who, x: number, y: number, z: number,
  view: { side: boolean; mirror: boolean }, fo: FrontOpts, so: SideOpts, scale = 1, roll = 0,
): Place => {
  const d = cam.pos.distanceTo(tmp.set(x, y + 1.2, z)) / scale;
  const [w, h, k] = tier(d);
  const mirror = view.side && view.mirror, light = light2D(cam, mirror), seed = (who.i * 5 + 3) % 7 + 1;
  const f2: FrontOpts = { ...fo, light, seed }, s2: SideOpts = { ...so, light, seed };
  const key = view.side ? `S|${who.okey}|${fkey(s2)}` : `F|${who.okey}|${fkey(f2)}`;
  return { key, x, y, z, scale, mirror, roll, draw: (p) => (view.side ? bodySide(p, who.o, s2) : bodyFront(p, who.o, f2)), size: [w, h, k] };
};
const front = { side: false, mirror: false };

const CONTACT: Record<"day" | "golden", [number, number, number]> = { day: [0.2, 0.21, 0.33], golden: [0.24, 0.2, 0.33] };
const TAIL: [number, number, number] = [0.42, 0.44, 0.62];
const toSrgb = (v: number) => { const c = clamp01(v); return c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055; };
const hexOf = (c: [number, number, number], k: number) => "#" + c.map((v) => Math.round(255 * toSrgb(1 - (1 - v) * k)).toString(16).padStart(2, "0")).join("");
const blob = (out: Stage, x: number, y: number, z: number, sc = 1, k = 1, tail = true) => {
  const hl = Math.hypot(SUN.x, SUN.z) || 1, ox = -SUN.x / hl, oz = -SUN.z / hl, rot = Math.atan2(-ox, -oz);
  if (LNAME === "day" && tail) {
    const el = Math.asin(Math.min(0.99, Math.max(0.1, SUN.y)));
    const len = Math.min(2.4, Math.max(0.5, 1.6 / Math.tan(el))) * sc, h = len + 0.55 * sc, c = 0.3 * h;
    const tc = hexOf(TAIL, k);
    out.fx.push({ key: `blob|shadow|${tc}`, cw: 128, ch: 256, draw: (p) => fxShadow(p, tc), x: x + ox * c, y: y + 0.018, z: z + oz * c, w: 0.72 * sc, h, flat: true, rot });
  }
  const cc = hexOf(CONTACT[LNAME], k);
  out.fx.push({ key: `blob|contact|${cc}`, cw: 128, ch: 128, draw: (p) => fxContact(p, cc), x: x + ox * 0.03 * sc, y: y + 0.022, z: z + oz * 0.03 * sc, w: 0.52 * sc, h: 0.4 * sc, flat: true, rot });
};

// ---------------- efek komik 2D tanpa teks ----------------
const fxPhone = (p: Pen, green = false) => {
  p.poly([[92, 28], [208, 28], [208, 272], [92, 272]], "#2c3444", 10);
  p.poly([[106, 50], [194, 50], [194, 232], [106, 232]], green ? "#69db7c" : "#74c0fc", 6);
  p.ell(150, 140, 26, 26, "#ffffff", 6);
  if (green) p.stroke([[136, 140], [146, 152], [168, 126]], 10, "#2b8a3e");
  p.ell(150, 252, 10, 10, "#d9dde6", 0);
};

const fxPulse = (p: Pen, u: number, col = "#5ce1e6") => {
  for (let k = 0; k < 2; k++) {
    const a = (u + k * 0.5) % 1;
    p.arc(150, 150, 38 + 95 * a, 38 + 95 * a, 0, 360, 12 * (1 - a) + 3, col);
  }
};

const fxQuestion = (p: Pen, pulse = 0) => {
  const s = 1 + 0.08 * Math.sin(pulse * Math.PI * 2);
  p.g.save(); p.g.translate(150, 150); p.g.scale(s, s); p.g.translate(-150, -150);
  p.ell(150, 136, 104, 98, "#ffffff", 11);
  p.poly([[118, 222], [154, 228], [116, 272]], "#ffffff", 10);
  p.arc(150, 110, 32, 32, 200, 390, 20, "#d93832");
  p.stroke([[182, 110], [150, 142], [150, 164]], 20, "#d93832");
  p.dot(150, 196, 12, "#d93832");
  p.g.restore();
};

const fxRedX = (p: Pen, s = 1) => {
  p.g.save(); p.g.translate(150, 150); p.g.scale(s, s); p.g.translate(-150, -150);
  p.ell(150, 150, 118, 118, "rgba(255,235,235,0.94)", 11);
  p.stroke([[86, 86], [214, 214]], 26, "#d93025");
  p.stroke([[214, 86], [86, 214]], 26, "#d93025");
  p.g.restore();
};

const fxGreenCheck = (p: Pen, s = 1) => {
  p.g.save(); p.g.translate(150, 150); p.g.scale(s, s); p.g.translate(-150, -150);
  p.ell(150, 150, 112, 112, "#ebfbee", 11);
  p.stroke([[88, 154], [132, 198], [214, 104]], 26, "#2b8a3e");
  p.g.restore();
};

// Paspor Digital Biru dengan ikon avatar + segel bintang emas di ujung bawah
const fxPassportCard = (p: Pen, glow = 0) => {
  p.poly([[68, 28], [232, 28], [232, 272], [68, 272]], "#2b59a2", 11);
  p.poly([[82, 44], [218, 44], [218, 256], [82, 256]], "#fff9eb", 6);
  // Ikon avatar stickman kecil di atas
  p.ell(150, 96, 24, 22, "#74c0fc", 6);
  p.poly([[116, 146], [184, 146], [176, 122], [124, 122]], "#2b59a2", 6);
  // Garis klaim & segel bintang kriptografi emas di ujung bawah
  p.stroke([[104, 168], [196, 168]], 8, "#8854d0");
  p.stroke([[104, 188], [166, 188]], 8, "#8854d0");
  const r = 28 + 5 * glow;
  p.ell(182, 220, r, r, "#ffd43b", 8);
  p.ell(182, 220, r * 0.55, r * 0.55, "#f08c00", 5);
};

// Paspor yang dicoret spidol dengan gambar mahkota admin palsu
const fxPassportTampered = (p: Pen, scribbled = true) => {
  p.poly([[68, 28], [232, 28], [232, 272], [68, 272]], "#2b59a2", 11);
  p.poly([[82, 44], [218, 44], [218, 256], [82, 256]], "#fff9eb", 6);
  p.ell(150, 96, 24, 22, "#ffc078", 6);
  if (scribbled) {
    // Coretan silang spidol hitam & gambar mahkota kasar
    p.stroke([[100, 152], [200, 166]], 10, "#1c1c1c");
    p.stroke([[102, 168], [198, 150]], 9, "#1c1c1c");
    p.poly([[104, 232], [196, 232], [204, 184], [172, 206], [150, 176], [128, 206], [96, 184]], "#ffd43b", 9);
  } else {
    p.stroke([[104, 162], [196, 162]], 8, "#8854d0");
  }
};

// Spidol hitam besar untuk adegan mencoret paspor
const fxMarkerPen = (p: Pen) => {
  p.g.save(); p.g.translate(150, 150); p.g.rotate(-0.55); p.g.translate(-150, -150);
  p.poly([[128, 50], [172, 50], [172, 210], [128, 210]], "#f8f9fa", 9);
  p.poly([[128, 80], [172, 80], [172, 175], [128, 175]], "#212529", 8);
  p.poly([[134, 210], [166, 210], [156, 248], [144, 248]], "#212529", 8);
  p.dot(150, 254, 7, "#d93832");
  p.g.restore();
};

// Kaca pembesar Base64 untuk adegan paspor tembus pandang
const fxMagnifier = (p: Pen) => {
  p.ell(136, 128, 72, 72, "rgba(186,230,253,0.48)", 14);
  p.stroke([[188, 180], [254, 248]], 24, "#6e4226");
  p.arc(118, 108, 42, 42, 205, 265, 8, "#ffffff");
};

// Plester putih kode rahasia (bintang sandi + gembok kecil) di dahi sendiri
const fxForeheadNote = (p: Pen) => {
  p.poly([[36, 86], [264, 86], [258, 214], [42, 214]], "#fff3bf", 10);
  // Ikon gembok merah kecil di kiri + 3 simbol bintang sandi
  p.poly([[62, 146], [102, 146], [102, 186], [62, 186]], "#e03131", 7);
  p.arc(82, 146, 13, 14, 180, 360, 7, "#e03131");
  for (const cx of [136, 180, 224]) {
    p.stroke([[cx - 13, 156], [cx + 13, 156]], 8, "#241726");
    p.stroke([[cx - 9, 142], [cx + 9, 170]], 8, "#241726");
    p.stroke([[cx + 9, 142], [cx - 9, 170]], 8, "#241726");
  }
};

// Kilau segel emas kriptografi
const fxGoldSealBurst = (p: Pen, u: number) => {
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + u * 0.8;
    const r0 = 36 + 18 * u, r1 = 86 + 34 * u;
    p.stroke(
      [[150 + Math.cos(a) * r0, 150 + Math.sin(a) * r0], [150 + Math.cos(a) * r1, 150 + Math.sin(a) * r1]],
      10 * (1 - 0.4 * u),
      i % 2 === 0 ? "#ffd43b" : "#ff922b",
    );
  }
  p.ell(150, 150, 34, 34, "#ffd43b", 8);
};

// Lembaran kertas arsip yang berterbangan
const fxPaperSheet = (p: Pen, tint = "#ffffff") => {
  p.poly([[74, 46], [226, 58], [214, 252], [62, 240]], tint, 9);
  p.stroke([[96, 98], [194, 106]], 7, "#868e96");
  p.stroke([[92, 138], [190, 146]], 7, "#868e96");
  p.stroke([[88, 178], [162, 184]], 7, "#868e96");
};

// Pena bulu untuk buku tamu
const fxQuillPen = (p: Pen) => {
  p.poly([[140, 220], [166, 90], [224, 42], [196, 136]], "#f8f9fa", 8);
  p.stroke([[132, 248], [192, 92]], 9, "#5c3c24");
};

// Awan debu saat meja jebol
const fxSmokeCloud = (p: Pen, u: number) => {
  const dy = 16 * Math.sin(u * Math.PI * 2);
  p.ell(118, 175 + dy * 0.4, 72, 58, "#c2bec8", 8);
  p.ell(208, 165 - dy * 0.4, 82, 64, "#d8d4de", 8);
  p.ell(162, 118 + dy * 0.6, 84, 66, "#e5e1eb", 9);
};

// Uap cangkir teh hangat di ruang arsip tenang
const fxSteam = (p: Pen, u: number) => {
  for (const ox of [-28, 24]) {
    const s = Math.sin(u * Math.PI * 2 + ox) * 14;
    p.stroke([[150 + ox, 230], [150 + ox + s, 155], [150 + ox - s, 75]], 10, "rgba(255,255,255,0.85)");
  }
};

// ---------------- panggung per shot ----------------
export const stage = (id: number, t: number, cam: CamInfo): Stage => {
  LNAME = SHOTS[id - 1]?.light ?? "day";
  findSun(cam, SUN);
  const out: Stage = { places: [], fx: [] };
  const addP = (
    who: Who, x: number, y: number, z: number,
    fo: FrontOpts, so: SideOpts = {}, sc = 1, roll = 0, mv?: [number, number],
  ) => {
    const vw = mv ? viewOf(cam, x, z, mv[0], mv[1]) : front;
    out.places.push(person(cam, who, x, y, z, vw, { blink: lidAt(t, who.i), ...fo }, so, sc, roll));
    blob(out, x, D0, z, sc);
  };

  const hx = HOOK_AT[0], hz = HOOK_AT[2];
  const rx = ARCH_AT[0], rz = ARCH_AT[2];

  switch (SHOTS[id - 1]?.crowd) {
    case "hook_tap": {
      // Shot 1: Andi mengetuk layar HP untuk pindah halaman; Satpam ramah di belakang
      const tap = t >= T_SWITCH_PAGE - LEAD;
      addP(W_ANDI, hx + 0.18, D0, hz + 1.95, {
        mode: "stand",
        expr: tap ? "grin" : "smile",
        arms: "hold",
        wave: tap ? Math.sin((t - T_SWITCH_PAGE) * 14) * 0.25 : 0,
      });
      out.fx.push({
        key: `fx|phone|0`, cw: 300, ch: 300, draw: (p) => fxPhone(p, false),
        x: hx + 0.36, y: D0 + 1.08, z: hz + 2.15, w: 0.40, h: 0.40,
      });
      if (tap) {
        const u = q(((t - T_SWITCH_PAGE) * 1.4) % 1, 24);
        out.fx.push({
          key: `fx|pulse|${u}`, cw: 300, ch: 300, draw: (p) => fxPulse(p, u),
          x: hx + 0.36, y: D0 + 1.10, z: hz + 2.18, w: 0.60, h: 0.60,
        });
      }
      addP(W_GUARD, hx - 0.42, D0, hz - 1.1, {
        mode: "stand",
        expr: "smile",
        arms: "up",
        wave: Math.sin(t * 5) * 0.35,
      });
      break;
    }

    case "hook_forget": {
      // Shot 2: Satpam seketika berkedip & lupa total siapa Andi
      const expr = cue<Expr>(t, [[0, "smile"], [T_SERVER_FORGET, "shock"], [T_WHO_YOU + 0.3, "dazed"]]);
      const forgot = t >= T_SERVER_FORGET - LEAD;
      addP(W_GUARD, hx - 0.35, D0, hz - 1.1, {
        mode: "stand",
        expr,
        arms: forgot ? "shrug" : "up",
        headTilt: forgot ? 0.12 * Math.sin((t - T_SERVER_FORGET) * 4) : 0,
      });
      if (forgot) {
        const pu = q((t * 1.6) % 1, 24);
        out.fx.push({
          key: `fx|qmark|${pu}`, cw: 300, ch: 300, draw: (p) => fxQuestion(p, pu),
          x: hx - 0.32, y: D0 + 2.34, z: hz - 1.05, w: 0.62, h: 0.62,
        });
      }
      if (t >= T_BLINK_EYE - LEAD) {
        const su = q(((t - T_BLINK_EYE) * 1.2) % 1, 24);
        out.fx.push({
          key: `fx|stars|${su}`, cw: 300, ch: 300, draw: (p) => fxStars(p, su),
          x: hx - 0.35, y: D0 + 2.02, z: hz - 0.95, w: 0.68, h: 0.40,
        });
      }
      break;
    }

    case "ietf_2015": {
      // Shot 3: Arsitek standar 2015 memperkenalkan JSON Web Token (JWT)
      const proud = t >= T_JWT_NAME - LEAD;
      addP(W_ARCH, rx - 0.58, D0, rz - 0.25, {
        mode: "stand",
        expr: proud ? "grin" : "smile",
        arms: proud ? "cheer" : "point",
        wave: proud ? Math.sin(t * 5) * 0.25 : 0,
      });
      if (proud) {
        const bu = q(((t - T_JWT_NAME) * 0.9) % 1, 24);
        out.fx.push({
          key: `fx|goldseal|${bu}`, cw: 300, ch: 300, draw: (p) => fxGoldSealBurst(p, bu),
          x: rx + 0.90, y: D0 + 1.56, z: rz - 0.28, w: 0.75, h: 0.75,
        });
      }
      break;
    }

    case "hall_establish": {
      // Shot 4: Establishing Gedung Konser Raksasa, buku tamu vs ruang arsip
      addP(W_GUARD, 0.72, D0, -1.65, { mode: "stand", expr: "stern", arms: "point" });
      addP(W_CLERK, 1.35, D0, -6.15, { mode: "stand", expr: "neutral" });
      for (let k = 0; k < 4; k++) {
        const gz = 0.2 + k * 1.35;
        addP(W_GUESTS[k], (k % 2 ? 0.24 : -0.24), D0, gz, { mode: "stand", expr: "neutral" });
      }
      if (t >= T_NO_DB_BOOK - LEAD) {
        out.fx.push({
          key: `fx|redx|1`, cw: 300, ch: 300, draw: (p) => fxRedX(p, 1),
          x: BOOK_TABLE[0], y: D0 + 1.45, z: BOOK_TABLE[2] + 0.25, w: 0.72, h: 0.72,
        });
      }
      break;
    }

    case "queue_wide": {
      // Shot 5: Jutaan pengunjung mengantre di pintu masuk gedung konser
      addP(W_GUARD, 0.78, D0, -1.65, { mode: "stand", expr: "stern", arms: "up" });
      for (let k = 0; k < 7; k++) {
        const gz = -0.65 + k * 1.05;
        const gx = Math.sin(k * 1.3) * 0.32;
        addP(W_GUESTS[k], gx, D0, gz, {
          mode: "stand",
          expr: k > 2 ? "nervous" : "neutral",
          arms: k === 4 ? "shrug" : undefined,
        });
      }
      break;
    }

    case "write_book": {
      // Shot 6: Mencatat nama di buku tamu yang sama dengan pena bulu (meja tengah bersih tak terhalang)
      const writing = t >= T_WRITE_NAME - LEAD;
      addP(W_GUESTS[0], -0.46, D0, -1.32, {
        mode: "stand",
        expr: "nervous",
        arms: "hold",
        tilt: writing ? 0.14 + 0.04 * Math.sin(t * 10) : 0.08,
        look: 0.5,
      });
      out.fx.push({
        key: `fx|quill`, cw: 300, ch: 300, draw: (p) => fxQuillPen(p),
        x: -0.02 + (writing ? Math.sin(t * 14) * 0.05 : 0), y: D0 + 1.18, z: -1.42, w: 0.46, h: 0.46,
      });
      addP(W_GUARD, 0.52, D0, -1.62, { mode: "stand", expr: "stern", look: -0.6 });
      break;
    }

    case "want_drink": {
      // Shot 7: Di lobi stan minuman, Andi mau ambil minum tapi disetop Satpam
      const blocked = t >= T_TAKE_DRINK + 0.4;
      addP(W_ANDI, -2.32, D0, -6.35, {
        mode: "stand",
        expr: blocked ? "shock" : "smile",
        arms: "point",
        look: 0.6,
      });
      addP(W_GUARD, -1.72, D0, -6.38, {
        mode: "stand",
        expr: "stern",
        arms: blocked ? "up" : "point",
        look: -0.6,
      });
      if (blocked) {
        out.fx.push({
          key: `fx|redx|0.9`, cw: 300, ch: 300, draw: (p) => fxRedX(p, 0.85),
          x: -2.02, y: D0 + 1.88, z: -6.2, w: 0.42, h: 0.42,
        });
      }
      break;
    }

    case "guard_run": {
      // Shot 8: Satpam berlari lagi ke ruang arsip mengecek catatan satu per satu
      const runU = clamp01((t - 31.8) / 2.2);
      const gx = -0.55 + runU * 1.45;
      const gz = -6.2 - runU * 1.05;
      const running = runU < 0.96;
      addP(
        W_GUARD, gx, D0, gz,
        { mode: running ? "march" : "stand", phase: (t * 3.4) % 1, expr: "pained", arms: running ? undefined : "hold" },
        { stride: (t * 3.4) % 1, expr: "pained" },
        1, 0, running ? [1, -0.6] : undefined,
      );
      if (running) {
        const pu = q((t * 3) % 1, 20);
        out.fx.push({
          key: `fx|puff|${pu}`, cw: 240, ch: 240, draw: (p) => fxPuff(p, pu),
          x: gx - 0.35, y: D0 + 0.25, z: gz + 0.15, w: 0.45, h: 0.45,
        });
      }
      if (t >= T_CHECK_ONE - 0.6) {
        out.fx.push({
          key: `fx|paper|chk`, cw: 300, ch: 300, draw: (p) => fxPaperSheet(p, "#fff9db"),
          x: gx + 0.18, y: D0 + 1.25, z: gz + 0.22, w: 0.42, h: 0.42,
        });
      }
      addP(W_CLERK, 1.58, D0, -7.25, { mode: "stand", expr: "nervous", arms: "up" });
      break;
    }

    case "clerk_panic": {
      // Shot 9: Jam sibuk, petugas arsip kewalahan menumpuk berkas (di depan meja z=-5.82 bebas z-fighting)
      const panic = t >= T_CLERK_PANIC - LEAD;
      addP(W_CLERK, 1.08, D0, -5.82, {
        mode: "stand",
        expr: panic ? "dazed" : "nervous",
        arms: "up",
        wave: Math.sin(t * 5.2) * 0.26,
      });
      addP(W_GUARD, 1.88, D0, -7.25, { mode: "stand", expr: "shock", arms: "shrug" });
      if (panic) {
        const su = q(((t - T_CLERK_PANIC) * 1.2) % 1, 24);
        out.fx.push({
          key: `fx|stars|${su}`, cw: 300, ch: 300, draw: (p) => fxStars(p, su),
          x: 1.08, y: D0 + 2.08, z: -5.72, w: 0.65, h: 0.38,
        });
      }
      for (let k = 0; k < 3; k++) {
        const ph = t * 2.2 + k * 2.1;
        out.fx.push({
          key: `fx|paper|f${k}`, cw: 300, ch: 300, draw: (p) => fxPaperSheet(p),
          x: 1.66 + Math.sin(ph) * 0.14,
          y: D0 + 1.55 + k * 0.32 + Math.cos(ph * 0.9) * 0.10,
          z: -6.12 - k * 0.08,
          w: 0.34, h: 0.34, rot: Math.sin(ph) * 0.25,
        });
      }
      break;
    }

    case "queue_outside": {
      // Shot 10: Antrean padat memanjang mengular keluar gedung konser
      addP(W_GUARD, 0.75, D0, -1.65, { mode: "stand", expr: "pained", arms: "up" });
      for (let k = 0; k < 13; k++) {
        const gz = -0.8 + k * 0.78;
        const gx = Math.sin(k * 0.75) * 1.15;
        addP(W_GUESTS[k % W_GUESTS.length], gx, D0, gz, {
          mode: "stand",
          expr: k % 2 ? "stern" : "pained",
          arms: k % 3 === 0 ? "fist" : k % 3 === 1 ? "shrug" : undefined,
        });
      }
      break;
    }

    case "table_break": {
      // Shot 11: Meja buku tamu jebol patah tertimbun kertas berhamburan!
      const broken = t >= T_TABLE_BREAK - LEAD;
      addP(W_GUARD, 0.78, D0, -1.48, {
        mode: "stand",
        expr: "shock",
        arms: "up",
        tilt: broken ? 0.14 : 0,
      });
      addP(W_ANDI, -0.78, D0, -1.15, {
        mode: "stand",
        expr: broken ? "shock" : "nervous",
        arms: broken ? "up" : "shrug",
        tilt: broken ? -0.12 : 0,
      });
      if (broken) {
        const dt = t - T_TABLE_BREAK;
        const grow = smooth(dt / 0.22);
        if (dt < 0.75) {
          const bu = q(clamp01(dt / 0.75), 24);
          const bw = (0.45 + 0.85 * grow) * (1 - 0.3 * clamp01((dt - 0.4) / 0.35));
          out.fx.push({
            key: `fx|burst|${bu}`, cw: 300, ch: 300, draw: (p) => fxBurst(p, bu),
            x: BOOK_TABLE[0], y: D0 + 0.82, z: BOOK_TABLE[2] + 0.25, w: bw, h: bw,
          });
        }
        const su = q((dt * 0.8) % 1, 24);
        out.fx.push({
          key: `fx|smoke|${su}`, cw: 300, ch: 300, draw: (p) => fxSmokeCloud(p, su),
          x: BOOK_TABLE[0], y: D0 + 0.68 + Math.min(0.4, dt * 0.25), z: BOOK_TABLE[2] + 0.2,
          w: 0.35 + 0.90 * grow, h: 0.28 + 0.70 * grow, soft: true,
        });
        for (let k = 0; k < 6; k++) {
          const ang = (k / 6) * Math.PI + 0.25;
          const r = 0.20 + Math.min(1.3, dt * (0.9 + (k % 3) * 0.25));
          out.fx.push({
            key: `fx|paper|b${k}`, cw: 300, ch: 300, draw: (p) => fxPaperSheet(p),
            x: BOOK_TABLE[0] + Math.cos(ang) * r,
            y: D0 + Math.max(0.25, 0.88 + Math.sin(dt * 3.5) * 0.42 - dt * 0.35),
            z: BOOK_TABLE[2] + 0.3,
            w: 0.36 * grow, h: 0.36 * grow, rot: dt * 2.5 * (k % 2 ? 1 : -1),
          });
        }
      }
      break;
    }

    case "door_jam": {
      // Shot 12: Pintu masuk gedung konser macet total, palang darurat & satpam pingsan pusing
      addP(W_GUARD, 0.95, D0, -1.35, { mode: "fall", expr: "dazed" });
      const su = q((t * 1.3) % 1, 24);
      out.fx.push({
        key: `fx|stars|g${su}`, cw: 300, ch: 300, draw: (p) => fxStars(p, su),
        x: 0.95, y: D0 + 1.15, z: -1.25, w: 0.65, h: 0.38,
      });
      addP(W_CLERK, -0.95, D0, -1.45, { mode: "stand", expr: "pained", arms: "shrug" });
      addP(W_ANDI, -0.35, D0, 0.65, { mode: "stand", expr: "nervous", arms: "shrug" });
      addP(W_GUESTS[2], 0.48, D0, 0.85, { mode: "stand", expr: "stern", arms: "fist" });
      if (t >= T_DOOR_JAM - 0.6) {
        out.fx.push({
          key: `fx|redx|1.1`, cw: 300, ch: 300, draw: (p) => fxRedX(p, 1.05),
          x: 0, y: D0 + 1.55, z: -3.85, w: 0.95, h: 0.95,
        });
      }
      break;
    }

    case "jwt_passport": {
      // Shot 13: Untungnya JWT hadir memberi Paspor Digital Pribadi
      const gotIt = t >= T_PASSPORT - LEAD;
      addP(W_ANDI, rx - 0.72, D0, rz + 0.25, {
        mode: "stand",
        expr: gotIt ? "grin" : "relief_open",
        arms: gotIt ? "cheer" : "up",
        wave: gotIt ? Math.sin(t * 5) * 0.25 : 0,
      });
      addP(W_SRV, rx + 0.72, D0, rz + 0.22, {
        mode: "stand",
        expr: "smile",
        arms: "point",
        look: -0.5,
      });
      if (gotIt) {
        const gu = q(((t - T_PASSPORT) * 0.85) % 1, 24);
        out.fx.push({
          key: `fx|goldseal|p${gu}`, cw: 300, ch: 300, draw: (p) => fxGoldSealBurst(p, gu),
          x: rx, y: D0 + 2.15, z: rz - 0.02, w: 0.68, h: 0.68,
        });
      }
      break;
    }

    case "base64_glass": {
      // Shot 14: Sayangnya hanya Base64, transparan tembus pandang diintip kiri-kanan
      const showLens = t >= T_BASE64 - LEAD;
      addP(W_GUESTS[3], rx - 0.84, D0, rz + 0.28, {
        mode: "stand",
        expr: "grin",
        arms: "point",
        tilt: 0.14,
        look: 0.8,
      });
      addP(W_GUESTS[5], rx + 0.84, D0, rz + 0.28, {
        mode: "stand",
        expr: "whistle",
        arms: "shrug",
        tilt: -0.14,
        look: -0.8,
      });
      if (showLens) {
        out.fx.push({
          key: `fx|mag`, cw: 300, ch: 300, draw: (p) => fxMagnifier(p),
          x: rx + 0.12 * Math.sin(t * 2.5), y: D0 + 1.48, z: rz + 0.36, w: 0.72, h: 0.72, soft: true,
        });
      }
      break;
    }

    case "forehead_pin": {
      // Shot 15: Punchline komedi datar — menyimpan sandi = menulis kode rahasia di dahi sendiri
      const embarrassed = t >= T_FOREHEAD - LEAD;
      addP(W_NAIVE, rx - 0.22, D0, rz + 0.45, {
        mode: "stand",
        expr: embarrassed ? "shock" : "nervous",
        arms: embarrassed ? "up" : "shrug",
      });
      // Plester kode rahasia ditempel tepat di dahi Pengunjung Polos
      out.fx.push({
        key: `fx|forehead`, cw: 300, ch: 300, draw: (p) => fxForeheadNote(p),
        x: rx - 0.22, y: D0 + 1.76, z: rz + 0.56, w: 0.38, h: 0.26,
      });
      addP(W_GUESTS[1], rx + 0.44, D0, rz + 0.52, {
        mode: "stand",
        expr: embarrassed ? "laugh" : "grin",
        arms: "point",
        look: -0.7,
      });
      break;
    }

    case "scribble_admin": {
      // Shot 16: Pengunjung nakal mencoret status menjadi admin dengan spidol
      const scribbling = t >= T_SCRIBBLE_ADMIN - LEAD;
      addP(W_NAUGHTY, -0.22, D0, 0.85, {
        mode: "stand",
        expr: "grin",
        arms: "hold",
        wave: scribbling ? Math.sin(t * 15) * 0.3 : 0,
      });
      out.fx.push({
        key: `fx|pass_bad|${scribbling ? 1 : 0}`, cw: 300, ch: 300,
        draw: (p) => fxPassportTampered(p, scribbling),
        x: 0.16, y: D0 + 1.15, z: 1.05, w: 0.48, h: 0.48,
      });
      out.fx.push({
        key: `fx|marker`, cw: 300, ch: 300, draw: (p) => fxMarkerPen(p),
        x: 0.32 + (scribbling ? Math.sin(t * 18) * 0.08 : 0),
        y: D0 + 1.22 + (scribbling ? Math.cos(t * 18) * 0.05 : 0),
        z: 1.12, w: 0.40, h: 0.40,
      });
      break;
    }

    case "crypto_stamp": {
      // Shot 17: Mesin Stempel Kriptografi Emas Server mencap ujung paspor
      const stamped = t >= T_SERVER_STAMP + 0.20;
      addP(W_SRV, rx - 0.72, D0, rz - 0.15, {
        mode: "stand",
        expr: stamped ? "grin" : "stern",
        arms: stamped ? "cheer" : "fist",
      });
      addP(W_ANDI, rx + 0.72, D0, rz - 0.12, {
        mode: "stand",
        expr: stamped ? "grin" : "smile",
        arms: stamped ? "up" : undefined,
        look: -0.6,
      });
      if (stamped) {
        const dt = t - (T_SERVER_STAMP + 0.20);
        if (dt < 0.55) {
          const bu = q(clamp01(dt / 0.55), 24);
          out.fx.push({
            key: `fx|burst|st${bu}`, cw: 300, ch: 300, draw: (p) => fxBurst(p, bu),
            x: rx, y: D0 + 1.20, z: rz + 0.18, w: 0.95, h: 0.95,
          });
        }
        if (t >= T_CRYPTO_SEAL - LEAD) {
          const gu = q(((t - T_CRYPTO_SEAL) * 1.1) % 1, 24);
          out.fx.push({
            key: `fx|goldseal|st${gu}`, cw: 300, ch: 300, draw: (p) => fxGoldSealBurst(p, gu),
            x: rx, y: D0 + 1.32, z: rz + 0.22, w: 0.78, h: 0.78,
          });
        }
      }
      break;
    }

    case "hand_fake": {
      // Shot 18: Orang iseng menyodorkan paspor yang sudah diubah satu huruf ke gerbang Satpam
      addP(W_NAUGHTY, -0.42, D0, -0.68, {
        mode: "stand",
        expr: "whistle",
        arms: "hold",
        look: 0.6,
      });
      out.fx.push({
        key: `fx|pass_bad|1`, cw: 300, ch: 300, draw: (p) => fxPassportTampered(p, true),
        x: -0.05, y: D0 + 1.18, z: -0.82, w: 0.46, h: 0.46,
      });
      addP(W_GUARD, 0.46, D0, -1.25, {
        mode: "stand",
        expr: "stern",
        arms: "hold",
        look: -0.6,
      });
      break;
    }

    case "alarm_kick": {
      // Shot 19: Hitungan segel matematis berantakan & Satpam mengusirnya keluar!
      const alarm = t >= T_MATH_BROKEN - LEAD;
      const kicked = t >= T_KICK_OUT - LEAD;
      const ku = kicked ? smooth((t - T_KICK_OUT) / 0.85) : 0;
      const nx = -0.38 - ku * 0.56;
      const ny = D0 + Math.sin(ku * Math.PI) * 0.45;
      const nz = -0.68 + ku * 1.45;
      addP(
        W_NAUGHTY, nx, ny, nz,
        {
          mode: kicked ? "fall" : "stand",
          expr: kicked ? "pained" : alarm ? "shock" : "grin",
          arms: alarm ? "up" : "hold",
        },
        {}, 1, kicked ? -0.42 * ku : 0,
      );
      addP(W_GUARD, 0.42, D0, -1.18, {
        mode: "stand",
        expr: "stern",
        arms: kicked ? "point" : alarm ? "fist" : "hold",
        look: -0.7,
      });
      if (alarm) {
        out.fx.push({
          key: `fx|redx|al`, cw: 300, ch: 300, draw: (p) => fxRedX(p, 1.0),
          x: 0.0, y: D0 + 1.95, z: -1.15, w: 0.78, h: 0.78,
        });
      }
      if (kicked) {
        const pu = q(clamp01((t - T_KICK_OUT) / 0.65), 24);
        out.fx.push({
          key: `fx|puff|k${pu}`, cw: 240, ch: 240, draw: (p) => fxPuff(p, pu),
          x: -0.35, y: D0 + 0.95, z: -0.55, w: 0.75, h: 0.75,
        });
        const su = q(((t - T_KICK_OUT) * 1.6) % 1, 24);
        out.fx.push({
          key: `fx|stars|k${su}`, cw: 300, ch: 300, draw: (p) => fxStars(p, su),
          x: nx, y: ny + 1.22, z: nz + 0.1, w: 0.65, h: 0.38,
        });
      }
      break;
    }

    case "world_servers": {
      // Shot 20 (Golden): 3 gerbang server mandiri memeriksa pengunjung dengan lancar
      const gates: [number, Who][] = [[-2.95, W_GUARD2], [0.0, W_GUARD], [2.95, W_GUARD3]];
      gates.forEach(([gx, gw], idx) => {
        addP(gw, gx + 0.65, D0, -1.55, { mode: "stand", expr: "smile", arms: "up" }, {}, 0.92);
        out.fx.push({
          key: `fx|gchk|${idx}`, cw: 300, ch: 300, draw: (p) => fxGreenCheck(p, 0.95),
          x: gx, y: D0 + 2.85, z: -1.35, w: 0.68, h: 0.68,
        });
        for (let row = 0; row < 3; row++) {
          const walkZ = 2.6 - row * 1.45 - ((t - 85.3) * 0.55) % 1.2;
          const who = idx === 1 && row === 1 ? W_ANDI : W_GUESTS[(idx * 3 + row) % W_GUESTS.length];
          addP(who, gx - 0.15, D0, walkZ, {
            mode: "stroll", phase: (t * 1.8 + row * 0.3) % 1, expr: "smile", arms: "hold",
          }, {}, 0.92);
        }
      });
      break;
    }

    case "archive_chill": {
      // Shot 21 (Golden): Petugas arsip duduk santai minum teh di samping telepon diam
      addP(W_CLERK, ARCHIVE_DESK[0] + 0.18, D0 + 0.36, ARCHIVE_DESK[2] - 0.52, {
        mode: "sit",
        expr: "relief",
        arms: "up",
      });
      const stu = q((t * 0.9) % 1, 24);
      out.fx.push({
        key: `fx|steam|${stu}`, cw: 300, ch: 300, draw: (p) => fxSteam(p, stu),
        x: ARCHIVE_DESK[0] + 0.32, y: D0 + 1.26, z: ARCHIVE_DESK[2] + 0.14, w: 0.38, h: 0.44, soft: true,
      });
      break;
    }

    case "smooth_open": {
      // Shot 22 (Golden): Aplikasi Andi terbuka mulus tanpa mengetik ulang kata sandi
      const u = clamp01((t - 94.5) / 5.8);
      const az = 2.1 - u * 1.35;
      const green = t >= T_SMOOTH_APP - LEAD;
      addP(W_ANDI, -0.22, D0, az, {
        mode: "stroll",
        phase: (t * 1.7) % 1,
        expr: green ? "grin" : "smile",
        arms: "hold",
      });
      out.fx.push({
        key: `fx|phone|${green ? 1 : 0}`, cw: 300, ch: 300, draw: (p) => fxPhone(p, green),
        x: 0.12, y: D0 + 1.15, z: az + 0.22, w: 0.44, h: 0.44,
      });
      if (green) {
        out.fx.push({
          key: `fx|gchk|sm`, cw: 300, ch: 300, draw: (p) => fxGreenCheck(p, 0.9),
          x: 0.12, y: D0 + 1.65, z: az + 0.24, w: 0.46, h: 0.46,
        });
      }
      addP(W_GUARD, 0.62, D0, -1.35, { mode: "stand", expr: "smile", arms: "up" });
      break;
    }

    case "finale_wave": {
      // Shot 23 (Golden): Melambaikan paspor digital bersegel rahasia kepada satpam yang sangat pelupa!
      const waving = t >= T_WAVE_PASSPORT - LEAD;
      const forgetAgain = t >= T_VERY_FORGET - LEAD;
      addP(W_ANDI, -0.36, D0, 0.45, {
        mode: "stand",
        expr: "grin",
        arms: waving ? "cheer" : "hold",
        wave: waving ? Math.sin(t * 6) * 0.35 : 0,
      });
      const glow = waving ? 0.5 + 0.5 * Math.sin(t * 6) : 0;
      out.fx.push({
        key: `fx|pass_good|${q(glow, 12)}`, cw: 300, ch: 300, draw: (p) => fxPassportCard(p, glow),
        x: 0.04, y: D0 + 1.38 + (waving ? Math.sin(t * 6) * 0.06 : 0), z: 0.62, w: 0.52, h: 0.52,
      });
      addP(W_GUARD, 0.45, D0, -1.15, {
        mode: "stand",
        expr: forgetAgain ? "dazed" : "smile",
        arms: forgetAgain ? "shrug" : "up",
        headTilt: forgetAgain ? 0.10 : 0,
      });
      if (forgetAgain) {
        const pu = q((t * 1.8) % 1, 24);
        out.fx.push({
          key: `fx|qmark|fin${pu}`, cw: 300, ch: 300, draw: (p) => fxQuestion(p, pu),
          x: 0.48, y: D0 + 2.42, z: -1.08, w: 0.64, h: 0.64,
        });
      }
      break;
    }
  }
  return out;
};
