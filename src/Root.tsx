// Studio Remotion: daftarkan satu <Composition> untuk setiap film di src/videos/<nama>/.
import React from "react";
import { Composition } from "remotion";
import { FilmShort as KafeRestfulFilm, FILM_FRAMES, FILM_W, FILM_H } from "./videos/kafe-restful/Film";
import {
  WebhookVsWebsocketFilm,
  FILM_FRAMES as WH_FRAMES,
  FILM_W as WH_W,
  FILM_H as WH_H,
  FILM_FPS as WH_FPS,
} from "./videos/webhook-vs-websocket/Film";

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
      id="WebhookVsWebSocket"
      component={WebhookVsWebsocketFilm}
      durationInFrames={WH_FRAMES}
      fps={WH_FPS}
      width={WH_W}
      height={WH_H}
    />
  </>
);
