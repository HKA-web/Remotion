import React from "react";
import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { theme } from "../theme";
import {
  Card,
  Entrance,
  SafeFrame,
  SceneExit,
  WordReveal,
  useImpactShake,
} from "../components/Motion";

export const Scene1Hook: React.FC<{ duration: number }> = ({ duration }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const shake = useImpactShake(18, 9);

  // One-way pulse for Webhook preview (fires every 75 frames)
  const whCycle = (frame - 55) % 75;
  const whPulse =
    frame >= 55
      ? interpolate(whCycle, [0, 28], [0, 1], {
          easing: theme.ease.out,
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      : 0;
  const whVisible = frame >= 55 && whCycle < 40 ? 1 : 0;

  // Ping-pong bidirectional packets for WebSocket preview
  const wsForward = ((frame - 70) % 44) / 44;
  const wsBackward = ((frame - 92) % 44) / 44;
  const wsActive = frame >= 70;

  const vsScale = spring({
    frame: frame - 80,
    fps,
    config: theme.spring.bouncy,
  });

  const breathe = Math.sin(frame / 22) * 5;

  return (
    <SceneExit duration={duration}>
      <AbsoluteFill
        style={{
          transform: `translate(${shake.x}px, ${shake.y}px)`,
        }}
      >
        <SafeFrame style={{ gap: 38 }}>
          {/* Top badge */}
          <Entrance delay={0}>
            <div
              style={{
                padding: "10px 24px",
                borderRadius: 999,
                border: `1px solid ${theme.colors.surfaceBorder}`,
                background: theme.colors.surface,
                fontFamily: theme.fonts.mono,
                fontSize: 22,
                letterSpacing: "0.14em",
                color: theme.colors.textDim,
                textTransform: "uppercase",
              }}
            >
              ARSITEKTUR BACKEND
            </div>
          </Entrance>

          {/* Main Hook Title */}
          <WordReveal
            text="PERANG PROTOKOL"
            delay={6}
            per={6}
            heroWord="PROTOKOL"
            heroColor={theme.colors.websocket}
            style={{
              fontFamily: theme.fonts.display,
              fontWeight: 700,
              fontSize: 96,
              lineHeight: 1.04,
              letterSpacing: "-0.03em",
              color: theme.colors.text,
              textAlign: "center",
            }}
          />

          {/* Subtitle */}
          <Entrance delay={32}>
            <div
              style={{
                fontFamily: theme.fonts.body,
                fontSize: 34,
                fontWeight: 500,
                color: theme.colors.textDim,
                textAlign: "center",
                maxWidth: 780,
                lineHeight: 1.4,
              }}
            >
              Sama-sama kirim data otomatis, tapi cara kerjanya{" "}
              <span style={{ color: theme.colors.text, fontWeight: 600 }}>
                bertolak belakang
              </span>
            </div>
          </Entrance>

          {/* Visual Clash Preview */}
          <div
            style={{
              width: "100%",
              display: "flex",
              flexDirection: "column",
              gap: 22,
              marginTop: 12,
              position: "relative",
              transform: `translateY(${breathe}px)`,
            }}
          >
            {/* Track 1: Webhook */}
            <Entrance delay={48}>
              <Card borderColor={`${theme.colors.webhook}66`}>
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    marginBottom: 18,
                  }}
                >
                  <span
                    style={{
                      fontFamily: theme.fonts.display,
                      fontWeight: 700,
                      fontSize: 34,
                      color: theme.colors.webhook,
                    }}
                  >
                    WEBHOOK
                  </span>
                  <span
                    style={{
                      fontFamily: theme.fonts.mono,
                      fontSize: 22,
                      color: theme.colors.textDim,
                    }}
                  >
                    1-WAY HTTP POST
                  </span>
                </div>
                <div
                  style={{
                    position: "relative",
                    height: 54,
                    display: "flex",
                    alignItems: "center",
                  }}
                >
                  <div
                    style={{
                      width: 22,
                      height: 22,
                      borderRadius: "50%",
                      background: theme.colors.webhook,
                    }}
                  />
                  <div
                    style={{
                      flex: 1,
                      height: 4,
                      margin: "0 14px",
                      borderTop: `3px dashed ${theme.colors.webhook}55`,
                      position: "relative",
                    }}
                  >
                    {whVisible === 1 && (
                      <div
                        style={{
                          position: "absolute",
                          top: -11,
                          left: `${whPulse * 92}%`,
                          width: 24,
                          height: 18,
                          borderRadius: 6,
                          background: theme.colors.webhook,
                        }}
                      />
                    )}
                  </div>
                  <div
                    style={{
                      width: 22,
                      height: 22,
                      borderRadius: 6,
                      border: `3px solid ${theme.colors.webhook}`,
                    }}
                  />
                </div>
              </Card>
            </Entrance>

            {/* Center VS Badge */}
            <div
              style={{
                alignSelf: "center",
                zIndex: 4,
                marginTop: -12,
                marginBottom: -12,
                transform: `scale(${vsScale})`,
                opacity: vsScale,
              }}
            >
              <div
                style={{
                  padding: "10px 28px",
                  borderRadius: 999,
                  background: theme.colors.bgAlt,
                  border: `2px solid ${theme.colors.surfaceBorder}`,
                  fontFamily: theme.fonts.display,
                  fontWeight: 700,
                  fontSize: 30,
                  color: theme.colors.text,
                  letterSpacing: "0.08em",
                }}
              >
                VS
              </div>
            </div>

            {/* Track 2: WebSocket */}
            <Entrance delay={62}>
              <Card borderColor={`${theme.colors.websocket}66`}>
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    marginBottom: 18,
                  }}
                >
                  <span
                    style={{
                      fontFamily: theme.fonts.display,
                      fontWeight: 700,
                      fontSize: 34,
                      color: theme.colors.websocket,
                    }}
                  >
                    WEBSOCKET
                  </span>
                  <span
                    style={{
                      fontFamily: theme.fonts.mono,
                      fontSize: 22,
                      color: theme.colors.textDim,
                    }}
                  >
                    2-WAY TUNNEL
                  </span>
                </div>
                <div
                  style={{
                    position: "relative",
                    height: 54,
                    display: "flex",
                    alignItems: "center",
                  }}
                >
                  <div
                    style={{
                      width: 22,
                      height: 22,
                      borderRadius: "50%",
                      background: theme.colors.websocket,
                    }}
                  />
                  <div
                    style={{
                      flex: 1,
                      height: 6,
                      margin: "0 14px",
                      borderRadius: 999,
                      background: `${theme.colors.websocket}44`,
                      position: "relative",
                    }}
                  >
                    {wsActive && (
                      <>
                        <div
                          style={{
                            position: "absolute",
                            top: -7,
                            left: `${wsForward * 92}%`,
                            width: 20,
                            height: 20,
                            borderRadius: "50%",
                            background: theme.colors.websocket,
                          }}
                        />
                        <div
                          style={{
                            position: "absolute",
                            top: -7,
                            right: `${wsBackward * 92}%`,
                            width: 20,
                            height: 20,
                            borderRadius: "50%",
                            background: theme.colors.text,
                          }}
                        />
                      </>
                    )}
                  </div>
                  <div
                    style={{
                      width: 22,
                      height: 22,
                      borderRadius: "50%",
                      background: theme.colors.websocket,
                    }}
                  />
                </div>
              </Card>
            </Entrance>
          </div>
        </SafeFrame>
      </AbsoluteFill>
    </SceneExit>
  );
};
