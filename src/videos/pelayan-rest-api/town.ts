// Lingkungan kota bistro untuk "Pelayan Restoran Bernama REST API":
// alun-alun batu hangat, area Hook, area Arsitektur, rumah kota bergaya dongeng, lentera, planter, dan bukit hijau.
// Semua rumah dan pohon otomatis dicek garis pandang kameranya oleh setSight().
import * as THREE from "three";
import { Batch, V, lam, quad, boxGeo, house, prop, Kit, Ray, setSight } from "../../engine/build";
import { rng, stoneHD } from "../../engine/paint";
import { D0, HOOK_AT, ARCH_AT } from "./story";

const inStageZone = (x: number, z: number) =>
  (x > -36 && x < 36 && z > -20 && z < 20) || (Math.abs(x) < 14 && z >= 20 && z < 34);

export const buildTown = (root: THREE.Object3D, kit: Kit, rays: Ray[] = []) => {
  const b = new Batch(), r = rng(108);
  setSight(rays);
  const pick = <T,>(a: T[]) => a[Math.floor(r() * a.length) % a.length];

  const patioTile = lam("bistroPatio", () => ({
    map: stoneHD("bistroPatioHD", ["#e8dac0", "#dfd0b3", "#f0e4cd", "#d4c4a6"], "#b5a489"),
  }));
  // Teras utama Bistro & Dapur
  b.add(quad(V(-12, D0 + 0.02, 7.5), V(12, D0 + 0.02, 7.5), V(12, D0 + 0.02, -13), V(-12, D0 + 0.02, -13), 10, 8), patioTile);
  b.add(boxGeo(V(-12.2, D0 - 0.04, 7.3), V(12.2, D0 + 0.05, 7.7), 2), patioTile);
  // Teras Zona Hook & Zona Arsitektur
  b.add(quad(V(HOOK_AT[0] - 6, D0 + 0.02, 7), V(HOOK_AT[0] + 6, D0 + 0.02, 7), V(HOOK_AT[0] + 6, D0 + 0.02, -7), V(HOOK_AT[0] - 6, D0 + 0.02, -7), 5, 5), patioTile);
  b.add(quad(V(ARCH_AT[0] - 6, D0 + 0.02, 7), V(ARCH_AT[0] + 6, D0 + 0.02, 7), V(ARCH_AT[0] + 6, D0 + 0.02, -7), V(ARCH_AT[0] - 6, D0 + 0.02, -7), 5, 5), patioTile);

  // Rumah kota di kejauhan (belakang & seberang alun-alun)
  for (const [zc, start, end, yaw] of [
    [-26, -85, 85, 0],
    [-42, -85, 85, 0],
    [42, -85, 85, Math.PI],
    [60, -85, 85, Math.PI],
  ] as const) {
    let x = start + r() * 2;
    while (x < end) {
      const w = pick([7, 8, 9, 10]), h = pick([7.8, 9.0, 10.4]), cx = x + w / 2;
      if (!inStageZone(cx, zc) && r() < 0.85) house(b, cx, zc, yaw, w, 8, h, Math.floor(r() * 8));
      x += w + (r() < 0.25 ? 2.5 : 0.4);
    }
  }
  for (const sx of [-1, 1]) {
    let z = -18;
    while (z < 40) {
      const w = pick([7, 8, 9]), h = pick([7.8, 9.2, 10.6]), cz = z + w / 2;
      const cx = sx * (40 + r() * 4);
      if (!inStageZone(cx, cz)) house(b, cx, cz, sx < 0 ? Math.PI / 2 : -Math.PI / 2, w, 8, h, Math.floor(r() * 8));
      z += w + (r() < 0.25 ? 2.8 : 0.4);
    }
  }

  // Planter bunga di sisi teras bistro
  const potMat = lam("potTerra", () => ({ color: "#c26b4a" }));
  const soilMat = lam("potSoil", () => ({ color: "#6a4832" }));
  const bushColors = ["#5aa83c", "#4c9a37", "#69b545"];
  const flowerColors = ["#e85d75", "#f2c14e", "#ff9b54"];
  for (const [px, pz] of [[-7.2, 5.2], [7.2, 5.2], [-7.2, -3.8], [7.2, -3.8]] as const) {
    b.add(boxGeo(V(px - 0.55, D0, pz - 0.35), V(px + 0.55, D0 + 0.55, pz + 0.35)), potMat);
    b.add(boxGeo(V(px - 0.48, D0 + 0.5, pz - 0.28), V(px + 0.48, D0 + 0.58, pz + 0.28)), soilMat);
    for (let k = -1; k <= 1; k++) {
      b.add(new THREE.SphereGeometry(0.24, 10, 8), lam("bPot" + ((k + 2) % 3), () => ({ color: bushColors[(k + 2) % 3] })), new THREE.Matrix4().makeTranslation(px + k * 0.28, D0 + 0.68, pz));
      b.add(new THREE.SphereGeometry(0.08, 8, 6), lam("fPot" + ((k + 2) % 3), () => ({ color: flowerColors[(Math.abs(Math.round(px)) + k + 3) % 3] })), new THREE.Matrix4().makeTranslation(px + k * 0.26, D0 + 0.88, pz));
    }
  }

  // Lentera jalan
  const lampPost = lam("lampPost2", () => ({ color: "#343946" }));
  const lampGlow = lam("lampGlass2", () => ({ color: "#ffe7a3", emissive: "#ffd27a", emissiveIntensity: 0.45 }));
  for (const [lx, lz] of [[-10.5, 6.2], [10.5, 6.2], [-15, 22], [15, 22], [-20, -2], [20, -2]] as const) {
    b.add(new THREE.CylinderGeometry(0.08, 0.13, 3.6, 10).translate(0, 1.8, 0), lampPost, new THREE.Matrix4().makeTranslation(lx, D0, lz));
    b.add(new THREE.SphereGeometry(0.24, 12, 10), lampGlow, new THREE.Matrix4().makeTranslation(lx, D0 + 3.72, lz));
    b.add(new THREE.ConeGeometry(0.32, 0.22, 10), lampPost, new THREE.Matrix4().makeTranslation(lx, D0 + 3.98, lz));
  }

  // Pohon-pohon sekitar
  const trees = ["tree_oak", "tree_default", "tree_detailed", "tree_fat", "tree-high-round"];
  for (const [tx, tz, h] of [
    [-14, 10, 7.6], [14, 10, 7.8], [-15, -16, 8.2], [15, -16, 8.2],
    [-33, -10, 8.0], [33, -10, 8.0], [-18, 28, 8.6], [18, 28, 8.6],
  ] as const) {
    prop(b, kit, pick(trees), tx, D0, tz, h, r() * 6);
  }
  for (let i = 0; i < 55; i++) {
    const a = (i / 55) * Math.PI * 2 + r() * 0.2, d = 56 + r() * 65;
    prop(b, kit, pick(trees), Math.cos(a) * d * 1.1, D0, Math.sin(a) * d, 8.5 + r() * 5.0, r() * 6);
  }

  // Bukit hijau di cakrawala
  const hill = new THREE.SphereGeometry(1, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2);
  const hm = [lam("hill1", () => ({ color: "#78b257" })), lam("hill2", () => ({ color: "#6aa24e" })), lam("hill3", () => ({ color: "#8bbf63" }))];
  ([
    [-210, -230, 150, 38, 100], [90, -260, 180, 44, 110], [270, -200, 140, 36, 100],
    [-270, 140, 160, 40, 110], [0, 280, 210, 48, 120], [280, 170, 150, 38, 110],
  ] as const).forEach(([x, z, sx, sy, sz], i) =>
    b.add(hill, hm[i % 3], new THREE.Matrix4().compose(V(x, D0 - 2, z), new THREE.Quaternion(), V(sx, sy, sz)))
  );

  b.build(root);
  setSight([]);
};
