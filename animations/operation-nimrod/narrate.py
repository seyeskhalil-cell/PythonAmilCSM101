#!/usr/bin/env python3
"""Reads each shot's "say" line in film.json with the free Kokoro voice -> out/vo/<shot id>.wav

    <venv with kokoro-onnx + soundfile>/bin/python narrate.py [film|raid] [--voice bm_george] [--speed 1.0]

Runs offline on the CPU. Models: .claude/kit/models (see README.md). A line that doesn't fit its shot is an error.
"""
import argparse
import json
import sys
from pathlib import Path

import numpy as np
import soundfile as sf
from kokoro_onnx import Kokoro

HERE = Path(__file__).resolve().parent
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
for s in film['shots']:
    if not s.get('say'):
        continue
    y, sr = tts.create(s['say'], voice=a.voice, speed=a.speed, lang='en-gb')
    on = np.where(np.abs(y) > .01)[0]
    y = y[max(0, on[0] - int(.02 * sr)):on[-1] + int(.08 * sr)]
    sf.write(str(out / f"{s['id']}.wav"), y, sr, subtype='PCM_16')
    end = s.get('sayAt', .3) + len(y) / sr
    over = end > s['dur'] - .1
    late |= over
    print(f"{s['id']:9} ends {end:5.2f} of {s['dur']:5.2f} s{'   TOO LONG' if over else ''}")
sys.exit('shorten those lines or lengthen their shots' if late else 0)
