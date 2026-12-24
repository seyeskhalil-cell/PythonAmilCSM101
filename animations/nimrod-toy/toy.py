"""A ten-second test in a chunky vinyl-toy style: rope drop, window blast, close-up."""
from kit import *

# the embassy front
for x0, x1, z0, z1 in ((-9, -4.9, -.2, 6), (-3.1, -.9, -.2, 6), (.9, 3.1, -.2, 6), (4.9, 9, -.2, 6)): box(None, WALL, ((x0 + x1) / 2, 2.2, (z0 + z1) / 2), (x1 - x0, .7, z1 - z0), bev=.03)
for cx in (-4, 0, 4):
    for x in (-1, 1): box(None, FRAME, (cx + x * .98, 1.8, 1.9), (.2, .22, 4.1), bev=.05)
    box(None, FRAME, (cx, 1.75, 4.05), (2.5, .5, .24), bev=.07); box(None, FRAME, (cx, 1.72, 4.25), (2.8, .7, .14), bev=.05)
    box(None, DARK, (cx, 5.2, 2), (4, .1, 6))
    if cx:
        for x in (-.44, .44):
            box(None, FRAME, (cx + x, 2.1, 1.9), (.09, .09, 4), bev=.02)
        for z in (.1, 1.35, 2.6, 3.8): box(None, FRAME, (cx, 2.1, z), (1.8, .09, .1), bev=.02)
        box(None, LENS, (cx, 2.15, 2), (1.8, .02, 4), bev=0)
        for k in range(7): tube(None, CURT, [(cx - .95 + k * .1, 2.4 + .05 * (k % 2), 0), (cx - .95 + k * .09, 2.4, 2), (cx - .95 + k * .14, 2.4, 4)], .08)
box(None, STONE, (0, .4, -.15), (18, 3.6, .3), bev=.06)
for x in range(-36, 37): cyl(None, IRON, (x * .24, -1.6, .2), .022, 1, bev=0) if abs(x * .24 + .1) < 9 else 0
for z in (-.25, .7): box(None, IRON, (0, -1.6, z), (18, .06, .05), bev=.015)
for k in range(-4, 5): ring(None, IRON, (k * 1.92 + .96, -1.6, .25), .2, .02, (math.pi / 2, 0, 0))

box(None, WALL, (0, 2.2, 10), (18, .7, 8), bev=.03)
for cx in (-4, 0, 4): box(None, WALL, (cx, 2.17, 5.1), (2.1, .7, 1.9), bev=.01)
box(None, FRAME, (0, 1.7, 6.1), (18, .5, .3), bev=.08)

# blast from the middle window
BLAST = []                                                     # (object, rest position, scale, kind)
def puff(m, loc, sc, strength, kind):
    o = ball(None, m, loc, sc, seg=40); t = bpy.data.textures.new('c', 'CLOUDS'); t.noise_scale = .34; d = o.modifiers.new('d', 'DISPLACE')
    d.texture = t; d.strength = strength; d.texture_coords = 'GLOBAL'; BLAST.append((o, Vector(loc), sc, kind))
def flame(name, scale, power):                                 # noise from black-red through orange to a yellow core
    m = mat(name, (.02, .006, .002), 1); n, l = m.node_tree.nodes, m.node_tree.links; b = next(x for x in n if x.type == 'BSDF_PRINCIPLED')
    g = n.new('ShaderNodeNewGeometry'); t = n.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value = scale; t.inputs['Detail'].default_value = 4; l.new(g.outputs['Position'], t.inputs['Vector'])
    q = n.new('ShaderNodeValToRGB'); e = q.color_ramp.elements; e[0].position, e[0].color = .34, (.05, .004, 0, 1); e[1].position, e[1].color = .72, (1, .55, .08, 1)
    for p, c in ((.45, (.5, .035, 0, 1)), (.56, (1, .17, .005, 1))): e.new(p).color = c
    l.new(t.outputs['Fac'], q.inputs['Fac']); l.new(q.outputs['Color'], b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value = power; return m
HOT = [flame('f0', 2.4, 1.5), flame('f1', 3, 2.2), flame('f2', 2, 1.2)]
SMK = mat('smoke', (.16, .14, .13), 1)
for i in range(22): a = random.random() * 6.3; q = random.random() * .75; puff(HOT[i % 3], (q * math.cos(a), 1.2 + random.random() * 1.1, 1.75 + 1.7 * q * math.sin(a)), .32 + .3 * random.random(), .6, 'fire')
for i in range(20): puff(SMK, (random.uniform(-1.1, 1.1), 1.2 + random.uniform(-.2, .6), 2.3 + random.random() * 2.2), random.uniform(.35, .7), .5, 'smoke')
BITS = []
for i in range(90):
    o = box(None, random.choice([GLASS, FRAME, FRAME, STONE]), (0, 9, 0), (random.uniform(.03, .15), .02, random.uniform(.04, .24)), bev=.005)
    BITS.append((o, Vector((random.uniform(-.8, .8), 1.4, random.uniform(.6, 3.6))), Vector((random.uniform(-2.6, 2.6), random.uniform(-7, -2), random.uniform(-.5, 4))), [random.uniform(-9, 9) for _ in 'xyz']))

HOLD = [((-.74, -.2, .95), (-.2, -.72, .96)), ((.8, -.35, 1.05), (.36, -1.05, 1.12))], ((0, -.86, 1.17), (-.12, 0, .75), 1.2)
MIRR = [((-.8, -.35, 1.05), (-.36, -1.05, 1.12)), ((.74, -.2, .95), (.2, -.72, .96))], ((0, -.86, 1.17), (-.12, 0, -.75), 1.2)
climber, chead = soldier((0, 0, 0), 0, 0, [((-.78, -.3, 1.5), (-.52, -.56, 2.2)), ((.72, -.5, 1.0), (-.3, -.98, 1.0))])
left, lhead = soldier((0, 0, 0), 0, 0, *HOLD); right, rhead = soldier((0, 0, 0), 0, 0, *MIRR)
line = cyl(None, ROPE, (0, 0, 6), .035, 14, bev=0); others = [tube(None, ROPE, [(x, .3, 9), (x + .05, .2, 3), (x + .12, 0, .05), (x + .5, -.3, .05)], .04) for x in (-2.75, 2.95)]

light('SUN', (-6, -7, 6.5), (0, 0, 1), 4.0, (1, .74, .5)); light('AREA', (5, -7, 4), (0, 0, 1), 480, (.55, .7, 1), 5); light('AREA', (0, 1.3, 2.4), (0, -3, .8), 0, (1, .4, .12), 1.6); glow = bpy.context.scene.collection.objects[-1]
w = bpy.data.worlds.new('w'); S.world = w; w.use_nodes = True; bg = w.node_tree.nodes['Background']; bg.inputs[0].default_value = (.38, .5, .72, 1); bg.inputs[1].default_value = .55
c = bpy.data.cameras.new('c'); cam = bpy.data.objects.new('c', c); S.collection.objects.link(cam); S.camera = cam; c.dof.use_dof = True

ez = lambda a, b, t: (lambda k: k * k * (3 - 2 * k))(min(1, max(0, (t - a) / (b - a))))
lerp = lambda a, b, k: a + (b - a) * k
def shoot(pos, at, lens, focus, fstop, shake=0, t=0):
    n = lambda q: (math.sin(t * 31 + q) + math.sin(t * 47 + q * 2.3)) * .5 * shake
    cam.location = Vector(pos) + Vector((n(0), 0, n(4))); cam.rotation_euler = (Vector(at) + Vector((n(1), 0, n(2))) - cam.location).to_track_quat('-Z', 'Y').to_euler(); c.lens = lens; c.dof.focus_distance = focus; c.dof.aperture_fstop = fstop
def blast(t):                                                  # t seconds since the charge went off
    on = t >= 0; k = 1 - math.exp(-max(t, 0) * 7)
    for o, p, sc, kind in BLAST:
        fade = 1 - ez(.5, 2.2, t) * .22 if kind == 'fire' else ez(.08, 1.2, t) * 1.15
        o.hide_render = not on or fade < .02; o.scale = (max(.01, sc * fade * (k if kind == 'fire' else 1) * (1 + .35 * math.exp(-max(t, 0) * 3))),) * 3
        o.location = Vector((p.x * (.4 + .6 * k), p.y + (1 - k) * 1.2 - (.55 * k if kind == 'fire' else 0), p.z + (.3 * min(max(t, 0), 1) + .06 * math.sin(t * 7 + p.x * 9) if kind == 'fire' else .5 * max(t, 0))))
    for o, p, v, r in BITS:
        q = max(t, 0); o.hide_render = not on; z = p.z + v.z * q - 4.9 * q * q
        o.location = (p.x + v.x * q, p.y + v.y * q * (1 - .12 * q), max(z, .02)); o.rotation_euler = [a * min(q, 1.1) for a in r]
    glow.data.energy = 0 if not on else 500 + 1500 * math.exp(-t * 5) + 90 * math.sin(t * 23)
def show(*who):
    for R in (climber, left, right):
        for o in [R, *R.children_recursive]: o.hide_render = R not in who
    line.hide_render = climber not in who
    for o in others: o.hide_render = False
SHOTS = [3.4, 4.0, 2.8]
def pose(T):
    if T < SHOTS[0]:                                           # down the rope, in three controlled drops, onto the balcony
        t = T; show(climber); blast(-1); land = 2.55; z = 0; q = 4.3
        for a, b, d in ((.15, .95, 1.45), (1.05, 1.75, 1.35), (1.85, land, 1.5)): q -= d * (ez(a, b, t) if b < land else min(1, max(0, (t - a) / (b - a))) ** 1.6)
        sq = math.exp(-max(0, t - land) * 7) * math.sin(min(1, max(0, t - land) * 9) * math.pi) * .13 if t > land else 0
        climber.location = (-.35, -.25, q); climber.scale = (1 + sq * .7, 1 + sq * .7, 1 - sq); sway = math.sin(t * 3.1) * .07 * (1 - ez(land - .3, land + .2, t))
        climber.rotation_euler = (-.16 * (1 - ez(land - .1, land + .2, t)), sway, .55 - .25 * ez(land + .1, land + .7, t)); chead.rotation_euler = (.28 * (1 - ez(2.3, 2.9, t)), 0, .35 * ez(land + .15, land + .6, t) - .2)
        a = climber.rotation_euler.z; line.location = (-.35 - .46 * math.cos(a) + .74 * math.sin(a), -.25 - .46 * math.sin(a) - .74 * math.cos(a), 6)
        shoot((1.5, -6.3, lerp(1.5, 1.0, ez(0, 2.6, t))), (-.2, 0, lerp(3.9, 1.35, ez(0, 2.7, t))), 36, 6.3, 2.2, .05 * math.exp(-max(0, t - land) * 6) * (t > land), t)
        return
    show(left, right) if T < SHOTS[0] + SHOTS[1] else show(left); line.hide_render = True
    if T < SHOTS[0] + SHOTS[1]:                                # braced either side of the window: the charge goes off
        t = T - SHOTS[0]; b = t - 1.15; blast(b); hit = math.exp(-max(0, b) * 4) * ez(0, .08, b); go = ez(1.3, 2.7, b)
        br = math.sin(t * 2.6) * .008
        for R, h, x, s in ((left, lhead, -1.42, 1), (right, rhead, 1.5, -1)):
            R.location = (x - s * hit * .16 + s * go * .06, -.3 + (.4 if s < 0 else 0) - hit * .05 + go * .5, abs(math.sin(go * 9.4)) * .05); R.scale = (1 + hit * .05, 1 + hit * .05, 1 + br - hit * .09)
            R.rotation_euler = (.05 + hit * .12, -s * hit * .17 + s * math.sin(go * 9.4) * .05, s * (.3 + go * .12)); h.rotation_euler = (.05 + hit * .3, 0, s * (.1 + .35 * ez(.4, .9, t) - .3 * go))
        shoot((lerp(-.6, -.25, t / 4), lerp(-6.2, -5.5, t / 4), 1.7), (.05, 0, 1.45), 42, 5.4, 2, .09 * math.exp(-max(0, b) * 3.2) * (b > 0), t)
        return
    t = T - SHOTS[0] - SHOTS[1]; blast(1.5 + t); glow.data.energy = 620 + 120 * math.sin(t * 19)      # the mask, lit by the fire
    left.location = (-1.0, -.35, 0); left.scale = (1, 1, 1 + .008 * math.sin(t * 2.6)); right.location = (1.75, .25, 0); right.scale = (1, 1, 1); right.rotation_euler = (0, 0, -.8); rhead.rotation_euler = (0, 0, -.2)
    left.rotation_euler = (.04, 0, .5); lhead.rotation_euler = (.02, 0, lerp(.75, -.42, ez(.7, 1.6, t)))
    shoot((lerp(-.05, -.2, t / 2.8), lerp(-3.5, -3.05, t / 2.8), 1.72), (-.82, -.4, 1.66), 50, lerp(2.75, 2.35, t / 2.8), 2.4)

render(pose, sum(SHOTS))
