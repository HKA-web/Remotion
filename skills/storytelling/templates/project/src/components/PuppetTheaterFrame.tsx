import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";

export type CurtainColor = "red" | "blue" | "emerald";

export interface PuppetTheaterFrameProps {
  /** Warna tirai beludru teater */
  curtainColor?: CurtainColor;
  /** Tinggi papan panggung kayu di bagian bawah (% dari tinggi layar, default 15 untuk 9:16, 13 untuk 16:9) */
  stageHeightPercent?: number;
  /** Tampilkan deretan lampu sorot kecil di bibir panggung depan */
  showFootlights?: boolean;
  /** Durasi animasi buka tirai di awal video (0 = langsung terbuka penuh) */
  openDurationFrames?: number;
  /** zIndex bingkai teater (default 80, di bawah AutoSubtitle zIndex 95) */
  zIndex?: number;
}

const CURTAIN_PALETTE: Record<
  CurtainColor,
  { base: string; light: string; dark: string; shadow: string }
> = {
  red: {
    base: "#7d1120",
    light: "#a81c2f",
    dark: "#470710",
    shadow: "#2b0308",
  },
  blue: {
    base: "#162d5e",
    light: "#22448a",
    dark: "#0c1936",
    shadow: "#060d1f",
  },
  emerald: {
    base: "#124d38",
    light: "#1c6e51",
    dark: "#08291d",
    shadow: "#031710",
  },
};

/**
 * Bingkai Panggung Teater Wayang Boneka 2.5D (Proscenium kayu, tirai beludru,
 * rumbai emas, papan panggung depan, dan lampu kaki panggung).
 * Dipasang di luar CameraStage (dan di bawah AutoSubtitle) saat mode Chibi Peg-Doll 2.5D aktif.
 */
export const PuppetTheaterFrame: React.FC<PuppetTheaterFrameProps> = ({
  curtainColor = "red",
  stageHeightPercent,
  showFootlights = true,
  openDurationFrames = 0,
  zIndex = 80,
}) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const isPortrait = height > width;
  const pal = CURTAIN_PALETTE[curtainColor];

  const stagePct = stageHeightPercent ?? (isPortrait ? 15 : 13);
  const stageH = Math.round((height * stagePct) / 100);
  const sideCurtainW = isPortrait ? Math.round(width * 0.085) : Math.round(width * 0.095);
  const valanceH = isPortrait ? Math.round(height * 0.058) : Math.round(height * 0.085);
  const woodBorder = isPortrait ? 18 : 22;

  const openT =
    openDurationFrames > 0
      ? interpolate(frame, [0, openDurationFrames], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      : 1;
  const extraSlide = (1 - openT) * (width * 0.44);

  const curtainPleats = `repeating-linear-gradient(
    90deg,
    ${pal.dark} 0px,
    ${pal.light} 14px,
    ${pal.base} 26px,
    ${pal.shadow} 38px
  )`;

  const footlightCount = isPortrait ? 5 : 9;

  return (
    <AbsoluteFill style={{ pointerEvents: "none", zIndex, overflow: "hidden" }}>
      {/* Tirai Beludru Kiri */}
      <div
        style={{
          position: "absolute",
          left: 0,
          top: woodBorder,
          bottom: stageH - 10,
          width: sideCurtainW + extraSlide,
          backgroundImage: curtainPleats,
          boxShadow: "inset -14px 0 24px rgba(0,0,0,0.55), 10px 0 26px rgba(0,0,0,0.48)",
          borderBottomRightRadius: "42% 14%",
        }}
      >
        {/* Tali pengikat emas */}
        <div
          style={{
            position: "absolute",
            right: -6,
            top: "54%",
            width: "76%",
            height: 14,
            borderRadius: 10,
            background: "linear-gradient(180deg, #ffe28a 0%, #d49b27 55%, #8f6210 100%)",
            boxShadow: "0 4px 10px rgba(0,0,0,0.45)",
          }}
        />
      </div>

      {/* Tirai Beludru Kanan */}
      <div
        style={{
          position: "absolute",
          right: 0,
          top: woodBorder,
          bottom: stageH - 10,
          width: sideCurtainW + extraSlide,
          backgroundImage: curtainPleats,
          boxShadow: "inset 14px 0 24px rgba(0,0,0,0.55), -10px 0 26px rgba(0,0,0,0.48)",
          borderBottomLeftRadius: "42% 14%",
        }}
      >
        <div
          style={{
            position: "absolute",
            left: -6,
            top: "54%",
            width: "76%",
            height: 14,
            borderRadius: 10,
            background: "linear-gradient(180deg, #ffe28a 0%, #d49b27 55%, #8f6210 100%)",
            boxShadow: "0 4px 10px rgba(0,0,0,0.45)",
          }}
        />
      </div>

      {/* Tirai Atas (Valance) + Rumbai Emas */}
      <div
        style={{
          position: "absolute",
          left: woodBorder - 4,
          right: woodBorder - 4,
          top: woodBorder - 2,
          height: valanceH,
          backgroundImage: curtainPleats,
          borderBottom: "6px solid #e2b13c",
          borderBottomLeftRadius: 28,
          borderBottomRightRadius: 28,
          boxShadow: "0 12px 24px rgba(0,0,0,0.5)",
        }}
      />

      {/* Bingkai Kayu Proscenium (Kiri, Kanan, Atas) */}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: 0,
          height: woodBorder,
          background: "linear-gradient(180deg, #6e4122 0%, #4a2811 65%, #2e1708 100%)",
          boxShadow: "0 4px 12px rgba(0,0,0,0.55)",
        }}
      />
      <div
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          bottom: 0,
          width: woodBorder,
          background: "linear-gradient(90deg, #6e4122 0%, #4a2811 65%, #2e1708 100%)",
          boxShadow: "4px 0 12px rgba(0,0,0,0.5)",
        }}
      />
      <div
        style={{
          position: "absolute",
          right: 0,
          top: 0,
          bottom: 0,
          width: woodBorder,
          background: "linear-gradient(270deg, #6e4122 0%, #4a2811 65%, #2e1708 100%)",
          boxShadow: "-4px 0 12px rgba(0,0,0,0.5)",
        }}
      />

      {/* Papan Panggung Kayu Depan (Menutup Ujung Tangkai Wayang) */}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          bottom: 0,
          height: stageH,
          background:
            "linear-gradient(180deg, #8b542b 0%, #633819 18%, #47250e 60%, #2d1607 100%)",
          borderTop: "6px solid #b57743",
          boxShadow: "0 -10px 28px rgba(0,0,0,0.58), inset 0 8px 16px rgba(255,220,170,0.16)",
        }}
      >
        {/* Tekstur garis papan kayu halus */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            opacity: 0.22,
            backgroundImage:
              "repeating-linear-gradient(180deg, transparent 0px, transparent 34px, rgba(0,0,0,0.55) 35px, rgba(255,225,185,0.18) 37px)",
          }}
        />

        {/* Deretan Lampu Kaki Panggung (Footlights) */}
        {showFootlights && (
          <div
            style={{
              position: "absolute",
              left: sideCurtainW + 24,
              right: sideCurtainW + 24,
              top: -12,
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            {Array.from({ length: footlightCount }).map((_, idx) => (
              <div key={idx} style={{ position: "relative", width: 32, height: 18 }}>
                {/* Pendaran cahaya hangat ke atas panggung */}
                <div
                  style={{
                    position: "absolute",
                    left: "50%",
                    bottom: 6,
                    width: 110,
                    height: 85,
                    transform: "translateX(-50%)",
                    background:
                      "radial-gradient(ellipse at 50% 100%, rgba(255, 224, 150, 0.32) 0%, rgba(255, 200, 110, 0) 72%)",
                  }}
                />
                {/* Kap lampu kuningan */}
                <div
                  style={{
                    position: "absolute",
                    left: 3,
                    right: 3,
                    bottom: 0,
                    height: 14,
                    borderTopLeftRadius: 14,
                    borderTopRightRadius: 14,
                    background: "linear-gradient(180deg, #ffe7a3 0%, #c98f28 55%, #5c3c09 100%)",
                    border: "2px solid #2b1806",
                    boxShadow: "0 -2px 8px rgba(255, 225, 140, 0.55)",
                  }}
                />
              </div>
            ))}
          </div>
        )}
      </div>
    </AbsoluteFill>
  );
};
