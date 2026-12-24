#!/usr/bin/env python3
"""The full film made the way the first one was: the story straight through, one short line per shot. -> story.json
Uses the timing code in build_nimrod.py.   python3 build_story.py [--script] [--captions | --subtitles]"""
from build_nimrod import build, old

W = ['wind', 0]
# (scene, [(spoken line, subtitle), ...], silence before, silence after)
CH = [[
    ({'id': 'street', 'title': [1, 5.6], 'dur': 6.5, 'sfx': [W]}, [
        ('London, the thirtieth of April, 1980. An ordinary Wednesday morning.', 'London, 30 April 1980')], .5, .7),
    ({'id': 'storm', 'dur': 6.5, 'keep': [[0, 6.5]], 'pace': 1, 'sfx': [['steps', .2], ['steps', 2.2], ['steps', 4.2]]}, [
        ('Then six armed men force their way into the Iranian Embassy, at Princes Gate.', 'six gunmen storm the Iranian Embassy')], .3, .6),
    ({'id': 'hostages', 'min': 6.5, 'sfx': []}, [
        ('They take twenty-six hostages. One of them is a police constable, Trevor Lock.', '26 people are taken hostage')], .3, .7),
    ({'id': 'lock', 'min': 6, 'sfx': [['walk', 0]]}, [
        ('Under his coat, Lock still has his pistol. The gunmen never find it.', 'the gunmen never find his pistol')], .5, .8),
    ({'id': 'siege', 'day0': 0, 'days': 1.99, 'min': 7.5, 'sfx': [W]}, [
        ("Police surround the building and start talking. Hours turn into days, and the world's press gathers outside.", 'outside, police negotiate')], .3, .7),
    ({'id': 'demand', 'use': 'phone', 'hit': 99, 'min': 6.5, 'sfx': []}, [
        ('The gunmen want ninety-one prisoners set free in Iran, and a safe way out of Britain.', 'they want 91 prisoners freed')], .4, .7),
    ({'id': 'cordon', 'min': 6, 'sfx': [W]}, [
        ('The government says no. But the police keep them talking.', 'the government says no')], .5, .9),
    ({'id': 'tv', 'min': 6.5, 'sfx': []}, [
        ('The gunmen want their story told on the BBC. When it goes out, they are furious.', 'the BBC airs their story')], .4, .8),
    ({'id': 'release', 'min': 7.5, 'sfx': [W]}, [
        ('Still, the talking works. Over the next few days, five hostages are let go.', '5 hostages are released')], .5, 1),
    ({'id': 'nextdoor', 'min': 6.5, 'sfx': [['walk', 0]]}, [
        ('But in secret, another group of men has moved in next door. The S.A.S.', 'the SAS move in next door')], .5, .9),
    ({'id': 'mock', 'min': 9.4, 'sfx': [['walk', .5]]}, [
        ('At a barracks, they build a copy of the embassy out of wood, and practise inside it.', 'they practise on a wooden copy')], .5, .9),
    ({'id': 'armoured', 'use': 'court', 'min': 6, 'sfx': [W]}, [
        ('The front door is armoured. They will need another way in.', None)], .5, .9),
    ({'id': 'nightroof', 'min': 7.5, 'sfx': [W, ['walk', .5, 4]]}, [
        ('On the fourth night, a few of them creep across the roof, and leave their ropes ready.', 'the SAS check the roof')], .5, .9),
    ({'id': 'night', 'min': 6, 'sfx': [W]}, [
        ('By the fifth night, nothing has been agreed.', 'the siege drags on')], .7, 1.2),
    ({'id': 'nightroom', 'min': 6, 'sfx': [['walk', 0]]}, [
        ('Inside, the hostages sit on the floor, and wait.', None)], .6, 1.2),
    ({'id': 'dawn', 'min': 6, 'sfx': [W]}, [
        ('Monday, the fifth of May. The sixth day.', '5 May')], .7, 1.2),
    ({'id': 'door', 'dur': 6, 'keep': [[0, 5.95]], 'pace': 1, 'sfx': [W, ['muffled', 1.2, 3]]}, [
        ('The gunmen kill a hostage. The talking is over.', 'the gunmen kill a hostage')], .8, .8),
], [
    (old('wait', keep=[[13.4, 20.2]]), [
        ('On the roof, the S.A.S. are in position.', None)], .7, 1),
    ({'id': 'roof', 'dur': 9, 'keep': [[0, 6.8]], 'pace': 1, 'sfx': [W, ['walk', .3, 2.4]]}, [
        ('At nineteen twenty-three, the assault begins. They are going in.', '19:23')], .4, .7),
    (old('over', keep=[[1.2, 5], [5.6, 9]]), [
        ('One by one, they step off the edge.', None)], .8, .8),
    (old('descend', keep=[[.4, 5.9]], pace=1), [], 0, 0),
    ({'id': 'abseil', 'dur': 6.5, 'blast': 99, 'keep': [[.6, 6.3]], 'pace': .85, 'sfx': [W, ['zip', .9], ['zip', 2], ['zip', 3.1], ['thud', 3.8], ['thud', 4.2]]}, [
        ('From the roof, one team drops down the back of the building.', 'one team abseils down the back')], .3, .7),
    (old('jam', keep=[[1, 5], [11, 16]]), [
        ('But one rope jams, and a man is left hanging above the windows.', 'one rope jams')], .4, .7),
    (old('phone'), [
        ('Inside, the leader of the gunmen hears glass breaking.', 'the gunmen hear glass break')], 1.2, .6),
    (old('sky'), [
        ('There is no time left. A charge goes off on the roof, and the lights go out.', 'the lights go out')], .3, .7),
    (old('break_in', keep=[[5.6, 13.4], [15.2, 19.2]]), [
        ('At the back, a charge could kill the man on the rope. So they use sledgehammers.', 'at the back, sledgehammers')], .3, .7),
    (old('setcharge', min=7.8), [
        ('At the front, another team fixes a charge to the window.', 'at the front, a charge')], .4, .8),
    ({'id': 'balcony', 'dur': 6.5, 'blast': 2.6, 'keep': [[.4, 6.5]], 'pace': .9, 'sfx': [W, ['boom', 2.6], ['walk', 3.3, 3]]}, [
        ('Millions watch it live on television.', 'live on national television')], 3.6, .7),
    (old('struggle'), [
        ('Constable Lock throws himself at the leader, and the soldiers shoot the gunman dead.', 'PC Lock fights the leader')], 1, .6),
    (old('hangfire'), [
        ('The trapped man hangs above the fire, until they cut him down.', 'the trapped man is cut down')], .4, .7),
    ({'id': 'inside', 'dur': 6.5, 'keep': [[0, 6.5]], 'pace': .9, 'sfx': [['fire', 0], ['breath', 0], ['walk', 0, 6], ['muffled', 2.1, 2], ['muffled', 3.7, 3]]}, [
        ('Inside, they push through smoke and fire, clearing it room by room.', 'they clear the building room by room')], .4, .7),
    (old('clear', keep=[[8.4, 19.2]]), [
        ('Behind every door, there could be a gunman, or a hostage.', 'gunman, or hostage?')], .4, .8),
    (old('gunfight', keep=[[5.2, 11.6], [15.4, 20]]), [
        ('Some of the gunmen fight back.', None)], .2, .8),
    (old('eyes', keep=[[2.5, 10]]), [
        ('In the dark, all they can follow is the beam of a torch.', None)], .8, .8),
    (old('telex', keep=[[1.8, 4], [6.5, 15.8]]), [
        ('Upstairs, the gunmen open fire on the hostages. One man is killed.', 'the gunmen open fire on the hostages')], 1.2, .7),
    (old('secure'), [
        ('When the soldiers reach them, the gunmen drop their weapons, and hide among the hostages.', 'the gunmen hide among the hostages')], .4, .7),
    (old('stairs', keep=[[7.5, 11.5], [17.2, 27.4]]), [
        ('The hostages are passed down the stairs, hand to hand.', 'the hostages are passed down the stairs'),
        ('One of them is a gunman with a grenade. He is shot before he can use it.', 'one of them is a gunman')], .3, .6),
    (old('garden', keep=[[5.4, 18.6]]), [
        ('Out in the garden, everyone is held on the grass, until the soldiers know who is who.', 'everyone is held on the grass')], .5, .8),
    ({'id': 'lawn', 'min': 10, 'fadeOut': 1.4, 'sfx': [['fire', 0]]}, [
        ('Minutes later, it is over. Nineteen hostages are brought out alive. One was killed during the raid.', '19 hostages are rescued')], .5, 2.6),
]]
if __name__ == '__main__':
    build(CH, 'story', {'title': 'OPERATION NIMROD', 'module': 'nimrod.js', 'fps': 30, 'shake': .6, 'score': 'first'})
