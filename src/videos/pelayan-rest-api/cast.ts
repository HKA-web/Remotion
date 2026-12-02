// Penempatan tokoh 3D Stickman dan efek komik tanpa teks untuk "Pelayan Restoran Bernama REST API":
// Riko (tamu/pengguna), Pelayan REST API, Koki Dapur, Roy Fielding, Developer, Peretas, dan kerumunan tamu.
import * as THREE from "three";
import {
  Pen, bodyFront, bodySide, INK, SKINS, fxBurst, fxPuff, fxStars, fxShadow, fxContact,
  Outfit, Expr, FrontOpts, SideOpts,
} from "../../engine/toon";
import {
  FPS, D0, V3, smooth, clamp01,
  HOOK_AT, ARCH_AT, MAIN_TABLE, SIDE_TABLE_L, SIDE_TABLE_R,
  KITCHEN_FRIDGE, KITCHEN_STOVE, KITCHEN_CASHIER,
  T_CLICK_BTN, T_TOUCH_DB, T_NO_WAITER, T_FRIDGE_OPEN, T_CHANGE_RECIPE,
  T_PRICE_ZERO, T_MESS_BOOKS, T_EXPLODE, T_UNPACK_KEY, T_PASS_ORDER,
  T_CHECK_AUTH, T_SERVE_NEAT, T_SCALE_KITCHEN, T_ORDER_APP, T_POLITE_GUEST,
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
const q = (v: number, n = 120) => Math.round(v * n) / n;
const tier = (d: number): [number, number, number] =>
  d < 3.2 ? [1800, 3000, 3.0] : d < 6.5 ? [1080, 1800, 1.8] : d < 16 ? [480, 800, 0.8] : d < 45 ? [240, 400, 0.4] : [150, 250, 0.25];

// ---------------- pakaian tokoh ----------------
const RIKO: Outfit = { jacket: "#2f6fb5", pants: "#343b4d", boots: "#3a2a22", hat: "hair", hair: "#2a201a", skin: SKINS[1] };
const WAITER: Outfit = { jacket: "#8c3b4a", pants: "#2b2e3b", boots: INK, hat: "hair", hair: "#2e2420", apron: "#f7f3ea", bowtie: "#d94545", skin: SKINS[0] };
const CHEF: Outfit = { jacket: "#f7f3ea", pants: "#3d444d", boots: INK, hat: "beanie", cap: "#ffffff", apron: "#e8e3d5", moustache: "#4a3426", skin: SKINS[2], build: "stout" };
const ROY: Outfit = { jacket: "#7a553a", pants: "#3b3f52", boots: "#3a2a22", hat: "hair", hair: "#4a3222", moustache: "#4a3222", buttons: "#e8bc4c", skin: SKINS[0] };
const DEV: Outfit = { jacket: "#3c8276", pants: "#3b3f52", boots: "#3a2a22", hat: "hair", hair: "#2a201a", skin: SKINS[1] };
const HACKER: Outfit = { jacket: "#3d3a4b", pants: "#262834", boots: INK, hat: "beanie", cap: "#2b2e3b", skin: SKINS[3] };
const MISCHIEF: Outfit = { jacket: "#e07a2c", pants: "#3b3f52", boots: "#4a3426", hat: "cap", cap: "#e2453c", skin: SKINS[2] };

const GUEST_COATS = ["#e07a2c", "#7b5ac9", "#3f8f7a", "#d25a6a", "#4f84b8", "#c9963b", "#6aa05a", "#a85a8c"];
const GUEST = (v: number): Outfit => {
  const o: Outfit = { jacket: GUEST_COATS[v % GUEST_COATS.length], pants: v % 2 ? "#3b3f52" : "#4a403a", boots: "#3a2a22", skin: SKINS[v % 4] };
  if (v % 3 === 0) return { ...o, hat: "cap", cap: ["#2f6fb5", "#e2453c", "#e8bc4c"][v % 3] };
  if (v % 4 === 1) return { ...o, hat: "hair", hair: ["#5a3b2a", "#2a201a", "#b88a3a"][v % 3], dress: ["#5a8fc2", "#e85d75"][v % 2] };
  return { ...o, hat: "hair", hair: ["#3b2820", "#6a482c", "#2a201a"][v % 3] };
};
const GUESTS = Array.from({ length: 10 }, (_, v) => GUEST(v));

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
const fxPhone = (p: Pen, glow = 1) => {
  p.poly([[90, 30], [210, 30], [210, 270], [90, 270]], "#2c3444", 10);
  p.poly([[104, 52], [196, 52], [196, 232], [104, 232]], glow > 0.5 ? "#70d6ff" : "#b8e6fa", 6);
  p.ell(150, 145, 24, 24, "#ffffff", 6);
  p.ell(150, 250, 10, 10, "#d9dde6", 0);
};
const fxPulse = (p: Pen, u: number) => {
  for (let k = 0; k < 2; k++) {
    const a = (u + k * 0.5) % 1;
    p.arc(150, 150, 40 + 95 * a, 40 + 95 * a, 0, 360, 12 * (1 - a) + 3, "#5ce1e6");
  }
};
const fxRedX = (p: Pen, s = 1) => {
  p.g.save(); p.g.translate(150, 150); p.g.scale(s, s); p.g.translate(-150, -150);
  p.ell(150, 150, 120, 120, "rgba(255,235,235,0.92)", 10);
  p.stroke([[85, 85], [215, 215]], 26, "#d42f2f");
  p.stroke([[215, 85], [85, 215]], 26, "#d42f2f");
  p.g.restore();
};
const fxQuestion = (p: Pen, pulse = 0) => {
  const s = 1 + 0.08 * Math.sin(pulse * Math.PI * 2);
  p.g.save(); p.g.translate(150, 150); p.g.scale(s, s); p.g.translate(-150, -150);
  p.ell(150, 140, 104, 100, "#ffffff", 11);
  p.poly([[118, 224], [154, 230], [116, 274]], "#ffffff", 10);
  p.arc(150, 114, 32, 32, 200, 390, 20, "#d43838");
  p.stroke([[182, 114], [150, 146], [150, 166]], 20, "#d43838");
  p.dot(150, 198, 12, "#d43838");
  p.g.restore();
};
const fxSmokeCloud = (p: Pen, t: number, dark = false) => {
  const c1 = dark ? "#686670" : "#c8c5cd";
  const c2 = dark ? "#4f4d57" : "#aba7b2";
  const dy = 20 * Math.sin(t * Math.PI * 2);
  p.ell(120, 175 + dy * 0.4, 72, 58, c2, 8);
  p.ell(210, 165 - dy * 0.4, 84, 66, c1, 8);
  p.ell(165, 115 + dy * 0.6, 86, 68, c1, 9);
  p.ell(155, 195, 92, 50, c2, 8);
};
const fxFlyPaper = (p: Pen, rot = 0) => {
  p.g.save(); p.g.translate(100, 100); p.g.rotate(rot); p.g.translate(-100, -100);
  p.poly([[35, 25], [165, 35], [155, 175], [25, 165]], "#fcf6df", 8);
  for (const y of [68, 98, 128]) p.stroke([[54, y], [136, y + 6]], 6, "#6a6470");
  p.g.restore();
};
const fxCheckBadge = (p: Pen, s = 1) => {
  p.g.save(); p.g.translate(150, 150); p.g.scale(s, s); p.g.translate(-150, -150);
  p.ell(150, 150, 112, 112, "#e5fae9", 10);
  p.stroke([[95, 155], [135, 195], [208, 108]], 24, "#248f45");
  p.g.restore();
};
const fxNoCook = (p: Pen) => {
  p.ell(150, 150, 115, 115, "#fff8ea", 10);
  // Ikon wajan sederhana
  p.ell(136, 154, 52, 36, "#4f5562", 8);
  p.stroke([[184, 154], [228, 134]], 14, "#4f5562");
  // Tanda silang merah
  p.stroke([[85, 85], [215, 215]], 18, "#d43838");
  p.stroke([[215, 85], [85, 215]], 18, "#d43838");
};
const fxMagnifier = (p: Pen) => {
  p.ell(130, 120, 62, 62, "rgba(180,235,255,0.65)", 12);
  p.stroke([[176, 166], [235, 225]], 20, "#5a3d2b");
};

// ---------------- adegan per shot ----------------
export function stage(id: number, t: number, cam: CamInfo): Stage {
  LNAME = id >= 19 ? "golden" : "day";
  findSun(cam, SUN);
  const out: Stage = { places: [], fx: [] };

  // Shot 1-2: Hook di [-26, 0, 0]
  if (id === 1 || id === 2) {
    const [hx, hy, hz] = HOOK_AT;
    if (id === 1) {
      const clickU = clamp01((t - T_CLICK_BTN) / 0.4);
      const expr = cue<Expr>(t, [[0, "smile"], [2.8, "nervous"]]);
      out.places.push(person(cam, { i: 1, o: RIKO, okey: "riko" }, hx - 0.12, hy, hz + 1.5, front, {
        mode: "stand", expr, look: 0, facing: 1, blink: lidAt(t, 1),
        arms: t >= T_CLICK_BTN ? "point" : undefined,
      }, {}));
      blob(out, hx - 0.12, hy, hz + 1.5);
      // HP bercahaya di tangan Riko + gelombang sinyal menuju pintu server
      out.fx.push({
        key: `phone_${clickU > 0 ? 1 : 0}`, cw: 300, ch: 300,
        draw: (p) => fxPhone(p, clickU > 0 ? 1 : 0.3),
        x: hx + 0.35, y: hy + 1.48, z: hz + 1.65, w: 0.45, h: 0.45,
      });
      if (t >= T_CLICK_BTN) {
        const pu = (t - T_CLICK_BTN) * 1.4;
        out.fx.push({
          key: `pulse_${q(pu % 1, 18)}`, cw: 300, ch: 300, soft: true,
          draw: (p) => fxPulse(p, pu % 1),
          x: hx + 0.35, y: hy + 1.58, z: hz + 1.1 - clamp01(pu / 2) * 2.4, w: 0.85, h: 0.85,
        });
      }
    } else {
      // Shot 2: Riko menggapai pintu server, tapi pintu membanting & tanda X merah muncul
      const hit = t >= T_TOUCH_DB;
      out.places.push(person(cam, { i: 1, o: RIKO, okey: "riko" }, hx - 0.05, hy, hz - 0.5, front, {
        mode: "stand", expr: hit ? "shock" : "nervous", look: 0, facing: 1, blink: lidAt(t, 1),
        arms: hit ? "shrug" : "up",
      }, {}));
      blob(out, hx - 0.05, hy, hz - 0.5);
      if (hit) {
        const pop = Math.min(1, (t - T_TOUCH_DB) / 0.18);
        out.fx.push({
          key: `redx_${q(pop, 12)}`, cw: 300, ch: 300, soft: true,
          draw: (p) => fxRedX(p, 0.7 + 0.35 * pop),
          x: hx, y: hy + 2.2, z: hz - 1.5, w: 1.0, h: 1.0,
        });
      }
    }
    return out;
  }

  // Shot 3: Roy Fielding di ARCH_AT
  if (id === 3) {
    const [ax, ay, az] = ARCH_AT;
    out.places.push(person(cam, { i: 2, o: ROY, okey: "roy" }, ax - 0.15, ay, az + 0.6, front, {
      mode: "stand", expr: cue<Expr>(t, [[0, "smile"], [9.5, "stern"]]),
      look: 0, facing: 1, blink: lidAt(t, 2),
      arms: t >= 9.6 ? "point" : undefined,
      prop: t < 9.6 ? "receipt" : null,
    }, {}));
    blob(out, ax - 0.15, ay, az + 0.6);
    return out;
  }

  // Shot 12-13: Zona Arsitektur (Aturan Modern vs Kunci Bocor)
  if (id === 12 || id === 13) {
    const [ax, ay, az] = ARCH_AT;
    if (id === 12) {
      // Kiri dinding kaca: Riko ramah; Kanan: Pelayan/penjaga berdiri rapi
      out.places.push(person(cam, { i: 1, o: RIKO, okey: "riko" }, ax - 0.68, ay, az + 0.6, front, {
        mode: "stand", expr: "smile", look: 1, facing: 1, blink: lidAt(t, 1),
      }, {}));
      blob(out, ax - 0.68, ay, az + 0.6);
      out.places.push(person(cam, { i: 3, o: WAITER, okey: "waiter" }, ax + 0.68, ay, az + 0.4, front, {
        mode: "stand", expr: "stern", look: -1, facing: -1, blink: lidAt(t, 3), arms: "hold",
      }, {}));
      blob(out, ax + 0.68, ay, az + 0.4);
      out.fx.push({
        key: "chk12", cw: 300, ch: 300, soft: true,
        draw: (p) => fxCheckBadge(p, 1),
        x: ax, y: ay + 2.25, z: az + 0.3, w: 0.72, h: 0.72,
      });
    } else {
      // Shot 13: Developer menaruh kotak aplikasi berisi kunci emas, Peretas membongkarnya!
      const unpacked = t >= T_UNPACK_KEY;
      out.places.push(person(cam, { i: 4, o: DEV, okey: "dev" }, ax - 0.68, ay, az + 0.35, front, {
        mode: "stand", expr: unpacked ? "shock" : "smile_closed", look: 1, facing: 1, blink: lidAt(t, 4),
        arms: unpacked ? "up" : undefined,
      }, {}));
      blob(out, ax - 0.68, ay, az + 0.35);

      const hWalk = smooth((t - 50.2) / 2.4);
      const hx = ax + 1.05 - hWalk * 0.42;
      out.places.push(person(cam, { i: 5, o: HACKER, okey: "hacker" }, hx, ay, az + 0.5, front, {
        mode: "stand", expr: unpacked ? "laugh" : "grin", look: -1, facing: -1, blink: lidAt(t, 5),
        arms: unpacked ? "cheer" : "point",
      }, {}));
      blob(out, hx, ay, az + 0.5);
      if (!unpacked) {
        out.fx.push({
          key: "mag13", cw: 300, ch: 300, soft: true,
          draw: (p) => fxMagnifier(p),
          x: ax + 0.35, y: ay + 1.45, z: az + 0.6, w: 0.65, h: 0.65,
        });
      } else {
        const bu = clamp01((t - T_UNPACK_KEY) / 0.4);
        if (bu < 1) {
          out.fx.push({
            key: `burst13_${q(bu, 20)}`, cw: 500, ch: 500, soft: true,
            draw: (p) => fxBurst(p, bu, "#ffd85a"),
            x: ax + 0.25, y: ay + 1.25, z: az + 0.45, w: 1.2, h: 1.2,
          });
        }
      }
    }
    return out;
  }

  // ---- Bistro & Dapur Utama (Shot 4..11, 14..22) ----
  const RIKO_SEAT: V3 = [MAIN_TABLE[0] - 0.88, D0 + 0.35, MAIN_TABLE[2] - 0.05];

  // Shot 4: Establishing pemisahan teras tamu & dapur
  if (id === 4) {
    out.places.push(person(cam, { i: 1, o: RIKO, okey: "riko" }, ...RIKO_SEAT, front, {
      mode: "sit", expr: "smile", look: 0, blink: lidAt(t, 1),
    }, {}));
    out.places.push(person(cam, { i: 10, o: GUESTS[0], okey: "g0" }, SIDE_TABLE_L[0], D0, SIDE_TABLE_L[2] + 0.3, front, {
      mode: "stand", expr: "smile", prop: "cup", blink: lidAt(t, 10),
    }, {}));
    out.places.push(person(cam, { i: 11, o: GUESTS[1], okey: "g1" }, SIDE_TABLE_R[0], D0, SIDE_TABLE_R[2] + 0.3, front, {
      mode: "stand", expr: "grin", blink: lidAt(t, 11),
    }, {}));
    blob(out, SIDE_TABLE_L[0], D0, SIDE_TABLE_L[2] + 0.3);
    blob(out, SIDE_TABLE_R[0], D0, SIDE_TABLE_R[2] + 0.3);
    out.places.push(person(cam, { i: 6, o: CHEF, okey: "chef" }, KITCHEN_STOVE[0], D0, KITCHEN_STOVE[2] + 0.8, front, {
      mode: "stand", expr: "smile", blink: lidAt(t, 6),
    }, {}));
    return out;
  }

  // Shot 5: Restoran tanpa pelayan, tamu melihat pintu terbuka
  if (id === 5) {
    const spots: [number, number, number][] = [[-0.8, -0.3, 0], [0.0, 0.25, 1], [0.8, -0.3, 2]];
    spots.forEach(([x, z, k]) => {
      out.places.push(person(cam, { i: 10 + k, o: GUESTS[k], okey: `g${k}` }, x, D0, z, front, {
        mode: "stand", expr: t >= T_NO_WAITER ? "grin" : "neutral", look: 0, blink: lidAt(t, 10 + k),
        arms: t >= T_NO_WAITER ? "point" : undefined,
      }, {}));
      blob(out, x, D0, z);
    });
    return out;
  }

  // Shot 6: Tamu menerobos masuk dapur!
  if (id === 6) {
    out.places.push(person(cam, { i: 6, o: CHEF, okey: "chef" }, 0.6, D0, -6.5, front, {
      mode: "stand", expr: "shock", look: -1, blink: lidAt(t, 6), arms: "up",
    }, {}));
    blob(out, 0.6, D0, -6.5);
    for (let k = 0; k < 4; k++) {
      const u = clamp01((t - 18.67 - k * 0.35) / 2.2);
      const px = -0.55 + k * 0.34;
      const pz = -1.2 - u * 4.8;
      const view = viewOf(cam, px, pz, 0, -1);
      const phase = q((t * 2.5 + k * 0.2) % 1, 30);
      out.places.push(person(cam, { i: 10 + k, o: GUESTS[k], okey: `g${k}` }, px, D0, pz, view, {
        mode: "march", phase, expr: "grin", blink: 0,
      }, { mode: "march", phase, expr: "grin", stride: 1.0 }));
      blob(out, px, D0, pz);
    }
    return out;
  }

  // Shot 7: Awalnya praktis ambil sendiri dari kulkas
  if (id === 7) {
    const [fx, fy, fz] = KITCHEN_FRIDGE;
    const take = t >= T_FRIDGE_OPEN;
    out.places.push(person(cam, { i: 10, o: GUESTS[0], okey: "g0" }, fx + 0.75, fy, fz + 0.55, front, {
      mode: "stand", expr: take ? "laugh" : "smile", look: -1, facing: -1, blink: lidAt(t, 10),
      prop: take ? "icecream" : null, arms: take ? undefined : "point",
    }, {}));
    blob(out, fx + 0.75, fy, fz + 0.55);
    out.places.push(person(cam, { i: 11, o: GUESTS[2], okey: "g2" }, fx + 0.25, fy, fz + 0.95, front, {
      mode: "stand", expr: "grin", look: -1, facing: -1, blink: lidAt(t, 11),
      prop: take ? "cup" : null,
    }, {}));
    blob(out, fx + 0.25, fy, fz + 0.95);
    out.places.push(person(cam, { i: 6, o: CHEF, okey: "chef" }, fx + 1.1, fy, fz - 0.75, front, {
      mode: "stand", expr: "nervous", look: -1, blink: lidAt(t, 6),
    }, {}));
    blob(out, fx + 1.1, fy, fz - 0.75);
    return out;
  }

  // Shot 8: Tamu iseng mengubah resep koki
  if (id === 8) {
    const [sx, sy, sz] = KITCHEN_STOVE;
    const pour = t >= T_CHANGE_RECIPE;
    out.places.push(person(cam, { i: 7, o: MISCHIEF, okey: "misch" }, sx - 0.35, sy, sz + 0.8, front, {
      mode: "stand", expr: "grin", look: 0, facing: 1, blink: lidAt(t, 7),
      arms: pour ? "cheer" : "point",
    }, {}));
    blob(out, sx - 0.35, sy, sz + 0.8);
    out.places.push(person(cam, { i: 6, o: CHEF, okey: "chef" }, sx + 0.45, sy, sz + 0.35, front, {
      mode: "stand", expr: pour ? "shock" : "nervous", look: -1, facing: -1, blink: lidAt(t, 6),
      arms: pour ? "up" : undefined,
    }, {}));
    blob(out, sx + 0.45, sy, sz + 0.35);
    if (pour) {
      out.fx.push({
        key: `burst8_${q((t * 2) % 1, 15)}`, cw: 500, ch: 500, soft: true,
        draw: (p) => fxBurst(p, (t * 1.8) % 1, "#ff6838", 8, 25, 160),
        x: sx - 0.2, y: sy + 1.35, z: sz + 0.3, w: 0.7, h: 0.7,
      });
    }
    return out;
  }

  // Shot 9: Konter kasir — tukar label harga 0 & acak buku kas
  if (id === 9) {
    const [kx, ky, kz] = KITCHEN_CASHIER;
    const swap = t >= T_PRICE_ZERO;
    const toss = t >= T_MESS_BOOKS;
    out.places.push(person(cam, { i: 8, o: GUESTS[3], okey: "g3" }, kx + 0.35, ky + 0.25, kz - 0.5, front, {
      mode: "stand", expr: toss ? "laugh" : "grin", look: -1, blink: lidAt(t, 8),
      arms: toss ? "cheer" : swap ? "point" : undefined,
    }, {}));
    if (toss) {
      for (let k = 0; k < 5; k++) {
        const u = ((t - T_MESS_BOOKS) * 1.1 + k * 0.22) % 1;
        out.fx.push({
          key: `fly_${k}_${q(u, 20)}`, cw: 200, ch: 200, soft: true,
          draw: (p) => fxFlyPaper(p, u * 4 + k),
          x: kx + (k - 2) * 0.28, y: ky + 1.95 + Math.sin(u * Math.PI) * 0.65, z: kz + 0.1,
          w: 0.38, h: 0.38,
        });
      }
    }
    return out;
  }

  // Shot 10: Dapur meledak penuh asap!
  if (id === 10) {
    const [sx, sy, sz] = KITCHEN_STOVE;
    const boom = t >= T_EXPLODE;
    out.places.push(person(cam, { i: 6, o: CHEF, okey: "chef" }, sx - 0.55, sy, sz - 0.5, front, {
      mode: "stand", expr: boom ? "dazed" : "shock", look: 1, blink: lidAt(t, 6),
      arms: "up", tilt: boom ? -0.15 : 0,
    }, {}));
    blob(out, sx - 0.55, sy, sz - 0.5);
    out.places.push(person(cam, { i: 7, o: MISCHIEF, okey: "misch" }, sx + 0.55, sy, sz - 0.4, front, {
      mode: "stand", expr: boom ? "dazed" : "nervous", look: -1, blink: lidAt(t, 7),
      arms: "shrug", tilt: boom ? 0.18 : 0,
    }, {}));
    blob(out, sx + 0.55, sy, sz - 0.4);
    if (boom) {
      const bu = clamp01((t - T_EXPLODE) / 0.55);
      if (bu < 1) {
        out.fx.push({
          key: `boom10_${q(bu, 20)}`, cw: 500, ch: 500, soft: true,
          draw: (p) => fxBurst(p, bu, "#ff9933", 12, 40, 230),
          x: sx, y: sy + 1.6, z: sz + 0.2, w: 2.2, h: 2.2,
        });
      }
      for (let k = 0; k < 5; k++) {
        const su = (t - T_EXPLODE) * 0.8 + k * 0.2;
        out.fx.push({
          key: `smk10_${k}_${q(su % 1, 15)}`, cw: 360, ch: 300, soft: true,
          draw: (p) => fxSmokeCloud(p, su % 1, k % 2 === 0),
          x: sx + (k - 2) * 0.5, y: sy + 1.55 + (k % 3) * 0.55 + clamp01(su * 0.5) * 0.45, z: sz + 0.3,
          w: 1.45, h: 1.2,
        });
      }
    }
    return out;
  }

  // Shot 11: Tamu lain kebingungan di tengah dapur berantakan
  if (id === 11) {
    const spots: [number, number, number][] = [[-0.65, -8.2, 0], [0.0, -7.8, 1], [0.65, -8.3, 3]];
    spots.forEach(([x, z, k], idx) => {
      out.places.push(person(cam, { i: 10 + k, o: GUESTS[k], okey: `g${k}` }, x, D0, z, front, {
        mode: "stand", expr: idx === 1 ? "dazed" : "shock", look: idx === 0 ? 1 : -1, blink: lidAt(t, 10 + k),
        arms: "shrug",
      }, {}));
      blob(out, x, D0, z);
      out.fx.push({
        key: `q11_${idx}_${q(t % 1, 12)}`, cw: 300, ch: 300, soft: true,
        draw: (p) => fxQuestion(p, (t * 1.5 + idx * 0.3) % 1),
        x: x + 0.15, y: D0 + 2.15, z, w: 0.52, h: 0.52,
      });
    });
    for (let k = 0; k < 3; k++) {
      out.fx.push({
        key: `smk11_${k}_${q((t * 0.5) % 1, 12)}`, cw: 360, ch: 300, soft: true,
        draw: (p) => fxSmokeCloud(p, (t * 0.5 + k * 0.3) % 1, false),
        x: (k - 1) * 0.85, y: D0 + 2.55, z: -8.6, w: 1.35, h: 1.1,
      });
    }
    return out;
  }

  // Shot 14: Pelayan REST API masuk panggung!
  if (id === 14) {
    const walkU = smooth((t - 56.2) / 1.8);
    const wz = -2.8 + walkU * 2.2;
    const walking = walkU < 0.96;
    if (walking) {
      const view = viewOf(cam, 0, wz, 0, 1);
      const phase = q((t * 2.2) % 1, 30);
      out.places.push(person(cam, { i: 3, o: WAITER, okey: "waiter" }, 0, D0, wz, view, {
        mode: "march", phase, expr: "smile", blink: 0,
      }, { mode: "march", phase, expr: "smile", stride: 1.0, prop: "tray" }));
    } else {
      out.places.push(person(cam, { i: 3, o: WAITER, okey: "waiter" }, 0, D0, wz, front, {
        mode: "stand", expr: "grin", look: 0, blink: lidAt(t, 3), prop: "tray",
      }, {}));
    }
    blob(out, 0, D0, wz);
    return out;
  }

  // Shot 15: Tamu duduk manis di meja, membaca menu, menitipkan permintaan ke pelayan
  if (id === 15) {
    const pass = t >= T_PASS_ORDER;
    out.places.push(person(cam, { i: 1, o: RIKO, okey: "riko" }, ...RIKO_SEAT, front, {
      mode: "sit", expr: "smile", look: 1, facing: 1, blink: lidAt(t, 1),
      arms: pass ? "point" : undefined,
    }, {}));
    out.places.push(person(cam, { i: 3, o: WAITER, okey: "waiter" }, MAIN_TABLE[0] + 0.82, D0, MAIN_TABLE[2] + 0.25, front, {
      mode: "stand", expr: "smile", look: -1, facing: -1, blink: lidAt(t, 3),
      prop: pass ? "packet" : "notepad",
    }, {}));
    blob(out, MAIN_TABLE[0] + 0.82, D0, MAIN_TABLE[2] + 0.25);
    return out;
  }

  // Shot 16: Close-up pelayan memeriksa izin tamu
  if (id === 16) {
    const ok = t >= T_CHECK_AUTH + 0.6;
    out.places.push(person(cam, { i: 3, o: WAITER, okey: "waiter" }, 0.85, D0, 0.8, front, {
      mode: "stand", expr: ok ? "smile" : "stern", look: 0, blink: lidAt(t, 3),
      prop: "receipt",
    }, {}));
    blob(out, 0.85, D0, 0.8);
    if (ok) {
      out.fx.push({
        key: "chk16", cw: 300, ch: 300, soft: true,
        draw: (p) => fxCheckBadge(p, 1),
        x: 1.05, y: D0 + 2.15, z: 0.9, w: 0.58, h: 0.58,
      });
    }
    return out;
  }

  // Shot 17: Pelayan meneruskan ke loket dapur yang terkunci rapat
  if (id === 17) {
    const u = smooth((t - 68.53) / 1.4);
    const wx = 1.1 + u * 1.15;
    const wz = -1.2 - u * 2.1;
    if (u < 0.95) {
      const view = viewOf(cam, wx, wz, 1.15, -2.1);
      const phase = q((t * 2.1) % 1, 30);
      out.places.push(person(cam, { i: 3, o: WAITER, okey: "waiter" }, wx, D0, wz, view, {
        mode: "march", phase, expr: "smile", blink: 0,
      }, { mode: "march", phase, expr: "smile", stride: 1.0, prop: "packet" }));
    } else {
      out.places.push(person(cam, { i: 3, o: WAITER, okey: "waiter" }, wx, D0, wz, front, {
        mode: "stand", expr: "smile", look: 0, blink: lidAt(t, 3), prop: "packet",
      }, {}));
    }
    blob(out, wx, D0, wz);
    // Koki di balik jendela loket dalam dapur menerima pesanan
    out.places.push(person(cam, { i: 6, o: CHEF, okey: "chef" }, 2.75, D0 + 0.15, -4.8, front, {
      mode: "stand", expr: "grin", look: 0, blink: lidAt(t, 6), arms: "hold",
    }, {}));
    return out;
  }

  // Shot 18: Pelayan mengantar masakan rapi ke meja Riko
  if (id === 18) {
    const u = smooth((t - T_SERVE_NEAT) / 1.6);
    const wx = 1.6 - u * 0.75;
    const wz = -2.2 + u * 2.55;
    out.places.push(person(cam, { i: 1, o: RIKO, okey: "riko" }, ...RIKO_SEAT, front, {
      mode: "sit", expr: u > 0.7 ? "laugh" : "grin", look: 1, facing: 1, blink: lidAt(t, 1),
      arms: u > 0.8 ? "cheer" : undefined,
    }, {}));
    if (u < 0.92) {
      const view = viewOf(cam, wx, wz, -0.75, 2.55);
      const phase = q((t * 2.0) % 1, 30);
      out.places.push(person(cam, { i: 3, o: WAITER, okey: "waiter" }, wx, D0, wz, view, {
        mode: "march", phase, expr: "smile", blink: 0,
      }, { mode: "march", phase, expr: "smile", stride: 1.0, prop: "tray" }));
    } else {
      out.places.push(person(cam, { i: 3, o: WAITER, okey: "waiter" }, wx, D0, wz, front, {
        mode: "stand", expr: "smile", look: -1, facing: -1, blink: lidAt(t, 3), arms: "hold",
      }, {}));
    }
    blob(out, wx, D0, wz);
    return out;
  }

  // Shot 19: Dapur diperbesar mulus sementara tamu tetap tenang di meja
  if (id === 19) {
    out.places.push(person(cam, { i: 1, o: RIKO, okey: "riko" }, ...RIKO_SEAT, front, {
      mode: "sit", expr: "smile", look: 0, blink: lidAt(t, 1),
    }, {}));
    out.places.push(person(cam, { i: 10, o: GUESTS[0], okey: "g0" }, SIDE_TABLE_L[0], D0, SIDE_TABLE_L[2] + 0.25, front, {
      mode: "stand", expr: "smile", prop: "cup", blink: lidAt(t, 10),
    }, {}));
    out.places.push(person(cam, { i: 11, o: GUESTS[1], okey: "g1" }, SIDE_TABLE_R[0], D0, SIDE_TABLE_R[2] + 0.25, front, {
      mode: "stand", expr: "grin", prop: "cup", blink: lidAt(t, 11),
    }, {}));
    blob(out, SIDE_TABLE_L[0], D0, SIDE_TABLE_L[2] + 0.25);
    blob(out, SIDE_TABLE_R[0], D0, SIDE_TABLE_R[2] + 0.25);
    if (t >= T_SCALE_KITCHEN) {
      const pu = clamp01((t - T_SCALE_KITCHEN) / 0.65);
      if (pu < 1) {
        for (const px of [-3.2, 3.2]) {
          out.fx.push({
            key: `puff19_${q(pu, 18)}`, cw: 300, ch: 300, soft: true,
            draw: (p) => fxPuff(p, pu),
            x: px, y: D0 + 3.8, z: -5.5, w: 2.5, h: 2.5,
          });
        }
      }
      // Koki ekstra terlihat di jendela loket saat dapur membesar!
      out.places.push(person(cam, { i: 6, o: CHEF, okey: "chef" }, 2.4, D0 + 0.15, -4.8, front, {
        mode: "stand", expr: "grin", blink: lidAt(t, 6), arms: "cheer",
      }, {}, 1.05));
      out.places.push(person(cam, { i: 16, o: CHEF, okey: "chef2" }, 3.1, D0 + 0.15, -4.8, front, {
        mode: "stand", expr: "smile", blink: lidAt(t, 16), arms: "cheer",
      }, {}, 1.05));
    }
    return out;
  }

  // Shot 20: Tamu santai makan, tidak perlu belajar masak dari nol
  if (id === 20) {
    out.places.push(person(cam, { i: 1, o: RIKO, okey: "riko" }, ...RIKO_SEAT, front, {
      mode: "sit", expr: cue<Expr>(t, [[0, "smile_closed"], [82.5, "smile"]]),
      look: 0, blink: lidAt(t, 1), prop: "cup",
    }, {}));
    out.fx.push({
      key: "nocook20", cw: 300, ch: 300, soft: true,
      draw: (p) => fxNoCook(p),
      x: MAIN_TABLE[0] + 0.05, y: D0 + 2.15, z: MAIN_TABLE[2], w: 0.65, h: 0.65,
    });
    return out;
  }

  // Shot 21: Golden — Memesan makanan lewat aplikasi HP
  if (id === 21) {
    const tap = t >= T_ORDER_APP;
    out.places.push(person(cam, { i: 1, o: RIKO, okey: "riko" }, ...RIKO_SEAT, front, {
      mode: "sit", expr: "smile", look: 0, blink: lidAt(t, 1),
      arms: tap ? "point" : undefined,
    }, {}));
    out.fx.push({
      key: `phone21_${tap ? 1 : 0}`, cw: 300, ch: 300,
      draw: (p) => fxPhone(p, tap ? 1 : 0.4),
      x: MAIN_TABLE[0] - 0.18, y: D0 + 1.48, z: MAIN_TABLE[2] + 0.3, w: 0.42, h: 0.42,
    });
    out.places.push(person(cam, { i: 10, o: GUESTS[0], okey: "g0" }, SIDE_TABLE_L[0], D0, SIDE_TABLE_L[2] + 0.25, front, {
      mode: "stand", expr: "smile", prop: "cup", blink: lidAt(t, 10),
    }, {}));
    out.places.push(person(cam, { i: 11, o: GUESTS[1], okey: "g1" }, SIDE_TABLE_R[0], D0, SIDE_TABLE_R[2] + 0.25, front, {
      mode: "stand", expr: "grin", blink: lidAt(t, 11),
    }, {}));
    blob(out, SIDE_TABLE_L[0], D0, SIDE_TABLE_L[2] + 0.25);
    blob(out, SIDE_TABLE_R[0], D0, SIDE_TABLE_R[2] + 0.25);
    return out;
  }

  // Shot 22: Penutup heroik — Riko sopan, Pelayan REST API penjaga pintu, Koki aman di dapur!
  const wave = t >= T_POLITE_GUEST ? Math.sin((t - T_POLITE_GUEST) * 5) * 0.6 : undefined;
  out.places.push(person(cam, { i: 1, o: RIKO, okey: "riko" }, ...RIKO_SEAT, front, {
    mode: "sit", expr: "smile", look: 1, facing: 1, blink: lidAt(t, 1), wave,
  }, {}));
  out.places.push(person(cam, { i: 3, o: WAITER, okey: "waiter" }, 0.65, D0, -2.5, front, {
    mode: "stand", expr: "grin", look: 0, blink: lidAt(t, 3), prop: "tray",
  }, {}));
  blob(out, 0.65, D0, -2.5);
  out.places.push(person(cam, { i: 6, o: CHEF, okey: "chef" }, 2.75, D0 + 0.15, -4.8, front, {
    mode: "stand", expr: "laugh", look: 0, blink: lidAt(t, 6), arms: "cheer",
  }, {}));
  return out;
}
