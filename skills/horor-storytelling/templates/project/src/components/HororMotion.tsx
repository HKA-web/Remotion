import React from "react";
import {
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { theme } from "../theme";

// Masuk dari bayangan: opacity + geser vertikal + blur-ke-tajam (bukan fade polos)
export const ShadowEntrance: React.FC<{
  delay?: number;
  distance?: number;
  children: React.ReactNode;
  style?: React.CSSProperties;
}> = ({ delay = 0, distance = 28, children, style }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame: frame - delay, fps, config: theme.spring.heavy });
  const blur = interpolate(p, [0, 1], [6, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  return (
    <div
      style={{
        opacity: p,
        filter: blur > 0.1 ? `blur(${blur}px)` : undefined,
        transform: `translateY(${interpolate(p, [0, 1], [distance, 0])}px) scale(${interpolate(p, [0, 1], [0.97, 1])})`,
        ...style,
      }}
    >
      {children}
    </div>
  );
};

// Tipografi kinetik horor kata per kata dengan stagger & sorotan merah darah
export const CreepWordReveal: React.FC<{
  text: string;
  delay?: number;
  per?: number;
  heroWord?: string;
  align?: "center" | "flex-start";
  style?: React.CSSProperties;
}> = ({
  text,
  delay = 0,
  per = 4,
  heroWord,
  align = "center",
  style,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  return (
    <div
      style={{
        display: "flex",
        flexWrap: "wrap",
        gap: "0.28em",
        justifyContent: align,
        ...style,
      }}
    >
      {text.split(" ").map((word, i) => {
        const p = spring({
          frame: frame - delay - i * per,
          fps,
          config: theme.spring.steady,
        });
        const cleanWord = word.replace(/[.,!?;:—"']/g, "").toLowerCase();
        const isHero =
          heroWord !== undefined && cleanWord === heroWord.toLowerCase();

        return (
          <span
            key={i}
            style={{
              display: "inline-block",
              opacity: p,
              transform: `translateY(${interpolate(p, [0, 1], [22, 0])}px)`,
              color: isHero ? theme.colors.crimson : undefined,
              textShadow: isHero
                ? `0 0 36px ${theme.colors.crimsonGlow}`
                : undefined,
            }}
          >
            {word}
          </span>
        );
      })}
    </div>
  );
};

// Gerak kamera lambat untuk gambar/aset agar tidak pernah statis
export const SlowKenBurns: React.FC<{
  duration: number;
  fromScale?: number;
  toScale?: number;
  panX?: number;
  children: React.ReactNode;
  style?: React.CSSProperties;
}> = ({
  duration,
  fromScale = 1,
  toScale = 1.07,
  panX = 18,
  children,
  style,
}) => {
  const frame = useCurrentFrame();
  const scale = interpolate(frame, [0, duration], [fromScale, toScale], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const tx = interpolate(frame, [0, duration], [-panX / 2, panX / 2], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        transform: `scale(${scale}) translateX(${tx}px)`,
        ...style,
      }}
    >
      {children}
    </div>
  );
};

// Getaran mikro deterministik untuk momen klimaks/ketukan horor
export const MicroShake: React.FC<{
  startFrame: number;
  durationFrames?: number;
  intensity?: number;
  children: React.ReactNode;
}> = ({ startFrame, durationFrames = 14, intensity = 5, children }) => {
  const frame = useCurrentFrame();
  const local = frame - startFrame;
  const active = local >= 0 && local < durationFrames;
  const decay = active ? 1 - local / durationFrames : 0;
  const dx = active ? Math.sin(local * 2.7) * intensity * decay : 0;
  const dy = active ? Math.cos(local * 3.4) * intensity * decay : 0;

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        transform: `translate(${dx}px, ${dy}px)`,
      }}
    >
      {children}
    </div>
  );
};

// Kedipan lampu redup deterministik
export const FlickerBox: React.FC<{
  children: React.ReactNode;
  style?: React.CSSProperties;
}> = ({ children, style }) => {
  const frame = useCurrentFrame();
  const dip = frame % 73 === 0 || frame % 75 === 0 ? 0.45 : 1;
  return <div style={{ opacity: dip, ...style }}>{children}</div>;
};

// Garis pembatas horor yang tergambar bertahap
export const DrawLine: React.FC<{
  width?: number | string;
  delay?: number;
  color?: string;
}> = ({ width = 260, delay = 0, color = theme.colors.crimson }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame: frame - delay, fps, config: theme.spring.heavy });
  return (
    <div
      style={{
        width,
        height: 2,
        background: color,
        transformOrigin: "left center",
        transform: `scaleX(${p})`,
        boxShadow: `0 0 18px ${theme.colors.crimsonGlow}`,
      }}
    />
  );
};

// Penutup scene: meredup ke gelap (dip-to-black)
export const HororSceneExit: React.FC<{
  duration: number;
  children: React.ReactNode;
}> = ({ duration, children }) => {
  const frame = useCurrentFrame();
  const opacity = interpolate(frame, [duration - 14, duration - 1], [1, 0], {
    easing: theme.ease.in,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  return (
    <div style={{ width: "100%", height: "100%", opacity }}>{children}</div>
  );
};
