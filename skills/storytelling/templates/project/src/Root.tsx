import React from "react";
import { Composition } from "remotion";
import { SampleFilm, FILM_FRAMES, FILM_W, FILM_H, FILM_FPS } from "./SampleFilm";

export const RemotionRoot: React.FC = () => (
  <Composition
    id="Storytelling25D"
    component={SampleFilm}
    durationInFrames={FILM_FRAMES}
    fps={FILM_FPS}
    width={FILM_W}
    height={FILM_H}
  />
);
