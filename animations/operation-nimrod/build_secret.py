#!/usr/bin/env python3
"""The Policeman's Secret: the full siege told through Constable Lock and the revolver under his coat. -> secret.json
Lines are split by "|"; [tags] direct the voice and are never shown.   python3 build_secret.py [--script] [--subtitles]"""
import re
import sys
from build_nimrod import build, old as _old

W, F, HB = ['wind', 0], ['fire', 0], [['heart', round(.1 + 1.1 * i + d, 2)] for i in range(5) for d in (0, .3)]
RAW = []
def lines(text):
    RAW[-1].extend(x.strip() for x in text.split('|') if x.strip())
    return [(re.sub(r'\s*\[[^]]*\]\s*', ' ', x).strip(), None) for x in text.split('|') if x.strip()]
SKIP = [(4, 9.42), (6, 9.49)]
AIR = .3                                              # extra silence after every shot: Jacob reads quickly
def one(i, text, pre=.15, post=.35, **k):
    return ({'id': i, 'sfx': [], **k}, lines(text), pre, post + AIR)
def raid(i, text, pre=.3, post=.5, **k):               # a scene from the raid film, with its own action and sounds
    src = k.pop('src', i)
    return ({**_old(src, **k), 'id': i, 'use': src}, lines(text), pre, post)
CH = []
def chapter(f):
    RAW.append([]); CH.append([x for x in f()])
    return f

@chapter
def you():                                             # the title's promise, spoken straight to the viewer
    yield one('you1', "[serious] You're a policeman.", .4, .1, use='p_eyes', sfx=[['hit', 0], W])
    yield one('you2', "You're a hostage.", .25, .3, use='missed', sfx=[['hit', 0]])
    yield one('you3', "[tense] And under your coat... there's a gun they haven't found.", .3, .7, use='reveal', sfx=[['hit', .7], *HB])

@chapter
def hook():
    yield one('c_face', '[tense] In four seconds... this man is going to make a choice.', .7, .4, sfx=[['hit', 0], F, *HB], beat=.6)
    yield one('c_gun', "[tense] He has a gun to another man's head. | One squeeze, and it's over.", .15, .4, sfx=[F, *HB], beat=.8)
    yield one('c_salim', 'Nobody would blame him.', .3, .6, sfx=[F, *HB], beat=.8)
    yield one('hook3', "But to understand what he does next... | you need to know what he's been hiding.", .4, .8, sfx=[['walk', 0], *HB])
    yield ({'id': 'title', 'heading': [0, 3.6, "THE POLICEMAN'S SECRET", 'Based on true events. Some moments are dramatised.'], 'min': 3.6, 'sfx': [['hit', .02]]}, [], 0, 0)
    yield one('street', '[calm] Six days earlier. London.', .7, .8, min=3.4, sfx=[W])
    yield one('post', 'Trevor Lock is a policeman, guarding a door.', .2, .4, sfx=[W])
    yield one('p_eyes', '[ominous] In a few seconds, his life will split in two. | Before this moment... and after it.', .2, .5, sfx=[W, ['riser', 2.6]])
    yield one('run', '[urgent] Six men. Machine guns. Grenades.', .5, .2, min=3.2, beat=1, sfx=[['hit', 0], ['steps', 0], ['steps', 1.9], ['clank', .6], ['clank', 2.1]])
    yield one('radio', '[urgent] He reaches for his radio, and hits the panic button. | Then they are on top of him.', .15, .4, beat=1, grab=3.2, sfx=[['blip', .75], ['blip', 1.35], ['blip', 1.95], ['steps', 2.2], ['thud', 3.3], ['thud', 3.7]])
    yield one('frisk', '[tense] They search him. | But not well enough.', .3, .6, beat=.4, sfx=[['clank', .5], *HB])
    yield one('missed', '[ominous] And that one mistake... will change everything.', .4, .8, sfx=[['walk', 0], ['hit', 2.4]])
    # 3 the secret
    yield one('among', '[serious] Twenty-six hostages. Six gunmen.', .5, .5)
    yield one('reveal', 'And under one coat... a gun.', .3, 1.1, min=3.6, sfx=[['hit', .7], *HB])
    yield one('iffind', "[tense] He can't use it. | One revolver, against six men? They would kill everyone.", .2, .4, sfx=[['clank', .9], *HB])
    yield one('hide', "He can't get rid of it. | And he can't let anyone see it.", .2, .4)
    yield one('flap', 'So now, he has one job. | Keep the coat on.', .2, 1.5, sfx=HB)

@chapter
def coat():
    yield one('hot', "[calm] It's hot. | Everyone else is in shirtsleeves.", .4, .4)
    yield one('eyesdown', '[tense] A gunman looks at Lock. | Then at the coat.', .3, .5, sfx=[['walk', 0, 1], *HB[4:]])
    yield one('takeoff', '[menacing] Take it off.', .4, .5, use='coat', beat=.4, sfx=[['hit', .2]])
    yield one('heads', 'The room goes quiet.', .3, .7)
    yield one('no', 'Lock looks up at him. And he says... | [firmly] no.', .2, .9, sfx=HB)
    yield one('proud', '[calm] A policeman, he explains, should look like a policeman.', .1, .4)
    yield one('stare', 'The gunman stares at him. | One second. | Two.', .3, .8, beat=.7, sfx=HB)
    yield one('walkoff', '[relieved] And walks away.', .9, 1.2, sfx=[['walk', .3, 3], ['down', .2]])
    # 5 the plate
    yield one('food', '[calm] Then, they bring food.', .3, .3, sfx=[['clank', .5]])
    yield one('push', '[serious] Lock is starving. | He pushes the plate away.', .3, .4, sfx=[['clank', '1+.3']])
    yield one('brave', "[curious] It looks like courage. | It's fear.", .3, .6)
    yield one('escort', '[tense] Because if he eats, he will need the toilet. | And a gunman will go with him.', .15, .3, beat=.5, sfx=[['walk', 0]])
    yield one('seen', 'And he will see the gun.', .2, .9, sfx=[['hit', .5], *HB])
    yield one('hungry', 'So he sits. Hungry. Sweating. | In a coat he can never take off.', .3, .5)
    yield one('dark1', "[ominous] And it's only day one.", .5, 1.4, sfx=[['tock', 0], ['tock', .75], ['tock', 1.5], ['hit', 1.6]])

@chapter
def mice():
    yield one('ring', '[serious] Then, a phone rings.', 1.1, .3, sfx=[['phone', 0], ['phone', 2.4]])
    yield one('salim', "The gunmen's leader answers. | He calls himself Salim.", .15, .4)
    yield one('demand', '[menacing] He wants ninety-one prisoners set free. | Or people die.', .2, .5, beat=.4, sfx=[['hit', 0]])
    yield one('cordon', "[calm] The police tell him they need time. | But the answer is already no.", .3, .5, sfx=[W])
    yield one('wall0', "And there is something else they don't tell him.", .4, .4, use='wall', move=[90, 99])
    yield one('wall', 'Right now, on the other side of this wall... | a man is holding a drill.', .2, .4, move=[.4, 3.6], sfx=[['drill', 1.6, 5]])
    yield one('drill', '[tense] One centimetre at a time, they are pushing microphones into the brick.', .2, .4, sfx=[['drill', 0, 6]])
    yield one('nextdoor', '[ominous] And next door, the S.A.S. are waiting.', .3, .6, sfx=[['walk', 0]])
    yield one('slip', '[tense] Then... the drill slips.', .4, .8, slip=1.9, sfx=[['drill', 0, 1.8], ['creak', 1.9], ['thud', 2.0]])
    yield one('stops', 'Inside, Salim stops talking. | He heard that.', .4, .8, sfx=HB)
    yield one('ear', '[tense] He walks to the wall. | He puts his ear against it.', .3, 1.7, sfx=[['walk', 0, 1.6], *HB[4:]])
    yield one('asks', 'He turns to the policeman. | [menacing] What is that noise?', .2, .5, beat=.4, sfx=[['hit', '1+0']])
    yield one('dilemma', '[tense] If Lock tells the truth, men will die. | If he lies badly... he will.', .3, 1.4, sfx=HB, beat=.6)
    yield one('mice', 'He looks Salim in the eye. | Mice, he says.', 1, 1.8, sfx=HB)
    yield one('believes', 'Salim looks at the wall. | He looks at Lock. | [relieved] And he believes him.', .5, 1.9, sfx=[*HB, ['down', '2+.3']])

@chapter
def deadline():
    yield one('release', '[hopeful] Then, something strange happens. | It starts to work.', .4, .4, sfx=[W])
    yield one('leaving', '[calm] A hostage is let go. Then another. | Five people walk out of that door.', .2, .5, sfx=[W, ['walk', 0]])
    yield one('hope', '[hopeful] Maybe, Lock thinks... they might all go home.', .3, .8)
    yield one('wrong', "[ominous] They won't.", .3, 1.2, sfx=[['hit', .1]])
    yield one('dawn', "[serious] Day six. | One o'clock.", .5, .5, sfx=[W])
    yield one('done', '[menacing] Salim is done waiting. Give him what he wants, or someone dies.', .2, .5, beat=.5)
    yield one('presses', '[tense] The police ask for more time.', .3, .5, sfx=[W])
    yield one('clock', '[tense] One fifteen. | One thirty. | One forty-five.', .5, 1, beat=.8, sfx=[['tock', round(.5 * i, 1)] for i in range(18)])
    yield ({'id': 'threeshots', 'min': 4.2, 'sfx': [['slowshot', .5], ['slowshot', 1.4], ['slowshot', 2.3]]}, [], 0, 0)
    yield one('press2', 'Outside, nobody knows what it means. | A bluff? | Or a body?', .3, .8, sfx=[W])
    yield one('dooropen', '[somber] That evening, the front door opens.', .5, .8, sfx=[W, ['creak', .8]])
    yield one('name', '[somber] His name... was Abbas Lavasani.', .8, 2.9, sfx=[W, ['hit', .1]])
    # 10 the call
    yield raid('wait', '[serious] Seven minutes past seven. | The order is given. | [tense] The S.A.S. are going in.', .4, .5, keep=[[13.4, 21]], pace=1)
    yield one('call', "But Salim can't know. So the police keep him talking.", .3, .4, sfx=[['tock', 0], ['tock', .75], ['tock', 1.5], ['tock', 2.25], ['tock', 3]])
    yield one('lookup', '[tense] Salim is listening to the phone. | He should be looking up.', .2, 1.7, beat=.5, sfx=[['riser', 2.4], *HB])
    # 11 the rope
    yield raid('over', '[tense] Above his head, men are stepping off the roof.', .4, .5, keep=[[1.2, 5], [5.6, 9]], beat=.8)
    yield raid('descend', 'It has to be silent. | It has to be perfect.', .5, .8, keep=[[.4, 5.9]], pace=1, beat=.8)

@chapter
def choice():
    yield raid('jam', "[ominous] It isn't. | [tense] A rope jams. A man is stuck. | [urgent] Another swings across to help... and his boot goes through a window.", .4, .3, keep=[[1, 5.4], [9.8, 16]], beat=.8)
    yield one('freeze', 'Everyone freezes.', .6, 1.6)
    yield one('gunup', '[tense] Inside, Salim puts down the phone. | He picks up his gun. | He walks towards the sound.', .3, .4, beat=.7, sfx=[['clank', '0+1.1'], ['clank', '1+.3'], ['walk', '2+0', 2]])
    yield one('onlyone', 'And only one man... is close enough to stop him.', .2, .7, sfx=HB)
    # 12 the choice
    yield one('tackle', '[urgent] Lock runs! | [urgent] He hits Salim with everything he has. They crash to the floor!', .1, .3, beat=1, sfx=[['steps', 0], ['thud', 1.2], ['hit', 1.25], ['thud', 1.95], ['clank', 2.05]])
    yield one('comesopen', '[tense] And after six days... | the coat comes open.', .2, .7, beat=.6, sfx=[['hit', '1+.1'], *HB])
    yield one('sees', 'Salim sees it. The gun. | It was there the whole time.', .2, .5, beat=.4, sfx=HB)
    yield one('tohead', "[tense] Now it's against his head.", .2, .5, use='c_gun', beat=.7, sfx=[['clank', .2], F, *HB])
    yield one('who', '[angry] This is the man who took six days of his life. | The man who left a body on the doorstep.', .2, .5, use='c_salim', beat=.8, sfx=[F, *HB])
    yield one('four', 'Four seconds. | Three. | Two.', .7, 2, beat=.9, sfx=HB)
    yield one('dont', "Lock... doesn't fire.", .9, 1.6, sfx=[['down', 0]])
    yield one('burst', "[urgent] The door bursts open! The S.A.S. pull him clear. | [serious] And they don't hesitate.", .3, .9, beat=1, sfx=[['thud', 0], ['bang', .1], ['walk', .4, 2], ['burst', '1+.55', 3], ['hit', '1+.6']])
    # 13 the fire
    yield one('hang2', "[serious] But it isn't over. | [tense] Outside, the man on the rope is hanging above the flames.", .3, .4, use='hook1', beat=.8, sfx=[['hit', 0], F, ['breath', 0], ['creak', 2]])
    yield raid('eyes', "Inside, there's smoke, and one torch... and a door.", .4, .4, keep=[[2.5, 9]], pace=1)
    yield raid('clear', '[tense] Behind it could be a gunman. | Or a mother. | [urgent] You have less than a second to decide.', .3, .5, keep=[[9.5, 18.4]], pace=1.1, beat=.7)
    yield raid('gunfight', '', 0, 0, keep=[[5.4, 11.6], [15.4, 20.6]], pace=1.1, beat=1)
    yield raid('telex', "[tense] Then, down the hall... shooting. | [urgent] They've turned on the hostages! | [somber] One more man is dead before the soldiers get there.", 1.4, .4, keep=[[1.8, 4], [6.5, 15.4]], pace=1.2, beat=.8)

@chapter
def end():
    yield raid('secure', '[serious] And when they do... the guns are on the floor. | The gunmen are sitting with the hostages.', .4, .5, keep=[[1.6, 9.8]], pace=1.1)
    yield one('which', 'One of them is lying. | [tense] Which one?', .5, 1, beat=.4, sfx=HB)
    # 14 the stairs
    yield raid('stairs', '[urgent] No time. The building is burning. Everyone out! Down the stairs, hand to hand.', .3, .3, keep=[[6, 14]], pace=1.2, beat=1)
    yield one('threefaces', '[tense] A face. A face. A face.', .2, .5, beat=.8, sfx=[F, ['walk', 0]])
    yield one('nade', 'A hand. | And in the hand... a grenade.', .3, .8, beat=.5, sfx=[['hit', '1+.6'], *HB])
    yield one('spot', '[tense] They have seconds. And there are hostages on every side.', .2, .3, beat=1, sfx=[F, *HB])
    yield raid('fall', '[urgent] The man stumbles down the last steps. | [serious] At the bottom, they open fire.', .2, 1, src='stairs', keep=[[20.6, 26.4]], pace=1, beat=1)
    yield one('pin', 'He never pulled the pin.', .5, 1.3, sfx=[['clank', .1]])
    # 15 the coat comes off
    yield raid('garden', '[relieved] Nineteen hostages come out alive. | [somber] Two men never do.', .8, .8, keep=[[5.4, 14]], pace=1)
    yield one('lawn', '[serious] Five gunmen are dead. One is alive.', .6, .7, sfx=[F])
    yield one('vanish', 'The soldiers vanish. | Nobody is told who they were.', .5, .8, sfx=[['walk', 0]])
    yield one('coatoff', '[calm] And at last... Trevor Lock can take off his coat.', .6, 2.4)
    yield one('medal', '[proud] They gave him a medal, for bravery.', .5, .6, sfx=[['hit', 0]])
    yield one('notgun', 'Not because he had a gun.', .4, .8)
    yield one('because', 'Because for six days... | they never knew.', .7, 6.2, fadeOut=1.2)

if __name__ == '__main__':
    if '--script' in sys.argv:
        for i, c in enumerate(RAW, 1):
            t = '\n\n'.join(c); print(f'######## {i}: {len(t)} characters, {len(c)} lines\n{t}\n')
    else:
        build(CH, 'secret', {'title': "THE POLICEMAN'S SECRET", 'module': 'secret.js', 'fps': 30, 'shake': .5, 'score': 'tense'})
        import json
        from pathlib import Path
        f = Path(__file__).parent / 'secret.json'; d = json.loads(f.read_text())
        for s in d['shots']:
            m = [v[0] for v in s['vo']]
            for x in s['sfx']:                                 # "1+.5": half a second after line 1 starts
                if isinstance(x[1], str):
                    a, b = x[1].split('+'); x[1] = round(m[int(a)] + float(b), 2)
            if s['id'] == 'because':
                s['heading'] = [round(m[1] + 1.7, 1), round(s['dur'] - .2, 1), 'TREVOR LOCK, GM', '1939 – 2025']
        f.write_text(json.dumps({k: v for k, v in d.items() if k != 'shots'})[:-1] + ',\n  "shots": [\n    ' + ',\n    '.join(json.dumps(s, ensure_ascii=False) for s in d['shots']) + '\n  ]\n}\n')
