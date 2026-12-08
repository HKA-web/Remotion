import React from "react";
import { AbsoluteFill } from "remotion";
import { AutoSubtitle, WordTimestamp } from "./components/AutoSubtitle";
import { CameraKeyframe, CameraStage, ParallaxLayer } from "./components/CameraStage";
import { SceneTransition, StageMood, MoodCue } from "./components/StageMood";

export type Format = "9:16" | "16:9";
export const FORMAT: Format = "9:16"; // Default 9:16; ubah ke "16:9" jika user meminta landscape
export const FILM_W = FORMAT === "9:16" ? 1080 : 1920;
export const FILM_H = FORMAT === "9:16" ? 1920 : 1080;
export const FILM_FPS = 30;
export const FILM_FRAMES = 300;

const CAMS: CameraKeyframe[] = [
  { frame: 0, x: -30, y: 0, zoom: 1.02 },
  { frame: 150, x: 45, y: -18, zoom: 1.10, rotate: 1.2 },
  { frame: 300, x: 0, y: 0, zoom: 1.04, rotate: 0 },
];

const MOOD_TIMELINE: MoodCue[] = [
  { frame: 0, mood: "cerah_ceria", spotlightX: 48, spotlightY: 45 },
  { frame: 150, mood: "fantasi_ajaib", transitionFrames: 30, spotlightX: 54, spotlightY: 44 },
];

const SAMPLE_WORDS: WordTimestamp[] = [];

export const SampleFilm: React.FC = () => {
  return (
    <AbsoluteFill>
      <CameraStage keyframes={CAMS}>
        {/* Layer 0: Ganti dengan <Img src={staticFile("plates/stage_01.png")} style={{ width: "100%", height: "100%", objectFit: "cover" }} /> */}
        <ParallaxLayer depth={-0.15} zIndex={1}>
          <AbsoluteFill
            style={{
              background: "linear-gradient(180deg, #4b6cb7 0%, #c7dcf0 62%, #7c9668 100%)",
            }}
          />
        </ParallaxLayer>

        {/* Layer 3: Tempatkan <SpriteActor ... /> hasil extract_sprites.py di sini */}
      </CameraStage>

      {/* Layer 2: Pencahayaan & atmosfer teater dinamis */}
      <StageMood timeline={MOOD_TIMELINE} />

      {/* Transisi antar-adegan & Subtitle opsional */}
      <SceneTransition cutFrames={[]} />
      <AutoSubtitle words={SAMPLE_WORDS} enabled={false} />
    </AbsoluteFill>
  );
};
