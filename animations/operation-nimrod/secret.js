// Shots for secret.json: the whole siege as one man's secret. Loads lock.js (faces, Lock, the revolver) and through it every other set.
import lockjs from './lock.js';
export default function (E) {
  lockjs(E);
  const { SETS, SHOTS, casts, cast, G, box, cyl, ball, person, pose, rx, basic, clamp, smooth, lerp, mix, cam, mood, lamp, flash, flashAt, scene, wave } = E;
  const { at, hand, face, lock, mean, civ, den, knees, breathe, scenes, stand, sitL, face2, aim, stroll, lie, fallK, muzzle, shots, fire, glow, mark, INSIDE, sas, torch, puffs } = E.kit;
  const M = (s, i, d = 1e9) => s.vo?.[i]?.[0] ?? d;
  const STEEL = 0x4a505a, WOOD = 0x6a3a1c;
  // a revolver, barrel along -y so it points where the forearm points
  const revolver = (p, k = 1) => { const g = G(p); g.scale.setScalar(k); box(g, .035, .15, .035, STEEL, 0, -.13, .02); box(g, .05, .1, .06, 0x3a3e46, 0, -.03, .015); const c = cyl(g, .034, .034, .065, 6, 0x5a606a, 0, -.03, .02); box(g, .012, .02, .02, 0x20242a, 0, -.2, .045); box(g, .04, .05, .13, WOOD, 0, .035, -.05).rotation.x = .35; box(g, .012, .05, .05, 0x2a2e34, 0, -.02, -.035); cyl(g, .012, .012, .01, 6, basic({ color: 0x050505 }), 0, -.206, .02); g.cylinder = c; return g; };
  const FIRE = (t, k = 1) => { mood(0x140806, 3, 14, 0xc89070, 0x3a2018, .62 * k, 0xff9050, .7 * k, [-4, 3, 3]); lamp.color.set(0xff7428); lamp.intensity = (17 + 4 * Math.sin(t * 17) * Math.sin(t * 6.1)) * k; };

  // ---------------------------------------------------------------- the four seconds
  cast('choice', 'room', (g) => {
    const L = lock(g), S = mean(g, 0, 0, 0), Q = [sas(g, 0, 0, true), sas(g, 0, 0, true)]; Q.forEach((P) => torch(P, 4)); const wall = G(g, 0, 0, -3.6); 
    const R = revolver(L.aR[1]); R.position.set(0, -.33, .02); return { L, S, Q, R, m: muzzle(Q[0]), pf: puffs(g, 14, [[-3, 3], [1.5, 3.2], [-3.4, 1]], .18), wall };
  });
  const over = (c, t, o = {}) => {                                             // Salim on his back, Lock kneeling over him with the revolver
    FIRE(t); lamp.position.set(-1.9, 1.1, .2); c.pf(t * .5); c.Q.forEach((P) => P.root.visible = false); c.m.visible = false; c.R.visible = o.gun !== false;
    at(c.S, 0, 0, 0, 0); pose(c.S, 'stand'); c.S.gun.visible = false; c.S.root.rotation.order = 'YXZ'; c.S.root.rotation.x = -1.5; c.S.root.position.y = .14; rx(c.S.aL, -.5, -1.2); rx(c.S.aR, -.3, -1.5); c.S.aL[0].rotation.z = .7; c.S.aR[0].rotation.z = -.7; c.S.head.rotation.x = -.05; c.S.look(-.8, t + .4, -1);
    at(c.L, .62, 0, -1.42, -Math.PI / 2); pose(c.L, 'crouch'); c.L.body.position.y = .53; c.L.body.rotation.x = .3 + .008 * Math.sin(t * 5); c.L.open(o.open ?? 1); c.L.red.visible = false; rx(c.L.aL, -.7, -.5); c.L.aL[0].rotation.z = 0; const sh = .012 * Math.sin(t * 23) * (o.shake ?? 1); rx(c.L.aR, -.95 + sh, -.12); c.L.aR[0].rotation.z = .1 + sh; c.L.head.rotation.set(.22, 0, 0); c.L.look(0, t + 1.5, 1);
  };
  const eyes = (c, t, k = 0) => hand(mix([-.32, .86, -1.36], [-.16, .94, -1.38], k), [.32, 1.2, -1.42], 34, t, .5);
  SHOTS.c_face = (c, t, s) => { over(c, t); hand(mix([-.62, .52, -1.02], [-.38, .62, -1.14], smooth(0, s.dur, t)), mix([.42, 1.02, -1.42], [.42, 1.1, -1.42], t / s.dur), 40, t, .8); };
  SHOTS.c_gun = (c, t, s) => { over(c, t); hand(mix([-.2, 1.15, .75], [-.12, .95, .35], smooth(0, s.dur, t)), mix([.18, .62, -1.45], [.14, .5, -1.5], t / s.dur), 44, t, .8); };
  SHOTS.c_salim = (c, t, s) => { over(c, t); c.S.look(-.9, t + .4, -1); hand(mix([-.1, 1.1, -1.3], [-.06, .95, -1.4], smooth(0, s.dur, t)), [.05, .26, -1.68], 38, t, .6); };
  SHOTS.four = (c, t, s) => {
    over(c, t, { shake: 1.6 }); const a = M(s, 1) - .15, b = M(s, 2) - .15, d = b + 1.15;
    if (t < a) eyes(c, t, t / a); else if (t < b) hand([-.02, .85, -1.42], [.03, .27, -1.67], 34, t, .6); else if (t < d) hand([-.3, .72, -1.02], [.14, .48, -1.66], 34, t, .5); else eyes(c, t, 1 + (t - d) * .3);
  };
  SHOTS.dont = (c, t, s) => { over(c, t, { shake: .4 }); const k = smooth(M(s, 0) + .9, M(s, 0) + 2, t); rx(c.L.aR, lerp(-.95, -1.5, k), lerp(-.12, -.9, k)); c.L.head.rotation.x = lerp(.22, .32, k); c.L.look(0, t + .6, lerp(1, .2, k)); hand(mix([-.95, .85, -.6], [-.7, .9, -.75], smooth(0, s.dur, t)), [.4, 1, -1.42], 42, t, .5); };
  SHOTS.comesopen = (c, t, s) => { const k = smooth(M(s, 1) - .1, M(s, 1) + .55, t); over(c, t, { open: k, gun: false }); rx(c.L.aR, -.7, -.3); c.L.aR[0].rotation.z = -.3; rx(c.L.aL, -1.35, -.4); lamp.position.set(-1.2, 1, -.6); hand(mix([-.6, .78, -.5], [-.32, .74, -.75], smooth(0, s.dur, t)), [.5, .66, -1.24], 36, t, .8); };
  SHOTS.sees = (c, t, s) => { over(c, t, { gun: false }); c.S.look(lerp(0, 1, smooth(.3, .6, t)), t + .5, -1.4); c.S.head.rotation.y = -.25 * smooth(.3, .7, t); hand(mix([-.12, 1.02, -1.35], [-.06, .86, -1.45], smooth(0, s.dur, t)), [.02, .27, -1.68], 38, t, .6); };
  SHOTS.burst = (c, t, s) => {                                                // the door, two torches, one man hauled clear; the shots are only light on his face
    const f = M(s, 1) + .55, k = smooth(1.3, 2.6, t); over(c, t, { shake: 0 }); lamp.position.set(-1.9, 1.1, .2);
    c.Q.forEach((P, i) => { P.root.visible = true; const d = clamp((t - .15 - i * .35) * 2.6, 0, 3.1); at(P, 4.4 - d - i * .25, 0, i ? -2.3 : -.55, -Math.PI / 2 + (i ? .15 : -.2)); aim(P, d < 3.1 ? d : 0, 0); });
    at(c.L, lerp(.72, 1.55, k), 0, lerp(-1.4, -2.25, k), -Math.PI / 2 + .5 * k); c.L.body.rotation.x = lerp(.3, -.1, k); if (k > .1) { rx(c.L.aR, -.6, -.5); c.L.aR[0].rotation.z = 0; }
    fire(c.Q[0], c.m, t, shots([[f, 3]]), 20); const on = [0, .085, .17].some((x) => t >= f + x && t < f + x + .06);
    if (t < M(s, 1) - .2) hand(mix([-2.5, 1.7, 1.5], [-2, 1.6, 1.1], t / s.dur), [.8, .85, -1.3], 50, t, 2.2);
    else { if (on) { flash.color.set(0xffd890); flash.position.set(.9, 1.3, -1.2); flash.intensity = 16; } c.L.head.rotation.set(t > f ? .25 : .05, t > f ? -.5 : 0, 0); c.L.look(-.4, t + 1, t > f ? 1.2 : .6); c.Q[1].root.visible = false; const h = c.L.root.position; hand([h.x - .85, 1.22, h.z + .75], [h.x - .02, 1.14, h.z], 34, t, .6); }
    return { black: smooth(s.dur - .35, s.dur - .05, t) };
  };
  SHOTS.tackle = (c, t, s) => {
    INSIDE(1); c.pf(t * .5); glow(t, -2.4, 1.6, .8, 20); c.Q.forEach((P) => P.root.visible = false); c.m.visible = c.R.visible = false; c.L.open(0); c.L.red.visible = false; const h = 1.25, k = clamp((t - h) / .7, 0, 1), f = k * k, sx = -.6 + Math.min(t, h) * .75 + f * 1.1;
    at(c.S, sx, 0, -.6, Math.PI / 2); c.S.root.rotation.order = 'YXZ'; aim(c.S, t < h ? t * .75 : 0, 0); c.S.gun.visible = t < h + .35; c.S.look(0, t, 1); c.S.root.rotation.x = 1.42 * f; c.S.root.position.y = .16 * f;
    const lx = t < h ? lerp(-5.2, sx - .42, t / h) : sx - .42 + .2 * f; at(c.L, lx, 0, -.6, Math.PI / 2); c.L.root.rotation.order = 'YXZ'; pose(c.L, 'run', Math.min(t, h + .12) * 13); c.L.body.rotation.x = .3; if (t > h - .3) { rx(c.L.aL, -1.6, -.5); rx(c.L.aR, -1.6, -.5); } c.L.look(0, t + 1, 1.2); c.L.root.rotation.x = 1.2 * f; c.L.root.position.y = .34 * f;
    const j = t > h ? Math.exp(-(t - h) * 4) * .09 * Math.sin(t * 60) : 0; if (t < h - .45) hand([lx + 2.1, 1.35, .75], [lx, 1.35, -.6], 40, t * 2, 3.5); else hand([sx + .35, 1.35 - .5 * f + j, 2.4 - .3 * smooth(h, s.dur, t)], [sx + .1 * f, 1.15 - .65 * f + j, -.6], 44, t, 1.6);
  };
  for (const n of ['c_gun', 'c_salim', 'four', 'dont', 'comesopen', 'sees', 'burst', 'tackle', 'c_face']) SHOTS[n].cast = 'choice';

  // ---------------------------------------------------------------- the beginning
  SHOTS.p_eyes = (c, t, s) => { SHOTS.post(c, t, s); c.L.head.rotation.y = -.28; c.L.look(lerp(.2, -1, smooth(M(s, 1) + .9, M(s, 1) + 1.2, t)), t + .5, .3 * smooth(M(s, 1), M(s, 1) + 1, t)); hand(mix([2.3, 1.62, 5.05], [2.02, 1.64, 4.72], smooth(0, s.dur, t)), [1.34, 1.66, 3.72], 28, t, .35); };
  SHOTS.p_eyes.cast = 'post';
  scenes('frisk', (c, t, s) => {
    const m = M(s, 1); stand(c.L, .1, -2.75, .1, t); for (const [l, q] of [[c.L.aL, 1], [c.L.aR, -1]]) { l[0].rotation.set(-2.5, 0, .5 * q); l[1].rotation.set(-.7, 0, -1.2 * q); } c.L.look(0, t, .8); c.L.head.rotation.y = .1;
    at(c.A, -.5, 0, -2.05, Math.PI - .7); pose(c.A, 'crouch'); c.A.root.visible = true; c.A.gun.visible = false; c.A.body.rotation.x = .1; const u = .5 + .5 * Math.sin(t * 3.2); rx(c.A.aL, lerp(-1.1, -1.75, u), -.25); rx(c.A.aR, lerp(-1.7, -1.05, u), -.3); c.A.head.rotation.x = -.3;
    stand(c.B, 1.5, -1.3, Math.PI + .7, t); c.B.look(0, t, 1);
    if (t < m - .1) hand(mix([1.1, 1.35, -.35], [.85, 1.3, -.6], t / m), [0, 1.12, -2.6], 44, t, 1.4); else { lamp.position.set(1, 1.3, -1.4); lamp.intensity = 6; hand(mix([.75, .98, -1.75], [.52, .95, -1.98], smooth(m, s.dur, t)), [.2, .86, -2.65], 34, t, .5); }
  });
  scenes('hide', (c, t, s) => { sitL(c, t); for (const [l, q] of [[c.L.aL, 1], [c.L.aR, -1]]) { l[0].rotation.set(-.75, 0, .1 * q); l[1].rotation.set(-1.35, 0, -1.1 * q); } const m = M(s, 1); c.L.look(t < m ? 0 : t < m + 1 ? -1 : 1, t + .7, .7); c.L.head.rotation.set(.16, t < m ? 0 : t < m + 1 ? -.22 : .22, 0); hand(mix([.5, .95, -1.1], [.28, .95, -1.6], smooth(0, s.dur, t)), [0, .88, -3], 34, t, .5); });
  scenes('flap', (c, t, s) => { const m = M(s, 1); stand(c.L, 0, -2.9, -.1, t); const k = smooth(m - .3, m + 1.1, t); c.L.open(.95 * (1 - k)); rx(c.L.aL, lerp(-.42, -.5, k), lerp(-.75, -1.05, k)); c.L.aL[0].rotation.z = lerp(.25, -.1, k); lamp.position.set(.9, 1.3, -1.5); lamp.intensity = 5 * (1 - .45 * k); hand(mix([.34, 1, -1.95], [.4, 1.02, -1.75], smooth(0, s.dur, t)), [.11, .9, -2.75], 34, t, .4); });

  scenes('avatar', (c, t, s) => {                                              // the channel picture: a gas mask in a blazing doorway
    const g = c.L.root.parent;
    if (!c.av) {
      const w = G(g, 0, 1.6, -3.2); box(w, 6, 5, .02, basic({ color: 0x140a08, fog: false }), 0, 0, -.1); box(w, 1.5, 3.4, .02, basic({ color: 0xff7a1a, fog: false }), 0, 0, 0); box(w, .95, 3.4, .02, basic({ color: 0xffc04a, fog: false }), 0, 0, .03);
      c.av = sas(g, 0, 0, true);
    }
    for (const P of [c.L, c.A, c.B, c.back, ...c.n]) if (P) (P.root || P).visible = false;
    at(c.av, 0, 0, -2.3, -.22); aim(c.av, 0, 0); lamp.position.set(-.9, 2.3, -.9); lamp.intensity = 7; hand([0, 1.62, -.75], [0, 1.6, -2.3], 40, 0, 0);
  });
  const jack = () => {                                                         // a Union Jack, drawn flat
    const v = document.createElement('canvas'); v.width = 600; v.height = 360; const x = v.getContext('2d'), L = (w, k, ...p) => { x.lineWidth = w; x.strokeStyle = k; for (const [q, r, u, z] of p) { x.beginPath(); x.moveTo(q, r); x.lineTo(u, z); x.stroke(); } };
    x.fillStyle = '#0a2a80'; x.fillRect(0, 0, 600, 360); L(74, '#ffffff', [0, 0, 600, 360], [0, 360, 600, 0]);
    for (const [q, r, dx, dy] of [[0, 0, -10, 12], [600, 360, 10, -12], [0, 360, 10, 12], [600, 0, -10, -12]]) L(24, '#d01028', [q + dx, r + dy, 300 + dx, 180 + dy]);
    L(120, '#ffffff', [300, 0, 300, 360], [0, 180, 600, 180]); L(72, '#d01028', [300, 0, 300, 360], [0, 180, 600, 180]);
    const t = new E.THREE.CanvasTexture(v); t.colorSpace = E.THREE.SRGBColorSpace; return t;
  };
  scenes('thumb', (c, t, s) => {                                               // the YouTube thumbnail: the gunman watching, the open coat, the SAS at the window
    const g = c.L.root.parent;
    if (!c.th) {
      const w = G(g, 1.02, 1.62, -3.36), sky = box(w, 1.15, 1.9, .02, basic({ color: 0xff9a3c, fog: false })), S = sas(g, 0, 0, true);
      for (const q of [-.6, .6]) box(w, .09, 2, .1, 0xe8dcc0, q, 0, .03); for (const q of [-.98, .98]) box(w, 1.28, .09, .1, 0xe8dcc0, 0, q, .03);
      const f = new E.THREE.Mesh(new E.THREE.PlaneGeometry(1.5, .9, 12, 1), new E.THREE.MeshBasicMaterial({ map: jack(), fog: false })); f.position.set(-.82, 2.02, -3.3); g.add(f); const P = f.geometry.attributes.position; for (let i = 0; i < P.count; i++) P.setZ(i, .05 * Math.sin(P.getX(i) * 7));
      const rope = box(g, .03, 2, .03, 0xd8c8a0, 1.02, 2.9, -3.05); c.th = { S, rope };
    }
    stand(c.L, .1, -2.05, -.05, t); c.L.open(1); c.L.look(-.9, .6, -1.3); c.L.head.rotation.set(.02, -.12, 0); rx(c.L.aL, -.42, -.75); c.L.aL[0].rotation.z = .12; c.n.forEach((P) => P.root.visible = false);
    stand(c.A, -.82, -2.75, .35, t); c.A.look(.7, .5, 1.4); c.A.head.rotation.y = .3;
    const S = c.th.S; at(S, 1.02, .52, -2.95, -.35); aim(S, 0, 0); S.aL[0].rotation.z = 0; for (const l of [S.lL, S.lR]) if (l) rx(l, -.9, 1.2);
    lamp.position.set(.6, 2.1, -.4); lamp.intensity = 12; E.hemi.intensity *= 1.35; hand([.05, 1.32, -.12], [.05, 1.36, -2.4], 40, 0, 0);
  });
  // ---------------------------------------------------------------- "take it off"
  const HOT = (k = 1) => { den(1.12 * k); lamp.color.set(0xffa850); };
  scenes('hot', (c, t, s) => { sitL(c, t); HOT(); c.L.look(0, t, .2); c.n.forEach((P, i) => { P.head.rotation.x = .2; if (i % 2 === 0) { rx(P.aR, -1.7 + .1 * Math.sin(t * 8 + i), -1.5 + .3 * Math.sin(t * 8 + i)); } }); const k = smooth(.2, s.dur - .3, t); hand([lerp(3.4, .35, k), 1.02, -1.35 - .15 * k], [lerp(2.7, .02, k), .84, -3.15], 38, t, .5); });
  scenes('eyesdown', (c, t, s) => { HOT(); c.back.visible = true; c.L.root.visible = false; c.n.forEach((P) => P.root.visible = false); const m = M(s, 1); at(c.B, 0, 0, lerp(-.1, -.9, smooth(0, .9, t)), Math.PI); t < .9 ? pose(c.B, 'walk', t * 6) : pose(c.B, 'stand'); c.B.root.visible = true; const k = smooth(m, m + .5, t); c.B.head.rotation.x = .02 + .34 * k; c.B.look(.12 * Math.sin(t), t + .8, .4 + .8 * k); lamp.position.set(-1.1, 1.8, -2.4); lamp.intensity = 7; hand(mix([.14, 1.5, -2.5], [.08, 1.5, -2.05], smooth(0, s.dur, t)), [0, 1.55, -.9], 34, t, .5); });
  scenes('heads', (c, t, s) => { HOT(.85); c.L.root.visible = false; c.n.forEach((P, i) => { const k = smooth(.25 + i * .13, .6 + i * .13, t); P.head.rotation.x = lerp(.34, .02, k); P.head.rotation.y = -.75 * k * Math.sign(P.root.position.x); P.look(-.6 * k * Math.sign(P.root.position.x), t, -.7 * k, i * .7); }); hand(mix([1.9, .98, -1.35], [2.05, .98, -1.55], smooth(0, s.dur, t)), [2.1, .84, -3.2], 42, t, .3); });
  scenes('stare', (c, t, s) => {
    face2(c, t); HOT(.9); const a = M(s, 1) - .2, b = M(s, 2) - .2; c.B.look(0, t + .3, 1.3); c.L.look(0, .6, .5);
    if (t < a) hand(mix([1.5, 1.55, -1.95], [1.25, 1.55, -1.98], t / a), [-.08, 1.55, -2.05], 38, t, .4);
    else if (t < b) { c.back.visible = true; c.L.root.visible = false; hand(mix([.0, 1.62, -2.1], [-.05, 1.63, -1.98], (t - a) / (b - a)), [-.25, 1.65, -1.35], 27, t, .3); }
    else { c.B.root.visible = false; hand(mix([-.06, 1.63, -2], [-.02, 1.64, -2.12], smooth(b, s.dur, t)), [.1, 1.66, -2.75], 27, t, .3); }
  });
  scenes('walkoff', (c, t, s) => { face2(c, t); HOT(.9); const k = smooth(.1, .6, t), d = Math.max(0, t - .5) * 1.2; at(c.B, -.25 - d, 0, -1.35 + .25 * d, Math.PI - .2 + k * 1.3 + .2 * k); if (d) pose(c.B, 'walk', d * 5.5); const o = smooth(1.6, 2.6, t); c.L.look(lerp(0, -.9, k) * (1 - o), t + .9, .5 * (1 - o)); c.L.body.position.y -= .03 * o; c.L.head.rotation.x = .28 * o; hand(mix([.75, 1.6, -.9], [.5, 1.58, -1.35], smooth(0, s.dur, t)), [0, 1.5, -2.6], 38, t, .5); });

  // ---------------------------------------------------------------- the plate
  scenes('push', (c, t, s) => { sitL(c, t); const m = M(s, 1), k = smooth(m + .1, m + .9, t); c.plate.visible = true; c.plate.position.set(lerp(.02, .5, k), .03, lerp(-2.1, -1.75, k)); c.L.look(0, t, .3 * (1 - k)); c.L.head.rotation.x = lerp(.5, .15, k); rx(c.L.aR, lerp(-.9, -1.05, k), lerp(-.6, -.1, k)); c.L.aR[0].rotation.z = .25 * k; hand(mix([-.55, .62, -.75], [-.4, .56, -.95], smooth(0, s.dur, t)), [.05, .42, -2.6], 42, t, .4); });
  scenes('brave', (c, t, s) => { sitL(c, t); const m = M(s, 1), k = smooth(m - .2, m + .5, t); c.L.look(lerp(.1, .5 * Math.sin(t * 2.6), k), t + 1.2, lerp(.1, -1.2, k)); c.L.head.rotation.set(.04 + .06 * k, .05 * Math.sin(t * .8), 0); c.L.body.position.y += .003 * Math.sin(t * 31) * k; hand(mix([.35, .9, -1.6], [.12, .92, -2.25], smooth(0, s.dur, t)), [0, .92, -3], 32, t, .35); });
  scenes('dark1', (c, t, s) => { sitL(c, t); den(.5); lamp.color.set(0x7090d0); E.hemi.color.set(0x7088c0); c.L.look(0, t + 1.6, -.4); c.L.head.rotation.x = .1; hand([.05, .95 + .06 * t, -1.35 + .32 * t], [0, .78, -3.05], 40, t, .25); return { day: 1, black: smooth(s.dur - .5, s.dur, t) }; });

  // ---------------------------------------------------------------- Salim and the telephone
  cast('tel', 'room', (g) => {
    const S = mean(g, 0, 0, 0), tb = G(g, 1.1, 0, -1.5); box(tb, .9, .06, .6, 0x4a2e1c, 0, .8, 0); for (const x of [-.4, .4]) for (const z of [-.25, .25]) box(tb, .06, .8, .06, 0x3c2416, x, .4, z);
    const ph = G(tb, 0, .83, 0); box(ph, .26, .1, .24, 0x8a2a20, 0, .05, 0); box(ph, .2, .06, .14, 0x9a3226, 0, .12, -.03); const dial = cyl(ph, .07, .07, .015, 10, 0xe8e0c8, 0, .11, .08); dial.rotation.x = .6; for (const x of [-.09, .09]) box(ph, .03, .04, .05, 0x5a1a14, x, .16, -.04);
    const mk = (p) => { const h = G(p); box(h, .3, .035, .045, 0x7a241a); for (const x of [-.13, .13]) box(h, .065, .055, .065, 0x7a241a, x, -.035, 0); return h; }; const h0 = mk(ph); h0.position.set(0, .21, -.04); const h1 = mk(S.aR[1]); h1.position.set(.02, -.32, .07); h1.rotation.set(0, 0, 1.35);
    const back = G(g, 0, 0, -3); box(back, 14, 3.6, .1, 0x7c6a40, 0, 1.8, -.7); return { S, ph, h0, h1, tb };
  });
  const TEL = (k = 1) => { mood(0x120c08, 4, 16, 0xd8c0a0, 0x40301f, .6 * k, 0xffd8a8, .8 * k, [4, 4, 5]); lamp.position.set(1.2, 2.3, -.1); lamp.color.set(0xffb870); lamp.intensity = 11 * k; };
  const phone = (c, t, on = true) => { at(c.S, .75, 0, -1.55, .35); pose(c.S, 'stand'); breathe(c.S, t); c.S.gun.visible = true; c.h0.visible = !on; c.h1.visible = on; if (on) { rx(c.S.aR, -1.05, -2.2); c.S.aR[0].rotation.z = -.25; } };
  SHOTS.ring = (c, t, s) => { TEL(.9); phone(c, t, false); c.S.root.visible = false; const r = (t % 2.4) < 1.05 ? .008 * Math.sin(t * 90) : 0; c.h0.position.x = r; c.h0.position.y = .21 + Math.abs(r); hand(mix([1.45, 1.25, -.4], [1.3, 1.12, -.75], smooth(0, s.dur, t)), [1.1, .95, -1.5], 34, t, .4); };
  SHOTS.salim = (c, t, s) => { TEL(); c.S.root.visible = true; const k = smooth(.3, .8, t); phone(c, t, k > .5); if (k <= .5) rx(c.S.aR, -1.2, -.3); c.S.look(.2 * Math.sin(t * .9), t, .6); c.S.head.rotation.y = .1 * Math.sin(t * .7); hand(mix([1.9, 1.5, .5], [1.4, 1.58, -.3], smooth(0, s.dur, t)), [.8, 1.48, -1.5], 38, t, .6); };
  const talk = (a, b, k0) => (c, t, s) => { TEL(k0); c.S.root.visible = true; phone(c, t); const j = Math.max(0, Math.sin(t * 6)); c.S.head.rotation.set(.05 * j, .12 * Math.sin(t * 1.1), 0); c.S.look(.3 * Math.sin(t * 1.3), t + .6, 1.2); rx(c.S.aL, -1.2 - .3 * j, -.7); hand(mix(a, b, smooth(0, s.dur, t)), [.78, 1.63, -1.5], 30, t, .6); };
  SHOTS.demand = talk([1.35, 1.6, -.35], [1.15, 1.63, -.62], .85); SHOTS.done = talk([1.1, 1.42, -.35], [.98, 1.5, -.72], .6);
  SHOTS.call = (c, t, s) => { TEL(.8); c.S.root.visible = true; phone(c, t); c.S.look(-.3, t, .3); hand(mix([2.4, .75, .9], [2, .7, .5], smooth(0, s.dur, t)), [.9, 1.45, -1.6], 48, t, .5); };
  SHOTS.lookup = (c, t, s) => { TEL(.7); c.S.root.visible = true; phone(c, t); c.S.look(-.2, t + .8, .4); const m = M(s, 1), k = smooth(m + .3, s.dur - .1, t); hand([1.1, lerp(1.6, 1.35, k), -.55], [.8, lerp(1.62, 5.2, k), -1.5], lerp(32, 50, k), t, .5); return { black: smooth(s.dur - .5, s.dur - .05, t) }; };
  SHOTS.stops = (c, t, s) => { TEL(.75); c.S.root.visible = true; phone(c, t); const k = smooth(M(s, 0) + .8, M(s, 0) + 1.2, t), q = smooth(M(s, 1), M(s, 1) + .5, t); rx(c.S.aR, lerp(-1.05, -.8, q), lerp(-2.2, -1.5, q)); c.S.look(lerp(.3, -1, k), .5, lerp(.4, 1.2, k)); c.S.head.rotation.y = -.55 * q; hand(mix([1.15, 1.6, -.45], [1.02, 1.62, -.72], smooth(0, s.dur, t)), [.78, 1.63, -1.5], 30, t, .3); };
  SHOTS.gunup = (c, t, s) => { TEL(.85); c.S.root.visible = true; const a = M(s, 0) + 1.1, b = M(s, 1), d0 = M(s, 2), d = Math.max(0, t - d0 + .1) * 1; phone(c, t, t < a); if (t < a) c.S.gun.visible = false; else if (t < b + .3) { rx(c.S.aR, -.9, -.4); c.S.gun.visible = false; } else c.S.gun.visible = true; if (t > b + .5) aim(c.S, d, 0); c.S.root.position.x = .75 - d * .55; c.S.root.position.z = -1.55 + d * .8; c.S.root.rotation.y = lerp(.35, -.6, smooth(d0 - .4, d0 + .3, t)); c.S.look(-.3, t + .3, 1.2); hand(mix([-.6, 1.3, 1.5], [-.9, 1.35, 1.9], smooth(d0, s.dur, t)), [c.S.root.position.x + .1, 1.3, c.S.root.position.z], 40, t, .8); };
  for (const n of ['ring', 'salim', 'demand', 'done', 'call', 'lookup', 'stops', 'gunup']) SHOTS[n].cast = 'tel';

  // ---------------------------------------------------------------- the wall
  cast('dw', 'split', (g) => {
    const D = civ(g, 0, 0, 1), dr = G(g); box(dr, .22, .1, .09, 0x3a6a52, .1, 0, 0); box(dr, .06, .16, .07, 0x2a2e30, .16, -.12, 0); cyl(dr, .035, .025, .08, 7, 0x8a8f98, -.05, 0, 0).rotation.z = Math.PI / 2; const bit = box(dr, .3, .014, .014, 0xc0c4ca, -.23, 0, 0);
    const dust = [...Array(10)].map(() => box(g, .025, .025, .025, 0xb06a50)); const hole = box(g, .02, .06, .06, basic({ color: 0x140a08 }), .18, .98, 0), S = mean(g, 0, 0, 0), kit = G(g, 1.75, 0, .35); box(kit, .5, .3, .34, 0x4a5238, 0, .15, 0); const led = box(kit, .04, .04, .02, basic({ color: 0x40ff60, fog: false }), .1, .22, .18);
    return { L: lock(g), D, dr, bit, dust, hole, S, led, men: [0, 1, 2].map(() => person(g, 0, 0, { kind: 'sas' })) };
  });
  const DW = (c, t, k, run = true) => {                                        // k: 0 in the embassy, 1 next door
    mood(0x0c0a0a, 5, 16, 0xc8b8a0, 0x30281f, lerp(.75, .5, k), 0xffd8a8, lerp(.9, .35, k), [-4, 4, 6]); lamp.position.set(lerp(-1.7, 1.3, k), 1.7, 1.2); lamp.color.set(k > .5 ? 0x90b8ff : 0xffb870); lamp.intensity = 6;
    at(c.L, -.52, 0, -.2, .2); c.L.root.visible = true; c.L.open(0); c.L.red.visible = false; knees(c.L, t); breathe(c.L, t); c.L.head.rotation.set(.12, .15 * Math.sin(t * .7), -.05); c.L.look(Math.sin(t * .9), t, .3); c.S.root.visible = false; c.led.visible = Math.sin(t * 9) > -.2;
    at(c.D, .98, 0, .02, -Math.PI / 2); pose(c.D, 'crouch'); c.D.body.rotation.x = .16; breathe(c.D, t); rx(c.D.aL, -1.15, -.35); rx(c.D.aR, -1.15, -.35); c.D.aL[0].rotation.z = -.35; c.D.aR[0].rotation.z = .35; c.D.head.rotation.x = .02; c.D.look(0, t + .3, .9); const j = run ? .004 * Math.sin(t * 70) : 0; c.dr.position.set(.5 + j, .98 + j, .02); c.bit.rotation.x = run ? t * 14 : 0;
    c.dust.forEach((q, i) => { const u = (t * 1.3 + i / 10) % 1; q.visible = run; q.position.set(.22 + .08 * u + .02 * Math.sin(i * 9), .96 - .85 * u * u, .03 * Math.sin(i * 5)); });
    c.men.forEach((P, i) => { at(P, 2.35 + i * .62, 0, [-.75, -.35, -.8][i], -.5); pose(P, 'stand'); breathe(P, t + i); P.head.rotation.y = -.25 + .08 * Math.sin(t + i); });
  };
  SHOTS.wall = (c, t, s) => { const k = smooth(s.move[0], s.move[1], t); DW(c, t, k); hand([lerp(-1.25, 1.2, k), lerp(.95, 1.1, k), lerp(1.8, 2.5, k)], [lerp(-.85, 1.15, k), lerp(.72, .98, k), -.1], 40, t, .6); };
  SHOTS.drill = (c, t, s) => { DW(c, t, 1); lamp.position.set(.9, 1.35, 1); lamp.intensity = 3.5; hand(mix([.75, 1.12, 1.25], [.62, 1.06, 1], smooth(0, s.dur, t)), mix([.72, 1.05, 0], [.5, 1, 0], t / s.dur), 36, t, .4); };
  SHOTS.slip = (c, t, s) => { const h = s.slip, k = clamp((t - h) / .09, 0, 1), q = smooth(h + .5, h + .9, t); DW(c, Math.min(t, h + .1), 1, t < h); c.dr.position.x -= .13 * k; c.dr.position.y -= .06 * k; c.dr.rotation.z = .5 * k; if (k) { c.D.root.position.x -= .07; c.D.look(0, .5, -1.5); c.D.head.rotation.y = .5 * q; } lamp.position.set(.9, 1.35, 1); lamp.intensity = 3.5; const j = t > h ? .05 * Math.exp(-(t - h) * 9) * Math.sin(t * 80) : 0; hand([.55, 1.1 + j, 1.15 - .1 * q], [.72, 1.03 + j, 0], 38, t, .3); };
  SHOTS.ear = (c, t, s) => { DW(c, t, .5, false); c.L.root.visible = false; const d = Math.min(1, t / 1.7), k = smooth(M(s, 1), M(s, 1) + .7, t); at(c.S, lerp(-2.2, -.62, d) + .16 * k, 0, .1, Math.PI / 2 - .55 * k); d < 1 ? pose(c.S, 'walk', t * 6) : pose(c.S, 'stand'); c.S.root.visible = true; if (d >= 1) { rx(c.S.aL, -1.5 * k - .75 * (1 - k), -.5); c.S.body.rotation.z = -.12 * k; } c.S.head.rotation.set(0, .75 * k, -.16 * k); c.S.look(-.8 * k, t + 1, 1); at(c.D, .72, 0, .1, -Math.PI / 2 + .5); pose(c.D, 'stand'); c.D.aL[0].rotation.x = -.3; rx(c.D.aR, -1.3, -1.4); c.D.look(.5, .5, -1.4); c.D.head.rotation.y = .3; c.dr.visible = false; lamp.position.set(-1, 1.9, 1.3); hand(mix([-.6, 1.55, 2.6], [.02, 1.55, 1.9], smooth(0, s.dur, t)), mix([-.8, 1.4, 0], [.04, 1.5, 0], smooth(0, s.dur * .8, t)), 38, t, .4); };
  for (const n of ['wall', 'drill', 'slip', 'ear']) { const f = SHOTS[n]; SHOTS[n] = (c, t, s) => { c.dr.visible = true; c.dr.rotation.z = 0; return f(c, t, s); }; SHOTS[n].cast = 'dw'; }

  const loom = (c, t) => { sitL(c, t); den(.85); at(c.A, -.35, 0, -1.75, Math.PI - .25); pose(c.A, 'stand'); breathe(c.A, t); c.A.root.visible = true; };
  scenes('asks', (c, t, s) => { loom(c, t); c.back.visible = true; c.L.root.visible = false; c.n.forEach((P) => P.root.visible = false); const k = smooth(M(s, 0), M(s, 0) + .7, t); c.A.root.rotation.y = lerp(Math.PI + 1.3, Math.PI - .25, k); c.A.body.rotation.x = .16 * smooth(M(s, 1) - .3, M(s, 1) + .6, t); c.A.head.rotation.x = .16; c.A.look(.1, t + .8, 1.3); lamp.position.set(.9, 1.4, -2.9); lamp.intensity = 6; hand(mix([.1, .98, -3.1], [-.05, 1.08, -2.75], smooth(0, s.dur, t)), [-.33, 1.52, -1.8], 42, t, .5); });
  scenes('dilemma', (c, t, s) => { loom(c, t); c.A.root.visible = false; c.L.look(M(s, 1) - .2 < t ? .12 * Math.sin(t * 7) : 0, t + 1.1, -.8); c.L.head.rotation.set(-.12, -.1, 0); c.L.body.position.y += .002 * Math.sin(t * 29); hand([lerp(-.32, -.1, t / s.dur), 1.02, lerp(-1.5, -2.38, smooth(0, s.dur, t))], [0, .93, -3], 32, t, .3); });
  scenes('mice', (c, t, s) => { loom(c, t); c.A.root.visible = false; const m = M(s, 1); c.L.look(-.15, m + .4 < t ? 1 : .5, .1); c.L.head.rotation.set(-.14, -.1, 0); if (t < m - .25) hand([-.08, .99, -2.45], [0, .965, -3], 26, t, .25); else { c.A.root.visible = true; hand([.95, 1.3, -1.2], [-.02, .98, -2.95], 38, t, .3); } });
  scenes('believes', (c, t, s) => { loom(c, t); c.back.visible = true; c.L.root.visible = false; c.n.forEach((P) => P.root.visible = false); const a = M(s, 1), b = M(s, 2), k = smooth(.1, .5, t) * (1 - smooth(a, a + .4, t)), q = smooth(b + .3, b + 1.1, t), d = Math.max(0, t - b - 1) * 1.1; c.A.head.rotation.set(.14 * (1 - q), .7 * k, 0); c.A.look(.8 * k, t + .9, lerp(1.3, .1, q)); c.A.root.rotation.y = Math.PI - .25 + 2.4 * q; if (d) { pose(c.A, 'walk', d * 5.5); c.A.root.position.z = -1.75 + d * .85; c.A.root.position.x = -.35 + .5 * d; } lamp.position.set(.9, 1.6, -2.9); lamp.intensity = 6; hand([-.02, 1.22, -2.85], [-.33, 1.56, -1.8], 38, t, .4); });

  // ---------------------------------------------------------------- hope, then the clock
  SHOTS.leaving = (c, t, s) => { SHOTS.release(c, t + 1.6, { ...s, dur: s.dur + 3 }); const z = c.out.root.position.z; hand(mix([2.2, 1.6, z + 3.4], [1.5, 1.6, z + 2.8], t / s.dur), [0, 1.35, z], 38, t, 1); };
  SHOTS.leaving.cast = 'release';
  scenes('hope', (c, t, s) => { sitL(c, t); den(1.15); lamp.position.set(1.8, 2, -1); lamp.color.set(0xffdca0); c.n.forEach((P) => { P.head.rotation.x = .05; }); const k = smooth(.6, 1.6, t); c.L.head.rotation.set(lerp(.2, -.1, k), lerp(-.1, .25, k), 0); c.L.look(.4 * k, t + .6, -.3 * k); hand(mix([.75, .98, -1.35], [.5, .98, -1.75], smooth(0, s.dur, t)), [0, .9, -3], 34, t, .35); });
  scenes('wrong', (c, t, s) => { sitL(c, t); den(.32); lamp.color.set(0x6080c0); E.hemi.color.set(0x6078b0); c.L.head.rotation.set(.12, 0, 0); c.L.look(0, .6, .5); hand([.02, .95, -2.1], [0, .92, -3], 32, t, .2); return { black: smooth(s.dur - .7, s.dur - .1, t) }; });
  const K = SETS.clk = G(scene); box(K, 12, 8, .1, 0x7c6a40, 0, 1.6, -.1); for (let i = -9; i < 10; i++) box(K, .05, 8, .02, 0x6a5a34, i * .6, 1.6, -.04);
  cast('clock', 'clk', (g) => { cyl(g, .62, .62, .1, 20, 0x3c2416, 0, 1.6, 0).rotation.x = Math.PI / 2; cyl(g, .54, .54, .11, 20, 0xe4dcc4, 0, 1.6, .005).rotation.x = Math.PI / 2; for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6, b = box(g, .035, i % 3 ? .07 : .13, .02, 0x1a1410, .45 * Math.sin(a), 1.6 + .45 * Math.cos(a), .07); b.rotation.z = -a; } const arm = (w, l, z, k) => { const h = G(g, 0, 1.6, z); box(h, w, l, .015, k, 0, l / 2 - .05, 0); return h; }; const H = arm(.05, .33, .08, 0x1a1410), N = arm(.035, .46, .095, 0x1a1410), S = arm(.014, .5, .11, 0xb02a20); cyl(g, .035, .035, .03, 8, 0x1a1410, 0, 1.6, .11).rotation.x = Math.PI / 2; return { H, N, S }; });
  SHOTS.clock = (c, t, s) => { const m = [0, 1, 2].reduce((a, i) => a + 15 * smooth(M(s, i) - .45, M(s, i) - .02, t), 0); mood(0x0c0806, 4, 12, 0xd8c0a0, 0x3a2c1c, .7, 0xffc890, .7, [-3, 5, 4]); lamp.position.set(.9, 2.4, 1.4); lamp.color.set(0xffb060); lamp.intensity = 5; c.N.rotation.z = -m / 60 * Math.PI * 2; c.H.rotation.z = -(1 + m / 60) / 12 * Math.PI * 2; const q = Math.floor(t * 2) / 2; c.S.rotation.z = -(q / 60 + .1) * Math.PI * 2; const z = t < M(s, 1) - .5 ? 2.3 : t < M(s, 2) - .5 ? 1.75 : 1.3; hand([.14, 1.55, z - .06 * (t % 3)], [0, 1.6, 0], 38, t, .25); return { black: smooth(s.dur - .15, s.dur - .02, t) }; };
  scenes('threeshots', (c, t, s) => { sitL(c, t); den(.7); const n = [.5, 1.4, 2.3].reduce((a, x) => a + (t > x ? Math.exp(-(t - x) * 5) : 0), 0); c.n.forEach((P, i) => { P.head.rotation.x = .3 + .4 * n; P.body.rotation.x += .16 * n; P.look(0, t, -1, i); }); c.L.body.rotation.x += .1 * n; c.L.head.rotation.set(-.05 + .2 * n, .35 * smooth(.5, .7, t), 0); c.L.look(.7, t + 2, -1.3); hand(mix([.9, 1, -.9], [.55, .98, -1.45], smooth(0, s.dur, t)), [0, .86 + .02 * n, -3], 38, t, .4 + 2 * n); });
  const dusk = () => { mood(0x7a6a68, 16, 70, 0xc8b8b8, 0x4a4448, 1.05, 0xffb080, 1.2, [-12, 8, 12], .3); };
  SHOTS.press2 = (c, t, s) => { SHOTS.siege(c, t, { dur: s.dur, day0: 6.12, days: .01 }); mood(0xa8a8b0, 18, 80, 0xd0d4dc, 0x64605e, 1.35, 0xffe0c0, 1.2, [8, 10, 12], .1); cam(mix([-5, 1.7, 20.5], [-3.4, 1.8, 19], smooth(0, s.dur, t)), [.5, 3.4, 0], 40); };
  SHOTS.presses = (c, t, s) => { SHOTS.siege(c, t, { dur: s.dur, day0: 5.12, days: .01 }); mood(0xb0b4bc, 18, 80, 0xd8dce4, 0x6c6864, 1.45, 0xffe8d0, 1.5, [8, 12, 12], .1); cam(mix([-11.5, 1.8, 14.8], [-9.6, 1.9, 14.2], t / s.dur), mix([-1, 2.8, 6], [0, 2.9, 5], t / s.dur), 38); return { day: 6 }; };
  SHOTS.press2.cast = SHOTS.presses.cast = 'siege';
  const lateDoor = (c, t) => { dusk(); wave(t * .5); c.out.root.visible = false; c.hole.visible = true; c.cops.forEach((P, i) => { pose(P, 'stand'); P.root.position.y = .06; P.root.rotation.y = Math.PI - [.5, -.5, -.3][i]; }); };
  SHOTS.dooropen = (c, t, s) => { lateDoor(c, t); c.hole.scale.x = Math.max(.02, smooth(.6, 1.9, t)); c.hole.position.x = -.65 * (1 - c.hole.scale.x); hand(mix([1.4, 1.5, 12.4], [.7, 1.6, 9.6], smooth(0, s.dur, t)), [0, 1.8, 0], 40, t, .8); };
  SHOTS.name = (c, t, s) => { lateDoor(c, t); c.hole.scale.x = 1; c.hole.position.x = 0; c.cops.forEach((P, i) => { const k = smooth(.6 + i * .3, 1.8 + i * .3, t); P.head.rotation.x = .5 * k; }); hand(mix([.5, 1.75, 11.6], [.4, 1.95, 12.8], smooth(0, s.dur, t)), [0, 1.7, 0], 38, t, .3); return { black: smooth(s.dur - 1.2, s.dur - .1, t) }; };
  SHOTS.dooropen.cast = SHOTS.name.cast = 'release';

  // ---------------------------------------------------------------- the raid, seen closer
  SHOTS.freeze = (c, t, s) => { SHOTS.descend(c, 3.35 + .012 * Math.sin(t * 2), s); const p = c.men[0].P, q = p.root.position; p.head.rotation.y = lerp(0, -.5, smooth(.4, .8, t)); hand(mix([q.x + 2.5, q.y + 1.5, q.z + .75], [q.x + 2.05, q.y + 1.5, q.z + .6], smooth(0, s.dur, t)), [q.x + .05, q.y + 1.3, q.z - .1], 40, t, .4); };
  SHOTS.freeze.cast = 'descend';
  scenes('onlyone', (c, t, s) => { sitL(c, t); den(.7); lamp.color.set(0xff9a50); c.n.forEach((P, i) => P.look(0, t, -1, i)); const k = smooth(.3, .7, t), m = smooth(s.dur - 1.3, s.dur - .5, t); c.L.head.rotation.set(-.05, .45 * k, 0); c.L.look(k, t + 1.4, lerp(-.5, 1.4, m)); c.L.body.position.y += .1 * smooth(s.dur - .5, s.dur, t); hand(mix([.5, 1, -1.85], [.36, .98, -2.2], smooth(0, s.dur, t)), [0, .94, -3], 30, t, .5); });
  scenes('which', (c, t, s) => {                                               // a torch goes along the faces; one of them will not look at it
    den(.3); E.hemi.intensity = .3; c.L.root.visible = false; const k = smooth(.2, s.dur - .9, t), x = lerp(-3.4, 2.3, k), I = c.n[3]; c.n.forEach((P, i) => { knees(P, t + i); P.head.rotation.x = .06; P.look(clamp((x - P.root.position.x) * .6, -1, 1), t, -1, i); }); I.look(-1, t + .4, 1.1); I.head.rotation.set(.2, -.35 * smooth(s.dur - 2, s.dur - 1.3, t), 0);
    lamp.color.set(0xfff0d0); lamp.position.set(x, 1.2, -1.9); lamp.intensity = 5.5; hand([x, 1, lerp(-1.75, -2, k)], [x, .88, -3.2], 38, t, .7);
  });
  cast('sf', 'stairs', (g) => { const P = [0, 1, 2, 3].map((i) => civ(g, 0, 0, i + 1)), G0 = civ(g, 0, 0, 5); const n = G(G0.aR[1], 0, -.4, .03), S = sas(g, 0, 0, true); torch(S, 3); ball(n, .068, 0x4a5a34); box(n, .03, .05, .03, 0x8a8f98, 0, .07, 0); box(n, .012, .09, .03, 0x9aa0a8, .035, .035, 0).rotation.z = .3; const fl = G(g); ball(fl, .068, 0x4a5a34); box(fl, .03, .05, .03, 0x8a8f98, 0, .07, 0); const ring = cyl(fl, .035, .035, .008, 8, 0xd8c060, 0, .1, .02); ring.rotation.x = 1.2; box(fl, .012, .09, .03, 0x9aa0a8, .035, .035, 0).rotation.z = .3; return { P, X: G0, S, n, fl, pf: puffs(g, 10, [[3.8, 8], [1, 2.6], [-1.2, .2]], .2) }; });
  const SF = (c, t, k = 1) => { mood(0x140c08, 3, 14, 0xc8a890, 0x3a2820, .7 * k, 0xffa060, .8 * k, [3, 4, 5]); c.pf(t * .5); lamp.color.set(0xff8a40); lamp.position.set(5.2, 1.6, 1.4); lamp.intensity = (8 + 2 * Math.sin(t * 13) * Math.sin(t * 5)) * k; for (const P of c.P) P.root.visible = false; c.X.root.visible = c.S.root.visible = c.fl.visible = c.n.visible = false; };
  const pass = (P, u, t, x = 6.4) => { P.root.visible = true; at(P, x + u, -.28, -.3, Math.PI / 2 - .5); pose(P, 'walk', t * 6); P.body.rotation.x = .1; };
  SHOTS.threefaces = (c, t, s) => { SF(c, t); const a = M(s, 0) + .66, b = M(s, 0) + 1.66, i = t < a ? 0 : t < b ? 1 : 2, u = t - [0, a, b][i], P = c.P[i]; pass(P, -.45 + u * .42, t); P.look([.4, -.2, .8][i], t + .5, -1); P.head.rotation.y = [-.1, .15, -.3][i]; lamp.position.set(6.9, 1.7, 1); hand([6.75, 1.32, .72], [P.root.position.x + .05, 1.33, -.25], 34, t, 1.6); };
  SHOTS.nade = (c, t, s) => { SF(c, t, .8); const m = M(s, 1), k = smooth(m + .3, m + 1.1, t); pass(c.X, -.3 + t * .16, t * .5); c.n.visible = true; rx(c.X.aR, -.55 - .15 * k, -.75); c.X.root.updateMatrixWorld(true); const w = c.n.getWorldPosition(new E.THREE.Vector3()), x = c.X.root.position.x; lamp.position.set(x + .5, 1.1, .7); lamp.color.set(k > .5 ? 0xfff0d0 : 0xff8a40); lamp.intensity = lerp(1.2, 4.5, k); hand(mix([w.x + .75, w.y + .3, w.z + .75], [w.x + .45, w.y + .16, w.z + .5], smooth(0, s.dur, t)), [w.x, w.y + .02, w.z], 34, t, .5); };
  SHOTS.spot = (c, t, s) => { SF(c, t); c.S.root.visible = true; at(c.S, 6.2, -.28, -.1, .35); aim(c.S, 0, 0); const m = M(s, 0) + 1.2; c.S.head.rotation.y = .2 * Math.sin(t * 2.4); c.P.forEach((P, i) => { const u = ((t * .55 + i * .55) % 2.2) - 1.1; if (t > m - .4 || i % 2) { P.root.visible = true; at(P, 6.2 + u * 1.5, -.28, i === 1 ? .62 : -.85, Math.PI / 2); pose(P, 'walk', t * 6 + i); P.look(0, t, -1, i); } }); hand(mix([6.65, 1.5, 1.85], [6.55, 1.48, 1.6], smooth(0, s.dur, t)), [6.2, 1.3, -.1], 40, t, 1.4); };
  SHOTS.pin = (c, t, s) => { SF(c, t, .6); c.fl.visible = true; const r = .5 * Math.exp(-t * 1.8); c.fl.position.set(6.4 - r, -.21, .3); c.fl.rotation.set(0, .5, 1.45 + r * 8); lamp.position.set(6.9, .5, .9); lamp.intensity = 2.2 + .4 * Math.sin(t * 9); hand(mix([6.75, .12, 1.15], [6.62, .06, .92], smooth(0, s.dur, t)), [6.4, -.2, .3], 32, t, .25); return { black: smooth(s.dur - .5, s.dur, t) }; };
  for (const n of ['threefaces', 'nade', 'spot', 'pin']) SHOTS[n].cast = 'sf';

  // ---------------------------------------------------------------- the end
  SHOTS.vanish = (c, t, s) => { mood(0x0c0b0a, 4, 17, 0xc8bca8, 0x3a342c, .8, 0xffe0b8, .5, [2, 6, 6]); lamp.position.set(0, 2.9, -1.5); lamp.color.set(0xffd8a0); lamp.intensity = 10; c.men.forEach((P, i) => { const z = -1.2 - (i >> 1) * 1.5 - t * 1.15; at(P, i % 2 ? .42 : -.42, 0, z - (i % 2) * .5, Math.PI); pose(P, 'walk', t * 6 + i * 1.3); P.root.visible = i < 4; }); hand([.05, 1.45, 2.2], [0, 1.2, -6], 42, t, .4); return { black: smooth(s.dur - 1.1, s.dur - .1, t) }; };
  SHOTS.vanish.cast = 'nextdoor';
  cast('coat', 'board', (g) => {
    const L = lock(g), ch = G(g, 1, 0, 0), W0 = 0x5a3820, navy = 0x1c2a4a; box(ch, .5, .05, .46, W0, 0, .48, 0); for (const x of [-.22, .22]) { box(ch, .05, .48, .05, W0, x, .24, .2); box(ch, .05, 1, .05, W0, x, .5, -.2); } box(ch, .46, .1, .04, W0, 0, .95, -.2); box(ch, .46, .06, .04, W0, 0, .72, -.2);
    const co = G(ch); box(co, .56, .1, .16, navy, 0, 1, -.19); box(co, .54, .62, .05, navy, 0, .72, -.11); box(co, .5, .6, .04, navy, 0, .7, -.27); for (const s of [-1, 1]) box(co, .13, .5, .12, navy, s * .33, .74, -.17).rotation.z = s * .07; for (const y of [.55, .68, .81, .94]) box(co, .03, .03, .015, 0xd8dce4, .03, y, -.08); box(co, .02, .6, .055, 0x121c34, 0, .7, -.108);
    const R = revolver(g, 3.2), tb = box(g, 2.6, .08, 1.6, 0x4a2e1c, -4, .9, 0); R.position.set(-4.05, 1.02, 0); R.rotation.set(0, .35, Math.PI / 2 - .05); return { L, co, ch, R };
  });
  const SPOT = (x) => { mood(0x08090b, 4, 16, 0xb8b4b0, 0x201e1e, .55, 0xffe4c0, 1.1, [3, 6, 5]); lamp.position.set(x + .8, 2.6, 1.6); lamp.color.set(0xffd8a8); lamp.intensity = 9; };
  const shirt = (P, on) => { if (!P.sleeve) { P.sleeve = []; for (const l of [P.aL, P.aR]) for (const m of [l[0].children[0], l[1].children[0]]) P.sleeve.push([m, m.material, E.C(0x9fb0c8)]); } P.sleeve.forEach(([m, a, b]) => m.material = on ? b : a); for (const m of [...P.cloth, ...P.flap]) m.visible = !on; };
  SHOTS.coatoff = (c, t, s) => {                                               // buttons, then the coat over the chair, and a man in his shirt
    SPOT(.6); const m = M(s, 0) + 2.1, k = smooth(.4, m - .3, t), off = t > m; shirt(c.L, off); c.co.visible = off; c.R.visible = false; c.L.root.visible = true; c.L.red.visible = false; at(c.L, .1, 0, 0, off ? .35 : .15); pose(c.L, 'stand'); breathe(c.L, t);
    if (!off) { c.L.open(.9 * k); rx(c.L.aL, -.5, -1.2); rx(c.L.aR, -.5, -1.2); c.L.aL[0].rotation.z = lerp(-.3, .25, k); c.L.aR[0].rotation.z = .3; c.L.head.rotation.x = .3; c.L.look(0, t + 1, 0); hand(mix([.35, 1.35, 1.9], [.3, 1.38, 1.7], t / m), [.1, 1.25, 0], 38, t, .3); }
    else { const u = smooth(m, m + 1.4, t); c.L.open(0); c.L.body.position.y += .015 * Math.sin(u * Math.PI); c.L.head.rotation.set(-.08 * u, .1, 0); c.L.look(0, u < .9 ? .02 : 1, -.2); hand(mix([.75, 1.35, 3.1], [.7, 1.38, 2.8], smooth(m, s.dur, t)), [.5, 1.05, 0], 40, t, .3); }
  };
  SHOTS.notgun = (c, t, s) => { SPOT(-4); c.L.root.visible = false; c.R.visible = true; lamp.position.set(-3.4, 2.1, .9); lamp.intensity = 5; hand(mix([-3.7, 1.75, 1.6], [-3.85, 1.65, 1.3], smooth(0, s.dur, t)), [-4.05, .98, 0], 38, t, .25); };
  SHOTS.because = (c, t, s) => { SPOT(1); shirt(c.L, false); c.L.root.visible = false; c.co.visible = true; c.R.visible = false; const k = smooth(0, s.dur, t); hand(mix([1.2, 1.15, 2.1], [1.05, 1.1, 3.3], k), [1, .8, -.1], 38, t, .25); };
  SHOTS.medal = (c, t, s) => { const r = SHOTS.medals(c, t * .8, { ...s, vo: [] }); return t > 1.2 ? r : { ...r, notes: [] }; };
  SHOTS.medal.cast = 'medals'; for (const n of ['coatoff', 'notgun', 'because']) SHOTS[n].cast = 'coat';
}
