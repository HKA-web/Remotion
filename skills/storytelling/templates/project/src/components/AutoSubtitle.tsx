import React, { useMemo } from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";

export interface WordTimestamp {
  w: string;
  s: number;
  e: number;
}

interface PhraseGroup {
  words: WordTimestamp[];
  startSec: number;
  endSec: number;
}

function groupIntoPhrases(words: WordTimestamp[], maxWords = 4): PhraseGroup[] {
  const groups: PhraseGroup[] = [];
  let buf: WordTimestamp[] = [];
  for (let i = 0; i < words.length; i++) {
    const cur = words[i];
    buf.push(cur);
    const next = words[i + 1];
    const gap = next ? next.s - cur.e : 99;
    const endsPunct = /[.!?,;:—]$/.test(cur.w);
    if (buf.length >= maxWords || endsPunct || gap > 0.32) {
      groups.push({
        words: buf,
        startSec: buf[0].s,
        endSec: buf[buf.length - 1].e,
      });
      buf = [];
    }
  }
  if (buf.length > 0) {
    groups.push({ words: buf, startSec: buf[0].s, endSec: buf[buf.length - 1].e });
  }
  return groups;
}

/**
 * Subtitle lower-third bergaya stroked bold (tanpa kotak gelap kaku) yang otomatis
 * mengelompokkan words.json menjadi frasa 2-4 kata & menyorot kata yang sedang diucapkan.
 */
export const AutoSubtitle: React.FC<{
  words: WordTimestamp[];
  enabled?: boolean;
  voiceDelaySec?: number;
  bottomPercent?: number;
  accentColor?: string;
}> = ({
  words,
  enabled = false,
  voiceDelaySec = 0,
  bottomPercent = 14,
  accentColor = "#FFD54F",
}) => {
  const frame = useCurrentFrame();
  const { fps, width } = useVideoConfig();
  const phrases = useMemo(() => groupIntoPhrases(words), [words]);

  if (!enabled || phrases.length === 0) return null;

  const t = frame / fps - voiceDelaySec;
  const active = phrases.find((p) => t >= p.startSec - 0.05 && t <= p.endSec + 0.18);
  if (!active) return null;

  const pop = interpolate(t - active.startSec, [-0.05, 0.06], [0.92, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const charCount = active.words.reduce((acc, w) => acc + w.w.length + 1, 0);
  const baseFont = width < 1200 ? 54 : 48;
  const fontSize = charCount > 22 ? Math.round(baseFont * 0.82) : baseFont;

  return (
    <AbsoluteFill style={{ pointerEvents: "none", zIndex: 95 }}>
      <div
        style={{
          position: "absolute",
          left: "7%",
          right: "7%",
          bottom: `${bottomPercent}%`,
          textAlign: "center",
          transform: `scale(${pop})`,
          fontFamily: "Segoe UI, Montserrat, Arial Black, sans-serif",
          fontWeight: 900,
          fontSize,
          lineHeight: 1.22,
          letterSpacing: "0.01em",
        }}
      >
        {active.words.map((w, idx) => {
          const isCurrent = t >= w.s - 0.03 && t <= w.e + 0.08;
          return (
            <span
              key={idx}
              style={{
                display: "inline-block",
                margin: "0 7px",
                color: isCurrent ? accentColor : "#FFFFFF",
                WebkitTextStroke: "7px #12131a",
                paintOrder: "stroke fill",
                textShadow: "0 6px 16px rgba(0,0,0,0.65)",
                transform: isCurrent ? "scale(1.06)" : "scale(1)",
              }}
            >
              {w.w}
            </span>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};
