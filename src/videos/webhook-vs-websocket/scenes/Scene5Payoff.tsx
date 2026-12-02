import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { theme } from "../theme";
import {
  Card,
  Entrance,
  SafeFrame,
  SceneExit,
  WordReveal,
} from "../components/Motion";

export const Scene5Payoff: React.FC<{ duration: number }> = ({ duration }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const ctaPop = spring({
    frame: frame - 145,
    fps,
    config: theme.spring.bouncy,
  });

  const breathe = Math.sin(frame / 22) * 5;

  return (
    <SceneExit duration={duration}>
      <SafeFrame style={{ gap: 34 }}>
        {/* Summary Chips */}
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            gap: 16,
            justifyContent: "center",
          }}
        >
          <Entrance delay={6}>
            <div
              style={{
                padding: "12px 24px",
                borderRadius: 999,
                background: `${theme.colors.webhook}1A`,
                border: `1.5px solid ${theme.colors.webhook}66`,
                fontFamily: theme.fonts.mono,
                fontSize: 24,
                fontWeight: 700,
                color: theme.colors.webhook,
              }}
            >
              Webhook = Event
            </div>
          </Entrance>
          <Entrance delay={16}>
            <div
              style={{
                padding: "12px 24px",
                borderRadius: 999,
                background: `${theme.colors.websocket}1A`,
                border: `1.5px solid ${theme.colors.websocket}66`,
                fontFamily: theme.fonts.mono,
                fontSize: 24,
                fontWeight: 700,
                color: theme.colors.websocket,
              }}
            >
              WebSocket = Real-Time
            </div>
          </Entrance>
        </div>

        {/* Payoff Headline */}
        <WordReveal
          text="PILIH YANG TEPAT UNTUK ARSITEKTURMU"
          delay={34}
          per={5}
          heroWord="TEPAT"
          heroColor={theme.colors.websocket}
          style={{
            fontFamily: theme.fonts.display,
            fontWeight: 700,
            fontSize: 78,
            lineHeight: 1.08,
            letterSpacing: "-0.03em",
            color: theme.colors.text,
            textAlign: "center",
          }}
        />

        {/* CTA Card */}
        <div
          style={{
            width: "100%",
            marginTop: 18,
            opacity: ctaPop,
            transform: `translateY(${
              interpolate(ctaPop, [0, 1], [34, 0], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
              }) + breathe
            }px) scale(${interpolate(ctaPop, [0, 1], [0.92, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            })})`,
          }}
        >
          <Card
            heroGlowColor={theme.colors.websocket}
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 22,
              padding: "30px 36px",
            }}
          >
            {/* Bookmark SVG Icon */}
            <svg width="42" height="42" viewBox="0 0 24 24" fill="none">
              <path
                d="M6 4C6 2.89543 6.89543 2 8 2H16C17.1046 2 18 2.89543 18 4V21L12 17.5L6 21V4Z"
                stroke={theme.colors.websocket}
                strokeWidth="2.4"
                strokeLinejoin="round"
                fill={`${theme.colors.websocket}33`}
              />
            </svg>
            <span
              style={{
                fontFamily: theme.fonts.display,
                fontSize: 34,
                fontWeight: 700,
                color: theme.colors.text,
              }}
            >
              Simpan biar nggak salah pilih!
            </span>
          </Card>
        </div>
      </SafeFrame>
    </SceneExit>
  );
};
