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
import {
  MengapaRustFilm,
  FILM_FRAMES as RUST_FRAMES,
  FILM_W as RUST_W,
  FILM_H as RUST_H,
  FILM_FPS as RUST_FPS,
} from "./videos/mengapa-rust/Film";
import {
  RestVsSoapFilm,
  FILM_FRAMES as REST_SOAP_FRAMES,
  FILM_W as REST_SOAP_W,
  FILM_H as REST_SOAP_H,
  FILM_FPS as REST_SOAP_FPS,
} from "./videos/rest-vs-soap/Film";
import {
  RestfulApiFilm,
  FILM_FRAMES as RESTFUL_API_FRAMES,
  FILM_W as RESTFUL_API_W,
  FILM_H as RESTFUL_API_H,
  FILM_FPS as RESTFUL_API_FPS,
} from "./videos/restful-api/Film";
import {
  LaravelRustFilm,
  FILM_FRAMES as LARAVEL_RUST_FRAMES,
  FILM_W as LARAVEL_RUST_W,
  FILM_H as LARAVEL_RUST_H,
  FILM_FPS as LARAVEL_RUST_FPS,
} from "./videos/laravel-rust/Film";
import {
  CerminAntikFilm,
  FILM_FRAMES as CERMIN_FRAMES,
  FILM_W as CERMIN_W,
  FILM_H as CERMIN_H,
  FILM_FPS as CERMIN_FPS,
} from "./videos/cermin-antik-kota-tua/Film";
import {
  PesugihanJuraganDarmoFilm,
  FILM_FRAMES as PESUGIHAN_FRAMES,
  FILM_W as PESUGIHAN_W,
  FILM_H as PESUGIHAN_H,
  FILM_FPS as PESUGIHAN_FPS,
} from "./videos/pesugihan-juragan-darmo/Film";
import {
  ExpectationLyricCodeFilm,
  FILM_FRAMES as EXP_FRAMES,
  FILM_W as EXP_W,
  FILM_H as EXP_H,
  FILM_FPS as EXP_FPS,
} from "./videos/expectation-lyric-code/Film";
import {
  FilmShort as Yamaguchi1945Film,
  FILM_FRAMES as YMG_FRAMES,
  FILM_W as YMG_W,
  FILM_H as YMG_H,
} from "./videos/yamaguchi-1945/Film";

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
    <Composition
      id="MengapaRust"
      component={MengapaRustFilm}
      durationInFrames={RUST_FRAMES}
      fps={RUST_FPS}
      width={RUST_W}
      height={RUST_H}
    />
    <Composition
      id="RestVsSoap"
      component={RestVsSoapFilm}
      durationInFrames={REST_SOAP_FRAMES}
      fps={REST_SOAP_FPS}
      width={REST_SOAP_W}
      height={REST_SOAP_H}
    />
    <Composition
      id="RestfulApi"
      component={RestfulApiFilm}
      durationInFrames={RESTFUL_API_FRAMES}
      fps={RESTFUL_API_FPS}
      width={RESTFUL_API_W}
      height={RESTFUL_API_H}
    />
    <Composition
      id="LaravelRust"
      component={LaravelRustFilm}
      durationInFrames={LARAVEL_RUST_FRAMES}
      fps={LARAVEL_RUST_FPS}
      width={LARAVEL_RUST_W}
      height={LARAVEL_RUST_H}
    />
    <Composition
      id="CerminAntikKotaTua"
      component={CerminAntikFilm}
      durationInFrames={CERMIN_FRAMES}
      fps={CERMIN_FPS}
      width={CERMIN_W}
      height={CERMIN_H}
    />
    <Composition
      id="PesugihanJuraganDarmo"
      component={PesugihanJuraganDarmoFilm}
      durationInFrames={PESUGIHAN_FRAMES}
      fps={PESUGIHAN_FPS}
      width={PESUGIHAN_W}
      height={PESUGIHAN_H}
    />
    <Composition
      id="ExpectationLyricCode"
      component={ExpectationLyricCodeFilm}
      durationInFrames={EXP_FRAMES}
      fps={EXP_FPS}
      width={EXP_W}
      height={EXP_H}
    />
    <Composition
      id="Yamaguchi1945"
      component={Yamaguchi1945Film}
      durationInFrames={YMG_FRAMES}
      fps={30}
      width={YMG_W}
      height={YMG_H}
    />
  </>
);
