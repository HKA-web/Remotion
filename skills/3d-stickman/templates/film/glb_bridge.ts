// Jembatan pemuat karakter 3D Custom (.glb dari Blender) ke Three.js + Remotion.
// - Memakai staticFile() agar aman di dalam bundle Remotion.
// - Memakai SkeletonUtils.clone() supaya satu aset .glb bisa dipakai banyak karakter sekaligus.
// - Memakai AnimationMixer.setTime(t) secara deterministik per frame (aman untuk render paralel Remotion).
// - Default shading: toon = true, ink = true (two-tone + garis tinta agar menyatu dengan dunia 3d-stickman).
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { clone as cloneSkeleton } from "three/examples/jsm/utils/SkeletonUtils.js";
import { staticFile } from "remotion";
import { twoTone } from "./shade";
import { NOINK } from "./ink";

export type GlbAsset = {
  scene: THREE.Group;
  animations: THREE.AnimationClip[];
};

export type GlbActorOpts = {
  scale?: number;
  /** true (default) = konversi material ke shading two-tone milik 3d-stickman; false = pertahankan PBR Blender */
  toon?: boolean;
  /** true (default) = ikut digaris tinta oleh InkPass; false = tanpa garis tinta (layer NOINK) */
  ink?: boolean;
};

const loader = new GLTFLoader();
const cache = new Map<string, Promise<GlbAsset>>();

/** Muat file .glb dari folder public/ (contoh: "models/hero.glb") dengan cache. */
export function loadGlb(publicPath: string): Promise<GlbAsset> {
  let pending = cache.get(publicPath);
  if (!pending) {
    const url = staticFile(publicPath.replace(/^\/+/, ""));
    pending = loader.loadAsync(url).then((gltf) => ({
      scene: gltf.scene,
      animations: gltf.animations ?? [],
    }));
    cache.set(publicPath, pending);
  }
  return pending;
}

function toToonMaterial(src: THREE.Material): THREE.Material {
  const s = src as THREE.MeshStandardMaterial;
  const mat = new THREE.MeshLambertMaterial({
    color: s.color ? s.color.clone() : new THREE.Color("#ffffff"),
    map: s.map ?? null,
    side: s.side,
    alphaTest: s.alphaTest,
    transparent: s.transparent,
    opacity: s.opacity,
  });
  return twoTone(mat);
}

/** Instans karakter .glb yang bisa dipose secara deterministik per frame di World.update(). */
export class GlbActor {
  readonly group: THREE.Group;
  private mixer: THREE.AnimationMixer;
  private clips = new Map<string, THREE.AnimationClip>();
  private actions = new Map<string, THREE.AnimationAction>();

  constructor(asset: GlbAsset, opts: GlbActorOpts = {}) {
    const { scale = 1, toon = true, ink = true } = opts;
    this.group = cloneSkeleton(asset.scene) as THREE.Group;
    this.group.scale.setScalar(scale);

    this.group.traverse((obj) => {
      const m = obj as THREE.Mesh;
      if (!m.isMesh) return;
      m.castShadow = true;
      m.receiveShadow = true;
      if (!ink) m.layers.set(NOINK);
      if (toon && m.material) {
        m.material = Array.isArray(m.material)
          ? m.material.map(toToonMaterial)
          : toToonMaterial(m.material);
      }
    });

    this.mixer = new THREE.AnimationMixer(this.group);
    for (const clip of asset.animations) {
      this.clips.set(clip.name, clip);
      this.actions.set(clip.name, this.mixer.clipAction(clip));
    }
  }

  /** Daftar nama klip animasi yang tersedia di .glb ini. */
  clipNames(): string[] {
    return Array.from(this.clips.keys());
  }

  /**
   * Terapkan pose animasi pada waktu absolut t (detik).
   * Deterministik penuh: aman untuk stills.mjs dan render paralel Remotion.
   */
  pose(clipName: string, t: number, loop = true) {
    const clip = this.clips.get(clipName) ?? this.clips.values().next().value;
    if (!clip) return;
    const action = this.actions.get(clip.name)!;
    this.mixer.stopAllAction();
    action.reset();
    action.enabled = true;
    action.setEffectiveWeight(1);
    action.play();
    const dur = Math.max(1e-4, clip.duration);
    const localT = loop ? ((t % dur) + dur) % dur : Math.max(0, Math.min(t, dur));
    this.mixer.setTime(localT);
  }
}
