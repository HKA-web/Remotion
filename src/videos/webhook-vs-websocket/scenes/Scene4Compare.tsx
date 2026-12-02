import React from "react";
import { useCurrentFrame } from "remotion";
import { theme } from "../theme";
import {
  Card,
  Entrance,
  SafeFrame,
  SceneExit,
  WordReveal,
} from "../components/Motion";

export const Scene4Compare: React.FC<{ duration: number }> = ({ duration }) => {
  const frame = useCurrentFrame();

  // Webhook spoken ~47.7s–56.2s (local frame 0..255)
  // WebSocket spoken ~56.2s–64.3s (local frame 255..510)
  const focusWebhook = frame >= 45 && frame < 250;
  const focusWebsocket = frame >= 250;

  const webhookItems = [
    "Payment Gateway",
    "Update Sistem",
    "Notifikasi Event",
  ];
  const websocketItems = [
    "Live Chat",
    "Grafik Harga Real-Time",
    "Game Online",
  ];

  const breathe = Math.sin(frame / 25) * 4;

  return (
    <SceneExit duration={duration}>
      <SafeFrame style={{ gap: 28 }}>
        <Entrance delay={0}>
          <div
            style={{
              padding: "10px 24px",
              borderRadius: 999,
              border: `1px solid ${theme.colors.surfaceBorder}`,
              background: theme.colors.surface,
              fontFamily: theme.fonts.mono,
              fontSize: 22,
              letterSpacing: "0.12em",
              color: theme.colors.textDim,
            }}
          >
            USE CASE MATRIX
          </div>
        </Entrance>

        <WordReveal
          text="Kapan Pakai Yang Mana?"
          delay={6}
          per={4}
          heroWord="Mana?"
          heroColor={theme.colors.websocket}
          style={{
            fontFamily: theme.fonts.display,
            fontWeight: 700,
            fontSize: 72,
            lineHeight: 1.08,
            letterSpacing: "-0.03em",
            color: theme.colors.text,
            textAlign: "center",
          }}
        />

        {/* Split-screen Vertical Comparison */}
        <div
          style={{
            width: "100%",
            display: "flex",
            flexDirection: "column",
            gap: 24,
            marginTop: 8,
            transform: `translateY(${breathe}px)`,
          }}
        >
          {/* Card 1: Webhook */}
          <Entrance delay={42}>
            <Card
              heroGlowColor={focusWebhook ? theme.colors.webhook : undefined}
              borderColor={
                focusWebhook
                  ? theme.colors.webhook
                  : `${theme.colors.webhook}44`
              }
              style={{
                opacity: focusWebsocket ? 0.68 : 1,
              }}
            >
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
                    fontSize: 38,
                    color: theme.colors.webhook,
                  }}
                >
                  WEBHOOK
                </span>
                <span
                  style={{
                    padding: "6px 16px",
                    borderRadius: 999,
                    background: `${theme.colors.webhook}1F`,
                    fontFamily: theme.fonts.mono,
                    fontSize: 20,
                    color: theme.colors.webhook,
                    fontWeight: 700,
                  }}
                >
                  EVENT-DRIVEN
                </span>
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                {webhookItems.map((item, i) => (
                  <Entrance key={i} delay={70 + i * 24}>
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: 14,
                        fontFamily: theme.fonts.body,
                        fontSize: 28,
                        fontWeight: 600,
                        color: theme.colors.text,
                      }}
                    >
                      <span
                        style={{
                          width: 12,
                          height: 12,
                          borderRadius: 4,
                          background: theme.colors.webhook,
                          flexShrink: 0,
                        }}
                      />
                      {item}
                    </div>
                  </Entrance>
                ))}
              </div>
            </Card>
          </Entrance>

          {/* Card 2: WebSocket */}
          <Entrance delay={240}>
            <Card
              heroGlowColor={focusWebsocket ? theme.colors.websocket : undefined}
              borderColor={
                focusWebsocket
                  ? theme.colors.websocket
                  : `${theme.colors.websocket}44`
              }
            >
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
                    fontSize: 38,
                    color: theme.colors.websocket,
                  }}
                >
                  WEBSOCKET
                </span>
                <span
                  style={{
                    padding: "6px 16px",
                    borderRadius: 999,
                    background: `${theme.colors.websocket}1F`,
                    fontFamily: theme.fonts.mono,
                    fontSize: 20,
                    color: theme.colors.websocket,
                    fontWeight: 700,
                  }}
                >
                  REAL-TIME 2 ARAH
                </span>
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                {websocketItems.map((item, i) => (
                  <Entrance key={i} delay={265 + i * 24}>
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: 14,
                        fontFamily: theme.fonts.body,
                        fontSize: 28,
                        fontWeight: 600,
                        color: theme.colors.text,
                      }}
                    >
                      <span
                        style={{
                          width: 12,
                          height: 12,
                          borderRadius: "50%",
                          background: theme.colors.websocket,
                          flexShrink: 0,
                        }}
                      />
                      {item}
                    </div>
                  </Entrance>
                ))}
              </div>
            </Card>
          </Entrance>
        </div>
      </SafeFrame>
    </SceneExit>
  );
};
