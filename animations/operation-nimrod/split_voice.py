#!/usr/bin/env python3
"""Cuts one recording per chapter (out/nimrod/take/1.mp3 ... 4.mp3) into lines -> out/nimrod/vo/<shot>_<n>.wav
Picks the pauses that best match the length of each written line.   python split_voice.py   (numpy, ffmpeg)"""
import subprocess
import sys
import wave
from pathlib import Path

import numpy as np

HERE = Path(__file__).parent
argv, sys.argv = sys.argv, ['x', '--script']
try:
    exec((HERE / 'build_nimrod.py').read_text().split("if '--script'")[0])
finally:
    sys.argv = argv
OUT, SR = HERE / 'out' / 'nimrod', 44100
(OUT / 'vo').mkdir(parents=True, exist_ok=True)
for n, chapter in enumerate(CH, 1):
    f = OUT / 'take' / f'{n}.mp3'
    if not f.exists():
        continue
    y = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', str(f), '-ac', '1', '-ar', str(SR), '-f', 's16le', '-'], capture_output=True, check=True).stdout, '<i2')
    names = [(f"{s['id']}_{i}", t[0]) for s, lines, *_ in chapter for i, t in enumerate(lines)]
    h = SR // 100
    e = np.sqrt((y[:len(y) // h * h].reshape(-1, h).astype(float) ** 2).mean(1))
    loud = e > max(60, np.percentile(e, 90) * .035)
    on = np.where(loud)[0]
    gaps = [(a, b) for a, b in zip(on[:-1], on[1:]) if b - a > 22]              # pauses over .22 s
    pts = [(on[0], on[0])] + gaps + [(on[-1], on[-1])]
    say = np.array([len(t) + 9 * (t.count('.') - 1 + t.count(',') * .5) for _, t in names], float)
    rate = (on[-1] - on[0]) / (say.sum() + 9 * len(say))
    N, M = len(names), len(pts)
    best, back = np.full((N + 1, M), 1e18), np.zeros((N + 1, M), int)
    best[0, 0] = 0
    for i in range(1, N + 1):
        for j in range(i, M):
            for k in range(i - 1, j):
                if best[i - 1, k] < 1e18:
                    want, got = say[i - 1] * rate, pts[j][0] - pts[k][1]
                    c = best[i - 1, k] + ((got - want) / (want + 60)) ** 2 * 6 - min(pts[j][1] - pts[j][0], 120) / 60
                    if c < best[i, j]:
                        best[i, j], back[i, j] = c, k
    j = M - 1
    for i in range(N, 0, -1):
        k = back[i, j]
        a, b = max(0, pts[k][1] - 4) * h, (pts[j][0] + 12) * h
        seg = y[a:b].astype(float)
        m = SR // 50
        seg[-m:] *= np.linspace(1, 0, m)
        with wave.open(str(OUT / 'vo' / f'{names[i - 1][0]}.wav'), 'wb') as w:
            w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(seg.astype('<i2').tobytes())
        j = k
    print(f'chapter {n}: {N} lines, {len(gaps)} pauses, {len(y) / SR:.1f} s')
