import React, { createContext, useContext } from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";

export interface CameraKeyframe {
  frame: number;
  x: number;       // geser horizontal target kamera (px, + = kamera lihat ke kanan)
  y: number;       // geser vertikal target kamera (px, + = kamera lihat ke bawah)
  zoom: number;    // 1.0 = framing penuh, >1.0 = push-in close-up
  rotate?: number; // miring halus (derajat)
  cut?: boolean;   // true = potong langsung tanpa pan dari keyframe sebelumnya
}

interface CameraState {
  x: number;
  y: number;
  zoom: number;
  rotate: number;
}

const CameraContext = createContext<CameraState>({ x: 0, y: 0, zoom: 1, rotate: 0 });
export const useCameraState = () => useContext(CameraContext);

const easeInOutCubic = (t: number) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

export function sampleCamera(frame: number, keyframes: CameraKeyframe[]): CameraState {
  if (keyframes.length === 0) return { x: 0, y: 0, zoom: 1, rotate: 0 };
  if (frame <= keyframes[0].frame) {
    const k = keyframes[0];
    return { x: k.x, y: k.y, zoom: k.zoom, rotate: k.rotate ?? 0 };
  }
  for (let i = 0; i < keyframes.length - 1; i++) {
    const a = keyframes[i];
    const b = keyframes[i + 1];
    if (frame >= a.frame && frame < b.frame) {
      if (b.cut) {
        return { x: a.x, y: a.y, zoom: a.zoom, rotate: a.rotate ?? 0 };
      }
      const t = easeInOutCubic((frame - a.frame) / Math.max(1, b.frame - a.frame));
      return {
        x: a.x + (b.x - a.x) * t,
        y: a.y + (b.y - a.y) * t,
        zoom: a.zoom + (b.zoom - a.zoom) * t,
        rotate: (a.rotate ?? 0) + ((b.rotate ?? 0) - (a.rotate ?? 0)) * t,
      };
    }
  }
  const last = keyframes[keyframes.length - 1];
  return { x: last.x, y: last.y, zoom: last.zoom, rotate: last.rotate ?? 0 };
}

/**
 * Lapisan Parallax 2.5D di dalam CameraStage.
 * - depth = -0.35 : latar sangat jauh (bergerak lebih lambat dari panggung utama)
 * - depth =  0.00 : bidang panggung utama (tempat aktor berdiri)
 * - depth = +0.30 : properti foreground dekat lensa (meja depan, semak, tirai tepi)
 */
export const ParallaxLayer: React.FC<{
  depth?: number;
  zIndex?: number;
  blurPx?: number;
  children: React.ReactNode;
}> = ({ depth = 0, zIndex = 1, blurPx = 0, children }) => {
  const cam = useCameraState();
  const px = -cam.x * depth;
  const py = -cam.y * depth * 0.7;
  return (
    <AbsoluteFill
      style={{
        zIndex,
        transform: `translate(${px}px, ${py}px)`,
        filter: blurPx > 0 ? `blur(${blurPx}px)` : undefined,
        pointerEvents: "none",
      }}
    >
      {children}
    </AbsoluteFill>
  );
};

/**
 * Panggung Kamera 2.5D dengan Auto-Overscan & Edge-Clamp supaya TIDAK PERNAH bocor tepi hitam
 * meskipun kamera melakukan pan, micro-breathing, tilt, atau impact shake.
 */
export const CameraStage: React.FC<{
  keyframes: CameraKeyframe[];
  shakeFrames?: number[];
  stageWidth?: number;
  stageHeight?: number;
  children: React.ReactNode;
}> = ({ keyframes, shakeFrames = [], stageWidth, stageHeight, children }) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();

  // Default overscan 24% lebih besar dari viewport agar ruang pan lega tanpa border hitam
  const sw = stageWidth ?? Math.round(width * 1.24);
  const sh = stageHeight ?? Math.round(height * 1.24);
  const cam = sampleCamera(frame, keyframes);

  const driftX = 0;
  const driftY = 0;

  let shakeX = 0;
  let shakeY = 0;
  for (const sf of shakeFrames) {
    const d = frame - sf;
    if (d >= 0 && d < 9) {
      const amp = 16 * Math.pow(1 - d / 9, 1.5);
      shakeX += (d % 2 === 0 ? 1 : -1) * amp;
      shakeY += (d % 3 === 0 ? -0.65 : 0.65) * amp;
    }
  }

  // Pastikan zoom minimal selalu menutup viewport (+ margin rotasi)
  const rotRad = (Math.abs(cam.rotate) * Math.PI) / 180;
  const rotMargin = 1 + Math.sin(rotRad) * 0.08;
  const minZoom = Math.max(width / sw, height / sh) * rotMargin * 1.01;
  const safeZoom = Math.max(minZoom, cam.zoom);

  // Clamp geseran kamera agar tepi panggung tidak pernah masuk ke area layar
  const maxOffsetX = Math.max(0, (sw * safeZoom - width) / 2 - 4);
  const maxOffsetY = Math.max(0, (sh * safeZoom - height) / 2 - 4);
  const rawTx = -cam.x * safeZoom + driftX + shakeX;
  const rawTy = -cam.y * safeZoom + driftY + shakeY;
  const clampedTx = Math.max(-maxOffsetX, Math.min(maxOffsetX, rawTx));
  const clampedTy = Math.max(-maxOffsetY, Math.min(maxOffsetY, rawTy));

  return (
    <CameraContext.Provider value={{ ...cam, zoom: safeZoom }}>
      <AbsoluteFill style={{ overflow: "hidden", backgroundColor: "#10131c" }}>
        <div
          style={{
            position: "absolute",
            width: sw,
            height: sh,
            left: width / 2 - sw / 2,
            top: height / 2 - sh / 2,
            transformOrigin: "50% 50%",
            transform: `translate(${clampedTx}px, ${clampedTy}px) scale(${safeZoom}) rotate(${cam.rotate}deg)`,
          }}
        >
          {children}
        </div>
      </AbsoluteFill>
    </CameraContext.Provider>
  );
};
