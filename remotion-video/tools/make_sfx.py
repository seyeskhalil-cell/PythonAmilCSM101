"""Generate the channel's own sound effects from scratch (no third-party audio).
Usage: python3 tools/make_sfx.py public/sfx"""
import sys, wave, numpy as np
SR = 44100
rng = np.random.default_rng(7)
out = sys.argv[1]

def t(sec): return np.arange(int(SR * sec)) / SR
def lp(x, n):  # simple low-pass: moving average
    return np.convolve(x, np.ones(n) / n, mode="same")
def hp(x, n): return x - lp(x, n)
def fade(x, a=0.005, r=0.02):
    a, r = int(SR * a), int(SR * r)
    x = x.copy(); x[:a] *= np.linspace(0, 1, a); x[-r:] *= np.linspace(1, 0, r); return x
def save(name, x, peak=0.7):
    x = fade(x); x = x / (np.max(np.abs(x)) + 1e-9) * peak
    with wave.open(f"{out}/{name}.wav", "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((x * 32767).astype(np.int16).tobytes())

# land / pop: quick downward pitch thump
tt = t(0.22); f = 320 * np.exp(-tt * 18) + 70
save("pop", np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt * 16))

# sizzle: crackly high noise with random flicker
tt = t(2.0); n = hp(rng.standard_normal(len(tt)), 6)
crackle = (rng.random(len(tt)) > 0.9993) * rng.standard_normal(len(tt)) * 6
flick = lp(rng.random(len(tt)), 2000) * 2
save("sizzle", (n * flick + lp(crackle, 3)) * np.minimum(1, tt * 6), 0.45)

# crack: sharp snap, two layers
tt = t(0.25); snap = hp(rng.standard_normal(len(tt)), 3) * np.exp(-tt * 60)
body = np.sin(2 * np.pi * 180 * tt) * np.exp(-tt * 30)
save("crack", snap + 0.5 * body, 0.8)

# whoosh: band of noise that swells and fades
tt = t(0.6); n = rng.standard_normal(len(tt)); n = lp(n, 8) - lp(n, 60)
save("whoosh", n * np.sin(np.pi * tt / tt[-1]) ** 2, 0.5)

# grind: rumbling rollers, amplitude-modulated low noise + gritty top
tt = t(2.0); n = lp(rng.standard_normal(len(tt)), 25)
am = 0.6 + 0.4 * np.sin(2 * np.pi * 22 * tt)
grit = hp(rng.standard_normal(len(tt)), 4) * 0.15
save("grind", (n * am + grit + 0.3 * np.sin(2 * np.pi * 55 * tt)) * np.minimum(1, tt * 8), 0.55)

# plop: liquid drop, pitch rising bloop
tt = t(0.3); f = 180 + 700 * (1 - np.exp(-tt * 25))
save("plop", np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt * 14), 0.6)

# ding-whoosh: signature "it became!" sound
tt = t(1.6); n = rng.standard_normal(len(tt)); n = lp(n, 5) - lp(n, 40)
sw = n * np.exp(-((tt - 0.25) / 0.15) ** 2)
bell = sum(a * np.sin(2 * np.pi * fr * tt) * np.exp(-tt * d)
           for fr, a, d in [(1318.5, 1, 3), (2637, .4, 5), (1975.5, .25, 4), (3951, .12, 7)])
bell[: int(SR * 0.28)] = 0
save("ding_whoosh", 0.6 * sw + np.roll(bell, 0) * (tt >= 0.28), 0.75)

# ambience: soft factory hum
tt = t(10.5)
hum = (np.sin(2 * np.pi * 60 * tt) + .5 * np.sin(2 * np.pi * 120 * tt) + .25 * np.sin(2 * np.pi * 180 * tt))
hum += lp(rng.standard_normal(len(tt)), 200) * 3
save("hum", hum, 0.25)
print("ok")

# crackle: old film / vinyl surface noise (1930s look)
tt = t(10.5); hiss = lp(rng.standard_normal(len(tt)), 3) * 0.08
pops = (rng.random(len(tt)) > 0.9985) * rng.standard_normal(len(tt)) * 3
save("crackle", hiss + lp(pops, 2), 0.3)
print("crackle ok")
