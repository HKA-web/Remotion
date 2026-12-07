import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { theme } from "../theme";

// Layer 1 — latar gelap bergerak dengan kabut & sorot redup (tidak pernah polos diam)
export const BgAtmosphere: React.FC<{
  mode?: "crimson" | "mist";
}> = ({ mode = "crimson" }) => {
  const frame = useCurrentFrame();
  const driftX = Math.sin(frame / 75) * 70;
  const driftY = Math.cos(frame / 95) * 45;
  const pulse = 0.22 + Math.sin(frame / 45) * 0.06;
  const accent = mode === "mist" ? theme.colors.mist : theme.colors.crimson;

  return (
    <AbsoluteFill style={{ background: theme.colors.bg, overflow: "hidden" }}>
      <div
        style={{
          position: "absolute",
          width: 1500,
          height: 1500,
          borderRadius: "50%",
          top: -600 + driftY,
          left: -400 + driftX,
          filter: "blur(90px)",
          opacity: pulse,
          background: `radial-gradient(circle, ${accent}, transparent 65%)`,
        }}
      />
      <div
        style={{
          position: "absolute",
          width: 1200,
          height: 1200,
          borderRadius: "50%",
          bottom: -550 - driftY,
          right: -320 - driftX,
          filter: "blur(110px)",
          opacity: 0.16,
          background: `radial-gradient(circle, ${theme.colors.mist}, transparent 65%)`,
        }}
      />
    </AbsoluteFill>
  );
};

// Layer 1b — partikel debu/abu mengambang deterministik di kegelapan
export const DustMotes: React.FC<{ count?: number }> = ({ count = 22 }) => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ pointerEvents: "none", overflow: "hidden" }}>
      {Array.from({ length: count }).map((_, i) => {
        const seedX = ((i * 193) % 100) / 100;
        const seedY = ((i * 317) % 100) / 100;
        const speed = 0.25 + (i % 5) * 0.12;
        const size = 2 + (i % 4) * 1.3;
        const x = (seedX * 100 + Math.sin(frame / (50 + i * 3)) * 3.5) % 100;
        const y = (seedY * 100 - ((frame * speed) / 10) % 100 + 100) % 100;
        const opacity = 0.14 + Math.sin(frame / (25 + i * 2)) * 0.1;

        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: `${x}%`,
              top: `${y}%`,
              width: size,
              height: size,
              borderRadius: "50%",
              backgroundColor: theme.colors.text,
              opacity: Math.max(0.04, opacity),
              filter: size > 4 ? "blur(1px)" : undefined,
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};

// Layer 4 — color grade dingin/gelap di atas konten
export const Grade: React.FC = () => (
  <AbsoluteFill style={{ pointerEvents: "none" }}>
    <AbsoluteFill
      style={{
        backgroundColor: "#141A24",
        mixBlendMode: "soft-light",
        opacity: 0.26,
      }}
    />
    <AbsoluteFill
      style={{
        background:
          "linear-gradient(180deg, rgba(0,0,0,0.45) 0%, transparent 25%, transparent 75%, rgba(0,0,0,0.55) 100%)",
      }}
    />
  </AbsoluteFill>
);

// Layer 5a — film grain bergerak setiap frame
export const Grain: React.FC = () => {
  const frame = useCurrentFrame();
  const noise = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='220' height='220'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.88' numOctaves='2'/%3E%3C/filter%3E%3Crect width='220' height='220' filter='url(%23n)' opacity='0.6'/%3E%3C/svg%3E")`;
  return (
    <AbsoluteFill
      style={{
        pointerEvents: "none",
        backgroundImage: noise,
        backgroundSize: "220px",
        backgroundPosition: `${(frame * 11) % 220}px ${(frame * 17) % 220}px`,
        opacity: 0.08,
        mixBlendMode: "overlay",
      }}
    />
  );
};

// Layer 5b — vignette gelap bernapas pelan di paling atas
export const Vignette: React.FC = () => {
  const frame = useCurrentFrame();
  const edge = 0.68 + Math.sin(frame / 40) * 0.07;
  return (
    <AbsoluteFill
      style={{
        pointerEvents: "none",
        background: `radial-gradient(ellipse at center, transparent 42%, rgba(0,0,0,${edge}) 100%)`,
      }}
    />
  );
};

// Pembungkus 5-Layer Stack standar untuk setiap komposisi horor
export const HororCanvas: React.FC<{
  mode?: "crimson" | "mist";
  children: React.ReactNode;
}> = ({ mode = "crimson", children }) => (
  <AbsoluteFill>
    <BgAtmosphere mode={mode} />
    <DustMotes />
    {children}
    <Grade />
    <Grain />
    <Vignette />
  </AbsoluteFill>
);
