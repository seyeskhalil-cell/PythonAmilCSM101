#!/usr/bin/env python3
"""The siege told through Constable Lock: hook first, close-ups, a cut on nearly every sentence. -> lock.json
Uses the timing code in build_nimrod.py.   python3 build_lock.py [--script] [--subtitles]"""
from build_nimrod import build

W = ['wind', 0]
H = [['heart', .1], ['heart', .4], ['heart', 1.2], ['heart', 1.5], ['heart', 2.3], ['heart', 2.6], ['heart', 3.4], ['heart', 3.7]]
def one(i, text, pre=.12, post=.3, **k):
    return ({'id': i, 'sfx': [], **k}, [(text, None)], pre, post)
CH = [[
    one('hook1', 'This soldier is stuck on his rope... and the building below him is on fire.', .5, .2, beat=1, sfx=[['hit', 0], ['fire', 0], ['breath', 0]]),
    one('hook2', "Inside, a policeman is fighting for a gunman's weapon.", .1, .3, beat=1, sfx=[['thud', .1], ['fire', 0], ['muffled', 1.4], ['thud', 2]]),
    one('hook3', 'And for six days, he has been hiding a secret.', .4, .7, sfx=[['walk', 0]] + H),
    ({'id': 'title', 'heading': [0, 2.7, 'OPERATION NIMROD', 'London, 1980'], 'min': 2.7, 'sfx': [['hit', .02]]}, [], 0, 0),
    one('street', 'Six days earlier.', .7, .8, min=3.2, sfx=[W]),
    one('post', 'Constable Trevor Lock is guarding the door of the Iranian Embassy.', .1, .5, sfx=[W]),
    one('run', 'Then, six men come running. They have machine guns, and grenades.', .5, .2, beat=1, sfx=[['hit', 0], ['steps', 0], ['steps', 1.9], ['steps', 3.8], ['clank', .6], ['clank', 2.1]]),
    one('radio', 'Lock hits the panic button on his radio... and then they are on top of him.', .15, .25, beat=1, grab=3.3, sfx=[['blip', .75], ['blip', 1.35], ['blip', 1.95], ['steps', 2.4], ['thud', 3.4], ['thud', 3.7], ['thud', 4.1]]),
    one('among', 'Now, he is one of twenty-six hostages.', .7, .6),
    one('missed', 'But the gunmen have missed something.', .3, .3, sfx=[['walk', 0]]),
    one('reveal', 'Under his coat, he still has his gun.', .25, .9, min=3.2, sfx=[['hit', .7], *H]),
    one('iffind', 'If they find it, he could be dead.', .3, .5, sfx=[['clank', .9], *H]),
    one('coat', 'They want him to take the coat off.', .2, .2, beat=.5),
    one('no', 'Lock says no.', .3, .7),
    one('proud', 'A policeman, he tells them, should look like a policeman.', .1, .5, beat=.5),
    one('food', 'They offer him food. He says no to that, too.', .2, .4, beat=.5, sfx=[['clank', .5]]),
    one('escort', 'Because if he needs the toilet, a gunman will go with him.', .15, .15, beat=.5, sfx=[['walk', 0]]),
    one('seen', 'And he will see the gun.', .15, .8, sfx=[['hit', .5], *H]),
    one('hungry', 'So Lock stays hungry. And the coat stays on.', .3, .5),
    one('day2', 'Day two.', .3, .35, sfx=[['tock', 0], ['tock', .75]]),
    one('day3', 'Day three.', .3, .35, sfx=[['tock', 0], ['tock', .75]]),
    one('day4', 'Day four.', .3, .6, sfx=[['tock', 0], ['tock', .75]]),
    ({'id': 'wall', 'move': [3, 6], 'sfx': H + [['riser', 4]]}, [
        ("But there is something Lock doesn't know.", None),
        ('On the other side of the wall... someone is listening.', None)], .4, 1.6),
]]
if __name__ == '__main__':
    build(CH, 'lock', {'title': 'OPERATION NIMROD', 'module': 'lock.js', 'fps': 30, 'shake': .6, 'score': 'tense'})
