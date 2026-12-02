import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile } from "remotion";
import { TransitionSeries, linearTiming } from "@remotion/transitions";
import { slide } from "@remotion/transitions/slide";
import { BgMesh, Grade, Grain, Vignette } from "./components/Layers";
import { Scene1Hook } from "./scenes/Scene1Hook";
import { Scene2Webhook } from "./scenes/Scene2Webhook";
import { Scene3WebSocket } from "./scenes/Scene3WebSocket";
import { Scene4Compare } from "./scenes/Scene4Compare";
import { Scene5Payoff } from "./scenes/Scene5Payoff";

export const FILM_W = 1080;
export const FILM_H = 1920;
export const FILM_FPS = 30;

// 5 scenes aligned with VO pauses, 12-frame slide transitions:
// 360 + 588 + 519 + 510 + 321 - 4*12 = 2250 frames = 75.0s
const S1 = 360;
const S2 = 588;
const S3 = 519;
const S4 = 510;
const S5 = 321;
const TRANS = 12;

export const FILM_FRAMES = S1 + S2 + S3 + S4 + S5 - 4 * TRANS;

// Net cut points
const CUT_2 = S1 - TRANS; // 348 (11.6s)
const CUT_3 = CUT_2 + S2 - TRANS; // 924 (30.8s)
const CUT_4 = CUT_3 + S3 - TRANS; // 1431 (47.7s)
const CUT_5 = CUT_4 + S4 - TRANS; // 1929 (64.3s)

const SFX_HITS: Array<{ frame: number; file: string; vol: number }> = [
  // Scene 1 Hook
  { frame: 0, file: "bass.wav", vol: 0.45 },
  { frame: 18, file: "pop.wav", vol: 0.4 },
  { frame: 78, file: "pop.wav", vol: 0.35 },
  // Cut 2: Webhook
  { frame: CUT_2 - 3, file: "whoosh.wav", vol: 0.45 },
  { frame: CUT_2, file: "bass.wav", vol: 0.4 },
  { frame: CUT_2 + 135, file: "pop.wav", vol: 0.4 },
  { frame: CUT_2 + 205, file: "whoosh.wav", vol: 0.35 },
  { frame: CUT_2 + 375, file: "snap.wav", vol: 0.55 },
  // Cut 3: WebSocket
  { frame: CUT_3 - 3, file: "whoosh.wav", vol: 0.45 },
  { frame: CUT_3, file: "bass.wav", vol: 0.4 },
  { frame: CUT_3 + 175, file: "pop.wav", vol: 0.4 },
  { frame: CUT_3 + 195, file: "tick.wav", vol: 0.3 },
  // Cut 4: Compare
  { frame: CUT_4 - 3, file: "whoosh.wav", vol: 0.45 },
  { frame: CUT_4, file: "bass.wav", vol: 0.4 },
  { frame: CUT_4 + 70, file: "pop.wav", vol: 0.35 },
  { frame: CUT_4 + 265, file: "pop.wav", vol: 0.35 },
  // Cut 5: Payoff & CTA
  { frame: CUT_5 - 3, file: "whoosh.wav", vol: 0.45 },
  { frame: CUT_5, file: "bass.wav", vol: 0.45 },
  { frame: CUT_5 + 145, file: "pop.wav", vol: 0.45 },
];

export const WebhookVsWebsocketFilm: React.FC = () => {
  return (
    <AbsoluteFill>
      {/* Layer 1: Background mesh */}
      <BgMesh />

      {/* Layer 2 & 3: Scenes & transitions */}
      <TransitionSeries>
        <TransitionSeries.Sequence durationInFrames={S1}>
          <Scene1Hook duration={S1} />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition
          presentation={slide({ direction: "from-right" })}
          timing={linearTiming({ durationInFrames: TRANS })}
        />
        <TransitionSeries.Sequence durationInFrames={S2}>
          <Scene2Webhook duration={S2} />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition
          presentation={slide({ direction: "from-bottom" })}
          timing={linearTiming({ durationInFrames: TRANS })}
        />
        <TransitionSeries.Sequence durationInFrames={S3}>
          <Scene3WebSocket duration={S3} />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition
          presentation={slide({ direction: "from-right" })}
          timing={linearTiming({ durationInFrames: TRANS })}
        />
        <TransitionSeries.Sequence durationInFrames={S4}>
          <Scene4Compare duration={S4} />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition
          presentation={slide({ direction: "from-bottom" })}
          timing={linearTiming({ durationInFrames: TRANS })}
        />
        <TransitionSeries.Sequence durationInFrames={S5}>
          <Scene5Payoff duration={S5} />
        </TransitionSeries.Sequence>
      </TransitionSeries>

      {/* Layer 4: Color grade */}
      <Grade />

      {/* Layer 5: Grain + Vignette */}
      <Grain />
      <Vignette />

      {/* Audio: User Voice-Over + ducked music bed + synced SFX */}
      <Audio src={staticFile("webhook-vs-websocket/vo.mp3")} volume={1.0} />
      <Audio
        src={staticFile("sfx/webhook-vs-websocket/music.wav")}
        volume={0.14}
      />
      {SFX_HITS.map((hit, idx) => (
        <Sequence key={idx} from={Math.max(0, hit.frame)} durationInFrames={30}>
          <Audio
            src={staticFile(`sfx/webhook-vs-websocket/${hit.file}`)}
            volume={hit.vol}
          />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
