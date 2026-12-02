import React from "react";
import {
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { theme } from "../theme";
import {
  Card,
  Counter,
  Entrance,
  SafeFrame,
  SceneExit,
  WordReveal,
} from "../components/Motion";

export const Scene3WebSocket: React.FC<{ duration: number }> = ({
  duration,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Handshake phase: 70 -> 170, Tunnel opens at 175
  const handshakePop = spring({
    frame: frame - 70,
    fps,
    config: theme.spring.snappy,
  });
  const tunnelOpen = frame >= 175;
  const tunnelScale = spring({
    frame: frame - 175,
    fps,
    config: theme.spring.smooth,
  });

  // Bidirectional packets once tunnel is open
  const p1 = ((frame - 190) % 42) / 42;
  const p2 = ((frame - 211) % 42) / 42;
  const p3 = ((frame - 200) % 56) / 56;

  const breathe = Math.sin(frame / 22) * 4;

  return (
    <SceneExit duration={duration}>
      <SafeFrame style={{ gap: 32 }}>
        {/* Tag */}
        <Entrance delay={0}>
          <div
            style={{
              padding: "10px 24px",
              borderRadius: 999,
              border: `1.5px solid ${theme.colors.websocket}66`,
              background: `${theme.colors.websocket}18`,
              fontFamily: theme.fonts.mono,
              fontSize: 22,
              fontWeight: 700,
              letterSpacing: "0.12em",
              color: theme.colors.websocket,
            }}
          >
            02 / WEBSOCKET
          </div>
        </Entrance>

        {/* Title */}
        <WordReveal
          text="Koneksi Dua Arah Permanen"
          delay={8}
          per={4}
          heroWord="Permanen"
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

        {/* Tunnel Blueprint Card (only 1 glowing element per frame) */}
        <Entrance delay={30} style={{ width: "100%" }}>
          <Card
            heroGlowColor={theme.colors.websocket}
            style={{
              width: "100%",
              padding: "36px 34px",
              transform: `translateY(${breathe}px)`,
            }}
          >
            {/* Handshake / Tunnel Status Pill */}
            <div
              style={{
                display: "flex",
                justifyContent: "center",
                marginBottom: 28,
                opacity: handshakePop,
                transform: `scale(${interpolate(handshakePop, [0, 1], [0.85, 1], {
                  extrapolateLeft: "clamp",
                  extrapolateRight: "clamp",
                })})`,
              }}
            >
              <div
                style={{
                  padding: "12px 24px",
                  borderRadius: 16,
                  background: `${theme.colors.websocket}1E`,
                  border: `1.5px solid ${theme.colors.websocket}88`,
                  fontFamily: theme.fonts.mono,
                  fontSize: 22,
                  color: theme.colors.websocket,
                  fontWeight: 700,
                }}
              >
                {tunnelOpen
                  ? "wss:// TUNNEL OPEN · FULL-DUPLEX"
                  : "HTTP 101 · HANDSHAKE SEKALI"}
              </div>
            </div>

            {/* Client <-> Server */}
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: 16,
              }}
            >
              <div
                style={{
                  width: 220,
                  padding: "22px 16px",
                  borderRadius: 20,
                  background: theme.colors.bgAlt,
                  border: `1.5px solid ${theme.colors.websocket}66`,
                  textAlign: "center",
                }}
              >
                <div
                  style={{
                    fontFamily: theme.fonts.mono,
                    fontSize: 18,
                    color: theme.colors.websocket,
                    marginBottom: 6,
                  }}
                >
                  USER
                </div>
                <div
                  style={{
                    fontFamily: theme.fonts.display,
                    fontSize: 28,
                    fontWeight: 700,
                    color: theme.colors.text,
                  }}
                >
                  Client
                </div>
              </div>

              {/* Persistent Pipe */}
              <div
                style={{
                  flex: 1,
                  height: 76,
                  position: "relative",
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "center",
                  gap: 18,
                }}
              >
                {/* Top Lane: Client -> Server */}
                <div
                  style={{
                    height: 8,
                    borderRadius: 999,
                    background: `${theme.colors.websocket}44`,
                    transform: `scaleX(${tunnelOpen ? tunnelScale : 0.35})`,
                    position: "relative",
                  }}
                >
                  {tunnelOpen && (
                    <div
                      style={{
                        position: "absolute",
                        top: -6,
                        left: `${p1 * 88}%`,
                        width: 28,
                        height: 20,
                        borderRadius: 999,
                        background: theme.colors.websocket,
                      }}
                    />
                  )}
                </div>

                {/* Bottom Lane: Server -> Client */}
                <div
                  style={{
                    height: 8,
                    borderRadius: 999,
                    background: `${theme.colors.websocket}33`,
                    transform: `scaleX(${tunnelOpen ? tunnelScale : 0.35})`,
                    position: "relative",
                  }}
                >
                  {tunnelOpen && (
                    <>
                      <div
                        style={{
                          position: "absolute",
                          top: -6,
                          right: `${p2 * 88}%`,
                          width: 28,
                          height: 20,
                          borderRadius: 999,
                          background: theme.colors.text,
                        }}
                      />
                      <div
                        style={{
                          position: "absolute",
                          top: -6,
                          right: `${p3 * 88}%`,
                          width: 18,
                          height: 20,
                          borderRadius: 999,
                          background: theme.colors.websocket,
                        }}
                      />
                    </>
                  )}
                </div>
              </div>

              <div
                style={{
                  width: 220,
                  padding: "22px 16px",
                  borderRadius: 20,
                  background: theme.colors.bgAlt,
                  border: `1.5px solid ${theme.colors.websocket}66`,
                  textAlign: "center",
                }}
              >
                <div
                  style={{
                    fontFamily: theme.fonts.mono,
                    fontSize: 18,
                    color: theme.colors.websocket,
                    marginBottom: 6,
                  }}
                >
                  HOST
                </div>
                <div
                  style={{
                    fontFamily: theme.fonts.display,
                    fontSize: 28,
                    fontWeight: 700,
                    color: theme.colors.text,
                  }}
                >
                  Server
                </div>
              </div>
            </div>

            {/* Latency Metric */}
            <div
              style={{
                marginTop: 28,
                display: "flex",
                justifyContent: "center",
                alignItems: "baseline",
                gap: 16,
              }}
            >
              <span
                style={{
                  fontFamily: theme.fonts.mono,
                  fontSize: 24,
                  color: theme.colors.textDim,
                }}
              >
                LATENSI REAL-TIME:
              </span>
              <Counter
                from={180}
                to={12}
                start={190}
                dur={45}
                suffix=" ms"
                style={{
                  fontFamily: theme.fonts.mono,
                  fontSize: 40,
                  fontWeight: 700,
                  color: theme.colors.websocket,
                }}
              />
            </div>
          </Card>
        </Entrance>

        {/* Bottom Note */}
        <Entrance delay={260}>
          <div
            style={{
              fontFamily: theme.fonts.body,
              fontSize: 30,
              fontWeight: 500,
              color: theme.colors.textDim,
              textAlign: "center",
            }}
          >
            Tanpa mengulang HTTP request dari nol
          </div>
        </Entrance>
      </SafeFrame>
    </SceneExit>
  );
};
