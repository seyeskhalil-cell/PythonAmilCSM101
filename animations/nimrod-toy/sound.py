#!/usr/bin/env python3
"""Synthesises the clip's sound (no samples) -> out/sound.wav. Times match SHOTS in toy.py."""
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
