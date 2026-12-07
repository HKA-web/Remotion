// Render film panjang per potongan (bisa dilanjutkan kalau terputus), gabungkan, lalu mux dengan audio.
// Pakai (dari folder proyek):
//   Mode tunggal : node scripts/render.mjs out/final.mp4 [skala] [frame per potongan]
//   Mode seri    : node scripts/render.mjs out/<Nama> [skala] --episodes
//   skala: 0.5 = preview cepat, 1 = 1080p, 4/3 = 2K final (dipakai 1.3333333333333333 supaya tinggi tepat
//   1440 / 2560 px; Remotion menolak 1439.96). Default 1. Potongan default 1800 frame (1 menit).
//   Potongan yang sudah jadi di _chunks/ dilewati: render yang mati di tengah tinggal diulang.
//   Audio: audio/out/mix.wav (atau audio/out/mix_<id>.wav untuk episode spesifik).
//   env FILM_COMP = id komposisi (default "Film"), FILM_EPISODE = render 1 episode saja, TEMP_DIR = folder temp.
import { bundle } from "@remotion/bundler";
import { renderMedia, selectComposition } from "@remotion/renderer";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const rawArgs = process.argv.slice(2);
const epFlag = rawArgs.find((a) => a === "--episodes" || a.startsWith("--episodes="));
const args = rawArgs.filter((a) => a !== epFlag);
const [out = "out/final.mp4", scaleArg = "1", chunkArg = "1800"] = args;
const scale = scaleArg === "4/3" || scaleArg.startsWith("1.33") ? 4 / 3 : Number(scaleArg);
const chunk = Number(chunkArg);
const id = process.env.FILM_COMP || "Film";
const tmp = process.env.TEMP_DIR || (fs.existsSync("D:/") ? "D:/remotion-tmp" : null);
if (tmp) { fs.mkdirSync(tmp, { recursive: true }); process.env.TEMP = process.env.TMP = tmp; }

/** Muat daftar episode dari JSON atau src/videos/<nama>/episodes.ts. */
function loadEpisodes() {
  const customPath = epFlag?.includes("=") ? epFlag.split("=")[1] : null;
  const jsonPath = customPath || path.join(path.dirname(out), "episodes.json");
  if (fs.existsSync(jsonPath)) {
    return JSON.parse(fs.readFileSync(jsonPath, "utf8"));
  }
  const videosDir = path.resolve("src/videos");
  if (fs.existsSync(videosDir)) {
    for (const dir of fs.readdirSync(videosDir)) {
      const tsPath = path.join(videosDir, dir, "episodes.ts");
      if (!fs.existsSync(tsPath)) continue;
      const src = fs.readFileSync(tsPath, "utf8");
      const m = src.match(/EPISODES\s*(?::[^=]+)?=\s*(\[[\s\S]*?\])\s*;/);
      if (m) {
        const list = Function(`"use strict"; return (${m[1]});`)();
        if (Array.isArray(list) && list.length > 0) return list;
      }
    }
  }
  throw new Error("Mode --episodes aktif, tetapi out/episodes.json atau EPISODES di episodes.ts tidak ditemukan/kosong.");
}

/** Render rentang frame [startFrame, endFrame] per potongan chunk, lalu gabungkan ke videoOut. */
async function renderRange({ serveUrl, composition, startFrame, endFrame, chunkDir, videoOut }) {
  fs.mkdirSync(chunkDir, { recursive: true });
  const parts = [];
  for (let a = startFrame, k = 0; a <= endFrame; a += chunk, k++) {
    const b = Math.min(endFrame, a + chunk - 1);
    const p = path.join(chunkDir, `part${String(k).padStart(3, "0")}_x${Math.round(scale * 1000)}.mp4`);
    parts.push(p);
    if (fs.existsSync(p) && fs.statSync(p).size > 1000) { console.log("lewati", p); continue; }
    const t0 = Date.now();
    await renderMedia({
      serveUrl, composition, codec: "h264", crf: 16, scale, frameRange: [a, b], outputLocation: p + ".part.mp4", muted: true,
      concurrency: 2, chromiumOptions: { gl: "angle" }, timeoutInMilliseconds: 240000,
      onProgress: ({ progress }) => { if (Math.round(progress * 100) % 10 === 0) process.stdout.write(`\r  potongan ${k}: ${Math.round(progress * 100)}%   `); }
    });
    fs.renameSync(p + ".part.mp4", p);
    console.log(`\n  potongan ${k} (${a}-${b}) selesai dalam ${((Date.now() - t0) / 60000).toFixed(1)} menit`);
  }
  const list = path.join(chunkDir, "list.txt");
  fs.writeFileSync(list, parts.map((p) => `file '${path.resolve(p).split(path.sep).join("/")}'`).join("\n"));
  execFileSync("ffmpeg", ["-y", "-v", "error", "-f", "concat", "-safe", "0", "-i", list, "-c", "copy", videoOut], { stdio: "inherit" });
}

const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts"), publicDir: path.resolve("public") });
const composition = await selectComposition({ serveUrl, id, chromiumOptions: { gl: "angle" } });
const fps = composition.fps || 30;
const total = Math.min(composition.durationInFrames, Number(process.env.FILM_MAXFRAMES || Infinity));

if (epFlag || process.env.FILM_EPISODE) {
  let episodes = loadEpisodes();
  if (process.env.FILM_EPISODE) {
    episodes = episodes.filter((e) => e.id === process.env.FILM_EPISODE);
    if (episodes.length === 0) throw new Error(`Episode "${process.env.FILM_EPISODE}" tidak ditemukan.`);
  }
  const baseOut = out.replace(/\.mp4$/i, "");
  console.log(`${id} [MODE SERI]: ${composition.width}x${composition.height}, skala ${scale.toFixed(4)}, ${episodes.length} episode`);
  for (let i = 0; i < episodes.length; i++) {
    const ep = episodes[i];
    const start = Math.max(0, ep.start);
    const end = Math.min(total - 1, ep.end);
    const epOut = `${baseOut}_${ep.id}.mp4`;
    const epVideo = `${baseOut}_${ep.id}_video.mp4`;
    const epDir = path.join(path.dirname(out), `_chunks_${ep.id}`);
    console.log(`\n=== Episode ${ep.id} (frame ${start}-${end}, ${((end - start + 1) / fps).toFixed(1)} s) ===`);
    await renderRange({ serveUrl, composition, startFrame: start, endFrame: end, chunkDir: epDir, videoOut: epVideo });

    const epMix = path.join("audio", "out", `mix_${ep.id}.wav`);
    const fullMix = path.join("audio", "out", "mix.wav");
    if (fs.existsSync(epMix)) {
      execFileSync("ffmpeg", ["-y", "-v", "error", "-i", epVideo, "-i", epMix, "-map", "0:v:0", "-map", "1:a:0", "-c:v", "copy", "-c:a", "aac", "-b:a", "320k", "-shortest", epOut], { stdio: "inherit" });
    } else if (fs.existsSync(fullMix)) {
      const ss = (start / fps).toFixed(6);
      const durSec = (end - start + 1) / fps;
      const fades = [];
      if (i > 0) fades.push("afade=t=in:st=0:d=0.12");
      if (i < episodes.length - 1 && durSec > 0.25) fades.push(`afade=t=out:st=${(durSec - 0.12).toFixed(6)}:d=0.12`);
      const ffArgs = ["-y", "-v", "error", "-i", epVideo, "-ss", ss, "-t", durSec.toFixed(6), "-i", fullMix, "-map", "0:v:0", "-map", "1:a:0", "-c:v", "copy"];
      if (fades.length) ffArgs.push("-af", fades.join(","));
      ffArgs.push("-c:a", "aac", "-b:a", "320k", "-shortest", epOut);
      execFileSync("ffmpeg", ffArgs, { stdio: "inherit" });
    } else {
      fs.renameSync(epVideo, epOut);
    }
    console.log("selesai ->", epOut);
  }
} else {
  console.log(`${id}: ${composition.width}x${composition.height}, ${total} frame, skala ${scale.toFixed(4)}, potongan ${chunk}`);
  const dir = path.join(path.dirname(out), "_chunks");
  const video = out.replace(/\.mp4$/, "_video.mp4");
  await renderRange({ serveUrl, composition, startFrame: 0, endFrame: total - 1, chunkDir: dir, videoOut: video });
  const mix = path.join("audio", "out", "mix.wav");
  if (fs.existsSync(mix)) {
    execFileSync("ffmpeg", ["-y", "-v", "error", "-i", video, "-i", mix, "-map", "0:v:0", "-map", "1:a:0", "-c:v", "copy", "-c:a", "aac", "-b:a", "320k", "-shortest", out], { stdio: "inherit" });
    console.log("selesai ->", out);
  } else {
    fs.renameSync(video, out);
    console.log("selesai (tanpa audio: audio/out/mix.wav belum ada) ->", out);
  }
}
