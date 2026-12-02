// Studio Remotion: daftarkan satu <Composition> untuk setiap film di src/videos/<nama>/.
import React from "react";
import { Composition } from "remotion";
import { FilmShort as KafeRestfulFilm, FILM_FRAMES, FILM_W, FILM_H } from "./videos/kafe-restful/Film";
import {
  FilmShort as PelayanRestApiFilm,
  FILM_FRAMES as PELAYAN_FRAMES,
  FILM_W as PELAYAN_W,
  FILM_H as PELAYAN_H,
} from "./videos/pelayan-rest-api/Film";
import {
  FilmShort as PasporDigitalJwtFilm,
  FILM_FRAMES as JWT_FRAMES,
  FILM_W as JWT_W,
  FILM_H as JWT_H,
} from "./videos/paspor-digital-jwt/Film";

export const RemotionRoot: React.FC = () => (
  <>
    <Composition
      id="KafeRestful"
      component={KafeRestfulFilm}
      durationInFrames={FILM_FRAMES}
      fps={30}
      width={FILM_W}
      height={FILM_H}
    />
    <Composition
      id="PelayanRestApi"
      component={PelayanRestApiFilm}
      durationInFrames={PELAYAN_FRAMES}
      fps={30}
      width={PELAYAN_W}
      height={PELAYAN_H}
    />
    <Composition
      id="PasporDigitalJwt"
      component={PasporDigitalJwtFilm}
      durationInFrames={JWT_FRAMES}
      fps={30}
      width={JWT_W}
      height={JWT_H}
    />
  </>
);
