#!/usr/bin/env python3
"""Synthesises the clip's sound (no samples) -> out/sound.wav. Times match SHOTS in toy.py."""
import sys
import wave
from pathlib import Path

import numpy as np

SR, DUR = 44100, 10.2
rng = np.random.default_rng(5)
mix = np.zeros(int(DUR * SR))
tt = lambda d: np.arange(int(d * SR)) / SR


def noise(d, lo, hi):
    x = rng.standard_normal(int(d * SR)); f = np.fft.rfftfreq(len(x), 1 / SR)
    y = np.fft.irfft(np.fft.rfft(x) / (1 + (lo / np.maximum(f, 1)) ** 4) / (1 + (f / hi) ** 4), len(x))
    return y / np.abs(y).max()


def add(at, y, g=1.0):
    i = int(at * SR); y = y[:len(mix) - i]; mix[i:i + len(y)] += y * g


if len(sys.argv) > 1 and sys.argv[1] == 'rope':
    add(0, noise(DUR, 60, 420), .06); t = tt(DUR)
    add(0, (np.sin(2 * np.pi * 55 * t) + .5 * np.sin(2 * np.pi * 82.4 * t)) * np.clip(t / 5, 0, 1) * (.7 + .3 * np.sin(2 * np.pi * .5 * t)), .07)
    for x in np.arange(0, 9.8, .75): add(x, np.sin(2 * np.pi * 48 * tt(.4)) * np.exp(-tt(.4) * 11), .2)
    def thud(x, g): u = tt(.35); add(x, np.sin(2 * np.pi * (75 - 40 * u) * u) * np.exp(-u * 13) + .5 * noise(.35, 100, 1600) * np.exp(-u * 24), g)
    def zip_(x, d, g): u = tt(d); add(x, noise(d, 900, 5200) * np.sin(np.pi * u / d) ** .7 * (.8 + .2 * np.sin(2 * np.pi * 38 * u)), g)
    for x in (.15, .4): u = tt(1.0); add(x, noise(1.0, 300, 2600) * np.sin(np.pi * u) ** 2 * (.6 + .4 * np.sin(2 * np.pi * 11 * u)), .2); add(x + 1.02, noise(.12, 200, 2500) * np.exp(-tt(.12) * 40), .25)
    for x, g in ((1.55, .3), (2.0, .25), (2.55, .35), (3.0, .3), (3.55, .35), (4.65, .55), (5.65, .55), (6.65, .55)): thud(x, g); zip_(x + .08, .8, .1 if x < 4 else .2)
    zip_(4.02, .6, .2); zip_(7.0, .75, .22); thud(7.75, .85); zip_(7.75, .8, .18); thud(8.55, .8)
    for x in (8.15, 9.0): add(x, noise(.05, 1500, 7000) * np.exp(-tt(.05) * 90), .2)
    for a, d, lo, hi in ((4.3, .8, 500, 2600), (5.3, 1.0, 300, 1500), (8.9, 1.0, 400, 2000)): u = tt(d); add(a, noise(d, lo, hi) * np.sin(np.pi * u / d) ** 1.4, .2)
else:
    add(0, noise(DUR, 60, 420), .05)                                              # evening air
    t = tt(DUR); add(0, (np.sin(2 * np.pi * 55 * t) + .5 * np.sin(2 * np.pi * 82.4 * t)) * np.clip(t / 4, 0, 1) * (.7 + .3 * np.sin(2 * np.pi * .5 * t)), .055)
    for x in np.arange(0, 4.5, .75): add(x, np.sin(2 * np.pi * 48 * tt(.4)) * np.exp(-tt(.4) * 11), .2)
    for a, d in ((.15, .8), (1.05, .7), (1.85, .7)):                              # rope through the gloves
        u = tt(d); add(a, noise(d, 900, 5200) * np.sin(np.pi * u / d) ** .7 * (.8 + .2 * np.sin(2 * np.pi * 38 * u)), .16)
    u = tt(.35); add(2.55, np.sin(2 * np.pi * (75 - 40 * u) * u) * np.exp(-u * 13) + .5 * noise(.35, 100, 1400) * np.exp(-u * 24), .6)   # boots
    add(3.75, noise(.05, 1500, 7000) * np.exp(-tt(.05) * 90), .25); add(3.86, noise(.05, 1200, 6000) * np.exp(-tt(.05) * 90), .3)         # bolt
    u = tt(3); add(4.55, np.sin(2 * np.pi * (38 * u + 9 * (1 - np.exp(-u * 9)))) * np.exp(-u * 2.6) + 1.1 * noise(3, 40, 1500) * np.exp(-u * 3.4) + .8 * noise(3, 900, 9000) * np.exp(-u * 16), 1.1)
    for _ in range(45):                                                           # glass and plaster landing
        x = 4.95 + rng.exponential(.45); u = tt(.12); add(min(x, 9), np.sin(2 * np.pi * rng.uniform(2200, 6500) * u) * np.exp(-u * 50), rng.uniform(.015, .06))
    u = tt(5.5); add(4.7, noise(5.5, 90, 900) * (.7 + .3 * noise(5.5, .5, 9)) * np.clip(u * 2, 0, 1), .22)      # fire
    for a, d, lo, hi in ((7.7, .9, 500, 2600), (8.9, 1.1, 300, 1500)):            # breathing through the respirator
        u = tt(d); add(a, noise(d, lo, hi) * np.sin(np.pi * u / d) ** 1.4, .3)
mix = np.tanh(mix * 1.2); mix[-int(.5 * SR):] *= np.linspace(1, 0, int(.5 * SR)); mix *= .87 / np.abs(mix).max()
out = Path(__file__).parent / 'out'; out.mkdir(exist_ok=True)
with wave.open(str(out / 'sound.wav'), 'wb') as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix * 32767).astype('<i2').tobytes())
