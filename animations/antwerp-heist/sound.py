#!/usr/bin/env python3
"""Synthesises the soundtrack from film.json (no samples): plucked underscore, paper sounds, and the narration -> out/sound.wav"""
import json
import wave
from pathlib import Path

import numpy as np

HERE = Path(__file__).resolve().parent
SR = 44100
film = json.loads((HERE / 'film.json').read_text())
total = sum(s['dur'] for s in film['shots'])
mix = np.zeros(int(total * SR) + SR)
rng = np.random.default_rng(2003)
tt = lambda d: np.arange(int(d * SR)) / SR


def noise(d, lo, hi):
    x = rng.standard_normal(int(d * SR))
    f = np.fft.rfftfreq(len(x), 1 / SR)
    y = np.fft.irfft(np.fft.rfft(x) / (1 + (lo / np.maximum(f, 1)) ** 4) / (1 + (f / hi) ** 4), len(x))
    return y / np.abs(y).max()


def add(at, y, gain=1.0, to=None):
    to = mix if to is None else to
    i = max(0, int(at * SR))
    y = y[:len(to) - i]
    to[i:i + len(y)] += y * gain


def pluck(f, d=1.1):
    t = tt(d)
    return sum(a * np.sin(2 * np.pi * f * k * t) * np.exp(-t * (3.5 + 2.2 * k)) for k, a in ((1, 1), (2, .45), (3, .22), (4, .1)))


# music: a sneaking pizzicato in A minor, 104 bpm, thinner under the reveal and the ending
beat = 60 / 104
chords = [(110, 220, 261.6, 329.6), (87.3, 174.6, 220, 261.6), (73.4, 146.8, 220, 293.7), (82.4, 164.8, 207.7, 246.9)]
starts, t0 = {}, 0
for s in film['shots']:
    starts[s['id']] = t0
    t0 += s['dur']
for n, x in enumerate(np.arange(0, total - 2.5, beat / 2)):
    c = chords[n // 16 % 4]
    quiet = x > starts['end']
    if n % 8 == 0:
        add(x, pluck(c[0], 1.8), .2)
    elif n % 8 == 5 and not quiet:
        add(x, pluck(c[0] * 1.5, 1.2), .1)
    if n % 2 == 1 and (n // 2 % 4 != 3) and not quiet:
        add(x, pluck(c[1 + n // 2 % 3], .8), .075)
    if starts['how'] < x < starts['rubbish'] and n % 2 == 0:      # ticking while they are inside
        add(x, noise(.03, 3000, 9000) * np.exp(-tt(.03) * 160), .05)

FX = {
    'slap': lambda: noise(.16, 250, 5200) * np.exp(-tt(.16) * 42) * .34,
    'pop': lambda: np.concatenate([noise(.18, 900, 6000) * (tt(.18) / .18) ** 2 * .13, noise(.2, 200, 3800) * np.exp(-tt(.2) * 30) * .36]),
    'swish': lambda: noise(.4, 1500, 8000) * np.sin(np.pi * tt(.4) / .4) ** 2 * .15,
    'tick': lambda: np.sin(2 * np.pi * 1500 * tt(.06)) * np.exp(-tt(.06) * 80) * .2,
    'yarn': lambda: noise(1, 500, 2600) * np.sin(np.pi * tt(1)) * (.6 + .4 * np.sin(2 * np.pi * 24 * tt(1))) * .07,
    'thud': lambda: (np.sin(2 * np.pi * 70 * tt(.35)) * np.exp(-tt(.35) * 14) + .4 * noise(.35, 80, 900) * np.exp(-tt(.35) * 20)) * .5,
    'rip': lambda: noise(.5, 1200, 7500) * (.5 + .5 * np.sign(np.sin(2 * np.pi * 55 * tt(.5)))) * np.sin(np.pi * tt(.5) / .5) * .2,
    'spray': lambda: noise(1, 3500, 12000) * np.clip(np.minimum(tt(1) * 20, (1 - tt(1)) * 8), 0, 1) * .16,
}
for i, s in enumerate(film['shots']):
    a = starts[s['id']]
    if i:
        add(a - .3, noise(.6, 700, 6000) * np.sin(np.pi * tt(.6) / .6) ** 2, .16)              # the sheet that wipes between shots
    for name, line, dt in s['sfx']:
        x = a + s['vo'][line][0] + dt
        if name == 'boxes':
            for _ in range(60):
                add(x + rng.random() * 2, np.sin(2 * np.pi * rng.uniform(500, 1500) * tt(.09)) * np.exp(-tt(.09) * 60) + noise(.09, 900, 6000) * np.exp(-tt(.09) * 60), .06)
        else:
            add(x, FX[name]())

vo, duck = np.zeros_like(mix), np.ones_like(mix)
for s in film['shots']:
    for n, (at, _) in enumerate(s['vo']):
        with wave.open(str(HERE / 'out' / 'vo' / f"{s['id']}_{n}.wav")) as w:
            y, sr = np.frombuffer(w.readframes(w.getnframes()), '<i2') / 32768, w.getframerate()
        y = np.interp(np.arange(int(len(y) * SR / sr)) * sr / SR, np.arange(len(y)), y)
        y *= .13 / np.sqrt(np.mean(y ** 2))
        i = int((starts[s['id']] + at) * SR)
        add(i / SR, y, 1, vo)
        duck[max(0, i - SR // 5):i + len(y) + SR // 5] = .5
duck = np.convolve(np.pad(duck[::100], 50, mode='edge'), np.ones(101) / 101, 'valid')
mix = np.tanh((mix * np.interp(np.arange(len(mix)), np.arange(len(duck)) * 100, duck) + vo * 1.5)[:int(total * SR)] * 1.2)
mix[-int(1.2 * SR):] *= np.linspace(1, 0, int(1.2 * SR))
mix *= .89 / np.abs(mix).max()
with wave.open(str(HERE / 'out' / 'sound.wav'), 'wb') as w:
    w.setnchannels(1)
    w.setsampwidth(2)
    w.setframerate(SR)
    w.writeframes((mix * 32767).astype('<i2').tobytes())
print(f'sound: {total:.1f} s')
