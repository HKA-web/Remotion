// Jembatan headless Blender -> GLB untuk mode Karakter Custom di 3d-stickman.
// Pakai (dari folder proyek):
//   node scripts/blender_build.mjs <skrip_blender.py> <output.glb> [argumen tambahan...]
// Contoh:
//   node scripts/blender_build.mjs blender/hero.py public/models/hero.glb
// env:
//   BLENDER_BIN = path manual ke blender.exe (opsional; otomatis dicari di PATH & Program Files).
import { execFileSync, spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

function findBlender() {
  if (process.env.BLENDER_BIN && fs.existsSync(process.env.BLENDER_BIN)) {
    return process.env.BLENDER_BIN;
  }
  const cmd = process.platform === "win32" ? "where" : "which";
  const probe = spawnSync(cmd, ["blender"], { encoding: "utf8" });
  if (probe.status === 0 && probe.stdout.trim()) {
    return probe.stdout.trim().split(/\r?\n/)[0].trim();
  }
  if (process.platform === "win32") {
    const roots = [
      "C:\\Program Files\\Blender Foundation",
      "D:\\Program Files\\Blender Foundation",
      "C:\\Program Files",
      "D:\\Program Files",
      "C:\\",
      "D:\\",
      path.join(process.env.LOCALAPPDATA || "", "Programs", "Blender Foundation"),
    ];
    const found = [];
    for (const root of roots) {
      if (!root || !fs.existsSync(root)) continue;
      let entries = [];
      try { entries = fs.readdirSync(root); } catch { continue; }
      for (const entry of entries) {
        if (!/^blender/i.test(entry)) continue;
        const exe = path.join(root, entry, "blender.exe");
        if (fs.existsSync(exe)) found.push(exe);
      }
    }
    if (found.length > 0) {
      found.sort();
      return found[found.length - 1];
    }
  }
  return null;
}

const [scriptArg, outArg, ...extra] = process.argv.slice(2);
if (!scriptArg || !outArg) {
  console.error("Pakai: node scripts/blender_build.mjs <skrip_blender.py> <output.glb> [argumen...]");
  process.exit(1);
}

const blenderBin = findBlender();
if (!blenderBin) {
  console.error(
    [
      "[blender_build] Executable Blender tidak ditemukan.",
      "Pastikan Blender sudah terpasang, lalu salah satu dari berikut:",
      "  1. Tambahkan folder Blender ke PATH sistem, atau",
      "  2. Jalankan dengan env BLENDER_BIN, misal:",
      '     $env:BLENDER_BIN="C:\\Program Files\\Blender Foundation\\Blender 4.3\\blender.exe"; node scripts/blender_build.mjs ...',
    ].join("\n"),
  );
  process.exit(1);
}

const scriptPath = path.resolve(scriptArg);
const outPath = path.resolve(outArg);
if (!fs.existsSync(scriptPath)) {
  console.error(`[blender_build] Skrip Blender tidak ditemukan: ${scriptPath}`);
  process.exit(1);
}

fs.mkdirSync(path.dirname(outPath), { recursive: true });
console.log(`[blender_build] Blender: ${blenderBin}`);
console.log(`[blender_build] Menjalankan ${scriptPath} -> ${outPath}`);

execFileSync(
  blenderBin,
  ["--background", "--factory-startup", "--python-exit-code", "1", "--python", scriptPath, "--", "--out", outPath, ...extra],
  { stdio: "inherit" },
);

if (!fs.existsSync(outPath)) {
  console.error(`[blender_build] Ekspor gagal: file ${outPath} tidak terbentuk.`);
  process.exit(1);
}
const kb = (fs.statSync(outPath).size / 1024).toFixed(1);
console.log(`[blender_build] Selesai -> ${outPath} (${kb} KB)`);
