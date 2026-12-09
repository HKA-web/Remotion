import React from "react";
import { Img, interpolate, staticFile, useCurrentFrame } from "remotion";

export interface ActorKeyframe {
  frame: number;
  x: number;
  y: number;
  flipX?: boolean;
  hopHeight?: number; // > 0 = lompatan parabolik dari keyframe sebelumnya ke keyframe ini
}

export interface ExpressionCue {
  frame: number;
  src: string; // path relatif di public/, misal "sprites/rina_kaget.png"
}

export interface CalloutCue {
  startFrame: number;
  endFrame: number;
  text: string; // balon kata/pikiran singkat (2-5 kata) di atas kepala tokoh
}

export interface StickArmsConfig {
  enabled: boolean;
  leftAngleDeg?: number;  // sudut lengan kiri (default 35 = turun santai, -55 = angkat terkejut/sorak)
  rightAngleDeg?: number; // sudut lengan kanan
  wave?: boolean;         // true = tangan melambai halus
  shoulderYRatio?: number; // posisi bahu relatif tinggi sprite (default 0.46 untuk peg-doll)
}

export interface SpriteActorProps {
  src: string;
  expressions?: ExpressionCue[];
  x?: number;
  y?: number;
  keyframes?: ActorKeyframe[];
  height?: number;
  enterFrame?: number;
  exitFrame?: number;
  walkRange?: [number, number];
  walkRanges?: [number, number][];
  talkRanges?: [number, number][];
  flipX?: boolean;
  leanDeg?: number;
  zIndex?: number;
  opacity?: number;
  stickArms?: StickArmsConfig;
  callouts?: CalloutCue[];
  exprCrossfadeFrames?: number;
  /** Mode Teater Wayang Boneka (untuk Chibi Peg-Doll 2.5D): muncul dari balik papan panggung, gerak dalang, tanpa bayangan lantai */
  puppetMode?: boolean;
  /** Tampilkan tangkai kayu wayang di bawah boneka (default mengikuti puppetMode) */
  puppetRod?: boolean;
}

const easeInOut = (t: number) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);

function sampleActorMotion(frame: number, defX: number, defY: number, defFlip: boolean, kfs?: ActorKeyframe[]) {
  if (!kfs || kfs.length === 0) {
    return { x: defX, y: defY, flipX: defFlip, moving: false, hopOffset: 0 };
  }
  if (frame <= kfs[0].frame) {
    return { x: kfs[0].x, y: kfs[0].y, flipX: kfs[0].flipX ?? defFlip, moving: false, hopOffset: 0 };
  }
  for (let i = 0; i < kfs.length - 1; i++) {
    const a = kfs[i];
    const b = kfs[i + 1];
    if (frame >= a.frame && frame < b.frame) {
      const span = Math.max(1, b.frame - a.frame);
      const u = (frame - a.frame) / span;
      const t = easeInOut(u);
      const dist = Math.hypot(b.x - a.x, b.y - a.y);
      const hop = b.hopHeight ? -4 * b.hopHeight * u * (1 - u) : 0;
      const autoFlip = b.flipX ?? (Math.abs(b.x - a.x) > 4 ? b.x < a.x : a.flipX ?? defFlip);
      return {
        x: a.x + (b.x - a.x) * t,
        y: a.y + (b.y - a.y) * t,
        flipX: autoFlip,
        moving: dist > 8 && !b.hopHeight,
        hopOffset: hop,
      };
    }
  }
  const last = kfs[kfs.length - 1];
  return { x: last.x, y: last.y, flipX: last.flipX ?? defFlip, moving: false, hopOffset: 0 };
}

export const SpriteActor: React.FC<SpriteActorProps> = ({
  src,
  expressions,
  x = 540,
  y = 1480,
  keyframes,
  height = 480,
  enterFrame = 0,
  exitFrame,
  walkRange,
  walkRanges = [],
  talkRanges = [],
  flipX = false,
  leanDeg = 0,
  zIndex,
  opacity = 1,
  stickArms,
  callouts = [],
  exprCrossfadeFrames = 0,
  puppetMode = false,
  puppetRod,
}) => {
  const frame = useCurrentFrame();
  if (frame < enterFrame) return null;
  if (exitFrame !== undefined && frame > exitFrame) return null;

  const mot = sampleActorMotion(frame, x, y, flipX, keyframes);

  // Pilih sprite ekspresi aktif + micro squash-stretch saat berganti ekspresi
  let activeSrc = src;
  let prevSrc = src;
  let exprChangedAt = -999;
  if (expressions && expressions.length > 0) {
    for (const ex of expressions) {
      if (frame >= ex.frame) {
        if (ex.src !== activeSrc) {
          prevSrc = activeSrc;
          exprChangedAt = ex.frame;
        }
        activeSrc = ex.src;
      }
    }
  }
  const exprDt = frame - exprChangedAt;
  const doSquash = exprCrossfadeFrames === 0 && exprDt >= 0 && exprDt < 6;
  const exprSquashX = doSquash ? interpolate(exprDt, [0, 2, 4, 6], [1, 1.05, 0.97, 1]) : 1;
  const exprSquashY = doSquash ? interpolate(exprDt, [0, 2, 4, 6], [1, 0.95, 1.04, 1]) : 1;
  const crossMix =
    exprCrossfadeFrames > 0 && exprDt >= 0 && exprDt < exprCrossfadeFrames
      ? exprDt / exprCrossfadeFrames
      : 1;

  // Spring pop masuk & keluar panggung (atau naik-turun dari balik papan panggung pada puppetMode)
  const dtIn = frame - enterFrame;
  const popIn = puppetMode
    ? 1
    : interpolate(dtIn, [0, 5, 9, 13], [0, 1.12, 0.97, 1], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      });
  const popOut =
    !puppetMode && exitFrame !== undefined
      ? interpolate(frame, [exitFrame - 10, exitFrame], [1, 0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      : 1;
  const pop = popIn * popOut;

  const puppetRiseIn = puppetMode
    ? interpolate(dtIn, [0, 9, 15], [230, -10, 0], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      })
    : 0;
  const puppetDropOut =
    puppetMode && exitFrame !== undefined
      ? interpolate(frame, [exitFrame - 12, exitFrame], [0, 240], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      : 0;
  const puppetStageOffset = puppetRiseIn + puppetDropOut;

  // Walk bobbing hanya aktif saat walkRange / walkRanges eksplisit (atau gerak dalang pada puppetMode)
  const manualWalk =
    (walkRange && frame >= walkRange[0] && frame <= walkRange[1]) ||
    walkRanges.some(([a, b]) => frame >= a && frame <= b);
  const isWalking = Boolean(manualWalk);
  const isTalking = talkRanges.some(([a, b]) => frame >= a && frame <= b);
  const isPuppetMoving = mot.moving || isWalking;

  const bobY = puppetMode
    ? (isPuppetMoving ? -Math.abs(Math.sin(frame * 0.42)) * 12 : 0) +
      (isTalking ? -Math.abs(Math.sin(frame * 0.55)) * 4 : 0)
    : isWalking
      ? -Math.abs(Math.sin(frame * 0.36)) * 4
      : 0;
  const walkTilt = puppetMode
    ? isPuppetMoving
      ? Math.sin(frame * 0.42) * 5.5
      : isTalking
        ? Math.sin(frame * 0.38) * 1.8
        : 0
    : 0;
  const talkScaleY = puppetMode && isTalking ? 1 + Math.sin(frame * 0.55) * 0.025 : 1;
  const showRod = puppetRod ?? puppetMode;

  const totalLift = Math.max(0, -(bobY + mot.hopOffset));
  const shadowScale = Math.max(0.45, 1 - totalLift / 220);

  // Overhead Callout aktif
  const activeCallout = callouts.find((c) => frame >= c.startFrame && frame <= c.endFrame);
  const calloutPop = activeCallout
    ? interpolate(frame - activeCallout.startFrame, [0, 5, 9], [0, 1.1, 1], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      })
    : 0;

  // Y-sorted zIndex otomatis jika tidak ditentukan manual
  const computedZ = zIndex ?? Math.round(10 + mot.y / 20);
  const armLen = height * 0.24;
  const shoulderY = height * (stickArms?.shoulderYRatio ?? 0.46);
  const waveAdd = stickArms?.wave ? Math.sin(frame * 0.45) * 18 : 0;

  return (
    <div
      style={{
        position: "absolute",
        left: mot.x,
        top: mot.y,
        zIndex: computedZ,
        opacity,
        pointerEvents: "none",
      }}
    >
      {/* Bayangan kontak di lantai (nonaktif pada puppetMode karena wayang berada di balik papan panggung) */}
      {!puppetMode && (
        <div
          style={{
            position: "absolute",
            left: 0,
            top: -8,
            width: height * 0.44 * shadowScale * pop,
            height: 24 * shadowScale,
            transform: "translate(-50%, -50%)",
            borderRadius: "50%",
            background: "radial-gradient(ellipse, rgba(0,0,0,0.44) 0%, rgba(0,0,0,0) 72%)",
          }}
        />
      )}

      {/* Tubuh Sprite */}
      <div
        style={{
          position: "absolute",
          left: 0,
          top: bobY + mot.hopOffset + puppetStageOffset,
          transform: `translate(-50%, -100%) scale(${(mot.flipX ? -1 : 1) * pop * exprSquashX}, ${pop * exprSquashY * talkScaleY}) rotate(${leanDeg + walkTilt}deg)`,
          transformOrigin: "50% 100%",
        }}
      >
        {/* Tangkai Kayu Wayang (memanjang ke bawah ke balik papan panggung) */}
        {showRod && (
          <div
            style={{
              position: "absolute",
              left: "50%",
              top: "92%",
              width: Math.max(10, Math.round(height * 0.032)),
              height: 480,
              transform: "translateX(-50%)",
              background: "linear-gradient(90deg, #4b2b13 0%, #9b6434 40%, #6d411d 75%, #3d210d 100%)",
              border: "2px solid #2a1608",
              borderRadius: 6,
              boxShadow: "4px 4px 10px rgba(0,0,0,0.35)",
            }}
          />
        )}
        {crossMix < 1 && prevSrc !== activeSrc && (
          <Img
            src={staticFile(prevSrc)}
            style={{
              position: "absolute",
              left: 0,
              top: 0,
              height,
              width: "auto",
              display: "block",
              opacity: 1 - crossMix,
              filter: "drop-shadow(0 8px 14px rgba(0,0,0,0.32))",
            }}
          />
        )}
        <Img
          src={staticFile(activeSrc)}
          style={{
            height,
            width: "auto",
            display: "block",
            opacity: crossMix,
            filter: "drop-shadow(0 8px 14px rgba(0,0,0,0.32))",
          }}
        />

        {/* Lengan Garis Bezier Opsional untuk mode Chibi Peg-Doll 2.5D */}
        {stickArms?.enabled && (
          <svg
            width={height * 1.4}
            height={height}
            viewBox={`-120 0 240 200`}
            style={{
              position: "absolute",
              left: "50%",
              top: 0,
              transform: "translateX(-50%)",
              overflow: "visible",
            }}
          >
            {([-1, 1] as const).map((dir) => {
              const angDeg =
                dir === -1
                  ? (stickArms.leftAngleDeg ?? 38)
                  : (stickArms.rightAngleDeg ?? 38) + waveAdd;
              const rad = (angDeg * Math.PI) / 180;
              const sx = dir * 32;
              const sy = (shoulderY / height) * 200;
              const L = (armLen / height) * 200;
              const ex = sx + dir * Math.cos(rad) * L;
              const ey = sy + Math.sin(rad) * L;
              const cx = sx + dir * L * 0.45;
              const cy = sy + Math.sin(rad) * L * 0.35 - 10;
              return (
                <g key={dir}>
                  <path
                    d={`M ${sx} ${sy} Q ${cx} ${cy} ${ex} ${ey}`}
                    fill="none"
                    stroke="#1c1822"
                    strokeWidth="6.5"
                    strokeLinecap="round"
                  />
                  <circle cx={ex} cy={ey} r="7.5" fill="#ffffff" stroke="#1c1822" strokeWidth="3.5" />
                </g>
              );
            })}
          </svg>
        )}
      </div>

      {/* Overhead Callout Bubble (tidak ikut ter-mirror saat flipX) */}
      {activeCallout && (
        <div
          style={{
            position: "absolute",
            left: 0,
            top: -height + bobY + mot.hopOffset + puppetStageOffset - 22,
            transform: `translate(-50%, -100%) scale(${calloutPop})`,
            transformOrigin: "50% 100%",
            backgroundColor: "rgba(255, 253, 246, 0.96)",
            color: "#1b1d26",
            padding: "10px 20px",
            borderRadius: 22,
            border: "3px solid #1b1d26",
            boxShadow: "0 6px 16px rgba(0,0,0,0.28)",
            fontFamily: "Segoe UI, system-ui, sans-serif",
            fontWeight: 800,
            fontSize: 28,
            whiteSpace: "nowrap",
          }}
        >
          {activeCallout.text}
        </div>
      )}
    </div>
  );
};
