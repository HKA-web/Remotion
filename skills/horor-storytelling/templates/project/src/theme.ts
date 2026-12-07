// theme.ts — satu sumber kebenaran untuk palet horor, tipografi, dan kurva easing.
import { Easing } from "remotion";

export const theme = {
  colors: {
    bg: "#070709",
    bgAlt: "#0D0F13",
    crimson: "#B91C1C",
    crimsonGlow: "rgba(185, 28, 28, 0.45)",
    mist: "#4F7766",
    mistGlow: "rgba(79, 119, 102, 0.25)",
    text: "#EAE6DF",
    textDim: "#8E9299",
    line: "rgba(234, 230, 223, 0.16)",
  },
  fonts: {
    display: "Cinzel",
    body: "Inter",
    mono: "JetBrains Mono",
  },
  ease: {
    out: Easing.bezier(0.16, 1, 0.3, 1),
    inOut: Easing.bezier(0.76, 0, 0.24, 1),
    in: Easing.bezier(0.7, 0, 0.84, 0),
  },
  // Tanpa spring memantul (bouncy) — hanya gerak berat dan terkendali
  spring: {
    heavy: { damping: 24, stiffness: 75, mass: 1.3 },
    steady: { damping: 22, stiffness: 120, mass: 0.9 },
  },
} as const;
