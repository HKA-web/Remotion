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
  Entrance,
  SafeFrame,
  SceneExit,
  WordReveal,
} from "../components/Motion";

export const Scene2Webhook: React.FC<{ duration: number }> = ({ duration }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Event trigger at local frame 135 (~16.1s)
  const eventPop = spring({
    frame: frame - 135,
    fps,
    config: theme.spring.bouncy,
  });

  // POST packet travel: frame 205 -> 310
  const packetProgress = interpolate(frame, [205, 310], [0, 1], {
    easing: theme.ease.inOut,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const packetVisible = frame >= 205 && frame <= 325;

  // Connection snaps closed at frame 375 ("ceklek! Koneksi langsung ditutup!")
  const isClosed = frame >= 375;
  const closedPop = spring({
    frame: frame - 375,
    fps,
    config: theme.spring.snappy,
  });

  const lineOpacity = isClosed
    ? interpolate(frame, [375, 392], [1, 0.22], {
        easing: theme.ease.out,
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      })
    : 1;

  const breathe = Math.sin(frame / 24) * 4;

  const benefits = [
    { label: "Hemat Resource", delay: 440 },
    { label: "Event-Driven", delay: 454 },
    { label: "Tanpa Jalur Aktif", delay: 468 },
  ];

  return (
    <SceneExit duration={duration}>
      <SafeFrame style={{ gap: 32 }}>
        {/* Tag */}
        <Entrance delay={0}>
          <div
            style={{
              padding: "10px 24px",
              borderRadius: 999,
              border: `1.5px solid ${theme.colors.webhook}66`,
              background: `${theme.colors.webhook}18`,
              fontFamily: theme.fonts.mono,
              fontSize: 22,
              fontWeight: 700,
              letterSpacing: "0.12em",
              color: theme.colors.webhook,
            }}
          >
            01 / WEBHOOK
          </div>
        </Entrance>

        {/* Title */}
        <WordReveal
          text="HTTP Request Sekali Jalan"
          delay={8}
          per={4}
          heroWord="Sekali"
          heroColor={theme.colors.webhook}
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

        {/* Blueprint Flow Diagram */}
        <Entrance delay={30} style={{ width: "100%" }}>
          <Card
            heroGlowColor={isClosed ? undefined : theme.colors.webhook}
            borderColor={`${theme.colors.webhook}55`}
            style={{
              width: "100%",
              padding: "36px 34px",
              transform: `translateY(${breathe}px)`,
            }}
          >
            {/* Event Trigger Pill */}
            <div
              style={{
                display: "flex",
                justifyContent: "center",
                marginBottom: 28,
                opacity: eventPop,
                transform: `scale(${interpolate(eventPop, [0, 1], [0.85, 1], {
                  extrapolateLeft: "clamp",
                  extrapolateRight: "clamp",
                })})`,
              }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 12,
                  padding: "12px 24px",
                  borderRadius: 16,
                  background: `${theme.colors.success}1E`,
                  border: `1.5px solid ${theme.colors.success}88`,
                  fontFamily: theme.fonts.mono,
                  fontSize: 24,
                  color: theme.colors.success,
                  fontWeight: 700,
                }}
              >
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                  <circle
                    cx="12"
                    cy="12"
                    r="10"
                    stroke={theme.colors.success}
                    strokeWidth="2.4"
                  />
                  <path
                    d="M7.5 12.5L10.5 15.5L16.5 9"
                    stroke={theme.colors.success}
                    strokeWidth="2.4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
                EVENT: payment.success
              </div>
            </div>

            {/* Nodes + Pipe */}
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: 18,
              }}
            >
              {/* Sender Node */}
              <div
                style={{
                  width: 230,
                  padding: "22px 18px",
                  borderRadius: 20,
                  background: theme.colors.bgAlt,
                  border: `1.5px solid ${theme.colors.surfaceBorder}`,
                  textAlign: "center",
                }}
              >
                <div
                  style={{
                    fontFamily: theme.fonts.mono,
                    fontSize: 18,
                    color: theme.colors.webhook,
                    marginBottom: 6,
                  }}
                >
                  SENDER
                </div>
                <div
                  style={{
                    fontFamily: theme.fonts.display,
                    fontSize: 28,
                    fontWeight: 700,
                    color: theme.colors.text,
                  }}
                >
                  Server A
                </div>
              </div>

              {/* Connection Track */}
              <div
                style={{
                  flex: 1,
                  height: 70,
                  position: "relative",
                  display: "flex",
                  alignItems: "center",
                }}
              >
                <div
                  style={{
                    width: "100%",
                    height: 4,
                    borderTop: `4px dashed ${theme.colors.webhook}`,
                    opacity: lineOpacity,
                  }}
                />

                {/* Moving POST Packet */}
                {packetVisible && (
                  <div
                    style={{
                      position: "absolute",
                      left: `${packetProgress * 64}%`,
                      top: -12,
                      padding: "8px 16px",
                      borderRadius: 12,
                      background: theme.colors.webhook,
                      color: theme.colors.bg,
                      fontFamily: theme.fonts.mono,
                      fontWeight: 700,
                      fontSize: 20,
                      whiteSpace: "nowrap",
                    }}
                  >
                    POST →
                  </div>
                )}

                {/* Closed Lock / Snap Badge */}
                {isClosed && (
                  <div
                    style={{
                      position: "absolute",
                      left: "50%",
                      top: "50%",
                      transform: `translate(-50%, -50%) scale(${closedPop})`,
                      opacity: closedPop,
                      padding: "8px 18px",
                      borderRadius: 999,
                      background: theme.colors.bg,
                      border: `2px solid ${theme.colors.danger}`,
                      color: theme.colors.danger,
                      fontFamily: theme.fonts.mono,
                      fontWeight: 700,
                      fontSize: 20,
                      whiteSpace: "nowrap",
                    }}
                  >
                    CLOSED ✕
                  </div>
                )}
              </div>

              {/* Receiver Node */}
              <div
                style={{
                  width: 230,
                  padding: "22px 18px",
                  borderRadius: 20,
                  background: theme.colors.bgAlt,
                  border: `1.5px solid ${
                    frame >= 310 ? theme.colors.webhook : theme.colors.surfaceBorder
                  }`,
                  textAlign: "center",
                }}
              >
                <div
                  style={{
                    fontFamily: theme.fonts.mono,
                    fontSize: 18,
                    color: theme.colors.textDim,
                    marginBottom: 6,
                  }}
                >
                  CALLBACK URL
                </div>
                <div
                  style={{
                    fontFamily: theme.fonts.display,
                    fontSize: 28,
                    fontWeight: 700,
                    color: theme.colors.text,
                  }}
                >
                  Server B
                </div>
              </div>
            </div>

            {/* Status Line */}
            <div
              style={{
                marginTop: 28,
                textAlign: "center",
                fontFamily: theme.fonts.mono,
                fontSize: 23,
                color: isClosed ? theme.colors.text : theme.colors.textDim,
              }}
            >
              {isClosed
                ? "200 OK diterima — koneksi langsung diputus"
                : frame >= 205
                ? "Mengirim payload JSON ke endpoint tujuan..."
                : "Menunggu event terjadi..."}
            </div>
          </Card>
        </Entrance>

        {/* Staggered Benefit Pills */}
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            gap: 16,
            justifyContent: "center",
          }}
        >
          {benefits.map((b, i) => (
            <Entrance key={i} delay={b.delay}>
              <div
                style={{
                  padding: "14px 26px",
                  borderRadius: 999,
                  background: theme.colors.surface,
                  border: `1px solid ${theme.colors.webhook}55`,
                  fontFamily: theme.fonts.body,
                  fontSize: 26,
                  fontWeight: 600,
                  color: theme.colors.text,
                }}
              >
                {b.label}
              </div>
            </Entrance>
          ))}
        </div>
      </SafeFrame>
    </SceneExit>
  );
};
