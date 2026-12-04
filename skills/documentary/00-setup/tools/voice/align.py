#!/usr/bin/env python3
"""Word-level alignment via faster-whisper (supports Indonesian, English, etc.).
Usage: align.py audio.wav script.txt out.json [--lang id|en|auto]
Outputs: [{word, start, end}] in seconds, matching Documentary Studio timeline schema.
"""
import argparse
import json
import os
import subprocess
import sys
import numpy as np
from faster_whisper import WhisperModel

sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))
from ffmpeg_util import ffmpeg_bin  # noqa: E402


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("wav")
    ap.add_argument("script")
    ap.add_argument("out")
    ap.add_argument("--lang", default="id", help="Language code (id, en, or auto)")
    args = ap.parse_args()

    prompt = open(args.script, encoding="utf-8").read()[:400].strip() or None
    raw = subprocess.run(
        [ffmpeg_bin(), "-v", "error", "-i", args.wav, "-ac", "1", "-ar", "16000", "-f", "s16le", "-"],
        capture_output=True,
        check=True,
    ).stdout
    audio = np.frombuffer(raw, np.int16).astype(np.float32) / 32768.0
    lang = None if args.lang == "auto" else args.lang

    def run_whisper(model: WhisperModel):
        segs, _ = model.transcribe(
            audio,
            language=lang,
            word_timestamps=True,
            beam_size=5,
            vad_filter=False,
            initial_prompt=prompt,
        )
        return [
            {"word": w.word.strip(), "start": round(w.start, 3), "end": round(w.end, 3)}
            for s in segs
            for w in s.words
            if w.word.strip()
        ]

    try:
        res = run_whisper(WhisperModel("medium", device="cuda", compute_type="float16"))
    except Exception:
        res = run_whisper(WhisperModel("medium", device="cpu", compute_type="int8"))

    os.makedirs(os.path.dirname(os.path.abspath(args.out)), exist_ok=True)
    with open(args.out, "w", encoding="utf-8") as f:
        json.dump(res, f, ensure_ascii=False, indent=1)
    last_end = res[-1]["end"] if res else 0
    print(f"{len(res)} words aligned, last end {last_end}s -> {args.out}")


if __name__ == "__main__":
    main()
