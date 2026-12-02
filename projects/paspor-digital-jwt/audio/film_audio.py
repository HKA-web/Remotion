# Soundtrack orisinal & SFX hasil sintesis untuk "Paspor Digital yang Mustahil Dipalsukan: Cara Kerja JWT" (9:16, 106.73 s).
# Tema Grand Concert F mayor (120 bpm), pizzicato antrean & lari arsip, meja buku tamu jebol (45.94 s),
# jeda hening komedi saat kode rahasia di dahi sendiri (65.8-67.3 s), stempel kriptografi emas (72.68 s),
# satpam mengusir pengunjung nakal (83.88 s), dan reprise keemasan skalabilitas dunia + callback satpam pelupa.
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

FPS, TOTAL = 30, 3202
DUR = TOTAL / FPS
N = ns(DUR)
F = I.m2f
R0 = rng(7519)
def R():
    return rng(int(R0.integers(1 << 30)))

# ---------------- konstanta gambar (sama persis dengan story.ts) ----------------
FLASH = 224 / FPS
T_SWITCH_PAGE = 0.88
T_SERVER_FORGET = 4.46
T_BLINK_EYE = 6.60
T_JWT_NAME = 11.92
T_NO_DB_BOOK = 18.04
T_WRITE_NAME = 26.28
T_TAKE_DRINK = 29.64
T_GUARD_RUN = 32.72
T_CHECK_ONE = 35.96
T_CLERK_PANIC = 40.48
T_TABLE_BREAK = 45.94
T_DOOR_JAM = 49.00
T_JWT_ARRIVE = 51.48
T_PASSPORT = 53.50
T_BASE64 = 59.92
T_FOREHEAD = 66.22
T_SCRIBBLE_ADMIN = 69.48
T_SERVER_STAMP = 72.46
T_CRYPTO_SEAL = 74.18
T_MATH_BROKEN = 82.02
T_KICK_OUT = 83.88
T_SMART_SEAL = 85.96
T_WORLD_SERVERS = 87.42
T_NO_PHONE = 92.96
T_SMOOTH_APP = 96.22
T_WAVE_PASSPORT = 101.44
T_VERY_FORGET = 105.60

CUTS = [100, 224, 608, 766, 845, 950, 1107, 1256, 1320, 1420, 1712, 1882, 2160, 2293, 2407, 2759, 2835, 3015]

cues = []
def cue(t, what):
    cues.append((t, what))

# =====================================================================================================================
# MUSIK ORISINAL: Tema Grand Concert F Mayor (120 bpm, Q = 0.50 s)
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

Q = 60.0 / 120.0  # 0.50 s per ketukan
# Tema 8 birama F mayor: (ketukan, durasi, midi)
THEME = [
    (0, 1, 65), (1, 0.5, 69), (1.5, 0.5, 72), (2, 1, 77), (3, 1, 76),
    (4, 1, 74), (5, 0.5, 72), (5.5, 0.5, 69), (6, 2, 67),
    (8, 1, 67), (9, 0.5, 69), (9.5, 0.5, 70), (10, 1, 74), (11, 1, 72),
    (12, 1.5, 69), (13.5, 0.5, 67), (14, 2, 65),
    (16, 1, 65), (17, 0.5, 69), (17.5, 0.5, 72), (18, 1, 79), (19, 1, 77),
    (20, 1, 74), (21, 0.5, 72), (21.5, 0.5, 70), (22, 2, 69),
    (24, 1, 70), (25, 1, 72), (26, 1, 69), (27, 1, 67),
    (28, 4, 65),
]
CHORDS = ["F", "Dm", "Gm", "C7", "F", "Bb", "C7", "F"]
CH = {
    "F": [41, 48, 53, 57], "Dm": [50, 57, 62, 65], "Gm": [43, 50, 55, 58],
    "C7": [48, 55, 58, 64], "Bb": [46, 53, 58, 62],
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
            B.add("glock", I.glock(F(m + 12), vel * 0.58, R(), dur=0.72), t, 0.24)
        if brass_lead:
            B.add("lead", I.brass(F(m), d * q * 0.85, vel * 0.70, R(), kind="soft"), t, -0.1)
    for bar in bars:
        c = CH[CHORDS[bar - 1]]
        tb = t0 + (bar - lo) * 4 * q
        for k in range(4):
            bass_m = c[0] - 12 if k % 2 == 0 else c[1] - 12
            B.add("bass", I.pluck(F(bass_m), vel * 0.78, R(), dur=q * 0.9, bright=0.38), tb + k * q, -0.15)
            if k % 2 == 1:
                for m in c[1:]:
                    B.add("comp", I.pluck(F(m), vel * 0.40, R(), dur=0.38, bright=0.48), tb + k * q, 0.25)

# 1. Hook (0.00 - 7.47 s): motif penasaran -> lupa bengong (4.46) -> kilat putih (7.47)
for k, m in enumerate([65, 69, 72, 69, 65, 69, 72]):
    B.add("vibes", I.vibes(F(m), 0.58, R(), dur=0.52), 0.12 + k * 0.48, -0.1 if k % 2 else 0.1)
B.add("lead", I.brass(F(50), 0.55, 0.72, R(), kind="tuba", fall=-1.5), T_SERVER_FORGET, 0.0)
B.add("perc", I.cymbal(0.66, R(), 2.1), FLASH, 0.0)
cue(0.12, "musik: motif hook penasaran -> tuba lupa 4.46 -> cymbal flash 7.47")

# 2. Latar Standar JWT 2015 & Gedung Konser (7.60 - 20.20 s)
play_theme(7.65, range(1, 7), vel=0.70, glock=True)
for idx, m in enumerate([65, 69, 72, 77, 81]):
    B.add("glock", I.glock(F(m), 0.65, R(), dur=0.8), T_JWT_NAME + idx * 0.08, 0.2)
cue(7.65, "musik: tema F mayor standar JWT 2015 & gedung konser")

# 3. Eskalasi 1 & 2: Antrean Buku Tamu & Penjaga Berlari ke Arsip (20.30 - 36.85 s)
for k in range(34):
    tk = 20.4 + k * 0.47
    if tk > 36.6:
        break
    faster = tk >= T_GUARD_RUN - 0.3
    m = [50, 57, 53, 57, 55, 58, 52, 57][k % 8]
    B.add("bass", I.pluck(F(m - 12), 0.64, R(), dur=0.40, bright=0.45), tk, -0.15 if k % 2 else 0.15)
    if k % 2 == 0 or faster:
        B.add("vibes", I.vibes(F(m + 19), 0.52, R(), dur=0.42), tk, 0.18)
    if faster:
        B.add("perc", I.brush(0.55, R(), dur=0.22), tk + 0.23, 0.0)
cue(20.4, "musik: pizzicato antrean buku tamu & lari cepat ke ruang arsip")

# 4. Eskalasi 3 & Momen Gagal Meja Jebol (36.90 - 50.25 s)
B.add("pad", I.pad([F(50), F(53), F(57)], 8.8, 0.48, R(), att=0.4, rel=0.3, trem=TR(7.8)), 37.0)
for k, m in enumerate([69, 70, 71, 72, 73, 74, 75, 76, 77, 78]):
    B.add("vibes", I.vibes(F(m), 0.58, R(), dur=0.46), 37.4 + k * 0.80, 0.15 if k % 2 else -0.15)
# Meja buku tamu jebol di T_TABLE_BREAK (45.94 s)!
B.add("perc", I.timpani(F(38), 0.96, R(), dur=1.7), T_TABLE_BREAK, 0.0)
B.add("perc", I.cymbal(0.86, R(), 2.5), T_TABLE_BREAK, 0.0)
B.add("lead", I.brass(F(46), 0.68, 0.90, R(), kind="stab"), T_TABLE_BREAK, 0.0)
for k, m in enumerate([69, 68, 67, 66, 65, 64]):
    B.add("lead", I.brass(F(m), 0.44, 0.58, R(), kind="tuba", fall=-0.9), 47.2 + k * 0.50, 0.0)
cue(T_TABLE_BREAK, "musik: benturan meja jebol 45.94 + turunan kromatik pintu macet")

# 5. Lelucon Fakta — Untungnya Paspor JWT / Sayangnya Base64 / Hening Dahi Sendiri (50.30 - 67.55 s)
for m in [53, 57, 60, 65]:
    B.add("horns", I.brass(F(m), 2.5, 0.54, R(), kind="horn"), 50.5, 0.0)
for idx, m in enumerate([65, 69, 72, 77]):
    B.add("glock", I.glock(F(m), 0.64, R(), dur=0.85), T_PASSPORT + idx * 0.09, 0.18)
for k in range(16):
    tk = 57.3 + k * 0.50
    if tk > 65.4:
        break
    B.add("bass", I.pluck(F([45, 48, 52, 48][k % 4]), 0.54, R(), dur=0.40, bright=0.38), tk, -0.1 if k % 2 else 0.1)
    if k % 2 == 1:
        B.add("box", I.musicbox(F([69, 72, 76, 72][k % 4]), 0.52, R(), dur=0.6), tk, 0.15)
# Sting pendek sebelum jeda hening komedi di 66.0 - 67.4 s
B.add("lead", I.brass(F(45), 0.35, 0.74, R(), kind="tuba", fall=-1.6), 65.62, 0.0)
cue(65.62, "musik: sting tuba lalu jeda hening komedi kode rahasia di dahi")

# 6. Penjelasan — Spidol Nakal, Stempel Kriptografi Emas, & Satpam Mengusir (67.60 - 85.35 s)
for k in range(9):
    tk = 67.7 + k * 0.46
    B.add("bass", I.pluck(F([43, 46, 50, 46][k % 4]), 0.56, R(), dur=0.38, bright=0.45), tk, 0.0)
# Stempel Kriptografi Emas menghantam paspor (72.68 s) + kilau kriptografi (74.18 s)
for m in [53, 60, 65, 69]:
    B.add("horns", I.brass(F(m), 2.2, 0.62, R(), kind="horn"), T_SERVER_STAMP + 0.22, 0.0)
B.add("perc", I.timpani(F(41), 0.82, R(), dur=1.2), T_SERVER_STAMP + 0.22, 0.0)
for idx, m in enumerate([72, 77, 81, 84, 89]):
    B.add("glock", I.glock(F(m), 0.66, R(), dur=0.95), T_CRYPTO_SEAL + idx * 0.08, 0.2)
# Orang iseng mengubah satu huruf -> alarm segel pecah (82.02 s) -> satpam mengusir keluar (83.88 s)!
B.add("pad", I.pad([F(50), F(55), F(58)], 5.2, 0.42, R(), att=0.4, rel=0.4), 76.6)
for k in range(11):
    tk = 76.7 + k * 0.46
    B.add("box", I.musicbox(F([74, 77, 81, 77][k % 4]), 0.54, R(), dur=0.7), tk, 0.12 if k % 2 else -0.12)
B.add("lead", I.brass(F(49), 0.52, 0.88, R(), kind="stab"), T_MATH_BROKEN, 0.0)
B.add("perc", I.timpani(F(41), 0.85, R(), dur=1.0), T_MATH_BROKEN, 0.0)
B.add("lead", I.brass(F(53), 0.48, 0.85, R(), kind="stab"), T_KICK_OUT, 0.0)
B.add("perc", I.cymbal(0.68, R(), 1.8), T_KICK_OUT, 0.0)
cue(T_SERVER_STAMP + 0.22, "musik: akord megah stempel kriptografi -> stab alarm 82.02 & usir keluar 83.88")

# 7. Akibat & Penutup Golden Hour (85.40 - 106.73 s): Reprise penuh + arsip tenang + wink satpam pelupa!
for (tt_, v) in I.snare_roll(85.1, T_SMART_SEAL, 0.2, 0.65, R(), rate=20.0):
    B.add("perc", I.timpani(F(41), v * 0.48, R(), dur=0.36), tt_, 0.0)
play_theme(86.0, range(1, 9), vel=0.76, glock=True, brass_lead=True)
# Lanjutan hangat untuk penutup (102.0 - 106.2 s)
B.add("pad", I.pad([F(53), F(57), F(60), F(65)], 4.2, 0.46, R(), att=0.4, rel=1.0), 102.0)
for idx, m in enumerate([65, 69, 72, 77]):
    B.add("vibes", I.vibes(F(m), 0.64, R(), dur=1.2), 102.0 + idx * 0.42, -0.1 + idx * 0.07)
# Wink lucu kecil tepat di "sangat pelupa" (105.60 s)
B.add("glock", I.glock(F(79), 0.58, R(), dur=0.5), T_VERY_FORGET, 0.15)
B.add("glock", I.glock(F(84), 0.64, R(), dur=0.8), T_VERY_FORGET + 0.16, 0.22)
cue(86.0, "musik: reprise megah F mayor skalabilitas dunia + penutup hangat & wink pelupa 105.60")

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
    d = 0.30
    t = np.arange(ns(d)) / SR
    y = np.sin(2 * np.pi * np.cumsum(f0 + 700 * (1 - np.exp(-t / 0.025))) / SR) * np.exp(-t / 0.045)
    return fades(y, 0.0005, 0.04)

def crowd(dur, r, voices=8, base=(120, 240), level=1.0):
    out = np.zeros((2, ns(dur)))
    for _ in range(voices):
        b = r.uniform(*base)
        x = X.babble(dur, rng(int(r.integers(1 << 30))), b, r.uniform(0.95, 1.15), rate=r.uniform(3.2, 4.6), active=r.uniform(0.4, 0.7))
        out += pan(x, r.uniform(-0.8, 0.8))
    return out * level / np.sqrt(voices)

# Ambience alun-alun & burung + gumam kerumunan antrean
for a, b in [(7.6, 20.2), (85.5, 105.5)]:
    sfx("amb", env_cut(X.breeze(b - a, R(), level=0.42, gust=0.06), 0.4, 0.6), a, 0.0, 0.38)
    sfx("amb", env_cut(X.bird_chirps(b - a, R(), density=0.28), 0.3, 0.6), a, 0.2, 0.28)
for a, b, lv in [(20.4, 28.0, 0.42), (41.8, 45.8, 0.52), (85.6, 91.8, 0.45)]:
    sfx("crowd", env_cut(crowd(b - a, R(), voices=8, level=lv), 0.4, 0.6), a)

# Whoosh antar-cut
for f in CUTS:
    sfx("whoosh", X.whoosh(0.38, R(), peak=0.45, tail=0.18), max(0.0, f / FPS - 0.20), 0.0, 0.34)
sfx("whoosh", X.whoosh(0.92, R(), peak=0.45), FLASH - 0.44, 0.0, 0.75)

# Hook: klik HP, dengung bingung lupa!
sfx("pop", plop(R(), 760), T_SWITCH_PAGE, 0.12, 0.75)
sfx("pop", plop(R(), 420), T_SERVER_FORGET, -0.08, 0.80)
sfx("clink", X.clink(R(), f0=2600, dur=0.16), T_BLINK_EYE, 0.0, 0.55)

# Latar & Eskalasi: kilau JWT, silang buku tamu, goresan pena, setop minuman, langkah lari satpam, tumpukan berkas
sfx("clink", X.clink(R(), f0=3200, dur=0.22), T_JWT_NAME, 0.2, 0.75)
sfx("wood", thock(R(), 165, 0.20), T_NO_DB_BOOK, 0.0, 0.70)
sfx("creak", X.creak(0.45, R(), rate0=140, rate1=210), T_WRITE_NAME, -0.1, 0.50)
sfx("wood", thock(R(), 190, 0.18), T_TAKE_DRINK + 0.4, 0.1, 0.70)
rr = R()
for k in range(9):
    sfx("feet", X.stroll_step(rr), 31.9 + k * 0.22, -0.3 + k * 0.07, 0.68)
for k in range(5):
    sfx("whoosh", X.whoosh(0.28, R(), peak=0.48), T_CLERK_PANIC + k * 0.24, -0.2 + k * 0.1, 0.48)

# Momen Gagal: Meja buku tamu jebol patah (45.94 s) & palang besi macet (49.00 s)!
sfx("crash", X.wood_crack(R()), T_TABLE_BREAK, 0.0, 1.05)
sfx("tear", X.timber_tear(R(), dur=0.75), T_TABLE_BREAK + 0.08, -0.1, 0.85)
sfx("slam", X.bolt_snap(R()), T_DOOR_JAM - 0.5, 0.0, 0.75)
cue(T_TABLE_BREAK, "SFX: meja kayu buku tamu patah jebol 45.94 + palang besi macet 48.50")

# Lelucon Fakta: paspor digital, kaca pembesar Base64, tempel plester kode di dahi sendiri!
sfx("clink", X.clink(R(), f0=2900, dur=0.20), T_PASSPORT, 0.0, 0.75)
sfx("clink", X.clink(R(), f0=3600, dur=0.18), T_BASE64, 0.1, 0.70)
sfx("wood", thock(R(), 240, 0.16), T_FOREHEAD - 0.15, -0.1, 0.82)
sfx("pop", plop(R(), 520), T_FOREHEAD + 0.05, -0.1, 0.85)

# Penjelasan: decit spidol nakal, dentam Stempel Kriptografi Emas, alarm merah & tendang keluar!
for k in range(4):
    sfx("squeak", X.swing_squeak(R(), a=0.4, fwd=(k % 2 == 0)), T_SCRIBBLE_ADMIN + k * 0.36, 0.1, 0.55)
sfx("stamp", X.hammer_hit(R(), big=1.05), T_SERVER_STAMP + 0.22, 0.0, 0.95)
sfx("clink", X.clink(R(), f0=3400, dur=0.24), T_CRYPTO_SEAL, 0.0, 0.80)
sfx("alarm", X.bolt_snap(R()), T_MATH_BROKEN, 0.0, 0.85)
sfx("kick", X.push_thump(R()), T_KICK_OUT, -0.1, 1.0)
sfx("whoosh", X.whoosh(0.55, R(), peak=0.15, f_lo=400, f_hi=2400), T_KICK_OUT + 0.04, -0.35, 0.85)
sfx("vox", X.oof(R(), kind="oof"), T_KICK_OUT + 0.06, -0.3, 0.80)
cue(T_KICK_OUT, "SFX: alarm segel pecah 82.02 & satpam mengusir pengunjung nakal 83.88")

# Golden Hour & Penutup: 3 gerbang mandiri, cangkir teh tenang, HP terbuka mulus, lambaian paspor & plop pelupa!
for k in range(3):
    sfx("clink", X.clink(R(), f0=2600 + k * 350, dur=0.18), T_WORLD_SERVERS + 0.4 + k * 0.35, -0.4 + k * 0.4, 0.68)
sfx("clink", X.clink(R(), f0=3800, dur=0.15), T_NO_PHONE - 0.4, 0.2, 0.58)
sfx("pop", plop(R(), 740), T_SMOOTH_APP, 0.08, 0.72)
sfx("flutter", X.flag_flutter(0.65, R()), T_WAVE_PASSPORT, 0.0, 0.55)
sfx("pop", plop(R(), 460), T_VERY_FORGET, 0.15, 0.80)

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

# Jeda hening komedi datar 1.4 s saat punchline "menulis kode rahasia di dahi sendiri" (66.0 - 67.4 s)
gate = np.ones(N)
ga, gb = ns(66.00), ns(67.35)
gate[ga:gb] = 0
gate[ns(65.78):ga] = np.linspace(1, 0, ga - ns(65.78))
gate[gb:ns(67.65)] = np.linspace(0, 1, ns(67.65) - gb)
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
    f.write("# Paspor Digital JWT - sound cues\n\n")
    for t_, w in sorted(cues):
        f.write(f"- {t_:6.2f} s  {w}\n")
    f.write("\n## Loudness\n\n" + json.dumps(rep, indent=1) + "\n")
print(json.dumps(rep))
