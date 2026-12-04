// Organic.tsx — kosakata visual "hidup": benang melengkung, kurva penghubung,
// blob bernapas, partikel mengalir, gelombang, orbit, teks di jalur, coretan tangan,
// squash & stretch, dan ledakan konfeti. Semua deterministik (aman untuk render frame-by-frame).
//
// Dependensi: npm i @remotion/paths @remotion/noise
// Semua warna/easing/spring diambil dari theme.ts (jangan inline hex di scene).
import React, { useMemo } from "react";
import {
  AbsoluteFill,
  interpolate,
  random,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import {
  evolvePath,
  getLength,
  getPointAtLength,
  getTangentAtLength,
} from "@remotion/paths";
import { noise2D, noise3D } from "@remotion/noise";
import { theme } from "../theme";

export type Pt = { x: number; y: number };

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const f2 = (n: number) => n.toFixed(2);

// ---------------------------------------------------------------------------
// Helper: titik-titik → path kurva mulus (Catmull-Rom → cubic bezier)
// ---------------------------------------------------------------------------
export const smoothPath = (pts: Pt[], closed = false, tension = 1): string => {
  if (pts.length < 2) return "";
  const p = closed
    ? [pts[pts.length - 1], ...pts, pts[0], pts[1]]
    : [pts[0], ...pts, pts[pts.length - 1]];
  let d = `M ${f2(p[1].x)} ${f2(p[1].y)}`;
  for (let i = 1; i < p.length - 2; i++) {
    const [p0, p1, p2, p3] = [p[i - 1], p[i], p[i + 1], p[i + 2]];
    const c1x = p1.x + ((p2.x - p0.x) / 6) * tension;
    const c1y = p1.y + ((p2.y - p0.y) / 6) * tension;
    const c2x = p2.x - ((p3.x - p1.x) / 6) * tension;
    const c2y = p2.y - ((p3.y - p1.y) / 6) * tension;
    d += ` C ${f2(c1x)} ${f2(c1y)} ${f2(c2x)} ${f2(c2y)} ${f2(p2.x)} ${f2(p2.y)}`;
  }
  return closed ? d + " Z" : d;
};

// Progress 0→1 untuk "menggambar" garis, dengan spring dari theme.
export const useDrawProgress = (delay = 0, seconds = 1.2) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return spring({
    frame: frame - delay,
    fps,
    config: theme.spring.smooth,
    durationInFrames: Math.round(fps * seconds),
  });
};

// SVG layar penuh seukuran komposisi (koordinat = piksel komposisi).
const FullSvg: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({
  children,
  style,
}) => {
  const { width, height } = useVideoConfig();
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <svg
        width={width}
        height={height}
        viewBox={`0 0 ${width} ${height}`}
        style={{ overflow: "visible", ...style }}
      >
        {children}
      </svg>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------------------
// 1. Thread — benang/tali melengkung yang menjuntai & bergoyang ditiup "angin"
//    Ujung-ujungnya terkunci, tengahnya melendut (sag) + goyang noise.
// ---------------------------------------------------------------------------
export const Thread: React.FC<{
  from: Pt;
  to: Pt;
  sag?: number; // lendutan (px), positif = ke "bawah" relatif arah from→to
  sway?: number; // amplitudo goyang (px)
  swaySpeed?: number; // kecepatan goyang
  segments?: number;
  delay?: number;
  drawSeconds?: number;
  color?: string;
  width?: number;
  seed?: string;
  bead?: boolean; // manik-manik yang berjalan di sepanjang benang
  beadLoopSeconds?: number;
  glow?: boolean; // hanya untuk elemen hero (maks 1 per frame)
}> = ({
  from,
  to,
  sag = 120,
  sway = 40,
  swaySpeed = 0.025,
  segments = 14,
  delay = 0,
  drawSeconds = 1.4,
  color = theme.colors.text,
  width = 4,
  seed = "thread",
  bead = false,
  beadLoopSeconds = 2.5,
  glow = false,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = useDrawProgress(delay, drawSeconds);

  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const len = Math.hypot(dx, dy) || 1;
  const nx = -dy / len;
  const ny = dx / len;

  const pts: Pt[] = Array.from({ length: segments + 1 }, (_, i) => {
    const t = i / segments;
    const pin = Math.sin(Math.PI * t); // 0 di ujung, 1 di tengah
    const wind = noise2D(seed, t * 1.6, frame * swaySpeed) * sway * pin;
    const off = sag * pin + wind;
    return { x: from.x + dx * t + nx * off, y: from.y + dy * t + ny * off };
  });
  const d = smoothPath(pts);
  const evo = evolvePath(p, d);

  let beadPt: Pt | null = null;
  if (bead && p > 0.98) {
    const total = getLength(d);
    const t = (((frame - delay) / (fps * beadLoopSeconds)) % 1 + 1) % 1;
    beadPt = getPointAtLength(d, total * theme.ease.inOut(t));
  }

  return (
    <FullSvg
      style={{
        filter: glow ? `drop-shadow(0 0 18px ${theme.colors.glow})` : undefined,
      }}
    >
      <path
        d={d}
        fill="none"
        stroke={color}
        strokeWidth={width}
        strokeLinecap="round"
        strokeDasharray={evo.strokeDasharray}
        strokeDashoffset={evo.strokeDashoffset}
        opacity={p > 0.001 ? 1 : 0}
      />
      {beadPt ? (
        <circle cx={beadPt.x} cy={beadPt.y} r={width * 3} fill={theme.colors.accent} />
      ) : null}
    </FullSvg>
  );
};

// ---------------------------------------------------------------------------
// 2. CurvedConnector — kurva penghubung node A → node B yang "digambar",
//    kepala panah mengikuti ujung goresan, lalu pulsa cahaya mengalir.
// ---------------------------------------------------------------------------
export const CurvedConnector: React.FC<{
  from: Pt;
  to: Pt;
  bend?: number; // kelengkungan (px)
  sCurve?: boolean; // bentuk S (dua lengkung berlawanan)
  delay?: number;
  drawSeconds?: number;
  color?: string;
  width?: number;
  arrow?: boolean;
  pulse?: boolean;
  dashed?: boolean;
}> = ({
  from,
  to,
  bend = 160,
  sCurve = false,
  delay = 0,
  drawSeconds = 1,
  color = theme.colors.textDim,
  width = 4,
  arrow = true,
  pulse = true,
  dashed = false,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = useDrawProgress(delay, drawSeconds);

  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const len = Math.hypot(dx, dy) || 1;
  const nx = -dy / len;
  const ny = dx / len;
  const b2 = sCurve ? -bend : bend;
  const d = `M ${f2(from.x)} ${f2(from.y)} C ${f2(from.x + dx * 0.25 + nx * bend)} ${f2(
    from.y + dy * 0.25 + ny * bend,
  )} ${f2(from.x + dx * 0.75 + nx * b2)} ${f2(from.y + dy * 0.75 + ny * b2)} ${f2(to.x)} ${f2(to.y)}`;

  const total = getLength(d);
  const evo = evolvePath(p, d);
  const tipLen = Math.max(0.01, total * p);
  const tip = getPointAtLength(d, tipLen) ?? to;
  const tan = getTangentAtLength(d, tipLen) ?? { x: dx / len, y: dy / len };
  const ang = (Math.atan2(tan.y, tan.x) * 180) / Math.PI;

  const pulseT = (((frame - delay - fps * drawSeconds) / (fps * 1.6)) % 1 + 1) % 1;
  const pulsePt = getPointAtLength(d, total * pulseT) ?? to;
  const showPulse = pulse && p > 0.98;

  return (
    <FullSvg>
      <path
        d={d}
        fill="none"
        stroke={color}
        strokeWidth={width}
        strokeLinecap="round"
        // garis putus-putus: tampil sebagai mask progres, bukan dash biasa
        strokeDasharray={dashed && p > 0.98 ? `${width * 3} ${width * 3}` : evo.strokeDasharray}
        strokeDashoffset={dashed && p > 0.98 ? -frame * 1.5 : evo.strokeDashoffset}
        opacity={p > 0.001 ? 1 : 0}
      />
      {arrow && p > 0.02 ? (
        <path
          d={`M ${-width * 3.5} ${-width * 2.6} L 0 0 L ${-width * 3.5} ${width * 2.6}`}
          fill="none"
          stroke={color}
          strokeWidth={width}
          strokeLinecap="round"
          strokeLinejoin="round"
          transform={`translate(${f2(tip.x)} ${f2(tip.y)}) rotate(${f2(ang)})`}
        />
      ) : null}
      {showPulse ? (
        <circle
          cx={pulsePt.x}
          cy={pulsePt.y}
          r={width * 2.2}
          fill={theme.colors.accent}
          opacity={Math.sin(pulseT * Math.PI)}
        />
      ) : null}
    </FullSvg>
  );
};

// ---------------------------------------------------------------------------
// 3. NoiseBlob — gumpalan organik yang terus "bernapas" & berubah bentuk.
//    Cocok sebagai latar ikon/angka, pengganti kotak/lingkaran kaku.
// ---------------------------------------------------------------------------
export const NoiseBlob: React.FC<{
  size?: number;
  wobble?: number; // 0.05 halus – 0.3 liar
  speed?: number;
  points?: number;
  colorA?: string;
  colorB?: string;
  seed?: string;
  delay?: number;
  style?: React.CSSProperties;
  children?: React.ReactNode;
}> = ({
  size = 420,
  wobble = 0.16,
  speed = 0.012,
  points = 9,
  colorA = theme.colors.primary,
  colorB = theme.colors.accent,
  seed = "blob",
  delay = 0,
  style,
  children,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const enter = spring({ frame: frame - delay, fps, config: theme.spring.bouncy });
  const r = size * 0.4;
  const c = size / 2;
  const pts: Pt[] = Array.from({ length: points }, (_, i) => {
    const a = (i / points) * Math.PI * 2;
    const k = 1 + wobble * noise3D(seed, Math.cos(a), Math.sin(a), frame * speed);
    return { x: c + Math.cos(a) * r * k, y: c + Math.sin(a) * r * k };
  });
  const gid = `blob-${seed.replace(/[^a-z0-9]/gi, "")}`;
  return (
    <div
      style={{
        position: "relative",
        width: size,
        height: size,
        transform: `scale(${enter}) rotate(${interpolate(enter, [0, 1], [-25, 0])}deg)`,
        ...style,
      }}
    >
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} style={{ position: "absolute" }}>
        <defs>
          <linearGradient id={gid} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor={colorA} />
            <stop offset="100%" stopColor={colorB} />
          </linearGradient>
        </defs>
        <path d={smoothPath(pts, true)} fill={`url(#${gid})`} />
      </svg>
      <div
        style={{
          position: "absolute",
          inset: 0,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        {children}
      </div>
    </div>
  );
};

// ---------------------------------------------------------------------------
// 4. FlowParticles — debu/kunang-kunang yang melayang mengikuti medan noise,
//    opsional saling terhubung (konstelasi). Bagus untuk lapisan atmosfer.
// ---------------------------------------------------------------------------
export const FlowParticles: React.FC<{
  count?: number;
  seed?: string;
  color?: string;
  maxSize?: number;
  rise?: number; // px per frame naik ke atas (negatif = turun)
  drift?: number; // amplitudo goyang horizontal (px)
  linkDistance?: number; // 0 = tanpa garis konstelasi
  opacity?: number;
}> = ({
  count = 40,
  seed = "flow",
  color = theme.colors.text,
  maxSize = 7,
  rise = 0.8,
  drift = 60,
  linkDistance = 0,
  opacity = 0.7,
}) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const parts = Array.from({ length: count }, (_, i) => {
    const speed = 0.4 + random(`${seed}-s-${i}`) * 1.2;
    const baseX = random(`${seed}-x-${i}`) * width;
    const baseY = random(`${seed}-y-${i}`) * height;
    const y = ((((baseY - frame * rise * speed) % height) + height) % height);
    const x = baseX + noise2D(`${seed}-n`, i * 0.37, frame * 0.008) * drift;
    const size = 1.5 + random(`${seed}-r-${i}`) * maxSize;
    const twinkle = 0.45 + 0.55 * Math.abs(Math.sin(frame / 18 + i));
    return { x, y, size, twinkle };
  });
  const links: React.ReactNode[] = [];
  if (linkDistance > 0) {
    for (let a = 0; a < parts.length; a++) {
      for (let b = a + 1; b < parts.length; b++) {
        const dist = Math.hypot(parts[a].x - parts[b].x, parts[a].y - parts[b].y);
        if (dist < linkDistance) {
          links.push(
            <line
              key={`${a}-${b}`}
              x1={parts[a].x}
              y1={parts[a].y}
              x2={parts[b].x}
              y2={parts[b].y}
              stroke={color}
              strokeWidth={1.2}
              opacity={(1 - dist / linkDistance) * 0.35 * opacity}
            />,
          );
        }
      }
    }
  }
  return (
    <FullSvg>
      {links}
      {parts.map((pt, i) => (
        <circle key={i} cx={pt.x} cy={pt.y} r={pt.size} fill={color} opacity={pt.twinkle * opacity} />
      ))}
    </FullSvg>
  );
};

// ---------------------------------------------------------------------------
// 5. WaveRibbon — pita/gelombang berlapis yang mengalir (laut, suara, data).
// ---------------------------------------------------------------------------
export const WaveRibbon: React.FC<{
  y?: number; // garis dasar (px dari atas)
  amplitude?: number;
  wavelength?: number; // px per siklus
  layers?: number;
  speed?: number;
  mode?: "fill" | "stroke";
  colorA?: string;
  colorB?: string;
  delay?: number;
}> = ({
  y,
  amplitude = 60,
  wavelength = 700,
  layers = 3,
  speed = 0.05,
  mode = "fill",
  colorA = theme.colors.primary,
  colorB = theme.colors.accent,
  delay = 0,
}) => {
  const frame = useCurrentFrame();
  const { width, height, fps } = useVideoConfig();
  const base = y ?? height * 0.72;
  const grow = spring({ frame: frame - delay, fps, config: theme.spring.smooth });
  const steps = 24;
  return (
    <FullSvg>
      {Array.from({ length: layers }, (_, l) => {
        const amp = amplitude * grow * (1 - l * 0.18);
        const phase = l * 1.3;
        const pts: Pt[] = Array.from({ length: steps + 1 }, (_, i) => {
          const x = (i / steps) * (width + 200) - 100;
          const k = (x / wavelength) * Math.PI * 2;
          const yy =
            base +
            l * 34 +
            Math.sin(k + frame * speed * (1 + l * 0.25) + phase) * amp +
            noise2D("wave", i * 0.2, frame * 0.01 + l) * amp * 0.3;
          return { x, y: yy };
        });
        let d = smoothPath(pts);
        if (mode === "fill") d += ` L ${width + 100} ${height + 50} L -100 ${height + 50} Z`;
        const col = l % 2 === 0 ? colorA : colorB;
        return mode === "fill" ? (
          <path key={l} d={d} fill={col} opacity={0.22 + l * 0.12} />
        ) : (
          <path key={l} d={d} fill="none" stroke={col} strokeWidth={4 - l} strokeLinecap="round" opacity={0.9 - l * 0.2} />
        );
      })}
    </FullSvg>
  );
};

// ---------------------------------------------------------------------------
// 6. Orbit — elemen mengorbit pada elips dengan ilusi kedalaman (skala + z).
// ---------------------------------------------------------------------------
export const Orbit: React.FC<{
  items: React.ReactNode[];
  rx?: number;
  ry?: number;
  speed?: number; // derajat per frame
  delay?: number;
  tilt?: number; // derajat
}> = ({ items, rx = 360, ry = 120, speed = 0.6, delay = 0, tilt = -8 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <div style={{ position: "relative", width: 0, height: 0, transform: `rotate(${tilt}deg)` }}>
      {items.map((item, i) => {
        const enter = spring({ frame: frame - delay - i * 4, fps, config: theme.spring.smooth });
        const a = ((frame * speed + (360 / items.length) * i) * Math.PI) / 180;
        const depth = (Math.sin(a) + 1) / 2; // 0 belakang → 1 depan
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: Math.cos(a) * rx * enter,
              top: Math.sin(a) * ry * enter,
              transform: `translate(-50%, -50%) rotate(${-tilt}deg) scale(${(0.7 + depth * 0.45) * enter})`,
              zIndex: Math.round(depth * 100),
              opacity: (0.45 + depth * 0.55) * enter,
              filter: `blur(${(1 - depth) * 2}px)`,
            }}
          >
            {item}
          </div>
        );
      })}
    </div>
  );
};

// ---------------------------------------------------------------------------
// 7. TextOnPath — teks yang meluncur di sepanjang jalur melengkung.
// ---------------------------------------------------------------------------
export const TextOnPath: React.FC<{
  d: string; // path dalam koordinat komposisi
  text: string;
  fontSize?: number;
  color?: string;
  delay?: number;
  travelSeconds?: number;
  showPath?: boolean;
  id?: string;
}> = ({
  d,
  text,
  fontSize = 64,
  color = theme.colors.text,
  delay = 0,
  travelSeconds = 2.5,
  showPath = false,
  id = "textpath",
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = interpolate(frame - delay, [0, fps * travelSeconds], [-60, 12], {
    ...clamp,
    easing: theme.ease.out,
  });
  const o = interpolate(frame - delay, [0, fps * 0.3], [0, 1], { ...clamp, easing: theme.ease.out });
  return (
    <FullSvg>
      <defs>
        <path id={id} d={d} />
      </defs>
      {showPath ? <use href={`#${id}`} fill="none" stroke={theme.colors.textDim} strokeWidth={2} strokeDasharray="6 10" /> : null}
      <text
        fill={color}
        fontSize={fontSize}
        fontFamily={theme.fonts.display}
        fontWeight={700}
        opacity={o}
      >
        <textPath href={`#${id}`} startOffset={`${t}%`}>
          {text}
        </textPath>
      </text>
    </FullSvg>
  );
};

// ---------------------------------------------------------------------------
// 8. Scribble — coretan tangan (garis bawah / lingkaran) dengan efek "boiling
//    line" ala animasi tradisional (bergetar setiap N frame).
// ---------------------------------------------------------------------------
export const Scribble: React.FC<{
  kind?: "underline" | "circle" | "zigzag";
  width: number;
  height?: number;
  color?: string;
  stroke?: number;
  delay?: number;
  drawSeconds?: number;
  boilEvery?: number; // frame; 0 = tanpa boiling
  seed?: string;
  style?: React.CSSProperties;
}> = ({
  kind = "underline",
  width,
  height = 40,
  color = theme.colors.primary,
  stroke = 8,
  delay = 0,
  drawSeconds = 0.6,
  boilEvery = 3,
  seed = "scribble",
  style,
}) => {
  const frame = useCurrentFrame();
  const p = useDrawProgress(delay, drawSeconds);
  const boil = boilEvery > 0 ? Math.floor(frame / boilEvery) : 0;
  const j = (i: number, amt: number) => (random(`${seed}-${boil}-${i}`) - 0.5) * amt;
  const pad = stroke * 2;
  let pts: Pt[] = [];
  if (kind === "underline") {
    pts = Array.from({ length: 7 }, (_, i) => ({
      x: (i / 6) * width + j(i, 6),
      y: height / 2 + Math.sin(i * 0.9) * height * 0.12 + j(i + 50, 5),
    }));
  } else if (kind === "zigzag") {
    pts = Array.from({ length: 12 }, (_, i) => ({
      x: (i / 11) * width + j(i, 6),
      y: (i % 2 === 0 ? height * 0.2 : height * 0.8) + j(i + 50, 6),
    }));
  } else {
    const turns = 1.12; // sedikit lewat satu putaran = kesan tulisan tangan
    pts = Array.from({ length: 22 }, (_, i) => {
      const a = -Math.PI * 0.6 + (i / 21) * Math.PI * 2 * turns;
      const wob = 1 + j(i, 0.08) + i * 0.003;
      return {
        x: width / 2 + Math.cos(a) * (width / 2) * wob,
        y: height / 2 + Math.sin(a) * (height / 2) * wob,
      };
    });
  }
  const d = smoothPath(pts);
  const evo = evolvePath(p, d);
  return (
    <svg
      width={width + pad * 2}
      height={height + pad * 2}
      viewBox={`${-pad} ${-pad} ${width + pad * 2} ${height + pad * 2}`}
      style={{ overflow: "visible", ...style }}
    >
      <path
        d={d}
        fill="none"
        stroke={color}
        strokeWidth={stroke}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeDasharray={evo.strokeDasharray}
        strokeDashoffset={evo.strokeDashoffset}
        opacity={p > 0.001 ? 1 : 0}
      />
    </svg>
  );
};

// ---------------------------------------------------------------------------
// 9. ElasticPop — masuk dengan squash & stretch (elemen terasa punya massa).
// ---------------------------------------------------------------------------
export const ElasticPop: React.FC<{
  delay?: number;
  intensity?: number;
  children: React.ReactNode;
  style?: React.CSSProperties;
}> = ({ delay = 0, intensity = 2.2, children, style }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const cfg = theme.spring.bouncy;
  const s = spring({ frame: frame - delay, fps, config: cfg });
  const prev = spring({ frame: frame - delay - 1, fps, config: cfg });
  const v = (s - prev) * intensity; // kecepatan → deformasi
  const sx = s * (1 - v * 0.5);
  const sy = s * (1 + v);
  return (
    <div
      style={{
        transform: `translateY(${interpolate(s, [0, 1], [80, 0])}px) scale(${sx}, ${sy})`,
        transformOrigin: "50% 100%",
        ...style,
      }}
    >
      {children}
    </div>
  );
};

// ---------------------------------------------------------------------------
// 10. Burst — ledakan konfeti/serpihan dengan gravitasi & hambatan udara.
// ---------------------------------------------------------------------------
export const Burst: React.FC<{
  x: number;
  y: number;
  delay?: number;
  count?: number;
  power?: number; // kecepatan awal px/detik
  gravity?: number; // px/detik²
  seed?: string;
  colors?: string[];
}> = ({
  x,
  y,
  delay = 0,
  count = 36,
  power = 1300,
  gravity = 1600,
  seed = "burst",
  colors = [theme.colors.primary, theme.colors.accent, theme.colors.text],
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = (frame - delay) / fps;
  const parts = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => ({
        a: random(`${seed}-a-${i}`) * Math.PI * 2,
        v: power * (0.35 + random(`${seed}-v-${i}`) * 0.65),
        size: 8 + random(`${seed}-s-${i}`) * 14,
        spin: (random(`${seed}-r-${i}`) - 0.5) * 900,
        shape: i % 3,
        color: colors[i % colors.length],
      })),
    [count, power, seed, colors],
  );
  if (t < 0) return null;
  const drag = 3.2;
  const k = (1 - Math.exp(-drag * t)) / drag; // integral kecepatan dengan hambatan
  const fade = interpolate(t, [0.7, 1.4], [1, 0], clamp);
  if (fade <= 0) return null;
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {parts.map((pt, i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            left: x + Math.cos(pt.a) * pt.v * k,
            top: y + Math.sin(pt.a) * pt.v * k + 0.5 * gravity * t * t * 0.6,
            width: pt.size,
            height: pt.shape === 1 ? pt.size * 0.45 : pt.size,
            background: pt.color,
            borderRadius: pt.shape === 0 ? "50%" : pt.size * 0.15,
            clipPath: pt.shape === 2 ? "polygon(50% 0, 100% 100%, 0 100%)" : undefined,
            transform: `translate(-50%, -50%) rotate(${pt.spin * t}deg) scale(${interpolate(t, [0, 0.08], [0.2, 1], clamp)})`,
            opacity: fade,
          }}
        />
      ))}
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------------------
// 11. Ripple — gelombang cincin yang memancar (notifikasi, sinyal, tap).
// ---------------------------------------------------------------------------
export const Ripple: React.FC<{
  x: number;
  y: number;
  delay?: number;
  rings?: number;
  maxRadius?: number;
  color?: string;
  loopSeconds?: number;
}> = ({ x, y, delay = 0, rings = 3, maxRadius = 260, color = theme.colors.accent, loopSeconds = 1.8 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (frame < delay) return null;
  const loop = fps * loopSeconds;
  return (
    <FullSvg>
      {Array.from({ length: rings }, (_, i) => {
        const t = (((frame - delay + (i * loop) / rings) % loop) + loop) % loop / loop;
        const e = theme.ease.out(t);
        return (
          <circle key={i} cx={x} cy={y} r={e * maxRadius} fill="none" stroke={color} strokeWidth={4 * (1 - t) + 1} opacity={1 - t} />
        );
      })}
    </FullSvg>
  );
};
