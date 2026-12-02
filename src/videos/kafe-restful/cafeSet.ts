// Set properti & bangunan utama "Kafe Restful" + teras Hook:
// 1. Gedung Kafe Restful (fasad krem/bata hangat, kanopi garis merah-krem, ikon cangkir kopi 3D di atap tanpa teks,
//    meja bar espresso terbuka dengan mesin espresso kuningan, tumpukan cangkir, dan pintu ayun dapur).
// 2. Meja-meja kafe (meja Budi, meja teman sebelah, dan meja-meja alun-alun yang bisa dimunculkan di adegan penutup).
// 3. Properti meja animasi (kartu nama, penanda meja, struk pembayaran, cangkir kopi susu panas, gulungan akta + sedotan).
import * as THREE from "three";
import { Batch, V, lam, quad, boxGeo } from "../../engine/build";
import { ctex, facadeHD, roofHD, brick, rep } from "../../engine/paint";
import { cafeAwningTex } from "./cafeTown";
import { D0, BUDI_TABLE, NEIGHBOR_TABLE, HOOK_TABLE, COUNTER_AT } from "./story";

export type TablePropState = {
  budiCup: boolean;
  budiItems: number;   // 0..3 (kartu nama, penanda meja, struk)
  budiScroll: boolean; // akta kelahiran raksasa di meja saat punchline
  hookCup: boolean;
  plazaTables: boolean; // meja tambahan di alun-alun saat shot 17
};

const roundTable = (b: Batch, x: number, y: number, z: number, woodMat: THREE.Material, ironMat: THREE.Material, topMat: THREE.Material) => {
  b.add(new THREE.CylinderGeometry(0.055, 0.065, 0.74, 10).translate(0, 0.37, 0), ironMat, new THREE.Matrix4().makeTranslation(x, y, z));
  b.add(new THREE.CylinderGeometry(0.32, 0.36, 0.04, 14).translate(0, 0.02, 0), ironMat, new THREE.Matrix4().makeTranslation(x, y, z));
  b.add(new THREE.CylinderGeometry(0.58, 0.58, 0.06, 20).translate(0, 0.76, 0), woodMat, new THREE.Matrix4().makeTranslation(x, y, z));
  b.add(new THREE.CylinderGeometry(0.46, 0.46, 0.015, 20).translate(0, 0.795, 0), topMat, new THREE.Matrix4().makeTranslation(x, y, z));
};

const chair = (b: Batch, x: number, y: number, z: number, yaw: number, woodMat: THREE.Material) => {
  const m = new THREE.Matrix4().makeRotationY(yaw).setPosition(x, y, z);
  b.add(boxGeo(V(-0.22, 0.42, -0.22), V(0.22, 0.48, 0.22)), woodMat, m);
  b.add(boxGeo(V(-0.22, 0.48, -0.22), V(0.22, 0.98, -0.15)), woodMat, m);
  for (const sx of [-0.17, 0.17]) for (const sz of [-0.17, 0.17]) {
    b.add(boxGeo(V(sx - 0.03, 0, sz - 0.03), V(sx + 0.03, 0.43, sz + 0.03)), woodMat, m);
  }
};

const coffeeCupMesh = (cupMat: THREE.Material, coffeeMat: THREE.Material) => {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.052, 0.12, 14).translate(0, 0.06, 0), cupMat);
  const foam = new THREE.Mesh(new THREE.CylinderGeometry(0.063, 0.063, 0.015, 14).translate(0, 0.118, 0), coffeeMat);
  const saucer = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.08, 0.018, 16).translate(0, 0.009, 0), cupMat);
  g.add(body, foam, saucer);
  g.traverse((o) => { if ((o as THREE.Mesh).isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  return g;
};

export class CafeSet {
  group = new THREE.Group();
  private budiCup: THREE.Group;
  private hookCup: THREE.Group;
  private itemCard: THREE.Mesh;
  private itemMarker: THREE.Mesh;
  private itemReceipt: THREE.Mesh;
  private itemScroll: THREE.Group;
  private plazaGroup = new THREE.Group();

  constructor() {
    const b = new Batch();
    const creamWall = lam("cafeCream", () => ({ map: facadeHD("cafeFacade", 18, 7.5, { wall: "#f2dfb8", shutter: "#2f6fb5" }) }));
    const brickWall = lam("cafeBrick", () => ({ map: rep(brick(), 5, 1.4) }));
    const oak = lam("cafeOak", () => ({ color: "#a86a3a" }));
    const darkOak = lam("cafeDarkOak", () => ({ color: "#6e4226" }));
    const creamTop = lam("cafeTableTop", () => ({ color: "#f6ebd4" }));
    const iron = lam("cafeIron", () => ({ color: "#343944" }));
    const awning = lam("cafeAwning", () => ({ map: cafeAwningTex(), side: THREE.DoubleSide }));
    const roofM = lam("cafeRoof", () => ({ map: roofHD("#c4553d", false), side: THREE.DoubleSide }));
    const brass = lam("cafeBrass", () => ({ color: "#e0b048" }));
    const steel = lam("cafeSteel", () => ({ color: "#c9cfd8" }));
    const cupWhite = lam("cupWhite", () => ({ color: "#f7f3ea" }));
    const coffeeBrown = lam("coffeeBrown", () => ({ color: "#8c542e" }));
    const doorWood = lam("doorWood", () => ({ color: "#9c5e34" }));
    const cafeGlassTex = ctex("cafeGlass", 256, 160, (g) => {
      g.fillStyle = "#5c3f34"; g.fillRect(0, 0, 256, 160);
      const gr = g.createLinearGradient(0, 0, 0, 160);
      gr.addColorStop(0, "#ffe4ad"); gr.addColorStop(1, "#e8a862");
      g.fillStyle = gr; g.fillRect(10, 10, 236, 140);
      // tirai kafe lembut di bagian atas + bingkai kayu jendela (tanpa teks)
      g.fillStyle = "#c84836";
      for (let i = 0; i < 6; i++) { g.beginPath(); g.arc(28 + i * 40, 14, 22, 0, Math.PI); g.fill(); }
      g.fillStyle = "#5c3f34";
      g.fillRect(123, 10, 10, 140); g.fillRect(10, 76, 236, 10);
      g.fillStyle = "rgba(255,255,255,0.28)";
      g.beginPath(); g.moveTo(24, 24); g.lineTo(74, 24); g.lineTo(42, 136); g.lineTo(24, 136); g.closePath(); g.fill();
    });
    const glassWarm = lam("glassWarm", () => ({ map: cafeGlassTex, emissive: "#ffbe6b", emissiveIntensity: 0.22 }));

    // ---- 1. Bangunan Utama Kafe Restful (x = -9..9, z = -10..-18) ----
    b.add(boxGeo(V(-9, D0, -18), V(9, D0 + 1.8, -10.2), 3), brickWall);
    b.add(quad(V(-9, D0 + 1.8, -10.18), V(9, D0 + 1.8, -10.18), V(9, D0 + 6.4, -10.18), V(-9, D0 + 6.4, -10.18)), creamWall);
    b.add(boxGeo(V(-9, D0 + 1.8, -18), V(9, D0 + 6.4, -10.25)), lam("cafeSolidWall", () => ({ color: "#f2dfb8" })));
    // Atap miring + cornice hangat
    b.add(boxGeo(V(-9.3, D0 + 6.3, -18.2), V(9.3, D0 + 6.65, -9.9)), darkOak);
    b.add(quad(V(-9.4, D0 + 6.6, -9.7), V(9.4, D0 + 6.6, -9.7), V(9.4, D0 + 9.2, -14), V(-9.4, D0 + 9.2, -14), 5, 2), roofM);
    b.add(quad(V(9.4, D0 + 6.6, -18.3), V(-9.4, D0 + 6.6, -18.3), V(-9.4, D0 + 9.2, -14), V(9.4, D0 + 9.2, -14), 5, 2), roofM);

    // Pintu ayun dapur di tengah fasad (x = -1.3..1.3) + jendela lengkung kafe hangat
    b.add(boxGeo(V(-1.45, D0, -10.22), V(1.45, D0 + 2.7, -9.98)), darkOak);
    for (const sx of [-0.65, 0.65]) {
      b.add(boxGeo(V(sx - 0.58, D0 + 0.05, -10.02), V(sx + 0.58, D0 + 2.45, -9.92)), doorWood);
      b.add(new THREE.CylinderGeometry(0.24, 0.24, 0.14, 14).rotateX(Math.PI / 2), glassWarm, new THREE.Matrix4().makeTranslation(sx, D0 + 1.82, -9.97));
    }
    for (const wx of [-5.2, 5.2]) {
      b.add(boxGeo(V(wx - 1.9, D0 + 1.4, -10.16), V(wx + 1.9, D0 + 3.6, -9.98)), darkOak);
      b.add(boxGeo(V(wx - 1.7, D0 + 1.55, -10.1), V(wx + 1.7, D0 + 3.45, -9.94)), glassWarm);
    }

    // Kanopi bergaris merah-krem di atas beranda (z = -10.2 .. -6.0)
    b.add(quad(V(-8.8, D0 + 2.95, -5.8), V(8.8, D0 + 2.95, -5.8), V(8.8, D0 + 4.15, -10.2), V(-8.8, D0 + 4.15, -10.2), 2.5, 1), awning);
    for (const px of [-8.2, -3.8, 3.8, 8.2]) {
      b.add(new THREE.CylinderGeometry(0.07, 0.08, 3.0, 10).translate(0, 1.5, 0), iron, new THREE.Matrix4().makeTranslation(px, D0, -6.0));
    }

    // Ikon cangkir kopi 3D besar di atas kanopi (simbol Kafe Restful, tanpa teks)
    b.add(boxGeo(V(-2.4, D0 + 4.15, -10.1), V(2.4, D0 + 4.45, -9.4)), darkOak);
    b.add(new THREE.CylinderGeometry(1.15, 0.85, 0.2, 20).translate(0, D0 + 4.55, -9.7), cupWhite, new THREE.Matrix4().makeTranslation(0, 0, 0));
    b.add(new THREE.CylinderGeometry(0.88, 0.62, 1.25, 20).translate(0, D0 + 5.25, -9.7), cupWhite, new THREE.Matrix4().makeTranslation(0, 0, 0));
    b.add(new THREE.CylinderGeometry(0.82, 0.82, 0.08, 20).translate(0, D0 + 5.88, -9.7), coffeeBrown, new THREE.Matrix4().makeTranslation(0, 0, 0));
    b.add(new THREE.TorusGeometry(0.36, 0.11, 10, 18, Math.PI).rotateZ(-Math.PI / 2), cupWhite, new THREE.Matrix4().makeTranslation(0.84, D0 + 5.3, -9.7));

    // Meja bar espresso terbuka di COUNTER_AT (z = -7.8)
    const cx = COUNTER_AT[0], cz = COUNTER_AT[2];
    b.add(boxGeo(V(cx - 3.2, D0, cz - 0.5), V(cx + 3.2, D0 + 1.05, cz + 0.45)), oak);
    b.add(boxGeo(V(cx - 3.35, D0 + 1.05, cz - 0.6), V(cx + 3.35, D0 + 1.15, cz + 0.55)), creamTop);
    // Mesin espresso kuningan + cerobong + tumpukan cangkir
    b.add(boxGeo(V(cx - 1.9, D0 + 1.15, cz - 0.35), V(cx - 0.7, D0 + 1.9, cz + 0.25)), steel);
    b.add(new THREE.CylinderGeometry(0.28, 0.28, 0.48, 14).translate(cx - 1.3, D0 + 2.1, cz - 0.05), brass, new THREE.Matrix4());
    for (let k = 0; k < 4; k++) {
      b.add(new THREE.CylinderGeometry(0.09, 0.07, 0.14, 12).translate(cx + 1.4 + (k % 2) * 0.24, D0 + 1.22 + Math.floor(k / 2) * 0.14, cz), cupWhite, new THREE.Matrix4());
    }

    // ---- 2. Meja Budi + Meja Teman Sebelah + Meja Latar ----
    roundTable(b, BUDI_TABLE[0], D0, BUDI_TABLE[2], oak, iron, creamTop);
    chair(b, BUDI_TABLE[0] - 1.05, D0, BUDI_TABLE[2] - 0.38, Math.PI * 0.22, oak);
    chair(b, BUDI_TABLE[0] + 1.05, D0, BUDI_TABLE[2] - 0.38, -Math.PI * 0.22, oak);

    roundTable(b, NEIGHBOR_TABLE[0], D0, NEIGHBOR_TABLE[2], oak, iron, creamTop);
    for (const [dx, dz, yaw] of [[-0.95, 0.1, Math.PI / 2], [0.95, 0.1, -Math.PI / 2], [0, -0.95, 0]] as const) {
      chair(b, NEIGHBOR_TABLE[0] + dx, D0, NEIGHBOR_TABLE[2] + dz, yaw, oak);
      b.add(new THREE.CylinderGeometry(0.06, 0.05, 0.11, 10).translate(NEIGHBOR_TABLE[0] + dx * 0.32, D0 + 0.86, NEIGHBOR_TABLE[2] + dz * 0.32), cupWhite, new THREE.Matrix4());
    }

    for (const [tx, tz] of [[-5.6, -1.6], [6.2, -3.2]] as const) {
      roundTable(b, tx, D0, tz, oak, iron, creamTop);
      chair(b, tx - 0.88, D0, tz, Math.PI / 2, oak);
      chair(b, tx + 0.88, D0, tz, -Math.PI / 2, oak);
    }

    // ---- 3. Set Hook di HOOK_TABLE (x = -28, z = -2) ----
    const hx = HOOK_TABLE[0], hz = HOOK_TABLE[2];
    b.add(boxGeo(V(hx - 4.5, D0, hz - 7.5), V(hx + 4.5, D0 + 5.6, hz - 4.5)), lam("hookWall", () => ({ color: "#e8c494" })));
    b.add(quad(V(hx - 4.2, D0 + 2.8, hz - 2.6), V(hx + 4.2, D0 + 2.8, hz - 2.6), V(hx + 4.2, D0 + 3.6, hz - 4.5), V(hx - 4.2, D0 + 3.6, hz - 4.5), 1.5, 1), awning);
    b.add(boxGeo(V(hx - 1.2, D0, hz - 4.55), V(hx + 1.2, D0 + 2.5, hz - 4.35)), darkOak);
    b.add(boxGeo(V(hx - 1.0, D0 + 0.05, hz - 4.4), V(hx + 1.0, D0 + 2.35, hz - 4.28)), doorWood);
    roundTable(b, hx, D0, hz, oak, iron, creamTop);
    chair(b, hx - 1.02, D0, hz - 0.32, Math.PI * 0.22, oak);

    b.build(this.group);

    // ---- 4. Meja-meja tambahan alun-alun (untuk adegan jutaan tamu di Shot 17) ----
    const pb = new Batch();
    for (let row = 0; row < 4; row++) {
      for (let col = -3; col <= 3; col++) {
        if (row === 0 && Math.abs(col) <= 1) continue;
        const px = col * 4.4 + (row % 2 ? 1.8 : 0), pz = 5.5 + row * 5.2;
        roundTable(pb, px, D0, pz, oak, iron, creamTop);
        pb.add(new THREE.CylinderGeometry(0.065, 0.05, 0.12, 10).translate(px, D0 + 0.86, pz), cupWhite, new THREE.Matrix4());
      }
    }
    pb.build(this.plazaGroup);
    this.plazaGroup.visible = false;
    this.group.add(this.plazaGroup);

    // ---- 5. Properti meja dinamis Budi & Hook ----
    this.budiCup = coffeeCupMesh(cupWhite, coffeeBrown);
    this.budiCup.position.set(BUDI_TABLE[0] + 0.08, D0 + 0.8, BUDI_TABLE[2] + 0.05);
    this.hookCup = coffeeCupMesh(cupWhite, coffeeBrown);
    this.hookCup.position.set(hx - 0.1, D0 + 0.8, hz + 0.05);

    const cardTex = ctex("nameCard", 256, 160, (g) => {
      g.fillStyle = "#fcf7e6"; g.fillRect(0, 0, 256, 160);
      g.strokeStyle = "#241726"; g.lineWidth = 10; g.strokeRect(6, 6, 244, 148);
      g.fillStyle = "#2f6fb5"; g.beginPath(); g.arc(64, 72, 26, 0, 7); g.fill();
      g.fillStyle = "#4a4452"; g.fillRect(112, 52, 104, 14); g.fillRect(112, 82, 82, 12);
    });
    this.itemCard = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.02, 0.18), lam("itemCard", () => ({ map: cardTex })));
    this.itemCard.position.set(BUDI_TABLE[0] - 0.24, D0 + 0.81, BUDI_TABLE[2] + 0.14);
    this.itemCard.rotation.y = 0.25;

    const markerTex = ctex("tableMarker", 160, 160, (g) => {
      g.fillStyle = "#e8bc4c"; g.fillRect(0, 0, 160, 160);
      g.strokeStyle = "#241726"; g.lineWidth = 10; g.strokeRect(6, 6, 148, 148);
      g.fillStyle = "#241726";
      for (const [dx, dy] of [[48, 80], [80, 80], [112, 80]]) { g.beginPath(); g.arc(dx, dy, 12, 0, 7); g.fill(); }
    });
    this.itemMarker = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.22, 0.08), lam("itemMarker", () => ({ map: markerTex })));
    this.itemMarker.position.set(BUDI_TABLE[0] + 0.02, D0 + 0.91, BUDI_TABLE[2] - 0.12);

    const recTex = ctex("receiptProp", 180, 240, (g) => {
      g.fillStyle = "#fcf7e8"; g.fillRect(0, 0, 180, 240);
      g.strokeStyle = "#241726"; g.lineWidth = 8; g.strokeRect(6, 6, 168, 228);
      g.fillStyle = "#b57a4a"; g.beginPath(); g.arc(90, 58, 22, 0, 7); g.fill();
      g.fillStyle = "#4a4452"; g.fillRect(36, 102, 108, 12); g.fillRect(36, 130, 88, 12);
      g.strokeStyle = "#2f8f4e"; g.lineWidth = 12; g.beginPath(); g.moveTo(54, 176); g.lineTo(82, 200); g.lineTo(130, 154); g.stroke();
    });
    this.itemReceipt = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.018, 0.26), lam("itemReceipt", () => ({ map: recTex })));
    this.itemReceipt.position.set(BUDI_TABLE[0] + 0.24, D0 + 0.81, BUDI_TABLE[2] + 0.14);
    this.itemReceipt.rotation.y = -0.3;

    // Gulungan akta kelahiran di atas meja (Shot 11)
    this.itemScroll = new THREE.Group();
    const paperM = lam("scrollPaper", () => ({ color: "#f6e7c1" }));
    const ribbonM = lam("scrollRibbon", () => ({ color: "#c8323a" }));
    this.itemScroll.add(new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.56, 14).rotateZ(Math.PI / 2), paperM));
    this.itemScroll.add(new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.08, 14).rotateZ(Math.PI / 2), ribbonM));
    this.itemScroll.position.set(BUDI_TABLE[0] - 0.08, D0 + 0.88, BUDI_TABLE[2] + 0.08);
    this.itemScroll.rotation.y = 0.2;

    this.group.add(this.budiCup, this.hookCup, this.itemCard, this.itemMarker, this.itemReceipt, this.itemScroll);
  }

  pose(s: TablePropState) {
    this.budiCup.visible = s.budiCup;
    this.hookCup.visible = s.hookCup;
    this.itemCard.visible = s.budiItems >= 1;
    this.itemMarker.visible = s.budiItems >= 2;
    this.itemReceipt.visible = s.budiItems >= 3;
    this.itemScroll.visible = s.budiScroll;
    this.plazaGroup.visible = s.plazaTables;
  }
}
