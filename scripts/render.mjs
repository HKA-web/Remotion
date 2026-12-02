// Render video final 2K per potongan (aman jika terputus), gabungkan, mux audio, lalu bersihkan file sementara.
// Pakai (dari root studio):
//   node scripts/render.mjs [outputs/<nama>/<Id>_2K.mp4] [skala=4/3] [frame per potongan=1800]
//   env FILM_COMP = id komposisi (default "KafeRestful"), AUDIO_MIX = path wav manual, TEMP_DIR = folder temp.
import { bundle } from "@remotion/bundler";
import { renderMedia, selectComposition } from "@remotion/renderer";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const id = process.env.FILM_COMP || "KafeRestful";
const slug = id.replace(/([a-z0-9])([A-Z])/g, "$1-$2").toLowerCase();
const [out = `outputs/${slug}/${id}_2K.mp4`, scaleArg = "4/3", chunkArg = "1800"] = process.argv.slice(2);
const scale = scaleArg === "4/3" || scaleArg.startsWith("1.33") ? 4 / 3 : Number(scaleArg);
const chunk = Number(chunkArg);
const tmp = process.env.TEMP_DIR || (fs.existsSync("D:/") ? "D:/remotion-tmp" : null);
if (tmp) { fs.mkdirSync(tmp, { recursive: true }); process.env.TEMP = process.env.TMP = tmp; }

fs.mkdirSync(path.dirname(out), { recursive: true });
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts"), publicDir: path.resolve("public") });
const dir = tmp ? path.join(tmp, "_chunks", slug) : path.join(path.dirname(out), "_chunks");

try {
  const composition = await selectComposition({ serveUrl, id, chromiumOptions: { gl: "angle" } });
  const total = Math.min(composition.durationInFrames, Number(process.env.FILM_MAXFRAMES || Infinity));
  console.log(`${id}: ${composition.width}x${composition.height}, ${total} frame, skala ${scale.toFixed(4)}, potongan ${chunk}`);

  fs.mkdirSync(dir, { recursive: true });
  const parts = [];
  for (let a = 0, k = 0; a < total; a += chunk, k++) {
    const b = Math.min(total, a + chunk) - 1;
    const p = path.join(dir, `part${String(k).padStart(3, "0")}_x${Math.round(scale * 1000)}.mp4`);
    parts.push(p);
    if (fs.existsSync(p) && fs.statSync(p).size > 1000) { console.log("lewati", p); continue; }
    const t0 = Date.now();
    await renderMedia({
      serveUrl, composition, codec: "h264", crf: 16, scale, frameRange: [a, b], outputLocation: p + ".part.mp4", muted: true,
      concurrency: 2, chromiumOptions: { gl: "angle" }, timeoutInMilliseconds: 240000,
      onProgress: ({ progress }) => { if (Math.round(progress * 100) % 10 === 0) process.stdout.write(`\r  potongan ${k}: ${Math.round(progress * 100)}%   `); },
    });
    fs.renameSync(p + ".part.mp4", p);
    console.log(`\n  potongan ${k} (${a}-${b}) selesai dalam ${((Date.now() - t0) / 60000).toFixed(1)} menit`);
  }
  const list = path.join(dir, "list.txt");
  fs.writeFileSync(list, parts.map((p) => `file '${path.resolve(p).split(path.sep).join("/")}'`).join("\n"));
  const video = path.join(dir, path.basename(out).replace(/\.mp4$/, "_video.mp4"));
  execFileSync("ffmpeg", ["-y", "-v", "error", "-f", "concat", "-safe", "0", "-i", list, "-c", "copy", video], { stdio: "inherit" });

  const mixCandidates = [
    process.env.AUDIO_MIX,
    path.join("projects", slug, "audio", "out", "mix.wav"),
    path.join("projects", id, "audio", "out", "mix.wav"),
    path.join("audio", "out", "mix.wav"),
  ].filter(Boolean);
  const mix = mixCandidates.find((p) => fs.existsSync(p));

  if (mix) {
    execFileSync("ffmpeg", ["-y", "-v", "error", "-i", video, "-i", mix, "-map", "0:v:0", "-map", "1:a:0", "-c:v", "copy", "-c:a", "aac", "-b:a", "320k", "-shortest", out], { stdio: "inherit" });
    console.log("selesai ->", out, "(audio:", mix + ")");
  } else {
    fs.copyFileSync(video, out);
    console.log("selesai (tanpa audio: mix.wav belum ada) ->", out);
  }
  // Bersihkan potongan & video mentah setelah file final berhasil dibuat
  fs.rmSync(dir, { recursive: true, force: true });
} finally {
  fs.rmSync(serveUrl, { recursive: true, force: true });
}
