"""A ten-second test in a chunky vinyl-toy style: rope drop, window blast, close-up. Needs the bpy package (Blender 5.2, Python 3.13)."""
import bpy, math, sys, random, time
from mathutils import Vector, Matrix
random.seed(4)
# usage: python toy.py WIDTH SAMPLES OUTDIR [t1,t2,... seconds]   -> one JPEG per frame of the film (all of them, or just those times)
W, SPP, OUT = int(sys.argv[1]), int(sys.argv[2]), sys.argv[3]
H, FPS = W * 9 // 16, 24
bpy.ops.wm.read_factory_settings(use_empty=True)
S = bpy.context.scene
def mat(name, col, rough=.5, bump=0, scale=60, metal=0, coat=0, emit=None, sss=0):
    m = bpy.data.materials.new(name); m.use_nodes = True; n = m.node_tree.nodes; l = m.node_tree.links
    b = next(x for x in n if x.type == 'BSDF_PRINCIPLED')
    b.inputs['Base Color'].default_value = (*col, 1); b.inputs['Roughness'].default_value = rough; b.inputs['Metallic'].default_value = metal
    b.inputs['Coat Weight'].default_value = coat; b.inputs['Subsurface Weight'].default_value = sss
    if sss: b.inputs['Subsurface Radius'].default_value = (.12, .05, .03)
    if emit: b.inputs['Emission Color'].default_value = (*emit[0], 1); b.inputs['Emission Strength'].default_value = emit[1]
    if bump:
        t = n.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value = scale; t.inputs['Detail'].default_value = 5
        c = n.new('ShaderNodeTexCoord'); l.new(c.outputs['Object'], t.inputs['Vector'])
        u = n.new('ShaderNodeBump'); u.inputs['Strength'].default_value = bump; u.inputs['Distance'].default_value = .02
        l.new(t.outputs['Fac'], u.inputs['Height']); l.new(u.outputs['Normal'], b.inputs['Normal'])
    return m
CLOTH = mat('cloth', (.05, .057, .08), .72, .35, 45); HOOD = mat('hood', (.034, .037, .05), .8, .4, 70)
RUB = mat('rubber', (.012, .012, .013), .38, .08, 30, coat=.2); LENS = mat('lens', (.02, .03, .035), .05, coat=1)
WEB = mat('web', (.12, .12, .095), .6, .3, 120); METAL = mat('gun', (.07, .072, .08), .28, .05, 60, metal=.7); GLOVE = mat('glove', (.075, .062, .048), .5, .25, 60)
BUCK = mat('buckle', (.35, .33, .3), .3, metal=1); ROPE = mat('rope', (.42, .36, .25), .8, .6, 90); SKIN = mat('skin', (.75, .45, .33), .45, sss=.3)
WALL = mat('stucco', (.78, .72, .62), .75, .25, 9); STONE = mat('stone', (.5, .46, .4), .8, .4, 14); FRAME = mat('frame', (.8, .78, .74), .4); DARK = mat('dark', (.01, .01, .012), .9)
IRON = mat('iron', (.015, .015, .016), .4, .1, 30); CURT = mat('curtain', (.35, .05, .04), .85, .2, 40); GLASS = mat('shard', (.6, .75, .8), .05, metal=.2, coat=1)

def link(o, par=None, m=None):
    if m: o.data.materials.append(m)
    if par: o.parent = par
    return o
def smooth(o, lv=2):
    for p in o.data.polygons: p.use_smooth = True
    if lv: s = o.modifiers.new('s', 'SUBSURF'); s.levels = s.render_levels = lv
def ball(par, m, loc, sc, rot=(0, 0, 0), seg=40):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=seg, ring_count=seg // 2, radius=1, location=loc, rotation=rot); o = bpy.context.object; o.scale = sc if hasattr(sc, '__len__') else (sc,) * 3; smooth(o, 0); return link(o, par, m)
def box(par, m, loc, sc, rot=(0, 0, 0), bev=.03):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc, rotation=rot); o = bpy.context.object
    o.data.transform(Matrix.Diagonal((*sc, 1))); b = o.modifiers.new('b', 'BEVEL'); b.width = min(bev, min(sc) * .45); b.segments = 4; smooth(o, 0); return link(o, par, m)
def cyl(par, m, loc, r, d, rot=(0, 0, 0), bev=.012, r2=None):
    bpy.ops.mesh.primitive_cone_add(vertices=40, radius1=r, radius2=r if r2 is None else r2, depth=d, location=loc, rotation=rot); o = bpy.context.object
    b = o.modifiers.new('b', 'BEVEL'); b.width = min(bev, d * .3); b.segments = 3; b.limit_method = 'ANGLE'; smooth(o, 0); return link(o, par, m)
def ring(par, m, loc, R, r, rot=(0, 0, 0), sc=(1, 1, 1)):
    bpy.ops.mesh.primitive_torus_add(major_radius=R, minor_radius=r, major_segments=56, minor_segments=16, location=loc, rotation=rot); o = bpy.context.object; o.scale = sc; smooth(o, 0); return link(o, par, m)
def tube(par, m, pts, r):
    c = bpy.data.curves.new('t', 'CURVE'); c.dimensions = '3D'; c.bevel_depth = r if not hasattr(r, '__len__') else 1; c.bevel_resolution = 8; c.use_fill_caps = True; c.resolution_u = 16
    s = c.splines.new('BEZIER'); s.bezier_points.add(len(pts) - 1)
    for i, (p, q) in enumerate(zip(s.bezier_points, pts)): p.co = q; p.handle_left_type = p.handle_right_type = 'AUTO'; p.radius = r[i] if hasattr(r, '__len__') else 1
    o = bpy.data.objects.new('t', c); S.collection.objects.link(o); return link(o, par, m)
def lathe(par, m, prof, sc=(1, 1, 1)):
    seg = 48; v = []; f = []
    for r, z in prof: v += [(r * math.cos(2 * math.pi * k / seg), r * math.sin(2 * math.pi * k / seg), z) for k in range(seg)]
    for i in range(len(prof) - 1): f += [(i * seg + k, i * seg + (k + 1) % seg, (i + 1) * seg + (k + 1) % seg, (i + 1) * seg + k) for k in range(seg)]
    me = bpy.data.meshes.new('l'); me.from_pydata(v, [], f); o = bpy.data.objects.new('l', me); S.collection.objects.link(o); o.scale = sc; smooth(o, 1); return link(o, par, m)

def mp5(par, loc, rot, sc=1):
    g = bpy.data.objects.new('mp5', None); S.collection.objects.link(g); g.parent = par; g.location = loc; g.rotation_euler = rot; g.scale = (sc,) * 3
    F = (math.pi / 2, 0, 0)                                    # muzzle towards -Y
    box(g, METAL, (0, 0, 0), (.1, .62, .13), bev=.04); cyl(g, METAL, (0, -.02, .06), .045, .72, F); box(g, RUB, (0, -.46, -.01), (.12, .34, .13), bev=.05)
    cyl(g, METAL, (0, -.72, .02), .028, .24, F); cyl(g, METAL, (0, -.82, .02), .04, .07, F); ring(g, METAL, (0, -.62, .13), .045, .012, F); box(g, METAL, (0, -.62, .07), (.03, .05, .08), bev=.01)
    cyl(g, METAL, (0, .2, .13), .045, .07, F); box(g, RUB, (0, .2, -.16), (.08, .12, .24), (.3, 0, 0), .035); ring(g, METAL, (0, .08, -.1), .055, .011, (0, math.pi / 2, 0))
    for i in range(5): box(g, METAL, (0, -.15 - .012 * i * i * .55, -.12 - i * .075), (.065, .115, .09), (-.07 * i, 0, 0), .015)
    cyl(g, METAL, (0, -.35, .2), .032, .3, F); cyl(g, LENS, (0, -.5, .2), .045, .05, F)          # torch over the barrel
    box(g, RUB, (0, .55, .02), (.05, .5, .035), bev=.015); box(g, RUB, (0, .82, -.05), (.07, .06, .24), bev=.03)
    return g

def soldier(loc, yaw, lean=0, arms=None, gun=None, hood_tilt=0):
    R = bpy.data.objects.new('sas', None); S.collection.objects.link(R); R.location = loc; R.rotation_euler = (lean, 0, yaw)
    lathe(R, CLOTH, [(.001, .3), (.42, .3), (.62, .4), (.71, .62), (.7, .88), (.62, 1.12), (.5, 1.34), (.4, 1.5), (.3, 1.6), (.001, 1.64)], (1, .92, 1))
    for z, r, t in ((1.0, .645, .012), (1.2, .56, .01)): ring(R, CLOTH, (0, 0, z), r, t + .012, sc=(1, .92, 1))     # folds
    for x in (-.31, .31):
        lathe(R, CLOTH, [(.001, .02), (.24, .02), (.27, .16), (.29, .32), (.27, .5), (.001, .55)]).location = (x, 0, .1)
        ball(R, RUB, (x, -.12, .1), (.23, .35, .15)); box(R, RUB, (x, -.12, .025), (.44, .7, .07), bev=.03)
        ring(R, RUB, (x, 0, .27), .24, .035)
        for k in range(3): tube(R, WEB, [(x - .1, -.36 + k * .06, .17 + k * .035), (x, -.4 + k * .06, .2 + k * .035), (x + .1, -.36 + k * .06, .17 + k * .035)], .012)
    # belt, armour and webbing
    ring(R, WEB, (0, 0, .66), .7, .05, sc=(1.02, .95, 1.5)); box(R, BUCK, (0, -.71, .66), (.17, .05, .13), bev=.02)
    for a in (-1.25, -.75, .75, 1.25):
        p = (.76 * math.sin(a), -.7 * math.cos(a), .64); box(R, WEB, p, (.24, .15, .28), (0, 0, a), .045); box(R, WEB, (p[0] * 1.04, p[1] * 1.06, .72), (.26, .15, .11), (0, 0, a), .035); ball(R, BUCK, (p[0] * 1.13, p[1] * 1.17, .69), .018, seg=16)
    lathe(R, WEB, [(.655, .84), (.69, .86), (.665, 1.05), (.585, 1.26), (.5, 1.38), (.47, 1.37)], (1, .94, 1))
    for x in (-.24, .24):
        tube(R, RUB, [(x * 1.25, -.62, .8), (x * 1.1, -.6, 1.05), (x, -.47, 1.33), (x * .9, -.2, 1.52)], .035); box(R, BUCK, (x * 1.1, -.625, 1.06), (.1, .03, .07), (.2, 0, 0), .012)
    for x in (-.11, .08): cyl(R, METAL, (x, -.69, .95), .065, .2, (.1, 0, 0)); cyl(R, BUCK, (x, -.665, 1.07), .025, .07, (.1, 0, 0))     # stun grenades
    # head: hood, respirator
    h = bpy.data.objects.new('head', None); S.collection.objects.link(h); h.parent = R; h.location = (0, -.02, 1.72); h.rotation_euler = (hood_tilt, 0, 0)
    ball(h, HOOD, (0, .03, .05), (.45, .45, .45)); ring(h, HOOD, (0, .02, -.24), .36, .1, sc=(1, 1, .9)); ring(h, HOOD, (0, .02, -.36), .4, .085)
    ball(h, RUB, (0, -.22, -.02), (.33, .26, .31)); ring(h, RUB, (0, -.21, -.01), .325, .035, (math.pi / 2, 0, 0), (1, 1, 1))
    for x in (-1, 1):
        q = (math.pi / 2, 0, x * .32); d = Vector((x * .15, -.445, .07)); n = Vector((x * math.sin(.32), -math.cos(.32), 0))
        cyl(h, RUB, d - n * .02, .135, .1, q, .02); cyl(h, LENS, d + n * .032, .108, .02, q, .008); ring(h, METAL, d + n * .035, .112, .014, q)
    cyl(h, RUB, (0, -.5, -.13), .075, .1, (math.pi / 2, 0, 0)); cyl(h, METAL, (0, -.555, -.13), .05, .03, (math.pi / 2, 0, 0))
    cyl(h, METAL, (.25, -.45, -.15), .115, .17, (math.pi / 2, 0, .7), .025); cyl(h, RUB, (.31, -.52, -.15), .09, .02, (math.pi / 2, 0, .7))
    for x in (-1, 1): tube(h, RUB, [(x * .3, -.26, .12), (x * .46, 0, .16), (x * .37, .3, .13)], .03)
    for x, (elbow, hand) in zip((-1, 1), arms):
        tube(R, CLOTH, [(x * .42, 0, 1.3), elbow, hand], [.17, .165, .13]); ring(R, GLOVE, Vector(hand) * .97 + Vector(elbow) * .03, .1, .035, tuple((Vector(hand) - Vector(elbow)).to_track_quat('Z', 'Y').to_euler()))
        ball(R, GLOVE, hand, (.135, .15, .135))
    if gun: mp5(R, *gun)
    return R, h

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

def light(kind, loc, tgt, e, col, size=1):
    d = bpy.data.lights.new('l', kind); d.energy = e; d.color = col; o = bpy.data.objects.new('l', d); S.collection.objects.link(o); o.location = loc; o.rotation_euler = (Vector(tgt) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
    if kind == 'AREA': d.size = size
    elif kind == 'SUN': d.angle = .05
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

S.render.engine = 'CYCLES'; S.cycles.device = 'CPU'; S.cycles.samples = SPP; S.cycles.use_adaptive_sampling = True; S.cycles.adaptive_threshold = .06; S.cycles.use_denoising = True; S.cycles.denoiser = 'OPENIMAGEDENOISE'
S.cycles.max_bounces = 3; S.cycles.diffuse_bounces = 2; S.cycles.sample_clamp_indirect = 4; S.render.use_persistent_data = True
S.render.resolution_x, S.render.resolution_y = W, H; S.view_settings.view_transform = 'AgX'; S.view_settings.look = 'AgX - Medium High Contrast'
S.render.image_settings.file_format = 'JPEG'; S.render.image_settings.quality = 94
import os
frames = [round(float(x) * FPS) for x in sys.argv[4].split(',')] if len(sys.argv) > 4 else range(round(sum(SHOTS) * FPS))
for f in frames:
    path = os.path.join(os.path.abspath(OUT), f'{f:05d}.jpg')
    if os.path.exists(path): continue
    pose(f / FPS); S.cycles.seed = f; S.render.filepath = path; t0 = time.time(); bpy.ops.render.render(write_still=True); print(f'RENDER {f} {time.time() - t0:.1f}s', flush=True)
