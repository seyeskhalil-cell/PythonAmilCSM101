// Extra scenes for nimrod.json. Loads full.js (and through it raid.js) and adds the hostage release, the fifth night and the rehearsal.
import full from './full.js';
export default function (E) {
  // one evening sky for the whole raid: the colours of the first film
  const EVE = 0xb79a8c, plain = E.mood; E.mood = (sky, ...a) => sky === EVE ? plain(0xd9a070, 25, 95, 0xf0d0b8, 0x5c4a48, 1.4, 0xffb070, 2.3, [-12, 9, 12], a[8] ?? 0) : plain(sky, ...a);
  full(E);
  const { THREE, SETS, SHOTS, cast, G, box, person, pose, rx, lam, basic, tex, noise, px, col, smooth, lerp, mix, clamp, cam, mood, lamp, tvCamera, CIV, wave } = E;

  // a hostage walks out of the front door to the waiting police
  cast('release', 'front', (g) => {
    const cops = [[-1.9, 7.2, 1.9], [2, 7.4, -1.9], [3.6, 9.2, -2.4]].map(([x, z, r]) => { const P = person(g, x, z, { kind: 'police' }); P.root.rotation.y = Math.PI - r * .3; return P; });
    return { cops, out: person(g, 0, 0, { top: CIV[4], skin: 0xc9946c }), hole: box(g, 1.3, 2.7, .06, basic({ color: 0x120c08 }), 0, 1.65, .16) };
  });
  SHOTS.release = (c, t, s) => {
    mood(0xa4b2b8, 22, 90, 0xdce4ea, 0x74706a, 1.6, 0xfff0d8, 1.6, [8, 14, 12]); wave(t * .7);
    const d = Math.max(0, t - .8) * .85, z = Math.min(6.4, .5 + d), k = z >= 6.4; c.out.root.position.set(0, z < 2.5 ? .28 : .06, z); c.out.root.visible = t > .5; c.out.root.rotation.y = 0;
    pose(c.out, k ? 'stand' : 'walk', d * 5.2); if (!k) { rx(c.out.aL, -.2, -.2); rx(c.out.aR, -.2, -.2); }
    c.cops.forEach((P, i) => { const go = i < 2 ? smooth(6, 7.4, t) : 0; pose(P, 'stand'); P.root.position.y = .06; P.root.rotation.y = Math.PI - [.5, -.5, -.3][i]; P.head.rotation.y = .12 * Math.sin(t * .8 + i * 2); if (go) rx(i ? P.aR : P.aL, -.9 * go, -.3 * go); });
    cam(mix([5.2, 2.2, 14], [3.6, 2, 12.4], smooth(0, s.dur, t)), mix([0, 1.9, 1], [0, 1.6, 4], smooth(0, s.dur, t)), 46);
  };

  // the street at night, from behind the press cameras
  cast('night', 'front', (g) => {
    const cops = [-5, -1.4, 2.6, 6.5].map((x, i) => { const P = person(g, x, 11.6 + (i % 2) * .6, { kind: 'police' }); P.root.rotation.y = Math.PI + .2 * (i - 1.5); return P; });
    for (let i = 0; i < 9; i++) { box(g, .08, 1, .08, 0xd8d8d8, -12 + i * 3, .5, 13.2); box(g, 3, .16, .05, i % 2 ? 0xe8e8e8 : 0xc83028, -10.5 + i * 3, .95, 13.2); }
    tvCamera(g, -3.2, 15.2, Math.PI - .2); tvCamera(g, 1.2, 15.6, Math.PI);
    const press = [-2.4, 2].map((x, i) => { const P = person(g, x, 16, { top: CIV[i + 5] }); P.root.rotation.y = Math.PI; return P; });
    return { cops, press };
  });
  SHOTS.night = (c, t, s) => {
    mood(0x101728, 22, 85, 0x7088b8, 0x262a36, 1.35, 0x90a8e0, .9, [-8, 14, 12], 1); wave(t * .4);
    c.cops.forEach((P, i) => { pose(P, 'stand'); P.head.rotation.y = .3 * Math.sin(t * .5 + i * 2); }); c.press.forEach((P, i) => { pose(P, 'stand'); P.head.rotation.y = .2 * Math.sin(t * .4 + i); });
    lamp.position.set(7.5, 4.6, 7); lamp.color.set(0xffd890); lamp.intensity = 34;
    cam(mix([-5.4, 2.5, 21.5], [-1.8, 2.9, 20], smooth(0, s.dur, t)), mix([0, 4.6, 0], [0, 5.4, 0], smooth(0, s.dur, t)), 46);
    return { day: 5 };
  };

  // the rehearsal: a plywood copy of a corridor and two rooms, inside a barracks
  const S = SETS.mock = G(E.scene); {
    const ply = lam({ map: tex(48, 32, (c) => { noise(c, 0, 0, 48, 32, 0xc09a62, .07); for (let y = 3; y < 32; y += 7) px(c, 0, y, col(0xa8834e), 48, 1); px(c, 0, 0, col(0x7a5c34), 1, 32); }, 1, 1) }), stud = 0x8a6a3c;
    const wall = (w, x, z, r = 0) => { const g = G(S, x, 0, z); g.rotation.y = r; for (let i = 0; i < Math.round(w / 1.2); i++) box(g, w / Math.round(w / 1.2) - .02, 2.5, .06, ply, -w / 2 + (i + .5) * w / Math.round(w / 1.2), 1.25, 0); box(g, w, .09, .12, stud, 0, 2.52, 0); return g; };
    box(S, 60, .1, 60, lam({ map: tex(32, 32, (c) => noise(c, 0, 0, 32, 32, 0x55585c, .07), 14, 14) }), 0, -.05, 0);
    wall(3, -4.2, -1.2); wall(3.6, .2, -1.2); wall(2.4, 4.6, -1.2); wall(4.8, -5.7, 1.2, Math.PI / 2); wall(4.8, 5.8, 1.2, Math.PI / 2); wall(3.6, 0, 1, Math.PI / 2); wall(11.5, .05, -4.6);
    wall(3.4, -5.7, -2.9, Math.PI / 2); wall(3.4, 5.8, -2.9, Math.PI / 2);
    for (const x of [-2.15, 2.7]) { box(S, .08, 2.5, .12, stud, x - .5, 1.25, -1.2); box(S, .08, 2.5, .12, stud, x + .62, 1.25, -1.2); box(S, 1.3, .3, .1, stud, x + .05, 2.4, -1.2); }
    for (const x of [-10, 0, 10]) { box(S, .4, .1, 14, 0x3c4044, x, 7.4, -2); box(S, 3, .1, .5, basic({ color: 0xf4f0dc, fog: false }), x, 6.6, -1); }
    box(S, 60, 9, .2, 0x4c4238, 0, 4.4, -12);
    for (const [x, z] of [[-7.4, 2.6], [-7.2, 1.2], [7.6, 2.2]]) box(S, 1.3, .9, .9, 0x4a5238, x, .45, z);
  }
  cast('mock', 'mock', (g) => ({
    men: [...Array(6)].map(() => person(g, 0, 0, { kind: 'sas' })),
    dummies: [[-3.6, -3.6], [4.2, -3.7], [1.4, -3.9]].map(([x, z]) => { const d = G(g, x, 0, z); box(d, .5, .9, .05, 0xd8d0b8, 0, 1.15, 0); box(d, .24, .26, .05, 0xd8d0b8, 0, 1.75, 0); box(d, .07, .8, .05, 0x8a6a3c, 0, .4, 0); return d; }),
  }));
  SHOTS.mock = (c, t, s) => {
    mood(0x2a2826, 14, 46, 0xe4e0d0, 0x6a6258, 1.7, 0xfff0d0, 1.5, [3, 12, 6]);
    c.men.forEach((P, i) => {                               // two files of three: up to the doorway, through it, then hold a corner of the room
      const left = i < 3, n = i % 3, dx = left ? -2.1 : 2.75, start = [dx + (left ? -.3 : .3), 4.4 + n * 1.1], end = left ? [[-4.7, -3.1], [-2.4, -3.7], [-3.3, -2.2]][n] : [[4.9, -3], [2.2, -3.6], [3.6, -2.1]][n];
      const path = [start, [dx, -.6], [dx, -1.7], end]; let d = Math.max(0, t - .6 - n * .5 - (left ? 0 : .7)) * 1.15, w = d, x = start[0], z = start[1], r = Math.PI, moving = d > 0;
      for (let k = 0; k < 3; k++) { const [a, b] = [path[k], path[k + 1]], L = Math.hypot(b[0] - a[0], b[1] - a[1]), u = Math.min(1, w / L); x = lerp(a[0], b[0], u); z = lerp(a[1], b[1], u); r = Math.atan2(b[0] - a[0], b[1] - a[1]); if (u < 1) break; w -= L; if (k === 2) { moving = false; r = Math.PI + (left ? -.35 : .35) * (n - 1) + .25 * Math.sin(t * .8 + i * 2); } }
      P.root.position.set(x, 0, z); P.root.rotation.y = r; pose(P, moving ? 'walk' : 'stand', d * 5); P.body.rotation.x = .1; rx(P.aL, -1.3, -.4); P.aL[0].rotation.z = -.4; rx(P.aR, -.75, -1.35); if (P.gun) P.gun.position.set(-.06, .5, .36);
    });
    cam(mix([-6.5, 6.4, 9.6], [-1.8, 9.2, 5.4], smooth(0, s.dur, t)), mix([-.4, .9, -.4], [.2, .6, -2.2], smooth(0, s.dur, t)), 46);
  };

  // ============================================================ extra shots for story.json
  const { ball, cyl } = E, room = (dim) => { mood(0x1a120c, 9, 26, 0xf0d8b0, 0x5a4030, .9 * dim, 0xffe8c0, .7 * dim, [2, 6, 8]); lamp.position.set(0, 3.5, 0); };
  SHOTS.lock = (c, t, s) => {                               // closer on the constable among the hostages
    SHOTS.hostages(c, t, s); const L = c.seated[10]; pose(L, 'sit', 0); L.head.rotation.set(.12, .3 * Math.sin(t * .6), 0); c.b.root.position.set(-3.6, 0, 1.1); c.b.root.rotation.y = Math.PI - .5;
    cam(mix([.9, 1.35, 2.5], [.1, 1.2, 1.7], smooth(0, s.dur, t)), [-1.8, .72, -1.5], 42);
  };
  SHOTS.lock.cast = 'hostages';
  SHOTS.cordon = (c, t, s) => { SHOTS.siege(c, t, { dur: s.dur, day0: 1.12, days: .01 }); cam(mix([-13.5, 1.9, 15.2], [-11, 2.1, 14.6], t / s.dur), mix([-2, 2.6, 7], [-.5, 2.8, 6], t / s.dur), 44); return { day: 2 }; };
  SHOTS.cordon.cast = 'siege';
  SHOTS.dawn = (c, t, s) => { SHOTS.siege(c, t, { dur: s.dur, day0: 5.05, days: .01 }); mood(0xb8bcc0, 20, 80, 0xe0e4ec, 0x74706c, 1.5, 0xffe0b8, 1.7, [14, 6, 12], .15); cam(mix([13, 7.5, 25], [9, 6.5, 23.5], t / s.dur), [0, 6, 0], 46); return { day: 6 }; };
  SHOTS.dawn.cast = 'siege';

  // gunmen around a television
  cast('tv', 'room', (g) => {
    const set = G(g, 4.4, .85, -1.6), scr = basic({ color: 0x9fc4d8, fog: false }); set.rotation.y = -.75; box(set, 1.05, .8, .6, 0x4a3020, 0, .4, 0); box(set, .72, .58, .02, scr, -.12, .42, .31); box(set, .14, .5, .02, 0x20201e, .4, .42, .31);
    const news = G(set, -.12, .42, .33); box(news, .2, .18, .01, 0x2a3a5a, 0, -.19, 0); box(news, .11, .13, .012, 0xc9946c, 0, -.03, 0); box(news, .12, .05, .013, 0x3a2a1c, 0, .05, 0);
    for (const s of [-1, 1]) box(set, .02, .5, .02, 0xb0b0b0, s * .12, 1.03, 0).rotation.z = -s * .4;
    return { scr, men: [[1.9, -2.2, 0x5a6040, 0xa03a30], [4.1, .9, 0x3c4a5a, 0xd0c8b0], [.7, -1.5, 0x6a5038, 0x3a3a3a]].map(([x, z, top, scarf]) => { const P = person(g, x, z, { kind: 'gunman', top, scarf }); P.root.rotation.y = Math.atan2(4.4 - x, -1.6 - z); return P; }) };
  });
  SHOTS.tv = (c, t, s) => {
    room(.75); lamp.position.set(3.7, 1.5, -.9); lamp.color.set(0x90c0ff); lamp.intensity = 7 + 1.2 * Math.sin(t * 13) * Math.sin(t * 5); c.scr.color.setHex(Math.sin(t * 9) > .6 ? 0x8fb6cc : 0x9fc4d8);
    const mad = smooth(s.dur * .5, s.dur * .62, t); c.men.forEach((P, i) => { pose(P, 'stand'); P.head.rotation.y = .08 * Math.sin(t * .7 + i * 2); }); const A = c.men[0]; rx(A.aL, lerp(-.75, -1.7 + .5 * Math.sin(t * 7), mad), lerp(-.75, -.3, mad)); A.body.rotation.x = .1 * mad;
    cam(mix([-1.4, 2.1, 3.2], [-.5, 1.9, 2.5], smooth(0, s.dur, t)), [3, 1.15, -.9], 44);
  };

  // soldiers filing into the house next door
  cast('nextdoor', 'hall', (g) => ({ men: [...Array(6)].map((_, i) => { const P = person(g, 0, 0, { kind: 'sas' }); box(P.aL[1], .22, .3, .55, 0x3f4a34, .02, -.5, 0); P.gun.visible = i % 2 === 0; return P; }) }));
  SHOTS.nextdoor = (c, t, s) => {
    mood(0x1c1a18, 7, 30, 0xe8dcc4, 0x5a5044, 1.25, 0xffe8c8, .8, [2, 6, 6]); lamp.position.set(0, 3, -5); lamp.color.set(0xffe0b0); lamp.intensity = 14;
    c.men.forEach((P, i) => { const z = -7 - i * 1.7 + t * 1.25; P.root.position.set(i % 2 ? .5 : -.5, 0, z); P.root.rotation.y = 0; pose(P, 'walk', t * 6 + i * 1.3); rx(P.aL, .1 * Math.sin(t * 6 + i), -.1); P.aL[0].rotation.z = .1; });
    cam(mix([1.05, 1.5, 2.6], [.9, 1.6, 3], t / s.dur), [-.15, 1.15, -6], 46);
  };

  // across the roof at night, laying out the ropes
  cast('nightroof', 'rear', (g) => {
    const sky = G(g, 0, 18, -5.5); box(sky, 2.6, .4, 2.6, 0xe0dccf, 0, .2, 0); const gl = cyl(sky, .1, 1.7, .9, 4, basic({ color: 0xffd890 }), 0, .85, 0); gl.rotation.y = Math.PI / 4;
    return { men: [-2.7, .2, 2.8].map((x) => { const P = person(g, x, 0, { kind: 'sas' }), r = box(g, .06, .06, 1, 0xe8dcb8, x + .45, 18.06, 0), k = cyl(P.aR[1], .2, .2, .1, 8, 0xe8dcb8, 0, -.36, .1); P.gun.visible = false; return { P, x, r, k }; }) };
  });
  SHOTS.nightroof = (c, t, s) => {
    mood(0x101a30, 22, 85, 0x7890c8, 0x2a3040, 1.5, 0xa8c0ff, 1.3, [-8, 14, 10], 1);
    c.men.forEach((m, i) => { const d = clamp((t - .3 - i * .8) * .8, 0, 3.7), z = -5 + d + (i === 1 ? .6 : 0), on = d > 0 && d < 3.7; m.P.root.position.set(m.x, 18, z); m.P.root.rotation.y = 0; pose(m.P, on ? 'walk' : 'crouch', d * 5.5); if (on) { m.P.body.rotation.x = .75; m.P.body.position.y = .74; m.P.head.rotation.x = -.5; rx(m.P.lL, m.P.lL[0].rotation.x - .6, .8); rx(m.P.lR, m.P.lR[0].rotation.x - .6, .8); } rx(m.P.aR, -.9, -.2); const L = Math.max(.02, d); m.r.scale.z = L; m.r.position.z = z - L / 2 + .2; });
    cam(mix([-7, 21.4, 3.2], [-5.6, 20.8, 3], smooth(0, s.dur, t)), mix([-.4, 18.5, -3], [.2, 18.4, -1.8], smooth(0, s.dur, t)), 46);
  };

  // the hostages at night
  cast('nightroom', 'room', (g) => {
    for (const x of [-3.2, 3.2]) { box(g, 1.5, 2.4, .02, basic({ color: 0x182238 }), x, 2.1, -3.85); box(g, .07, 2.4, .03, 0x9a968c, x, 2.1, -3.83); }
    const lampOn = G(g, 4.9, .85, -1.7); cyl(lampOn, .04, .09, .4, 6, 0x8a6a30, 0, .2, 0); cyl(lampOn, .12, .24, .28, 8, basic({ color: 0xffdc98, fog: false }), 0, .5, 0);
    return { out: [...Array(11)].map((_, i) => person(g, -4.8 + (i % 6) * 1.25 + (i > 5 ? .6 : 0), i > 5 ? -1.6 : -3, i === 8 ? { kind: 'police' } : { top: CIV[(i * 3 + 1) % 8], skin: [0xc9946c, 0xa87850, 0xe0b48c][i % 3], hair: [0x2a1d16, 0x50341e, 0x8a8078][(i * 2) % 3] })), a: person(g, 3.4, .4, { kind: 'gunman', top: 0x5a6040 }) };
  });
  SHOTS.nightroom = (c, t, s) => {
    mood(0x0c0e14, 7, 22, 0x7888b0, 0x2c2624, .75, 0x90a0d0, .35, [-4, 6, 6]); lamp.position.set(4.7, 2, -1.2); lamp.color.set(0xffc880); lamp.intensity = 20;
    c.out.forEach((P, i) => { pose(P, 'sit', t * .5 + i * 2); for (const [l, q] of [[P.aL, 1], [P.aR, -1]]) { l[0].rotation.set(-1.1, 0, .1 * q); l[1].rotation.set(-.5, 0, -.3 * q); } P.head.rotation.x = .3 + .12 * Math.sin(i * 5) + .03 * Math.sin(t * .8 + i); P.root.rotation.y = .25 * Math.sin(i * 7); });
    const w = 2.6 + 1.1 * Math.sin(t * .55), dir = Math.cos(t * .55) > 0; c.a.root.position.x = w; c.a.root.rotation.y = dir ? Math.PI / 2 : -Math.PI / 2; pose(c.a, 'walk', t * 3.6);
    cam(mix([1.2, 1.9, 5.2], [.2, 1.7, 4.6], smooth(0, s.dur, t)), mix([-.6, .9, -2.2], [-1, .8, -2.2], smooth(0, s.dur, t)), 48);
  };
}
