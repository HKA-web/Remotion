"""
Synthesizer Musik Mood Dinamis + Foley Teater + Auto-Ducked Voiceover Mixer (48 kHz Stereo).
Mendukung seluruh 6 mood panggung storytelling + 12 jenis one-shot foley tanpa file musik eksternal.

Contoh audio_plan.json (disimpan di projects/<slug>/audio/audio_plan.json; path relatif terhadap folder file JSON ini):
{
  "voice": "../voice/vo.mp3",
  "words": "../voice/words.json",
  "duration_sec": 45.0,
  "voice_delay_sec": 0.5,
  "moods": [
    { "start": 0.0, "end": 18.0, "mood": "cerah_ceria" },
    { "start": 18.0, "end": 35.0, "mood": "misteri_tegang" },
    { "start": 35.0, "end": 45.0, "mood": "drama_hangat" }
  ],
  "sfx": [
    { "time": 0.5, "type": "pop", "gain": 0.8 },
    { "time": 18.0, "type": "whoosh", "gain": 0.9 },
    { "time": 24.5, "type": "door_creak", "gain": 0.85 }
  ]
}

Pakai:
  python audio_mixer.py <audio_plan.json> <out_mix.wav>
"""
import argparse
import json
import os
import subprocess
import wave
import numpy as np
from scipy import ndimage, signal

SR = 48000


def m2f(midi: float) -> float:
    return 440.0 * (2.0 ** ((midi - 69.0) / 12.0))


def db_to_gain(db: float) -> float:
    return float(10.0 ** (db / 20.0))


def butter_filter(x: np.ndarray, cutoff, btype: str = "low", order: int = 3) -> np.ndarray:
    nyq = 0.5 * SR
    if isinstance(cutoff, (list, tuple)):
        wn = [max(0.0005, min(c / nyq, 0.99)) for c in cutoff]
    else:
        wn = max(0.0005, min(cutoff / nyq, 0.99))
    b, a = signal.butter(order, wn, btype=btype)
    return signal.lfilter(b, a, x, axis=-1)


def decode_audio_48k(path: str) -> np.ndarray:
    """Decode format audio apa pun (.mp3/.wav/.m4a) via ffmpeg ke float32 mono 48 kHz."""
    raw = subprocess.check_output(
        [
            "ffmpeg",
            "-v",
            "error",
            "-i",
            path,
            "-f",
            "f32le",
            "-ac",
            "1",
            "-ar",
            str(SR),
            "-",
        ]
    )
    return np.frombuffer(raw, dtype=np.float32).copy()


def write_wav_24bit(path: str, stereo: np.ndarray):
    os.makedirs(os.path.dirname(os.path.abspath(path)), exist_ok=True)
    clipped = np.clip(stereo.T, -1.0, 1.0)
    pcm16 = (clipped * 32767.0).astype(np.int16)
    with wave.open(path, "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(SR)
        wf.writeframes(pcm16.tobytes())


def approx_lufs(stereo: np.ndarray) -> float:
    mono = 0.5 * (stereo[0] + stereo[1])
    hp = butter_filter(mono, 60.0, "high", order=2)
    ms = float(np.mean(hp * hp))
    if ms < 1e-12:
        return -70.0
    return -0.691 + 10.0 * np.log10(ms)


def pan_mono(x: np.ndarray, p: float = 0.0) -> np.ndarray:
    ang = (np.clip(p, -1.0, 1.0) + 1.0) * (np.pi / 4.0)
    return np.vstack([x * np.cos(ang), x * np.sin(ang)])


def place_stereo(bus: np.ndarray, clip: np.ndarray, start_sec: float, gain: float = 1.0):
    if clip.ndim == 1:
        clip = pan_mono(clip, 0.0)
    i0 = int(round(start_sec * SR))
    if i0 >= bus.shape[1]:
        return
    src0 = max(0, -i0)
    dst0 = max(0, i0)
    n = min(bus.shape[1] - dst0, clip.shape[1] - src0)
    if n > 0:
        bus[:, dst0 : dst0 + n] += clip[:, src0 : src0 + n] * gain


# ---------------- Instrumen Prosedural ----------------
def tone_pad(freqs: list[float], dur: float, warm_cutoff: float = 950.0, trem_hz: float = 0.0) -> np.ndarray:
    n = max(1, int(round(dur * SR)))
    t = np.arange(n, dtype=np.float32) / SR
    acc = np.zeros(n, dtype=np.float32)
    for f in freqs:
        for det in (-0.0035, 0.0, 0.0035):
            fd = f * (1.0 + det)
            sig = 0.65 * np.sin(2 * np.pi * fd * t) + 0.35 * signal.sawtooth(2 * np.pi * fd * t, 0.5)
            acc += sig.astype(np.float32)
    acc /= max(1, len(freqs) * 3)
    acc = butter_filter(acc, warm_cutoff, "low", order=2)
    if trem_hz > 0:
        acc *= 1.0 - 0.22 * (0.5 + 0.5 * np.sin(2 * np.pi * trem_hz * t))
    att = min(int(0.45 * SR), n // 3)
    rel = min(int(0.65 * SR), n // 3)
    env = np.ones(n, dtype=np.float32)
    if att > 1:
        env[:att] = np.linspace(0, 1, att)
    if rel > 1:
        env[-rel:] = np.linspace(1, 0, rel)
    return acc * env


def tone_bell(freq: float, dur: float = 1.1) -> np.ndarray:
    n = max(1, int(round(dur * SR)))
    t = np.arange(n, dtype=np.float32) / SR
    sig = (
        0.70 * np.sin(2 * np.pi * freq * t) * np.exp(-3.2 * t)
        + 0.22 * np.sin(2 * np.pi * freq * 2.0 * t) * np.exp(-5.5 * t)
        + 0.08 * np.sin(2 * np.pi * freq * 3.0 * t) * np.exp(-8.0 * t)
    )
    att = min(int(0.008 * SR), n)
    if att > 1:
        sig[:att] *= np.linspace(0, 1, att)
    return sig.astype(np.float32)


def tone_pluck(freq: float, dur: float = 0.45) -> np.ndarray:
    n = max(1, int(round(dur * SR)))
    t = np.arange(n, dtype=np.float32) / SR
    sig = (
        0.65 * np.sin(2 * np.pi * freq * t)
        + 0.25 * np.sin(2 * np.pi * freq * 2 * t) * np.exp(-7.0 * t)
        + 0.10 * np.sin(2 * np.pi * freq * 3 * t) * np.exp(-11.0 * t)
    ) * np.exp(-5.2 * t)
    att = min(int(0.005 * SR), n)
    if att > 1:
        sig[:att] *= np.linspace(0, 1, att)
    return sig.astype(np.float32)


def render_mood_segment(mood: str, dur: float, rng: np.random.Generator) -> np.ndarray:
    n = max(1, int(round(dur * SR)))
    seg = np.zeros((2, n), dtype=np.float32)

    if mood == "cerah_ceria":
        pad = tone_pad([m2f(60), m2f(64), m2f(67)], dur, warm_cutoff=1300.0)
        place_stereo(seg, pan_mono(pad, 0.0), 0.0, 0.32)
        notes = [72, 76, 79, 81, 79, 76, 74, 76]
        t = 0.0
        idx = 0
        while t < dur - 0.25:
            nt = notes[idx % len(notes)]
            place_stereo(seg, pan_mono(tone_pluck(m2f(nt), 0.42), 0.2 if idx % 2 else -0.2), t, 0.42)
            if idx % 2 == 0:
                place_stereo(seg, pan_mono(tone_pluck(m2f(nt - 24), 0.45), 0.0), t, 0.35)
            t += 0.48
            idx += 1

    elif mood == "drama_hangat":
        pad = tone_pad([m2f(53), m2f(57), m2f(60), m2f(64)], dur, warm_cutoff=950.0, trem_hz=0.8)
        place_stereo(seg, pan_mono(pad, 0.0), 0.0, 0.46)
        notes = [69, 72, 76, 74, 72, 69]
        t = 0.2
        idx = 0
        while t < dur - 0.5:
            place_stereo(seg, pan_mono(tone_bell(m2f(notes[idx % len(notes)]), 1.4), 0.15 * ((idx % 3) - 1)), t, 0.34)
            t += 0.95
            idx += 1

    elif mood == "fantasi_ajaib":
        pad = tone_pad([m2f(55), m2f(62), m2f(66), m2f(71)], dur, warm_cutoff=1400.0, trem_hz=1.6)
        place_stereo(seg, pan_mono(pad, 0.0), 0.0, 0.42)
        notes = [74, 78, 81, 85, 86, 81, 78, 83]
        t = 0.1
        idx = 0
        while t < dur - 0.3:
            place_stereo(seg, pan_mono(tone_bell(m2f(notes[idx % len(notes)]), 1.2), rng.uniform(-0.45, 0.45)), t, 0.36)
            t += 0.42
            idx += 1

    elif mood == "aksi_panik":
        pad = tone_pad([m2f(45), m2f(52), m2f(57)], dur, warm_cutoff=1100.0, trem_hz=4.5)
        place_stereo(seg, pan_mono(pad, 0.0), 0.0, 0.44)
        notes = [57, 57, 60, 57, 62, 60, 57, 55]
        t = 0.0
        idx = 0
        while t < dur - 0.18:
            nt = notes[idx % len(notes)]
            place_stereo(seg, pan_mono(tone_pluck(m2f(nt), 0.24), -0.15 if idx % 2 else 0.15), t, 0.50)
            if idx % 4 == 0:
                th = sfx_clip("impact_thud", rng)
                place_stereo(seg, pan_mono(th, 0.0), t, 0.32)
            t += 0.26
            idx += 1

    elif mood == "misteri_tegang":
        pad = tone_pad([m2f(48), m2f(55), m2f(63)], dur, warm_cutoff=680.0, trem_hz=1.8)
        place_stereo(seg, pan_mono(pad, 0.0), 0.0, 0.48)
        notes = [72, 75, 74, 71]
        t = 0.4
        idx = 0
        while t < dur - 0.5:
            place_stereo(seg, pan_mono(tone_pluck(m2f(notes[idx % len(notes)]), 0.5), 0.25 if idx % 2 else -0.25), t, 0.30)
            t += 0.85
            idx += 1

    else:  # malam_mencekam
        pad = tone_pad([m2f(38), m2f(45), m2f(46)], dur, warm_cutoff=460.0, trem_hz=0.9)
        place_stereo(seg, pan_mono(pad, 0.0), 0.0, 0.55)
        t = 1.0
        while t < dur - 1.2:
            hb = sfx_clip("heartbeat", rng)
            place_stereo(seg, pan_mono(hb, 0.0), t, 0.26)
            t += 1.6

    # Crossfade halus di ujung segmen
    fade = min(int(0.35 * SR), n // 4)
    if fade > 2:
        seg[:, :fade] *= np.linspace(0, 1, fade)[None, :]
        seg[:, -fade:] *= np.linspace(1, 0, fade)[None, :]
    return seg


# ---------------- 12 Situational Foley SFX ----------------
def sfx_clip(kind: str, rng: np.random.Generator) -> np.ndarray:
    if kind == "whoosh":
        n = int(0.46 * SR)
        t = np.linspace(0, 0.46, n, dtype=np.float32)
        nz = butter_filter(rng.standard_normal(n).astype(np.float32), [140, 1600], "band")
        sub = np.sin(2 * np.pi * np.cumsum(np.linspace(130, 55, n)) / SR) * 0.35
        return (nz * 0.8 + sub) * (np.maximum(0.0, np.sin(np.pi * t / 0.46)) ** 1.5)

    if kind == "pop":
        n = int(0.11 * SR)
        t = np.linspace(0, 0.11, n, dtype=np.float32)
        f = np.linspace(260, 660, n)
        return (np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * t / 0.11) * np.exp(-15 * t)).astype(np.float32)

    if kind == "footstep":
        n = int(0.16 * SR)
        t = np.linspace(0, 0.16, n, dtype=np.float32)
        th = butter_filter(rng.standard_normal(n).astype(np.float32), 340, "low") * np.exp(-26 * t)
        sc = butter_filter(rng.standard_normal(n).astype(np.float32), [700, 2600], "band") * np.exp(-34 * t) * 0.35
        return (th + sc).astype(np.float32)

    if kind == "door_creak":
        n = int(0.85 * SR)
        t = np.linspace(0, 0.85, n, dtype=np.float32)
        f = 220 + 95 * np.sin(2 * np.pi * 2.2 * t)
        pulses = signal.sawtooth(2 * np.pi * np.cumsum(f) / SR)
        flt = butter_filter(pulses.astype(np.float32), [350, 1900], "band")
        return flt * (np.maximum(0.0, np.sin(np.pi * t / 0.85)) ** 0.7) * 0.6

    if kind == "thunder_boom":
        n = int(2.2 * SR)
        t = np.linspace(0, 2.2, n, dtype=np.float32)
        crack = butter_filter(rng.standard_normal(n).astype(np.float32), [250, 3200], "band") * np.exp(-7.5 * t) * 0.6
        rumble = butter_filter(rng.standard_normal(n).astype(np.float32), 180, "low") * np.exp(-1.5 * t)
        sub = np.sin(2 * np.pi * (58 * np.exp(-2.5 * t) + 28) * t) * np.exp(-2.0 * t) * 0.7
        return (crack + rumble + sub).astype(np.float32)

    if kind == "glass_shatter":
        n = int(0.75 * SR)
        out = np.zeros(n, dtype=np.float32)
        for k in range(12):
            i0 = int(rng.uniform(0, 0.22) * SR)
            ln = min(n - i0, int(0.18 * SR))
            tt = np.arange(ln, dtype=np.float32) / SR
            f0 = rng.uniform(2200, 5800)
            shard = (np.sin(2 * np.pi * f0 * tt) + 0.5 * np.sin(2 * np.pi * f0 * 1.47 * tt)) * np.exp(-22 * tt)
            out[i0 : i0 + ln] += shard * 0.35
        return out

    if kind == "magic_chime":
        n = int(1.4 * SR)
        out = np.zeros(n, dtype=np.float32)
        for k, m in enumerate([79, 83, 86, 91, 95]):
            i0 = int(k * 0.07 * SR)
            b = tone_bell(m2f(m), 1.0)
            ln = min(n - i0, len(b))
            out[i0 : i0 + ln] += b[:ln] * 0.4
        return out

    if kind == "heartbeat":
        n = int(0.65 * SR)
        out = np.zeros(n, dtype=np.float32)
        for i0, amp in [(0, 0.9), (int(0.22 * SR), 0.65)]:
            ln = min(n - i0, int(0.18 * SR))
            tt = np.arange(ln, dtype=np.float32) / SR
            th = np.sin(2 * np.pi * (68 * np.exp(-10 * tt) + 32) * tt) * np.exp(-14 * tt) * amp
            out[i0 : i0 + ln] += th
        return out

    if kind == "paper_rustle":
        n = int(0.45 * SR)
        t = np.linspace(0, 0.45, n, dtype=np.float32)
        nz = butter_filter(rng.standard_normal(n).astype(np.float32), [1100, 6200], "band")
        return nz * np.sin(np.pi * t / 0.45) * (0.6 + 0.4 * np.sin(2 * np.pi * 16 * t)) * 0.45

    if kind == "wind_gust":
        n = int(1.6 * SR)
        t = np.linspace(0, 1.6, n, dtype=np.float32)
        nz = butter_filter(rng.standard_normal(n).astype(np.float32), [220, 1100], "band")
        return nz * (np.maximum(0.0, np.sin(np.pi * t / 1.6)) ** 1.3) * 0.5

    # Default: impact_thud / crowd_gasp fallback
    n = int(0.32 * SR)
    t = np.linspace(0, 0.32, n, dtype=np.float32)
    sub = np.sin(2 * np.pi * (110 * np.exp(-14 * t) + 36) * t) * np.exp(-11 * t)
    hit = butter_filter(rng.standard_normal(n).astype(np.float32), 320, "low") * np.exp(-22 * t) * 0.5
    return (sub + hit).astype(np.float32)


def lookahead_limiter(stereo: np.ndarray, ceil_db: float = -1.2) -> np.ndarray:
    ceil = db_to_gain(ceil_db)
    peak = np.max(np.abs(stereo), axis=0)
    win = max(1, int(0.004 * SR))
    pk = ndimage.maximum_filter1d(peak, size=2 * win + 1, mode="nearest")
    gain = np.minimum(1.0, ceil / np.maximum(pk, 1e-9))
    smooth_k = max(1, int(0.035 * SR))
    gain_s = ndimage.uniform_filter1d(gain, size=smooth_k, mode="nearest")
    gain_final = np.minimum(gain, gain_s)
    return stereo * gain_final[None, :]


def main():
    parser = argparse.ArgumentParser(description="Render mix.wav (VO + Musik Mood + Foley) 48 kHz.")
    parser.add_argument("plan_json", help="File konfigurasi audio_plan.json")
    parser.add_argument("out_wav", help="File output mix.wav")
    args = parser.parse_args()

    base_dir = os.path.dirname(os.path.abspath(args.plan_json))
    with open(args.plan_json, encoding="utf-8") as f:
        plan = json.load(f)

    def resolve_p(p):
        if not p:
            return ""
        return p if os.path.isabs(p) else os.path.join(base_dir, p)

    voice_path = resolve_p(plan.get("voice", ""))
    words_path = resolve_p(plan.get("words", ""))
    voice_delay = float(plan.get("voice_delay_sec", 0.0))

    vo_mono = np.zeros(1, dtype=np.float32)
    has_vo = bool(voice_path and os.path.exists(voice_path))
    if voice_path and not has_vo:
        raise FileNotFoundError(f"File voice tidak ditemukan: {voice_path} (path harus relatif terhadap {base_dir} atau absolut)")
    if has_vo:
        vo_mono = decode_audio_48k(voice_path)

    dur_sec = float(plan.get("duration_sec", 0.0))
    if dur_sec <= 0.0:
        dur_sec = (len(vo_mono) / SR + voice_delay + 0.3) if has_vo else 10.0

    total_n = max(1, int(round(dur_sec * SR)))
    rng = np.random.default_rng(int(plan.get("seed", 2026)))

    voice_bus = np.zeros((2, total_n), dtype=np.float32)
    if has_vo:
        place_stereo(voice_bus, pan_mono(vo_mono, 0.0), voice_delay, 1.0)

    vo_lufs = approx_lufs(voice_bus) if has_vo else -18.5

    # Render Musik per Mood Segment
    music_bus = np.zeros((2, total_n), dtype=np.float32)
    moods = plan.get("moods", [{"start": 0.0, "end": dur_sec, "mood": "drama_hangat"}])
    for m in moods:
        st_s = float(m.get("start", 0.0))
        en_s = float(m.get("end", dur_sec))
        if en_s > st_s + 0.05:
            seg = render_mood_segment(m.get("mood", "drama_hangat"), en_s - st_s, rng)
            place_stereo(music_bus, seg, st_s, 1.0)

    m_lufs = approx_lufs(music_bus)
    if m_lufs > -65.0:
        music_bus *= db_to_gain((vo_lufs - 9.0) - m_lufs)

    # Word-level Ducking (-3.5 dB saat VO bicara)
    if words_path and os.path.exists(words_path):
        words = json.load(open(words_path, encoding="utf-8"))
        mask = np.zeros(total_n, dtype=np.float32)
        for w in words:
            a = max(0, int((float(w["s"]) + voice_delay - 0.08) * SR))
            b = min(total_n, int((float(w["e"]) + voice_delay + 0.16) * SR))
            if b > a:
                mask[a:b] = 1.0
        k = max(1, int(0.12 * SR))
        mask = ndimage.uniform_filter1d(mask, size=k, mode="nearest")
        duck = np.power(10.0, (-3.5 * mask) / 20.0).astype(np.float32)
        music_bus *= duck[None, :]
    elif has_vo:
        # Envelope ducking langsung dari amplitudo VO jika words.json belum ada
        env = ndimage.uniform_filter1d(np.abs(voice_bus[0]), size=int(0.15 * SR), mode="nearest")
        active = np.clip(env / (np.percentile(env, 85) + 1e-6), 0.0, 1.0)
        duck = np.power(10.0, (-3.5 * active) / 20.0).astype(np.float32)
        music_bus *= duck[None, :]

    # Render Situational Foley SFX
    sfx_bus = np.zeros((2, total_n), dtype=np.float32)
    for ev in plan.get("sfx", []):
        clip = sfx_clip(ev.get("type", "pop"), rng)
        place_stereo(
            sfx_bus,
            pan_mono(clip, float(ev.get("pan", 0.0))),
            float(ev.get("time", 0.0)),
            float(ev.get("gain", 0.85)),
        )
    s_lufs = approx_lufs(sfx_bus)
    if s_lufs > -65.0:
        sfx_bus *= min(2.5, db_to_gain((vo_lufs - 13.0) - s_lufs))

    mix = voice_bus + music_bus + sfx_bus
    mix = lookahead_limiter(mix, ceil_db=-1.2)

    # Fade-in 20 ms & fade-out 1.0 s di ujung akhir
    fi = min(int(0.02 * SR), total_n // 4)
    fo = min(int(1.0 * SR), total_n // 3)
    if fi > 1:
        mix[:, :fi] *= np.linspace(0, 1, fi)[None, :]
    if fo > 1:
        mix[:, -fo:] *= np.linspace(1, 0, fo)[None, :]

    write_wav_24bit(args.out_wav, mix)
    peak_db = 20.0 * np.log10(max(1e-9, float(np.max(np.abs(mix)))))
    rep = {
        "duration_sec": round(total_n / SR, 3),
        "voice_LUFS": round(vo_lufs, 2),
        "music_LUFS": round(approx_lufs(music_bus), 2),
        "mix_LUFS": round(approx_lufs(mix), 2),
        "peak_dBFS": round(peak_db, 2),
        "out_wav": os.path.abspath(args.out_wav),
    }
    print(json.dumps(rep))


if __name__ == "__main__":
    main()
