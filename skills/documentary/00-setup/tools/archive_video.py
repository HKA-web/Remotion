#!/usr/bin/env python3
"""Archive a built documentary video out of the core skill into projects/<slug>/ and clean core engine.

Usage:
  python archive_video.py <slug> [--keep-root]

Moves:
  skills/documentary/00-setup/engine/src/videos/<slug> -> projects/<slug>/src
  skills/documentary/00-setup/engine/public/<slug>     -> projects/<slug>/public
Deletes ephemeral render caches:
  outputs/<slug>/.chunks_* and skills/documentary/99-exports/.chunks_*
Resets:
  skills/documentary/00-setup/engine/src/Root.tsx back to SelfTest-only core state (unless --keep-root).
"""
import argparse
import glob
import os
import shutil

ROOT_CLEAN = """import React from "react";
import { Composition } from "remotion";
import { SelfTest } from "./selftest/SelfTest";
// VIDEO-REGISTRY: Claude adds one <Composition> per video below (id = slug in PascalCase, duration from timeline.json).
export const Root: React.FC = () => <>
  <Composition id="SelfTest" component={SelfTest} width={1920} height={1080} fps={30} durationInFrames={120} />
</>;
"""


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("slug", help="Video project slug, e.g. mary-celeste-1872")
    ap.add_argument("--keep-root", action="store_true", help="Do not reset engine Root.tsx")
    args = ap.parse_args()

    tools_dir = os.path.dirname(os.path.abspath(__file__))
    skill_dir = os.path.abspath(os.path.join(tools_dir, "..", ".."))
    repo_root = os.path.abspath(os.path.join(skill_dir, "..", ".."))
    engine_dir = os.path.join(skill_dir, "00-setup", "engine")
    proj_dir = os.path.join(repo_root, "projects", args.slug)
    out_dir = os.path.join(repo_root, "outputs", args.slug)
    os.makedirs(proj_dir, exist_ok=True)

    moves = [
        (os.path.join(engine_dir, "src", "videos", args.slug), os.path.join(proj_dir, "src")),
        (os.path.join(engine_dir, "public", args.slug), os.path.join(proj_dir, "public")),
    ]
    for src, dst in moves:
        if os.path.exists(src):
            if os.path.exists(dst):
                shutil.rmtree(dst)
            shutil.move(src, dst)
            print(f"archived: {src} -> {dst}")

    for pattern in [
        os.path.join(out_dir, ".chunks_*"),
        os.path.join(skill_dir, "99-exports", ".chunks_*"),
    ]:
        for path in glob.glob(pattern):
            shutil.rmtree(path, ignore_errors=True)
            print(f"cleaned cache: {path}")

    if not args.keep_root:
        root_tsx = os.path.join(engine_dir, "src", "Root.tsx")
        with open(root_tsx, "w", encoding="utf-8") as f:
            f.write(ROOT_CLEAN)
        print(f"reset: {root_tsx}")

    print(f"DONE archiving {args.slug} -> {proj_dir}")


if __name__ == "__main__":
    main()
