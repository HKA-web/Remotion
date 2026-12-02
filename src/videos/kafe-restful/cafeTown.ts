// Lingkungan kota kafe untuk "Kafe Restful": alun-alun batu bulat (cobble), deretan rumah kota bergaya dongeng,
// pepohonan, pagar tanaman, bangku taman, lentera jalan, dan bukit hijau di kejauhan.
// Rumah atau pohon yang menghalangi garis pandang kamera otomatis dibuang oleh setSight().
import * as THREE from "three";
import { Batch, V, lam, quad, boxGeo, house, prop, Kit, Ray, setSight } from "../../engine/build";
import { rng, ctex, stoneHD } from "../../engine/paint";
import { D0 } from "./story";

// Area terlarang bagi rumah kota agar tidak menimpa teras Hook, Kafe Restful, dan alun-alun plaza
const inCafeZone = (x: number, z: number) =>
  (x > -42 && x < 42 && z > -28 && z < 56) || (Math.abs(x) < 16 && z >= 56 && z < 72);

export const buildCafeTown = (root: THREE.Object3D, kit: Kit, rays: Ray[] = []) => {
  const b = new Batch(), r = rng(42);
  setSight(rays);
  const pick = <T,>(a: T[]) => a[Math.floor(r() * a.length) % a.length];

  // Lantai jalan setapak / trotoar batu hangat di depan deretan Kafe Restful
  const patioTile = lam("patioTile", () => ({
    map: stoneHD("patioHD", ["#e6d8be", "#ded0b4", "#efe3cc", "#d3c4a6"], "#b5a489"),
  }));
  b.add(quad(V(-18, D0 + 0.02, 4.8), V(18, D0 + 0.02, 4.8), V(18, D0 + 0.02, -13), V(-18, D0 + 0.02, -13), 12, 6), patioTile);
  b.add(boxGeo(V(-18.2, D0 - 0.04, 4.6), V(18.2, D0 + 0.05, 5.0), 2), patioTile);

  // Teras kecil zona Hook di x = -28, z = -2
  b.add(quad(V(-35, D0 + 0.02, 3.5), V(-21, D0 + 0.02, 3.5), V(-21, D0 + 0.02, -8), V(-35, D0 + 0.02, -8), 5, 4), patioTile);

  // Deretan rumah kota di belakang kafe dan di sisi kiri/kanan jalan (menghadap ke alun-alun)
  for (const [zc, start, end, yaw] of [
    [-22, -95, 95, 0],
    [-38, -95, 95, 0],
    [66, -95, 95, Math.PI],
    [82, -95, 95, Math.PI],
  ] as const) {
    let x = start + r() * 2;
    while (x < end) {
      const w = pick([7, 8, 9, 10]), h = pick([7.6, 8.8, 10.2, 11.4]), cx = x + w / 2;
      if (!inCafeZone(cx, zc) && r() < 0.88) house(b, cx, zc, yaw, w, 8, h, Math.floor(r() * 8));
      x += w + (r() < 0.25 ? 2.8 : 0.35);
    }
  }
  // Sayap kiri dan kanan mengapit alun-alun
  for (const sx of [-1, 1]) {
    let z = -12;
    while (z < 58) {
      const w = pick([7, 8, 9]), h = pick([7.6, 9.0, 10.4]), cz = z + w / 2;
      const cx = sx * (38 + r() * 4);
      if (!inCafeZone(cx, cz)) house(b, cx, cz, sx < 0 ? Math.PI / 2 : -Math.PI / 2, w, 8, h, Math.floor(r() * 8));
      z += w + (r() < 0.25 ? 3.0 : 0.4);
    }
  }

  // Dekorasi alun-alun: planter bunga hangat & pagar tanaman di tepi teras
  const potMat = lam("terracottaPot", () => ({ color: "#c26b4a" }));
  const soilMat = lam("soilPot", () => ({ color: "#6a4832" }));
  const bushColors = ["#5aa83c", "#4c9a37", "#69b545"];
  const flowerColors = ["#e85d75", "#f2c14e", "#ff9b54"];
  for (const [px, pz] of [
    [-11.5, 4.2], [-6.5, 4.2], [6.5, 4.2], [11.5, 4.2],
    [-11.5, -4.5], [11.5, -4.5], [-21.8, 2.8], [-34.2, 2.8],
  ] as const) {
    b.add(boxGeo(V(px - 0.55, D0, pz - 0.35), V(px + 0.55, D0 + 0.55, pz + 0.35)), potMat);
    b.add(boxGeo(V(px - 0.48, D0 + 0.5, pz - 0.28), V(px + 0.48, D0 + 0.58, pz + 0.28)), soilMat);
    for (let k = -1; k <= 1; k++) {
      b.add(
        new THREE.SphereGeometry(0.24, 10, 8),
        lam("bushPot" + ((k + 2) % 3), () => ({ color: bushColors[(k + 2) % 3] })),
        new THREE.Matrix4().makeTranslation(px + k * 0.28, D0 + 0.68, pz)
      );
      b.add(
        new THREE.SphereGeometry(0.08, 8, 6),
        lam("flwPot" + ((k + 2) % 3), () => ({ color: flowerColors[(Math.abs(Math.round(px)) + k + 3) % 3] })),
        new THREE.Matrix4().makeTranslation(px + k * 0.26, D0 + 0.88, pz + (k % 2 ? 0.08 : -0.06))
      );
    }
  }

  // Lentera jalan klasik di sepanjang alun-alun
  const lampPost = lam("lampPost", () => ({ color: "#343946" }));
  const lampGlow = lam("lampGlass", () => ({ color: "#ffe7a3", emissive: "#ffd27a", emissiveIntensity: 0.45 }));
  for (const [lx, lz] of [
    [-14, 6.2], [14, 6.2], [-18, 20], [18, 20], [-18, 34], [18, 34], [-22, -1],
  ] as const) {
    b.add(new THREE.CylinderGeometry(0.08, 0.13, 3.6, 10).translate(0, 1.8, 0), lampPost, new THREE.Matrix4().makeTranslation(lx, D0, lz));
    b.add(new THREE.SphereGeometry(0.24, 12, 10), lampGlow, new THREE.Matrix4().makeTranslation(lx, D0 + 3.72, lz));
    b.add(new THREE.ConeGeometry(0.32, 0.22, 10), lampPost, new THREE.Matrix4().makeTranslation(lx, D0 + 3.98, lz));
  }

  // Pohon kartun di pinggiran alun-alun & taman belakang (memakai prop() agar otomatis cek garis pandang)
  const trees = ["tree_oak", "tree_default", "tree_detailed", "tree_fat", "tree-high-round"];
  for (const [tx, tz, h] of [
    [-19, 12, 7.5], [19, 12, 8.0], [-22, 27, 8.5], [22, 27, 8.2],
    [-24, 42, 9.0], [24, 42, 8.6], [-16, -18, 8.0], [16, -18, 8.2],
    [-38, -14, 8.5], [32, -14, 8.5],
  ] as const) {
    prop(b, kit, pick(trees), tx, D0, tz, h, r() * 6);
  }
  for (let i = 0; i < 65; i++) {
    const a = (i / 65) * Math.PI * 2 + r() * 0.2, d = 62 + r() * 75;
    prop(b, kit, pick(trees), Math.cos(a) * d * 1.1, D0, Math.sin(a) * d, 8.5 + r() * 5.5, r() * 6);
  }

  // Bukit-bukit hijau hangat di cakrawala agar latar tidak pernah kosong
  const hill = new THREE.SphereGeometry(1, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2);
  const hm = [
    lam("hillA", () => ({ color: "#78b257" })),
    lam("hillB", () => ({ color: "#6aa24e" })),
    lam("hillC", () => ({ color: "#8bbf63" })),
  ];
  ([
    [-220, -240, 150, 38, 100], [80, -270, 180, 44, 110], [280, -210, 140, 36, 100],
    [-280, 140, 160, 40, 110], [0, 290, 210, 48, 120], [290, 180, 150, 38, 110],
  ] as const).forEach(([x, z, sx, sy, sz], i) =>
    b.add(hill, hm[i % 3], new THREE.Matrix4().compose(V(x, D0 - 2, z), new THREE.Quaternion(), V(sx, sy, sz)))
  );

  b.build(root);
  setSight([]);
};

export const cafeAwningTex = () =>
  ctex("cafeAwning", 512, 256, (g) => {
    for (let i = 0; i < 8; i++) {
      g.fillStyle = i % 2 === 0 ? "#c84836" : "#f7eedb";
      g.fillRect(i * 64, 0, 64, 256);
    }
    g.fillStyle = "rgba(50,20,15,0.14)";
    g.fillRect(0, 232, 512, 24);
  });
