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
}
