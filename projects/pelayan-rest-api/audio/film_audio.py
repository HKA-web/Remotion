# Soundtrack orisinal & SFX hasil sintesis untuk "Pelayan Restoran Bernama REST API" (9:16, 96.50 s).
# Tema bistro C mayor (116 bpm), ketegangan dapur + ledakan besar, jeda hening komedi saat kunci bocor,
# dan reprise hangat saat Pelayan REST API menjaga dapur tetap aman.
# Mix: VO asli (gain tidak diubah), musik -8 LU (ducking -3 dB saat bicara), SFX -14 LU, limiter -1.2 dBTP.
import os
import sys
import json
import numpy as np
from scipy import signal
from scipy.ndimage import maximum_filter1d

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
STUDIO_ROOT = os.path.dirname(os.path.dirname(ROOT))
ENGINE_DIR = os.path.join(STUDIO_ROOT, "audio-engine")
if ENGINE_DIR not in sys.path:
    sys.path.insert(0, ENGINE_DIR)

from dsp import (
    SR, ns, rng, pan, place, fades, dbg, make_ir, convolve_st,
    lp, hp, bp, st, integrated, true_peak, read_wav, write_wav,
)
import instruments as I
import sfx_gen as X

OUT = os.path.join(HERE, "out")
os.makedirs(OUT, exist_ok=True)

FPS, TOTAL = 30, 2895
DUR = TOTAL / FPS
N = ns(DUR)
F = I.m2f
R0 = rng(2027)
def R():
    return rng(int(R0.integers(1 << 30)))

# ---------------- konstanta gambar (sama persis dengan story.ts) ----------------
FLASH = 211 / FPS
T_CLICK_BTN = 1.32
T_TOUCH_DB = 4.34
T_NO_WAITER = 16.88
T_RUSH_IN = 19.50
T_FRIDGE_OPEN = 24.42
T_CHANGE_RECIPE = 30.52
T_PRICE_ZERO = 32.42
T_MESS_BOOKS = 34.62
T_EXPLODE = 37.00
T_CONFUSED = 39.64
T_MODERN_RULE = 47.06
T_UNPACK_KEY = 53.42
T_WAITER_ENTER = 57.32
T_SIT_MENU = 61.08
T_PASS_ORDER = 63.96
T_CHECK_AUTH = 67.02
T_LOCKED_KITCHEN = 69.34
T_SERVE_NEAT = 71.84
T_SCALE_KITCHEN = 78.28
T_NO_COOK = 82.48
T_ORDER_APP = 85.88
T_POLITE_GUEST = 89.08
T_SAFE_KITCHEN = 94.02

CUTS = [130, 211, 360, 464, 560, 671, 835, 956, 1080, 1160, 1332, 1478, 1686, 1805, 1995, 2056, 2146, 2256, 2440, 2535, 2670]

cues = []
def cue(t, what):
    cues.append((t, what))

# =====================================================================================================================
# MUSIK ORISINAL: Tema Bistro C mayor ceria (116 bpm, Q = 0.5172 s)
# =====================================================================================================================
class Band:
    def __init__(self):
        self.tr = {}
    def add(self, name, x, t, p=0.0, g=1.0):
        if name not in self.tr:
            self.tr[name] = np.zeros((2, N))
        place(self.tr[name], pan(x, p) if np.ndim(x) == 1 else x, t, g)

B = Band()
def TR(hz, depth=0.3):
    return lambda t: 1 - depth * (0.5 + 0.5 * np.sin(2 * np.pi * hz * t))

Q = 60.0 / 116.0  # ~0.5172 s
# Tema bistro 8 birama C mayor: (ketukan, durasi, midi)
THEME = [
    (0, 1, 72), (1, 0.5, 74), (1.5, 0.5, 76), (2, 1, 79), (3, 1, 76),
    (4, 1, 74), (5, 0.5, 72), (5.5, 0.5, 71), (6, 2, 69),
    (8, 1, 71), (9, 0.5, 72), (9.5, 0.5, 74), (10, 1, 76), (11, 1, 74),
    (12, 1.5, 72), (13.5, 0.5, 69), (14, 2, 67),
    (16, 1, 72), (17, 0.5, 74), (17.5, 0.5, 76), (18, 1, 81), (19, 1, 79),
    (20, 1, 77), (21, 0.5, 76), (21.5, 0.5, 74), (22, 2, 72),
    (24, 1, 74), (25, 1, 76), (26, 1, 72), (27, 1, 71),
    (28, 4, 72),
]
CHORDS = ["C", "Am", "Dm", "G7", "C", "F", "G7", "C"]
CH = {
    "C": [48, 55, 60, 64], "Am": [45, 52, 57, 60], "Dm": [50, 57, 62, 65],
    "G7": [43, 50, 55, 59], "F": [41, 48, 53, 57],
}

def play_theme(t0, bars, vel=0.72, q=Q, glock=False, brass_lead=False):
    lo = min(bars)
    for (b, d, m) in THEME:
        bar = int(b // 4) + 1
        if bar not in bars:
            continue
        t = t0 + (b - (lo - 1) * 4) * q
        B.add("vibes", I.vibes(F(m), vel, R(), dur=max(0.45, d * q * 1.1), damp=d * q * 0.92), t, 0.08)
        if glock:
            B.add("glock", I.glock(F(m + 12), vel * 0.6, R(), dur=0.7), t, 0.25)
        if brass_lead:
            B.add("lead", I.brass(F(m), d * q * 0.85, vel * 0.72, R(), kind="soft"), t, -0.1)
    for bar in bars:
        c = CH[CHORDS[bar - 1]]
        tb = t0 + (bar - lo) * 4 * q
        for k in range(4):
            bass_m = c[0] - 12 if k % 2 == 0 else c[1] - 12
            B.add("bass", I.pluck(F(bass_m), vel * 0.8, R(), dur=q * 0.9, bright=0.38), tb + k * q, -0.15)
            if k % 2 == 1:
                for m in c[1:]:
                    B.add("comp", I.pluck(F(m), vel * 0.42, R(), dur=0.38, bright=0.5), tb + k * q, 0.25)

# 1. Hook (0 - 7.03 s): motif penasaran -> hentakan pintu 4.82 -> flash 7.03
for k, m in enumerate([60, 64, 67, 64, 60, 64, 67, 72]):
    B.add("vibes", I.vibes(F(m), 0.62, R(), dur=0.55), 0.15 + k * 0.52, -0.1 if k % 2 else 0.1)
B.add("lead", I.brass(F(48), 0.55, 0.85, R(), kind="stab"), 4.82, 0.0)
B.add("perc", I.timpani(F(48), 0.82, R(), dur=0.9), 4.82, 0.0)
B.add("perc", I.cymbal(0.65, R(), 2.2), FLASH, 0.0)
cue(0.15, "musik: motif hook -> stab gerbang 4.82 -> crash flash 7.03")

# 2. Latar Roy Fielding & Bistro (7.1 - 15.5 s)
play_theme(7.15, range(1, 5), vel=0.72, glock=True)
cue(7.15, "musik: tema bistro C mayor ceria (Roy Fielding 2000 & bistro)")

# 3. Eskalasi 1 & 2: Restoran tanpa pelayan -> menerobos -> kulkas (15.6 - 27.8 s)
for k in range(24):
    tk = 15.7 + k * 0.48
    if tk > 27.4:
        break
    m = [48, 55, 52, 55, 53, 55, 50, 55][k % 8]
    B.add("bass", I.pluck(F(m - 12), 0.65, R(), dur=0.44, bright=0.45), tk, -0.15 if k % 2 else 0.15)
    if k % 2 == 0:
        B.add("vibes", I.vibes(F(m + 24), 0.55, R(), dur=0.45), tk, 0.18)
for k, m in enumerate([72, 74, 76, 79, 84]):
    B.add("glock", I.glock(F(m), 0.62, R(), dur=0.6), T_RUSH_IN + k * 0.25, -0.2 + k * 0.1)
cue(15.7, "musik: pizzicato cepat tamu menerobos & buka kulkas")

# 4. Eskalasi 3 & Ledakan Dapur (27.8 - 44.4 s)
B.add("pad", I.pad([F(48), F(51), F(55)], 8.8, 0.48, R(), att=0.4, rel=0.3, trem=TR(7.5)), 28.0)
for k, m in enumerate([72, 73, 74, 75, 76, 77, 78, 79]):
    B.add("vibes", I.vibes(F(m), 0.58, R(), dur=0.5), 29.5 + k * 0.72, 0.15 if k % 2 else -0.15)
# Ledakan tepat di T_EXPLODE (37.00 s) + turunan kromatik kacau
B.add("perc", I.timpani(F(40), 0.95, R(), dur=1.6), T_EXPLODE, 0.0)
B.add("perc", I.cymbal(0.85, R(), 2.6), T_EXPLODE, 0.0)
B.add("lead", I.brass(F(48), 0.65, 0.9, R(), kind="stab"), T_EXPLODE, 0.0)
for k, m in enumerate([72, 71, 70, 69, 68, 67, 66]):
    B.add("lead", I.brass(F(m), 0.45, 0.58, R(), kind="tuba", fall=-0.8), 38.6 + k * 0.72, 0.0)
cue(T_EXPLODE, "musik: ledakan kompor 37.00 + turunan kromatik kekacauan")

# 5. Lelucon Fakta (44.4 - 56.2 s): aturan resmi (44.5-49.0) -> tegang & hening kunci bocor (53.4-54.8)
for m in [48, 55, 60, 64]:
    B.add("horns", I.brass(F(m), 2.4, 0.55, R(), kind="horn"), 44.7, 0.0)
B.add("glock", I.glock(F(84), 0.65, R(), dur=0.9), T_MODERN_RULE, 0.15)
for k in range(6):
    tk = 49.4 + k * 0.62
    B.add("bass", I.pluck(F([45, 48, 51, 48][k % 4]), 0.55, R(), dur=0.45, bright=0.35), tk, 0.0)
B.add("lead", I.brass(F(48), 0.42, 0.78, R(), kind="tuba", fall=-1.4), T_UNPACK_KEY, 0.0)
cue(T_UNPACK_KEY, "musik: sting kunci bocor 53.42 lalu jeda hening komedi")

# 6. Penjelasan Pelayan REST API (56.2 - 75.2 s): musicbox + pad hangat + pizzicato rapi
B.add("pad", I.pad([F(48), F(55), F(60)], 18.2, 0.44, R(), att=0.6, rel=0.8), 56.4)
mbox_notes = [72, 76, 79, 76, 74, 77, 81, 79, 72, 76, 79, 84, 81, 79, 76, 74]
for k in range(42):
    tk = 56.6 + k * 0.43
    if tk > 74.6:
        break
    m = mbox_notes[k % len(mbox_notes)]
    B.add("box", I.musicbox(F(m), 0.60, R(), dur=1.1), tk, 0.15 if k % 2 else -0.15)
    if k % 2 == 0:
        B.add("bass", I.pluck(F([36, 41, 43, 36][(k // 2) % 4]), 0.50, R(), dur=0.55, bright=0.4), tk, 0.0)
for ts, notes in [(T_WAITER_ENTER, [72, 76, 79]), (T_CHECK_AUTH + 0.5, [76, 79, 84]), (T_SERVE_NEAT + 1.5, [72, 79, 84, 88])]:
    for idx, m in enumerate(notes):
        B.add("glock", I.glock(F(m), 0.62, R(), dur=0.85), ts + idx * 0.08, 0.15)
cue(56.4, "musik: penjelasan REST API (musicbox + pad + glockenspiel)")

# 7. Akibat & Penutup Golden Hour (75.2 - 96.5 s): pembesaran dapur + reprise tema bistro penuh!
for (tt_, v) in I.snare_roll(76.8, T_SCALE_KITCHEN, 0.2, 0.7, R(), rate=20.0):
    B.add("perc", I.timpani(F(36), v * 0.5, R(), dur=0.38), tt_, 0.0)
B.add("perc", I.cymbal(0.62, R(), 1.9), T_SCALE_KITCHEN, 0.0)
play_theme(78.3, range(1, 9), vel=0.76, glock=True, brass_lead=True)
for m in CH["C"]:
    B.add("horns", I.brass(F(m), 1.8, 0.62, R(), kind="horn"), 94.6, 0.0)
B.add("bass", I.pluck(F(36), 0.85, R(), dur=1.8, bright=0.35), 94.6, 0.0)
B.add("perc", I.cymbal(0.55, R(), 1.6), 94.6, 0.0)
cue(78.3, "musik: reprise tema bistro penuh + kadens final 94.6")

# =====================================================================================================================
# SFX
# =====================================================================================================================
S = {}
def sfx(name, x, t, p=0.0, g=1.0):
    if name not in S:
        S[name] = np.zeros((2, N))
    place(S[name], pan(x, p) if np.ndim(x) == 1 else x, t, g)

def env_cut(x, fin=0.3, fout=0.5):
    x = np.array(x, float)
    n = x.shape[-1]
    e = np.ones(n)
    a, b = min(n, ns(fin)), min(n, ns(fout))
    e[:a] = np.linspace(0, 1, a)
    e[n - b:] *= np.linspace(1, 0, b)
    return x * e

def thock(r, f=180.0, d=0.22):
    t = np.arange(ns(d)) / SR
    y = np.sin(2 * np.pi * f * t * (1 + 0.3 * np.exp(-t / 0.01))) * np.exp(-t / 0.05)
    y += bp(r.standard_normal(len(t)), 300, 2500, 1) * np.exp(-t / 0.008) * 0.5
    return fades(y, 0.0003, 0.03)

def plop(r, f0=480.0):
    d = 0.32
    t = np.arange(ns(d)) / SR
    y = np.sin(2 * np.pi * np.cumsum(f0 + 700 * (1 - np.exp(-t / 0.025))) / SR) * np.exp(-t / 0.045)
    return fades(y, 0.0005, 0.04)

def explosion(r, dur=1.45):
    t = np.arange(ns(dur)) / SR
    sub = np.sin(2 * np.pi * np.cumsum(95 * np.exp(-t / 0.18) + 28) / SR) * np.exp(-t / 0.38) * 1.4
    roar = lp(r.standard_normal(len(t)), 650) * np.exp(-t / 0.48) * 1.1
    crackle = bp(r.standard_normal(len(t)), 1200, 4800, 1) * np.exp(-t / 0.12) * 0.7
    return fades(sub + roar + crackle, 0.002, 0.25)

def crowd(dur, r, voices=8, base=(120, 240), level=1.0):
    out = np.zeros((2, ns(dur)))
    for _ in range(voices):
        b = r.uniform(*base)
        x = X.babble(dur, rng(int(r.integers(1 << 30))), b, r.uniform(0.95, 1.15), rate=r.uniform(3.2, 4.6), active=r.uniform(0.4, 0.7))
        out += pan(x, r.uniform(-0.8, 0.8))
    return out * level / np.sqrt(voices)

# Ambience bistro & kicau burung
for a, b in [(7.2, 18.5), (56.5, 95.5)]:
    sfx("amb", env_cut(X.breeze(b - a, R(), level=0.45, gust=0.06), 0.4, 0.6), a, 0.0, 0.4)
    sfx("amb", env_cut(X.bird_chirps(b - a, R(), density=0.3), 0.3, 0.6), a, 0.2, 0.3)
for a, b, lv in [(16.0, 27.5, 0.4), (75.5, 94.5, 0.5)]:
    sfx("crowd", env_cut(crowd(b - a, R(), voices=8, level=lv), 0.4, 0.6), a)

# Whoosh antar-cut besar
for f in CUTS:
    sfx("whoosh", X.whoosh(0.4, R(), peak=0.48, tail=0.18), max(0.0, f / FPS - 0.22), 0.0, 0.35)
sfx("whoosh", X.whoosh(0.95, R(), peak=0.45), FLASH - 0.45, 0.0, 0.75)

# Hook: klik HP, dengung sinyal, dentam pintu besi terkunci!
sfx("pop", plop(R(), 780), T_CLICK_BTN, 0.1, 0.75)
sfx("slam", thock(R(), 85, 0.35), 4.82, 0.0, 1.0)
sfx("clink", X.clink(R(), f0=2200, dur=0.18), 4.95, 0.0, 0.8)

# Eskalasi: tamu berlari masuk, pintu kulkas, panci & buku kas
rr = R()
for k in range(10):
    sfx("feet", X.stroll_step(rr), T_RUSH_IN + k * 0.2, -0.3 + (k % 3) * 0.3, 0.65)
sfx("creak", X.creak(0.65, R(), rate0=95, rate1=150), 23.6, -0.2, 0.65)
sfx("pop", plop(R(), 560), T_FRIDGE_OPEN, -0.1, 0.6)
sfx("clink", X.clink(R(), f0=1900, dur=0.22), T_CHANGE_RECIPE, -0.1, 0.75)
sfx("wood", thock(R(), 220, 0.18), T_PRICE_ZERO, 0.1, 0.75)
for k in range(4):
    sfx("whoosh", X.whoosh(0.32, R(), peak=0.5), T_MESS_BOOKS + k * 0.22, -0.2 + k * 0.15, 0.5)

# Ledakan dapur 37.00 s + kelontang panci berantakan!
sfx("boom", explosion(R(), 1.5), T_EXPLODE, 0.0, 1.1)
for k in range(5):
    sfx("clink", X.clink(R(), f0=1400 + k * 350, dur=0.25), T_EXPLODE + 0.35 + k * 0.18, -0.4 + k * 0.2, 0.7)
sfx("pop", plop(R(), 460), T_CONFUSED, 0.0, 0.6)

# Kunci bocor & dibongkar
sfx("clink", X.clink(R(), f0=3400, dur=0.22), T_UNPACK_KEY, 0.2, 0.85)
sfx("wood", thock(R(), 140, 0.22), T_UNPACK_KEY, 0.1, 0.8)

# Pelayan REST API bekerja: langkah masuk, catat menu, centang izin, loket terkunci, antar hidangan rapi, dapur membesar!
for k in range(6):
    sfx("feet", X.stroll_step(rr), T_WAITER_ENTER - 0.8 + k * 0.24, 0.0, 0.55)
sfx("pop", plop(R(), 600), T_PASS_ORDER, 0.1, 0.65)
sfx("pop", plop(R(), 760), T_CHECK_AUTH + 0.6, 0.15, 0.75)
sfx("clink", X.clink(R(), f0=2400, dur=0.18), T_LOCKED_KITCHEN, 0.2, 0.7)
sfx("wood", thock(R(), 210, 0.16), T_SERVE_NEAT + 1.6, 0.0, 0.7)
sfx("clink", X.clink(R(), f0=3100, dur=0.14), T_SERVE_NEAT + 1.65, 0.0, 0.6)
for k in range(4):
    sfx("pop", plop(R(), 460 + k * 80), T_SCALE_KITCHEN + k * 0.14, -0.4 + k * 0.25, 0.7)
sfx("pop", plop(R(), 720), T_ORDER_APP, -0.1, 0.65)
cue(T_EXPLODE, "SFX: ledakan kompor 37.00 + dentang panci berantakan")

# =====================================================================================================================
# MIX
# =====================================================================================================================
def load_voice():
    v, sr = read_wav(os.path.join(ROOT, "voice", "voice.wav"))
    v = v.mean(0)
    if sr != SR:
        g = np.gcd(sr, SR)
        v = signal.resample_poly(v, SR // g, sr // g)
    out = np.zeros(N)
    out[: min(N, len(v))] = v[:N]
    return st(out)

def ndimax(p, w):
    return maximum_filter1d(p, size=2 * w + 1, mode="nearest")

def limiter(x, ceil_db=-1.2, look=0.003, rel=0.08):
    c = dbg(ceil_db)
    peak = np.max(np.abs(x), axis=0)
    pk = ndimax(peak, ns(look))
    g = np.minimum(1.0, c / np.maximum(pk, 1e-9))
    a = np.exp(-1.0 / (rel * SR))
    gs = np.empty_like(g)
    cur = 1.0
    for i in range(len(g)):
        cur = g[i] if g[i] < cur else g[i] + (cur - g[i]) * a
        gs[i] = cur
    return x * gs

words = json.load(open(os.path.join(ROOT, "voice", "words.json"), encoding="utf-8"))
def duck_curve(depth=-3.0, pre=0.08, post=0.15):
    g = np.zeros(N)
    for w in words:
        a, b = ns(max(0, w["s"] - pre)), ns(min(DUR, w["e"] + post))
        g[a:b] = 1
    k = ns(0.12)
    g = np.convolve(g, np.ones(k) / k, mode="same")
    return dbg(depth * g)

voice = load_voice()
Lv = integrated(voice)
hall = make_ir(1.2, 5, pre=0.014, hf=1.4)
music = sum(B.tr.values())
music = music + 0.2 * convolve_st(music.mean(0), hall)[:, :N]
music = hp(music, 35, 2)
music *= dbg((Lv - 8.0) - integrated(music))
music *= duck_curve(-3.0)[None, :]

# Jeda hening komedi sejenak setelah kunci dibongkar ("dibongkar hanya lewat file aplikasinya")
gate = np.ones(N)
ga, gb = ns(53.7), ns(54.85)
gate[ga:gb] = 0
gate[ns(53.45):ga] = np.linspace(1, 0, ga - ns(53.45))
gate[gb:ns(55.25)] = np.linspace(0, 1, ns(55.25) - gb)
music *= gate[None, :]

sfxbus = sum(S.values())
sfxbus = hp(sfxbus, 28, 2)
sfxbus *= dbg((Lv - 14.0) - integrated(sfxbus))

mix = voice + music + sfxbus
mix = limiter(mix)
fi, fo = ns(0.02), ns(1.2)
mix[:, :fi] *= np.linspace(0, 1, fi)
mix[:, -fo:] *= np.linspace(1, 0, fo)

write_wav(os.path.join(OUT, "mix.wav"), mix)
write_wav(os.path.join(OUT, "stem_voice.wav"), voice)
write_wav(os.path.join(OUT, "stem_music.wav"), music)
write_wav(os.path.join(OUT, "stem_sfx.wav"), sfxbus)

rep = {
    "voice_LUFS": round(Lv, 2),
    "music_LUFS": round(integrated(music), 2),
    "sfx_LUFS": round(integrated(sfxbus), 2),
    "mix_LUFS": round(integrated(mix), 2),
    "mix_dBTP": round(float(true_peak(mix)), 2),
    "seconds": round(N / SR, 3),
}
with open(os.path.join(OUT, "cues.md"), "w", encoding="utf-8") as f:
    f.write("# Pelayan Restoran Bernama REST API - sound cues\n\n")
    for t_, w in sorted(cues):
        f.write(f"- {t_:6.2f} s  {w}\n")
    f.write("\n## Loudness\n\n" + json.dumps(rep, indent=1) + "\n")
print(json.dumps(rep))
