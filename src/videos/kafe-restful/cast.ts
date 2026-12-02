// Penempatan tokoh dan efek 2D untuk "Kafe Restful":
// pool kanvas bersama, kartu tokoh berbayang dua nada (cardShade), bayangan kontak lembut, dan efek komik tanpa teks
// (tanda tanya '?', hati retak, kantuk Zzz, diagram stateless, catatan terbang, efek puff penggandaan 1 -> 1.000).
import * as THREE from "three";
import {
  Pen, bodyFront, bodySide, INK, SKINS, fxBurst, fxPuff, fxStars, fxCreak, fxShadow, fxContact,
  Outfit, Expr, FrontOpts, SideOpts,
} from "../../engine/toon";
import {
  FPS, D0, SHOTS, V3, smooth, clamp01,
  HOOK_TABLE, BUDI_TABLE, NEIGHBOR_TABLE, DEMO_AT,
  T_HOOK_TURN, T_HOOK_BLANK, T_BUDI_ARRIVE, T_ORDER_ONE, T_WAITER_NOD, T_WAITER_TURN, T_STARE,
  T_SLEEPY, T_HEARTBREAK, T_NAME_CARD, T_TABLE_MARKER, T_RECEIPT, T_RETURN_COFFEE, T_ASK_AGAIN,
  T_KESAL, T_AKTA, T_STRAW, T_LAUGH, T_STATELESS, T_TOSS_NOTE, T_PACKETS, T_ONE_WAITER, T_THOUSAND,
  T_DELIVER_FIN, T_SHOW_RECEIPT,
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

// ---------------- placements ----------------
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
const q = (v: number, n = 120) => Math.round(v * n) / n;
const tier = (d: number): [number, number, number] =>
  d < 3.2 ? [1800, 3000, 3.0] : d < 6.5 ? [1080, 1800, 1.8] : d < 16 ? [480, 800, 0.8] : d < 45 ? [240, 400, 0.4] : [150, 250, 0.25];

// ---------------- pakaian tokoh ----------------
const BUDI: Outfit = {
  jacket: "#2f6fb5", pants: "#343b4d", boots: "#3a2a22", hat: "hair", hair: "#2a201a", skin: SKINS[1],
};
const WAITER: Outfit = {
  jacket: "#8c3b4a", pants: "#2b2e3b", boots: INK, hat: "hair", hair: "#2e2420", apron: "#f7f3ea", bowtie: "#d94545", skin: SKINS[0],
};
const HOOK_DINER: Outfit = {
  jacket: "#5d7a3a", pants: "#3b3f52", boots: "#4a3426", hat: "beanie", cap: "#e08a2c", skin: SKINS[2],
};
const GUEST_COATS = ["#e07a2c", "#7b5ac9", "#3f8f7a", "#d25a6a", "#4f84b8", "#c9963b", "#6aa05a", "#a85a8c"];
const GUEST = (v: number): Outfit => {
  const o: Outfit = {
    jacket: GUEST_COATS[v % GUEST_COATS.length],
    pants: v % 2 ? "#3b3f52" : "#4a403a",
    boots: "#3a2a22",
    skin: SKINS[v % 4],
  };
  if (v % 3 === 0) return { ...o, hat: "cap", cap: ["#2f6fb5", "#e2453c", "#e8bc4c"][v % 3] };
  if (v % 4 === 1) return { ...o, hat: "hair", hair: ["#5a3b2a", "#2a201a", "#b88a3a"][v % 3], dress: ["#5a8fc2", "#e85d75"][v % 2] };
  return { ...o, hat: "hair", hair: ["#3b2820", "#6a482c", "#2a201a"][v % 3] };
};
const GUESTS = Array.from({ length: 12 }, (_, v) => GUEST(v));

// ---------------- cahaya kartu & kedip ----------------
const SUN = new THREE.Vector3(0.5, 0.75, -0.4).normalize();
const tmp = new THREE.Vector3();
let LNAME: "day" | "golden" = "day";
const sunOf = (root: THREE.Object3D) => {
  let s: THREE.DirectionalLight | null = null;
  root.traverse((o) => { if (!s && o instanceof THREE.DirectionalLight && o.castShadow) s = o; });
  return s as THREE.DirectionalLight | null;
};
const findSun = (cam: CamInfo, out: THREE.Vector3) => {
  if (cam.sun) return out.copy(cam.sun).normalize();
  let best: THREE.DirectionalLight | null = null, err = Infinity;
  for (const r of ROOTS) {
    if (!r.parent) continue;
    const s = sunOf(r);
    if (!s) continue;
    const d = tmp.copy(s.target.position).sub(cam.pos), e = Math.abs(d.dot(cam.right)) / (d.length() || 1);
    if (e < err) { err = e; best = s; }
  }
  return best ? out.copy(best.position).sub(best.target.position).normalize() : out;
};
const light2D = (cam: CamInfo, mirror: boolean) => {
  const sx = SUN.dot(cam.right) * (mirror ? -1 : 1), sy = -SUN.y;
  return Math.round(Math.atan2(sy, sx) / (Math.PI / 4)) * (Math.PI / 4);
};
const viewOf = (cam: CamInfo, x: number, z: number, dx: number, dz: number) => {
  const tx = cam.pos.x - x, tz = cam.pos.z - z, tl = Math.hypot(tx, tz) || 1;
  const c = (tx * dx + tz * dz) / tl;
  return { side: Math.abs(c) < 0.57, mirror: dx * cam.right.x + dz * cam.right.z < 0, fs: Math.round(Math.sqrt(Math.max(0, 1 - c * c)) * 20) / 20 };
};

const LEAD = 2 / FPS;
const LID = [0.5, 1, 1, 0.5];
const lidAt = (t: number, i: number) => {
  const f = Math.round(t * FPS);
  let s = Math.round(-60 * hh(i, 9));
  for (let n = 0; s <= f && n < 400; n++) {
    const k = f - s;
    if (k >= 0 && k < 4) return LID[k];
    s += Math.round(15 + 54 * hh(i * 31 + n, 13));
  }
  return 0;
};
const fkey = (o: object) => JSON.stringify(o, (_k, v) => (typeof v === "number" ? q(v) : v));
const cue = <T,>(t: number, list: [number, T][]): T => { let e = list[0][1]; for (const [ts, x] of list) if (t >= ts - LEAD) e = x; return e; };

type Who = { i: number; o: Outfit; okey: string };
const person = (cam: CamInfo, who: Who, x: number, y: number, z: number, view: { side: boolean; mirror: boolean }, fo: FrontOpts, so: SideOpts, scale = 1, roll = 0): Place => {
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

// ---------------- efek komik tanpa teks ----------------
/** tanda tanya bingung dalam gelembung putih (tanpa teks huruf) */
const fxQuestion = (p: Pen, pulse = 0) => {
  const s = 1 + 0.08 * Math.sin(pulse * Math.PI * 2);
  p.g.save();
  p.g.translate(150, 150); p.g.scale(s, s); p.g.translate(-150, -150);
  p.ell(150, 140, 108, 104, "#ffffff", 11);
  p.poly([[118, 226], [154, 232], [116, 278]], "#ffffff", 10);
  // lengkung tanda tanya tebal + titik
  p.arc(150, 114, 34, 34, 200, 390, 20, "#d43838");
  p.stroke([[184, 114], [150, 146], [150, 166]], 20, "#d43838");
  p.dot(150, 198, 12, "#d43838");
  p.g.restore();
};

/** hati merah retak untuk momen "patah hati" */
const fxBrokenHeart = (p: Pen, t: number) => {
  const g = p.g, sep = 14 * smooth(t);
  for (const side of [-1, 1]) {
    g.save();
    g.translate(side * sep, side * 4 * t);
    g.rotate(side * 0.14 * t);
    p.poly([
      [150, 240],
      [150 + side * 76, 172],
      [150 + side * 90, 110],
      [150 + side * 48, 72],
      [150 + side * 8, 104],
      [150, 134],
      [150 - side * 8, 166],
      [150 + side * 6, 196],
    ], "#e85d75", 10);
    g.restore();
  }
};

/** gelembung kantuk untuk "kurang tidur" (ikon bulan sabit + mata terpejam, tanpa huruf Z) */
const fxSleepy = (p: Pen, t: number) => {
  const dy = 8 * Math.sin(t * Math.PI * 2);
  p.ell(150, 140 + dy, 96, 86, "#f7f3ea", 10);
  p.ell(155, 136 + dy, 40, 40, "#f2c14e", 8);
  p.ell(174, 126 + dy, 32, 34, "#f7f3ea", 0);
  for (const [bx, by, r] of [[86, 224, 16], [62, 256, 10]] as const) p.ell(bx, by, r, r, "#f7f3ea", 7);
};

/** uap kesal di atas kepala Budi */
const fxSteam = (p: Pen, t: number) => {
  const a = 0.85 * Math.sin(Math.min(1, t) * Math.PI);
  for (const side of [-1, 1]) {
    p.ell(150 + side * (40 + 40 * t), 190 - 110 * t, 36, 28, `rgba(255,140,110,${a.toFixed(2)})`, 8);
  }
};

/** papan diagram stateless di Shot 13: pikiran kosong bersih (tanpa memori) -> kartu paket request lengkap */
const fxStatelessBoard = (p: Pen, t: number) => {
  p.poly([[30, 30], [670, 30], [670, 390], [30, 390]], "#fdf6e4", 12);
  // kiri: siluet kepala & gelembung kosong bersih dengan centang hijau (tidak menyimpan catatan)
  p.ell(175, 195, 92, 84, "#e6f2fa", 9);
  p.stroke([[135, 200], [165, 232], [225, 158]], 18, "#2f8f4e");
  // panah alir di tengah
  const pulse = 1 + 0.08 * Math.sin(t * Math.PI * 4);
  p.stroke([[288, 198], [378, 198]], 16 * pulse, "#2f6fb5");
  p.poly([[368, 172], [412, 198], [368, 224]], "#2f6fb5", 8);
  // kanan: paket lengkap (kartu biru + ikon cangkir kopi bertangkai + 3 titik meja + koin emas)
  p.poly([[432, 92], [638, 92], [638, 315], [432, 315]], "#ffffff", 9);
  p.poly([[432, 92], [638, 92], [638, 140], [432, 140]], "#2f6fb5", 8);
  // ikon cangkir kopi + pegangan
  p.poly([[468, 175], [516, 175], [510, 228], [474, 228]], "#f7f3ea", 6);
  p.ell(492, 175, 24, 7, "#8c542e", 5);
  p.arc(518, 200, 12, 14, -90, 90, 6, INK);
  // koin pembayaran + centang
  p.ell(582, 202, 26, 26, "#f2c445", 7);
  p.stroke([[570, 202], [580, 212], [596, 192]], 6, "#2f8f4e");
  // 3 titik nomor meja
  for (let i = 0; i < 3; i++) p.dot(498 + i * 36, 276, 9, INK);
};

/** catatan kertas yang dilempar menjauh di Shot 14 */
const fxNotepad = (p: Pen) => {
  p.poly([[40, 30], [220, 30], [220, 250], [40, 250]], "#f7e6a3", 10);
  p.poly([[40, 30], [220, 30], [220, 72], [40, 72]], "#8c3b4a", 9);
  for (const y of [112, 148, 184, 218]) p.stroke([[68, y], [190, y]], 8, "#4a4452");
};

// ---------------- adegan per shot ----------------
const stageHook = (t: number, cam: CamInfo, out: Stage) => {
  const [hx, hy, hz] = HOOK_TABLE;
  // tamu restoran duduk/berdiri di kiri meja
  const dExpr = cue<Expr>(t, [[0, "smile"], [3.0, "neutral"], [T_HOOK_BLANK, "shock"]]);
  out.places.push(person(cam, { i: 11, o: HOOK_DINER, okey: "hdiner" }, hx - 1.05, hy, hz + 0.1, front, {
    mode: "stand", expr: dExpr, look: 1, facing: 1, blink: lidAt(t, 11),
    arms: t >= T_HOOK_BLANK ? "shrug" : undefined,
  }, {}));
  blob(out, hx - 1.05, hy, hz + 0.1);

  // pelayan restoran: mengangguk (0..4.5s), berbalik & melangkah ke dapur (4.68..5.18s), menatap lupa (5.28..6.07s)
  const walkU = smooth((t - T_HOOK_TURN) / 0.55);
  const wx = hx + 1.05 - walkU * 0.6;
  const wz = hz + 0.1 - walkU * 2.1;
  const walking = t >= T_HOOK_TURN && t < T_HOOK_BLANK;
  if (walking) {
    const view = viewOf(cam, wx, wz, -0.6, -2.1);
    const phase = q((t * 2.2) % 1, 40);
    out.places.push(person(cam, { i: 20, o: WAITER, okey: "waiter" }, wx, hy, wz, view, {
      mode: "march", phase, expr: "neutral", blink: 0,
    }, { mode: "march", phase, expr: "neutral", stride: 1.0 }));
  } else {
    const wExpr = cue<Expr>(t, [[0, "grin"], [T_HOOK_BLANK, "dazed"]]);
    out.places.push(person(cam, { i: 20, o: WAITER, okey: "waiter" }, wx, hy, wz, front, {
      mode: "stand", expr: wExpr, look: t >= T_HOOK_BLANK ? 0 : -1, facing: -1, blink: lidAt(t, 20),
      arms: t >= T_HOOK_BLANK ? "shrug" : undefined,
      prop: t < T_HOOK_TURN ? "notepad" : null,
    }, {}));
  }
  blob(out, wx, hy, wz);
  if (t >= T_HOOK_BLANK) {
    out.fx.push({ key: `q${q(t % 1, 15)}`, cw: 300, ch: 300, draw: (p) => fxQuestion(p, (t * 2) % 1), x: wx + 0.35, y: hy + 2.35, z: wz, w: 0.65, h: 0.65 });
    out.fx.push({ key: `stars${q((t * 0.9) % 1, 24)}`, cw: 420, ch: 210, draw: (p) => fxStars(p, q((t * 0.9) % 1, 24)), x: wx, y: hy + 2.15, z: wz, w: 0.72, h: 0.36 });
  }
};

const bgPatrons = (t: number, cam: CamInfo, out: Stage) => {
  // pelanggan latar di teras kafe & meja sebelah
  const spots: [number, number, number][] = [
    [-5.6 - 0.85, -1.6, 0], [-5.6 + 0.85, -1.6, 1],
    [6.2 - 0.85, -3.2, 2], [6.2 + 0.85, -3.2, 3],
  ];
  spots.forEach(([x, z, k]) => {
    out.places.push(person(cam, { i: 80 + k, o: GUESTS[k], okey: `g${k}` }, x, D0, z, front, {
      mode: "stand", expr: k % 2 ? "smile" : "grin", prop: k % 2 === 0 ? "cup" : null, look: k % 2 ? -1 : 1, blink: lidAt(t, 80 + k),
    }, {}));
    blob(out, x, D0, z);
  });
};

const stageArrival = (t: number, cam: CamInfo, out: Stage) => {
  bgPatrons(t, cam, out);
  // pelayan berdiri sigap di meja Budi menyambut
  out.places.push(person(cam, { i: 20, o: WAITER, okey: "waiter" }, BUDI_TABLE[0] + 1.15, D0, BUDI_TABLE[2], front, {
    mode: "stand", expr: "grin", look: -1, facing: -1, blink: lidAt(t, 20), prop: "notepad",
  }, {}));
  blob(out, BUDI_TABLE[0] + 1.15, D0, BUDI_TABLE[2]);

  // Budi berjalan ceria masuk dari sisi kiri ke meja
  const walkU = smooth((t - T_BUDI_ARRIVE) / 2.6);
  const bx = -5.4 + walkU * (BUDI_TABLE[0] - 1.15 - (-5.4));
  const bz = 1.4 + walkU * (BUDI_TABLE[2] - 1.4);
  if (walkU > 0.02 && walkU < 0.98) {
    const view = viewOf(cam, bx, bz, 4.25, -1.2);
    const phase = q((t * 2.4) % 1, 40);
    out.places.push(person(cam, { i: 1, o: BUDI, okey: "budi" }, bx, D0, bz, view, {
      mode: "march", phase, expr: "grin", blink: 0,
    }, { mode: "march", phase, expr: "grin", stride: 1.1 * view.fs }));
  } else {
    out.places.push(person(cam, { i: 1, o: BUDI, okey: "budi" }, bx, D0, bz, front, {
      mode: "stand", expr: "grin", look: 1, facing: 1, blink: lidAt(t, 1),
    }, {}));
  }
  blob(out, bx, D0, bz);
};

const stageOrder1 = (t: number, cam: CamInfo, out: Stage) => {
  bgPatrons(t, cam, out);
  const bx = BUDI_TABLE[0] - 1.15, wx = BUDI_TABLE[0] + 1.15, z = BUDI_TABLE[2];
  out.places.push(person(cam, { i: 1, o: BUDI, okey: "budi" }, bx, D0, z, front, {
    mode: "stand", expr: "grin", look: 1, facing: 1, blink: lidAt(t, 1),
    prop: t >= T_ORDER_ONE - LEAD ? "one" : null,
  }, {}));
  blob(out, bx, D0, z);
  out.places.push(person(cam, { i: 20, o: WAITER, okey: "waiter" }, wx, D0, z, front, {
    mode: "stand", expr: "smile", look: -1, facing: -1, blink: lidAt(t, 20), prop: "notepad",
  }, {}));
  blob(out, wx, D0, z);
};

const stageForget1 = (id: number, t: number, cam: CamInfo, out: Stage) => {
  bgPatrons(t, cam, out);
  const bx = BUDI_TABLE[0] - 1.15, bz = BUDI_TABLE[2];
  const bExpr = cue<Expr>(t, [[0, "smile"], [T_STARE, "nervous"], [18.0, "shock"]]);
  out.places.push(person(cam, { i: 1, o: BUDI, okey: "budi" }, bx, D0, bz, front, {
    mode: "stand", expr: bExpr, look: 1, facing: 1, blink: lidAt(t, 1),
  }, {}));
  blob(out, bx, D0, bz);

  // Pelayan mengangguk ramah -> berbalik dua langkah -> menatap Budi seperti orang asing
  const walkU = smooth((t - T_WAITER_TURN) / 1.1);
  const wx = BUDI_TABLE[0] + 1.15 + walkU * 1.25;
  const wz = bz - walkU * 2.0;
  const walking = id === 5 && t >= T_WAITER_TURN && t < T_STARE - 0.1;
  const nod = t >= T_WAITER_NOD && t < T_WAITER_TURN ? 8 * Math.sin((t - T_WAITER_NOD) * Math.PI * 3.5) : 0;
  if (walking) {
    const view = viewOf(cam, wx, wz, 1.25, -2.0);
    const phase = q((t * 2.2) % 1, 40);
    out.places.push(person(cam, { i: 20, o: WAITER, okey: "waiter" }, wx, D0, wz, view, {
      mode: "march", phase, expr: "smile", blink: 0,
    }, { mode: "march", phase, expr: "smile", stride: 1.0 }));
  } else {
    const wExpr = cue<Expr>(t, [[0, "smile_closed"], [T_STARE, "neutral"]]);
    out.places.push(person(cam, { i: 20, o: WAITER, okey: "waiter" }, wx, D0, wz, front, {
      mode: "stand", expr: wExpr, look: t >= T_STARE ? -1 : -1, facing: -1, headTilt: nod,
      blink: lidAt(t, 20), prop: t < T_STARE ? "notepad" : null,
    }, {}));
  }
  blob(out, wx, D0, wz);
  if (id === 6 && t >= T_STARE) {
    out.fx.push({ key: `q${q(t % 1, 15)}`, cw: 300, ch: 300, draw: (p) => fxQuestion(p, (t * 2) % 1), x: wx + 0.48, y: D0 + 1.98, z: wz, w: 0.62, h: 0.62 });
  }
};

const stageExcuses = (t: number, cam: CamInfo, out: Stage) => {
  const bx = BUDI_TABLE[0] - 1.15, bz = BUDI_TABLE[2], wx = 2.4, wz = -1.8;
  out.places.push(person(cam, { i: 1, o: BUDI, okey: "budi" }, bx, D0, bz, front, {
    mode: "stand", expr: "nervous", look: 1, facing: 1, headTilt: -8, blink: lidAt(t, 1),
  }, {}));
  blob(out, bx, D0, bz);

  const wExpr = cue<Expr>(t, [[0, "neutral"], [T_SLEEPY, "dazed"], [T_HEARTBREAK, "pained"]]);
  out.places.push(person(cam, { i: 20, o: WAITER, okey: "waiter" }, wx, D0, wz, front, {
    mode: "stand", expr: wExpr, arms: t >= T_HEARTBREAK ? "hold" : undefined, headTilt: t >= T_SLEEPY ? 10 : 0, blink: lidAt(t, 20),
  }, {}));
  blob(out, wx, D0, wz);
  if (t >= T_SLEEPY && t < T_HEARTBREAK) {
    out.fx.push({ key: `slp${q((t * 1.5) % 1, 20)}`, cw: 300, ch: 300, draw: (p) => fxSleepy(p, (t * 1.5) % 1), x: wx + 0.56, y: D0 + 1.96, z: wz, w: 0.64, h: 0.64 });
  }
  if (t >= T_HEARTBREAK) {
    const u = clamp01((t - T_HEARTBREAK) / 0.7);
    out.fx.push({ key: `hb${q(u, 20)}`, cw: 300, ch: 300, draw: (p) => fxBrokenHeart(p, q(u, 20)), x: wx + 0.56, y: D0 + 1.92, z: wz, w: 0.66, h: 0.66 });
  }
};

const stageRepeat = (t: number, cam: CamInfo, out: Stage) => {
  bgPatrons(t, cam, out);
  const bx = BUDI_TABLE[0] - 1.15, wx = BUDI_TABLE[0] + 1.15, z = BUDI_TABLE[2];
  const bArms = cue<FrontOpts["arms"] | undefined>(t, [[0, "point"], [T_NAME_CARD, "hold"], [T_RECEIPT, "point"]]);
  out.places.push(person(cam, { i: 1, o: BUDI, okey: "budi" }, bx, D0, z, front, {
    mode: "stand", expr: "stern", look: 1, facing: 1, arms: bArms, blink: lidAt(t, 1),
    prop: t >= T_RECEIPT ? "receipt" : null,
  }, {}));
  blob(out, bx, D0, z);
  out.places.push(person(cam, { i: 20, o: WAITER, okey: "waiter" }, wx, D0, z, front, {
    mode: "stand", expr: t >= T_TABLE_MARKER ? "smile_closed" : "smile", look: -1, facing: -1, blink: lidAt(t, 20), prop: "notepad",
  }, {}));
  blob(out, wx, D0, z);
};

const stageDeliver = (id: number, t: number, cam: CamInfo, out: Stage) => {
  bgPatrons(t, cam, out);
  const bx = BUDI_TABLE[0] - 1.15, bz = BUDI_TABLE[2];
  const bExpr = cue<Expr>(t, [[0, "smile"], [T_ASK_AGAIN, "shock"]]);
  out.places.push(person(cam, { i: 1, o: BUDI, okey: "budi" }, bx, D0, bz, front, {
    mode: "stand", expr: bExpr, look: 1, facing: 1, blink: lidAt(t, 1),
    arms: t >= T_ASK_AGAIN + 0.4 ? "up" : undefined,
  }, {}));
  blob(out, bx, D0, bz);

  if (id === 9) {
    const u = smooth((t - 28.57) / 3.25);
    const wx = 1.4 - u * 0.25, wz = -5.6 + u * 5.8;
    const view = viewOf(cam, wx, wz, -0.25, 5.8);
    const phase = q((t * 2.2) % 1, 40);
    out.places.push(person(cam, { i: 20, o: WAITER, okey: "waiter" }, wx, D0, wz, view, {
      mode: "march", phase, expr: "smile", blink: 0, prop: "tray",
    }, { mode: "march", phase, expr: "smile", stride: 1.0, prop: "tray" }));
    blob(out, wx, D0, wz);
  } else {
    const wx = BUDI_TABLE[0] + 1.15;
    out.places.push(person(cam, { i: 20, o: WAITER, okey: "waiter" }, wx, D0, bz, front, {
      mode: "stand", expr: "neutral", arms: "shrug", look: -1, facing: -1, blink: lidAt(t, 20),
    }, {}));
    blob(out, wx, D0, bz);
    if (t >= T_ASK_AGAIN) {
      out.fx.push({ key: `q${q(t % 1, 15)}`, cw: 300, ch: 300, draw: (p) => fxQuestion(p, (t * 2) % 1), x: wx + 0.48, y: D0 + 1.96, z: bz, w: 0.62, h: 0.62 });
    }
  }
};

const stageJoke = (t: number, cam: CamInfo, out: Stage) => {
  const bx = BUDI_TABLE[0] - 1.15, bz = BUDI_TABLE[2], wx = BUDI_TABLE[0] + 1.15;
  const fuming = t < T_AKTA;
  out.places.push(person(cam, { i: 1, o: BUDI, okey: "budi" }, bx, D0, bz, front, {
    mode: "stand",
    expr: fuming ? "pained" : "stern",
    arms: fuming ? "fist" : undefined,
    wave: fuming ? q(Math.sin(t * 14), 10) : undefined,
    prop: t >= T_AKTA ? "scroll_straw" : null,
    look: 1, facing: 1, blink: lidAt(t, 1),
  }, {}));
  blob(out, bx, D0, bz);
  out.places.push(person(cam, { i: 20, o: WAITER, okey: "waiter" }, wx, D0, bz, front, {
    mode: "stand", expr: t >= T_STRAW ? "nervous" : "neutral", look: -1, facing: -1, blink: lidAt(t, 20),
  }, {}));
  blob(out, wx, D0, bz);
  if (t >= T_KESAL && t < T_AKTA + 0.6) {
    const u = q(((t - T_KESAL) * 1.4) % 1, 20);
    out.fx.push({ key: `steam${u}`, cw: 300, ch: 300, draw: (p) => fxSteam(p, u), x: bx, y: D0 + 2.35, z: bz, w: 0.75, h: 0.75, soft: true });
  }
  if (t >= T_AKTA && t < T_AKTA + 0.25) {
    const u = q((t - T_AKTA) / 0.25, 10);
    out.fx.push({ key: `burst${u}`, cw: 500, ch: 500, draw: (p) => fxBurst(p, u, "#ffe08a"), x: BUDI_TABLE[0] - 0.1, y: D0 + 0.95, z: bz - 0.1, w: 0.65, h: 0.65 });
  }
};

const stageLaugh = (t: number, cam: CamInfo, out: Stage) => {
  bgPatrons(t, cam, out);
  const [nx, , nz] = NEIGHBOR_TABLE;
  const friends: [number, number, number][] = [
    [nx - 1.05, nz + 0.1, -1],
    [nx + 1.05, nz + 0.1, -1],
    [nx - 0.4, nz - 1.0, -1],
    [nx + 0.55, nz - 1.0, -1],
  ];
  friends.forEach(([x, z, look], k) => {
    const hop = t >= T_LAUGH ? Math.max(0, Math.sin(t * 9 + k * 1.4)) * 0.1 : 0;
    out.places.push(person(cam, { i: 50 + k, o: GUESTS[k + 4], okey: `fr${k}` }, x, D0 + hop, z, front, {
      mode: "stand",
      expr: t >= T_LAUGH ? (k % 2 ? "laugh" : "grin") : "grin",
      arms: t >= T_LAUGH && k === 0 ? "point" : k === 2 ? "cheer" : undefined,
      wave: q(Math.sin(t * 10 + k), 16),
      look, blink: lidAt(t, 50 + k),
    }, {}));
    blob(out, x, D0, z, 1, hop > 0.02 ? 0.6 : 1);
  });
  // Budi dan pelayan tetap ada di latar kiri saat kamera melebar
  out.places.push(person(cam, { i: 1, o: BUDI, okey: "budi" }, BUDI_TABLE[0] - 1.15, D0, BUDI_TABLE[2], front, {
    mode: "stand", expr: "pained", arms: "shrug", look: 1, blink: lidAt(t, 1),
  }, {}));
  blob(out, BUDI_TABLE[0] - 1.15, D0, BUDI_TABLE[2]);
  out.places.push(person(cam, { i: 20, o: WAITER, okey: "waiter" }, BUDI_TABLE[0] + 1.15, D0, BUDI_TABLE[2], front, {
    mode: "stand", expr: "dazed", look: -1, blink: lidAt(t, 20),
  }, {}));
  blob(out, BUDI_TABLE[0] + 1.15, D0, BUDI_TABLE[2]);
};

const stageStatelessIntro = (t: number, cam: CamInfo, out: Stage) => {
  const [dx, , dz] = DEMO_AT;
  const expr = cue<Expr>(t, [[0, "stern"], [50.8, "smile"], [T_STATELESS, "grin"]]);
  out.places.push(person(cam, { i: 20, o: WAITER, okey: "waiter" }, dx - 1.15, D0, dz, front, {
    mode: "stand", expr, arms: t >= T_STATELESS ? "point" : undefined, blink: lidAt(t, 20),
  }, {}));
  blob(out, dx - 1.15, D0, dz);

  // Panel diagram visual stateless melayang di sebelah kanan pelayan (mulai muncul saat "aturan utama stateless")
  const pop = smooth((t - 51.0) / 0.45);
  if (pop > 0.02) {
    out.fx.push({
      key: `sboard${q(t % 1, 20)}`, cw: 700, ch: 420, draw: (p) => fxStatelessBoard(p, t % 1),
      x: dx + 0.85, y: D0 + 1.55, z: dz, w: 2.1 * pop, h: 1.26 * pop,
    });
  }
};

const stageStatelessBrain = (t: number, cam: CamInfo, out: Stage) => {
  const [dx, , dz] = DEMO_AT;
  const tossed = t >= T_TOSS_NOTE;
  out.places.push(person(cam, { i: 20, o: WAITER, okey: "waiter" }, dx, D0, dz, front, {
    mode: "stand", expr: tossed ? "smile_closed" : "neutral", prop: tossed ? null : "notepad", arms: tossed ? "shrug" : undefined, blink: lidAt(t, 20),
  }, {}));
  blob(out, dx, D0, dz);
  if (tossed) {
    const u = clamp01((t - T_TOSS_NOTE) / 0.75);
    if (u < 1) {
      out.fx.push({
        key: "notepad", cw: 260, ch: 280, draw: fxNotepad,
        x: dx + 0.5 + u * 2.2, y: D0 + 1.4 + 1.2 * Math.sin(u * Math.PI) - u * 1.4, z: dz, w: 0.42, h: 0.45, rot: u * 4.5,
      });
    }
    const c = q(((t - T_TOSS_NOTE) * 1.5) % 1, 20);
    out.fx.push({ key: `creak${c}`, cw: 300, ch: 300, draw: (p) => fxCreak(p, c), x: dx, y: D0 + 2.35, z: dz, w: 0.75, h: 0.75 });
  }
};

const stageStatelessPackets = (t: number, cam: CamInfo, out: Stage) => {
  const z = 16.5;
  const xs = [-2.55, -0.85, 0.85, 2.55];
  xs.forEach((x, k) => {
    const o = k === 1 ? BUDI : GUESTS[(k + 2) % GUESTS.length];
    const okey = k === 1 ? "budi" : `gp${k}`;
    const bounce = t >= T_PACKETS ? Math.abs(Math.sin(t * 4.5 + k * 0.8)) * 0.06 : 0;
    out.places.push(person(cam, { i: 120 + k, o, okey }, x, D0 + bounce, z, front, {
      mode: "stand", expr: "grin", prop: "packet", blink: lidAt(t, 120 + k),
    }, {}));
    blob(out, x, D0, z);
  });
};

const stageMultiply = (t: number, cam: CamInfo, out: Stage) => {
  // Pelayan tunggal di tengah alun-alun (x = 0, z = 18), lalu meledak menjadi ratusan pelayan serempak!
  const cx = 0, cz = 18;
  out.places.push(person(cam, { i: 20, o: WAITER, okey: "waiter" }, cx, D0, cz, front, {
    mode: "stand", expr: "grin", prop: "tray", blink: lidAt(t, 20),
  }, {}));
  blob(out, cx, D0, cz);

  if (t >= T_ONE_WAITER) {
    // Grid 13 kolom x 10 baris = 130 pelayan identik mengisi alun-alun (berbagi 1 tekstur dari Pool!)
    const cols = 13, rows = 10;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const wx = (c - (cols - 1) / 2) * 3.1 + (r % 2 ? 1.55 : 0);
        const wz = 4 + r * 3.2;
        if (Math.hypot(wx - cx, wz - cz) < 1.8) continue;
        const dist = Math.hypot(wx - cx, wz - cz) / 26;
        const tPop = T_THOUSAND + dist * 0.85;
        if (t < tPop) continue;
        const u = clamp01((t - tPop) / 0.25);
        const sc = 0.2 + 0.8 * smooth(u);
        out.places.push(person(cam, { i: 20, o: WAITER, okey: "waiter" }, wx, D0, wz, front, {
          mode: "stand", expr: "grin", prop: "tray", blink: 0,
        }, {}, sc));
        blob(out, wx, D0, wz, sc, 0.85, false);
        if (u < 0.95 && (r + c) % 3 === 0) {
          out.fx.push({ key: `puff${q(u, 12)}`, cw: 300, ch: 300, draw: (p) => fxPuff(p, q(u, 12)), x: wx, y: D0 + 0.8, z: wz + 0.1, w: 1.3, h: 1.3, soft: true });
        }
      }
    }
  }
};

const stageBusyCafe = (t: number, cam: CamInfo, out: Stage) => {
  // Alun-alun senja emas penuh tamu dan pelayan yang melayani serempak tanpa bingung
  for (let row = 0; row < 4; row++) {
    for (let col = -3; col <= 3; col++) {
      if (row === 0 && Math.abs(col) <= 1) continue;
      const px = col * 4.4 + (row % 2 ? 1.8 : 0), pz = 5.5 + row * 5.2;
      const gi = Math.abs(row * 7 + col + 10);
      out.places.push(person(cam, { i: 200 + gi, o: GUESTS[gi % GUESTS.length], okey: `bg${gi % GUESTS.length}` }, px - 0.85, D0, pz, front, {
        mode: "stand", expr: gi % 2 ? "laugh" : "grin", prop: "receipt", look: 1, blink: lidAt(t, 200 + gi),
      }, {}));
      blob(out, px - 0.85, D0, pz);
      out.places.push(person(cam, { i: 20, o: WAITER, okey: "waiter" }, px + 0.85, D0, pz, front, {
        mode: "stand", expr: "smile_closed", prop: "tray", look: -1, blink: 0,
      }, {}));
      blob(out, px + 0.85, D0, pz);
    }
  }
  // Pelayan berjalan lincah di lorong tengah
  for (let k = 0; k < 6; k++) {
    const dir = k % 2 ? 1 : -1;
    const wx = ((t * 1.8 * dir + k * 5.2 + 30) % 24) - 12;
    const wz = 3.2 + k * 3.8;
    const view = viewOf(cam, wx, wz, dir, 0);
    const phase = q((t * 2.4 + k * 0.2) % 1, 30);
    out.places.push(person(cam, { i: 20, o: WAITER, okey: "waiter" }, wx, D0, wz, view, {
      mode: "march", phase, expr: "grin", blink: 0, prop: "tray",
    }, { mode: "march", phase, expr: "grin", stride: 1.0 * view.fs, prop: "tray" }));
  }
};

const stageFinale = (t: number, cam: CamInfo, out: Stage) => {
  bgPatrons(t, cam, out);
  const bx = BUDI_TABLE[0] - 1.15, wx = BUDI_TABLE[0] + 1.15, z = BUDI_TABLE[2];
  const served = t >= T_DELIVER_FIN;
  const showRec = t >= T_SHOW_RECEIPT;
  out.places.push(person(cam, { i: 1, o: BUDI, okey: "budi" }, bx, D0, z, front, {
    mode: "stand",
    expr: showRec ? "laugh" : served ? "grin" : "smile",
    prop: showRec ? "receipt" : null,
    look: 1, facing: 1, blink: lidAt(t, 1),
  }, {}));
  blob(out, bx, D0, z);
  out.places.push(person(cam, { i: 20, o: WAITER, okey: "waiter" }, wx, D0, z, front, {
    mode: "stand",
    expr: showRec ? "grin" : "smile_closed",
    prop: served ? null : "tray",
    arms: served ? "cheer" : undefined,
    wave: served ? q(Math.sin(t * 7), 16) : undefined,
    look: -1, facing: -1, blink: lidAt(t, 20),
  }, {}));
  blob(out, wx, D0, z);
  if (showRec && t < T_SHOW_RECEIPT + 0.5) {
    const u = q((t - T_SHOW_RECEIPT) / 0.5, 16);
    out.fx.push({ key: `burstR${u}`, cw: 500, ch: 500, draw: (p) => fxBurst(p, u, "#fff3b0"), x: bx + 0.35, y: D0 + 1.35, z: z + 0.1, w: 0.75, h: 0.75 });
  }
};

/** semua tokoh dan efek di shot `id` pada waktu t */
export const stage = (id: number, t: number, cam: CamInfo): Stage => {
  const out: Stage = { places: [], fx: [] };
  const s = SHOTS[id - 1];
  LNAME = s.light;
  findSun(cam, SUN);
  switch (s.crowd) {
    case "hook": stageHook(t, cam, out); break;
    case "arrival": stageArrival(t, cam, out); break;
    case "order1": stageOrder1(t, cam, out); break;
    case "forget1": stageForget1(id, t, cam, out); break;
    case "excuses": stageExcuses(t, cam, out); break;
    case "repeat": stageRepeat(t, cam, out); break;
    case "deliver1":
    case "deliver2": stageDeliver(id, t, cam, out); break;
    case "joke": stageJoke(t, cam, out); break;
    case "laugh": stageLaugh(t, cam, out); break;
    case "stateless_intro": stageStatelessIntro(t, cam, out); break;
    case "stateless_brain": stageStatelessBrain(t, cam, out); break;
    case "stateless_packets": stageStatelessPackets(t, cam, out); break;
    case "multiply": stageMultiply(t, cam, out); break;
    case "busy_cafe": stageBusyCafe(t, cam, out); break;
    case "finale": stageFinale(t, cam, out); break;
  }
  return out;
};
export { FPS };
