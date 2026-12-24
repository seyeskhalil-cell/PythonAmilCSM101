#!/usr/bin/env python3
"""The long film: script, captions and scenes -> nimrod.json.   python3 build_nimrod.py [--script] [--captions | --subtitles]

Lines are timed from the recorded voice (out/nimrod/vo/<shot>_<n>.wav), so run it again after a new recording.
--script prints the narration, one block per chapter, for the voice generator.
--captions adds short yellow summaries, --subtitles the spoken words, a phrase at a time.
"""
import json
import re
import sys
import wave
from pathlib import Path

import numpy as np

HERE = Path(__file__).parent
FULL = {s['id']: s for s in json.loads((HERE / 'full.json').read_text())['shots']}


def old(k, **kw):                                      # a scene from full.json, with changes
    s = {a: b for a, b in FULL[k].items() if a not in ('vo', 'raid', 'heading')}
    return {**s, **kw}


# (scene, [(spoken line, caption or None), ...], silence before the first line, silence after the last)
CH = [[
    ({'id': 'street', 'title': [.8, 6], 'fadeIn': 1.2, 'speed': .6, 'sfx': [['wind', 0]]}, [
        ('London, the thirtieth of April, 1980. An ordinary Wednesday morning.', 'London, 30 April 1980'),
        ('Across the road from Hyde Park stands a row of tall white houses. Number sixteen is the Iranian Embassy.', '16 Princes Gate, the Iranian Embassy')], 1.2, .8),
    (old('storm', keep=[[0, 6.4]], pace=.85, sfx=[['steps', .4], ['steps', 2.2], ['steps', 4]], dur=6.5), [
        ('Then six armed men force their way past the constable on the door, and into the building.', 'six gunmen storm the embassy')], .4, .7),
    (old('hostages'), [
        ('They take twenty-six hostages. Embassy staff, visitors, and two men from the BBC, who had only come for visas.', '26 people are taken hostage'),
        ('One of them is the constable from the door, Trevor Lock. Under his coat, he still has his pistol. The gunmen never find it.', 'among them, PC Trevor Lock')], .5, .8),
    (old('siege', day0=0, days=2.99), [
        ("Police surround the building and start talking. Hours turn into days, and the world's press gathers outside.", 'outside, police negotiate')], .5, .8),
    ({'id': 'demand', 'use': 'phone', 'hit': 99, 'dur': 8, 'sfx': []}, [
        ('The gunmen come from Khuzestan, in the south of Iran. They want ninety-one prisoners set free there, and a safe way out of Britain.', 'they want 91 prisoners freed in Iran'),
        ('The government will not let them leave. But it keeps them talking.', None)], .5, .8),
    ({'id': 'release', 'dur': 8, 'sfx': [['wind', 0]]}, [
        ('One by one, five hostages are let go. Each of them can tell the police a little more about what is happening inside.', '5 hostages are released')], .6, 1),
    ({'id': 'night', 'dur': 8, 'sfx': [['wind', 0]]}, [
        ('By the fifth night, the demands have still not been met. The gunmen are tired, and they are losing patience.', 'the siege drags on')], .8, 1),
    ({'id': 'shots', 'use': 'court', 'dur': 8, 'sfx': [['wind', 0], ['muffled', 2.6, 3]]}, [
        ('On the sixth day, shots are heard inside.', '5 May'),
        ('The body of a hostage is pushed out of the front door. His name was Abbas Lavasani, and he worked at the embassy.', 'the gunmen kill a hostage')], .5, .8),
    ({'id': 'door', 'dur': 6, 'keep': [[0, 6]], 'pace': 1, 'sfx': [['wind', 0]]}, [
        ('The talking is over.', None)], 1.4, 1.5),
], [
    (old('lineup', heading=[.4, 4.2, 'THE BRIEFING']), [
        ('The job goes to the S.A.S. They came to London on the very first day, and they have been waiting ever since.', 'the job goes to the SAS')], 4, .7),
    ({'id': 'mock', 'dur': 10, 'sfx': [['hit', 0], ['walk', .5, 9]]}, [
        ('At a barracks nearby, they have built a full size copy of the embassy out of wood. There, they practise the raid, room by room.', 'they practise on a wooden copy')], .7, 1.2),
    (old('teams'), [
        ('Red Team will take the top half of the building.', None),
        ('Blue Team will take the bottom half.', None),
        ('First, a charge goes off above the skylight. It shakes the whole building, and draws the gunmen away.', None),
        ('At the back, Red Team ropes down from the roof.', None),
        ('Below them, Blue Team goes in through the garden doors.', None),
        ('And at the front, more men go in over the first floor balcony.', None),
        ('Every floor is hit at once, so the gunmen have no time to turn on the hostages.', 'every floor at once')], .6, 1),
    (old('ways'), [
        ('The windows are the first problem. They have to be opened in a second.', None),
        ('The answer is a frame charge. It is an explosive frame, the same shape as the window, and it takes out the whole thing at once.', None),
        ('And where a charge is too dangerous, they will use sledgehammers.', None)], .5, 1),
    (old('gear'), [
        ('Each man wears black, from his hood to his boots.', None),
        ('A respirator protects him from smoke and gas.', None),
        ('Under his kit, he wears body armour.', None),
        ('And he carries stun grenades. One flash, and one bang, loud enough to freeze a room for a few seconds.', None)], .5, 1),
    (old('arms'), [
        ('The main weapon is the MP5. It is short, light, and very accurate at close range.', None),
        ('The magazine holds thirty rounds, of nine millimetre.', None),
        ('Many of them have a torch on top. In a dark room full of smoke, the beam shows exactly where the gun is pointing.', None),
        ('It can fire around eight hundred rounds a minute. But they are trained to fire short, aimed bursts.', None),
        ('And on the thigh is a Browning pistol, in case the MP5 stops working.', None)], .5, 1),
    (old('faces'), [
        ('But getting in is not the hardest part. The hardest part is telling a gunman from a hostage, through smoke, in less than a second.', 'gunman, or hostage?'),
        ('So they study the faces, one by one.', None)], .5, 1.6),
], [
    (old('wait', heading=[.4, 3.6, 'THE RAID'], keep=[[0, 12.8]]), [
        ('The fifth of May. Early evening.', '5 May'),
        ('On the telephone, a negotiator keeps the leader of the gunmen talking.', 'a negotiator keeps the leader talking')], 3.8, .8),
    ({'id': 'roof', 'dur': 9, 'keep': [[0, 9]], 'pace': 1, 'sfx': [['wind', 0], ['walk', .3, 2.4], ['breath', 3]]}, [
        ('At nineteen twenty-three, the assault begins. The S.A.S. are going in.', '19:23')], .6, 1),
    (old('over'), [], 0, 0),
    (old('descend', keep=[[.4, 5.9]], pace=1), [], 0, 0),
    ({'id': 'abseil', 'dur': 6.5, 'blast': 99, 'keep': [[.8, 6.3]], 'pace': .75, 'sfx': [['wind', 0], ['zip', .9], ['zip', 2], ['zip', 3.1], ['thud', 3.8], ['thud', 4.2]]}, [
        ('From the roof, one team drops down the back of the building.', 'one team abseils down the back')], .4, .8),
    (old('jam'), [
        ('But the man in the middle has stopped. His rope has jammed.', 'one rope jams'),
        ('He cannot go up, and he cannot go down.', None)], .4, .8),
    (old('phone'), [
        ('Upstairs, the leader hears breaking glass, and goes to look.', 'the leader hears glass break')], 1.4, .6),
    (old('sky'), [
        ('There is no more time.', None),
        ('The lights go out.', None)], .4, .8),
    (old('break_in'), [
        ('At the back, a charge could kill the man on the rope. So they use the sledgehammers.', 'at the back, sledgehammers')], .3, .8),
    (old('setcharge', min=8.4), [
        ('At the front, the other team fixes a charge to the window.', 'at the front, a frame charge')], .4, .8),
    ({'id': 'balcony', 'dur': 6.5, 'blast': 2.6, 'keep': [[.4, 6.5]], 'pace': .8, 'sfx': [['wind', 0], ['boom', 2.6], ['walk', 3.3, 3]]}, [
        ('Millions watch it live on television.', 'live on national television')], 4, .8),
    (old('struggle'), [
        ('Inside, the leader raises his gun at the soldiers. Constable Lock throws himself at him.', 'PC Lock fights the leader'),
        ('The leader is shot dead.', None)], .3, .6),
    (old('hangfire'), [
        ('Below the trapped man, the curtains have caught fire.', 'the trapped man hangs above the fire'),
        ('They cut him down. He is badly burned, and he carries on.', None)], .3, .8),
    ({'id': 'inside', 'dur': 6.5, 'keep': [[0, 6.5]], 'pace': .75, 'sfx': [['fire', 0], ['breath', 0], ['walk', 0, 6], ['muffled', 2.1, 2], ['muffled', 3.7, 3]]}, [
        ('Inside, they push through smoke and fire, clearing it room by room.', 'they clear the building room by room')], .6, .8),
    (old('clear'), [
        ('One door at a time.', None)], 1, .8),
    (old('gunfight'), [], 0, 0),
    (old('eyes'), [
        ('Every doorway could be a gunman, or a hostage.', None)], 1.6, .8),
    (old('telex'), [
        ('On the floor above, the gunmen turn on the hostages, and open fire. One man is killed.', 'the gunmen open fire on the hostages')], 2.6, .8),
    (old('secure'), [
        ('When the soldiers reach the room, the gunmen drop their weapons, and hide among the hostages.', 'the gunmen hide among them')], .5, .8),
    (old('stairs'), [
        ('The hostages are passed down the stairs, hand to hand.', 'the hostages are passed down the stairs'),
        ('Then a soldier sees that one of them is holding a grenade.', 'one of them has a grenade'),
        ('He is shot before he can use it.', None)], .3, .8),
    (old('garden'), [
        ('Out in the garden, everyone is held on the grass, until the soldiers know who is who.', 'everyone is held on the grass')], .6, 1),
    ({'id': 'lawn', 'dur': 16, 'speed': .7, 'fadeOut': 1.4, 'sfx': [['fire', 0]]}, [
        ('Minutes later, it is over. Nineteen hostages are brought out alive.', '19 hostages are rescued'),
        ('One was killed during the raid. And the last gunman is found on the lawn, sitting among the people he had held.', 'the last gunman is found on the lawn')], .8, 2),
], [
    (old('count', heading=[.4, 4, 'THE AFTERMATH']), [
        ('Twenty-six people were taken hostage.', None),
        ('Five were let go before the raid.', None),
        ('Nineteen were brought out alive.', None),
        ('And two were killed by the gunmen.', None),
        ('Five of the six gunmen were dead. Every one of the soldiers came home.', None)], 4, 1),
    (old('medals'), [
        ('Constable Trevor Lock was given the George Medal, for his courage across all six days.', None),
        ('He had kept that pistol hidden the whole time.', None),
        ("Sergeant Tommy Palmer, of the S.A.S., was given the Queen's Gallantry Medal.", None)], .5, 1),
    (old('court'), [
        ('An inquest cleared the soldiers of any wrongdoing.', None),
        ('The last gunman, Fowzi Nejad, was sentenced to life in prison.', None)], .5, 1),
    (old('after'), [
        ('The fire had left the embassy a shell. It did not open again until 1993.', 'the embassy reopened in 1993'),
        ('Before that evening, most people had never heard of the S.A.S.', None),
        ('After it, everyone had.', None)], .5, 6),
]]


def subtitles(text, wav, at):
    """[[from, to, phrase], ...]: the line split at its commas and full stops, each change placed on the nearest pause in the recording"""
    for a, b in (('S.A.S.', 'SAS'), ('nineteen twenty-three', '19:23')):
        text = text.replace(a, b)
    if text.endswith('SAS'):
        text += '.'
    parts = []
    for p in re.findall(r'[^,.]+(?:[,.]+|$)', text):
        p = p.strip()
        if parts and (len(parts[-1]) + len(p) < 44 or len(p) < 9) and not parts[-1].endswith('.'):
            parts[-1] += ' ' + p
        else:
            parts.append(p)
    out = []
    for p in parts:                                    # still too long for one line: break near the middle, before a joining word if there is one
        if len(p) > 50:
            cut = [m.start() for m in re.finditer(' ', p)]
            c = min(cut, key=lambda i: abs(i - len(p) / 2) - (12 if re.match(r' (and|in|into|set|on|of|to|with|until|above|inside|outside|at|down|across)\b', p[i:]) else 0))
            out += [p[:c], p[c + 1:]]
        else:
            out.append(p)
    with wave.open(str(wav)) as w:
        sr, y = w.getframerate(), np.frombuffer(w.readframes(w.getnframes()), '<i2').astype(float)
    h = sr // 100
    e = np.sqrt((y[:len(y) // h * h].reshape(-1, h) ** 2).mean(1))
    on = np.where(e > np.percentile(e, 90) * .06)[0]
    gaps = [((a + b) / 200, (b - a) / 100) for a, b in zip(on[:-1], on[1:]) if b - a > 6]
    a, b, n = on[0] / 100, on[-1] / 100, sum(map(len, out))
    t, done = [a], 0
    for p in out[:-1]:
        done += len(p)
        x = a + (b - a) * done / n
        near = [g for g in gaps if abs(g[0] - x) < .9 and g[0] > t[-1] + .4]
        t.append(max(near, key=lambda g: min(g[1], .5) * 3 - abs(g[0] - x))[0] if near else x)
    t.append(b + .35)
    return [[round(at + t[i], 2), round(at + t[i + 1], 2), p] for i, p in enumerate(out)]


def build(CH, name, head, raid=lambda n: False):
    if '--script' in sys.argv:
        for c in CH:
            t = '\n\n'.join(x[0] for s in c for x in s[1])
            print(t, f'\n\n######## {len(t)} characters\n')
        return

    # lines that have to wait for something to happen on screen (seconds into the scene)
    WAIT = {('jam', 1): 4.4, ('sky', 1): 5, ('struggle', 1): 7.2, ('hangfire', 1): 4.2, ('stairs', 1): 5.2, ('stairs', 2): 11.6}
    shots, total, slow = [], 0, []
    for n_ch, c in enumerate(CH):
        for s, lines, pre, post in c:
            at, vo, caps = pre, [], []
            for i, (text, cap) in enumerate(lines):
                f = HERE / 'out' / name / 'vo' / f"{s['id']}_{i}.wav"
                with wave.open(str(f)) as w:
                    d = w.getnframes() / w.getframerate()
                at = max(at, WAIT.get((s['id'], i), 0))
                vo.append([round(at, 2), text])
                if '--subtitles' in sys.argv:
                    caps += subtitles(text, f, at)
                elif cap and '--captions' in sys.argv:
                    caps.append([round(at, 2), round(at + max(d, 2.2) + .3, 2), cap])
                at += d + .55
            end = at - .55 + post if lines else 0
            s = {**s, 'vo': vo, 'caps': caps}
            if raid(n_ch):
                s['raid'] = True
            if 'keep' in s:                                # these run on their own action: slow it down if the voice needs longer
                n = sum(b - a for a, b in s['keep'])
                if end > n / s.get('pace', 1):
                    p = round(n / end, 3)
                    slow.append((s['id'], s.get('pace', 1), p))
                    s['pace'] = p
                total += n / s.get('pace', 1)
            else:
                s['dur'] = round(max(end, s.pop('min', 0)), 1)
                total += s['dur']
            if s['id'] == 'after' and name == 'nimrod':
                s['heading'] = [round(s['dur'] - 5.4, 1), round(s['dur'] - .9, 1), 'WHO DARES WINS', 'The motto of the SAS']
                s['sfx'] = [['wind', 0], ['hit', round(s['dur'] - 5.4, 1)]]
            shots.append(s)
    (HERE / f'{name}.json').write_text(json.dumps(head)[:-1] + ',\n  "shots": [\n    ' + ',\n    '.join(json.dumps(s, ensure_ascii=False) for s in shots) + '\n  ]\n}\n')
    print(f'{total:.1f} s, {len(shots)} shots; slowed:', slow)


if __name__ == '__main__':
    build(CH, 'nimrod', {'title': 'OPERATION NIMROD', 'module': 'nimrod.js', 'fps': 30, 'shake': .18, 'score': 'calm'}, lambda n: n == 2)
