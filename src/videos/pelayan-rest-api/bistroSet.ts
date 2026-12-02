// Set bangunan & properti cerita "Pelayan Restoran Bernama REST API":
// 1. Zona Hook (-26): gerbang besi database dengan rak server bercahaya hangat di balik pintu geser + gembok emas.
// 2. Zona Bistro & Dapur (0): area makan teras, tali pembatas, fasad pemisah dengan pintu ayun dapur + loket gembok,
//    dapur terbuka (kulkas besar berayun, kompor+panci, konter kasir+label harga, mode berantakan, & skalabilitas Shot 19).
// 3. Zona Arsitektur (+26): papan cetak biru REST, dinding kaca perisai Shot 12, kotak aplikasi + kunci emas bocor Shot 13.
import * as THREE from "three";
import { Batch, V, lam, quad, boxGeo } from "../../engine/build";
import { ctex, roofHD, brick, rep } from "../../engine/paint";
import {
  D0, HOOK_AT, ARCH_AT, BISTRO_AT, MAIN_TABLE, SIDE_TABLE_L, SIDE_TABLE_R,
  KITCHEN_FRIDGE, KITCHEN_STOVE, KITCHEN_CASHIER, BistroState,
} from "./story";

const roundTable = (b: Batch, x: number, y: number, z: number, wood: THREE.Material, iron: THREE.Material, top: THREE.Material) => {
  b.add(new THREE.CylinderGeometry(0.055, 0.065, 0.74, 10).translate(0, 0.37, 0), iron, new THREE.Matrix4().makeTranslation(x, y, z));
  b.add(new THREE.CylinderGeometry(0.32, 0.36, 0.04, 14).translate(0, 0.02, 0), iron, new THREE.Matrix4().makeTranslation(x, y, z));
  b.add(new THREE.CylinderGeometry(0.56, 0.56, 0.06, 20).translate(0, 0.76, 0), wood, new THREE.Matrix4().makeTranslation(x, y, z));
  b.add(new THREE.CylinderGeometry(0.45, 0.45, 0.015, 20).translate(0, 0.795, 0), top, new THREE.Matrix4().makeTranslation(x, y, z));
};

const chair = (b: Batch, x: number, y: number, z: number, yaw: number, wood: THREE.Material) => {
  const m = new THREE.Matrix4().makeRotationY(yaw).setPosition(x, y, z);
  b.add(boxGeo(V(-0.22, 0.42, -0.22), V(0.22, 0.48, 0.22)), wood, m);
  b.add(boxGeo(V(-0.22, 0.48, -0.22), V(0.22, 0.96, -0.15)), wood, m);
  for (const sx of [-0.17, 0.17]) for (const sz of [-0.17, 0.17]) {
    b.add(boxGeo(V(sx - 0.03, 0, sz - 0.03), V(sx + 0.03, 0.43, sz + 0.03)), wood, m);
  }
};

const makePadlock = (goldMat: THREE.Material, steelMat: THREE.Material) => {
  const g = new THREE.Group();
  const body = new THREE.Mesh(boxGeo(V(-0.22, -0.24, -0.09), V(0.22, 0.16, 0.09)), goldMat);
  const shackle = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.038, 10, 18, Math.PI), steelMat);
  shackle.position.set(0, 0.16, 0);
  const keyhole = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.19, 10).rotateX(Math.PI / 2), lam("lockHole", () => ({ color: "#241726" })));
  keyhole.position.set(0, -0.04, 0);
  g.add(body, shackle, keyhole);
  g.traverse((o) => { if ((o as THREE.Mesh).isMesh) o.castShadow = true; });
  return g;
};

const makeGoldKey = (goldMat: THREE.Material) => {
  const g = new THREE.Group();
  const bow = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.035, 10, 18), goldMat);
  bow.position.set(-0.26, 0, 0);
  const shaft = new THREE.Mesh(boxGeo(V(-0.14, -0.03, -0.03), V(0.32, 0.03, 0.03)), goldMat);
  const tooth1 = new THREE.Mesh(boxGeo(V(0.14, -0.11, -0.025), V(0.20, -0.03, 0.025)), goldMat);
  const tooth2 = new THREE.Mesh(boxGeo(V(0.24, -0.13, -0.025), V(0.30, -0.03, 0.025)), goldMat);
  g.add(bow, shaft, tooth1, tooth2);
  g.traverse((o) => { if ((o as THREE.Mesh).isMesh) o.castShadow = true; });
  return g;
};

export class BistroSet {
  group = new THREE.Group();
  private hookGateL: THREE.Mesh;
  private hookGateR: THREE.Mesh;
  private hookLock: THREE.Group;
  private doorL: THREE.Group;
  private doorR: THREE.Group;
  private barrierGroup = new THREE.Group();
  private padlockMain: THREE.Group;
  private padlockWindow: THREE.Group;
  private fridgeDoor: THREE.Group;
  private priceBoardNormal: THREE.Mesh;
  private priceBoardZero: THREE.Mesh;
  private stoveClean: THREE.Group;
  private stoveExploded: THREE.Group;
  private messGroup = new THREE.Group();
  private kitchenGroup = new THREE.Group();
  private tableMeal: THREE.Group;
  private tableMenu: THREE.Group;
  private archShieldGroup = new THREE.Group();
  private archBoxGroup = new THREE.Group();
  private archGoldKey: THREE.Group;

  constructor() {
    const oak = lam("bOak", () => ({ color: "#a86a3a" }));
    const darkOak = lam("bDarkOak", () => ({ color: "#6e4226" }));
    const creamTop = lam("bCreamTop", () => ({ color: "#f6ebd4" }));
    const creamWall = lam("bCreamWall", () => ({ color: "#f2dfb8" }));
    const brickMat = lam("bBrick", () => ({ map: rep(brick(), 4, 1.4) }));
    const iron = lam("bIron", () => ({ color: "#343944" }));
    const steel = lam("bSteel", () => ({ color: "#c9cfd8" }));
    const brass = lam("bBrass", () => ({ color: "#e8bc4c" }));
    const redMat = lam("bRed", () => ({ color: "#d43b3b" }));
    const blueMat = lam("bBlue", () => ({ color: "#2f6fb5" }));
    const doorWood = lam("bDoorWood", () => ({ color: "#9c5e34" }));
    const roofM = lam("bRoof", () => ({ map: roofHD("#c4553d", false), side: THREE.DoubleSide }));
    const copper = lam("bCopper", () => ({ color: "#d4763c" }));
    const fridgeBlue = lam("bFridge", () => ({ color: "#dcecf8" }));
    const glassMat = lam("bGlass", () => ({ color: "#cfe9ff", transparent: true, opacity: 0.45 }));

    const awningTex = ctex("bistroAwning", 256, 128, (g) => {
      for (let i = 0; i < 8; i++) {
        g.fillStyle = i % 2 === 0 ? "#c84836" : "#f7ebd2";
        g.fillRect(i * 32, 0, 32, 128);
      }
    });
    const awning = lam("bAwning", () => ({ map: awningTex, side: THREE.DoubleSide }));

    // =========================================================================
    // 1. ZONA HOOK (-26, 0, 0): Lemari Server Database + Pintu Besi Geser
    // =========================================================================
    const hb = new Batch();
    const hx = HOOK_AT[0], hz = HOOK_AT[2];
    // Dinding vault server & rak database bercahaya di belakang
    hb.add(boxGeo(V(hx - 4.2, D0, hz - 5.0), V(hx + 4.2, D0 + 5.2, hz - 3.6)), lam("vaultWall", () => ({ color: "#4e5668" })));
    hb.add(boxGeo(V(hx - 1.7, D0, hz - 3.65), V(hx + 1.7, D0 + 3.2, hz - 2.3)), iron);
    // Rak server bercahaya hangat + lampu indikator cyan/hijau/emas di dalam
    hb.add(boxGeo(V(hx - 1.1, D0 + 0.15, hz - 3.55), V(hx + 1.1, D0 + 2.75, hz - 2.9)), lam("srvRack", () => ({ color: "#2d3544" })));
    const ledCyan = lam("srvLedCyan", () => ({ color: "#5ce1e6", emissive: "#5ce1e6", emissiveIntensity: 0.85 }));
    const ledGold = lam("srvLedGold", () => ({ color: "#ffd85a", emissive: "#ffd85a", emissiveIntensity: 0.75 }));
    for (let row = 0; row < 5; row++) {
      const y = D0 + 0.45 + row * 0.46;
      hb.add(boxGeo(V(hx - 0.9, y, hz - 2.92), V(hx + 0.9, y + 0.14, hz - 2.86)), row % 2 ? ledCyan : ledGold);
    }
    // Tiang bingkai gerbang depan di z = -2.2
    hb.add(boxGeo(V(hx - 1.85, D0, hz - 2.35), V(hx - 1.45, D0 + 3.25, hz - 1.95)), iron);
    hb.add(boxGeo(V(hx + 1.45, D0, hz - 2.35), V(hx + 1.85, D0 + 3.25, hz - 1.95)), iron);
    hb.add(boxGeo(V(hx - 1.95, D0 + 3.05, hz - 2.4), V(hx + 1.95, D0 + 3.45, hz - 1.9)), iron);
    hb.build(this.group);

    // Pintu besi geser kanan-kiri
    const gateGeo = boxGeo(V(-0.72, D0 + 0.04, -0.06), V(0.72, D0 + 3.02, 0.06));
    const gateMat = lam("vaultGate", () => ({ color: "#687387" }));
    this.hookGateL = new THREE.Mesh(gateGeo, gateMat);
    this.hookGateR = new THREE.Mesh(gateGeo, gateMat);
    this.hookGateL.castShadow = this.hookGateR.castShadow = true;
    this.hookGateL.position.set(hx - 0.72, 0, hz - 2.15);
    this.hookGateR.position.set(hx + 0.72, 0, hz - 2.15);
    this.hookLock = makePadlock(brass, steel);
    this.hookLock.position.set(hx, D0 + 1.55, hz - 2.02);
    this.hookLock.scale.setScalar(1.35);
    this.group.add(this.hookGateL, this.hookGateR, this.hookLock);

    // =========================================================================
    // 2. ZONA BISTRO & DAPUR TERBUKA (0, 0, -4.2)
    // =========================================================================
    const bb = new Batch();
    // Area makan teras: meja utama + 2 meja samping
    roundTable(bb, MAIN_TABLE[0], D0, MAIN_TABLE[2], oak, iron, creamTop);
    chair(bb, MAIN_TABLE[0] - 0.95, D0, MAIN_TABLE[2] - 0.15, Math.PI * 0.38, oak);
    chair(bb, MAIN_TABLE[0] + 0.98, D0, MAIN_TABLE[2] - 0.55, -Math.PI * 0.22, oak);

    roundTable(bb, SIDE_TABLE_L[0], D0, SIDE_TABLE_L[2], oak, iron, creamTop);
    chair(bb, SIDE_TABLE_L[0] - 0.85, D0, SIDE_TABLE_L[2], Math.PI / 2, oak);
    chair(bb, SIDE_TABLE_L[0] + 0.85, D0, SIDE_TABLE_L[2], -Math.PI / 2, oak);

    roundTable(bb, SIDE_TABLE_R[0], D0, SIDE_TABLE_R[2], oak, iron, creamTop);
    chair(bb, SIDE_TABLE_R[0] - 0.85, D0, SIDE_TABLE_R[2], Math.PI / 2, oak);
    chair(bb, SIDE_TABLE_R[0] + 0.85, D0, SIDE_TABLE_R[2], -Math.PI / 2, oak);

    // Dinding fasad pembatas antara ruang makan & dapur di z = -4.2 (berlubang pintu di tengah x = -1.25..1.25)
    const fz = BISTRO_AT[2];
    bb.add(boxGeo(V(-5.8, D0, fz - 0.22), V(-1.25, D0 + 1.1, fz + 0.22), 2), brickMat);
    bb.add(boxGeo(V(-5.8, D0 + 1.1, fz - 0.2), V(-1.25, D0 + 3.2, fz + 0.2)), creamWall);
    // Sayap kanan memiliki jendela loket penyerahan di x = 1.9..3.6 (y = 1.1..2.3)
    bb.add(boxGeo(V(1.25, D0, fz - 0.22), V(5.8, D0 + 1.1, fz + 0.22), 2), brickMat);
    bb.add(boxGeo(V(1.25, D0 + 1.1, fz - 0.2), V(1.9, D0 + 3.2, fz + 0.2)), creamWall);
    bb.add(boxGeo(V(3.6, D0 + 1.1, fz - 0.2), V(5.8, D0 + 3.2, fz + 0.2)), creamWall);
    bb.add(boxGeo(V(1.9, D0 + 2.35, fz - 0.2), V(3.6, D0 + 3.2, fz + 0.2)), creamWall);
    // Ambang meja loket + kusen pintu tengah
    bb.add(boxGeo(V(1.85, D0 + 1.05, fz - 0.35), V(3.65, D0 + 1.18, fz + 0.35)), oak);
    bb.add(boxGeo(V(-1.35, D0, fz - 0.26), V(-1.2, D0 + 2.75, fz + 0.26)), darkOak);
    bb.add(boxGeo(V(1.2, D0, fz - 0.26), V(1.35, D0 + 2.75, fz + 0.26)), darkOak);
    bb.add(boxGeo(V(-1.35, D0 + 2.6, fz - 0.26), V(1.35, D0 + 3.2, fz + 0.26)), creamWall);
    // Kanopi bergaris merah-krem di atas fasad depan (cukup tinggi y = 3.2..4.1 agar tidak menghalangi kamera dalam)
    bb.add(quad(V(-5.9, D0 + 3.15, fz + 1.8), V(5.9, D0 + 3.15, fz + 1.8), V(5.9, D0 + 3.85, fz + 0.15), V(-5.9, D0 + 3.85, fz + 0.15), 2.5, 1), awning);
    bb.build(this.group);

    // Pintu ayun ganda dapur
    this.doorL = new THREE.Group();
    this.doorL.position.set(-1.22, D0, fz);
    const dlMesh = new THREE.Mesh(boxGeo(V(0, 0.04, -0.06), V(1.2, 2.55, 0.06)), doorWood);
    const dlGlass = new THREE.Mesh(boxGeo(V(0.35, 1.55, -0.08), V(0.88, 2.25, 0.08)), glassMat);
    this.doorL.add(dlMesh, dlGlass);

    this.doorR = new THREE.Group();
    this.doorR.position.set(1.22, D0, fz);
    const drMesh = new THREE.Mesh(boxGeo(V(-1.2, 0.04, -0.06), V(0, 2.55, 0.06)), doorWood);
    const drGlass = new THREE.Mesh(boxGeo(V(-0.88, 1.55, -0.08), V(-0.35, 2.25, 0.08)), glassMat);
    this.doorR.add(drMesh, drGlass);

    this.padlockMain = makePadlock(brass, steel);
    this.padlockMain.position.set(0, D0 + 1.35, fz + 0.18);
    this.padlockWindow = makePadlock(brass, steel);
    this.padlockWindow.position.set(2.75, D0 + 1.75, fz + 0.25);
    this.padlockWindow.scale.setScalar(0.8);
    this.group.add(this.doorL, this.doorR, this.padlockMain, this.padlockWindow);

    // Tali pembatas VIP merah di depan teras (z = -2.0)
    const brb = new Batch();
    for (const px of [-2.4, -0.8, 0.8, 2.4]) {
      brb.add(new THREE.CylinderGeometry(0.05, 0.06, 0.95, 10).translate(px, D0 + 0.48, -2.0), brass, new THREE.Matrix4());
      brb.add(new THREE.CylinderGeometry(0.18, 0.2, 0.05, 12).translate(px, D0 + 0.025, -2.0), brass, new THREE.Matrix4());
    }
    brb.add(new THREE.CylinderGeometry(0.04, 0.04, 1.6, 8).rotateZ(Math.PI / 2).translate(-1.6, D0 + 0.85, -2.0), redMat, new THREE.Matrix4());
    brb.add(new THREE.CylinderGeometry(0.04, 0.04, 1.6, 8).rotateZ(Math.PI / 2).translate(1.6, D0 + 0.85, -2.0), redMat, new THREE.Matrix4());
    brb.build(this.barrierGroup);
    this.group.add(this.barrierGroup);

    // ---- Interior Dapur Terbuka (berpusat di [0, 0, -7.2] agar mudah diskalakan di Shot 19!) ----
    this.kitchenGroup.position.set(0, D0, -7.2);
    const kb = new Batch();
    const kTileTex = ctex("kTile", 128, 128, (g) => {
      g.fillStyle = "#f4ebd8"; g.fillRect(0, 0, 128, 128);
      g.fillStyle = "#d9c2a3"; g.fillRect(0, 0, 64, 64); g.fillRect(64, 64, 64, 64);
    });
    const kTile = lam("kTile", () => ({ map: rep(kTileTex, 6, 4) }));
    // Lantai dapur + dinding belakang & samping (koordinat lokal terhadap [0, 0, -7.2])
    kb.add(quad(V(-5.8, 0.03, 2.9), V(5.8, 0.03, 2.9), V(5.8, 0.03, -3.2), V(-5.8, 0.03, -3.2)), kTile);
    kb.add(boxGeo(V(-5.8, 0, -3.4), V(5.8, 3.6, -3.0)), creamWall);
    kb.add(boxGeo(V(-5.8, 0, -3.2), V(-5.4, 3.6, 2.9)), creamWall);
    kb.add(boxGeo(V(5.4, 0, -3.2), V(5.8, 3.6, 2.9)), creamWall);
    // Atap miring + tingkat atas dapur & cerobong agar tampak dramatis saat diperbesar di Shot 19
    kb.add(quad(V(-6.0, 3.6, 3.0), V(6.0, 3.6, 3.0), V(6.0, 5.2, -0.2), V(-6.0, 5.2, -0.2), 4, 1.5), roofM);
    kb.add(quad(V(6.0, 3.6, -3.5), V(-6.0, 3.6, -3.5), V(-6.0, 5.2, -0.2), V(6.0, 5.2, -0.2), 4, 1.5), roofM);
    kb.add(boxGeo(V(-2.4, 4.2, -2.0), V(2.4, 5.8, 0.8)), creamWall);
    kb.add(quad(V(-2.6, 5.8, 1.0), V(2.6, 5.8, 1.0), V(2.6, 6.7, -0.6), V(-2.6, 6.7, -0.6), 2, 1), roofM);
    kb.add(quad(V(2.6, 5.8, -2.2), V(-2.6, 5.8, -2.2), V(-2.6, 6.7, -0.6), V(2.6, 6.7, -0.6), 2, 1), roofM);
    kb.add(boxGeo(V(1.6, 4.4, -2.5), V(2.5, 6.8, -1.6)), brickMat);

    // Kulkas Raksasa di lokal x = KITCHEN_FRIDGE[0] (-2.6), z = KITCHEN_FRIDGE[2] - (-7.2) = +0.7
    const fx = KITCHEN_FRIDGE[0], fzL = KITCHEN_FRIDGE[2] - (-7.2);
    kb.add(boxGeo(V(fx - 0.85, 0.04, fzL - 0.65), V(fx + 0.85, 2.35, fzL + 0.5)), fridgeBlue);
    // Isi rak dalam kulkas berwarna cerah (sedikit menonjol di depan z = fzL + 0.50 agar tidak tertutup boks luar)
    kb.add(boxGeo(V(fx - 0.72, 0.25, fzL + 0.46), V(fx + 0.72, 2.15, fzL + 0.52)), lam("fridgeIn", () => ({ color: "#8ec8f6" })));
    kb.add(boxGeo(V(fx - 0.72, 1.24, fzL + 0.48), V(fx + 0.72, 1.29, fzL + 0.68)), steel);
    kb.add(boxGeo(V(fx - 0.72, 0.68, fzL + 0.48), V(fx + 0.72, 0.73, fzL + 0.68)), steel);
    kb.add(new THREE.CylinderGeometry(0.18, 0.22, 0.26, 14).translate(fx - 0.28, 1.44, fzL + 0.62), lam("cakePink", () => ({ color: "#f48aa8" })), new THREE.Matrix4());
    kb.add(new THREE.CylinderGeometry(0.09, 0.09, 0.34, 10).translate(fx + 0.28, 1.48, fzL + 0.62), lam("milkWhite", () => ({ color: "#fffdf6" })), new THREE.Matrix4());
    kb.add(new THREE.SphereGeometry(0.16, 10, 8).translate(fx, 0.9, fzL + 0.62), lam("melonGreen", () => ({ color: "#68b848" })), new THREE.Matrix4());

    // Meja Kompor di lokal (0, 0, 0)
    kb.add(boxGeo(V(-1.1, 0.04, -0.55), V(1.1, 0.92, 0.55)), steel);
    kb.add(boxGeo(V(-1.15, 0.92, -0.6), V(1.15, 1.0, 0.6)), iron);
    // Rak bumbu di dinding belakang
    kb.add(boxGeo(V(-2.2, 1.85, -2.98), V(2.2, 1.98, -2.55)), oak);
    for (let i = 0; i < 6; i++) {
      kb.add(new THREE.CylinderGeometry(0.08, 0.08, 0.26, 10).translate(-1.6 + i * 0.62, 2.12, -2.74),
        lam("spice" + i, () => ({ color: ["#e04b3e", "#f2b838", "#5ea844", "#c45a9a", "#e87e38", "#4890c8"][i] })), new THREE.Matrix4());
    }

    // Konter Kasir di lokal x = KITCHEN_CASHIER[0] (2.8), z = KITCHEN_CASHIER[2] - (-7.2) = +0.8
    const kx = KITCHEN_CASHIER[0], kzL = KITCHEN_CASHIER[2] - (-7.2);
    kb.add(boxGeo(V(kx - 1.05, 0.04, kzL - 0.55), V(kx + 1.05, 1.05, kzL + 0.55)), oak);
    kb.add(boxGeo(V(kx - 0.35, 1.05, kzL - 0.25), V(kx + 0.35, 1.48, kzL + 0.25)), brass);
    kb.build(this.kitchenGroup);

    // Pintu Kulkas Berayun
    this.fridgeDoor = new THREE.Group();
    this.fridgeDoor.position.set(fx - 0.85, 0.04, fzL + 0.72);
    this.fridgeDoor.add(new THREE.Mesh(boxGeo(V(0, 0, -0.05), V(1.7, 2.31, 0.08)), fridgeBlue));
    this.fridgeDoor.add(new THREE.Mesh(boxGeo(V(1.48, 1.0, 0.08), V(1.56, 1.55, 0.16)), steel));
    this.kitchenGroup.add(this.fridgeDoor);

    // Papan Label Harga di Konter Kasir (normal vs nol!)
    const priceTexOk = ctex("priceOk", 180, 120, (g) => {
      g.fillStyle = "#fcf5df"; g.fillRect(0, 0, 180, 120);
      g.strokeStyle = "#241726"; g.lineWidth = 8; g.strokeRect(4, 4, 172, 112);
      g.fillStyle = "#e8bc4c";
      for (const cx of [48, 90, 132]) { g.beginPath(); g.arc(cx, 60, 18, 0, 7); g.fill(); g.stroke(); }
    });
    const priceTexZero = ctex("priceZero", 180, 120, (g) => {
      g.fillStyle = "#ffe5e5"; g.fillRect(0, 0, 180, 120);
      g.strokeStyle = "#d43838"; g.lineWidth = 10; g.strokeRect(4, 4, 172, 112);
      g.beginPath(); g.ellipse(90, 60, 28, 36, 0, 0, 7); g.stroke();
    });
    this.priceBoardNormal = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.44, 0.06), lam("pOk", () => ({ map: priceTexOk })));
    this.priceBoardZero = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.44, 0.06), lam("pZero", () => ({ map: priceTexZero })));
    this.priceBoardNormal.position.set(kx - 0.55, 1.32, kzL + 0.25);
    this.priceBoardZero.position.set(kx - 0.55, 1.32, kzL + 0.25);
    this.kitchenGroup.add(this.priceBoardNormal, this.priceBoardZero);

    // Kompor Bersih vs Gosong Meledak
    this.stoveClean = new THREE.Group();
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.24, 0.34, 16), copper);
    pot.position.set(-0.2, 1.18, 0);
    const flame = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.18, 12), lam("flameMat", () => ({ color: "#ff8c2a", emissive: "#ff6b1a", emissiveIntensity: 0.7 })));
    flame.position.set(-0.2, 1.02, 0);
    const recipeBook = new THREE.Mesh(boxGeo(V(0.3, 1.0, -0.2), V(0.85, 1.06, 0.25)), lam("recBook", () => ({ color: "#f6e7c2" })));
    this.stoveClean.add(pot, flame, recipeBook);

    this.stoveExploded = new THREE.Group();
    const sootMat = lam("sootMat", () => ({ color: "#36333a" }));
    const potTilted = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.24, 0.34, 16), sootMat);
    potTilted.position.set(-0.35, 1.12, 0.15); potTilted.rotation.set(0.6, 0.2, 0.8);
    const scorch = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.75, 0.03, 18), sootMat);
    scorch.position.set(0, 1.01, 0);
    this.stoveExploded.add(potTilted, scorch);
    this.kitchenGroup.add(this.stoveClean, this.stoveExploded);

    // Properti berantakan di lantai dapur (Shot 11)
    const mb = new Batch();
    mb.add(new THREE.CylinderGeometry(0.22, 0.18, 0.28, 12).rotateZ(1.15).translate(-1.3, 0.22, 1.1), copper, new THREE.Matrix4());
    mb.add(new THREE.CylinderGeometry(0.2, 0.16, 0.24, 12).rotateX(1.25).translate(1.1, 0.2, 1.4), steel, new THREE.Matrix4());
    mb.add(new THREE.CylinderGeometry(0.08, 0.08, 0.26, 10).rotateZ(1.4).translate(0.2, 0.1, 1.6), redMat, new THREE.Matrix4());
    mb.add(new THREE.CylinderGeometry(0.08, 0.08, 0.26, 10).rotateX(-1.4).translate(-0.5, 0.1, 1.8), brass, new THREE.Matrix4());
    mb.build(this.messGroup);
    this.kitchenGroup.add(this.messGroup);
    this.group.add(this.kitchenGroup);

    // Properti Meja Utama (buku menu terbuka & hidangan saji rapi)
    this.tableMenu = new THREE.Group();
    this.tableMenu.position.set(MAIN_TABLE[0] - 0.15, D0 + 0.82, MAIN_TABLE[2] + 0.05);
    this.tableMenu.add(new THREE.Mesh(boxGeo(V(-0.18, 0, -0.14), V(0, 0.03, 0.14)), blueMat));
    this.tableMenu.add(new THREE.Mesh(boxGeo(V(0, 0, -0.14), V(0.18, 0.03, 0.14)), creamTop));

    this.tableMeal = new THREE.Group();
    this.tableMeal.position.set(MAIN_TABLE[0] + 0.08, D0 + 0.81, MAIN_TABLE[2]);
    this.tableMeal.add(new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.18, 0.04, 18), lam("plateW", () => ({ color: "#faf6ee" }))));
    this.tableMeal.add(new THREE.Mesh(new THREE.SphereGeometry(0.14, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2), brass));
    this.group.add(this.tableMenu, this.tableMeal);

    // =========================================================================
    // 3. ZONA ARSITEKTUR (+26, 0, 0): Papan Cetak Biru, Dinding Perisai, Kotak Kunci Bocor
    // =========================================================================
    const ab = new Batch();
    const ax = ARCH_AT[0], az = ARCH_AT[2];
    const bpTex = ctex("archBlueprint", 512, 320, (g) => {
      g.fillStyle = "#1f4e84"; g.fillRect(0, 0, 512, 320);
      g.strokeStyle = "rgba(255,255,255,0.18)"; g.lineWidth = 2;
      for (let x = 0; x <= 512; x += 32) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 320); g.stroke(); }
      for (let y = 0; y <= 320; y += 32) { g.beginPath(); g.moveTo(0, y); g.lineTo(512, y); g.stroke(); }
      // Kiri: zona pengguna (lingkaran kepala + meja biru muda)
      g.strokeStyle = "#8ce0ff"; g.lineWidth = 8; g.strokeRect(36, 48, 170, 224);
      g.fillStyle = "#8ce0ff"; g.beginPath(); g.arc(121, 128, 32, 0, 7); g.fill();
      g.fillRect(76, 176, 90, 22);
      // Tengah: garis putus pemisah + panah dua arah
      g.strokeStyle = "#ffd85a"; g.setLineDash([14, 10]);
      g.beginPath(); g.moveTo(256, 30); g.lineTo(256, 290); g.stroke(); g.setLineDash([]);
      // Kanan: zona dapur data (rak tabung database oranye)
      g.strokeStyle = "#ffb86c"; g.lineWidth = 8; g.strokeRect(306, 48, 170, 224);
      for (let row = 0; row < 3; row++) {
        g.fillStyle = "#ffb86c"; g.fillRect(334, 82 + row * 56, 114, 34);
      }
    });
    ab.add(boxGeo(V(ax - 2.3, D0 + 0.7, az - 2.35), V(ax + 2.3, D0 + 3.5, az - 2.15)), oak);
    ab.add(quad(V(ax - 2.15, D0 + 0.85, az - 2.12), V(ax + 2.15, D0 + 0.85, az - 2.12), V(ax + 2.15, D0 + 3.35, az - 2.12), V(ax - 2.15, D0 + 3.35, az - 2.12)), lam("bpMat", () => ({ map: bpTex })));
    ab.add(boxGeo(V(ax - 1.9, D0, az - 2.3), V(ax - 1.75, D0 + 0.75, az - 2.15)), oak);
    ab.add(boxGeo(V(ax + 1.75, D0, az - 2.3), V(ax + 1.9, D0 + 0.75, az - 2.15)), oak);
    ab.build(this.group);

    // Dinding kaca + tiang baja pemisah Shot 12
    const sb = new Batch();
    sb.add(boxGeo(V(ax - 0.14, D0, az - 1.2), V(ax + 0.14, D0 + 2.6, az + 1.4)), glassMat);
    sb.add(boxGeo(V(ax - 0.18, D0, az - 1.25), V(ax + 0.18, D0 + 2.65, az - 1.05)), iron);
    sb.add(boxGeo(V(ax - 0.18, D0, az + 1.2), V(ax + 0.18, D0 + 2.65, az + 1.4)), iron);
    sb.add(new THREE.CylinderGeometry(0.45, 0.45, 0.14, 16).rotateZ(Math.PI / 2).translate(ax, D0 + 1.4, az + 0.1), brass, new THREE.Matrix4());
    sb.build(this.archShieldGroup);
    this.group.add(this.archShieldGroup);

    // Kotak file aplikasi + kunci emas bocor Shot 13
    const lb = new Batch();
    lb.add(boxGeo(V(ax - 0.75, D0, az - 0.4), V(ax + 0.75, D0 + 0.75, az + 0.4)), oak);
    lb.add(boxGeo(V(ax - 0.32, D0 + 0.75, az - 0.28), V(ax + 0.32, D0 + 1.22, az + 0.28)), blueMat);
    lb.build(this.archBoxGroup);
    this.archGoldKey = makeGoldKey(brass);
    this.archGoldKey.position.set(ax + 0.2, D0 + 1.08, az + 0.22);
    this.archGoldKey.scale.setScalar(1.25);
    this.archBoxGroup.add(this.archGoldKey);
    this.group.add(this.archBoxGroup);
  }

  pose(s: BistroState) {
    const hx = HOOK_AT[0];
    this.hookGateL.position.x = hx - 0.72 - (1 - s.hookSlam) * 0.65;
    this.hookGateR.position.x = hx + 0.72 + (1 - s.hookSlam) * 0.65;
    this.hookLock.visible = s.hookSlam > 0.7;

    const ang = s.doorOpen * (Math.PI * 0.46);
    this.doorL.rotation.y = -ang;
    this.doorR.rotation.y = ang;

    this.barrierGroup.visible = s.barrierUp;
    this.padlockMain.visible = s.padlockOn;
    this.padlockWindow.visible = s.padlockOn;

    this.fridgeDoor.rotation.y = -s.fridgeOpen * (Math.PI * 0.78);
    this.priceBoardNormal.visible = !s.priceZero;
    this.priceBoardZero.visible = s.priceZero;

    this.stoveClean.visible = !s.kitchenExploded;
    this.stoveExploded.visible = s.kitchenExploded;
    this.messGroup.visible = s.kitchenExploded;

    this.kitchenGroup.scale.setScalar(s.kitchenScale);
    this.kitchenGroup.position.z = -7.2 - (s.kitchenScale - 1) * 3.0;
    this.tableMeal.visible = s.tableMeal;
    this.tableMenu.visible = s.tableMenu;

    this.archShieldGroup.visible = s.archShield;
    this.archBoxGroup.visible = s.archLeakBox;
    this.archGoldKey.position.set(
      ARCH_AT[0] + (s.archKeyTaken ? 0.65 : 0.2),
      D0 + (s.archKeyTaken ? 1.48 : 1.08),
      ARCH_AT[2] + (s.archKeyTaken ? 0.45 : 0.22),
    );
    this.archGoldKey.rotation.z = s.archKeyTaken ? 0.35 : 0.1;
  }
}
