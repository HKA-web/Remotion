import React from "react";
import {
  AbsoluteFill,
  interpolate,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { theme } from "../theme";

export interface CameraKeyframe {
  frame: number;
  x: number; // offset panggung (px, 0 = tengah)
  y: number; // offset vertikal (px)
  zoom: number; // skala kamera (1 = normal, >1 = close-up, <1 = wide)
  rotate?: number; // kemiringan halus (deg)
}

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

export function sampleCamera(
  frame: number,
  keyframes: CameraKeyframe[]
): { x: number; y: number; zoom: number; rotate: number } {
  if (keyframes.length === 0) return { x: 0, y: 0, zoom: 1, rotate: 0 };
  if (frame <= keyframes[0].frame) {
    const k = keyframes[0];
    return { x: k.x, y: k.y, zoom: k.zoom, rotate: k.rotate ?? 0 };
  }
  const last = keyframes[keyframes.length - 1];
  if (frame >= last.frame) {
    return { x: last.x, y: last.y, zoom: last.zoom, rotate: last.rotate ?? 0 };
  }
  for (let i = 0; i < keyframes.length - 1; i++) {
    const a = keyframes[i];
    const b = keyframes[i + 1];
    if (frame >= a.frame && frame <= b.frame) {
      const span = Math.max(1, b.frame - a.frame);
      const t = easeInOutCubic((frame - a.frame) / span);
      return {
        x: a.x + (b.x - a.x) * t,
        y: a.y + (b.y - a.y) * t,
        zoom: a.zoom + (b.zoom - a.zoom) * t,
        rotate: (a.rotate ?? 0) + ((b.rotate ?? 0) - (a.rotate ?? 0)) * t,
      };
    }
  }
  return { x: last.x, y: last.y, zoom: last.zoom, rotate: last.rotate ?? 0 };
}

// Panggung kamera 2.5D kontinu (pan, push-in, pull-back, tilt)
export const CameraStage: React.FC<{
  keyframes: CameraKeyframe[];
  stageWidth?: number;
  stageHeight?: number;
  children: React.ReactNode;
}> = ({ keyframes, stageWidth = 2400, stageHeight = 1400, children }) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const cam = sampleCamera(frame, keyframes);

  // Micro breathing kamera agar terasa seperti handheld/dolly sinematik
  const driftX = Math.sin(frame / 42) * 3;
  const driftY = Math.cos(frame / 55) * 2.5;

  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <div
        style={{
          position: "absolute",
          width: stageWidth,
          height: stageHeight,
          left: width / 2 - stageWidth / 2,
          top: height / 2 - stageHeight / 2,
          transformOrigin: "50% 50%",
          transform: `translate(${-cam.x + driftX}px, ${-cam.y + driftY}px) scale(${cam.zoom}) rotate(${cam.rotate}deg)`,
        }}
      >
        {children}
      </div>
    </AbsoluteFill>
  );
};

// Lapis dinding latar bertekstur + garis skala (gaya Noir / Lineup Wall)
export const NoirWall: React.FC<{
  baseColor?: string;
  glowColor?: string;
  showHeightLines?: boolean;
  cameraX?: number;
}> = ({
  baseColor = "#3A0505",
  glowColor = "#9E1010",
  showHeightLines = true,
  cameraX = 0,
}) => {
  const frame = useCurrentFrame();
  const pulse = 0.72 + Math.sin(frame / 38) * 0.08;
  const marks = ["7'0\"", "6'6\"", "6'0\"", "5'6\"", "5'0\"", "4'6\"", "4'0\"", "3'6\"", "3'0\""];

  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(ellipse at ${50 - cameraX * 0.015}% 44%, ${glowColor} 0%, ${baseColor} 48%, #070304 100%)`,
        opacity: pulse,
        transform: `translateX(${cameraX * 0.18}px)`,
      }}
    >
      {showHeightLines && (
        <div
          style={{
            position: "absolute",
            inset: "18% 8% 24% 8%",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
          }}
        >
          {marks.map((label, i) => (
            <div
              key={i}
              style={{
                width: "100%",
                borderTop: "1.5px solid rgba(10, 0, 0, 0.55)",
                display: "flex",
                justifyContent: "space-between",
                paddingTop: 2,
                fontFamily: theme.fonts.mono,
                fontSize: 16,
                color: "rgba(15, 0, 0, 0.72)",
                fontWeight: 700,
              }}
            >
              <span>{label}</span>
              <span>{label}</span>
            </div>
          ))}
        </div>
      )}
    </AbsoluteFill>
  );
};

// Aktor cut-out / siluet dengan bayangan jatuh ke dinding belakang & gerak hidup
export const ParallaxActor: React.FC<{
  x: number; // posisi horizontal di panggung
  y: number; // posisi vertikal dasar (bottom offset)
  width: number;
  depth?: number; // 0.8 (jauh) .. 1.3 (dekat)
  cameraX?: number;
  enterFrame?: number;
  walkDistance?: number; // geser masuk/berjalan (px)
  swayIntensity?: number;
  shadowOffsetX?: number;
  shadowOffsetY?: number;
  children: React.ReactNode;
}> = ({
  x,
  y,
  width,
  depth = 1,
  cameraX = 0,
  enterFrame = 0,
  walkDistance = 0,
  swayIntensity = 1.4,
  shadowOffsetX = -28,
  shadowOffsetY = -26,
  children,
}) => {
  const frame = useCurrentFrame();
  const local = Math.max(0, frame - enterFrame);

  // Gerak masuk/berjalan halus + ayunan langkah
  const walkProgress = interpolate(local, [0, 36], [0, 1], {
    easing: theme.ease.out,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const walkX = interpolate(walkProgress, [0, 1], [walkDistance, 0]);
  const walkBob =
    walkDistance !== 0 && walkProgress < 0.98
      ? Math.abs(Math.sin(local * 0.45)) * -8
      : 0;

  // Napas / goyangan hidup terus-menerus
  const breatheY = Math.sin((frame + x) / 26) * 3.5;
  const swayDeg = Math.sin((frame + x) / 34) * swayIntensity;
  const parallaxShift = -cameraX * (depth - 1) * 0.35;

  const actorOpacity = interpolate(local, [0, 10], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <>
      {/* Bayangan jatuh di dinding belakang (bergerak dengan parallax berbeda) */}
      <div
        style={{
          position: "absolute",
          left: x + walkX + shadowOffsetX - cameraX * 0.08,
          bottom: y - shadowOffsetY,
          width,
          opacity: actorOpacity * 0.45,
          filter: "brightness(0) blur(7px)",
          transformOrigin: "50% 100%",
          transform: `scale(${depth * 1.04}) rotate(${swayDeg * 0.7}deg)`,
          pointerEvents: "none",
        }}
      >
        {children}
      </div>

      {/* Objek / siluet utama */}
      <div
        style={{
          position: "absolute",
          left: x + walkX + parallaxShift,
          bottom: y + walkBob + breatheY,
          width,
          opacity: actorOpacity,
          transformOrigin: "50% 100%",
          transform: `scale(${depth}) rotate(${swayDeg}deg)`,
        }}
      >
        {children}
      </div>
    </>
  );
};

// Lapis kabut lantai bergerak (foreground mist)
export const MistFloor: React.FC<{
  color?: string;
  height?: number;
  cameraX?: number;
}> = ({ color = "#7A0C0C", height = 340, cameraX = 0 }) => {
  const frame = useCurrentFrame();
  const flow1 = Math.sin(frame / 36) * 85 - cameraX * 0.45;
  const flow2 = Math.cos(frame / 48) * 110 - cameraX * 0.6;

  return (
    <AbsoluteFill style={{ pointerEvents: "none", overflow: "hidden" }}>
      <div
        style={{
          position: "absolute",
          left: -400 + flow1,
          right: -400,
          bottom: -90,
          height,
          filter: "blur(45px)",
          opacity: 0.75,
          background: `radial-gradient(ellipse at 35% 75%, ${color}, transparent 68%), radial-gradient(ellipse at 72% 80%, #1F0202, transparent 70%)`,
        }}
      />
      <div
        style={{
          position: "absolute",
          left: -500 + flow2,
          right: -500,
          bottom: -120,
          height: height * 0.85,
          filter: "blur(55px)",
          opacity: 0.65,
          background: `radial-gradient(ellipse at 50% 80%, ${color}CC, transparent 70%)`,
        }}
      />
    </AbsoluteFill>
  );
};
