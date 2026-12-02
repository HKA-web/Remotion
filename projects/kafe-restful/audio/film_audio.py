# Soundtrack film "Kafe Restful" (16:9, 79.20 s): musik orisinal (tema kafe F mayor + variasi emosional),
# SFX hasil sintesis (langkah kaki, cangkir, stempel, kertas, letupan penggandaan, suasana kafe), + VO asli user.
# Mix: VO tidak diubah gainnya, musik ~8 LU di bawah VO + ducking -3 dB saat bicara, SFX ~14 LU di bawah VO,
# limiter -1.2 dBTP. Output: audio/out/mix.wav, stem_voice/music/sfx.wav, dan cues.md.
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
    integrated, true_peak, lp, hp, bp, st, read_wav, write_wav,
)
import instruments as I
import sfx_gen as X

OUT = os.path.join(HERE, "out")
os.makedirs(OUT, exist_ok=True)

FPS, TOTAL = 30, 2376
DUR = TOTAL / FPS
N = ns(DUR)
F = I.m2f
R0 = rng(2026)
def R():
    return rng(int(R0.integers(1 << 30)))

# ---------------- konstanta gambar (sama persis dengan story.ts) ----------------
FLASH = 180 / FPS
T_HOOK_TURN = 4.68
T_HOOK_BLANK = 5.28
T_BUDI_ARRIVE = 7.36
T_ORDER_ONE = 11.20
T_WAITER_NOD = 14.00
T_WAITER_TURN = 15.30
T_STARE = 16.82
T_SLEEPY = 20.55
T_HEARTBREAK = 22.02
T_NAME_CARD = 25.26
T_TABLE_MARKER = 26.08
T_RECEIPT = 27.06
T_RETURN_COFFEE = 29.80
T_ASK_AGAIN = 31.96
T_KESAL = 36.60
T_AKTA = 38.78
T_STRAW = 40.42
T_LAUGH = 43.28
T_STATELESS = 52.72
T_TOSS_NOTE = 56.52
T_PACKETS = 59.70
T_ONE_WAITER = 66.55
T_THOUSAND = 67.32
T_DELIVER_FIN = 75.70
T_SHOW_RECEIPT = 77.42

CUTS = [108, 180, 220, 312, 402, 504, 574, 612, 690, 857, 956, 1079, 1142, 1252, 1409, 1656, 1766, 1877, 2097, 2250]

cues = []
def cue(t, what):
    cues.append((t, what))

# =====================================================================================================================
# MUSIK ORISINAL: Tema kafe ceria dalam F mayor (112 bpm, Q = 0.5357 s)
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

Q = 60.0 / 112.0  # ~0.5357 s
# Tema kafe 8 birama F mayor: (ketukan, durasi, midi)
THEME = [
    (0, 1, 77), (1, 0.5, 79), (1.5, 0.5, 81), (2, 1, 84), (3, 1, 81),
    (4, 1, 79), (5, 0.5, 77), (5.5, 0.5, 76), (6, 2, 74),
    (8, 1, 76), (9, 0.5, 77), (9.5, 0.5, 79), (10, 1, 81), (11, 1, 79),
    (12, 1.5, 77), (13.5, 0.5, 74), (14, 2, 72),
    (16, 1, 77), (17, 0.5, 79), (17.5, 0.5, 81), (18, 1, 86), (19, 1, 84),
    (20, 1, 82), (21, 0.5, 81), (21.5, 0.5, 79), (22, 2, 77),
    (24, 1, 79), (25, 1, 81), (26, 1, 77), (27, 1, 76),
    (28, 4, 77),
]
CHORDS = ["F", "Dm", "Gm", "C7", "F", "Bb", "C7", "F"]
CH = {
    "F": [53, 60, 65, 69], "Dm": [50, 57, 62, 65], "Gm": [55, 62, 67, 70],
    "C7": [48, 55, 60, 64], "Bb": [46, 53, 58, 62], "Am": [45, 52, 57, 60],
}

def play_theme(t0, bars, vel=0.72, q=Q, glock=False, brass_lead=False):
    lo, hi = min(bars), max(bars)
    for (b, d, m) in THEME:
        bar = int(b // 4) + 1
        if bar < lo or bar > hi:
            continue
        t = t0 + (b - (lo - 1) * 4) * q
        B.add("vibes", I.vibes(F(m), vel, R(), dur=max(0.45, d * q * 1.15), damp=d * q * 0.95), t, 0.08)
        if glock:
            B.add("glock", I.glock(F(m + 12), vel * 0.65, R(), dur=0.7), t, 0.25)
        if brass_lead:
            B.add("lead", I.brass(F(m), d * q * 0.85, vel * 0.72, R(), kind="soft"), t, -0.1)
    for bar in bars:
        c = CH[CHORDS[bar - 1]]
        tb = t0 + (bar - lo) * 4 * q
        for k in range(4):
            bass_m = c[0] - 12 if k % 2 == 0 else c[1] - 12
            B.add("bass", I.pluck(F(bass_m), vel * 0.8, R(), dur=q * 0.9, bright=0.35), tb + k * q, -0.15)
            if k % 2 == 1:
                for m in c[1:]:
                    B.add("comp", I.pluck(F(m), vel * 0.42, R(), dur=0.38, bright=0.5), tb + k * q, 0.25)

# 1. Hook (0 - 5.28 s) -> bingung jatuh di 5.28 -> flash di 6.00 s
play_theme(0.15, range(1, 3), vel=0.68)
B.add("lead", I.brass(F(53), 0.7, 0.75, R(), kind="tuba", fall=-1.5), T_HOOK_BLANK, 0.0)
B.add("perc", I.cymbal(0.65, R(), 2.2), FLASH, 0.0)
cue(0.15, "musik: tema kafe pembuka -> jatuh komik 5.28 -> crash flash 6.00")

# 2. Kafe Restful & pesan (6.1 - 15.3 s)
play_theme(6.15, range(1, 5), vel=0.72, glock=True)
cue(6.15, "musik: tema kafe ceria (kedatangan Budi & pesan kopi)")

# 3. Pelayan lupa & alasan (15.3 - 23.0 s)
for k, m in enumerate([60, 58, 57, 55]):
    B.add("bass", I.pluck(F(m - 12), 0.65, R(), dur=0.45, bright=0.4), T_WAITER_TURN + k * 0.35, 0.15)
B.add("lead", I.brass(F(50), 0.75, 0.72, R(), kind="tuba", fall=-1.2), T_STARE, 0.0)
B.add("glock", I.glock(F(84), 0.5, R(), dur=0.8), T_STARE + 0.1, 0.25)
# kurang tidur & patah hati
B.add("vibes", I.vibes(F(67), 0.55, R(), dur=1.2), T_SLEEPY, 0.1)
B.add("vibes", I.vibes(F(63), 0.55, R(), dur=1.2), T_SLEEPY + 0.5, 0.1)
for k, m in enumerate([69, 65, 62]):
    B.add("vibes", I.vibes(F(m), 0.55, R(), dur=0.7), T_HEARTBREAK + k * 0.28, -0.1)
cue(T_STARE, "musik: sting lupa 16.82; kantuk 20.55; patah hati 22.02")

# 4. Mengulang lengkap (23.0 - 29.8 s)
for k in range(12):
    tk = 23.1 + k * 0.48
    m = [53, 60, 57, 60, 55, 60][k % 6]
    B.add("bass", I.pluck(F(m - 12), 0.62, R(), dur=0.45, bright=0.45), tk, -0.15 if k % 2 else 0.15)
for ts, m in [(T_NAME_CARD, 77), (T_TABLE_MARKER, 81), (T_RECEIPT, 84)]:
    B.add("glock", I.glock(F(m), 0.65, R(), dur=0.7), ts, 0.1)

# 5. Membawa kopi & bertanya lagi (29.8 - 36.0 s) -> hening 32.0 - 33.4 s saat punchline tanya lagi!
for k in range(4):
    B.add("bass", I.pluck(F([53, 57, 60, 57][k] - 12), 0.58, R(), dur=0.45), 29.8 + k * 0.45, 0.1)
B.add("lead", I.brass(F(53), 0.35, 0.78, R(), kind="tuba", fall=-1.0), T_ASK_AGAIN, 0.0)
cue(T_ASK_AGAIN, "musik: sting bertanya lagi 31.96 lalu jeda hening komedi")

# 6. Budi kesal & lelucon akta + sedotan (36.0 - 41.7 s)
B.add("pad", I.pad([F(50), F(53), F(57)], 2.2, 0.45, R(), att=0.25, rel=0.2, trem=TR(8.5)), T_KESAL)
B.add("lead", I.brass(F(41), 0.35, 0.9, R(), kind="stab"), T_AKTA, 0.0)
B.add("perc", I.timpani(F(41), 0.85, R(), dur=1.2), T_AKTA, 0.0)
B.add("perc", I.cymbal(0.5, R(), 0.9), T_AKTA, 0.0)
B.add("glock", I.glock(F(96), 0.65, R(), dur=0.8), T_STRAW, 0.2)
cue(T_AKTA, "musik: stab akta 38.78; ping sedotan 40.42")

# 7. Meja sebelah tertawa (41.7 - 47.0 s)
play_theme(41.8, range(1, 3), vel=0.65, glock=True)

# 8. Penjelasan Stateless (47.0 - 62.6 s): musicbox + pad + vibraphone cerah
B.add("pad", I.pad([F(53), F(60), F(65)], 14.5, 0.42, R(), att=0.7, rel=0.8), 47.2)
mbox_notes = [77, 81, 84, 81, 79, 82, 86, 84, 77, 81, 84, 89, 86, 84, 81, 79]
for k in range(34):
    tk = 47.5 + k * 0.42
    if tk > 62.0:
        break
    m = mbox_notes[k % len(mbox_notes)]
    B.add("box", I.musicbox(F(m), 0.58, R(), dur=1.1), tk, 0.15 if k % 2 else -0.15)
    if k % 2 == 0:
        B.add("bass", I.pluck(F([41, 46, 48, 41][(k // 2) % 4]), 0.48, R(), dur=0.55, bright=0.4), tk, 0.0)
# kilau stateless & lempar catatan
for k, m in enumerate([77, 81, 84, 89, 93]):
    B.add("glock", I.glock(F(m), 0.62, R(), dur=0.9), T_STATELESS + k * 0.08, 0.2)
B.add("glock", I.glock(F(84), 0.5, R(), dur=0.7), T_TOSS_NOTE, -0.2)
cue(47.2, "musik: penjelasan stateless (musicbox + pad + glockenspiel)")

# 9. Akibat: menggandakan 1 -> 1.000 (62.6 - 69.9 s)
for (tt_, v) in I.snare_roll(64.2, T_THOUSAND, 0.2, 0.78, R(), rate=22.0):
    B.add("perc", I.timpani(F(41), v * 0.55, R(), dur=0.4), tt_, 0.0)
B.add("perc", I.cymbal(0.72, R(), 2.4), T_THOUSAND, 0.0)
B.add("lead", I.brass(F(53), 0.8, 0.75, R(), kind="stab"), T_THOUSAND, 0.0)
B.add("lead", I.brass(F(65), 0.8, 0.75, R(), kind="horn"), T_THOUSAND, 0.15)
for k, m in enumerate([77, 81, 84, 86, 89, 93, 96, 101]):
    B.add("glock", I.glock(F(m), 0.72, R(), dur=1.0), T_THOUSAND + k * 0.11, -0.5 + k * 0.14)
cue(T_THOUSAND, "musik: ledakan seribu pelayan 67.32")

# 10. Penutup Golden Hour (69.9 - 79.2 s)
play_theme(69.9, range(5, 9), vel=0.78, glock=True, brass_lead=True)
for m in CH["F"]:
    B.add("horns", I.brass(F(m), 1.6, 0.62, R(), kind="horn"), 78.0, 0.0)
B.add("bass", I.pluck(F(41), 0.85, R(), dur=1.8, bright=0.35), 78.0, 0.0)
B.add("perc", I.cymbal(0.55, R(), 1.6), 78.0, 0.0)
B.add("glock", I.glock(F(96), 0.7, R(), dur=1.4), T_SHOW_RECEIPT, 0.15)
cue(69.9, "musik: tema penutup F mayor + kadens final 78.0")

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

def crowd(dur, r, voices=10, base=(120, 240), level=1.0):
    out = np.zeros((2, ns(dur)))
    for _ in range(voices):
        b = r.uniform(*base)
        x = X.babble(dur, rng(int(r.integers(1 << 30))), b, r.uniform(0.95, 1.15), rate=r.uniform(3.2, 4.6), active=r.uniform(0.4, 0.7))
        out += pan(x, r.uniform(-0.8, 0.8))
    return out * level / np.sqrt(voices)

# Ambience pagi yang cerah (kicau burung + angin sepoi + dengung kafe ringan)
for a, b in [(0.0, 46.8), (62.5, 78.5)]:
    sfx("amb", env_cut(X.breeze(b - a, R(), level=0.55, gust=0.08), 0.4, 0.6), a, 0.0, 0.45)
    sfx("amb", env_cut(X.bird_chirps(b - a, R(), density=0.35), 0.3, 0.6), a, 0.2, 0.35)
for a, b, lv in [(6.2, 18.8, 0.35), (23.0, 31.8, 0.35), (41.8, 46.8, 0.55), (69.9, 78.6, 0.65)]:
    sfx("crowd", env_cut(crowd(b - a, R(), voices=10, level=lv), 0.4, 0.6), a)

# Whoosh lembut di pergantian tempat/cut besar
for f in CUTS:
    sfx("whoosh", X.whoosh(0.42, R(), peak=0.5, tail=0.18), max(0.0, f / FPS - 0.25), 0.0, 0.35)
sfx("whoosh", X.whoosh(1.0, R(), peak=0.45), FLASH - 0.5, 0.0, 0.75)

# Langkah kaki (hook turn, kedatangan Budi, pelayan berbalik, pelayan antar kopi)
rr = R()
for k in range(3):
    sfx("feet", X.stroll_step(rr), T_HOOK_TURN + k * 0.22, 0.2, 0.55)
for k in range(8):
    sfx("feet", X.stroll_step(rr), T_BUDI_ARRIVE + k * 0.28, -0.5 + k * 0.07, 0.5)
for k in range(4):
    sfx("feet", X.stroll_step(rr), T_WAITER_TURN + k * 0.25, 0.25, 0.55)
for k in range(9):
    sfx("feet", X.stroll_step(rr), T_RETURN_COFFEE + k * 0.26, 0.2, 0.5)

# Pop & clink interaksi meja
sfx("pop", plop(R(), 520), T_HOOK_BLANK, 0.2, 0.7)
sfx("pop", plop(R(), 580), T_ORDER_ONE, -0.2, 0.55)
sfx("pop", plop(R(), 520), T_STARE, 0.3, 0.7)
sfx("wood", thock(R(), 260, 0.14), T_NAME_CARD, -0.1, 0.75)
sfx("wood", thock(R(), 210, 0.16), T_TABLE_MARKER, 0.0, 0.8)
sfx("pop", plop(R(), 640), T_RECEIPT, 0.15, 0.7)
sfx("clink", X.clink(R(), f0=3100, dur=0.14), T_RETURN_COFFEE + 0.2, 0.15, 0.55)
sfx("pop", plop(R(), 460), T_ASK_AGAIN, 0.25, 0.75)

# Lelucon akta kelahiran (gedebuk meja) + sedotan
sfx("wood", thock(R(), 105, 0.32), T_AKTA, -0.1, 1.0)
sfx("pop", plop(R(), 760), T_STRAW, 0.15, 0.65)

# Teman meja sebelah tertawa (Shot 12)
for k in range(10):
    rr2 = R()
    sfx("crowd", X.hurrah(rr2, rr2.uniform(140, 270), rr2.uniform(0.95, 1.15), kid=k % 4 == 0), T_LAUGH + rr2.uniform(0, 1.8), rr2.uniform(-0.3, 0.7), 0.7)

# Penjelasan Stateless: lempar catatan + packet pops
sfx("whoosh", X.whoosh(0.55, R(), peak=0.45), T_TOSS_NOTE, 0.2, 0.7)
for k in range(4):
    sfx("pop", plop(R(), 520 + k * 70), T_PACKETS + k * 0.18, -0.45 + k * 0.3, 0.65)

# Penggandaan 1 -> 1.000 pelayan (ledakan pop beruntun!)
for k in range(16):
    sfx("pop", plop(R(), 420 + k * 45), T_THOUSAND + k * 0.065, -0.7 + (k % 5) * 0.35, 0.75)

# Penutup: cangkir diletakkan + tepuk/pop struk + sorak kecil
sfx("clink", X.clink(R(), f0=2800, dur=0.15), T_DELIVER_FIN, 0.1, 0.65)
sfx("wood", thock(R(), 220, 0.14), T_DELIVER_FIN, 0.1, 0.6)
sfx("pop", plop(R(), 680), T_SHOW_RECEIPT, -0.2, 0.75)
cue(T_THOUSAND, "SFX: 16 letupan penggandaan pelayan 67.32")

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
# Jeda hening komedi sejenak setelah pelayan bertanya lagi ("bertanya lagi siapa Budi...")
gate = np.ones(N)
ga, gb = ns(32.15), ns(33.25)
gate[ga:gb] = 0
gate[ns(31.95):ga] = np.linspace(1, 0, ga - ns(31.95))
gate[gb:ns(33.55)] = np.linspace(0, 1, ns(33.55) - gb)
music *= gate[None, :]

sfxbus = sum(S.values())
sfxbus = hp(sfxbus, 28, 2)
sfxbus *= dbg((Lv - 14.0) - integrated(sfxbus))

mix = voice + music + sfxbus
mix = limiter(mix)
fi, fo = ns(0.02), ns(0.9)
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
    f.write("# Kafe Restful - sound cues\n\n")
    for t_, w in sorted(cues):
        f.write(f"- {t_:6.2f} s  {w}\n")
    f.write("\n## Loudness\n\n" + json.dumps(rep, indent=1) + "\n")
print(json.dumps(rep))
