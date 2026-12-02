// Synthesizes SFX kit + 75s 120-BPM dark-electronic bed into public/sfx/webhook-vs-websocket/
import { writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const SR = 44100;
const OUT = join(
  dirname(fileURLToPath(import.meta.url)),
  "..",
  "public",
  "sfx",
  "webhook-vs-websocket"
);
mkdirSync(OUT, { recursive: true });

function wav(samples) {
  const n = samples.length;
  const buf = Buffer.alloc(44 + n * 2);
  buf.write("RIFF", 0);
  buf.writeUInt32LE(36 + n * 2, 4);
  buf.write("WAVE", 8);
  buf.write("fmt ", 12);
  buf.writeUInt32LE(16, 16);
  buf.writeUInt16LE(1, 20);
  buf.writeUInt16LE(1, 22);
  buf.writeUInt32LE(SR, 24);
  buf.writeUInt32LE(SR * 2, 28);
  buf.writeUInt16LE(2, 32);
  buf.writeUInt16LE(16, 34);
  buf.write("data", 36);
  buf.writeUInt32LE(n * 2, 40);
  for (let i = 0; i < n; i++) {
    const s = Math.max(-1, Math.min(1, samples[i]));
    buf.writeInt16LE(Math.round(s * 32767), 44 + i * 2);
  }
  return buf;
}

const secs = (s) => Math.round(s * SR);

// 1. whoosh
{
  const N = secs(0.4);
  const out = new Float32Array(N);
  let lp = 0;
  for (let i = 0; i < N; i++) {
    const t = i / N;
    const env = Math.sin(Math.PI * Math.pow(t, 0.7)) ** 2;
    const cutoff = 0.05 + 0.25 * Math.sin(Math.PI * t);
    lp += cutoff * (Math.random() * 2 - 1 - lp);
    out[i] = lp * env * 0.9;
  }
  writeFileSync(join(OUT, "whoosh.wav"), wav(out));
}

// 2. pop
{
  const N = secs(0.14);
  const out = new Float32Array(N);
  let phase = 0;
  for (let i = 0; i < N; i++) {
    const t = i / N;
    const f = 700 - 380 * t;
    phase += (2 * Math.PI * f) / SR;
    out[i] = Math.sin(phase) * Math.exp(-t * 9) * 0.8;
  }
  writeFileSync(join(OUT, "pop.wav"), wav(out));
}

// 3. tick
{
  const N = secs(0.05);
  const out = new Float32Array(N);
  let phase = 0;
  for (let i = 0; i < N; i++) {
    const t = i / N;
    phase += (2 * Math.PI * 1900) / SR;
    out[i] = Math.sin(phase) * Math.exp(-t * 14) * 0.5;
  }
  writeFileSync(join(OUT, "tick.wav"), wav(out));
}

// 4. bass hit
{
  const N = secs(0.45);
  const out = new Float32Array(N);
  let phase = 0;
  for (let i = 0; i < N; i++) {
    const t = i / N;
    const f = 140 * Math.exp(-t * 7) + 48;
    phase += (2 * Math.PI * f) / SR;
    out[i] = Math.tanh(Math.sin(phase) * 1.6) * Math.exp(-t * 6) * 0.9;
  }
  writeFileSync(join(OUT, "bass.wav"), wav(out));
}

// 5. snap (mechanical click-lock for "ceklek! koneksi ditutup")
{
  const N = secs(0.16);
  const out = new Float32Array(N);
  let phase = 0;
  for (let i = 0; i < N; i++) {
    const t = i / N;
    const f = 1200 * Math.exp(-t * 18) + 220;
    phase += (2 * Math.PI * f) / SR;
    const click = (Math.random() * 2 - 1) * Math.exp(-t * 45);
    out[i] = (Math.sin(phase) * Math.exp(-t * 16) * 0.7 + click * 0.45);
  }
  writeFileSync(join(OUT, "snap.wav"), wav(out));
}

// 6. 75s 120-BPM subtle dark-electronic music bed
{
  const DUR = 75.0;
  const N = secs(DUR);
  const out = new Float32Array(N);
  const beatDur = 0.5; // 120 BPM
  const bassNotes = [55.0, 55.0, 65.41, 49.0]; // A1, A1, C2, G1
  const arpNotes = [220, 261.63, 329.63, 392, 329.63, 261.63, 293.66, 329.63];

  let lpBass = 0;
  let lpPad = 0;
  for (let i = 0; i < N; i++) {
    const t = i / SR;
    const beat = Math.floor(t / beatDur);
    const bt = (t % beatDur) / beatDur;

    const kick =
      Math.sin(2 * Math.PI * (120 * Math.exp(-bt * 16) + 44) * (bt * beatDur)) *
      Math.exp(-bt * 12) *
      0.28;

    const sub = beat % 2 === 0 && bt > 0.45 ? 1 : 0;
    const hat =
      sub * (Math.random() * 2 - 1) * Math.exp(-(bt - 0.5) * 35) * 0.06;

    const bf = bassNotes[Math.floor(beat / 4) % bassNotes.length];
    const saw = ((t * bf) % 1) * 2 - 1;
    lpBass += 0.04 * (saw - lpBass);
    const duck = 0.35 + 0.65 * Math.min(1, bt * 2.5);
    const bass = lpBass * duck * 0.22;

    const step = Math.floor(t / (beatDur / 2));
    const st = (t % (beatDur / 2)) / (beatDur / 2);
    const af = arpNotes[step % arpNotes.length];
    const arp =
      Math.sin(2 * Math.PI * af * t) * Math.exp(-st * 6) * (beat >= 8 ? 0.08 : 0.03);

    const pad =
      (Math.sin(2 * Math.PI * 110 * t) +
        0.6 * Math.sin(2 * Math.PI * 164.81 * t) +
        0.4 * Math.sin(2 * Math.PI * 220 * t)) *
      0.045;
    lpPad += 0.02 * (pad - lpPad);

    let fade = 1;
    if (t < 0.8) fade = t / 0.8;
    if (t > DUR - 1.5) fade = Math.max(0, (DUR - t) / 1.5);

    out[i] = Math.tanh((kick + hat + bass + arp + lpPad) * fade * 0.85);
  }
  writeFileSync(join(OUT, "music.wav"), wav(out));
}

console.log("Generated SFX + 75s music bed in", OUT);
