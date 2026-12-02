import React from "react";
import {
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { theme } from "../theme";

// Premium entrance: opacity + translateY + scale
export const Entrance: React.FC<{
  delay?: number;
  children: React.ReactNode;
  style?: React.CSSProperties;
}> = ({ delay = 0, children, style }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame: frame - delay, fps, config: theme.spring.smooth });
  return (
    <div
      style={{
        opacity: p,
        transform: `translateY(${interpolate(p, [0, 1], [38, 0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })}px) scale(${interpolate(p, [0, 1], [0.94, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })})`,
        ...style,
      }}
    >
      {children}
    </div>
  );
};

// Word-by-word reveal with optional single hero word
export const WordReveal: React.FC<{
  text: string;
  delay?: number;
  per?: number;
  heroWord?: string;
  heroColor?: string;
  style?: React.CSSProperties;
}> = ({
  text,
  delay = 0,
  per = 3,
  heroWord,
  heroColor = theme.colors.primary,
  style,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <div
      style={{
        display: "flex",
        flexWrap: "wrap",
        columnGap: 20,
        rowGap: 10,
        justifyContent: "center",
        ...style,
      }}
    >
      {text.split(" ").map((word, i) => {
        const p = spring({
          frame: frame - delay - i * per,
          fps,
          config: theme.spring.snappy,
        });
        const isHero = heroWord !== undefined && word === heroWord;
        return (
          <span
            key={i}
            style={{
              display: "inline-block",
              opacity: p,
              transform: `translateY(${interpolate(p, [0, 1], [30, 0], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
              })}px) scale(${interpolate(p, [0, 1], [0.92, 1], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
              })})`,
              color: isHero ? heroColor : undefined,
              textShadow: isHero
                ? `0 0 50px ${heroColor}66, 0 0 110px ${heroColor}33`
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

// Scene exit wrapper (~10 frames, faster than entrance)
export const SceneExit: React.FC<{
  duration: number;
  children: React.ReactNode;
}> = ({ duration, children }) => {
  const frame = useCurrentFrame();
  const exitY = interpolate(frame, [duration - 12, duration - 2], [0, -38], {
    easing: theme.ease.in,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const exitO = interpolate(frame, [duration - 12, duration - 2], [1, 0], {
    easing: theme.ease.in,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        opacity: exitO,
        transform: `translateY(${exitY}px)`,
      }}
    >
      {children}
    </div>
  );
};

// Blueprint card with optional hero glow (max 1 glowing element per frame)
export const Card: React.FC<{
  children: React.ReactNode;
  heroGlowColor?: string;
  borderColor?: string;
  style?: React.CSSProperties;
}> = ({ children, heroGlowColor, borderColor, style }) => (
  <div
    style={{
      background: theme.colors.surface,
      border: `1.5px solid ${borderColor ?? heroGlowColor ?? theme.colors.surfaceBorder}`,
      borderRadius: 28,
      padding: "28px 32px",
      boxShadow: heroGlowColor
        ? `0 24px 60px ${theme.colors.shadow}, 0 0 48px ${heroGlowColor}33`
        : `0 20px 50px ${theme.colors.shadow}`,
      backdropFilter: "blur(16px)",
      ...style,
    }}
  >
    {children}
  </div>
);

// Animated counter with tabular-nums
export const Counter: React.FC<{
  from?: number;
  to: number;
  start?: number;
  dur?: number;
  suffix?: string;
  prefix?: string;
  style?: React.CSSProperties;
}> = ({ from = 0, to, start = 0, dur = 35, suffix = "", prefix = "", style }) => {
  const frame = useCurrentFrame();
  const v = interpolate(frame, [start, start + dur], [from, to], {
    easing: theme.ease.out,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  return (
    <span style={{ fontVariantNumeric: "tabular-nums", ...style }}>
      {prefix}
      {Math.round(v)}
      {suffix}
    </span>
  );
};

// Camera impact shake (short decay)
export const useImpactShake = (hitFrame: number, amp = 8): { x: number; y: number } => {
  const frame = useCurrentFrame();
  const dt = frame - hitFrame;
  if (dt < 0 || dt > 12) return { x: 0, y: 0 };
  const decay = Math.exp(-dt * 0.35);
  return {
    x: Math.sin(dt * 2.7) * amp * decay,
    y: Math.cos(dt * 3.1) * amp * 0.6 * decay,
  };
};

// Reusable safe-zone container (middle ~75% vertically for 9:16)
export const SafeFrame: React.FC<{
  children: React.ReactNode;
  style?: React.CSSProperties;
}> = ({ children, style }) => (
  <div
    style={{
      position: "absolute",
      top: 210,
      bottom: 220,
      left: 64,
      right: 64,
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      justifyContent: "center",
      ...style,
    }}
  >
    {children}
  </div>
);
