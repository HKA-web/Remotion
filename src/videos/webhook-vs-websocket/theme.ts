import { Easing } from "remotion";
import { loadFont as loadSpaceGrotesk } from "@remotion/google-fonts/SpaceGrotesk";
import { loadFont as loadInter } from "@remotion/google-fonts/Inter";
import { loadFont as loadJetBrainsMono } from "@remotion/google-fonts/JetBrainsMono";

const spaceGrotesk = loadSpaceGrotesk("normal", {
  weights: ["600", "700"],
  subsets: ["latin"],
});
const inter = loadInter("normal", {
  weights: ["400", "500", "600"],
  subsets: ["latin"],
});
const jetBrainsMono = loadJetBrainsMono("normal", {
  weights: ["500", "700"],
  subsets: ["latin"],
});

export const theme = {
  colors: {
    bg: "#070B14",
    bgAlt: "#0E1525",
    surface: "rgba(15, 23, 42, 0.78)",
    surfaceBorder: "rgba(148, 163, 184, 0.18)",
    webhook: "#F97316", // Neon Orange
    websocket: "#38BDF8", // Neon Cyan-Blue
    primary: "#38BDF8",
    accent: "#F97316",
    success: "#22C55E",
    danger: "#EF4444",
    text: "#F8FAFC",
    textDim: "#94A3B8",
    shadow: "rgba(0, 0, 0, 0.65)",
  },
  fonts: {
    display: spaceGrotesk.fontFamily,
    body: inter.fontFamily,
    mono: jetBrainsMono.fontFamily,
  },
  ease: {
    out: Easing.bezier(0.16, 1, 0.3, 1),
    inOut: Easing.bezier(0.83, 0, 0.17, 1),
    in: Easing.bezier(0.7, 0, 0.84, 0),
  },
  spring: {
    snappy: { damping: 14, stiffness: 165, mass: 0.6 },
    smooth: { damping: 20, stiffness: 95, mass: 1 },
    bouncy: { damping: 11, stiffness: 175, mass: 0.7 },
  },
  bpm: 120,
} as const;
