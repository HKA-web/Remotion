#!/usr/bin/env python3
"""Locate ffmpeg and ffprobe binaries (PATH first, then Remotion compositor binaries)."""
import glob
import os
import shutil

_ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
_WORKSPACE_ROOT = os.path.abspath(os.path.join(_ROOT, "..", ".."))


def _find_remotion_bin(name: str) -> str | None:
    exe = f"{name}.exe" if os.name == "nt" else name
    patterns = [
        os.path.join(_ROOT, "00-setup", "engine", "node_modules", "@remotion", "compositor-*", exe),
        os.path.join(_WORKSPACE_ROOT, "node_modules", "@remotion", "compositor-*", exe),
    ]
    for pat in patterns:
        hits = sorted(glob.glob(pat))
        if hits:
            return hits[0]
    return None


def ffmpeg_bin() -> str:
    return shutil.which("ffmpeg") or _find_remotion_bin("ffmpeg") or "ffmpeg"


def ffprobe_bin() -> str:
    return shutil.which("ffprobe") or _find_remotion_bin("ffprobe") or "ffprobe"


if __name__ == "__main__":
    print("ffmpeg :", ffmpeg_bin())
    print("ffprobe:", ffprobe_bin())
