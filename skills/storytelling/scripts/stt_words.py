"""
Ekstraktor timestamp kata per kata dari audio voice-over untuk skill storytelling.
Prioritas 1: faster-whisper (akurasi per kata).
Fallback   : ffmpeg silencedetect + pembagian proporsional dari teks naskah (jika faster-whisper gagal/tidak tersedia).

Pakai:
  python stt_words.py <voice_audio> <out_words.json> [lang=id] [prompt_context=""] [--script-file SCRIPT_PLAIN.txt]
"""
import argparse
import json
import os
import re
import subprocess
import sys


def measure_duration(audio_path: str) -> float:
    out = subprocess.check_output(
        [
            "ffprobe",
            "-v",
            "error",
            "-show_entries",
            "format=duration",
            "-of",
            "default=noprint_wrappers=1:nokey=1",
            audio_path,
        ],
        text=True,
    ).strip()
    return float(out)


def run_whisper(audio_path: str, lang: str, prompt: str) -> list[dict]:
    import numpy as np
    from faster_whisper import WhisperModel

    # Decode via ffmpeg ke 16kHz mono float32 untuk menghindari masalah PyAV
    raw = subprocess.check_output(
        [
            "ffmpeg",
            "-v",
            "error",
            "-i",
            audio_path,
            "-f",
            "f32le",
            "-ac",
            "1",
            "-ar",
            "16000",
            "-",
        ]
    )
    audio = np.frombuffer(raw, dtype=np.float32)

    model = None
    for device, ctype in [("cuda", "float16"), ("cpu", "int8")]:
        try:
            model = WhisperModel("small", device=device, compute_type=ctype)
            # Uji cepat apakah runtime CUDA valid
            if device == "cuda":
                list(model.transcribe(audio[:16000], language=lang)[0])
            break
        except Exception as exc:
            print(f"[stt_words] {device} tidak bisa dipakai ({exc}), beralih ke CPU int8...")
            model = None

    if model is None:
        model = WhisperModel("small", device="cpu", compute_type="int8")

    segments, _ = model.transcribe(
        audio,
        language=lang,
        word_timestamps=True,
        initial_prompt=prompt or None,
        vad_filter=True,
    )
    words = []
    for seg in segments:
        for w in seg.words or []:
            tok = w.word.strip()
            if tok:
                words.append({"w": tok, "s": round(float(w.start), 3), "e": round(float(w.end), 3)})
    return words


def fallback_silencedetect(audio_path: str, script_text: str) -> list[dict]:
    dur = measure_duration(audio_path)
    proc = subprocess.run(
        ["ffmpeg", "-i", audio_path, "-af", "silencedetect=noise=-35dB:d=0.22", "-f", "null", "-"],
        capture_output=True,
        text=True,
    )
    log = proc.stderr
    starts = [float(m) for m in re.findall(r"silence_start:\s*([0-9.]+)", log)]
    ends = [float(m) for m in re.findall(r"silence_end:\s*([0-9.]+)", log)]

    # Bangun interval bicara aktif
    speech = []
    cur = 0.0
    for i, st in enumerate(starts):
        if st > cur + 0.05:
            speech.append((cur, st))
        cur = ends[i] if i < len(ends) else st
    if dur > cur + 0.05:
        speech.append((cur, dur))
    if not speech:
        speech = [(0.0, dur)]

    tokens = [t for t in re.split(r"\s+", script_text.strip()) if t]
    if not tokens:
        tokens = [f"seg_{i+1}" for i in range(len(speech))]

    total_speech = sum(b - a for a, b in speech)
    total_chars = sum(max(2, len(t)) for t in tokens)
    words = []
    tok_idx = 0
    for a, b in speech:
        seg_dur = b - a
        seg_share = max(1, round(len(tokens) * (seg_dur / max(0.01, total_speech))))
        seg_toks = tokens[tok_idx : tok_idx + seg_share]
        if not seg_toks and tok_idx < len(tokens):
            seg_toks = [tokens[tok_idx]]
        tok_idx += len(seg_toks)
        seg_chars = sum(max(2, len(t)) for t in seg_toks) or 1
        t_cur = a
        for t in seg_toks:
            w_dur = seg_dur * (max(2, len(t)) / seg_chars)
            words.append({"w": t, "s": round(t_cur, 3), "e": round(t_cur + w_dur * 0.92, 3)})
            t_cur += w_dur
    # Sisa kata jika ada
    while tok_idx < len(tokens):
        t = tokens[tok_idx]
        tok_idx += 1
        words.append({"w": t, "s": round(max(0.0, dur - 0.3), 3), "e": round(dur, 3)})
    return words


def main():
    parser = argparse.ArgumentParser(description="Ekstrak word-level timestamps ke JSON.")
    parser.add_argument("audio", help="Path file voice-over (.wav/.mp3)")
    parser.add_argument("out_json", help="Path output words.json")
    parser.add_argument("lang", nargs="?", default="id", help="Kode bahasa (default: id)")
    parser.add_argument("prompt", nargs="?", default="", help="Kata kunci / nama tokoh")
    parser.add_argument("--script-file", default="", help="File teks naskah polos untuk fallback")
    args = parser.parse_args()

    words = []
    try:
        words = run_whisper(args.audio, args.lang, args.prompt)
        print(f"[stt_words] faster-whisper selesai: {len(words)} kata -> {args.out_json}")
    except Exception as exc:
        print(f"[stt_words] faster-whisper gagal ({exc}), memakai fallback silencedetect...")
        txt = ""
        if args.script_file and os.path.exists(args.script_file):
            with open(args.script_file, encoding="utf-8") as f:
                txt = f.read()
        words = fallback_silencedetect(args.audio, txt)
        print(f"[stt_words] fallback selesai (perkiraan): {len(words)} kata -> {args.out_json}")

    os.makedirs(os.path.dirname(os.path.abspath(args.out_json)), exist_ok=True)
    with open(args.out_json, "w", encoding="utf-8") as f:
        json.dump(words, f, ensure_ascii=False, indent=2)


if __name__ == "__main__":
    main()
