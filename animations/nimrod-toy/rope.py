"""Ten seconds of rope work in the toy style: the ropes go over the roof, two soldiers bound down the wall and land."""
from kit import *

TOP = 13.2
for z0, z1, y in ((-.2, 6, 2.2), (5.9, TOP, 2.21)):                # wall piers, then the panels above and below each window
    for x0, x1 in ((-9, -4.9), (-3.1, -.9), (.9, 3.1), (4.9, 9)): box(None, WALL, ((x0 + x1) / 2, y, (z0 + z1) / 2), (x1 - x0, .7, z1 - z0), bev=.03)
for cx in (-4, 0, 4):
    for z0, z1 in ((4.2, 7.1), (10.3, TOP)): box(None, WALL, (cx, 2.23, (z0 + z1) / 2), (1.9, .7, z1 - z0), bev=.01)
    for b, h in ((0, 4.05), (7.0, 3.3)):
        for x in (-1, 1): box(None, FRAME, (cx + x * .98, 1.8, b + h / 2), (.2, .22, h), bev=.05)
        box(None, FRAME, (cx, 1.75, b + h), (2.5, .5, .24), bev=.07); box(None, FRAME, (cx, 1.72, b + h + .2), (2.8, .7, .14), bev=.05); box(None, DARK, (cx, 4.2, b + h / 2), (3, .1, h + 2))
        for x in (-.44, .44): box(None, FRAME, (cx + x, 2.1, b + h / 2), (.09, .09, h), bev=.02)
        for k in range(4): box(None, FRAME, (cx, 2.1, b + .1 + k * h * .31), (1.8, .1, .1), bev=.02)
        box(None, LENS, (cx, 2.16, b + h / 2), (1.8, .02, h), bev=0)
        for s in (-1, 1):
            for k in range(5): tube(None, CURT, [(cx + s * (.95 - k * .1), 2.42 + .05 * (k % 2), b), (cx + s * (.95 - k * .08), 2.4, b + h / 2), (cx + s * (.95 - k * .14), 2.4, b + h)], .08)
    box(None, FRAME, (cx, 1.72, 6.95), (2.5, .5, .16), bev=.05)
box(None, FRAME, (0, 1.72, 5.95), (18, .46, .3), bev=.08); box(None, FRAME, (0, 1.6, TOP - .3), (18, .9, .3), bev=.1); box(None, FRAME, (0, 1.7, TOP), (18, 1.1, .2), bev=.07); box(None, WALL, (0, 2.1, TOP + .5), (18, .4, .9), bev=.05)
for k in range(-18, 19): box(None, FRAME, (k * .48, 1.45, TOP - .52), (.2, .5, .2), bev=.04)
box(None, STONE, (0, .4, -.15), (18, 3.6, .3), bev=.06)
for x in range(-36, 37): cyl(None, IRON, (x * .24, -1.6, .2), .022, 1, bev=0)
for z in (-.25, .7): box(None, IRON, (0, -1.6, z), (18, .06, .05), bev=.015)
for k in range(-4, 5): ring(None, IRON, (k * 1.92 + .96, -1.6, .25), .2, .02, (math.pi / 2, 0, 0))

def abseiler():                                                 # upper hand on the rope, brake hand at the hip, gun slung on the back
    R, h = soldier((0, 0, 0), math.pi, 0, [((-.84, .02, 1.05), (-.66, -.4, .74)), ((.76, -.38, 1.45), (.16, -.86, 1.98))])
    mp5(R, (.02, .74, 1.12), (0, .75, math.pi / 2), 1.0); tube(R, RUB, [(.52, .42, 1.45), (.2, -.5, 1.3), (-.4, -.62, .85), (-.68, .2, .72)], .03)
    box(R, WEB, (0, .6, .98), (.6, .22, .5), bev=.08); box(R, WEB, (0, .72, .93), (.44, .12, .26), bev=.05)
    tube(R, ROPE, [(.16, -.88, 2.3), (.15, -.9, 1.95), (.03, -.86, 1.3), (0, -.8, .72)], .035); ring(R, METAL, (0, -.82, .72), .09, .025, (0, math.pi / 2, 0), (1, 1, 1.3))
    tube(R, ROPE, [(0, -.8, .7), (-.36, -.78, .58), (-.66, -.42, .72), (-.74, -.2, .5)], .035)
    return R, h
MEN = [abseiler(), abseiler()]; XS = (-2.0, 2.0)
UP = [cyl(None, ROPE, (0, 0, 0), .035, 1, bev=0) for _ in XS]; DOWN = [cyl(None, ROPE, (0, 0, 0), .035, 1, bev=0) for _ in XS]
COIL = []
for _ in XS:
    e = bpy.data.objects.new('coil', None); S.collection.objects.link(e); COIL.append(e)
    for k in range(6): ring(e, ROPE, (.03 * (k % 2), 0, (k - 2.5) * .06), .2 - .02 * abs(k - 2.5), .04, (.25 * math.sin(k * 2), .25 * math.cos(k * 3), 0))
def span(o, a, b): d = Vector(b) - Vector(a); o.location = (Vector(a) + Vector(b)) / 2; o.scale = (1, 1, max(d.length, .01)); o.rotation_euler = d.to_track_quat('Z', 'Y').to_euler()

light('SUN', (-6, -7, 6.5), (0, 0, 1), 4.2, (1, .74, .5)); light('AREA', (6, -9, 7), (0, 0, 5), 1100, (.55, .7, 1), 7)
w = bpy.data.worlds.new('w'); S.world = w; w.use_nodes = True; bg = w.node_tree.nodes['Background']; bg.inputs[0].default_value = (.33, .5, .8, 1); bg.inputs[1].default_value = .6
c = bpy.data.cameras.new('c'); cam = bpy.data.objects.new('c', c); S.collection.objects.link(cam); S.camera = cam; c.dof.use_dof = True
ez = lambda a, b, t: (lambda k: k * k * (3 - 2 * k))(min(1, max(0, (t - a) / (b - a))))
lerp = lambda a, b, k: a + (b - a) * k
def shoot(pos, at, lens, focus, fstop, shake=0, t=0):
    n = lambda q: (math.sin(t * 31 + q) + math.sin(t * 47 + q * 2.3)) * .5 * shake
    cam.location = Vector(pos) + Vector((n(0), 0, n(4))); cam.rotation_euler = (Vector(at) + Vector((n(1), 0, n(2))) - cam.location).to_track_quat('-Z', 'Y').to_euler(); c.lens = lens; c.dof.focus_distance = focus; c.dof.aperture_fstop = fstop
def put(i, z, y, lean, sq=0, roll=0, look=0, nod=0, yaw=0):
    R, h = MEN[i]; R.location = (XS[i], y, z); R.rotation_euler = (lean, roll, math.pi + yaw); R.scale = (1 + sq * .6, 1 + sq * .6, 1 - sq); h.rotation_euler = (nod, 0, look); bpy.context.view_layer.update()
    span(UP[i], (XS[i], 1.12, TOP + .12), R.matrix_world @ Vector((.16, -.88, 2.28)))
    a = R.matrix_world @ Vector((-.74, -.2, .52)); span(DOWN[i], a, (a.x, a.y - .1, min(.02, a.z - .1)))
STEP, HOP = 2.45, 1.0                                             # metres and seconds per bound
def bound(i, t, z0, look=0):                                            # push off, swing out and drop, feet back on the wall
    k = math.floor(max(t, 0) / HOP); u = max(t, 0) / HOP - k; out = math.sin(math.pi * u) ** .9; hit = math.exp(-u * 9) * (t > 0) + math.exp(-(1 - u) * 22) * .5
    put(i, z0 - STEP * (k + ez(.08, .95, u)), 1.02 - .85 * out, -.5 + .2 * out, .07 * hit - .02 * out, .05 * math.sin(t * 2.3 + i * 2), look, .12 + .12 * out)
A, B, C = 4.0, 3.0, 3.0
def pose(T):
    for (R, _) in MEN:
        for o in (R, *R.children_recursive): o.hide_render = False
    for e in COIL:
        for o in e.children: o.hide_render = True
    if T < A:                                                   # from the balcony, looking up
        t = T
        for i, (thrown, go) in enumerate(((.15, 1.0), (.4, 1.45))):
            if t < go:                                          # the rope falls first, uncoiling
                q = max(0, t - thrown); z = max(.25, TOP + .5 + 2.2 * q - 13.5 * q * q); on = t >= thrown
                for o in COIL[i].children: o.hide_render = not on or z < .3
                COIL[i].location = (XS[i], .95 - .1 * q, z); COIL[i].rotation_euler = (q * 9, q * 5, 0); top = (XS[i], 1.12, TOP + .12)
                put(i, TOP + 3, 4, 0); span(UP[i], top, (XS[i], .95 - .1 * q, min(z, TOP)) if on else (XS[i], 1.12, TOP + .1)); DOWN[i].location = (0, 0, -50)
                for o in (MEN[i][0], *MEN[i][0].children_recursive): o.hide_render = True
            else:                                               # over the edge, then bounding down
                k = ez(0, .55, t - go)
                if t - go < .55: put(i, lerp(TOP + .5, TOP - 2.6, k), lerp(.7, 1.02, k) - .5 * math.sin(math.pi * k), lerp(-.1, -.5, k), 0, 0, 0, .2)
                else: bound(i, t - go - .55, TOP - 2.6)
        shoot((lerp(.7, .2, t / A), -8.4, 1.0), (0, 1, lerp(9.6, 7.4, ez(.9, A, t))), 30, 11.5, 4)
    elif T < A + B:                                             # beside the first man, sinking with him
        t = T - A; bound(0, t + .35, 11.2, lerp(-.25, -.75, ez(1.0, 1.7, t))); bound(1, t + 6, 27); z = 11.2 - STEP * (t + .35) / HOP
        shoot((lerp(.75, .55, t / B), lerp(1.0, .85, t / B), z + 1.65), (-2.0, .3, z + 1.5), 21, 2.5, 2.8)
    else:                                                       # boots on the balcony
        t = T - A - B
        for i, land in enumerate((.75, 1.55)):
            u = min(1, max(0, (t - land + .95) / .95)); s = max(0, t - land); sq = .17 * math.exp(-s * 6) * math.sin(min(1, s * 8) * math.pi) if s else 0; up = ez(.1, .7, s)
            put(i, 4.6 * (1 - u ** 1.7), .35 - .3 * math.sin(math.pi * u), lerp(-.42, -.02, max(ez(.7, 1, u) * .6, up)), sq, 0, (-1 if i == 0 else 1) * ez(.3, .7, s) * .8, .1, (-1 if i == 0 else 1) * ez(.45, 1.1, s) * .75)
        hit = sum(math.exp(-(t - l) * 7) * (t > l) for l in (.75, 1.55)); shoot((lerp(.35, .1, t / C), lerp(-6.4, -5.7, t / C), 1.35), (0, .4, lerp(2.0, 1.3, ez(0, .9, t))), 33, 6.4, 2.4, .05 * hit, t)

render(pose, A + B + C)
