// Engine komposisi Remotion + three.js bersama untuk seluruh film studio:
//   InkPass -> lens blur pre + main -> [bloom (emissive only) + NEUTRAL tone mapping + colour grade], MSAA 4.
// Setiap proyek film cukup memanggil createFilm({ W, H, TOTAL, FLASH_AT, SHOTS, layersAt, dofAt, loadKit, createWorld }).
import React, { useEffect, useMemo, useState } from "react";
import * as THREE from "three";
import { AbsoluteFill, continueRender, delayRender, getInputProps, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useFrame, useThree } from "@react-three/fiber";
import {
  BlendFunction, BloomEffect, ToneMappingEffect, ToneMappingMode,
  EffectComposer, RenderPass, EffectPass, Effect,
} from "postprocessing";
import { InkPass, noInkFallback } from "./ink";
import { LensBlur, GrainEffect } from "./lensblur";
import { GradeEffect, GRADES, GRADE_STRENGTH, gradeFor } from "./grade";
import { Kit } from "./build";

export type FilmWorld = {
  root: THREE.Object3D;
  update: (id: number, f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene) => THREE.Vector3;
};

export type FilmConfig = {
  W: number;
  H: number;
  TOTAL: number;
  FLASH_AT: number;
  SHOTS: { light: "day" | "golden" }[];
  layersAt: (f: number) => { id: number; alpha: number }[];
  dofAt: (f: number) => { cInf: number; focus?: (f: number) => [number, number, number] };
  loadKit: () => Promise<Kit>;
  createWorld: (kit: Kit) => FilmWorld;
};

type PostToggles = { comp: boolean; ink: boolean; lens: boolean; pre: boolean; bloom: boolean; grade: boolean; grain: boolean };
const toggles = (): PostToggles => ({
  comp: true, ink: true, lens: false, pre: true, bloom: true, grade: true, grain: false,
  ...((getInputProps() as { post?: Partial<PostToggles> }).post ?? {}),
});

const makeBloom = () => {
  const b = new BloomEffect({ blendFunction: BlendFunction.ADD, intensity: 0.5, luminanceThreshold: 1.0, luminanceSmoothing: 0.2, mipmapBlur: true, levels: 6, radius: 0.6 });
  const mip = b.mipmapBlurPass;
  const setSize = mip.setSize.bind(mip);
  mip.setSize = (w: number, h: number) => { const k = 1080 / Math.max(1, Math.min(w, h)); setSize(Math.round(w * k), Math.round(h * k)); };
  return b;
};

const fwd = new THREE.Vector3(), fpt = new THREE.Vector3();
const dprOverride = () => (getInputProps() as { post?: { dpr?: number } }).post?.dpr;

export function createFilm(cfg: FilmConfig): React.FC {
  const { W, H, FLASH_AT, SHOTS, layersAt, dofAt, loadKit, createWorld } = cfg;

  const useKit = () => {
    const [kit, setKit] = useState<Kit | null>(null);
    const [handle] = useState(() => delayRender("film kit"));
    useEffect(() => { loadKit().then((k) => { setKit(k); continueRender(handle); }); }, [handle]);
    return kit;
  };

  const Inner: React.FC<{ id: number; kit: Kit }> = ({ id, kit }) => {
    const f = useCurrentFrame();
    const { camera, scene } = useThree();
    const world = useMemo(() => createWorld(kit), [kit]);
    const target = useMemo(() => new THREE.Vector3(), []);
    const on = useMemo(toggles, []);
    const fx = useMemo(() => ({
      ink: new InkPass(scene, camera as THREE.PerspectiveCamera),
      lens: new LensBlur({ maxCoC: 24, nearScale: 1.2 }),
      bloom: makeBloom(),
      tone: new ToneMappingEffect({ mode: ToneMappingMode.NEUTRAL }),
      grade: new GradeEffect(GRADES.day, GRADE_STRENGTH.day),
      grain: new GrainEffect({ amount: 0.025, cellPx: 1.5 }),
    }), [camera, scene]);
    useEffect(() => () => fx.ink.dispose(), [fx]);
    const { gl, size } = useThree();
    const composer = useMemo(() => {
      const c = new EffectComposer(gl, { multisampling: 4, frameBufferType: THREE.HalfFloatType });
      const cam = camera as THREE.PerspectiveCamera;
      c.addPass(new RenderPass(scene, cam));
      if (on.comp) {
        if (on.ink) c.addPass(fx.ink);
        if (on.lens && on.pre) c.addPass(new EffectPass(cam, fx.lens.pre));
        if (on.lens) c.addPass(new EffectPass(cam, fx.lens.main));
        const last: Effect[] = [];
        if (on.bloom) last.push(fx.bloom);
        last.push(fx.tone);
        if (on.grade) last.push(fx.grade);
        if (on.grain) last.push(fx.grain);
        c.addPass(new EffectPass(cam, ...last));
      }
      return c;
    }, [gl, scene, camera, fx, on]);
    useEffect(() => { composer.setSize(size.width, size.height); }, [composer, size.width, size.height]);
    useFrame(() => { composer.render(); }, 1);
    const cam = camera as THREE.PerspectiveCamera;
    target.copy(world.update(id, f, cam, scene));
    noInkFallback(world.root);
    const d = dofAt(f);
    cam.getWorldDirection(fwd);
    if (d.focus) fpt.set(...d.focus(f)); else fpt.copy(target);
    fx.lens.focus = Math.max(0.3, fpt.sub(cam.position).dot(fwd));
    fx.lens.cInf = d.cInf;
    gradeFor(fx.grade, SHOTS[id - 1].light);
    fx.grain.seed = f;
    return <primitive object={world.root} dispose={null} />;
  };

  const ShotView: React.FC<{ id: number; kit: Kit; alpha: number }> = ({ id, kit, alpha }) => (
    <AbsoluteFill style={{ opacity: alpha }}>
      <ThreeCanvas
        width={W}
        height={H}
        {...(dprOverride() ? { dpr: dprOverride() } : {})}
        shadows
        gl={{ antialias: false, stencil: false, powerPreference: "high-performance", toneMappingExposure: 1.0 }}
        camera={{ fov: 40, near: 0.2, far: 1500 }}
      >
        <Inner id={id} kit={kit} />
      </ThreeCanvas>
    </AbsoluteFill>
  );

  const FilmComp: React.FC = () => {
    const f = useCurrentFrame();
    const kit = useKit();
    if (!kit) return null;
    const flash = f >= FLASH_AT && f < FLASH_AT + 4 ? [1, 0.75, 0.45, 0.2][f - FLASH_AT] : 0;
    return (
      <AbsoluteFill style={{ background: "#cfe3f2" }}>
        {layersAt(f).map((l, i) => <ShotView key={i ? "over" : "base"} id={l.id} kit={kit} alpha={l.alpha} />)}
        {flash > 0 && <AbsoluteFill style={{ background: "#ffffff", opacity: flash }} />}
      </AbsoluteFill>
    );
  };

  return FilmComp;
}
