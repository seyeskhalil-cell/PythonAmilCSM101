#!/usr/bin/env python3
"""Synthesises the film's soundtrack from film.json (no samples, no downloads) -> out/sound.wav"""
import json
import sys
import wave
from pathlib import Path

import numpy as np

HERE = Path(__file__).resolve().parent
SR = 44100
NAME = sys.argv[1] if len(sys.argv) > 1 else 'film'
OUT = HERE / 'out' / ('' if NAME == 'film' else NAME)
film = json.loads((HERE / f'{NAME}.json').read_text())
for s in film['shots']:                       # "keep"/"pace" shots: move their effects to where they land in the finished film
    if 'keep' in s:
        pace, done, moved = s.get('pace', 1), 0.0, []
        for a, b in s['keep']:
            for name, x, *arg in s.get('sfx', []):
                end = x + arg[0] if name == 'walk' and arg else x
                if a <= x < b:
                    moved.append([name, (done + x - a) / pace, *([min(end, b) - x] if name == 'walk' and arg else arg)])
                elif name == 'walk' and x < a < end:
                    moved.append([name, done / pace, (min(end, b) - a) / pace])
                elif x == 0 and not done and name != 'walk':
                    moved.append([name, 0, *arg])
            done += b - a
        s['sfx'], s['dur'] = moved, done / pace
        del s['keep']
starts, total = {}, 0.0
for s in film['shots']:
    a, b = s.get('in', 0), s.get('out', s['dur'])                  # trimmed shots
    starts[s['id']] = (total - a, s)
    total += b - a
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


def first_music():
    """the first film's music: a slow minor drone that tightens into a pulse from the roof onwards"""
    at = lambda k: starts[k][0]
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


def tense_music():
    """for lock.json: low drone, and a tight pulse only in shots with "beat" (its value is the strength); silence is left on purpose"""
    t0, i = 0.0, 0
    while t0 < total:
        for f in chords[i % 4][:2]:
            add(t0, tone(f, 7.5) * (1 + .25 * np.sin(2 * np.pi * .31 * tt(7.5))), .035, 1.6)
        t0 += 6
        i += 1
    for x0, s in starts.values():
        g = s.get('beat', 0)
        for k, x in enumerate(np.arange(x0, x0 + s['dur'] - .05, .21) if g else []):
            add(x, tone([55, 55, 65.4, 55, 55, 82.4, 65.4, 51.9][k // 4 % 8], .19, (1, .8, .6, .4)) * np.exp(-tt(.19) * 15), g * (.17 if k % 4 == 0 else .08))
            if k % 4 == 0:
                u = tt(.35)
                add(x, np.sin(2 * np.pi * (46 * u + 5 * (1 - np.exp(-u * 28)))) * np.exp(-u * 10), .42 * g)


def action_score(calm=False, plain=False):
    """a driving 132 bpm score plus the effects each shot lists under "sfx": [name, seconds into the shot]"""
    beat = 60 / 132
    pre = {'thud': (noise(.4, 40, 500) * np.exp(-tt(.4) * 14) + np.sin(2 * np.pi * 62 * tt(.4)) * np.exp(-tt(.4) * 13), .55),
           'clank': (sum(np.sin(2 * np.pi * f * tt(.3)) for f in (1240, 1873, 2790)) * np.exp(-tt(.3) * 26), .07),
           'blip': (tone(880, .18) * np.exp(-tt(.18) * 18), .16),
           'zip': (noise(1.1, 700, 5200) * np.sin(np.pi * tt(1.1) / 1.1) ** .6, .14),
           'creak': (np.sin(2 * np.pi * (170 * tt(.6) + 6 * np.sin(2 * np.pi * 9 * tt(.6)))) * np.sin(np.pi * tt(.6) / .6), .08),
           'snap': (noise(.3, 500, 6000) * np.exp(-tt(.3) * 30), .6),
           'slowshot': ((noise(.8, 30, 700) + np.sin(2 * np.pi * 45 * tt(.8))) * np.exp(-tt(.8) * 7), .5),
           'bang': (noise(1.6, 60, 7000) * np.exp(-tt(1.6) * 7), 1.3),
           'ring': (np.sin(2 * np.pi * 3700 * tt(3)) * np.exp(-tt(3) * 1.3), .06),
           'hit': (np.sin(2 * np.pi * (44 * tt(2) + 5 * (1 - np.exp(-tt(2) * 12)))) * np.exp(-tt(2) * 2.4) + .3 * noise(2, 60, 2500) * np.exp(-tt(2) * 6), .7),
           'heart': (np.sin(2 * np.pi * 52 * tt(.3)) * np.exp(-tt(.3) * 14), .55),
           'tock': (np.sin(2 * np.pi * 820 * tt(.12)) * np.exp(-tt(.12) * 60) + noise(.12, 300, 2500) * np.exp(-tt(.12) * 90), .3),
           'riser': (noise(1.9, 300, 4000) * (tt(1.9) / 1.9) ** 2, .28),
           'down': (np.sin(2 * np.pi * np.cumsum(260 * np.exp(-tt(1.4) * 2.6) + 30) / SR) * np.exp(-tt(1.4) * 1.6), .4)}
    quiet = [(starts['snag'][0] + (0 if 'kit' in starts else 5.9), starts['skylight'][0] + starts['skylight'][1]['blast'])] if 'snag' in starts else []
    fr = starts.get('frame')
    if fr:
        quiet.append((fr[0] + fr[1]['blast'] - 1.6, fr[0] + fr[1]['blast'] + 3))       # the music drops out for the slow motion
    kick = np.sin(2 * np.pi * (47 * tt(.32) + 5 * (1 - np.exp(-tt(.32) * 30)))) * np.exp(-tt(.32) * 11)
    hat = noise(.06, 5000, 12000) * np.exp(-tt(.06) * 70)
    snare = noise(.2, 300, 6000) * np.exp(-tt(.2) * 20)
    last = starts[film['shots'][-1]['id']][0]
    if plain and film['score'] == 'tense':
        tense_music()
    elif plain:
        first_music()
    if calm:                                                       # no drums: a slow low pulse under the raid only
        up = [(t0, t0 + s['dur']) for t0, s in starts.values() if s.get('raid')]
        for n, x in enumerate(np.arange(up[0][0], up[-1][1], 1.5)):
            add(x, np.sin(2 * np.pi * (43 * tt(.9) + 2 * (1 - np.exp(-tt(.9) * 14)))) * np.exp(-tt(.9) * 5), .26 if n % 2 == 0 else .15)
            if n % 4 == 0:
                add(x, tone([55, 51.9, 49, 51.9][n // 4 % 4], 6.4), .035, 1.4)
    for n, x in enumerate(np.arange(0, 0 if calm or plain else total - 1, beat / 2)):
        if any(p <= x < q for p, q in quiet) or x > last + 5.4:
            continue
        note = [55, 55, 65.4, 55, 73.4, 65.4, 55, 49][n // 16 % 8]
        add(x, tone(note, beat * .45, (1, .8, .6, .45, .3)) * np.exp(-tt(beat * .45) * 9), .13)
        if x > starts.get('kit', (-1,))[0]:
            if n % 4 == 0:
                add(x, kick, .5)
            if n % 8 == 4:
                add(x, snare, .2)
            add(x, hat, .05 if n % 2 else .025)
    for n, x in enumerate(np.arange(0, 0 if plain else total, 7.27)):
        for f in chords[n % 4]:
            add(x, tone(f, 8.5), .04, 1.5)
    for t0, s in starts.values():
        for name, dt, *arg in s.get('sfx', []):
            a, b = s.get('in', 0), s.get('out', s['dur'])
            if dt < a and name in ('wind', 'fire', 'ring'):
                dt = a
            if not a <= dt < b:
                continue
            x, left = t0 + dt, b - dt
            if name == 'boom':
                boom(x, 1.25)
            elif name == 'glass':
                add(x, noise(.5, 2500, 11000) * np.exp(-tt(.5) * 9), .4)
                for _ in range(22):
                    u = tt(.16)
                    add(x + rng.random() * 1.1, np.sin(2 * np.pi * rng.uniform(2600, 7500) * u) * np.exp(-u * 38), .06)
            elif name == 'wind':
                add(x, noise(left, 200, 1400), .06, .5)
            elif name == 'fire':
                add(x, noise(left, 80, 1500) * (.7 + .3 * noise(left, 1, 9)), .14, .3)
            elif name in ('burst', 'gun'):                         # short aimed burst (submachine gun) / slower return fire
                for k in range(arg[0] if arg else 3):
                    add(x + k * (.085 if name == 'burst' else .135), noise(.5, 70, 5200) * np.exp(-tt(.5) * 26) + .5 * noise(.5, 40, 500) * np.exp(-tt(.5) * 8), .62 if name == 'burst' else .5)
                add(x, noise(1.8, 60, 900) * np.exp(-tt(1.8) * 2.6), .16)
            elif name == 'muffled':
                for k in range(arg[0] if arg else 3):
                    add(x + k * .14, noise(.4, 40, 420) * np.exp(-tt(.4) * 15), .55)
            elif name == 'walk':                                   # slow, careful footsteps; arg = seconds
                steps(x, x + (arg[0] if arg else left), 1.7, .16)
            elif name == 'phone':                                  # an old telephone bell: two short rings
                for y in (0, .62):
                    u = tt(.42)
                    add(x + y, (np.sin(2 * np.pi * 1330 * u) + .7 * np.sin(2 * np.pi * 1690 * u)) * (np.sin(2 * np.pi * 22 * u) > -.2) * np.minimum(1, (.42 - u) * 12), .075)
            elif name == 'drill':                                  # a slow hand-drill, through brick
                d = min(arg[0] if arg else left, left)
                add(x, noise(d, 180, 900) * (.55 + .45 * np.sin(2 * np.pi * 6.5 * tt(d))), .11, .12)
            elif name == 'breath':                                 # through a respirator
                for y in np.arange(x, x + left - 2.6, 3.1):
                    add(y, noise(1.1, 500, 2600) * np.sin(np.pi * tt(1.1) / 1.1) ** 2, .05)
                    add(y + 1.4, noise(1.2, 250, 1500) * np.sin(np.pi * tt(1.2) / 1.2) ** 2, .07)
            elif name == 'steps':
                steps(x, x + min(left, 1.9), 9, .2)
            else:
                add(x, *pre[name])


chords = [(55, 110, 130.8), (49, 98, 146.8), (43.65, 87.3, 130.8), (41.2, 82.4, 123.5)]
if any('sfx' in s for s in film['shots']):
    action_score(film.get('score') == 'calm', film.get('score') in ('first', 'tense'))
else:
    at = lambda k: starts[k][0]
    dur = lambda k: starts[k][1]['dur']
    first_music()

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
spoken = []
vo, duck = np.zeros_like(mix), np.ones_like(mix)
for k, (t0, s) in starts.items():
    lines = [(f'{k}_{i}', at_) for i, (at_, _) in enumerate(s.get('vo', []))] or [(k, s.get('sayAt', .3))] * bool(s.get('say'))
    spoken += [(OUT / 'vo' / f'{n}.wav', t0 + at_) for n, at_ in lines]
for f, start in spoken:
    if not f.exists():
        continue
    with wave.open(str(f)) as w:
        y, sr = np.frombuffer(w.readframes(w.getnframes()), '<i2') / 32768, w.getframerate()
    y = np.interp(np.arange(int(len(y) * SR / sr)) * sr / SR, np.arange(len(y)), y)
    y *= (.13 / np.sqrt(np.mean(y ** 2))) ** (.75 if film.get('score') == 'tense' else 1)      # tense: whispers stay a little quieter
    i, r = int(start * SR), int(.25 * SR)
    y = y[:len(vo) - i]
    vo[i:i + len(y)] += y
    j = max(0, i - r)
    duck[j:i + len(y) + r] = .33
duck = np.convolve(np.pad(duck[::100], 50, mode='edge'), np.ones(101) / 101, 'valid')
mix = mix * np.interp(np.arange(len(mix)), np.arange(len(duck)) * 100, duck) + vo * 1.5
mix = np.tanh(mix[:int(total * SR)] * 1.25)
mix[-int(.8 * SR):] *= np.linspace(1, 0, int(.8 * SR))
mix *= .89 / np.abs(mix).max()
OUT.mkdir(parents=True, exist_ok=True)
with wave.open(str(OUT / 'sound.wav'), 'wb') as w:
    w.setnchannels(1)
    w.setsampwidth(2)
    w.setframerate(SR)
    w.writeframes((mix * 32767).astype('<i2').tobytes())
print(f'sound: {total:.1f} s')
