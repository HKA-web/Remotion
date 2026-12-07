#!/usr/bin/env python3
"""Chunked, resumable Remotion renderer for long documentary videos (cross-platform).
Usage: python render_long.py <CompId> <out.mp4> <mix.wav> [chunk_seconds=60] [scale=1]
Run from 00-setup/engine (or anywhere: it resolves engine automatically).
"""
import os
import re
import subprocess
import sys

TOOLS_DIR = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, TOOLS_DIR)
from ffmpeg_util import ffmpeg_bin, ffprobe_bin  # noqa: E402


def main() -> None:
    if len(sys.argv) < 4:
        print("usage: render_long.py <CompId> <out.mp4> <mix.wav> [chunk_seconds=60] [scale=1]")
        sys.exit(1)

    comp = sys.argv[1]
    out = os.path.abspath(sys.argv[2])
    mix = os.path.abspath(sys.argv[3])
    chunk_sec = int(sys.argv[4]) if len(sys.argv) > 4 else 60
    scale = sys.argv[5] if len(sys.argv) > 5 else "1"

    engine_dir = os.path.abspath(os.path.join(TOOLS_DIR, "..", "engine"))
    fps = 30
    npx = "npx.cmd" if os.name == "nt" else "npx"

    res = subprocess.run(
        [npx, "remotion", "compositions"],
        cwd=engine_dir,
        capture_output=True,
        text=True,
        encoding='utf-8',
        errors='replace',
        check=True,
    )
    total = None
    out_text = (res.stdout or '') + chr(10) + (res.stderr or '')
    for line in out_text.splitlines():
        parts = line.split()
        if parts and parts[0] == comp:
            for tok in parts[1:]:
                if re.fullmatch(r"\d+", tok):
                    val = int(tok)
                    if val > 60 or tok == parts[-1]:
                        total = val
            if total is None and len(parts) >= 4 and parts[3].isdigit():
                total = int(parts[3])
            break

    if not total:
        print(f"composition {comp} not found")
        sys.exit(1)

    chunks_dir = os.path.join(os.path.dirname(out), f".chunks_{comp}")
    os.makedirs(chunks_dir, exist_ok=True)
    list_path = os.path.join(chunks_dir, "list.txt")

    n = chunk_sec * fps
    conc = str(max(1, min(6, os.cpu_count() or 2)))
    i = 0
    s = 0
    entries = []
    while s < total:
        e = min(total - 1, s + n - 1)
        part = os.path.join(chunks_dir, f"part_{i:03d}.mp4")
        if not (os.path.exists(part) and os.path.getsize(part) > 0):
            print(f"chunk {i}: frames {s}-{e}")
            subprocess.run(
                [
                    npx,
                    "remotion",
                    "render",
                    comp,
                    part,
                    f"--frames={s}-{e}",
                    f"--scale={scale}",
                    f"--concurrency={conc}",
                    "--crf=23",
                    "--muted",
                    "--log=error",
                ],
                cwd=engine_dir,
                check=True,
                encoding='utf-8',
                errors='replace',
            )
        norm_part = part.replace("\\", "/")
        entries.append(f"file '{norm_part}'")
        s = e + 1
        i += 1

    with open(list_path, "w", encoding="utf-8") as f:
        f.write("\n".join(entries) + "\n")

    os.makedirs(os.path.dirname(out), exist_ok=True)
    subprocess.run(
        [
            ffmpeg_bin(),
            "-y",
            "-v",
            "error",
            "-f",
            "concat",
            "-safe",
            "0",
            "-i",
            list_path,
            "-i",
            mix,
            "-map",
            "0:v",
            "-map",
            "1:a",
            "-c:v",
            "copy",
            "-c:a",
            "aac",
            "-b:a",
            "256k",
            "-shortest",
            out,
        ],
        check=True,
    )
    dur = subprocess.check_output(
        [ffprobe_bin(), "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", out],
        text=True,
    ).strip()
    print(f"DONE -> {out} ({dur} s)")


if __name__ == "__main__":
    main()
