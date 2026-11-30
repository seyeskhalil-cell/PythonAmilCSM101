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

# ---------- v2 additions for the full chocolate video ----------
def tone(f0, dur, decay, harm=((1, 1),)):
    tt = t(dur)
    return sum(a * np.sin(2 * np.pi * f0 * h * tt) for h, a in harm) * np.exp(-tt * decay)

tt = t(0.3); save("snap", hp(rng.standard_normal(len(tt)), 2) * np.exp(-tt * 90) + 0.4 * np.sin(2*np.pi*900*tt) * np.exp(-tt*70), 0.85)
tt = t(0.35); save("thwack", lp(rng.standard_normal(len(tt)), 4) * np.exp(-tt * 35) + np.sin(2*np.pi*140*tt) * np.exp(-tt*25), 0.85)
tt = t(0.5); f = 300 + 200*np.sin(tt*40); save("squelch", np.sin(2*np.pi*np.cumsum(f)/SR) * np.exp(-tt*8) * (0.6 + 0.4*lp(rng.standard_normal(len(tt)), 300)), 0.6)
save("tick", tone(2200, 0.06, 90, ((1, 1), (2.7, .3))), 0.6)
tt = t(0.9); save("scrape", hp(rng.standard_normal(len(tt)), 3) * (0.5 + 0.5*np.sin(2*np.pi*14*tt)) * np.sin(np.pi*tt/tt[-1]), 0.45)
tt = t(0.7); f = 1200 * np.exp(-tt*3) + 150; save("slide_down", np.sin(2*np.pi*np.cumsum(f)/SR) * np.minimum(1, (tt[-1]-tt)*6), 0.5)
tt = t(0.4); save("thud", np.sin(2*np.pi*np.cumsum(110*np.exp(-tt*6)+50)/SR) * np.exp(-tt*14) + 0.3*lp(rng.standard_normal(len(tt)), 20)*np.exp(-tt*30), 0.85)
tt = t(1.4); env = np.minimum(1, tt*8) * np.minimum(1, (tt[-1]-tt)*4)
save("horn", env * sum(np.sign(np.sin(2*np.pi*fr*tt)) * a for fr, a in [(110, 1), (138.6, .7)]) * 0.5, 0.5)
tt = t(0.6); save("clank", sum(np.sin(2*np.pi*fr*tt)*np.exp(-tt*d) for fr, d in [(420, 9), (1130, 12), (2380, 16)]) + hp(rng.standard_normal(len(tt)),2)*np.exp(-tt*80), 0.7)
tt = t(0.5); save("glug", sum(np.sin(2*np.pi*np.cumsum(120+380*(1-np.exp(-((tt-o)%0.16)*30)))/SR) * np.exp(-((tt-o)%0.16)*20) for o in [0]), 0.6)
tt = t(1.2); grains = (rng.random(len(tt)) > 0.995) * rng.standard_normal(len(tt)); save("sprinkle", hp(lp(grains, 2), 2) * np.sin(np.pi*tt/tt[-1]), 0.5)
tt = t(2.0); n = lp(rng.standard_normal(len(tt)), 40); save("slosh", n * (0.3 + 0.7*np.sin(np.pi*tt/1.0)**2), 0.5)
save("ting", tone(2637, 0.9, 5, ((1, 1), (2.01, .3), (3.2, .1))), 0.55)
tt = t(0.8); f = 300 + 1400*tt/tt[-1]; save("sweep_up", np.sin(2*np.pi*np.cumsum(f)/SR) * np.sin(np.pi*tt/tt[-1]), 0.4)
tt = t(0.8); f = 1700 - 1400*tt/tt[-1]; save("sweep_down", np.sin(2*np.pi*np.cumsum(f)/SR) * np.sin(np.pi*tt/tt[-1]), 0.4)
tt = t(6.0); ch = np.zeros(len(tt))
for k in range(14):
    o = int(rng.random()*len(tt)*0.92); d = t(0.12); fr = 2800 + 1500*rng.random()
    ch[o:o+len(d)] += np.sin(2*np.pi*np.cumsum(fr + 1800*np.sin(d*60))/SR) * np.sin(np.pi*d/d[-1])
save("birds", ch, 0.3)
tt = t(6.0); save("cicadas", hp(rng.standard_normal(len(tt)), 2) * (0.5+0.5*np.sign(np.sin(2*np.pi*48*tt))) * (0.6+0.4*np.sin(2*np.pi*0.4*tt)), 0.2)
tt = t(2.0); tk = np.zeros(len(tt))
for k in range(0, len(tt), int(SR*0.1)): s = tone(2600, 0.04, 120); tk[k:k+len(s)] += s[:len(tk)-k]
save("ticks_fast", tk, 0.5)
st = np.zeros(int(SR*1.6))
for i, fr in enumerate([523.25, 659.25, 783.99, 1046.5]):
    s = tone(fr, 1.2, 4, ((1, 1), (2, .25))); o = int(SR*0.09*i); st[o:o+len(s)] += s
save("sting", st, 0.6)

# music bed: light plucky loop, C–Am–F–G at 96 BPM, ~165 s
bpm = 96; beat = 60 / bpm; total = 220
mus = np.zeros(int(SR * total))
def pluck(fr, dur=0.5, vol=1.0):
    return vol * tone(fr, dur, 7, ((1, 1), (2, .35), (3, .12)))
chords = [[261.63, 329.63, 392.0], [220.0, 261.63, 329.63], [174.61, 220.0, 261.63], [196.0, 246.94, 293.66]]
bass = [65.41, 55.0, 87.31, 98.0]
nb = int(total / beat)
for b in range(nb):
    c = chords[(b // 4) % 4]; o = int(b * beat * SR)
    s = pluck(bass[(b // 4) % 4] * 2, 0.45, 0.9); mus[o:o+len(s)] += s[:len(mus)-o]
    for k, step in enumerate([0, 0.5]):
        n = c[(b * 2 + k) % 3] * 2; oo = int((b + step) * beat * SR)
        s = pluck(n, 0.35, 0.45); mus[oo:oo+len(s)] += s[:len(mus)-oo]
    sh = hp(rng.standard_normal(int(SR*0.05)), 2) * np.exp(-t(0.05)*80) * 0.25
    oo = int((b + 0.5) * beat * SR); mus[oo:oo+len(sh)] += sh[:len(mus)-oo]
fade_n = int(SR*3); mus[-fade_n:] *= np.linspace(1, 0, fade_n)
save("music_bed", mus, 0.5)

# longer hum for full videos
tt = t(220)
hum = (np.sin(2*np.pi*60*tt) + .5*np.sin(2*np.pi*120*tt)) + lp(rng.standard_normal(len(tt)), 200) * 3
save("hum_long", hum, 0.25)
print("v2 ok")

# ---------- v3 additions: sketch style ----------
tt = t(1.2)
n = hp(rng.standard_normal(len(tt)), 3)
strokes = (0.5 + 0.5 * np.sign(np.sin(2 * np.pi * 5.5 * tt + 2 * np.sin(2 * np.pi * 1.3 * tt))))
save("scribble", lp(n, 2) * lp(strokes, 400) * (0.7 + 0.3 * lp(rng.random(len(tt)), 800)), 0.35)
tt = t(0.25); save("pencil_tap", hp(rng.standard_normal(len(tt)), 2) * np.exp(-tt * 60) + 0.3 * np.sin(2*np.pi*600*tt)*np.exp(-tt*50), 0.5)
print("v3 ok")
