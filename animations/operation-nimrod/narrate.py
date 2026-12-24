#!/usr/bin/env python3
"""Reads each shot's "say" line in film.json with the free Kokoro voice -> out/vo/<shot id>.wav

    <venv with kokoro-onnx + soundfile>/bin/python narrate.py [film|raid] [--voice bm_george] [--speed 1.0]

Runs offline on the CPU. Models: .claude/kit/models (see README.md). A line that doesn't fit its shot is an error.
"""
import argparse
import json
import os
import sys
from pathlib import Path

import numpy as np
import soundfile as sf
from kokoro_onnx import Kokoro

HERE = Path(os.environ.get('FILM_DIR') or Path(__file__).parent).resolve()     # FILM_DIR=../another-film reads that film instead
MODELS = HERE.parents[1] / '.claude' / 'kit' / 'models'
NAME = sys.argv.pop(1) if len(sys.argv) > 1 and not sys.argv[1].startswith('-') else 'film'
OUT = HERE / 'out' / ('' if NAME == 'film' else NAME)
film = json.loads((HERE / f'{NAME}.json').read_text())
ap = argparse.ArgumentParser()
ap.add_argument('--voice', default=film.get('voice', 'bm_george'))
ap.add_argument('--speed', type=float, default=film.get('voiceSpeed', 1.0))
ap.add_argument('--out', default=str(OUT / 'vo'))
a = ap.parse_args()
out = Path(a.out)
out.mkdir(parents=True, exist_ok=True)
for f in out.glob('*.wav'):
    f.unlink()
tts = Kokoro(str(MODELS / 'kokoro-v1.0.onnx'), str(MODELS / 'voices-v1.0.bin'))
late = False


def speak(text, name):
    y, sr = tts.create(text, voice=a.voice, speed=a.speed, lang='en-gb')
    on = np.where(np.abs(y) > .01)[0]
    y = y[max(0, on[0] - int(.02 * sr)):on[-1] + int(.08 * sr)]
    sf.write(str(out / f'{name}.wav'), y, sr, subtype='PCM_16')
    return len(y) / sr


for s in film['shots']:
    if s.get('vo'):                                   # "vo": [[at, text], ...]: lines are pushed later, and the shot made longer, until all fit
        end = 0
        for i, line in enumerate(s['vo']):
            line[0] = round(max(line[0], end + (.45 if i else 0)), 2)
            end = line[0] + speak(line[1], f"{s['id']}_{i}")
        if 'keep' in s:                               # cut-down shots have a fixed length
            real = sum(b - a for a, b in s['keep']) / s.get('pace', 1)
            late |= end > real - .2
            print(f"{s['id']:9} ends {end:5.2f} of {real:5.2f} s{'   TOO LONG' if end > real - .2 else ''}")
            continue
        s['dur'] = max(s['dur'], round(end + .9, 1))
        print(f"{s['id']:9} ends {end:5.2f} of {s['dur']:5.2f} s")
    elif s.get('say'):
        end = s.get('sayAt', .3) + speak(s['say'], s['id'])
        over = end > s['dur'] - .1
        late |= over
        print(f"{s['id']:9} ends {end:5.2f} of {s['dur']:5.2f} s{'   TOO LONG' if over else ''}")
if any(s.get('vo') for s in film['shots']):           # save the fitted times, and run the on-screen clock through the shots that show it
    q = None
    for s in film['shots']:
        if s.get('clock') is not None:
            q = s['clock'] = round(q if q is not None else s['clock'], 1)
            q += s['dur']
    head = json.dumps({k: v for k, v in film.items() if k != 'shots'})[:-1]
    (HERE / f'{NAME}.json').write_text(head + ',\n  "shots": [\n    ' + ',\n    '.join(json.dumps(s, ensure_ascii=False) for s in film['shots']) + '\n  ]\n}\n')
    print(f"total {sum(sum(b - a for a, b in s['keep']) / s.get('pace', 1) if 'keep' in s else s['dur'] for s in film['shots']):.1f} s")
sys.exit('shorten those lines or lengthen their shots' if late else 0)
