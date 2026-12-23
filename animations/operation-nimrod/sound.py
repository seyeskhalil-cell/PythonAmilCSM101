#!/usr/bin/env python3
"""Synthesises the film's soundtrack from film.json (no samples, no downloads) -> out/sound.wav"""
import json
import wave
from pathlib import Path

import numpy as np

HERE = Path(__file__).resolve().parent
SR = 44100
film = json.loads((HERE / 'film.json').read_text())
starts, total = {}, 0.0
for s in film['shots']:
    starts[s['id']] = (total, s)
    total += s['dur']
mix = np.zeros(int(total * SR) + SR)
rng = np.random.default_rng(1980)


def band(x, lo, hi):
    """crude band-pass in the frequency domain"""
    f = np.fft.rfftfreq(len(x), 1 / SR)
    X = np.fft.rfft(x)
    X *= 1 / (1 + (lo / np.maximum(f, 1)) ** 4) / (1 + (f / hi) ** 4)
    return np.fft.irfft(X, len(x))


def noise(d, lo, hi):
    y = band(rng.standard_normal(int(d * SR)), lo, hi)
    return y / np.abs(y).max()


def tt(d):
    return np.arange(int(d * SR)) / SR


def add(at, y, gain=1.0, fade=0.0):
    y = y.copy()
    n = min(int(fade * SR), len(y) // 2)
    if n:
        y[:n] *= np.linspace(0, 1, n)
        y[-n:] *= np.linspace(1, 0, n)
    i = int(at * SR)
    y = y[:len(mix) - i]
    mix[i:i + len(y)] += y * gain


def tone(f, d, harm=(1, .5, .25)):
    t = tt(d)
    return sum(a * np.sin(2 * np.pi * f * (k + 1) * t * (1 + .0015 * k)) for k, a in enumerate(harm))


def boom(at, gain=1.0):
    t = tt(3.5)
    add(at, np.sin(2 * np.pi * (38 * t + 9 * (1 - np.exp(-t * 9)))) * np.exp(-t * 2.2), .95 * gain)
    add(at, noise(3.5, 30, 900) * np.exp(-t * 2.4), 1.1 * gain)
    add(at, noise(3.5, 900, 7000) * np.exp(-t * 11), .7 * gain)
    for _ in range(16):                                            # falling glass
        u = tt(.18)
        add(at + .25 + rng.random() * 1.3, np.sin(2 * np.pi * rng.uniform(2500, 6500) * u) * np.exp(-u * 35), .05 * gain)


def tick(at, gain=.2):
    u = tt(.06)
    add(at, np.sin(2 * np.pi * 1900 * u) * np.exp(-u * 110), gain)


def pops(at, n, gain=.35):
    for k in range(n):
        u = tt(.22)
        add(at + k * .12, noise(.22, 120, 1300) * np.exp(-u * 24), gain)


def steps(a, b, rate, gain=.12):
    for x in np.arange(a, b, 1 / rate):
        u = tt(.09)
        add(x + rng.random() * .02, noise(.09, 90, 900) * np.exp(-u * 45), gain * rng.uniform(.6, 1))


# music: a slow minor drone that tightens into a pulse from the roof onwards
at = lambda k: starts[k][0]
dur = lambda k: starts[k][1]['dur']
chords = [(55, 110, 130.8), (49, 98, 146.8), (43.65, 87.3, 130.8), (41.2, 82.4, 123.5)]
t0, i = 0.0, 0
while t0 < total:
    for f in chords[i % 4]:
        add(t0, tone(f, 7.5) * (1 + .15 * np.sin(2 * np.pi * .23 * tt(7.5))), .05, 1.6)
    t0 += 6
    i += 1
raid, end = at('roof'), at('lawn')
for k, x in enumerate(np.arange(raid, end, .25)):
    u = tt(.2)
    add(x, tone(55 if k % 8 < 6 else 65.4, .2, (1, .7, .5, .3)) * np.exp(-u * 16), .16 if k % 4 == 0 else .09)
for x in np.arange(raid, end, 1.0):
    u = tt(.4)
    add(x, np.sin(2 * np.pi * (48 * u + 4 * (1 - np.exp(-u * 25)))) * np.exp(-u * 9), .3)

# ambience and effects per shot
add(at('street'), noise(dur('street') + dur('storm'), 60, 700), .05, .8)
steps(at('storm') + .2, at('storm') + 6, 9, .16)
for x in np.arange(at('hostages'), at('siege'), 1.0):
    tick(x)
add(at('siege'), noise(dur('siege'), 80, 600), .06, .6)
sir = tt(dur('siege'))
add(at('siege'), np.sign(np.sin(2 * np.pi * np.cumsum(np.where((sir * 1.6) % 1 < .5, 466, 622)) / SR)) * np.exp(-sir * .45), .018, .3)
add(at('door'), noise(dur('door'), 60, 400), .06, .8)
for x in np.arange(at('door'), at('door') + 5, .95):               # heartbeat
    for o, g in ((0, .4), (.2, .25)):
        u = tt(.25)
        add(x + o, np.sin(2 * np.pi * 50 * u) * np.exp(-u * 16), g)
pops(at('door') + 3.1, 1, .45)
steps(at('roof') + .3, at('roof') + 2.7, 10, .13)
add(at('roof'), noise(dur('roof') + dur('abseil'), 200, 1500), .04, .8)
for k in ('abseil', 'balcony'):
    boom(at(k) + starts[k][1]['blast'])
steps(at('inside'), at('inside') + dur('inside'), 7, .14)
add(at('inside'), noise(dur('inside'), 60, 500), .1, .5)
for x, n in ((2.1, 2), (3.7, 3), (5.1, 1)):
    pops(at('inside') + x, n, .5)
add(at('lawn'), noise(dur('lawn'), 150, 1800) * (.7 + .3 * np.sin(2 * np.pi * .4 * tt(dur('lawn')))), .06, 1)

# narration from narrate.py, if it has been made: the rest dips under each line
vo, duck = np.zeros_like(mix), np.ones_like(mix)
for k, (t0, s) in starts.items():
    f = HERE / 'out' / 'vo' / f'{k}.wav'
    if not s.get('say') or not f.exists():
        continue
    with wave.open(str(f)) as w:
        y, sr = np.frombuffer(w.readframes(w.getnframes()), '<i2') / 32768, w.getframerate()
    y = np.interp(np.arange(int(len(y) * SR / sr)) * sr / SR, np.arange(len(y)), y)
    y *= .13 / np.sqrt(np.mean(y ** 2))
    i, r = int((t0 + s.get('sayAt', .3)) * SR), int(.25 * SR)
    y = y[:len(vo) - i]
    vo[i:i + len(y)] += y
    j = max(0, i - r)
    duck[j:i + len(y) + r] = .33
duck = np.convolve(np.pad(duck[::100], 50, mode='edge'), np.ones(101) / 101, 'valid')
mix = mix * np.interp(np.arange(len(mix)), np.arange(len(duck)) * 100, duck) + vo * 1.5
mix = np.tanh(mix[:int(total * SR)] * 1.25)
mix[-int(.8 * SR):] *= np.linspace(1, 0, int(.8 * SR))
mix *= .89 / np.abs(mix).max()
(HERE / 'out').mkdir(exist_ok=True)
with wave.open(str(HERE / 'out' / 'sound.wav'), 'wb') as w:
    w.setnchannels(1)
    w.setsampwidth(2)
    w.setframerate(SR)
    w.writeframes((mix * 32767).astype('<i2').tobytes())
print(f'sound: {total:.1f} s')
