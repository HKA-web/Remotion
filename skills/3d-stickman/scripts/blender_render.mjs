// Direct render animasi/still lewat Blender headless (EEVEE/Cycles) untuk mode Karakter Custom.
// Pakai (dari folder proyek):
//   Still uji     : node scripts/blender_render.mjs blender/scene.py out/uji.png --still=36
//   Video tunggal : node scripts/blender_render.mjs blender/scene.py out/final.mp4 [fps=30]
//   Mode seri     : node scripts/blender_render.mjs blender/scene.py out/<Nama> [fps=30] --episodes
// env:
//   BLENDER_BIN = path manual blender.exe (opsional; otomatis deteksi PATH & drive C:/D:).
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

const rawArgs = process.argv.slice(2);
const stillFlag = rawArgs.find((a) => a === "--still" || a.startsWith("--still="));
const epFlag = rawArgs.find((a) => a === "--episodes" || a.startsWith("--episodes="));
const args = rawArgs.filter((a) => a !== stillFlag && a !== epFlag);
const [scriptArg, outArg, fpsArg = "30"] = args;
const fps = Number(fpsArg) || 30;

if (!scriptArg || !outArg) {
  console.error("Pakai: node scripts/blender_render.mjs <scene.py> <out.mp4|out.png> [fps=30] [--still=N] [--episodes]");
  process.exit(1);
}

const blenderBin = findBlender();
if (!blenderBin) {
  console.error("[blender_render] Executable Blender tidak ditemukan. Pasang Blender atau set BLENDER_BIN.");
  process.exit(1);
}

const scriptPath = path.resolve(scriptArg);
const outPath = path.resolve(outArg);
if (!fs.existsSync(scriptPath)) {
  console.error(`[blender_render] Skrip Blender tidak ditemukan: ${scriptPath}`);
  process.exit(1);
}

fs.mkdirSync(path.dirname(outPath), { recursive: true });
console.log(`[blender_render] Blender: ${blenderBin}`);

if (stillFlag) {
  const frame = stillFlag.includes("=") ? stillFlag.split("=")[1] : "1";
  execFileSync(
    blenderBin,
    ["--background", "--factory-startup", "--python-exit-code", "1", "--python", scriptPath, "--", "--mode", "still", "--frame", frame, "--out", outPath],
    { stdio: "inherit" },
  );
  console.log(`[blender_render] Still selesai -> ${outPath}`);
  process.exit(0);
}

// Mode animasi: render PNG sequence ke _blender_frames/ lalu encode MP4 + mux audio
const framesDir = path.join(path.dirname(outPath), "_blender_frames");
fs.mkdirSync(framesDir, { recursive: true });
const framePrefix = path.join(framesDir, "f_");

execFileSync(
  blenderBin,
  ["--background", "--factory-startup", "--python-exit-code", "1", "--python", scriptPath, "--", "--mode", "anim", "--out", framePrefix],
  { stdio: "inherit" },
);

const fullMix = path.resolve("audio", "out", "mix.wav");
const encodeRange = (startFrame, endFrame, finalOut, audioPath, ssSec, durSec, fadeIn, fadeOut) => {
  const videoOnly = finalOut.replace(/\.mp4$/i, "_video.mp4");
  const ffVid = [
    "-y", "-v", "error",
    "-framerate", String(fps),
    "-start_number", String(startFrame),
    "-i", path.join(framesDir, "f_%04d.png"),
  ];
  if (endFrame != null) ffVid.push("-frames:v", String(endFrame - startFrame + 1));
  ffVid.push("-c:v", "libx264", "-crf", "16", "-pix_fmt", "yuv420p", videoOnly);
  execFileSync("ffmpeg", ffVid, { stdio: "inherit" });

  if (audioPath && fs.existsSync(audioPath)) {
    const ffMux = ["-y", "-v", "error", "-i", videoOnly];
    if (ssSec != null && durSec != null) ffMux.push("-ss", ssSec.toFixed(6), "-t", durSec.toFixed(6));
    ffMux.push("-i", audioPath, "-map", "0:v:0", "-map", "1:a:0", "-c:v", "copy");
    const fades = [];
    if (fadeIn) fades.push("afade=t=in:st=0:d=0.12");
    if (fadeOut && durSec > 0.25) fades.push(`afade=t=out:st=${(durSec - 0.12).toFixed(6)}:d=0.12`);
    if (fades.length) ffMux.push("-af", fades.join(","));
    ffMux.push("-c:a", "aac", "-b:a", "320k", "-shortest", finalOut);
    execFileSync("ffmpeg", ffMux, { stdio: "inherit" });
  } else {
    fs.renameSync(videoOnly, finalOut);
  }
  console.log(`[blender_render] Selesai -> ${finalOut}`);
};

if (epFlag) {
  const jsonPath = epFlag.includes("=") ? epFlag.split("=")[1] : path.join(path.dirname(outPath), "episodes.json");
  if (!fs.existsSync(jsonPath)) {
    console.error(`[blender_render] File episode tidak ditemukan: ${jsonPath}`);
    process.exit(1);
  }
  const episodes = JSON.parse(fs.readFileSync(jsonPath, "utf8"));
  const baseOut = outPath.replace(/\.mp4$/i, "");
  for (let i = 0; i < episodes.length; i++) {
    const ep = episodes[i];
    const start1 = ep.start + 1; // Blender frame mulai dari 1
    const end1 = ep.end + 1;
    const epOut = `${baseOut}_${ep.id}.mp4`;
    const epMix = path.resolve("audio", "out", `mix_${ep.id}.wav`);
    const durSec = (ep.end - ep.start + 1) / fps;
    if (fs.existsSync(epMix)) {
      encodeRange(start1, end1, epOut, epMix, null, null, false, false);
    } else {
      encodeRange(start1, end1, epOut, fullMix, ep.start / fps, durSec, i > 0, i < episodes.length - 1);
    }
  }
} else {
  const finalOut = outPath.endsWith(".mp4") ? outPath : `${outPath}.mp4`;
  encodeRange(1, null, finalOut, fullMix, null, null, false, false);
}
