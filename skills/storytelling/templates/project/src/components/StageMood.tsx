import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";

export type MoodId =
  | "cerah_ceria"
  | "drama_hangat"
  | "fantasi_ajaib"
  | "aksi_panik"
  | "misteri_tegang"
  | "malam_mencekam";

export interface MoodCue {
  frame: number;
  mood: MoodId;
  transitionFrames?: number; // durasi cross-fade dari mood sebelumnya (default 24 frame)
  spotlightX?: number;       // 0..100 (%)
  spotlightY?: number;       // 0..100 (%)
}

type ParticleKind = "gold_dust" | "bokeh" | "fireflies" | "sparks" | "mist" | "rain";

interface MoodConfig {
  rgb: [number, number, number];
  tintAlpha: number;
  vignette: number;
  spotlight: number;
  mistAlpha: number;
  flicker: number;
  particleKind: ParticleKind;
  particleColor: string;
  particleCount: number;
}

const MOODS: Record<MoodId, MoodConfig> = {
  cerah_ceria: {
    rgb: [255, 240, 195],
    tintAlpha: 0.08,
    vignette: 0.14,
    spotlight: 0.16,
    mistAlpha: 0.0,
    flicker: 0.0,
    particleKind: "gold_dust",
    particleColor: "rgba(255, 228, 135, 0.58)",
    particleCount: 14,
  },
  drama_hangat: {
    rgb: [255, 170, 85],
    tintAlpha: 0.16,
    vignette: 0.30,
    spotlight: 0.34,
    mistAlpha: 0.08,
    flicker: 0.0,
    particleKind: "bokeh",
    particleColor: "rgba(255, 212, 150, 0.38)",
    particleCount: 14,
  },
  fantasi_ajaib: {
    rgb: [95, 160, 255],
    tintAlpha: 0.15,
    vignette: 0.26,
    spotlight: 0.42,
    mistAlpha: 0.14,
    flicker: 0.0,
    particleKind: "fireflies",
    particleColor: "rgba(165, 235, 255, 0.80)",
    particleCount: 22,
  },
  aksi_panik: {
    rgb: [255, 82, 52],
    tintAlpha: 0.13,
    vignette: 0.40,
    spotlight: 0.45,
    mistAlpha: 0.10,
    flicker: 0.03,
    particleKind: "sparks",
    particleColor: "rgba(255, 165, 75, 0.78)",
    particleCount: 20,
  },
  misteri_tegang: {
    rgb: [42, 76, 118],
    tintAlpha: 0.24,
    vignette: 0.48,
    spotlight: 0.54,
    mistAlpha: 0.28,
    flicker: 0.02,
    particleKind: "mist",
    particleColor: "rgba(195, 218, 245, 0.32)",
    particleCount: 12,
  },
  malam_mencekam: {
    rgb: [10, 15, 34],
    tintAlpha: 0.42,
    vignette: 0.68,
    spotlight: 0.68,
    mistAlpha: 0.38,
    flicker: 0.05,
    particleKind: "rain",
    particleColor: "rgba(195, 215, 245, 0.42)",
    particleCount: 28,
  },
};

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

function sampleMoodTimeline(frame: number, cues: MoodCue[], defSpotX: number, defSpotY: number) {
  let idx = 0;
  for (let i = 0; i < cues.length; i++) {
    if (frame >= cues[i].frame) idx = i;
  }
  const cur = cues[idx];
  const curCfg = MOODS[cur.mood];
  const sx = cur.spotlightX ?? defSpotX;
  const sy = cur.spotlightY ?? defSpotY;

  if (idx === 0) {
    return { ...curCfg, spotX: sx, spotY: sy, blendPrev: null as MoodConfig | null, blendT: 1 };
  }
  const prev = cues[idx - 1];
  const prevCfg = MOODS[prev.mood];
  const dur = Math.max(1, cur.transitionFrames ?? 24);
  const t = Math.min(1, Math.max(0, (frame - cur.frame) / dur));
  const psx = prev.spotlightX ?? defSpotX;
  const psy = prev.spotlightY ?? defSpotY;

  return {
    rgb: [
      Math.round(lerp(prevCfg.rgb[0], curCfg.rgb[0], t)),
      Math.round(lerp(prevCfg.rgb[1], curCfg.rgb[1], t)),
      Math.round(lerp(prevCfg.rgb[2], curCfg.rgb[2], t)),
    ] as [number, number, number],
    tintAlpha: lerp(prevCfg.tintAlpha, curCfg.tintAlpha, t),
    vignette: lerp(prevCfg.vignette, curCfg.vignette, t),
    spotlight: lerp(prevCfg.spotlight, curCfg.spotlight, t),
    mistAlpha: lerp(prevCfg.mistAlpha, curCfg.mistAlpha, t),
    flicker: lerp(prevCfg.flicker, curCfg.flicker, t),
    particleKind: t < 0.5 ? prevCfg.particleKind : curCfg.particleKind,
    particleColor: t < 0.5 ? prevCfg.particleColor : curCfg.particleColor,
    particleCount: Math.round(lerp(prevCfg.particleCount, curCfg.particleCount, t)),
    spotX: lerp(psx, sx, t),
    spotY: lerp(psy, sy, t),
    blendPrev: prevCfg,
    blendT: t,
  };
}

/** Transisi antar-adegan (dip-to-black atau warm dissolve) */
export const SceneTransition: React.FC<{
  cutFrames?: number[];
  durationFrames?: number;
  color?: string;
}> = ({ cutFrames = [], durationFrames = 16, color = "#090b12" }) => {
  const frame = useCurrentFrame();
  const half = Math.max(2, Math.floor(durationFrames / 2));
  let alpha = 0;
  for (const cf of cutFrames) {
    if (frame >= cf - half && frame <= cf + half) {
      const a = interpolate(frame, [cf - half, cf, cf + half], [0, 0.92, 0], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      });
      alpha = Math.max(alpha, a);
    }
  }
  if (alpha <= 0.01) return null;
  return <AbsoluteFill style={{ backgroundColor: color, opacity: alpha, pointerEvents: "none", zIndex: 90 }} />;
};

export const StageMood: React.FC<{
  mood?: MoodId;
  timeline?: MoodCue[];
  spotlightX?: number;
  spotlightY?: number;
  flashFrames?: number[];
  grain?: boolean;
}> = ({ mood = "cerah_ceria", timeline, spotlightX = 50, spotlightY = 46, flashFrames = [], grain = true }) => {
  const frame = useCurrentFrame();
  const cues: MoodCue[] = timeline && timeline.length > 0 ? timeline : [{ frame: 0, mood }];
  const st = sampleMoodTimeline(frame, cues, spotlightX, spotlightY);

  // Kedipan lampu teater halus bila mood misteri/malam/aksi
  const flickerOffset = st.flicker > 0 ? Math.sin(frame * 1.9) * Math.cos(frame * 3.1) * st.flicker : 0;
  const vig = Math.min(0.88, Math.max(0, st.vignette + flickerOffset));

  let flash = 0;
  for (const ff of flashFrames) {
    const d = frame - ff;
    if (d >= 0 && d < 5) flash = Math.max(flash, [1, 0.76, 0.46, 0.2, 0.08][d]);
  }

  const noiseSvg = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='200' height='200'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='2'/%3E%3C/filter%3E%3Crect width='200' height='200' filter='url(%23n)' opacity='0.55'/%3E%3C/svg%3E")`;

  return (
    <AbsoluteFill style={{ pointerEvents: "none", zIndex: 80 }}>
      {/* Tint suasana berinterpolasi mulus */}
      <AbsoluteFill
        style={{
          backgroundColor: `rgba(${st.rgb[0]}, ${st.rgb[1]}, ${st.rgb[2]}, ${st.tintAlpha.toFixed(3)})`,
        }}
      />

      {/* Kabut lantai mengalir (MistFloor) untuk suasana dramatis / misteri / fantasi / malam */}
      {st.mistAlpha > 0.01 && (
        <div
          style={{
            position: "absolute",
            left: -160 + Math.sin(frame / 65) * 90,
            right: -160,
            bottom: -40,
            height: "34%",
            opacity: st.mistAlpha,
            background: "linear-gradient(0deg, rgba(215,228,245,0.55) 0%, rgba(190,210,235,0.18) 52%, rgba(0,0,0,0) 100%)",
            filter: "blur(18px)",
          }}
        />
      )}

      {/* Partikel spesifik per jenis mood */}
      {Array.from({ length: st.particleCount }).map((_, i) => {
        const seed = (i * 73 + 19) % 100;
        if (st.particleKind === "rain") {
          const rx = (seed + ((frame * 0.9 + i * 11) % 100)) % 100;
          const ry = ((frame * (4.2 + (i % 3) * 0.9) + i * 37) % 120) - 10;
          return (
            <div
              key={i}
              style={{
                position: "absolute",
                left: `${rx}%`,
                top: `${ry}%`,
                width: 2,
                height: 28 + (i % 4) * 10,
                backgroundColor: st.particleColor,
                transform: "rotate(14deg)",
                borderRadius: 2,
              }}
            />
          );
        }

        if (st.particleKind === "sparks") {
          const sx = (seed - ((frame * 1.4 + i * 13) % 110) + 110) % 110;
          const sy = (105 - ((frame * (1.8 + (i % 4) * 0.5) + i * 29) % 115) + 115) % 115;
          return (
            <div
              key={i}
              style={{
                position: "absolute",
                left: `${sx}%`,
                top: `${sy}%`,
                width: 3,
                height: 12 + (i % 3) * 5,
                backgroundColor: st.particleColor,
                transform: "rotate(-28deg)",
                borderRadius: 3,
                filter: "blur(0.5px)",
              }}
            />
          );
        }

        const speed = st.particleKind === "bokeh" ? 0.18 : 0.32 + (i % 4) * 0.18;
        const x = (seed + Math.sin(frame / (42 + (i % 5) * 6) + i) * 5) % 100;
        const y = (105 - ((frame * speed + i * 31) % 115) + 115) % 115 - 8;
        const baseSize = st.particleKind === "bokeh" ? 18 + (i % 5) * 10 : 4 + (i % 5) * 2.4;
        const pulse = st.particleKind === "fireflies" ? 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(frame / 10 + i * 2.1)) : 1;

        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: `${x}%`,
              top: `${y}%`,
              width: baseSize,
              height: baseSize,
              borderRadius: "50%",
              backgroundColor: st.particleColor,
              opacity: pulse,
              boxShadow: st.particleKind === "fireflies" ? `0 0 ${baseSize * 2}px ${st.particleColor}` : undefined,
              filter: st.particleKind === "bokeh" ? "blur(4px)" : "blur(0.8px)",
            }}
          />
        );
      })}

      {/* Spotlight + Vignette teater */}
      <AbsoluteFill
        style={{
          background: `radial-gradient(circle at ${st.spotX.toFixed(1)}% ${st.spotY.toFixed(1)}%, rgba(255,250,235,${(st.spotlight * 0.17).toFixed(3)}) 0%, rgba(0,0,0,0) 44%, rgba(0,0,0,${vig.toFixed(3)}) 100%)`,
        }}
      />

      {/* Film grain halus agar ilustrasi menyatu sinematik */}
      {grain && (
        <AbsoluteFill
          style={{
            backgroundImage: noiseSvg,
            backgroundSize: "200px",
            backgroundPosition: `${(frame * 13) % 200}px ${(frame * 19) % 200}px`,
            opacity: 0.055,
            mixBlendMode: "overlay",
          }}
        />
      )}

      {/* Kilat putih */}
      {flash > 0 && <AbsoluteFill style={{ backgroundColor: "#ffffff", opacity: flash }} />}
    </AbsoluteFill>
  );
};
