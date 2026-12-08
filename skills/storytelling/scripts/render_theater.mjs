// Renderer Teater 2.5D Remotion untuk skill storytelling:
// - Mode still QA   : node render_theater.mjs <out_prefix> --stills=30,150,270 [--scale=0.5]
// - Mode video utuh : node render_theater.mjs outputs/<slug>/video.mp4 [--scale=1] [--audio=projects/<slug>/audio/mix.wav]
// - Mode seri short : node render_theater.mjs outputs/<slug>/<Nama> --episodes=projects/<slug>/episodes.json [--audio=...]
// env:
//   FILM_ENTRY = entry point Remotion (default "src/index.ts")
//   FILM_COMP  = composition ID (default "Storytelling25D")
//   TEMP_DIR   = folder temp bundle/chunk (default "D:/remotion-tmp" jika D:/ tersedia)
import { bundle } from "@remotion/bundler";
import { renderMedia, renderStill, selectComposition } from "@remotion/renderer";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const rawArgs = process.argv.slice(2);
const getFlag = (prefix) => {
  const f = rawArgs.find((a) => a === prefix || a.startsWith(`${prefix}=`));
  if (!f) return null;
  return f.includes("=") ? f.split("=").slice(1).join("=") : "true";
};

const stillsArg = getFlag("--stills");
const episodesArg = getFlag("--episodes");
const scaleArg = getFlag("--scale") || (stillsArg ? "0.5" : "1");
const audioArg = getFlag("--audio") || process.env.AUDIO_MIX || "";
const chunkFrames = Number(getFlag("--chunk") || "1800");
const scale = scaleArg === "4/3" ? 4 / 3 : Number(scaleArg) || 1;

const posArgs = rawArgs.filter((a) => !a.startsWith("--"));
const outTarget = posArgs[0] || "outputs/sample/video.mp4";

const compId = process.env.FILM_COMP || "Storytelling25D";
const entryPoint = path.resolve(process.env.FILM_ENTRY || "src/index.ts");
const publicDir = fs.existsSync(path.resolve("public")) ? path.resolve("public") : undefined;

const tmpRoot = process.env.TEMP_DIR || (fs.existsSync("D:/") ? "D:/remotion-tmp" : null);
if (tmpRoot) {
  fs.mkdirSync(tmpRoot, { recursive: true });
  process.env.TEMP = process.env.TMP = tmpRoot;
}

fs.mkdirSync(path.dirname(path.resolve(outTarget)), { recursive: true });
const serveUrl = await bundle({ entryPoint, publicDir });

try {
  const composition = await selectComposition({ serveUrl, id: compId });
  const fps = composition.fps || 30;
  const total = composition.durationInFrames;

  // 1. Mode Still Contact Sheet untuk Visual QA cepat
  if (stillsArg) {
    const frames = stillsArg.split(",").map((s) => Math.max(0, Math.min(total - 1, Number(s.trim()))));
    const files = [];
    for (const f of frames) {
      const jpg = `${outTarget}${String(f).padStart(5, "0")}.jpg`;
      await renderStill({
        serveUrl,
        composition,
        frame: f,
        output: jpg,
        imageFormat: "jpeg",
        jpegQuality: 90,
        scale,
      });
      files.push(jpg);
      console.log(`[stills] frame ${f} -> ${jpg}`);
    }
    if (files.length > 1) {
      const portrait = composition.height > composition.width;
      const cols = Math.min(portrait ? 5 : 3, files.length);
      const rows = Math.ceil(files.length / cols);
      const listPath = `${outTarget}_list.txt`;
      fs.writeFileSync(listPath, files.map((p) => `file '${path.resolve(p).split(path.sep).join("/")}'`).join("\n"));
      const sheetPath = `${outTarget}sheet.jpg`;
      execFileSync("ffmpeg", [
        "-y", "-v", "error", "-f", "concat", "-safe", "0", "-i", listPath,
        "-vf", `scale=${portrait ? 270 : 480}:-1,tile=${cols}x${rows}:padding=4:color=black`,
        "-frames:v", "1", sheetPath,
      ]);
      fs.rmSync(listPath, { force: true });
      console.log(`[stills] lembar kontak -> ${sheetPath}`);
    }
    process.exit(0);
  }

  // Helper render rentang frame per chunk (aman dilanjutkan jika terputus)
  async function renderRange(startFrame, endFrame, chunkDir, rawVideoOut) {
    fs.mkdirSync(chunkDir, { recursive: true });
    const parts = [];
    for (let a = startFrame, k = 0; a <= endFrame; a += chunkFrames, k++) {
      const b = Math.min(endFrame, a + chunkFrames - 1);
      const partFile = path.join(chunkDir, `chunk_${String(k).padStart(3, "0")}_x${Math.round(scale * 1000)}.mp4`);
      parts.push(partFile);
      if (fs.existsSync(partFile) && fs.statSync(partFile).size > 1000) {
        console.log(`[render] lewati chunk ${k} (${a}-${b})`);
        continue;
      }
      await renderMedia({
        serveUrl,
        composition,
        codec: "h264",
        crf: 18,
        scale,
        frameRange: [a, b],
        outputLocation: `${partFile}.tmp.mp4`,
        muted: true,
        concurrency: 2,
      });
      fs.renameSync(`${partFile}.tmp.mp4`, partFile);
      console.log(`[render] chunk ${k} (${a}-${b}) selesai`);
    }
    const listFile = path.join(chunkDir, "concat.txt");
    fs.writeFileSync(listFile, parts.map((p) => `file '${path.resolve(p).split(path.sep).join("/")}'`).join("\n"));
    execFileSync("ffmpeg", ["-y", "-v", "error", "-f", "concat", "-safe", "0", "-i", listFile, "-c", "copy", rawVideoOut], { stdio: "inherit" });
  }

  function muxAudio(rawVideo, finalOut, audioPath, ssSec = null, durSec = null, fadeIn = false, fadeOut = false) {
    if (audioPath && fs.existsSync(audioPath)) {
      const args = ["-y", "-v", "error", "-i", rawVideo];
      if (ssSec != null && durSec != null) {
        args.push("-ss", ssSec.toFixed(6), "-t", durSec.toFixed(6));
      }
      args.push("-i", audioPath, "-map", "0:v:0", "-map", "1:a:0", "-c:v", "copy");
      const af = [];
      if (fadeIn) af.push("afade=t=in:st=0:d=0.12");
      if (fadeOut && durSec && durSec > 0.3) af.push(`afade=t=out:st=${(durSec - 0.12).toFixed(6)}:d=0.12`);
      if (af.length) args.push("-af", af.join(","));
      args.push("-c:a", "aac", "-b:a", "256k", "-movflags", "+faststart", "-shortest", finalOut);
      execFileSync("ffmpeg", args, { stdio: "inherit" });
      fs.rmSync(rawVideo, { force: true });
    } else {
      fs.renameSync(rawVideo, finalOut);
    }
    console.log(`[render] selesai -> ${finalOut}`);
  }

  // 2. Mode Seri Short (--episodes=episodes.json)
  if (episodesArg) {
    const epPath = episodesArg === "true" ? path.join(path.dirname(outTarget), "episodes.json") : episodesArg;
    const episodes = JSON.parse(fs.readFileSync(epPath, "utf8"));
    const baseOut = outTarget.replace(/\.mp4$/i, "");
    for (let i = 0; i < episodes.length; i++) {
      const ep = episodes[i];
      const s = Math.max(0, ep.start);
      const e = Math.min(total - 1, ep.end);
      const durSec = (e - s + 1) / fps;
      const chunkDir = path.join(tmpRoot || path.dirname(outTarget), `_theater_chunks_${compId}_${ep.id}`);
      const rawVid = `${baseOut}_${ep.id}_raw.mp4`;
      const finalVid = `${baseOut}_${ep.id}.mp4`;
      await renderRange(s, e, chunkDir, rawVid);
      muxAudio(rawVid, finalVid, audioArg, s / fps, durSec, i > 0, i < episodes.length - 1);
      fs.rmSync(chunkDir, { recursive: true, force: true });
    }
  } else {
    // 3. Mode Video Tunggal
    const chunkDir = path.join(tmpRoot || path.dirname(outTarget), `_theater_chunks_${compId}`);
    const rawVid = outTarget.replace(/\.mp4$/i, "_raw.mp4");
    await renderRange(0, total - 1, chunkDir, rawVid);
    muxAudio(rawVid, outTarget, audioArg);
    fs.rmSync(chunkDir, { recursive: true, force: true });
  }
} finally {
  fs.rmSync(serveUrl, { recursive: true, force: true });
}
