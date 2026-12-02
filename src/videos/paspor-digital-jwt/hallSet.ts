// Set bangunan & properti cerita "Paspor Digital yang Mustahil Dipalsukan: Cara Kerja JWT":
// 1. Zona Hook (-26): Gerbang Server Modern + Pos Satpam & Rak Server Bercahaya.
// 2. Zona Gedung Konser & Ruang Arsip (0): Fasad Gedung Konser Raksasa berpilar emas, Meja Buku Tamu (utuh vs patah jebol + kertas berantakan),
//    Palang Darurat Macet, Pilar Pemindai Paspor (tunggal & 3 gerbang mandiri), Stan Minuman Lobi, serta Ruang Arsip Pusat (rak map, menara berkas, meja arsip, telepon klasik & cangkir teh).
// 3. Zona Standar & Paspor (+26): Monumen 3-Blok Warna JWT (Header, Payload, Signature), Pedestal Paspor Digital,
//    Paspor Kaca Transparan Base64, dan Mesin Stempel Kriptografi Emas Raksasa!
import * as THREE from "three";
import { Batch, V, lam, quad, boxGeo } from "../../engine/build";
import { ctex, brick, rep, planks } from "../../engine/paint";
import {
  D0, HOOK_AT, HALL_AT, BOOK_TABLE, ARCHIVE_DESK, ARCHIVE_RACK, ARCH_AT, HallState,
} from "./story";

const makeGateScanner = (
  iron: THREE.Material,
  gold: THREE.Material,
  blueBody: THREE.Material,
  lightMat: THREE.Material,
) => {
  const g = new THREE.Group();
  const b = new Batch();
  for (const sx of [-1.05, 1.05]) {
    b.add(boxGeo(V(sx - 0.16, 0, -0.18), V(sx + 0.16, 2.35, 0.18)), blueBody);
    b.add(boxGeo(V(sx - 0.20, 0, -0.22), V(sx + 0.20, 0.16, 0.22)), iron);
    b.add(boxGeo(V(sx - 0.19, 2.28, -0.20), V(sx + 0.19, 2.42, 0.20)), gold);
  }
  // Lengkung/balok atas pemindai
  b.add(boxGeo(V(-1.25, 2.38, -0.22), V(1.25, 2.68, 0.22)), iron);
  b.add(boxGeo(V(-1.18, 2.43, 0.20), V(1.18, 2.63, 0.25)), gold);
  b.build(g);

  const orb = new THREE.Mesh(new THREE.SphereGeometry(0.20, 14, 12), lightMat);
  orb.position.set(0, 2.53, 0.28);
  g.add(orb);
  return { group: g, orb };
};

export class HallSet {
  group = new THREE.Group();
  private doorL: THREE.Group;
  private doorR: THREE.Group;
  private tableIntact = new THREE.Group();
  private tableBroken = new THREE.Group();
  private jammedBar = new THREE.Group();
  private singleScanner: { group: THREE.Group; orb: THREE.Mesh };
  private multiScanners = new THREE.Group();
  private stackMeshes: THREE.Mesh[] = [];
  private teaSet = new THREE.Group();
  private archMonument = new THREE.Group();
  private archPassportStand = new THREE.Group();
  private archGlassPassport = new THREE.Group();
  private archStampSet = new THREE.Group();
  private stampHead = new THREE.Group();
  private stampedSealGlow: THREE.Mesh;

  private matIdle: THREE.Material;
  private matOk: THREE.Material;
  private matAlarm: THREE.Material;

  constructor() {
    const oak = lam("jOak", () => ({ color: "#a86a3a" }));
    const darkOak = lam("jDarkOak", () => ({ color: "#6e4226" }));
    const creamWall = lam("jCreamWall", () => ({ color: "#f3e1bc" }));
    const gold = lam("jGold", () => ({ color: "#e8bc4c" }));
    const iron = lam("jIron", () => ({ color: "#343a46" }));
    const steel = lam("jSteel", () => ({ color: "#c9d0da" }));
    const royalRed = lam("jRoyalRed", () => ({ color: "#c83e37" }));
    const royalBlue = lam("jRoyalBlue", () => ({ color: "#2d5fa8" }));
    const paperWhite = lam("jPaper", () => ({ color: "#faf6ec" }));
    const folderCols = [
      lam("jFold0", () => ({ color: "#e26a48" })),
      lam("jFold1", () => ({ color: "#4d88c8" })),
      lam("jFold2", () => ({ color: "#e8bc4c" })),
      lam("jFold3", () => ({ color: "#56a868" })),
    ];
    const brickMat = lam("jBrick", () => ({ map: rep(brick(), 4, 1.4) }));
    const floorWood = lam("jFloorWood", () => ({ map: rep(planks(), 5, 5) }));
    const glassMat = lam("jGlass", () => ({ color: "#b8e4ff", transparent: true, opacity: 0.42 }));

    this.matIdle = lam("jScanIdle", () => ({ color: "#70d6ff", emissive: "#48b5e0", emissiveIntensity: 0.55 }));
    this.matOk = lam("jScanOk", () => ({ color: "#4cd964", emissive: "#38c952", emissiveIntensity: 0.95 }));
    this.matAlarm = lam("jScanAlarm", () => ({ color: "#ff3b30", emissive: "#ff2d20", emissiveIntensity: 1.15 }));

    const canopyTex = ctex("jwtHallCanopy", 256, 128, (g) => {
      for (let i = 0; i < 8; i++) {
        g.fillStyle = i % 2 === 0 ? "#c43c35" : "#f7ebd0";
        g.fillRect(i * 32, 0, 32, 128);
      }
      g.fillStyle = "#e8bc4c";
      g.fillRect(0, 112, 256, 16);
    });
    const canopyMat = lam("jCanopy", () => ({ map: canopyTex, side: THREE.DoubleSide }));

    // =========================================================================
    // 1. ZONA HOOK (-26, 0, 0): Pos Satpam & Gerbang Server
    // =========================================================================
    const hb = new Batch();
    const hx = HOOK_AT[0], hz = HOOK_AT[2];
    hb.add(boxGeo(V(hx - 4.2, D0, hz - 4.8), V(hx + 4.2, D0 + 5.0, hz - 3.4)), lam("jHookWall", () => ({ color: "#4a5468" })));
    // Rak server bercahaya di belakang gerbang
    hb.add(boxGeo(V(hx - 1.3, D0 + 0.1, hz - 3.35), V(hx + 1.3, D0 + 2.9, hz - 2.65)), iron);
    const ledCyan = lam("jLedCyan", () => ({ color: "#5ce1e6", emissive: "#5ce1e6", emissiveIntensity: 0.85 }));
    const ledGold = lam("jLedGold", () => ({ color: "#ffd85a", emissive: "#ffd85a", emissiveIntensity: 0.75 }));
    for (let row = 0; row < 5; row++) {
      const y = D0 + 0.45 + row * 0.46;
      hb.add(boxGeo(V(hx - 1.0, y, hz - 2.66), V(hx + 1.0, y + 0.13, hz - 2.60)), row % 2 ? ledCyan : ledGold);
    }
    // Gerbang server & meja pos satpam kecil di kiri
    hb.add(boxGeo(V(hx - 1.75, D0, hz - 2.15), V(hx - 1.35, D0 + 3.1, hz - 1.75)), royalBlue);
    hb.add(boxGeo(V(hx + 1.35, D0, hz - 2.15), V(hx + 1.75, D0 + 3.1, hz - 1.75)), royalBlue);
    hb.add(boxGeo(V(hx - 1.9, D0 + 2.95, hz - 2.2), V(hx + 1.9, D0 + 3.35, hz - 1.7)), gold);
    hb.add(boxGeo(V(hx - 2.65, D0, hz - 1.45), V(hx - 1.85, D0 + 1.02, hz - 0.75)), oak);
    hb.add(boxGeo(V(hx - 2.70, D0 + 1.02, hz - 1.50), V(hx - 1.80, D0 + 1.10, hz - 0.70)), gold);
    hb.build(this.group);

    // =========================================================================
    // 2. ZONA UTAMA (0, 0, -4.4): Gedung Konser Raksasa + Lobi Minum + Ruang Arsip
    // =========================================================================
    const mb = new Batch();
    const fz = HALL_AT[2]; // -4.4
    // Lantai kayu hangat di bagian dalam gedung (z = -4.4 .. -10.5)
    mb.add(quad(V(-6.2, D0 + 0.025, fz), V(6.2, D0 + 0.025, fz), V(6.2, D0 + 0.025, -10.5), V(-6.2, D0 + 0.025, -10.5), 6, 4), floorWood);

    // Dinding Fasad Gedung Konser (bukaan gerbang lebar di x = -1.45 .. +1.45)
    mb.add(boxGeo(V(-6.2, D0, fz - 0.22), V(-1.45, D0 + 1.15, fz + 0.22), 2), brickMat);
    mb.add(boxGeo(V(-6.2, D0 + 1.15, fz - 0.20), V(-1.45, D0 + 3.8, fz + 0.20)), creamWall);
    mb.add(boxGeo(V(1.45, D0, fz - 0.22), V(6.2, D0 + 1.15, fz + 0.22), 2), brickMat);
    mb.add(boxGeo(V(1.45, D0 + 1.15, fz - 0.20), V(6.2, D0 + 3.8, fz + 0.20)), creamWall);
    mb.add(boxGeo(V(-1.45, D0 + 2.85, fz - 0.22), V(1.45, D0 + 3.8, fz + 0.22)), creamWall);

    // Pilar emas megah & mahkota atap gedung konser
    for (const px of [-5.6, -1.75, 1.75, 5.6]) {
      mb.add(new THREE.CylinderGeometry(0.22, 0.25, 3.7, 14).translate(px, D0 + 1.85, fz + 0.28), gold);
      mb.add(boxGeo(V(px - 0.32, D0, fz + 0.02), V(px + 0.32, D0 + 0.28, fz + 0.56)), darkOak);
      mb.add(boxGeo(V(px - 0.32, D0 + 3.65, fz + 0.02), V(px + 0.32, D0 + 3.9, fz + 0.56)), gold);
    }
    // Pedimen segitiga megah & lambang bintang/not emas di puncak gedung konser (tanpa teks!)
    mb.add(boxGeo(V(-6.4, D0 + 3.8, fz - 0.32), V(6.4, D0 + 4.25, fz + 0.42)), royalRed);
    mb.add(boxGeo(V(-3.4, D0 + 4.25, fz - 0.26), V(3.4, D0 + 5.1, fz + 0.36)), creamWall);
    mb.add(boxGeo(V(-3.55, D0 + 5.05, fz - 0.30), V(3.55, D0 + 5.32, fz + 0.40)), gold);
    mb.add(new THREE.CylinderGeometry(0.48, 0.48, 0.14, 20).rotateX(Math.PI / 2).translate(0, D0 + 4.68, fz + 0.38), gold);
    // Kanopi konser di atas pintu (y = 3.15..3.85 supaya tidak menghalangi kamera dalam)
    mb.add(quad(V(-3.6, D0 + 3.18, fz + 1.85), V(3.6, D0 + 3.18, fz + 1.85), V(3.6, D0 + 3.82, fz + 0.25), V(-3.6, D0 + 3.82, fz + 0.25), 2, 1), canopyMat);

    // Dinding belakang Ruang Arsip (z = -9.6) & dinding samping
    mb.add(boxGeo(V(-6.2, D0, -9.8), V(6.2, D0 + 3.8, -9.4)), creamWall);
    mb.add(boxGeo(V(-6.4, D0, -9.8), V(-6.0, D0 + 3.8, fz)), creamWall);
    mb.add(boxGeo(V(6.0, D0, -9.8), V(6.4, D0 + 3.8, fz)), creamWall);

    // ---- Stan Minuman Konser di sisi kiri dalam lobi (-2.3, 0, -7.2) ----
    const dx = -2.35, dz = -7.25;
    mb.add(boxGeo(V(dx - 1.15, D0, dz - 0.42), V(dx + 1.15, D0 + 0.96, dz + 0.42)), oak);
    mb.add(boxGeo(V(dx - 1.22, D0 + 0.96, dz - 0.48), V(dx + 1.22, D0 + 1.05, dz + 0.48)), gold);
    // Dispenser minuman oranye & stroberi + gelas-gelas
    const orangeJuice = lam("jJuiceO", () => ({ color: "#ff922b" }));
    const berryJuice = lam("jJuiceB", () => ({ color: "#f06595" }));
    mb.add(new THREE.CylinderGeometry(0.24, 0.24, 0.62, 14).translate(dx - 0.48, D0 + 1.36, dz), orangeJuice);
    mb.add(new THREE.CylinderGeometry(0.26, 0.26, 0.08, 14).translate(dx - 0.48, D0 + 1.70, dz), iron);
    mb.add(new THREE.CylinderGeometry(0.24, 0.24, 0.62, 14).translate(dx + 0.15, D0 + 1.36, dz), berryJuice);
    mb.add(new THREE.CylinderGeometry(0.26, 0.26, 0.08, 14).translate(dx + 0.15, D0 + 1.70, dz), iron);
    for (let k = 0; k < 3; k++) {
      mb.add(new THREE.CylinderGeometry(0.08, 0.065, 0.22, 10).translate(dx + 0.65 + k * 0.18, D0 + 1.16, dz + 0.1), glassMat);
    }

    // ---- Rak-Rak Besi Ruang Arsip Pusat & Meja Petugas Arsip ----
    for (const rx of [-0.45, 1.35, 3.15]) {
      const rz = ARCHIVE_RACK[2] - 0.55; // -8.65
      mb.add(boxGeo(V(rx - 0.75, D0, rz - 0.35), V(rx + 0.75, D0 + 2.85, rz - 0.28)), iron);
      for (const sx of [-0.72, 0.72]) {
        mb.add(boxGeo(V(rx + sx - 0.04, D0, rz - 0.35), V(rx + sx + 0.04, D0 + 2.85, rz + 0.32)), iron);
      }
      for (let sh = 0; sh < 4; sh++) {
        const sy = D0 + 0.52 + sh * 0.66;
        mb.add(boxGeo(V(rx - 0.74, sy, rz - 0.34), V(rx + 0.74, sy + 0.06, rz + 0.32)), steel);
        // Barisan map arsip warna-warni di setiap rak
        for (let bIdx = 0; bIdx < 5; bIdx++) {
          const bx = rx - 0.56 + bIdx * 0.27;
          mb.add(boxGeo(V(bx - 0.09, sy + 0.06, rz - 0.24), V(bx + 0.09, sy + 0.48, rz + 0.22)), folderCols[(sh + bIdx) % 4]);
        }
      }
    }

    // Meja Petugas Arsip di ARCHIVE_DESK (1.4, 0, -6.6) + Telepon Kabel Tua Klasik
    const ax = ARCHIVE_DESK[0], az = ARCHIVE_DESK[2];
    mb.add(boxGeo(V(ax - 0.95, D0, az - 0.45), V(ax + 0.95, D0 + 0.78, az + 0.45)), oak);
    mb.add(boxGeo(V(ax - 1.02, D0 + 0.78, az - 0.50), V(ax + 1.02, D0 + 0.86, az + 0.50)), oak);
    // Kursi kayu petugas arsip di belakang meja
    mb.add(boxGeo(V(ax - 0.28, D0, az - 1.05), V(ax + 0.28, D0 + 0.48, az - 0.58)), darkOak);
    mb.add(boxGeo(V(ax - 0.28, D0 + 0.48, az - 1.08), V(ax + 0.28, D0 + 1.08, az - 0.98)), darkOak);
    // Telepon kabel klasik merah-emas di sisi kiri meja arsip (x = ax - 0.34 agar utuh di frame 9:16)
    const phoneX = ax - 0.34, phoneZ = az + 0.12;
    mb.add(boxGeo(V(phoneX - 0.20, D0 + 0.86, phoneZ - 0.15), V(phoneX + 0.20, D0 + 1.03, phoneZ + 0.15)), royalRed);
    mb.add(new THREE.CylinderGeometry(0.11, 0.11, 0.035, 12).rotateX(0.35).translate(phoneX, D0 + 1.04, phoneZ + 0.06), gold);
    // Gagang telepon diam di atas dudukan
    mb.add(new THREE.CylinderGeometry(0.05, 0.05, 0.44, 10).rotateZ(Math.PI / 2).translate(phoneX, D0 + 1.11, phoneZ), gold);
    mb.build(this.group);

    // Menara tumpukan kertas dinamis di atas & samping meja arsip (Shot 8-12)
    for (let i = 0; i < 10; i++) {
      const m = new THREE.Mesh(boxGeo(V(-0.26, 0, -0.19), V(0.26, 0.12, 0.19)), i % 3 === 0 ? folderCols[i % 4] : paperWhite);
      m.castShadow = true;
      const side = i < 6 ? ax + 0.35 : ax - 0.05;
      const lvl = i < 6 ? i : i - 6;
      m.position.set(side + (lvl % 2 ? 0.04 : -0.03), D0 + 0.86 + lvl * 0.13, az + 0.05);
      m.rotation.y = (i * 0.23) % 0.5 - 0.25;
      this.stackMeshes.push(m);
      this.group.add(m);
    }

    // Set Cangkir Teh hangat di meja arsip untuk Shot 21 (archivePeaceful)
    const tb = new Batch();
    tb.add(new THREE.CylinderGeometry(0.16, 0.12, 0.03, 14).translate(ax + 0.32, D0 + 0.875, az + 0.12), paperWhite);
    tb.add(new THREE.CylinderGeometry(0.10, 0.08, 0.18, 14).translate(ax + 0.32, D0 + 0.96, az + 0.12), gold);
    tb.build(this.teaSet);
    this.group.add(this.teaSet);

    // Pintu ayun ganda Gedung Konser
    this.doorL = new THREE.Group();
    this.doorL.position.set(-1.42, D0, fz);
    this.doorL.add(
      new THREE.Mesh(boxGeo(V(0, 0.04, -0.07), V(1.40, 2.78, 0.07)), darkOak),
      new THREE.Mesh(boxGeo(V(0.28, 1.45, -0.09), V(1.08, 2.45, 0.09)), glassMat),
    );
    this.doorR = new THREE.Group();
    this.doorR.position.set(1.42, D0, fz);
    this.doorR.add(
      new THREE.Mesh(boxGeo(V(-1.40, 0.04, -0.07), V(0, 2.78, 0.07)), darkOak),
      new THREE.Mesh(boxGeo(V(-1.08, 1.45, -0.09), V(-0.28, 2.45, 0.09)), glassMat),
    );
    this.group.add(this.doorL, this.doorR);

    // ---- Meja Buku Tamu Utuh vs Patah Jebol di BOOK_TABLE (0, 0, -1.6) ----
    const bx = BOOK_TABLE[0], bz = BOOK_TABLE[2];
    const tib = new Batch();
    tib.add(boxGeo(V(bx - 0.85, D0 + 0.74, bz - 0.45), V(bx + 0.85, D0 + 0.84, bz + 0.45)), oak);
    for (const lx of [-0.74, 0.74]) for (const lz of [-0.36, 0.36]) {
      tib.add(boxGeo(V(bx + lx - 0.05, D0, bz + lz - 0.05), V(bx + lx + 0.05, D0 + 0.74, bz + lz + 0.05)), darkOak);
    }
    // Buku Tamu Besar terbuka di tengah meja
    tib.add(boxGeo(V(bx - 0.46, D0 + 0.84, bz - 0.28), V(bx + 0.46, D0 + 0.90, bz + 0.28)), royalRed);
    tib.add(boxGeo(V(bx - 0.42, D0 + 0.90, bz - 0.24), V(bx - 0.02, D0 + 0.96, bz + 0.24)), paperWhite);
    tib.add(boxGeo(V(bx + 0.02, D0 + 0.90, bz - 0.24), V(bx + 0.42, D0 + 0.96, bz + 0.24)), paperWhite);
    tib.build(this.tableIntact);
    this.group.add(this.tableIntact);

    // Meja Buku Tamu Patah Jebol + Timbunan Kertas Berserakan (Shot 11 & 12)
    const tbb = new Batch();
    const tiltL = new THREE.Matrix4().makeRotationZ(-0.42).setPosition(bx - 0.42, D0 + 0.26, bz);
    const tiltR = new THREE.Matrix4().makeRotationZ(0.38).setPosition(bx + 0.42, D0 + 0.24, bz + 0.04);
    tbb.add(boxGeo(V(-0.50, -0.05, -0.44), V(0.45, 0.05, 0.44)), oak, tiltL);
    tbb.add(boxGeo(V(-0.45, -0.05, -0.44), V(0.50, 0.05, 0.44)), oak, tiltR);
    tbb.add(boxGeo(V(-0.06, 0, -0.06), V(0.06, 0.55, 0.06)), darkOak, new THREE.Matrix4().makeRotationZ(0.85).setPosition(bx - 0.7, D0 + 0.12, bz + 0.3));
    tbb.add(boxGeo(V(-0.06, 0, -0.06), V(0.06, 0.55, 0.06)), darkOak, new THREE.Matrix4().makeRotationZ(-0.95).setPosition(bx + 0.72, D0 + 0.12, bz - 0.25));
    // Puluhan lembaran kertas & map menimbun meja jebol
    for (let k = 0; k < 26; k++) {
      const a = k * 2.399, rad = 0.18 + (k / 26) * 1.45;
      const px = bx + Math.cos(a) * rad, pz = bz + Math.sin(a) * rad * 0.75;
      const py = D0 + 0.03 + (k < 10 ? (10 - k) * 0.045 : 0.02);
      const m = new THREE.Matrix4().makeRotationY(a * 0.7).multiply(new THREE.Matrix4().makeRotationZ((k % 3 - 1) * 0.14)).setPosition(px, py, pz);
      tbb.add(boxGeo(V(-0.22, 0, -0.16), V(0.22, 0.035, 0.16)), k % 5 === 0 ? folderCols[k % 4] : paperWhite, m);
    }
    tbb.build(this.tableBroken);
    this.group.add(this.tableBroken);

    // Palang Besi Darurat Pintu Macet Total (Shot 12)
    const jb = new Batch();
    jb.add(boxGeo(V(-1.7, D0 + 1.05, fz + 0.32), V(1.7, D0 + 1.32, fz + 0.46)), royalRed);
    jb.add(boxGeo(V(-1.7, D0 + 1.68, fz + 0.32), V(1.7, D0 + 1.95, fz + 0.46)), gold);
    jb.build(this.jammedBar);
    this.group.add(this.jammedBar);

    // Gerbang Pemindai Paspor Tunggal di depan pintu (z = -1.5)
    this.singleScanner = makeGateScanner(iron, gold, royalBlue, this.matIdle);
    this.singleScanner.group.position.set(0, D0, -1.5);
    this.group.add(this.singleScanner.group);

    // 3 Gerbang Server Kembar Mandiri untuk Shot 20 (Golden Hour Skalabilitas Dunia)
    for (const gx of [-2.95, 0.0, 2.95]) {
      const sc = makeGateScanner(iron, gold, royalBlue, this.matOk);
      sc.group.position.set(gx, D0, -1.6);
      sc.group.scale.setScalar(0.88);
      this.multiScanners.add(sc.group);
    }
    this.group.add(this.multiScanners);

    // =========================================================================
    // 3. ZONA STANDAR & PASPOR (+26, 0, 0): Monumen JWT, Paspor, Base64, Mesin Stempel
    // =========================================================================
    const rx = ARCH_AT[0], rz = ARCH_AT[2];

    // Background tetap di ARCH_AT: Dinding panel arsitektur & 3-Blok Warna Ikonik JWT (Header.Payload.Signature)
    const ab = new Batch();
    ab.add(boxGeo(V(rx - 3.6, D0, rz - 3.4), V(rx + 3.6, D0 + 4.4, rz - 2.9)), iron);
    ab.add(boxGeo(V(rx - 3.3, D0 + 0.25, rz - 2.92), V(rx + 3.3, D0 + 4.15, rz - 2.82)), creamWall);
    // Tiga blok warna vertikal khas struktur 3 bagian JWT + dua titik pemisah emas (tanpa teks!)
    const jwtRed = lam("jwtHdrRed", () => ({ color: "#e84a5f" }));
    const jwtPurple = lam("jwtPayPurp", () => ({ color: "#8854d0" }));
    const jwtCyan = lam("jwtSigCyan", () => ({ color: "#20bf6b" }));
    ab.add(boxGeo(V(rx - 1.15, D0 + 2.95, rz - 2.80), V(rx + 1.15, D0 + 3.68, rz - 2.66)), jwtRed);
    ab.add(new THREE.SphereGeometry(0.09, 10, 10).translate(rx, D0 + 2.80, rz - 2.68), gold);
    ab.add(boxGeo(V(rx - 1.15, D0 + 1.92, rz - 2.80), V(rx + 1.15, D0 + 2.65, rz - 2.66)), jwtPurple);
    ab.add(new THREE.SphereGeometry(0.09, 10, 10).translate(rx, D0 + 1.77, rz - 2.68), gold);
    ab.add(boxGeo(V(rx - 1.15, D0 + 0.90, rz - 2.80), V(rx + 1.15, D0 + 1.62, rz - 2.66)), jwtCyan);
    ab.build(this.group);

    // 3a. Pedestal Podium Standar 2015 (Shot 3)
    const mb2 = new Batch();
    mb2.add(boxGeo(V(rx + 0.45, D0, rz - 0.8), V(rx + 1.35, D0 + 1.08, rz - 0.1)), oak);
    mb2.add(boxGeo(V(rx + 0.38, D0 + 1.08, rz - 0.86), V(rx + 1.42, D0 + 1.16, rz - 0.04)), gold);
    // Buku Paspor Digital Emas berdiri di atas podium
    mb2.add(boxGeo(V(rx + 0.62, D0 + 1.16, rz - 0.52), V(rx + 1.18, D0 + 1.92, rz - 0.38)), royalBlue);
    mb2.add(new THREE.CylinderGeometry(0.16, 0.16, 0.16, 16).rotateX(Math.PI / 2).translate(rx + 0.90, D0 + 1.54, rz - 0.44), gold);
    mb2.build(this.archMonument);
    this.group.add(this.archMonument);

    // 3b. Pedestal Paspor Digital Pribadi + Jam Pasir Masa Berlaku (Shot 13)
    const psb = new Batch();
    psb.add(new THREE.CylinderGeometry(0.45, 0.55, 0.92, 18).translate(rx, D0 + 0.46, rz - 0.2), steel);
    psb.add(new THREE.CylinderGeometry(0.52, 0.52, 0.08, 18).translate(rx, D0 + 0.94, rz - 0.2), gold);
    // Paspor Digital Biru Besar terbuka menghadap kamera
    psb.add(boxGeo(V(rx - 0.42, D0 + 1.02, rz - 0.26), V(rx + 0.42, D0 + 2.08, rz - 0.12)), royalBlue);
    psb.add(boxGeo(V(rx - 0.34, D0 + 1.10, rz - 0.11), V(rx + 0.34, D0 + 2.00, rz - 0.08)), paperWhite);
    // Ikon kepala identitas & jam pasir masa berlaku di halaman paspor
    psb.add(new THREE.SphereGeometry(0.13, 12, 10).translate(rx, D0 + 1.72, rz - 0.06), royalBlue);
    psb.add(new THREE.ConeGeometry(0.11, 0.16, 12).translate(rx, D0 + 1.26, rz - 0.06), gold);
    psb.add(new THREE.ConeGeometry(0.11, 0.16, 12).rotateZ(Math.PI).translate(rx, D0 + 1.42, rz - 0.06), gold);
    psb.build(this.archPassportStand);
    this.group.add(this.archPassportStand);

    // 3c. Paspor Kaca Transparan Base64 Tembus Pandang (Shot 14)
    const gpb = new Batch();
    gpb.add(new THREE.CylinderGeometry(0.38, 0.46, 0.82, 16).translate(rx, D0 + 0.41, rz + 0.05), iron);
    // Bingkai luar tipis dengan isi kaca bening + baris data yang terlihat jelas dari depan & samping
    gpb.add(boxGeo(V(rx - 0.44, D0 + 0.84, rz - 0.02), V(rx + 0.44, D0 + 2.02, rz + 0.12)), glassMat);
    gpb.add(boxGeo(V(rx - 0.46, D0 + 0.82, rz - 0.04), V(rx - 0.40, D0 + 2.04, rz + 0.14)), gold);
    gpb.add(boxGeo(V(rx + 0.40, D0 + 0.82, rz - 0.04), V(rx + 0.46, D0 + 2.04, rz + 0.14)), gold);
    for (let ln = 0; ln < 4; ln++) {
      gpb.add(boxGeo(V(rx - 0.28, D0 + 1.12 + ln * 0.20, rz + 0.03), V(rx + 0.28, D0 + 1.20 + ln * 0.20, rz + 0.07)), ln === 3 ? royalRed : jwtPurple);
    }
    gpb.build(this.archGlassPassport);
    this.group.add(this.archGlassPassport);

    // 3d. Mesin Stempel Kriptografi Emas Raksasa Server (Shot 17)
    const spb = new Batch();
    spb.add(boxGeo(V(rx - 1.15, D0, rz - 0.65), V(rx + 1.15, D0 + 0.92, rz + 0.25)), iron);
    spb.add(boxGeo(V(rx - 1.22, D0 + 0.92, rz - 0.72), V(rx + 1.22, D0 + 1.00, rz + 0.32)), steel);
    // Tiang penyangga mesin press stempel di kiri-kanan belakang
    spb.add(boxGeo(V(rx - 0.85, D0 + 1.00, rz - 0.55), V(rx - 0.68, D0 + 2.55, rz - 0.35)), iron);
    spb.add(boxGeo(V(rx + 0.68, D0 + 1.00, rz - 0.55), V(rx + 0.85, D0 + 2.55, rz - 0.35)), iron);
    spb.add(boxGeo(V(rx - 0.92, D0 + 2.48, rz - 0.60), V(rx + 0.92, D0 + 2.72, rz + 0.05)), royalBlue);
    // Paspor biru terbentang di atas landasan meja siap dicap
    spb.add(boxGeo(V(rx - 0.48, D0 + 1.00, rz - 0.38), V(rx + 0.48, D0 + 1.07, rz + 0.18)), royalBlue);
    spb.add(boxGeo(V(rx - 0.40, D0 + 1.07, rz - 0.32), V(rx + 0.40, D0 + 1.10, rz + 0.12)), paperWhite);
    spb.build(this.archStampSet);

    // Kepala Stempel Emas yang bergerak vertikal
    const shb = new Batch();
    shb.add(new THREE.CylinderGeometry(0.10, 0.10, 0.95, 14).translate(0, 0.58, 0), steel);
    shb.add(new THREE.CylinderGeometry(0.34, 0.38, 0.24, 20).translate(0, 0.12, 0), gold);
    shb.build(this.stampHead);
    this.stampHead.position.set(rx, D0 + 1.72, rz - 0.08);
    this.archStampSet.add(this.stampHead);

    // Segel Emas Kriptografi yang menyala setelah dicap
    this.stampedSealGlow = new THREE.Mesh(
      new THREE.CylinderGeometry(0.24, 0.24, 0.05, 20),
      lam("jSealEmissive", () => ({ color: "#ffd43b", emissive: "#ffb800", emissiveIntensity: 0.95 })),
    );
    this.stampedSealGlow.position.set(rx, D0 + 1.125, rz - 0.08);
    this.archStampSet.add(this.stampedSealGlow);
    this.group.add(this.archStampSet);
  }

  pose(s: HallState) {
    this.tableIntact.visible = s.guestTableMode === "intact";
    this.tableBroken.visible = s.guestTableMode === "broken";
    this.jammedBar.visible = s.gateJammed;

    this.singleScanner.group.visible = s.scannerGate;
    if (s.scannerGate) {
      this.singleScanner.orb.material =
        s.scannerStatus === "alarm"
          ? this.matAlarm
          : s.scannerStatus === "ok"
            ? this.matOk
            : this.matIdle;
    }
    this.multiScanners.visible = s.multiGates;

    const ang = s.hallDoorsOpen * 1.32;
    this.doorL.rotation.y = -ang;
    this.doorR.rotation.y = ang;

    const rawStacks = s.archivePeaceful ? 0 : s.stackLevel * this.stackMeshes.length;
    for (let i = 0; i < this.stackMeshes.length; i++) {
      const k = Math.max(0, Math.min(1, rawStacks - i));
      this.stackMeshes[i].visible = k > 0.02;
      this.stackMeshes[i].scale.set(1, Math.max(0.05, k), 1);
    }
    this.teaSet.visible = s.archivePeaceful;

    this.archMonument.visible = s.archDisplay === "monument";
    this.archPassportStand.visible = s.archDisplay === "passport";
    this.archGlassPassport.visible = s.archDisplay === "glass";
    this.archStampSet.visible = s.archDisplay === "stamp";
    if (s.archDisplay === "stamp") {
      this.stampHead.position.y = D0 + 1.72 - s.stampPress * 0.61;
      this.stampedSealGlow.visible = s.sealGlow;
    }
  }
}
