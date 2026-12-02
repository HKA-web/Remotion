// Lingkungan kota sekitar Gedung Konser untuk "Paspor Digital yang Mustahil Dipalsukan: Cara Kerja JWT":
// alun-alun batu hangat, area Hook, area Standar JWT, rumah kota dongeng, lentera, planter bunga, pohon, dan bukit hijau.
// Semua rumah dan pohon otomatis dicek garis pandang kameranya oleh setSight().
import * as THREE from "three";
import { Batch, V, lam, quad, boxGeo, house, prop, Kit, Ray, setSight } from "../../engine/build";
import { rng, stoneHD } from "../../engine/paint";
import { D0, HOOK_AT, ARCH_AT } from "./story";

const inStageZone = (x: number, z: number) =>
  (x > -36 && x < 36 && z > -22 && z < 20) || (Math.abs(x) < 15 && z >= 20 && z < 35);

export const buildTown = (root: THREE.Object3D, kit: Kit, rays: Ray[] = []) => {
  const b = new Batch(), r = rng(215);
  setSight(rays);
  const pick = <T,>(a: T[]) => a[Math.floor(r() * a.length) % a.length];

  const plazaTile = lam("jwtPlazaTile", () => ({
    map: stoneHD("jwtPlazaHD", ["#eadcc2", "#dfd0b4", "#f2e6cf", "#d5c5a8"], "#b5a488"),
  }));
  const carpetMat = lam("jwtRedCarpet", () => ({ color: "#c83e37" }));
  const carpetGold = lam("jwtCarpetGold", () => ({ color: "#e8bc4c" }));

  // Alun-alun utama Gedung Konser + Karpet Merah menuju gerbang
  b.add(quad(V(-13, D0 + 0.02, 8.5), V(13, D0 + 0.02, 8.5), V(13, D0 + 0.02, -13.5), V(-13, D0 + 0.02, -13.5), 10, 9), plazaTile);
  b.add(boxGeo(V(-13.2, D0 - 0.04, 8.3), V(13.2, D0 + 0.05, 8.7), 2), plazaTile);
  b.add(quad(V(-1.25, D0 + 0.028, 8.2), V(1.25, D0 + 0.028, 8.2), V(1.25, D0 + 0.028, -4.3), V(-1.25, D0 + 0.028, -4.3), 1, 5), carpetMat);
  b.add(quad(V(-1.38, D0 + 0.027, 8.2), V(-1.25, D0 + 0.027, 8.2), V(-1.25, D0 + 0.027, -4.3), V(-1.38, D0 + 0.027, -4.3), 1, 5), carpetGold);
  b.add(quad(V(1.25, D0 + 0.027, 8.2), V(1.38, D0 + 0.027, 8.2), V(1.38, D0 + 0.027, -4.3), V(1.25, D0 + 0.027, -4.3), 1, 5), carpetGold);

  // Teras Zona Hook & Zona Standar JWT
  b.add(quad(V(HOOK_AT[0] - 6.5, D0 + 0.02, 7.5), V(HOOK_AT[0] + 6.5, D0 + 0.02, 7.5), V(HOOK_AT[0] + 6.5, D0 + 0.02, -7.5), V(HOOK_AT[0] - 6.5, D0 + 0.02, -7.5), 5, 5), plazaTile);
  b.add(quad(V(ARCH_AT[0] - 6.5, D0 + 0.02, 7.5), V(ARCH_AT[0] + 6.5, D0 + 0.02, 7.5), V(ARCH_AT[0] + 6.5, D0 + 0.02, -7.5), V(ARCH_AT[0] - 6.5, D0 + 0.02, -7.5), 5, 5), plazaTile);

  // Rumah-rumah kota di kejauhan
  for (const [zc, start, end, yaw] of [
    [-28, -85, 85, 0],
    [-44, -85, 85, 0],
    [42, -85, 85, Math.PI],
    [60, -85, 85, Math.PI],
  ] as const) {
    let x = start + r() * 2;
    while (x < end) {
      const w = pick([7, 8, 9, 10]), h = pick([8.0, 9.2, 10.6]), cx = x + w / 2;
      if (!inStageZone(cx, zc) && r() < 0.85) house(b, cx, zc, yaw, w, 8, h, Math.floor(r() * 8));
      x += w + (r() < 0.25 ? 2.5 : 0.4);
    }
  }
  for (const sx of [-1, 1]) {
    let z = -18;
    while (z < 40) {
      const w = pick([7, 8, 9]), h = pick([8.0, 9.2, 10.6]), cz = z + w / 2;
      const cx = sx * (40 + r() * 4);
      if (!inStageZone(cx, cz)) house(b, cx, cz, sx < 0 ? Math.PI / 2 : -Math.PI / 2, w, 8, h, Math.floor(r() * 8));
      z += w + (r() < 0.25 ? 2.8 : 0.4);
    }
  }

  // Planter bunga di alun-alun konser
  const potMat = lam("jwtPotTerra", () => ({ color: "#c26b4a" }));
  const soilMat = lam("jwtPotSoil", () => ({ color: "#6a4832" }));
  const bushColors = ["#5aa83c", "#4c9a37", "#69b545"];
  const flowerColors = ["#e85d75", "#f2c14e", "#ff9b54"];
  for (const [px, pz] of [[-7.8, 5.4], [7.8, 5.4], [-7.8, -3.6], [7.8, -3.6]] as const) {
    b.add(boxGeo(V(px - 0.55, D0, pz - 0.35), V(px + 0.55, D0 + 0.55, pz + 0.35)), potMat);
    b.add(boxGeo(V(px - 0.48, D0 + 0.5, pz - 0.28), V(px + 0.48, D0 + 0.58, pz + 0.28)), soilMat);
    for (let k = -1; k <= 1; k++) {
      b.add(new THREE.SphereGeometry(0.24, 10, 8), lam("jbPot" + ((k + 2) % 3), () => ({ color: bushColors[(k + 2) % 3] })), new THREE.Matrix4().makeTranslation(px + k * 0.28, D0 + 0.68, pz));
      b.add(new THREE.SphereGeometry(0.08, 8, 6), lam("jfPot" + ((k + 2) % 3), () => ({ color: flowerColors[(Math.abs(Math.round(px)) + k + 3) % 3] })), new THREE.Matrix4().makeTranslation(px + k * 0.26, D0 + 0.88, pz));
    }
  }

  // Lentera klasik
  const lampPost = lam("jwtLampPost", () => ({ color: "#343946" }));
  const lampGlow = lam("jwtLampGlass", () => ({ color: "#ffe7a3", emissive: "#ffd27a", emissiveIntensity: 0.45 }));
  for (const [lx, lz] of [[-10.8, 6.4], [10.8, 6.4], [-15, 22], [15, 22], [-20, -2], [20, -2]] as const) {
    b.add(new THREE.CylinderGeometry(0.08, 0.13, 3.6, 10).translate(0, 1.8, 0), lampPost, new THREE.Matrix4().makeTranslation(lx, D0, lz));
    b.add(new THREE.SphereGeometry(0.24, 12, 10), lampGlow, new THREE.Matrix4().makeTranslation(lx, D0 + 3.72, lz));
    b.add(new THREE.ConeGeometry(0.32, 0.22, 10), lampPost, new THREE.Matrix4().makeTranslation(lx, D0 + 3.98, lz));
  }

  // Pohon-pohon kota
  const trees = ["tree_oak", "tree_default", "tree_detailed", "tree_fat", "tree-high-round"];
  for (const [tx, tz, h] of [
    [-14.5, 10.5, 7.8], [14.5, 10.5, 7.8], [-15.5, -16.5, 8.2], [15.5, -16.5, 8.2],
    [-33.5, -10.5, 8.0], [33.5, -10.5, 8.0], [-18, 28, 8.6], [18, 28, 8.6],
  ] as const) {
    prop(b, kit, pick(trees), tx, D0, tz, h, r() * 6);
  }
  for (let i = 0; i < 55; i++) {
    const a = (i / 55) * Math.PI * 2 + r() * 0.2, d = 56 + r() * 65;
    prop(b, kit, pick(trees), Math.cos(a) * d * 1.1, D0, Math.sin(a) * d, 8.5 + r() * 5.0, r() * 6);
  }

  // Bukit hijau di cakrawala
  const hill = new THREE.SphereGeometry(1, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2);
  const hm = [lam("jHill1", () => ({ color: "#78b257" })), lam("jHill2", () => ({ color: "#6aa24e" })), lam("jHill3", () => ({ color: "#8bbf63" }))];
  ([
    [-210, -230, 150, 38, 100], [90, -260, 180, 44, 110], [270, -200, 140, 36, 100],
    [-270, 140, 160, 40, 110], [0, 280, 210, 48, 120], [280, 170, 150, 38, 110],
  ] as const).forEach(([x, z, sx, sy, sz], i) =>
    b.add(hill, hm[i % 3], new THREE.Matrix4().compose(V(x, D0 - 2, z), new THREE.Quaternion(), V(sx, sy, sz)))
  );

  b.build(root);
  setSight([]);
};
