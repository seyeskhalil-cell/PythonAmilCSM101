// Shots for lock.json: the siege told through Constable Lock, in close-ups. Loads nimrod.js for its sets and helpers.
import nimrod from './nimrod.js';
export default function (E) {
  nimrod(E);
  const { SETS, SHOTS, casts, cast, G, box, cyl, person, pose, rx, basic, clamp, smooth, lerp, mix, cam, mood, lamp, flash, CIV, scene, wave, DAY } = E;
  const at = (P, x, y, z, r = 0) => { P.root.position.set(x, y, z); P.root.rotation.set(0, r, 0); };
  const hand = (p, l, f, t, k = 1) => cam([p[0] + k * (.02 * Math.sin(t * 1.9) + .012 * Math.sin(t * 4.3)), p[1] + k * (.016 * Math.sin(t * 2.3 + 1) + .01 * Math.sin(t * 5.1)), p[2]], l, f);

  // faces with eyes that look around, blink and frown
  function face(P, o = {}) {
    const h = P.head, skin = o.skin ?? 0xc9946c, F = { pup: [], lid: [], brow: [] };
    for (const s of [-1, 1]) {
      box(h, .06, .042, .012, 0xe8e4da, s * .056, .17, .13); F.pup.push([box(h, .026, .034, .01, 0x1a120e, s * .056, .168, .135), s * .056]);
      F.lid.push(box(h, .066, .05, .012, skin, s * .056, .172, .138)); F.brow.push(box(h, .075, .018, .02, o.brow ?? 0x3a2618, s * .057, .212, .135));
      if (!o.masked) box(h, .03, .07, .06, skin, s * .125, .15, 0);
    }
    if (!o.masked) { box(h, .036, .07, .04, (skin & 0xfefefe) - 0x100c08, 0, .125, .142); F.mouth = box(h, .08, .014, .01, 0x6a3428, 0, .062, .13); box(h, .1, .02, .012, (skin & 0xfefefe) - 0x140e0a, 0, .034, .127); }
    P.look = (x, t, frown = 0, seed = 0) => { F.pup.forEach(([p, x0]) => p.position.x = x0 + x * .014); const b = (t + seed) % 2.7; F.lid.forEach((l) => l.visible = b < .11); F.brow.forEach((l, i) => { l.rotation.z = (i ? 1 : -1) * .35 * frown; l.position.y = .212 - .012 * frown; }); };
    P.look(0, 1); return P;
  }
  // Lock: long tunic with silver buttons, a radio, and the revolver under the flap at his left hip
  function lock(g, x = 0, z = 0) {
    const P = face(person(g, x, z, { kind: 'police' }), { skin: 0xd6a27c }), b = P.body, cloth = 0x1c2a4a;
    box(b, .43, .3, .27, 0x9fb0c8, 0, .12, 0); box(b, .44, .06, .29, 0x14110f, 0, .03, 0); box(b, .07, .06, .02, 0xc8ccd4, 0, .03, .15);
    P.cloth = [box(b, .45, .34, .3, cloth, 0, .42, 0), box(b, .46, .34, .04, cloth, 0, -.02, -.15)];
    const gun = G(b, .12, .03, .165); box(gun, .1, .17, .05, 0x5a3418, 0, -.05, 0); box(gun, .05, .11, .045, 0x8a5a30, .035, .075, .012).rotation.z = -.35; box(gun, .06, .05, .05, 0x3a3e46, -.015, .045, .01); box(gun, .02, .03, .03, 0x6a7078, -.035, .085, 0);
    P.flap = [-1, 1].map((s) => { const f = G(b, s * .228, .27, .2); box(f, .222, .5, .025, cloth, -s * .111, -.23, 0); if (s > 0) for (const y of [-.04, -.18, -.32]) box(f, .025, .025, .012, 0xd8dce4, -.2, y, .016); return f; });
    for (const y of [.36, .5]) P.cloth.push(box(b, .025, .025, .012, 0xd8dce4, 0, y, .155));
    const r = G(b, .15, .5, .165); box(r, .07, .11, .04, 0x14161a); box(r, .015, .12, .015, 0x14161a, .022, .1, 0); P.red = box(r, .016, .016, .012, basic({ color: 0xff3020, fog: false }), -.018, .035, .024);
    P.open = (k) => { P.flap[1].rotation.y = 1.9 * k; }; return P;
  }
  const mean = (g, x, z, i = 0) => face(person(g, x, z, { kind: 'gunman', top: [0x5a6040, 0x3c4a5a, 0x6a5038][i % 3], scarf: [0xa03a30, 0xd0c8b0, 0x3a3a3a][i % 3], skin: 0xb98258 }), { masked: true, skin: 0xb98258, brow: 0x15100d });
  const civ = (g, x, z, i) => face(person(g, x, z, { top: CIV[(i * 3 + 1) % 8], skin: [0xc9946c, 0xa87850, 0xe0b48c][i % 3], hair: [0x2a1d16, 0x50341e, 0x8a8078][(i * 2) % 3] }), { skin: [0xc9946c, 0xa87850, 0xe0b48c][i % 3] });
  const den = (k = 1) => { mood(0x140d09, 6, 20, 0xe0c8a8, 0x4a3628, .62 * k, 0xffd8a8, 1.15 * k, [5, 4, 5]); lamp.position.set(2.6, 2.6, .4); lamp.color.set(0xffc080); lamp.intensity = 14 * k; };
  const knees = (P, t = 0) => { pose(P, 'sit', t); for (const [l, q] of [[P.aL, 1], [P.aR, -1]]) { l[0].rotation.set(-1.1, 0, .12 * q); l[1].rotation.set(-.55, 0, -.35 * q); } P.head.rotation.x = .12; };
  const breathe = (P, t) => { P.body.position.y += .006 * Math.sin(t * 2.2); };

  // ---------------------------------------------------------------- the opening: three flashes of the raid
  SHOTS.hook1 = (c, t, s) => { SHOTS.hangfire(c, t + .4, { ...s, dur: 9, cut: 99 }); const P = c.P.root.position; hand(mix([P.x + 2.2, P.y + 3.6, 4.4], [P.x + 1.3, P.y + 2.9, 3.5], smooth(0, s.dur, t)), [P.x - .1, P.y - .5, .9], 56, t, 2.4); };
  SHOTS.hook1.cast = 'burn';
  face(casts.struggle.K, { skin: 0xd6a27c }); face(casts.struggle.L, { masked: true, skin: 0xb98258, brow: 0x15100d });
  SHOTS.hook2 = (c, t, s) => {
    SHOTS.struggle(c, t + .1, { dur: 9, beats: [0, 99, 99] }); c.S.root.visible = c.Q.root.visible = false; c.K.look(1, t + .5, 1); c.L.look(-1, t + .3, 1);
    lamp.position.set(-2, 1.4, 1.6); lamp.color.set(0xff8030); lamp.intensity = 26 + 7 * Math.sin(t * 19) * Math.sin(t * 7);
    const a = lerp(1.5, 1.12, smooth(0, s.dur, t)); hand([-.35 + 2.3 * Math.cos(a), 1.75, 2.3 * Math.sin(a)], [-.32, 1.4, 0], 38, t, 3.2);
  };
  SHOTS.hook2.cast = 'struggle';
  cast('den', 'room', (g) => {
    const L = lock(g), n = [[-2.3, -3.2], [-1.3, -3.35], [1.1, -3.3], [2.1, -3.2], [3.1, -3.35], [-3.4, -3.3]].map(([x, z], i) => civ(g, x, z, i)), A = mean(g, 0, 0, 0), B = mean(g, 0, 0, 1);
    const back = G(g, 0, 0, 3.4); box(back, 9, 3.6, .1, 0x7c6a40, 0, 1.8, 0); box(back, 9, .3, .12, 0x4a2e1c, 0, .15, -.03); box(back, 1.3, 2.5, .12, 0x3c2416, 1.3, 1.25, -.02); const plate = G(g); cyl(plate, .17, .12, .03, 10, 0xe8e4da); box(plate, .16, .06, .1, 0xb08040, -.02, .04, 0); cyl(plate, .04, .04, .04, 6, 0xc04030, .1, .04, .03);
    return { L, n, A, B, plate, back };
  });
  const scenes = (name, f) => { SHOTS[name] = (c, t, s) => {       // everyone reset, then the shot arranges who it needs
    den(); c.back.visible = false; c.plate.visible = c.A.root.visible = c.B.root.visible = false; c.L.root.visible = true; c.L.open(0); c.L.red.visible = false; c.n.forEach((P, i) => { P.root.visible = true; knees(P, t + i); P.head.rotation.x = .3; P.look(0, t, 0, i * .7); breathe(P, t + i); });
    return f(c, t, s); }; SHOTS[name].cast = 'den'; };
  const stand = (P, x, z, r, t) => { at(P, x, 0, z, r); pose(P, 'stand'); breathe(P, t); P.root.visible = true; };
  const sitL = (c, t, x = 0) => { at(c.L, x, 0, -3.05, 0); knees(c.L, t); breathe(c.L, t); };

  scenes('hook3', (c, t, s) => {
    sitL(c, t); den(.8); c.L.head.rotation.set(.1, .06 * Math.sin(t), 0); c.L.look(t > 1.5 && t < 2.5 ? 1 : t > 2.5 ? -.2 : 0, t + 1.2, .5);
    at(c.A, lerp(-3, 2.6, t / s.dur), 0, -1.35, Math.PI / 2); pose(c.A, 'walk', t * 6); c.A.root.visible = true;
    hand(mix([.35, 1, -.9], [.16, .98, -1.75], smooth(0, s.dur, t)), [0, .9, -3], 30, t, .5);
  });
  cast('title', 'room', () => ({})); SHOTS.title = () => { cam([0, 9, 0], [0, 20, 0]); return { black: 1 }; };

  // ---------------------------------------------------------------- the first morning
  const pave = (P, x, t, i) => { at(P, x, .06, 5 + (i % 2 ? .4 : -.35), Math.PI / 2); pose(P, 'run', t * 11 + i * 1.7); };
  cast('post', 'front', (g) => ({ L: lock(g), men: [0, 1, 2, 3, 4, 5].map((i) => mean(g, 0, 0, i)), hole: box(g, 1.3, 2.7, .06, basic({ color: 0x120c08 }), 0, 1.65, .16) }));
  SHOTS.post = (c, t, s) => {
    DAY(); wave(t); c.hole.visible = false; c.men.forEach((P) => P.root.visible = false); at(c.L, 1.35, .06, 3.7, .75); pose(c.L, 'stand'); breathe(c.L, t); c.L.open(0); c.L.red.visible = false;
    c.L.head.rotation.y = lerp(.3, -.35, smooth(1.2, 2.4, t)); c.L.look(lerp(.5, -.5, smooth(1, 1.5, t)), t, 0);
    hand(mix([3.2, 1.55, 6], [2.75, 1.6, 5.4], smooth(0, s.dur, t)), mix([1, 1.5, 3.7], [1.15, 1.58, 3.7], t / s.dur), 40, t, .8);
  };
  SHOTS.run = (c, t, s) => {
    DAY(); wave(t); c.hole.visible = false; c.L.root.visible = false; const d = -13 + t * 3.4;
    c.men.forEach((P, i) => { P.root.visible = true; pave(P, d - i * 1.05, t, i); P.look(0, t, 1, i); });
    hand([d + 2.5, .85, 5.9], [d - .6, 1.25, 4.9], 50, t * 2.2, 4);
  };
  SHOTS.radio = (c, t, s) => {
    DAY(); c.hole.visible = false; c.L.root.visible = true; c.L.open(0); const G0 = Math.max(0, s.grab ?? 2.6), k = smooth(G0, G0 + .35, t), sh = k * .07 * Math.sin(t * 34);
    at(c.L, 1.1 + sh, .06, 3.5 - .35 * k, .55 - .4 * k); pose(c.L, 'stand'); const u = smooth(.25, .7, t); rx(c.L.aL, -.75 * u, -2 * u); c.L.aL[0].rotation.z = -.15 * u; c.L.body.rotation.x = -.18 * k; c.L.red.visible = t > .75 && t % .3 < .18; c.L.head.rotation.y = -.5 * smooth(0, .4, t) + .3 * k; c.L.look(-1, t + .4, .8);
    c.men.forEach((P, i) => { P.root.visible = i < 3 && t > G0 - .8; const q = smooth(G0 - .8 + i * .12, G0 + .1 + i * .12, t); const e = [[.35, 3.75, 1.3], [1.85, 3.85, -1.9], [1.1, 2.75, 0]][i % 3]; at(P, lerp(e[0] - 3, e[0], q), .06, lerp(e[1] + .9, e[1], q), e[2]); pose(P, q < 1 ? 'run' : 'stand', t * 11 + i); if (q >= 1) { rx(P.aL, -1.6, -.3); rx(P.aR, -1.5, -.4); } P.look(0, t, 1, i); });
    hand(mix([2.05, 1.62, 5.5], [1.85, 1.6, 5.15], smooth(0, G0, t)), [1.12, 1.46, 3.5], 36, t * (1 + k * 3), .8 + 4 * k);
    return { black: smooth(s.dur - .16, s.dur - .06, t) };
  };
  SHOTS.run.cast = SHOTS.radio.cast = 'post';

  // ---------------------------------------------------------------- inside the room
  scenes('among', (c, t, s) => {
    sitL(c, t); c.L.look(0, t, .3); c.n.forEach((P) => { pose(P, 'sit', t); P.head.rotation.x = .28; }); pose(c.L, 'sit', t); c.L.head.rotation.x = .1;
    stand(c.A, 2.6, -.5, Math.PI + .7, t); stand(c.B, -2.9, -.9, Math.PI - .8, t);
    hand(mix([-3.5, 1.15, -1.3], [.5, 1.05, -1.15], smooth(0, s.dur, t)), mix([-2.9, .75, -3.3], [.02, .8, -3.05], smooth(0, s.dur, t)), 40, t, .7);
  });
  scenes('missed', (c, t, s) => {                                                                       // boots go past, close
    sitL(c, t); c.L.look(clamp((t - s.dur / 2) * 1.1, -1, 1), t + 1, .5); c.L.head.rotation.y = .3 * clamp((t - s.dur / 2) * .7, -1, 1);
    at(c.A, lerp(-1.9, 1.7, t / s.dur), 0, -1.55, Math.PI / 2); pose(c.A, 'walk', t * 5.5); c.A.root.visible = true;
    hand([.15, .42, .15], [0, .72, -3], 34, t, .6);
  });
  scenes('reveal', (c, t, s) => {
    stand(c.L, 0, -2.9, -.1, t); c.L.open(smooth(.35, 1.05, t) * (1 - smooth(s.dur - .7, s.dur - .3, t))); rx(c.L.aL, -.42, -.75); c.L.aL[0].rotation.z = .25;
    lamp.position.set(.9, 1.3, -1.5); lamp.intensity = 5; hand(mix([.42, 1.02, -1.7], [.3, .97, -1.98], smooth(0, s.dur, t)), [.11, .9, -2.75], 34, t, .4);
  });
  scenes('iffind', (c, t, s) => {                                                                       // his eyes drop to the coat, the gun comes up
    c.back.visible = true; c.L.root.visible = false; stand(c.B, 0, -.9, Math.PI, t); c.n.forEach((P) => P.root.visible = false); const k = smooth(.5, 1.2, t); c.B.body.rotation.x = .1; c.B.head.rotation.x = .16 * k; c.B.look(.3 * Math.sin(t * 1.4), t + 1, 1);
    rx(c.B.aL, -1.45 * k - .7 * (1 - k), -.35); rx(c.B.aR, lerp(-.35, -1.35, k), lerp(-1.2, -.5, k)); c.B.gun.position.set(-.08, lerp(.36, .56, k), lerp(.3, .5, k)); c.B.gun.rotation.y = -.12; lamp.position.set(-1.1, 1.8, -2.4); lamp.intensity = 7;
    hand(mix([.24, 1.5, -2.75], [.12, 1.52, -2.4], smooth(0, s.dur, t)), [-.02, 1.46, -.9], 44, t, .7);
  });
  const face2 = (c, t) => { stand(c.L, .1, -2.75, .1, t); stand(c.B, -.25, -1.35, Math.PI - .2, t); c.B.look(0, t, 1, 1); };
  scenes('coat', (c, t, s) => {
    face2(c, t); const j = Math.max(0, Math.sin(t * 5.5)) * smooth(.2, .6, t); rx(c.B.aL, -1.15 - .25 * j, -.5 + .2 * j); c.B.head.rotation.x = .06 * j; c.L.look(-.2, t, .4);
    hand(mix([-1.05, 1.85, .1], [-.8, 1.78, -.2], smooth(0, s.dur, t)), [.05, 1.42, -2.6], 38, t, 1);
  });
  scenes('no', (c, t, s) => { face2(c, t); c.B.root.visible = false; const q = smooth(.15, .4, t) * (1 - smooth(1.2, 1.5, t)); c.L.head.rotation.y = .22 * Math.sin((t - .15) * 9) * q; c.L.look(-.2, t + 2, .8); hand([-.12, 1.63, -1.72], [.09, 1.62, -2.75], 28, t, .4); });
  scenes('proud', (c, t, s) => {
    face2(c, t); c.B.root.visible = false; const k = smooth(.2, .8, t) * (1 - smooth(s.dur - .9, s.dur - .3, t)); rx(c.L.aL, -2.5 * k, -1.1 * k); c.L.aL[0].rotation.z = .1; c.L.body.rotation.x = -.04; c.L.look(-.2, t, .3);
    hand(mix([-.62, .95, -1.35], [-.45, .95, -1.55], smooth(0, s.dur, t)), [.08, 1.52, -2.75], 44, t, .5);
  });
  scenes('food', (c, t, s) => {
    sitL(c, t); at(c.A, -.95, 0, -2.35, 1.95); pose(c.A, 'crouch'); c.A.root.visible = true; c.A.gun.visible = true; const k = smooth(0, .8, t); rx(c.A.aL, -1.25, -.15); c.A.look(.2, t, .2); c.plate.visible = true; c.plate.position.set(lerp(-.7, -.32, k), .78, -2.45);
    const no = smooth(1.5, 1.8, t); c.L.head.rotation.y = -.35 + .5 * no + .13 * Math.sin(t * 9) * no * (1 - smooth(2.6, 2.9, t)); c.L.look(lerp(-.8, .4, no), t, .2);
    hand(mix([.75, 1.15, -.85], [.6, 1.1, -1], smooth(0, s.dur, t)), [-.25, .8, -2.8], 40, t, .7);
  });
  cast('escort', 'hall', (g) => ({ L: lock(g), A: mean(g, 0, 0, 0) }));
  const hallway = () => { mood(0x0e0b08, 3, 17, 0xc8b8a0, 0x3a3028, .75, 0xffe0b0, .8, [2, 5, 7]); lamp.position.set(0, 3, -4.5); lamp.color.set(0xffd090); lamp.intensity = 13; };
  const escort = (c, t) => { const z = -8 + t * 1.05; at(c.L, .1, 0, z, 0); pose(c.L, 'walk', t * 4.8); at(c.A, -.32, 0, z - 1.1, .15); pose(c.A, 'walk', t * 4.8 + 1); rx(c.A.aL, -1.4, -.3); rx(c.A.aR, -1.2, -.6); c.L.look(-.7, t, .5); c.A.look(.3, t, 1, 1); c.L.open(0); c.L.red.visible = false; return z; };
  SHOTS.escort = (c, t, s) => { hallway(); const z = escort(c, t); hand([.75, 1.6, z + 2.5], [-.05, 1.42, z - .3], 38, t, 1.2); };
  SHOTS.seen = (c, t, s) => { hallway(); const z = escort(c, t + 2.6); c.L.open(.25 + .75 * smooth(.2, .8, t)); lamp.position.set(.9, 1.5, z + 1); lamp.intensity = 5; hand(mix([.6, 1.08, z + 1.6], [.36, 1.02, z + 1.15], smooth(0, s.dur, t)), [.12, .92, z], 38, t, .8); };
  SHOTS.seen.cast = 'escort';
  scenes('hungry', (c, t, s) => {
    sitL(c, t); den(.75); for (const [l, q] of [[c.L.aL, 1], [c.L.aR, -1]]) { l[0].rotation.set(-.75, 0, .1 * q); l[1].rotation.set(-1.35, 0, -1.1 * q); } c.L.look(0, t + 1, .2); c.L.head.rotation.x = .2; c.plate.visible = true; c.plate.position.set(-.55, .03, -2.1);
    hand(mix([-.7, .5, -.45], [-.45, .62, -1], smooth(0, s.dur, t)), [-.02, .7, -3], 40, t, .4);
  });
  [2, 3, 4].forEach((d, i) => scenes('day' + d, (c, t, s) => {                                           // the same picture, a day later each time
    sitL(c, t); den([.95, .6, .42][i]); if (i === 1) lamp.color.set(0xff9050); if (i === 2) { lamp.color.set(0x7090d0); E.hemi.color.set(0x7088c0); }
    c.n.forEach((P, k) => { P.root.visible = k < [6, 5, 4][i]; P.head.rotation.x = .3 + .16 * i; }); c.L.head.rotation.set(.08 + .13 * i, [0, .2, -.15][i], [0, .06, .12][i]); c.L.look(0, t + 1.5 - i * .3, .2 * i);
    hand([0, .95, -.85 - .22 * i - .06 * t], [0, .82, -3.05], 38, t, .25); return { day: d };
  }));

  // ---------------------------------------------------------------- a cutaway: Lock on one side of the wall, the listeners on the other
  const W = SETS.split = G(scene); { const paper = 0x9a8250, brick = 0x6a3a2c;
    box(W, 6, .1, 5, 0x6a2a28, -3, -.05, 0); box(W, 6, .1, 5, 0x3a3630, 3, -.05, 0); box(W, 6, 3.4, .1, paper, -3.1, 1.7, -1.3); box(W, 6, .3, .12, 0x4a2e1c, -3.1, .15, -1.25); for (let i = 0; i < 9; i++) box(W, .07, 3.4, .02, 0x84703f, -.45 - i * .6, 1.7, -1.24);
    box(W, 6, 3.4, .1, 0x4a4c50, 3.1, 1.7, -1.3); box(W, .34, 3.4, 1.5, 0x8a7a5c, 0, 1.7, -.55); for (let y = 0; y < 17; y++) for (let k = 0; k < 2; k++) box(W, .15, .17, .03, brick + (y * 7 + k * 5) % 3 * 0x080402, -.08 + k * .16, .1 + y * .2, .2); }
  cast('wall', 'split', (g) => {
    const M = civ(g, 0, 0, 0), kit = G(g, 1.15, 0, -.15); box(M.head, .3, .03, .06, 0x15161a, 0, .34, 0); for (const s of [-1, 1]) cyl(M.head, .06, .06, .05, 8, 0x15161a, s * .145, .15, 0).rotation.z = Math.PI / 2;
    box(kit, .5, .3, .34, 0x4a5238, 0, .15, 0); for (const x of [-.12, .12]) cyl(kit, .08, .08, .03, 10, 0xc8ccc0, x, .32, 0); const led = box(kit, .04, .04, .02, basic({ color: 0x40ff60, fog: false }), .17, .22, .18);
    const wire = G(g); box(wire, .02, .02, .02, 0x15161a); box(wire, .75, .015, .015, 0x15161a, .52, .62, .05).rotation.z = -.5; cyl(wire, .03, .03, .12, 6, 0xb0b4b8, .16, .8, .05).rotation.z = Math.PI / 2;
    return { L: lock(g), M, led, men: [0, 1, 2].map(() => person(g, 0, 0, { kind: 'sas' })) };
  });
  SHOTS.wall = (c, t, s) => {
    const [A, B] = s.move, k = smooth(A, B, t); mood(0x0c0a0a, 5, 16, 0xc8b8a0, 0x30281f, lerp(.75, .5, k), 0xffd8a8, lerp(.9, .35, k), [-4, 4, 6]); lamp.position.set(lerp(-1.7, 1.5, k), 1.5, 1.1); lamp.color.set(k > .5 ? 0x80b0ff : 0xffb870); lamp.intensity = 6;
    at(c.L, -.52, 0, -.2, .2); c.L.red.visible = false; knees(c.L, t); breathe(c.L, t); c.L.head.rotation.set(.12, .2 * Math.sin(t * .7), -.05); c.L.look(Math.sin(t * .9), t, .3);
    at(c.M, 1.62, 0, -.15, -.75); knees(c.M, t); breathe(c.M, t); rx(c.M.aL, -2.1, -1.9); c.M.aL[0].rotation.z = .35; c.M.head.rotation.set(.05, .1, .1); c.M.look(-1, t, .5); c.led.visible = Math.sin(t * 9) + Math.sin(t * 5.3) > -.2;
    c.men.forEach((P, i) => { at(P, 2.45 + i * .62, 0, [-.75, -.3, -.8][i], -.5); pose(P, 'stand'); breathe(P, t + i); P.head.rotation.y = -.25 + .08 * Math.sin(t + i); });
    hand([lerp(-.75, 1.65, k), lerp(.95, 1.15, k), lerp(2.1, 2.75, k)], [lerp(-.55, 1.75, k), lerp(.72, .95, k), -.3], 40, t, .6);
    return { black: smooth(s.dur - .1, s.dur, t) };
  };
  E.kit = { ...E.kit, at, hand, face, lock, mean, civ, den, knees, breathe, scenes, stand, sitL, face2 };
}
