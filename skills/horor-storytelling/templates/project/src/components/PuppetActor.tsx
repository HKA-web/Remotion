import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { theme } from "../theme";

export type PuppetVariant =
  | "tall_suit"
  | "masked_woman"
  | "heavy_man"
  | "cap_teen"
  | "elder_bag";

export type PuppetIdleAction = "breathe" | "head_turn" | "hand_raise" | "look_around";

interface PuppetPose {
  leftLegDeg: number;
  leftKneeDeg: number;
  rightLegDeg: number;
  rightKneeDeg: number;
  leftArmDeg: number;
  leftElbowDeg: number;
  rightArmDeg: number;
  rightElbowDeg: number;
  torsoLeanDeg: number;
  headTiltDeg: number;
  headShiftX: number;
  bobY: number;
  propSwingDeg: number;
  breatheScaleY: number;
}

function computePose(
  frame: number,
  walkStart: number,
  walkEnd: number,
  idleAction: PuppetIdleAction,
  seed: number
): PuppetPose {
  const isWalking = frame >= walkStart && frame <= walkEnd;
  const stridePhase = (frame - walkStart) * 0.24;

  // Faktor blend halus dari jalan ke berhenti (10 frame ease-out)
  const walkBlend =
    walkEnd <= walkStart
      ? 0
      : interpolate(frame, [walkStart, walkStart + 6, walkEnd - 8, walkEnd], [0, 1, 1, 0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });

  // Siklus jalan nyata (kaki & tangan berlawanan fase)
  const strideSin = Math.sin(stridePhase);
  const strideCos = Math.cos(stridePhase);

  const walkLeftLeg = strideSin * 26;
  const walkRightLeg = -strideSin * 26;
  const walkLeftKnee = Math.max(0, -strideCos) * 28;
  const walkRightKnee = Math.max(0, strideCos) * 28;
  const walkLeftArm = -strideSin * 20;
  const walkRightArm = strideSin * 20;
  const walkBob = -Math.abs(strideSin) * 10;

  // Gerak hidup saat diam (napas, menoleh, angkat tangan)
  const tIdle = (frame + seed * 17) / 28;
  const breatheScaleY = 1 + Math.sin(tIdle) * 0.015;
  let idleHeadTilt = Math.sin(tIdle * 0.7) * 2.5;
  let idleHeadShiftX = 0;
  let idleRightArm = Math.sin(tIdle * 0.8) * 3;
  let idleRightElbow = -6;
  let idleLeftArm = -Math.sin(tIdle * 0.8) * 2.5;

  if (!isWalking && frame > walkEnd) {
    const afterStop = frame - walkEnd;
    if (idleAction === "head_turn") {
      const turn = interpolate(afterStop, [8, 34, 70, 95], [0, 1, 1, -0.4], {
        easing: theme.ease.inOut,
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      });
      idleHeadTilt = turn * 8;
      idleHeadShiftX = turn * 6;
    } else if (idleAction === "hand_raise") {
      const raise = interpolate(afterStop, [10, 40], [0, 1], {
        easing: theme.ease.out,
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      });
      idleRightArm = -raise * 48 + Math.sin(tIdle) * 3;
      idleRightElbow = -raise * 55;
    } else if (idleAction === "look_around") {
      idleHeadTilt = Math.sin(afterStop / 18) * 7;
      idleHeadShiftX = Math.sin(afterStop / 22) * 5;
    }
  }

  return {
    leftLegDeg: walkLeftLeg * walkBlend,
    leftKneeDeg: walkLeftKnee * walkBlend,
    rightLegDeg: walkRightLeg * walkBlend,
    rightKneeDeg: walkRightKnee * walkBlend,
    leftArmDeg: walkLeftArm * walkBlend + idleLeftArm * (1 - walkBlend),
    leftElbowDeg: (-10 - Math.max(0, strideSin) * 14) * walkBlend,
    rightArmDeg: walkRightArm * walkBlend + idleRightArm * (1 - walkBlend),
    rightElbowDeg: (-10 - Math.max(0, -strideSin) * 14) * walkBlend + idleRightElbow * (1 - walkBlend),
    torsoLeanDeg: (4 * walkBlend) + Math.sin(tIdle * 0.5) * 1.1,
    headTiltDeg: idleHeadTilt,
    headShiftX: idleHeadShiftX,
    bobY: walkBob * walkBlend + Math.sin(tIdle) * 2,
    propSwingDeg: strideSin * 16 * walkBlend + Math.sin(tIdle * 1.1) * 3,
    breatheScaleY,
  };
}

const SilhouetteSvg: React.FC<{
  variant: PuppetVariant;
  pose: PuppetPose;
  isShadow?: boolean;
}> = ({ variant, pose, isShadow = false }) => {
  const dark = "#050406";
  const accentWhite = isShadow ? dark : "#EAE6DF";

  // Proporsi dasar per karakter
  const torsoWidth = variant === "heavy_man" ? 78 : variant === "cap_teen" ? 44 : 56;
  const legWidth = variant === "heavy_man" ? 22 : variant === "cap_teen" ? 13 : 16;
  const armWidth = variant === "heavy_man" ? 18 : variant === "cap_teen" ? 11 : 13;

  return (
    <svg viewBox="0 0 220 420" style={{ width: "100%", height: "auto", overflow: "visible" }}>
      {/* Kaki Kiri */}
      <g transform={`translate(${110 - torsoWidth * 0.25}, 240) rotate(${pose.leftLegDeg})`}>
        <rect x={-legWidth / 2} y={0} width={legWidth} height={82} rx={6} fill={dark} />
        <g transform={`translate(0, 78) rotate(${pose.leftKneeDeg})`}>
          <rect x={-legWidth / 2} y={0} width={legWidth * 0.9} height={82} rx={5} fill={dark} />
          <ellipse cx={4} cy={82} rx={15} ry={7} fill={dark} />
        </g>
      </g>

      {/* Kaki Kanan */}
      <g transform={`translate(${110 + torsoWidth * 0.25}, 240) rotate(${pose.rightLegDeg})`}>
        <rect x={-legWidth / 2} y={0} width={legWidth} height={82} rx={6} fill={dark} />
        <g transform={`translate(0, 78) rotate(${pose.rightKneeDeg})`}>
          <rect x={-legWidth / 2} y={0} width={legWidth * 0.9} height={82} rx={5} fill={dark} />
          <ellipse cx={4} cy={82} rx={15} ry={7} fill={dark} />
        </g>
      </g>

      {/* Lengan Kiri (belakang) */}
      <g transform={`translate(${110 - torsoWidth * 0.56}, 122) rotate(${pose.leftArmDeg})`}>
        <rect x={-armWidth / 2} y={0} width={armWidth} height={68} rx={6} fill={dark} />
        <g transform={`translate(0, 64) rotate(${pose.leftElbowDeg})`}>
          <rect x={-armWidth / 2} y={0} width={armWidth * 0.9} height={62} rx={5} fill={dark} />
          <circle cx={0} cy={64} r={7} fill={dark} />
        </g>
      </g>

      {/* Badan / Torso */}
      <g
        transform={`translate(110, 240) rotate(${pose.torsoLeanDeg}) scale(1, ${pose.breatheScaleY}) translate(-110, -240)`}
      >
        {variant === "elder_bag" ? (
          // Mantel / gaun panjang
          <path
            d={`M ${110 - torsoWidth * 0.6} 112 L ${110 + torsoWidth * 0.6} 112 L ${110 + torsoWidth * 0.85} 305 L ${110 - torsoWidth * 0.85} 305 Z`}
            fill={dark}
          />
        ) : (
          <path
            d={`M ${110 - torsoWidth * 0.65} 114 Q 110 104 ${110 + torsoWidth * 0.65} 114 L ${110 + torsoWidth * 0.48} 245 L ${110 - torsoWidth * 0.48} 245 Z`}
            fill={dark}
          />
        )}

        {/* Kerah putih khas Noir untuk Pria Jas / Pria Besar */}
        {(variant === "tall_suit" || variant === "heavy_man") && (
          <g>
            <polygon points="94,112 110,152 103,112" fill={accentWhite} />
            <polygon points="126,112 110,152 117,112" fill={accentWhite} />
          </g>
        )}

        {/* Leher & Kepala */}
        <g transform={`translate(${110 + pose.headShiftX}, 108) rotate(${pose.headTiltDeg})`}>
          <rect x={-9} y={-20} width={18} height={24} fill={dark} />
          <ellipse cx={0} cy={-44} rx={21} ry={26} fill={dark} />

          {/* Aksesori kepala unik per karakter */}
          {variant === "tall_suit" && (
            <path d="M -20 -58 L 22 -68 L 18 -46 L -18 -44 Z" fill={dark} />
          )}
          {variant === "masked_woman" && (
            <g>
              <path d="M -18 -48 Q 0 -54 18 -48 L 16 -38 Q 0 -42 -16 -38 Z" fill={accentWhite} />
              <circle cx={-7} cy={-43} r={3.2} fill={dark} />
              <circle cx={7} cy={-43} r={3.2} fill={dark} />
            </g>
          )}
          {variant === "cap_teen" && (
            <path d="M -22 -52 Q 0 -76 22 -52 L 38 -48 L 18 -44 Z" fill={dark} />
          )}
          {variant === "elder_bag" && (
            <circle cx={-18} cy={-56} r={10} fill={dark} />
          )}
        </g>
      </g>

      {/* Lengan Kanan (depan) + Properti Tas untuk elder_bag */}
      <g transform={`translate(${110 + torsoWidth * 0.56}, 122) rotate(${pose.rightArmDeg})`}>
        <rect x={-armWidth / 2} y={0} width={armWidth} height={68} rx={6} fill={dark} />
        <g transform={`translate(0, 64) rotate(${pose.rightElbowDeg})`}>
          <rect x={-armWidth / 2} y={0} width={armWidth * 0.9} height={62} rx={5} fill={dark} />
          <circle cx={0} cy={64} r={7} fill={dark} />
          {variant === "elder_bag" && (
            <g transform={`translate(2, 60) rotate(${pose.propSwingDeg})`}>
              <path
                d="M -10 0 Q 0 -18 10 0 L 18 42 L -18 42 Z"
                fill={accentWhite}
                stroke={dark}
                strokeWidth={2}
              />
            </g>
          )}
        </g>
      </g>
    </svg>
  );
};

// Komponen utama: Aktor siluet bersendi yang bergerak per frame + bayangan di dinding
export const PuppetActor: React.FC<{
  variant: PuppetVariant;
  x: number; // posisi akhir di panggung
  y: number; // posisi dasar dari bawah (bottom)
  width: number;
  depth?: number;
  cameraX?: number;
  walkFromX?: number; // jika diisi, karakter benar-benar berjalan dari walkFromX ke x
  walkStartFrame?: number;
  walkEndFrame?: number;
  idleAction?: PuppetIdleAction;
  flipX?: boolean;
  seed?: number;
}> = ({
  variant,
  x,
  y,
  width,
  depth = 1,
  cameraX = 0,
  walkFromX,
  walkStartFrame = 0,
  walkEndFrame = 0,
  idleAction = "breathe",
  flipX = false,
  seed = 1,
}) => {
  const frame = useCurrentFrame();
  const pose = computePose(frame, walkStartFrame, walkEndFrame, idleAction, seed);

  const posX =
    walkFromX !== undefined && walkEndFrame > walkStartFrame
      ? interpolate(frame, [walkStartFrame, walkEndFrame], [walkFromX, x], {
          easing: theme.ease.out,
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      : x;

  const opacity = interpolate(frame, [walkStartFrame, walkStartFrame + 8], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const parallaxShift = -cameraX * (depth - 1) * 0.35;
  const dir = flipX ? -1 : 1;

  return (
    <>
      {/* Bayangan artikulasi di dinding belakang (ikut melangkah & mengayun!) */}
      <div
        style={{
          position: "absolute",
          left: posX - 32 - cameraX * 0.08,
          bottom: y + 26 + pose.bobY * 0.7,
          width,
          opacity: opacity * 0.45,
          filter: "blur(7px)",
          transformOrigin: "50% 100%",
          transform: `scale(${depth * 1.05 * dir}, ${depth * 1.05})`,
          pointerEvents: "none",
        }}
      >
        <SilhouetteSvg variant={variant} pose={pose} isShadow={true} />
      </div>

      {/* Karakter utama */}
      <div
        style={{
          position: "absolute",
          left: posX + parallaxShift,
          bottom: y + pose.bobY,
          width,
          opacity,
          transformOrigin: "50% 100%",
          transform: `scale(${depth * dir}, ${depth})`,
        }}
      >
        <SilhouetteSvg variant={variant} pose={pose} isShadow={false} />
      </div>
    </>
  );
};
