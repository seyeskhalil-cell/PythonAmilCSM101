// Shots for raid.json. film.html calls this with its engine (E): materials, people, sets, camera, blasts.
export default function (E) {
  const { THREE, scene, camera, SETS, SHOTS, cast, G, box, cyl, ball, person, pose, rx, lam, basic, tex, noise, px, col, plain, rnd, clamp, smooth, lerp, mix, cam, mood, shake, flash, flashAt, lamp, blast, plume, nightWindows, house, REAR, tvCamera, DUSK, wave } = E;
  const DARK = basic({ color: 0x120a06 });
  const EVE = (win = .8) => mood(0xb8704e, 22, 90, 0xf0d0c8, 0x6a5a60, 1.7, 0xffb070, 2.6, [-12, 9, 12], win);
  const roll = (a) => camera.rotateZ(a);
  const sas = (g, x, z, extra) => { const P = person(g, x, z, { kind: 'sas' }); if (extra) { for (const s of [-1, 1]) box(P.body, .07, .5, .02, 0x8a7a4a, s * .13, .32, .175); box(P.body, .42, .07, .31, 0x8a7a4a, 0, .1, 0); for (const s of [-1, 0, 1]) cyl(P.body, .045, .045, .13, 6, 0x59614a, s * .12 + .02, .17, .2); box(P.lR[0], .06, .22, .12, 0x15161a, -.1, -.2, 0); } return P; };
  const at = (P, x, y, z, ry = 0) => { P.root.position.set(x, y, z); P.root.rotation.set(0, ry, 0); };
  const line = (g, w = .045, c = 0xe8dcb8) => { const m = box(g, w, w, 1, c); return (a, b) => { m.position.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2); m.scale.z = Math.max(.01, Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2])); m.lookAt(...b); }; };
  // glass and splinters thrown from a window
  function shatter(p, x, y, z, w = 1.3, h = 2.4, n = 46) {
    const g = G(p, x, y, z), glass = [0xbfe0ea, 0x8fb8c8, 0xe8f6fa].map((c) => basic({ color: c, side: THREE.DoubleSide })), wood = E.C(0xf0ece0), bits = [];
    for (let i = 0; i < n; i++) { const s = .08 + rnd() * .2, m = i % 5 ? new THREE.Mesh(new THREE.CircleGeometry(s, 3), glass[i % 3]) : box(g, .05, s * 2, .05, wood); if (i % 5) g.add(m); bits.push({ m, o: [(rnd() - .5) * w, (rnd() - .5) * h], v: [(rnd() - .5) * 3.4, rnd() * 2.6 - .4, .6 + rnd() * 4.2], r: rnd() * 14 }); }
    return (dt, floor = -1.6) => { g.visible = dt >= 0; for (const b of bits) { b.m.position.set(b.o[0] + b.v[0] * dt, Math.max(floor, b.o[1] + b.v[1] * dt - 4.9 * dt * dt), .1 + b.v[2] * Math.min(dt, 1)); b.m.rotation.set(b.r * dt, b.r + b.r * dt, b.r); } };
  }
  function flames(p, x, y, z, w, n = 12) {
    const ms = [0xffe070, 0xffb030, 0xff7a1a, 0xd8401a].map((c) => basic({ color: c, fog: false })), fs = [];
    for (let i = 0; i < n; i++) fs.push({ m: ball(p, .42, ms[i % 4]), x: (i / (n - 1) - .5) * w, o: rnd(), s: .7 + rnd() * .6 });
    return (t, k = 1, h = 2.2) => { for (const f of fs) { const u = (t * 1.5 + f.o) % 1; f.m.position.set(x + f.x * (1 - u * .4) + .08 * Math.sin(t * 9 + f.o * 9), y + u * h * k, z + .1 + u * .35); f.m.scale.setScalar(Math.max(.01, k * f.s * (1.15 * (1 - u) + .05))); f.m.rotation.set(t * 3, f.o * 6, 0); } };
  }
  const beamMat = basic({ color: 0xfff4c8, transparent: true, opacity: .16, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false });
  const torch = (P, l = 6) => { const c = cyl(P.gun, .04, .75, l, 8, beamMat, 0, .08, l / 2 + .2); c.rotation.x = -Math.PI / 2; };
  const puffs = (g, n, area, o = .3, c = 0x8a8478) => { const m = lam({ color: c, transparent: true, opacity: o, depthWrite: false }), a = []; for (let i = 0; i < n; i++) a.push({ m: ball(g, .7 + rnd() * .7, m), p: area.map(([u, v]) => u + rnd() * (v - u)), a: rnd() * 6 }); return (t) => a.forEach((q) => { q.m.position.set(q.p[0] + .4 * Math.sin(t * .5 + q.a), q.p[1] + .2 * Math.sin(t * .7 + q.a), q.p[2] + .2 * Math.cos(t * .4 + q.a)); q.m.rotation.set(q.a, t * .2, 0); }); };
  const dangle = (P, t) => { pose(P, 'abseil', t * 7); P.body.rotation.x = -.25; rx(P.lL, -.5 - .6 * Math.sin(t * 5.2), .7); rx(P.lR, -.5 + .6 * Math.sin(t * 5.2 + .6), .9); rx(P.aR, -2.4 + .3 * Math.sin(t * 6), -.5); };
  const flipOut = (P) => { P.gun.visible = false; };
  const TOP = 18.85;

  // ------------------------------------------------------------ extra sets
  SETS.plan = G(scene); SETS.studio = G(scene); SETS.stairs = G(scene);
  {                                                                          // blueprint of the building; front is +z, back is -z
    const g = SETS.plan, mat = new THREE.LineBasicMaterial({ color: 0x4fb8e8 }), dim = new THREE.LineBasicMaterial({ color: 0x2a6488 });
    const wire = (w, h, d, x, y, z, m = mat) => { const l = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(w, h, d)), m); l.position.set(x, y, z); g.add(l); };
    wire(9, 18, 11, 0, 9, 0); for (const y of [4.2, 8, 11.6, 14.8]) wire(9, .05, 11, 0, y, 0, dim); wire(9, 18, .05, 0, 9, 0, dim);
    for (const [s, h] of E.FLOORS) for (const x of E.WX) for (const z of [-5.5, 5.5]) wire(1.25, h, .1, x, s + h / 2, z);
    wire(9, .8, 1.5, 0, 4.7, 6.2); wire(9, .5, 2, 0, 4.7, -6.5); wire(2, .8, 2, 0, 18.4, 0);
    for (let i = 0; i < 24; i++) wire(1.6, .02, .35, 2.6, i * .72, -1 + (i % 6) * .4, dim);
    const grid = new THREE.GridHelper(80, 40, 0x24587a, 0x173a54); g.add(grid);
  }
  {
    const g = SETS.studio; cyl(g, 1.5, 1.6, .2, 14, 0x3a3f48, 0, -.1, 0); box(g, 30, .1, 30, 0x1c2026, 0, -.25, 0);
  }
  {
    const g = SETS.stairs, wall = lam({ map: tex(32, 32, (c) => { noise(c, 0, 0, 32, 32, 0x9a8a62, .05); for (let x = 2; x < 32; x += 8) px(c, x, 0, col(0x85764f), 2, 32); }, 6, 3) });
    box(g, 16, 9, .1, wall, 0, 3.5, -1.6);
    for (let i = 0; i < 14; i++) { box(g, .62, .3, 2.6, 0x5c3820, -4.2 + i * .6, 3.9 - i * .3 - .15, -.3); box(g, .5, .32, 1.5, 0x7a2f2c, -4.2 + i * .6, 3.9 - i * .3 - .14, -.3); box(g, .62, 5, 2.4, 0x3a2818, -4.2 + i * .6, 3.9 - i * .3 - 2.8, -.3); }
    box(g, 5, .1, 5, 0x5a2a2a, 6.4, -.33, 0); box(g, 5, .3, 2.6, 0x5c3820, -7, 3.75, -.3);
    box(g, 2.4, 1.6, .06, 0xb08a3c, 1.5, 5, -1.52); box(g, 2.1, 1.3, .08, 0x4a5a48, 1.5, 5, -1.51);
  }

  // ------------------------------------------------------------ the plan
  cast('plan', 'plan', (g) => {
    const arrow = (c) => { const a = G(g), m = basic({ color: c, fog: false }); box(a, .4, .4, 3.4, m, 0, 0, -2.6); const h = cyl(a, 0, .85, 1.5, 6, m, 0, 0, -.6); h.rotation.x = Math.PI / 2; return a; };
    return { a: [arrow(0xfff21a), arrow(0xff8a20), arrow(0xff4030)] };
  });
  SHOTS.plan = (c, t) => {
    mood(0x081420, 30, 90, 0xffffff, 0x8090a0, 1.6, 0xffffff, 1, [5, 9, 8]);
    const T0 = [4.5, 5.6, 6.7], bob = .5 * Math.sin(t * 7);
    const pos = [[0, 20 + bob, 0, Math.PI / 2, 0], [0, 12, -7 - bob, 0, 0], [0, 6.2, 7.6 + bob, 0, Math.PI]];
    c.a.forEach((a, i) => { const k = smooth(T0[i], T0[i] + .3, t), [x, y, z, p, ry] = pos[i]; a.visible = k > 0; a.position.set(x, y, z); a.rotation.set(p, ry, 0); a.scale.setScalar(Math.max(.01, k)); });
    const an = lerp(-.35, 1.35, smooth(0, 5.4, t)) + .02 * t;
    cam([Math.sin(an) * 41, lerp(9, 17, smooth(0, 6, t)), Math.cos(an) * 41], [0, 11.5, 0], 46);
    const n = [['1  ROOF', [0, 22, 0], 150, -20], ['2  BACK', [0, 12, -11], 60, -110], ['3  FRONT', [0, 6.2, 11.6], -60, -130]];
    return { notes: n.filter((_, i) => t > T0[i] + .15).map(([text, p, dx, dy]) => ({ text, p, dx, dy, big: true })) };
  };

  // ------------------------------------------------------------ the kit, on a turntable
  cast('kit', 'studio', (g) => ({ P: sas(g, 0, 0, true) }));
  SHOTS.kit = (c, t) => {
    mood(0x2a323c, 9, 34, 0xd0dcf0, 0x70707a, 4.2, 0xffe6c0, 6, [4, 5, 6]);
    pose(c.P, 'stand'); c.P.root.rotation.y = -.7 + t * .16;
    const k = [[[-1.4, 1.5, 3.4], [.1, 1.1, 0]], [[.75, 1.75, 1.35], [.12, 1.6, 0]], [[-.75, 1.15, 1.6], [.05, 1.12, .1]]], T0 = [0, 1.2, 3.4];
    let i = 0; while (i < 2 && t >= T0[i + 1]) i++;
    const u = (t - T0[i]) * .07; cam(mix(k[i][0], k[i][1], u), k[i][1], 42);
    c.P.root.updateMatrixWorld(true);
    const w = (o, x, y, z) => { const v = new THREE.Vector3(x, y, z); o.localToWorld(v); return [v.x, v.y, v.z]; };
    const N = [null, { text: 'RESPIRATOR', p: w(c.P.head, .06, .18, .16), dx: 230, dy: -190 }, { text: 'STUN GRENADES', p: w(c.P.body, .14, .19, .24), dx: 230, dy: 190 }];
    return { notes: N[i] && t > T0[i] + .15 ? [N[i]] : [] };
  };

  // ------------------------------------------------------------ the weapons, muzzle along +x
  cast('guns', 'studio', (g) => {
    const K = 0x3c4048, K2 = 0x525862, K3 = 0x2a2d34, M = G(g, 0, 1.6, 0), z90 = (m) => { m.rotation.z = Math.PI / 2; return m; };
    box(M, 1.35, .24, .19, K, 0, 0, 0); box(M, 1.35, .05, .13, K2, 0, .14, 0); box(M, .8, .25, .24, K3, 1.03, -.02, 0); for (let i = 0; i < 6; i++) box(M, .03, .26, .25, K, .74 + i * .12, -.02, 0);
    z90(cyl(M, .05, .05, .75, 8, K2, 1.02, .16, 0)); z90(cyl(M, .045, .045, .5, 8, K3, 1.6, .02, 0)); z90(cyl(M, .06, .06, .1, 8, K2, 1.82, .02, 0)); box(M, .06, .2, .06, K2, 1.42, .2, 0); const ring = new THREE.Mesh(new THREE.TorusGeometry(.07, .02, 5, 10), E.C(K2)); ring.position.set(1.42, .3, 0); ring.rotation.y = Math.PI / 2; M.add(ring);
    z90(cyl(M, .07, .07, .12, 8, K2, -.5, .24, 0)); box(M, .16, .03, .05, K2, .82, .2, .07); box(M, .22, .06, .01, 0x15171b, .12, .05, .1);
    box(M, .5, .16, .17, K3, -.32, -.19, 0); const grip = box(M, .2, .5, .16, K3, -.42, -.48, 0); grip.rotation.z = -.28; box(M, .3, .03, .06, K3, -.12, -.36, 0); box(M, .03, .12, .06, K3, .03, -.31, 0); box(M, .03, .13, .04, K2, -.14, -.28, 0);
    const mag = G(M, .27, -.1, 0); [[0, -.2, 0], [.03, -.48, .14], [.1, -.75, .3]].forEach(([x, y, a]) => { const b = box(mag, .2, .32, .12, K2, x, y, 0); b.rotation.z = a; });
    box(M, .75, .13, .12, K3, -1, .01, 0); const st = box(M, .8, .1, .11, K3, -1, -.14, 0); st.rotation.z = .16; box(M, .1, .5, .14, K3, -1.4, -.12, 0);
    const T = G(M, .25, .4, 0); z90(cyl(T, .08, .08, .95, 10, 0x4a4f58, 0, 0, 0)); z90(cyl(T, .14, .09, .22, 10, 0x4a4f58, .56, 0, 0)); z90(cyl(T, .12, .12, .02, 10, basic({ color: 0xfffbe0, fog: false }), .68, 0, 0)); for (const x of [-.25, .2]) box(T, .08, .2, .1, K2, x, -.12, 0);
    const beam = cyl(T, 1.5, .1, 7, 10, beamMat, 4.2, 0, 0); beam.rotation.z = -Math.PI / 2;
    const fl = G(M, 2.05, .02, 0); for (let i = 0; i < 6; i++) { const b = box(fl, .55 - (i % 2) * .2, .1, .1, basic({ color: i % 2 ? 0xffffff : 0xffc040, fog: false }), .1, 0, 0); b.rotation.set(i, i * .4 - 1, i * 1.05); }
    const cases = [...Array(9)].map(() => cyl(g, .03, .03, .13, 6, 0xd8a840));
    const H = G(g, 0, 1.6, 0), S = G(H); box(S, 1.5, .24, .19, K, .1, .12, 0); for (let i = 0; i < 6; i++) box(S, .025, .2, .2, K3, -.55 + i * .05, .12, 0); box(S, .3, .1, .02, K3, .15, .17, .09); box(S, .04, .06, .04, K2, .78, .27, 0); box(S, .08, .07, .1, K2, -.58, .27, 0); z90(cyl(H, .06, .06, .85, 8, 0x8a8f98, .5, .13, 0));
    box(H, 1.2, .14, .17, K2, .05, -.07, 0); const hg = box(H, .4, .85, .18, K2, -.5, -.48, 0); hg.rotation.z = -.22; const w = box(H, .3, .62, .22, 0x7a4a2a, -.51, -.5, 0); w.rotation.z = -.22; box(H, .36, .04, .07, K2, -.08, -.34, 0); box(H, .04, .24, .07, K2, .1, -.23, 0); box(H, .04, .15, .05, K3, -.12, -.21, 0); const hm = box(H, .07, .16, .07, K3, -.72, .1, 0); hm.rotation.z = .5;
    return { M, T, beam, mag, fl, cases, H, S };
  });
  SHOTS.guns = (c, t) => {
    mood(0x2a323c, 9, 40, 0xd8e2f4, 0x74747e, 3.6, 0xffe8c8, 6.5, [3, 6, 7]);
    const pistol = t >= 9.8, F0 = 6.1, SL = .42, f = (t - F0) / SL, n = Math.floor(f), firing = t > F0 && t < 9.3 && n < 7, u = f - n;         // slow motion: one shot every 0.42 s
    c.M.visible = !pistol; c.H.visible = pistol; c.fl.visible = firing && u < .2; c.fl.rotation.x = n * 1.7; c.beam.visible = t > 2.9 && !pistol;
    const kick = firing ? Math.exp(-u * 5) : 0; c.M.position.set(-.07 * kick, 1.6 + .03 * Math.sin(t * 2), 0); c.M.rotation.set(0, lerp(-.75, .3, smooth(0, 5, t)), .025 * kick);
    c.cases.forEach((m, i) => { const d = t - F0 - i * SL; m.visible = i < 7 && d > .05 && d < 1.6 && !pistol; m.position.set(.1 + d * .25, 1.7 + 1.5 * d - 1.5 * d * d, .15 + d * 1.1); m.rotation.set(d * 5, i, d * 9); });
    if (firing) { flash.color.set(0xffc060); flash.position.set(2.2, 1.8, 1); flash.intensity = 40 * Math.exp(-u * 14); }
    const pt = t - 9.8; c.H.position.y = 1.6 + .03 * Math.sin(t * 2); c.H.rotation.y = -.7 + pt * .22; c.S.position.x = -.42 * smooth(1.9, 2.1, pt) * (1 - smooth(2.7, 2.76, pt));
    if (pistol) cam(mix([.4, 2, 3.1], [.2, 1.8, 2.7], pt / 3.7), [.05, 1.5, 0], 42); else if (t < F0 - .1) cam(mix([.4, 2.2, 4.6], [.3, 1.9, 4], t / 6), [.15, 1.55, 0], 42); else cam(mix([1.7, 2.1, 3.3], [.9, 2, 3.5], (t - F0) / 3.6), [.65, 1.65, 0], 44);
    const w = (o, x, y, z) => { o.updateMatrixWorld(true); const v = new THREE.Vector3(x, y, z); o.localToWorld(v); return [v.x, v.y, v.z]; }, N = [];
    if (t > .5 && t < 2.8) N.push({ text: 'MP5  9 MM', p: w(c.M, -.1, .1, .1), dx: -260, dy: -230 });
    if (t > 1.6 && t < 6) N.push({ text: '30-ROUND MAGAZINE', p: w(c.mag, .08, -.65, .07), dx: 190, dy: 110 });
    if (t > 2.9 && t < 6) N.push({ text: 'TORCH', p: w(c.T, -.1, .05, .08), dx: -230, dy: -200 });
    if (t > F0 + .2 && t < 9.5) N.push({ text: 'ABOUT 800 ROUNDS A MINUTE', p: w(c.M, .1, .05, .1), dx: 40, dy: 300 });
    if (pt > .4) N.push({ text: 'BROWNING HI-POWER', p: w(c.H, .2, .2, .1), dx: 60, dy: -260 });
    return { notes: N };
  };

  // ------------------------------------------------------------ over the edge
  cast('edge', 'rear', (g) => ({ men: [-1.6, 1.2].map((x) => { const P = sas(g, x, 0, true); return { P, x, r: line(g), r2: line(g) }; }), hook: cyl(g, .5, .5, .3, 8, 0x8a8f98, 0, 18.1, -5.2) }));
  SHOTS.edge = (c, t) => {
    EVE();
    c.men.forEach((m, i) => {
      const k = smooth(.9 + i * .3, 2.9 + i * .3, t), off = Math.max(0, t - 4.2 - i * .25), y = 18.86 - 5.5 * off * off - k * .15;
      at(m.P, m.x, y, lerp(-.15, .5, k) + off * 1.5, Math.PI); pose(m.P, 'abseil', t * 3); m.P.body.rotation.x = -.5 * k; const b = lerp(0, 1, k); rx(m.P.lL, -.75 * b, .3 * b); rx(m.P.lR, -.75 * b, .25 * b);
      m.r([m.x, 18.5, -4.8], [m.x, y + 1, lerp(.05, .75, k) + off * 1.4]); m.r2([m.x + .15, y + .9, lerp(.1, .9, k) + off * 1.4], [m.x + .15, 6, 1.4]);
    });
    if (t < 2.6) cam(mix([-4.2, 19.5, 2.6], [-3.3, 19.4, 2.4], t / 2.6), [-1, 19.6, 0], 48);
    else { cam(mix([3.9, 16.6, 4.6], [3.6, 16.4, 4.2], (t - 2.6) / 3), [-.4, 18.8, .2], 55); roll(.1); }
  };

  // ------------------------------------------------------------ the drop
  cast('drop', 'rear', (g) => ({ men: [-3, 0, 3].map((x) => ({ x, P: sas(g, x, 0, true), r: line(g), r2: line(g) })) }));
  SHOTS.drop = (c, t) => {
    EVE();
    const low = t >= 4.5;
    c.men.forEach((m, i) => {
      const p = Math.max(0, (low ? t - 4.5 : t) - .25 - i * .13) / 1.4, n = Math.floor(p), f = p - n, e = smooth(0, .85, f);
      const y = (low ? 15.2 : 17.4) - 3.1 * (n + e), kick = 1.5 * Math.sin(Math.PI * clamp(f / .88, 0, 1)), z = .95 + kick;
      at(m.P, m.x, Math.max(y, 4.6), z, Math.PI); pose(m.P, 'abseil', 0); const a = kick / 1.5; m.P.body.rotation.x = -.5 + .25 * a; rx(m.P.lL, -.95 + .3 * a, .35 + .55 * a); rx(m.P.lR, -.95 + .1 * a, .35 + .75 * a);
      m.r([m.x, TOP, .3], [m.x, m.P.root.position.y + 1.05, z - .1]); m.r2([m.x + .12, m.P.root.position.y + .9, z], [m.x + .1, 2.5, 1.7]);
    });
    if (!low) { cam([.9 + .15 * Math.sin(t), 21.8 - t * .8, 3.4], [.75, 9 - t * .8, 1.6], 60); roll(.1 * Math.sin(t * .9)); }
    else { const u = t - 4.5; cam([lerp(-2.6, -1.4, u / 4), 5.3, 6.4], [0, lerp(13.5, 7.6, smooth(0, 3.6, u)), .9], 60); roll(-.1); }
    return {};
  };

  // ------------------------------------------------------------ the jam, and the boot
  const HANG = [0, 9.0];
  cast('snag', 'rear', (g) => ({ P: sas(g, 0, 0, true), r: line(g), knot: ball(g, .14, 0xe8dcb8), Q: sas(g, 3, 0, true), q: line(g), gl: shatter(g, 3, 9.9, .1, 1.2, 1.6), hole: box(g, 1.25, 2, .06, DARK, 3, 9.9, .02) }));
  SHOTS.snag = (c, t, s) => {
    EVE(); const sw = .35 * Math.sin(t * 2.1), hy = t < .7 ? lerp(12.4, 9.2, (t / .7) ** 2) : 9.2 - .25 * Math.exp(-(t - .7) * 3) * Math.cos((t - .7) * 14);
    at(c.P, sw, hy, 1.25, Math.PI + .9 * Math.sin(t * 1.5)); dangle(c.P, t); c.r([0, TOP, .3], [sw, hy + 1.2, 1.2]); c.knot.position.set(sw, hy + 1.5, 1.18); c.knot.rotation.set(t, t, 0);
    const hit = 6.2, k = clamp((t - 4.4) / (hit - 4.4), 0, 1), out = t < hit ? Math.sin(Math.PI * k) * 2 : .15 * Math.sin((t - hit) * 4), qy = lerp(12.2, 9.4, smooth(0, .9, k));
    at(c.Q, 3, qy, .85 + out, Math.PI); pose(c.Q, 'abseil', 0); if (t > hit - .25) { rx(c.Q.lR, -1.55, .05); c.Q.root.position.z = Math.max(.75, .85 + out); } c.q([3, TOP, .3], [3, qy + 1.05, .8 + out]);
    c.gl(t - hit, -4.6); c.hole.visible = t >= hit;
    if (t < 4.2) { cam(mix([-3.6, 11.4, 6.2], [-2.2, 10.6, 4.4], smooth(0, 4.2, t)), [0, lerp(10.4, 10.3, t / 4), .9], 50); roll(.09 * Math.sin(t * 1.6)); }
    else cam(mix([7.6, 9.6, 4.6], [6.2, 10, 3.6], smooth(4.2, 9, t)), [2.8, 10.2, .6], 50, t - hit > .0 ? (t - hit) + .35 : -1);
    return { notes: t > 1.2 && t < 4 ? [{ text: 'ROPE JAMMED', p: [sw, hy + 1.5, 1.2], dx: 220, dy: -130 }] : [] };
  };

  // ------------------------------------------------------------ skylight and power
  cast('skylight', 'rear', (g) => {
    const sky = G(g, 0, 18, -5.5); box(sky, 2.6, .4, 2.6, 0xe0dccf, 0, .2, 0); const glass = cyl(sky, .1, 1.7, .9, 4, basic({ color: 0xffdf90 }), 0, .85, 0); glass.rotation.y = Math.PI / 4;
    const ch = G(sky, 0, 1.2, .5); box(ch, .4, .2, .3, 0x4a5030); const men = [-2.6, 2.4].map((x) => sas(g, x, 0)); return { glass, ch, men, fx: blast(g, 0, 19, -5.5, .15, 1.5) };
  });
  SHOTS.skylight = (c, t, s) => {
    const dt = t - s.blast, off = t > 4.6; EVE(off ? 0 : .9); if (t > 4.2) { scene.background.set(0x7a4a48); scene.fog.color.set(0x7a4a48); E.hemi.intensity = .8; E.sun.intensity = 1.2; }
    c.men.forEach((P, i) => { at(P, i ? 2.4 : -2.6, 18, -1.2, i ? .35 : -.35); pose(P, 'crouch'); P.body.rotation.x = .5; P.head.rotation.x = .4; });
    c.fx(dt); c.glass.visible = c.ch.visible = dt < 0; flashAt(dt, 0, 20.5, -4.5, 420);
    if (t < 4.2) cam(mix([-4.6, 20.8, 3.4], [-3.6, 21.6, 5.2], smooth(0, 4.2, t)), mix([0, 19, -4], [0, 20.4, -4], smooth(1.9, 3, t)), 52, dt);
    else cam(mix([-9, 4, 24], [-7, 4.4, 22], (t - 4.2) / 2.3), [0, 9.5, 0], 50);
    return { notes: t > 4.75 ? [{ text: 'POWER CUT', p: [3, 9.9, .2], dx: 200, dy: -170 }] : [] };
  };

  // ------------------------------------------------------------ sledgehammers
  cast('hammer', 'rear', (g) => {
    const A = sas(g, 0, 1.4, true), B = sas(g, 1.7, 1, true), H = sas(g, 0, 0, true); flipOut(A);
    const h = G(A.aR[1], 0, -.28, 0); box(h, .05, .95, .05, 0x9a6a3a, 0, -.4, 0); box(h, .15, .16, .36, 0x5a6068, 0, -.86, 0);
    return { A, B, H, r: line(g), s1: shatter(g, 0, 6.2, .1, 1.2, 1.4, 26), s2: shatter(g, 0, 6.2, .1, 1.3, 2.6, 60), cracks: box(g, 1.25, 1.3, .06, DARK, 0, 6.7, .03), hole: box(g, 1.3, 2.7, .07, DARK, 0, 6.2, .035), can: cyl(g, .07, .07, .22, 6, 0x59614a) };
  });
  SHOTS.hammer = (c, t) => {
    EVE(0); at(c.H, .3 * Math.sin(t * 2), 9.4, 1.2, Math.PI + Math.sin(t * 1.3)); dangle(c.H, t); c.r([0, TOP, .3], [c.H.root.position.x, 10.5, 1.15]);
    const hits = [2.4, 3.6, 4.8]; let a = -.6; for (const h of hits) { const d = t - h; if (d > -.95 && d <= -.16) a = lerp(-.9, -3.05, smooth(-.95, -.3, d)); else if (d > -.16 && d < .4) a = lerp(-3.05, -1.35, clamp((d + .16) / .16, 0, 1) ** 2); }
    const back = smooth(5.3, 5.9, t), A = c.A; at(A, lerp(-.15, -1.75, back), 4.5, 1.35, Math.PI); pose(A, 'stand'); rx(A.aR, a, -.15); rx(A.aL, a, -.15); A.aL[0].rotation.z = -.35; A.aR[0].rotation.z = .2; A.body.rotation.x = clamp((-a - 1.6) * -.2, -.3, .2); A.body.rotation.y = .15;
    if (back > 0) { rx(A.aR, -.6, -.9); rx(A.aL, -.6, -.6); }
    const B = c.B; at(B, 1.7, 4.5, 1.1, Math.PI + .4); pose(B, t < 7.7 ? 'crouch' : 'run', t * 11);
    const th = t - 6.3; if (th > -.5 && th < .4) { rx(B.aR, lerp(-2.6, -1.1, smooth(-.1, .15, th)), -.2); }
    c.can.visible = th > 0 && th < .5; c.can.position.set(lerp(1.4, 0, th / .5), 5.9 + 1.2 * th - 3 * th * th + .3, lerp(1, .1, th / .5)); c.can.rotation.set(t * 20, 0, t * 12);
    if (t > 7.7) { const k = clamp((t - 7.7) / .8, 0, 1); at(B, lerp(1.7, 0, Math.min(1, k * 1.5)), 4.5, lerp(1.1, -.7, smooth(.5, 1, k)), k < .6 ? -Math.PI / 2 : Math.PI); B.root.visible = k < 1; } else B.root.visible = true;
    c.cracks.visible = t >= 3.6 && t < 4.8; c.hole.visible = t >= 4.8; c.s1(t - 3.6); c.s2(t - 4.8);
    const last = t >= 4.8 ? t - 4.8 : t >= 3.6 ? t - 3.6 : t >= 2.4 ? t - 2.4 : -1, bang = t - 7.2; flashAt(bang, 0, 6.2, 1.2, 300);
    if (t < 5.6) cam(mix([3.9, 6.5, 5], [2.7, 6.3, 3.9], smooth(0, 5.6, t)), [-.1, 6.4, .7], 52, last < 0 ? -1 : last + .4);
    else cam(mix([-3.2, 7.4, 6.6], [-2.6, 7.2, 6], (t - 5.6) / 3.4), [.2, 6.4, .5], 50, bang);
    return { white: bang > 0 ? Math.exp(-bang * 5) : 0 };
  };

  // ------------------------------------------------------------ the frame charge, then slow motion
  cast('frame', 'front', (g) => {
    const f = G(g, 0, 6.2, .12); for (const s of [-1, 1]) { box(f, .12, 2.6, .1, 0x3a4028, s * .6, 0, 0); box(f, 1.3, .12, .1, 0x3a4028, 0, s * 1.25, 0); } box(f, 1.2, .1, .09, 0x3a4028, 0, 0, 0); for (const y of [-.8, .8]) for (const s of [-1, 1]) box(f, .16, .1, .12, 0xd8d0a0, s * .6, y, .01);
    return { f, A: sas(g, 0, 1, true), B: sas(g, 2.6, 1, true), D: sas(g, -3.3, .9), w: line(g, .03, 0x20180c), fx: blast(g, 0, 6.2, .3, 1, 1.35), sh: shatter(g, 0, 6.2, .3, 1.5, 2.8, 90), hole: box(g, 1.5, 2.8, .08, DARK, 0, 6.2, .04) };
  });
  SHOTS.frame = (c, t, s) => {
    EVE(0); wave(t); const d = t - s.blast, dt = d < .12 ? d : d < 3.2 ? .12 + (d - .12) * .22 : .7976 + (d - 3.2) * 1.0;                 // real time, then slow motion, then real time
    const k = smooth(0, 1.2, t), mv = smooth(2.5, 3.6, t); c.f.visible = d < 0; c.f.position.set(0, 6.2, lerp(.75, .12, k));
    const go = clamp((d - 3.5) / 1.3, 0, 1);
    at(c.A, lerp(lerp(0, -2.4, mv), 0, Math.min(1, go * 1.4)), 4.52, lerp(1.35, .8, mv) - 1.4 * smooth(.7, 1, go), go > .7 || mv === 0 ? Math.PI : mv < 1 ? -Math.PI / 2 : Math.PI / 2 * (go > 0 ? 1 : -.4)); c.A.root.visible = go < 1;
    if (mv === 0) { pose(c.A, 'stand'); rx(c.A.aL, -1.7, -.1); rx(c.A.aR, -1.7, -.1); c.A.gun.visible = false; } else { c.A.gun.visible = true; pose(c.A, mv < 1 || go > 0 ? 'run' : 'crouch', t * 10); }
    const g2 = clamp((d - 4) / 1.3, 0, 1); at(c.B, lerp(2.5, 0, Math.min(1, g2 * 1.4)), 4.52, .8 - 1.4 * smooth(.7, 1, g2), g2 > .7 ? Math.PI : Math.PI / 2 * (g2 > 0 ? -1 : .4)); c.B.root.visible = g2 < 1; pose(c.B, g2 > 0 ? 'run' : 'crouch', t * 10);
    at(c.D, -3.3, 4.52, .8, -.6); pose(c.D, 'crouch'); c.w([.6, 5, .15], [2.3, 4.75, .8]);
    c.fx(dt); c.sh(dt, -1.6); c.hole.visible = d >= 0; flashAt(dt, 0, 6.4, 3, 330);
    if (d < 0) { if (t < 3.7) cam(mix([2.5, 6.9, 4.4], [1.9, 6.6, 3.9], t / 3.7), [-.1, 6.2, .5], 48); else cam(mix([5.6, 5.4, 3.6], [5, 5.4, 3.2], (t - 3.7) / 1.9), [0, 5.6, .7], 48); }
    else { const u = smooth(0, 5.4, d); cam(mix([-5, 5, 8.2], [-1.6, 6.2, 9.8], u), [0, 6.4, .6], 50, Math.min(d, 3)); roll(.05 * (1 - u)); }
    return { white: d >= 0 ? .8 * Math.exp(-d * 9) : 0, notes: t > 1.3 && t < 3.4 ? [{ text: 'FRAME CHARGE', p: [.6, 7.2, .2], dx: 210, dy: -120 }] : [] };
  };

  // ------------------------------------------------------------ fire under the trapped man
  cast('burn', 'rear', (g) => ({ P: sas(g, 0, 0, true), Q: sas(g, 1.9, 1.1), r: line(g), end: line(g), f1: flames(g, 0, 5, .1, 1.3, 16), f2: flames(g, -3, 5, .05, 1, 9), s: plume(g, 0, 7.4, .2, 12, 0x3a3634, .5), h: [0, -3].map((x) => box(g, 1.3, 2.7, .06, DARK, x, 6.2, .03)) }));
  SHOTS.burn = (c, t) => {
    EVE(0); c.f1(t, 1.1, 2.7); c.f2(t + 3, .8); c.s(t); lamp.color.set(0xff7a20); lamp.position.set(0, 6.4, 1.8); lamp.intensity = 34 + 9 * Math.sin(t * 19) * Math.sin(t * 7);
    const cut = 5.6, d = Math.max(0, t - cut), sw = .75 * Math.sin(t * 2.3) * (d ? .4 : 1), y = Math.max(4.5, 8.3 - 4.9 * d * d * 1.3), land = y <= 4.5;
    at(c.P, .2 + sw + (land ? .6 * smooth(0, .4, d - .75) : 0), y, 1.55, Math.PI + (land ? 2.2 * smooth(0, .4, d - .75) : 1.1 * Math.sin(t * 1.9))); if (land) pose(c.P, 'crouch'); else dangle(c.P, t * 1.4);
    c.r([0, TOP, .3], t < cut ? [.2 + sw, y + 1.2, 1.5] : [.5 * Math.sin(t * 6), lerp(9.5, 12, smooth(0, .4, d)), .6]); c.end([.2 + sw, y + 1.1, 1.5], t < cut ? [.2 + sw, y + 1.2, 1.5] : [.5 + sw, y + 1.9 - .9 * clamp(d, 0, 1), 1.9]);
    at(c.Q, 2.5, 4.5, 1.2, -1.9); pose(c.Q, 'stand'); c.Q.head.rotation.x = land ? .1 : -.5;
    cam(mix([-4.4, 5.4, 7.4], [-2.8, 5.9, 6.2], smooth(0, 6, t)), mix([.1, 8, .6], [.3, 6.2, .8], smooth(5.5, 6.5, t)), 52, t > cut + .85 ? t - cut - .45 : -1); roll(.05 * Math.sin(t * 1.4));
  };

  // ------------------------------------------------------------ breach a door
  cast('breach', 'hall', (g) => {
    const door = G(g, 1.72, 0, -2.45); box(door, .08, 2.35, 1.1, 0x6a4428, -.06, 1.18, -.55); box(door, .08, .08, .08, 0xd8b048, -.13, 1.1, -.95);
    const men = [0, 1, 2].map(() => { const P = sas(g, 0, 0); torch(P, 5); return P; });
    return { door, men, hole: box(g, .1, 2.35, 1.1, basic({ color: 0x0c0806 }), 1.72, 1.18, -3), glow: basic({ color: 0xfff6d8 }), pf: puffs(g, 14, [[-1.5, 1.5], [1.6, 3], [-12, -4]]), can: cyl(g, .07, .07, .22, 6, 0x59614a) };
  });
  SHOTS.breach = (c, t) => {
    mood(0x2e241c, 4, 22, 0xc0b8a8, 0x5a4c40, 1.7, 0xffd8a0, 1, [0, 5, 6]); lamp.color.set(0xff8030); lamp.position.set(-1, 1, -13); lamp.intensity = 60 + 14 * Math.sin(t * 17); c.pf(t);
    const bang = t - 3.4; c.door.rotation.y = -1.9 * smooth(2, 2.18, t); c.hole.material = bang > 0 && bang < .16 ? c.glow : E.DARKM;
    c.men.forEach((P, i) => {
      const w = [[1.25, -1.75], [1.25, -.85], [.55, -3.9]][i], go = clamp((t - 3.65 - i * .32) / .75, 0, 1); P.root.visible = go < 1;
      at(P, lerp(w[0], 2.6, smooth(.45, 1, go)), 0, lerp(w[1], -3, Math.min(1, go * 2)), go > .4 ? Math.PI / 2 : i === 2 ? .5 : Math.PI); pose(P, go > 0 ? 'run' : 'stand', t * 12 + i); if (!go) P.body.rotation.x = .15;
      if (i === 2 && t > 1.6 && t < 2.35) { const k = Math.sin(Math.PI * clamp((t - 1.75) / .5, 0, 1)); P.root.rotation.y = lerp(.5, 1.5, k); rx(P.lR, -1.6 * k, .4 * (1 - k)); }
    });
    const th = clamp((t - 2.7) / .45, 0, 1); c.can.visible = th > 0 && th < 1; c.can.position.set(lerp(1.1, 2, th), 1.3 - .8 * th * th, lerp(-2, -3, th)); c.can.rotation.set(t * 20, 0, t * 9);
    flash.color.set(0xfff4d8); flashAt(bang, .9, 1.4, -3, 130);
    cam(mix([-1.25, 1.75, 1.7], [-1.35, 1.6, .7], smooth(0, 5.5, t)), [1, 1.25, -2.9], 58, bang > 0 ? bang + .15 : t > 2 && t < 2.6 ? t - 1.7 : -1);
    return { white: bang > 0 ? .9 * Math.exp(-bang * 6) : 0 };
  };

  // ------------------------------------------------------------ inside the room
  cast('sweep', 'room', (g) => {
    const out = []; for (let i = 0; i < 9; i++) out.push(person(g, -4 + i, -3, i === 5 ? { kind: 'police' } : { top: E.CIV[i % 8], skin: [0xc9946c, 0xa87850, 0xe0b48c][i % 3] }));
    const men = [0, 1, 2].map(() => { const P = sas(g, 0, 0, true); torch(P, 6.5); return P; }); return { out, men, pf: puffs(g, 24, [[-5, 5], [.4, 3.4], [-2.6, 2.4]], .26) };
  });
  SHOTS.sweep = (c, t) => {
    mood(0x2a241e, 3, 15, 0xa8b0c0, 0x4a4038, 1.2, 0xffe0b0, .8, [2, 6, 8]); c.pf(t);
    c.out.forEach((P, i) => { pose(P, 'sit', t * 2 + i * 2); P.root.rotation.y = .3 * Math.sin(i * 5); });
    c.men.forEach((P, i) => { const k = smooth(i * .35, 2.6 + i * .35, t), e = [[-2.6, 1.1], [2.5, .8], [.2, 2.2]][i]; at(P, lerp(4.6, e[0], k), 0, lerp(3.4, e[1], k), Math.PI + .5 * Math.sin(t * 1.9 + i * 2.1)); pose(P, k < 1 ? 'walk' : 'stand', t * 8 + i); P.body.rotation.x = .12; });
    lamp.position.set(0, 2.2, .5); lamp.color.set(0xfff0c8); lamp.intensity = 9;
    if (t < 3) cam(mix([-5, 1.5, -1.7], [-4.3, 1.45, -1.3], t / 3), [1, 1.05, 1], 58); else cam(mix([3.9, 2.1, 4.2], [2.9, 2, 3.8], (t - 3) / 3), [-.8, .9, -1.8], 52);
    return { white: .85 * Math.exp(-t * 3) };
  };

  // ------------------------------------------------------------ man to man down the stairs
  const stepY = (x) => 3.9 - clamp((x + 4.2) / .6, 0, 14) * .3;
  cast('chain', 'stairs', (g) => ({ men: [-4.2, -1.8, .6, 3].map((x) => { const P = sas(g, x, -1.05); flipOut(P); return { P, x }; }), out: [...Array(7)].map((_, i) => person(g, 0, 0, i === 3 ? { kind: 'police' } : { top: E.CIV[(i * 3 + 1) % 8], skin: [0xc9946c, 0xa87850, 0xe0b48c][i % 3] })), pf: puffs(g, 12, [[-6, 5], [3, 6.5], [-1, .6]], .28) }));
  SHOTS.chain = (c, t) => {
    mood(0x2e2620, 7, 24, 0xd0c0a8, 0x5a4a3c, 1.5, 0xffd8a0, 1.6, [4, 8, 7]); c.pf(t); lamp.color.set(0xff8030); lamp.position.set(-7, 5.5, 1); lamp.intensity = 40 + 9 * Math.sin(t * 15);
    c.out.forEach((P, i) => { const x = -8.5 + t * 2.3 + (i - 3) * -1.9 + 3; at(P, x, stepY(x), .15, Math.PI / 2); pose(P, 'run', t * 9 + i * 1.3); P.body.rotation.x = .22; P.root.visible = x > -8.5 && x < 8; });
    c.men.forEach((m, i) => { at(m.P, m.x, stepY(m.x), -1, 0); pose(m.P, 'stand'); const u = Math.sin(t * 5 + i * 1.7); m.P.body.rotation.y = .6 * u; rx(m.P.aL, -1.35, -.25); rx(m.P.aR, -1.35 + .2 * u, -.25); });
    cam(mix([4.6, 2.9, 7.6], [3.2, 3.4, 6.6], smooth(0, 6.5, t)), mix([-1.2, 3.1, -.3], [.4, 2.6, -.3], smooth(0, 6.5, t)), 50); roll(-.05);
  };

  // ------------------------------------------------------------ walking away from it
  cast('hero', 'rear', (g) => ({ men: [-2.7, -.9, .9, 2.7].map((x) => ({ x, P: sas(g, x, 0, true) })), f: E.WX.map((x, i) => flames(g, x, 5, .1, 1.2, i === 1 ? 16 : 9)), p: E.WX.map((x) => plume(g, x, 7, .3, 14, 0x2e2b2a, .8)), h: E.WX.map((x) => box(g, 1.3, 2.7, .06, DARK, x, 6.2, .03)), ropes: [-3, 0, 3].map((x) => { const l = line(g); l([x, TOP, .3], [x + .1, 4.6, 1]); return l; }) }));
  SHOTS.hero = (c, t) => {
    EVE(0); E.sun.intensity = 1.5; c.f.forEach((f, i) => f(t * .6 + i, 1.1, 2.6)); c.p.forEach((p, i) => p(t * .6 + i * 2)); lamp.color.set(0xff7a20); lamp.position.set(0, 6, 3); lamp.intensity = 70;
    c.men.forEach((m, i) => { at(m.P, m.x * 1.05, 0, 9 + t * .8 - Math.abs(i - 1.5) * .5, 0); pose(m.P, 'walk', t * 2.6 + i * .8); m.P.head.rotation.y = .15 * Math.sin(t + i); });
    cam(mix([-.8, .6, 17.2], [.4, .75, 18.8], smooth(0, 7.5, t)), [0, 2.7, 6], 46);
    return { black: smooth(6.6, 7.4, t), notes: [] };
  };
  return { sas, at, line, shatter, flames, torch, puffs, beamMat, TOP };
}
