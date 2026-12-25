// Shots for full.json: the long, calm version. Loads raid.js for its sets, props and helpers, then adds its own shots.
import raid from './raid.js';
export default function (E) {
  const H = raid(E);
  const { THREE, scene, camera, SETS, SHOTS, casts, cast, G, C, box, cyl, ball, person, pose, rx, lam, basic, tex, noise, px, col, rnd, clamp, smooth, lerp, mix, cam, mood, flash, flashAt, lamp, blast, plume, CIV, WX, DUSK, DAY, wave } = E;
  const { sas, at, line, shatter, flames, torch, puffs, TOP } = H;
  const DARK = basic({ color: 0x120a06 }), SKIN = [0xc9946c, 0xa87850, 0xe0b48c], HAIR = [0x2a1d16, 0x50341e, 0x8a8078];
  const EVE = (win = .3) => mood(0xb79a8c, 24, 95, 0xe8dcd8, 0x5c5558, 1.55, 0xffcfa0, 1.9, [-12, 9, 12], win);
  const INSIDE = (k = 1) => mood(0x1e2024, 4, 25, 0xb0b8c4, 0x524e4c, 1.6 * k, 0xe8d8c0, .9 * k, [2, 6, 6]);
  const civ = (g, i, x = 0, z = 0) => person(g, x, z, { top: CIV[(i * 3 + 1) % 8], skin: SKIN[i % 3], hair: HAIR[(i * 2) % 3] });
  const mark = (s, i) => (s.vo?.[i]?.[0]) ?? 1e9;                                                                   // when narration line i starts

  // ------------------------------------------------------------ people, moving carefully
  function aim(P, d = 0, low = 0) {                                                                                 // weapon up, slow walk; d = metres walked
    pose(P, 'stand'); const f = d * 6, a = d ? .3 : 0;
    P.body.position.y = .84 - low * .26 + .012 * Math.cos(f * 2) * (d ? 1 : 0); P.body.rotation.x = .13 + low * .1;
    rx(P.lL, -.2 - a * Math.sin(f) - low * 1.15, .34 + .22 * Math.max(0, Math.cos(f)) * (d ? 1 : 0) + low * 1.1); rx(P.lR, -.05 + a * Math.sin(f) - low * .3, .34 + .22 * Math.max(0, -Math.cos(f)) * (d ? 1 : 0) + low * 1.15);
    rx(P.aL, -1.3, -.4); P.aL[0].rotation.z = -.4; rx(P.aR, -.75, -1.35); P.aR[0].rotation.z = .12; if (P.gun) P.gun.position.set(-.06, .5, .36); P.head.rotation.set(.02, 0, 0);
  }
  const stroll = (P, d) => { pose(P, 'walk', d * 5.2); P.body.rotation.x = .1; P.body.position.y = .87; };         // hurried but not cartoonish
  const lie = (P, k, twist = .3) => { if (P.gun) P.gun.visible = k < .5; P.root.rotation.order = 'YXZ'; P.root.rotation.x = -1.5 * k; P.root.position.y += .1 * k; rx(P.lL, -.5 * k, .7 * k); rx(P.aL, -.5 - .6 * k, -.3); P.aL[0].rotation.z = .9 * k; P.head.rotation.y = twist * k; };
  const fallK = (dt) => dt <= 0 ? 0 : clamp(dt / .85, 0, 1) ** 1.7;
  const muzMat = [basic({ color: 0xfff6d0, fog: false }), basic({ color: 0xffc050, fog: false })];
  const muzzle = (P) => { const m = G(P.gun, 0, .01, .46); for (let i = 0; i < 4; i++) box(m, .05, .05, .22 + (i % 2) * .1, muzMat[i % 2], 0, 0, .06).rotation.set(i * .5 - .7, (i % 2 - .5) * .9, i); m.visible = false; return m; };
  const shots = (list) => { const o = []; for (const [t0, n, gap = .085] of list) for (let i = 0; i < n; i++) o.push(t0 + i * gap); return o; };
  function fire(P, m, t, times, k = 26) { const on = times.some((x) => t >= x && t < x + .045); m.visible = on; m.rotation.z = Math.floor(t * 40); if (on) { P.gun.getWorldPosition(flash.position); flash.position.y += .1; flash.color.set(0xffc870); flash.intensity = k; P.body.rotation.x -= .02; } return on; }
  const hang = (P, t) => { pose(P, 'abseil', 0); P.body.rotation.x = -.18 + .04 * Math.sin(t * .9); rx(P.lL, -.35 - .12 * Math.sin(t * 1.3), .5); rx(P.lR, -.2 + .12 * Math.sin(t * 1.3 + .8), .6); rx(P.aR, -2.55 + .12 * Math.sin(t * 2.2), -.35); rx(P.aL, -2.4 + .1 * Math.sin(t * 1.7 + 1), -.4); };
  const glow = (t, x, y, z, k = 40) => { lamp.color.set(0xff7a28); lamp.position.set(x, y, z); lamp.intensity = k + k * .18 * Math.sin(t * 11) * Math.sin(t * 4.3); };

  SETS.board = G(scene); box(SETS.board, 60, .1, 40, 0x24282e, 0, -.05, 0);
  const STUDIO = () => mood(0x1e242c, 10, 44, 0xd0dcf0, 0x74747e, 3.9, 0xffe6c0, 5.8, [4, 6, 7]);

  // ============================================================ BRIEFING
  cast('lineup', 'board', (g) => ({ men: [...Array(10)].map((_, i) => sas(g, (i % 5 - 2) * 1.35 + (i > 4 ? .6 : 0), i > 4 ? -1.5 : 0, true)) }));
  SHOTS.lineup = (c, t, s) => { STUDIO(); c.men.forEach((P, i) => { pose(P, 'stand'); P.head.rotation.y = .06 * Math.sin(t * .5 + i * 2); }); const k = t / s.dur; cam(mix([-3.6, 1.5, 4.8], [2.4, 1.6, 4.2], k), mix([-1, 1.25, 0], [.6, 1.25, 0], k), 44); };

  cast('teams', 'plan', (g) => {
    const arrow = (c) => { const a = G(g), m = basic({ color: c, fog: false }); box(a, .4, .4, 3.4, m, 0, 0, -2.6); const h = cyl(a, 0, .85, 1.5, 6, m, 0, 0, -.6); h.rotation.x = Math.PI / 2; return a; };
    const slab = (y, h, c) => box(g, 8.9, h, 10.9, basic({ color: c, transparent: true, opacity: .16, depthWrite: false }), 0, y, 0);
    return { a: [arrow(0xfff21a), arrow(0xff6a50), arrow(0x60b0ff), arrow(0x60b0ff)], red: slab(13.1, 9.8, 0xff5040), blue: slab(4.1, 8, 0x50a0ff) };
  });
  SHOTS.teams = (c, t, s) => {
    mood(0x081420, 34, 100, 0xffffff, 0x8090a0, 1.6, 0xffffff, 1, [5, 9, 8]);
    const pos = [[0, 20, 0, Math.PI / 2, 0], [0, 10, -7, 0, 0], [0, 1.7, -7, 0, 0], [0, 6.2, 7.8, 0, Math.PI]], T = [2, 3, 4, 5].map((i) => mark(s, i));
    c.a.forEach((a, i) => { const k = smooth(T[i], T[i] + .8, t), [x, y, z, p, r] = pos[i]; a.visible = k > 0; a.position.set(x, y, z); a.rotation.set(p, r, 0); a.scale.setScalar(Math.max(.01, k)); });
    c.red.visible = t > mark(s, 0) + 1.6; c.blue.visible = t > mark(s, 1);
    const an = lerp(-.5, 1.4, smooth(0, mark(s, 2), t)) + .004 * t; cam([Math.sin(an) * 41, 13, Math.cos(an) * 41], [0, 11, 0], 46);
    const L = [['SKYLIGHT', [0, 22.5, 0], 150, -20], ['ROPES', [0, 10, -11], 60, -90], ['GARDEN DOORS', [0, 1.7, -11], 40, 80], ['FRONT BALCONY', [0, 6.2, 11.8], -50, -110]], N = L.filter((_, i) => t > T[i] + .5).map(([text, p, dx, dy]) => ({ text, p, dx, dy }));
    if (c.red.visible && t < T[0]) N.push({ text: 'RED TEAM', p: [0, 14, 0], dx: 420, dy: -110 }); if (c.blue.visible && t < T[0]) N.push({ text: 'BLUE TEAM', p: [0, 4, 0], dx: 420, dy: 60 });
    return { notes: N };
  };

  cast('ways', 'board', (g) => {
    const win = (x) => { const w = G(g, x, 0, 0); for (const s of [-1, 1]) box(w, .16, 2.9, .2, 0xe8e2d2, s * .78, 1.45, 0); for (const y of [.08, 1.45, 2.85]) box(w, 1.6, .14, .2, 0xe8e2d2, 0, y, 0); box(w, .07, 2.8, .1, 0xe8e2d2, 0, 1.45, 0); box(w, 1.45, 2.75, .03, basic({ color: 0x4e6674 }), 0, 1.45, -.02); return w; };
    const a = win(-2.6); win(2.2); const f = G(a, 0, 1.45, .16); for (const s of [-1, 1]) { box(f, .13, 2.5, .09, 0x4a5232, s * .56, 0, 0); box(f, 1.22, .13, .09, 0x4a5232, 0, s * 1.2, 0); } for (const y of [-.8, .8]) for (const s of [-1, 1]) box(f, .18, .1, .11, 0xd8d0a0, s * .56, y, .01);
    const h = G(g, 3.35, 0, .55); h.rotation.set(-.2, 0, .12); box(h, .07, 1.3, .07, 0xa8743e, 0, .75, 0); box(h, .42, .19, .19, 0x767d86, 0, 1.42, 0); return {};
  });
  SHOTS.ways = (c, t, s) => { STUDIO(); const m = mark(s, 2), k = smooth(m - .6, m + 2, t); cam(mix(mix([-1.2, 1.7, 4.6], [-1.6, 1.6, 4], smooth(0, m, t)), mix([3.3, 1.6, 4.4], [3.1, 1.5, 3.8], smooth(m, s.dur, t)), k), mix([-2.4, 1.4, 0], [2.7, 1.3, .1], k), 44); return { notes: t > mark(s, 1) + .4 && t < m - .4 ? [{ text: 'FRAME CHARGE', p: [-2.05, 2.1, .2], dx: 260, dy: -90 }] : t > m + 2 ? [{ text: 'SLEDGEHAMMER', p: [3.2, 1.45, .3], dx: 170, dy: -180 }] : [] }; };

  SHOTS.gear = (c, t, s) => {
    STUDIO(); pose(c.P, 'stand'); c.P.root.rotation.y = -.55 + t * .035; c.P.root.updateMatrixWorld(true);
    const k = [[[-1.2, 1.45, 3.2], [.1, 1.05, 0]], [[.7, 1.75, 1.45], [.1, 1.58, 0]], [[-.3, 1.4, 1.9], [0, 1.2, .1]], [[-.6, 1.2, 1.6], [.05, 1.1, .1]]], T = [0, 1, 2, 3].map((i) => mark(s, i));
    let i = 0; while (i < 3 && t >= T[i + 1] - .5) i++; const j = Math.max(0, i - 1), b = i ? smooth(T[i] - .5, T[i] + 1.1, t) : 1; cam(mix(k[j][0], k[i][0], b), mix(k[j][1], k[i][1], b), 42);
    const w = (o, x, y, z) => { const v = new THREE.Vector3(x, y, z); o.localToWorld(v); return [v.x, v.y, v.z]; };
    const N = [null, { text: 'RESPIRATOR', p: w(c.P.head, .06, .18, .16), dx: 250, dy: -170 }, { text: 'BODY ARMOUR', p: w(c.P.body, .16, .42, .17), dx: 270, dy: -160 }, { text: 'STUN GRENADES', p: w(c.P.body, .14, .19, .24), dx: 250, dy: 170 }];
    return { notes: N[i] && t > T[i] + 1 ? [N[i]] : [] };
  };
  SHOTS.gear.cast = 'kit';
  SHOTS.arms = (c, t, s) => {                                                                                      // the turntable shot from raid.js, stretched to follow the narration
    const x = [0, mark(s, 1), mark(s, 2), mark(s, 3), mark(s, 4), s.dur], y = [0, 1.6, 2.9, 6.02, 9.8, 13.6]; let i = 0; while (i < 4 && t >= x[i + 1]) i++;
    return SHOTS.guns(casts.guns, lerp(y[i], y[i + 1], clamp((t - x[i]) / (x[i + 1] - x[i]), 0, .9999)), { dur: 14 });
  };
  SHOTS.arms.cast = 'guns';

  cast('faces', 'board', (g) => {
    const tx = tex(210, 120, (c) => { noise(c, 0, 0, 210, 120, 0x8a6e4c, .05); for (let i = 0; i < 26; i++) { const r = i / 7 | 0, x = 6 + (i % 7) * 29 + (r === 3 ? 29 : 0), y = 3 + r * 29; px(c, x, y, col(0xf0ece0), 23, 26); px(c, x + 2, y + 2, col([0x8a98a0, 0x9aa08c, 0xa09488][i % 3]), 19, 19); const sk = i === 9 ? SKIN[2] : SKIN[i % 3], cop = i === 9; px(c, x + 5, y + 15, col(cop ? 0x1c2a4a : CIV[(i * 3 + 1) % 8]), 13, 6); px(c, x + 7, y + 6, col(sk), 9, 10); px(c, x + 7, y + 4, col(cop ? 0x141c30 : HAIR[(i * 2) % 3]), 9, cop ? 4 : 3); px(c, x + 9, y + 10, '#1a1210'); px(c, x + 13, y + 10, '#1a1210'); px(c, x + 10, y + 14, col(sk, .7), 3, 1); px(c, x + 10, y, col(0xc03030), 2, 2); } });
    box(g, 7, 4, .1, lam({ map: tx }), 0, 2.5, -1); box(g, 7.3, 4.3, .06, 0x4a3018, 0, 2.5, -1.05); const P = sas(g, 2.7, .7), Q = sas(g, 3.6, 1.1); return { P, Q };
  });
  SHOTS.faces = (c, t, s) => { STUDIO(); const k = t / s.dur; for (const [P, r] of [[c.P, -2.7], [c.Q, -2.5]]) { pose(P, 'stand'); P.root.rotation.y = r; P.head.rotation.y = .15 * Math.sin(t * .5 + r * 5); } cam(mix([-1.6, 2.6, 3.4], [1.1, 2.3, 5.2], k), mix([-1.3, 2.8, -1], [.6, 2.2, -1], k), 46); };

  // ============================================================ THE RAID, outside
  const roofRope = (g, x) => { const r = line(g); r([x, 18.12, -5], [x, 18.95, -.1]); cyl(g, .26, .26, .12, 8, 0xe8dcb8, x + .3, 18.1, -1.6); };
  cast('wait', 'rear', (g) => { for (const x of [-3, 0, 3]) roofRope(g, x); return { men: [-3.3, -.3, 2.7, -1.8, 1.3].map((x, i) => ({ x, z: i > 2 ? -2.6 : -1.15, P: sas(g, x, 0, true) })) }; });
  SHOTS.wait = (c, t, s) => {
    EVE(); c.men.forEach((m, i) => { at(m.P, m.x, 18, m.z, .1 * (i - 2)); pose(m.P, 'crouch'); m.P.head.rotation.y = .3 * Math.sin(t * .35 + i * 1.7); m.P.body.position.y += .006 * Math.sin(t * 1.6 + i); });
    const h = s.dur * .55; if (t < h) cam(mix([-7.4, 21.6, 3.4], [-6, 21, 3.1], t / h), [-.6, 18.8, -1.8], 46); else cam(mix([1.2, 19.5, 1.9], [.7, 19.4, 1.8], (t - h) / (s.dur - h)), [-.6, 18.95, -1.2], 48);
  };

  cast('over', 'rear', (g) => ({ men: [-3, 0, 3].map((x) => ({ x, P: sas(g, x, 0, true), r: line(g), r2: line(g) })) }));
  SHOTS.over = (c, t, s) => {
    EVE();
    c.men.forEach((m, i) => { const k = smooth(1.5 + i * .5, 5 + i * .5, t), d = Math.max(0, t - 6 - i * .45), y = 18.86 - k * .15 - 1.1 * d, b = k;
      at(m.P, m.x, y, lerp(-.15, .52, k) + .3 * smooth(0, 1, d), Math.PI); pose(m.P, 'abseil', 0); m.P.body.rotation.x = -.5 * k; const st = d ? .16 * Math.sin(d * 5) : 0; rx(m.P.lL, -.8 * b + st, .3 * b); rx(m.P.lR, -.8 * b - st, .3 * b);
      const z = lerp(.05, .8, k); m.r([m.x, 18.12, -5], [m.x, Math.max(18.9, y + 1), .05]); m.r2([m.x, Math.max(18.9, y + 1), .05], [m.x + .1, Math.min(y + .9, 18), z]); });
    if (t < 5.6) cam(mix([-6.4, 20.2, 3.6], [-5.4, 20, 3.4], t / 5.6), [-.6, 19.4, -.1], 46); else cam(mix([5.8, 17, 5.6], [5.4, 16.6, 5.4], (t - 5.6) / (s.dur - 5.6)), [0, 18, .4], 50);
  };

  // one continuous descent. Outer two reach the first-floor terrace, the middle man's rope jams at 9.3 m
  cast('descend', 'rear', (g) => ({ men: [-3, 0, 3].map((x) => ({ x, P: sas(g, x, 0, true), r: line(g), r2: line(g) })) }));
  SHOTS.descend = (c, t, s) => {
    EVE();
    c.men.forEach((m, i) => {
      const end = i === 1 ? 9.3 : 4.5, p = Math.max(0, t - i * .4) / 2.3, n = Math.floor(p), f = p - n, raw = 17 - 1.9 * (n + smooth(.05, .8, f)), y = Math.max(end, raw), on = raw > end + .05, kick = on ? .75 * Math.sin(Math.PI * clamp(f / .85, 0, 1)) : 0, land = !on && i !== 1;
      at(m.P, m.x, y, (land ? 1.15 : .95) + kick, Math.PI); if (land) { aim(m.P, 0, .5); } else if (!on) hang(m.P, t); else { pose(m.P, 'abseil', 0); rx(m.P.lL, -.95 + .15 * kick, .35 + .3 * kick); rx(m.P.lR, -.95, .35 + .4 * kick); }
      m.r([m.x, TOP, .3], [m.x, y + 1.05, .9 + kick]); m.r2([m.x + .1, y + .9, .95 + kick], [m.x + .1, 4.6, 1.3]);
    });
    const a = 6, b = 13; if (t < a) cam(mix([1, 21.4, 3.6], [1, 20.2, 3.8], t / a), mix([.8, 9, 1.4], [.8, 6, 1.6], t / a), 58); else if (t < b) cam(mix([-6.5, 4.4, 14.5], [-5.4, 4.7, 13.5], (t - a) / (b - a)), mix([0, 11.5, 0], [0, 9, 0], (t - a) / (b - a)), 50); else cam(mix([-5.4, 5.6, 6.4], [-4.8, 5.8, 6], (t - b) / (s.dur - b)), [-.6, 7.4, .8], 54);
  };

  cast('jam', 'rear', (g) => ({ P: sas(g, 0, 0, true), r: line(g), knot: ball(g, .13, 0xe8dcb8), Q: sas(g, 3, 0, true), q: line(g), A: sas(g, -3, 0, true), gl: shatter(g, 3, 9.9, .1, 1.2, 1.6, 34), hole: box(g, 1.25, 2, .06, DARK, 3, 9.9, .02) }));
  SHOTS.jam = (c, t, s) => {
    EVE(); const hit = s.hit, sw = .16 * Math.sin(t * .95), hy = 9.3; at(c.P, sw, hy, 1.15, Math.PI + .35 * Math.sin(t * .6)); hang(c.P, t); c.r([0, TOP, .3], [sw, hy + 1.25, 1.1]); c.knot.position.set(sw, hy + 1.5, 1.08);
    at(c.A, -3, 4.5, 1.2, Math.PI - .4); aim(c.A, 0, 0); c.A.head.rotation.x = -.6;
    const k = smooth(hit - 5.5, hit - 1.6, t), sz = t > hit - 1.6 && t < hit ? .9 * Math.sin(Math.PI * (t - hit + 1.6) / 1.6) : 0, qy = lerp(14.5, 9.5, k); at(c.Q, 3, qy, .95 + sz, Math.PI + .25); pose(c.Q, 'abseil', 0); if (t > hit - .4) rx(c.Q.lR, -1.45, .1); c.q([3, TOP, .3], [3, qy + 1.05, .9 + sz]);
    c.gl(t - hit, -5); c.hole.visible = t >= hit; const m = hit - 5; if (t < m) cam(mix([-3.4, 10.6, 6], [-2.6, 10.3, 5], t / m), [.1, 10.3, .8], 48); else cam(mix([7.2, 10.2, 5.4], [6.6, 10.2, 4.8], (t - m) / (s.dur - m)), [2, 10.1, .6], 50);
  };

  // upstairs room: the leader on the telephone, then the struggle with the constable
  cast('phone', 'room', (g) => { const L = person(g, 3.2, -1.6, { kind: 'gunman', top: 0x5a6040 }), h = box(L.aR[1], .07, .24, .07, 0xd8d0b8, 0, -.3, .03); return { L, h, K: person(g, .6, -2.9, { kind: 'police' }), out: [0, 1, 2, 3].map((i) => civ(g, i, -3.6 + i * .95, -3)) }; });
  SHOTS.phone = (c, t, s) => {
    mood(0x1a1512, 9, 26, 0xd8ccb8, 0x5a4a3c, 1.15, 0xffe8c8, .8, [2, 6, 8]); lamp.position.set(0, 3.5, 0); lamp.intensity = 20;
    const k = smooth(s.hit + .4, s.hit + 1.1, t), go = Math.max(0, t - s.hit - 2.6), d = Math.min(3.4, go * 1.1); at(c.L, 3.2 - d * .9, 0, -1.6 + d * .55, lerp(1.45, -1.1, k)); c.h.visible = t < s.hit + 1.7;
    if (go > 0) { stroll(c.L, go < 3.1 ? d : 0); rx(c.L.aL, -.75, -.75); rx(c.L.aR, -.35, -1.2); c.L.gun.visible = true; } else { pose(c.L, 'stand'); if (t < s.hit + 1.7) { rx(c.L.aR, -1.1, -2.1); c.L.aR[0].rotation.z = -.2; } }
    pose(c.K, 'sit', 0); c.K.head.rotation.set(.05, .5 * k + .2, 0); c.out.forEach((P, i) => { pose(P, 'sit', t * .4 + i); P.head.rotation.y = .4 * k; }); cam(mix([-1.2, 1.9, 3.6], [-.4, 1.8, 2.8], t / s.dur), mix([2.2, 1.2, -1.8], [1.4, 1.1, -1.6], smooth(s.hit, s.dur, t)), 48);
  };

  SHOTS.sky = (c, t, s) => {
    const dt = t - s.blast; EVE(dt > .3 ? 0 : .5); c.men.forEach((P, i) => { at(P, i ? 2.4 : -2.6, 18, -1.2, i ? .35 : -.35); aim(P, 0, 1); P.body.rotation.x = .5; P.head.rotation.x = .35; });
    c.fx(dt); c.glass.visible = c.ch.visible = dt < 0; flashAt(dt, 0, 20.5, -4.5, 320); if (dt < 2.6) cam(mix([-4.8, 20.9, 4], [-4.2, 21.3, 5], smooth(0, s.dur, t)), [0, 19.4, -4], 50, dt); else cam(mix([-11, 5, 27], [-9, 5.4, 25], (dt - 2.6) / (s.dur - s.blast - 2.6)), [0, 10.5, 0], 48);
  };
  SHOTS.sky.cast = 'skylight';

  // sledgehammers, slow and heavy
  SHOTS.break_in = (c, t, s) => {
    EVE(0); at(c.H, .1 * Math.sin(t * .9), 9.3, 1.15, Math.PI + .3 * Math.sin(t * .6)); hang(c.H, t); c.r([0, TOP, .3], [c.H.root.position.x, 10.5, 1.1]);
    const h = s.hits; let a = -.7; for (const x of h) { const d = t - x; if (d > -1.7 && d <= -.24) a = lerp(-.7, -2.75, smooth(-1.7, -.5, d)); else if (d > -.24 && d < .9) a = d < 0 ? lerp(-2.75, -1.4, ((d + .24) / .24) ** 2) : lerp(-1.4, -.7, smooth(.2, .9, d)); }
    const e = h[h.length - 1], back = smooth(e + .8, e + 2.2, t), A = c.A; A.gun.visible = false; at(A, lerp(-.15, -1.9, back), 4.5, 1.35, Math.PI + .3 * Math.sin(Math.PI * back)); pose(A, 'stand'); rx(A.aR, a, -.2); rx(A.aL, a, -.2); A.aL[0].rotation.z = -.35; A.aR[0].rotation.z = .2; A.body.rotation.x = clamp((a + 1.4) * .16, -.22, .12); rx(A.lL, -.25, .2); rx(A.lR, .18, .1); if (back) { rx(A.aR, lerp(a, -.4, back), -.4); rx(A.aL, lerp(a, -.4, back), -.4); }
    const th = t - (e + 2.8), bang = th - 1.3, B = c.B, go = Math.max(0, bang - .7), d = go * .95; const bx = Math.max(0, 1.75 - d); at(B, bx, 4.5, bx > 0 ? 1.15 : 1.15 - (d - 1.75), bx > 0 ? (go > 0 ? -Math.PI / 2 : Math.PI + .3) : Math.PI); aim(B, go ? d : 0, go ? 0 : .5); B.root.visible = d < 3.2;
    if (th > -.7 && th < .7) rx(B.aR, lerp(-2.3, -1, smooth(-.15, .15, th)), -.25); c.can.visible = th > 0 && th < .55; c.can.position.set(lerp(1.5, .1, th / .55), 6.1 + .9 * th - 2.4 * th * th, lerp(1, 0, th / .55)); c.can.rotation.set(t * 9, 0, t * 6);
    c.cracks.visible = t >= h[1] && t < e; c.hole.visible = t >= e; c.s1(t - h[1]); c.s2(t - e); flashAt(bang, 0, 6.2, 1, 170); const m = e + 1.6; if (t < m) cam(mix([4.4, 6.6, 5.6], [3.6, 6.4, 4.8], t / m), [-.1, 6.5, .7], 50); else cam(mix([-3.6, 6.8, 7], [-3, 6.6, 6.4], (t - m) / (s.dur - m)), [.2, 6.1, .5], 48, bang);
    return { white: bang > 0 ? .5 * Math.exp(-bang * 5) : 0 };
  };
  SHOTS.break_in.cast = 'hammer';

  SHOTS.setcharge = (c, t, s) => {
    EVE(0); wave(t * .6); const k = smooth(.5, 3, t), T1 = s.dur - 4.6, d = Math.max(0, t - T1) * .85, x = Math.max(-2.4, -d); c.f.visible = true; c.f.position.set(0, 6.2, lerp(.8, .12, k)); c.hole.visible = false; c.fx(-1); c.sh(-1);
    c.A.root.visible = c.B.root.visible = true; at(c.A, x, 4.52, lerp(1.35, .85, smooth(0, 1.4, d)), d ? (x > -2.4 ? -Math.PI / 2 : .4) : Math.PI); if (!d) { pose(c.A, 'stand'); rx(c.A.aL, -1.65, -.12); rx(c.A.aR, -1.65, -.12); c.A.gun.visible = false; } else { c.A.gun.visible = true; aim(c.A, x > -2.4 ? d : 0, x > -2.4 ? .15 : .9); }
    at(c.B, 2.6, 4.52, .8, .3); aim(c.B, 0, .9); at(c.D, -3.4, 4.52, .8, -.4); aim(c.D, 0, .9); c.w([.6, 5, .15], [2.3, 4.75, .8]); cam(mix([2.7, 7, 5], [1.7, 6.7, 4.6], t / s.dur), mix([-.1, 6.1, .5], [-.8, 5.8, .5], smooth(T1, s.dur, t)), 48);
  };
  SHOTS.setcharge.cast = 'frame';

  SHOTS.blowfront = (c, t, s) => {                                                                                 // the original balcony shot, given time to breathe
    EVE(0); wave(t); const dt = t - s.blast; c.men.forEach((P, i) => { const x0 = [-1.75, -2.6, 3.1, 3.9][i], g = Math.max(0, dt - 1.6 - i * 1.5) * .95, L = Math.abs(x0), w = Math.min(g, L), z = .85 - Math.max(0, g - L); at(P, x0 - Math.sign(x0) * w, 4.52, z, g > L ? Math.PI : i < 2 ? (g ? Math.PI / 2 : -.5) : (g ? -Math.PI / 2 : .5)); aim(P, g, g ? 0 : .9); P.root.visible = z > -.9; });
    c.fx(dt); c.hole.visible = dt >= 0; c.charge.visible = dt < 0; flashAt(dt, 0, 6.3, 3.4, 230); c.smoke(t); for (const m of c.g.children) if (m.material?.transparent && m.material.opacity === .75) m.visible = dt > 1.5; cam(mix([-3.6, 3.4, 16], [-2.8, 4.2, 12.4], smooth(0, s.dur, t)), mix([0, 5.6, 0], [0, 6, 0], smooth(0, s.dur, t)), 42, dt); return { live: true };
  };
  SHOTS.blowfront.cast = 'balcony';

  SHOTS.hangfire = (c, t, s) => {
    EVE(0); c.f1(t * .7, 1, 2.3); c.f2(t * .7 + 3, .75); glow(t, 0, 6.2, 1.8, 26);
    const d = Math.max(0, t - s.cut), sw = .25 * Math.sin(t * 1.1), y = Math.max(4.5, 8.2 - 4.9 * d * d), land = y <= 4.5, up = smooth(1.9, 3.6, d), w = Math.max(0, d - 3.8) * .8; at(c.P, .25 + sw * (d ? .3 : 1) + (land ? Math.min(1, d) * .7 : 0), y, Math.max(1.45 - 0 * w, 1), Math.PI + .3 * Math.sin(t * .7)); if (land) { aim(c.P, 0, 1 - up); c.P.body.rotation.x += .35 * (1 - up); } else hang(c.P, t);
    if (w) { at(c.P, .95 + Math.min(w, 2.05), 4.5, 1.45, Math.PI / 2); aim(c.P, w < 2.05 ? w : 0, 0); } c.r([0, TOP, .3], d ? [.25 * Math.sin(t * 1.5) * Math.exp(-d * .4), 11.2, .6] : [.25 + sw, y + 1.2, 1.4]); c.end([.25 + sw, y + 1.1, 1.4], [.25 + sw, y + 1.25, 1.4]);
    at(c.Q, 2.9, 4.5, 1.3, -1.7); aim(c.Q, 0, 0); rx(c.Q.aL, d && d < 3 ? -1.2 : -1.3, -.3); c.Q.head.rotation.x = land ? .1 : -.45; cam(mix([-4.8, 5.5, 8], [-3.6, 5.8, 7], t / s.dur), mix([.2, 7.8, .6], [.5, 6, .8], smooth(s.cut - .3, s.cut + 1.2, t)), 50);
  };
  SHOTS.hangfire.cast = 'burn';

  // ============================================================ inside
  cast('struggle', 'room', (g) => { const S = sas(g, 5, 1, true), Q = sas(g, 5.4, 1.6, true); torch(S, 5); torch(Q, 5); const L = person(g, 0, 0, { kind: 'gunman', top: 0x5a6040 }); return { S, Q, L, ms: muzzle(S), K: person(g, -3, -1, { kind: 'police' }), pf: puffs(g, 16, [[-5, 5], [1.2, 3.6], [-2.6, 2]], .2) }; });
  SHOTS.struggle = (c, t, s) => {
    INSIDE(1.15); c.pf(t * .5); glow(t, 5.4, 2.6, 3, 16); const [A, B, F] = s.beats, r = smooth(A, A + .9, t), rel = smooth(B, B + 1.6, t), w = Math.sin(t * 5) * .06 * r * (1 - rel);
    at(c.L, .1 - .35 * r + w, 0, 0, lerp(1.5, .9, r) + .5 * rel); aim(c.L, 0, 0); if (r > .5 && !rel) { rx(c.L.aL, -2 + w * 4, -.4); rx(c.L.aR, -1.9 - w * 4, -.5); c.L.body.rotation.x = -.12; } const fk = fallK(t - F - .12); if (fk) lie(c.L, fk);
    at(c.K, lerp(lerp(-3.2, -.55, r), -2.8, rel) + w, 0, lerp(lerp(-1.1, -.05, r), -1.4, rel), 1.45); stroll(c.K, t < A ? 0 : lerp(0, 2.8, r) + rel * 2.6); if (t < A) pose(c.K, 'stand'); if (r > .6 && rel < .5) { rx(c.K.aL, -1.7, -.5); rx(c.K.aR, -1.55, -.5); }
    for (const [P, o, x, z] of [[c.S, 0, 2.5, .6], [c.Q, 1.3, 3.2, 1.7]]) { const d = clamp((t - A - 1.2 - o) * .8, 0, 3); at(P, x + 3 - d, 0, z, -Math.PI / 2 - .12); aim(P, d < 3 ? d : 0, 0); } fire(c.S, c.ms, t, shots([[F, 3]]), 30); cam(mix([-2.6, 1.9, 5], [-1.6, 1.8, 4.4], t / s.dur), mix([-.4, 1.1, -.2], [.4, 1, 0], smooth(A, F, t)), 50);
  };

  const hallDoor = (g, side, z) => { const p = G(g, side * 1.72, 0, z + .55); box(p, .08, 2.35, 1.1, 0x5e3e26, -side * .06, 1.18, -.55); box(p, .08, .08, .08, 0xd8b048, -side * .13, 1.1, -.95); return p; };
  cast('clear', 'hall', (g) => { const men = [0, 1, 2, 3].map(() => { const P = sas(g, 0, 0, true); torch(P, 6); return P; }); return { men, door: hallDoor(g, 1, -3), hole: box(g, .1, 2.35, 1.1, basic({ color: 0x0c0a08 }), 1.72, 1.18, -3), pf: puffs(g, 22, [[-1.5, 1.5], [1.5, 3.2], [-17, 1]], .24), can: cyl(g, .07, .07, .22, 6, 0x59614a) }; });
  SHOTS.clear = (c, t, s) => {
    INSIDE(); c.pf(t * .5); glow(t, -1, 1.2, -17, 30); const W = 9, v = .5, bang = t - 14.6;
    const goal = [[-.75, -2.9], [1.15, -1.75], [1.2, -.75], [-.8, -.6]];
    c.men.forEach((P, i) => { const [x, z] = goal[i], d = Math.min(t, W + i * .2) * v, z0 = z + (W + i * .2) * v; let X = x, Z = z0 - d, r = Math.PI + .1 * Math.sin(t * .6 + i * 2), D = t < W + i * .2 ? d : 0, low = 0, vis = true;
      if (i === 1 || i === 2) { const g0 = 15.6 + (i - 1) * 1.1, a = clamp((t - g0) * .75, 0, 3), b = clamp((t - 21.5 - (2 - i) * 1.2) * .75, 0, 3), q = a - b; if (a > 0) { const n = Math.abs(z + 3); Z = z - Math.min(q, n); X = x + Math.max(0, q - n); r = b > 0 ? -Math.PI / 2 : q > n - .3 ? Math.PI / 2 : Math.PI; D = q > .01 && q < 2.99 ? a + b : 0; vis = X < 2.2; } }
      if (i === 0 || i === 3) { const e = Math.max(0, t - 25.5 - i * .3) * v; if (e) { Z = z - e; D = e; } } at(P, X, 0, Z, r); aim(P, D, low); P.root.visible = vis; });
    c.door.rotation.y = -1.5 * smooth(11, 12.6, t); const th = clamp((t - 13.4) / .6, 0, 1); if (t > 10.8 && t < 13.9) rx(c.men[1].aL, -1.5, -.05); c.can.visible = th > 0 && th < 1; c.can.position.set(lerp(1.2, 2.1, th), 1.3 - .7 * th * th, lerp(-2.1, -3, th));
    flash.color.set(0xfff4d8); flashAt(bang, 1.1, 1.4, -3, 80); cam([lerp(-.2, -1.15, smooth(4, 10, t)), 1.62 + .012 * Math.sin(t * 3), lerp(7.2, 2.4, smooth(0, 10.5, t)) - Math.max(0, t - 25.5) * .4], mix([0, 1.35, -5], [.8, 1.2, -3.2], smooth(5, 11, t)), 54, bang); return { white: bang > 0 ? .55 * Math.exp(-bang * 5) : 0 };
  };

  cast('gunfight', 'hall', (g) => { const men = [0, 1, 2].map(() => { const P = sas(g, 0, 0, true); torch(P, 7); return { P, m: muzzle(P) }; }); const bad = [0x5a6040, 0x6a5038].map((top, i) => { const P = person(g, 0, 0, { kind: 'gunman', top, scarf: i ? 0xd0c8b0 : 0xa03a30 }); return { P, m: muzzle(P) }; }); return { men, bad, holes: [box(g, .1, 2.35, 1.1, basic({ color: 0x0c0a08 }), -1.7, 1.18, -8), box(g, .1, 2.35, 1.1, basic({ color: 0x0c0a08 }), 1.7, 1.18, -8)], pf: puffs(g, 20, [[-1.5, 1.5], [2.1, 3.3], [-18, -1]], .2), sp: [...Array(8)].map(() => box(g, .05, .05, .05, 0xc8c0a8)) }; });
  SHOTS.gunfight = (c, t, s) => {
    INSIDE(1.15); scene.fog.far = 32; c.pf(t * .5); glow(t, 1, 1.4, -18, 30); const a = 7.2, b = 16.6, G1 = shots([[a, 3, .13], [a + .8, 4, .13]]), G2 = shots([[b, 4, .13]]), R = [shots([[a + 1.9, 3], [a + 2.7, 2]]), shots([[a + 2.3, 3], [b + 1.1, 3]]), shots([[b + .9, 3]])];
    c.men.forEach((m, i) => { const x0 = [-.8, .8, -.7][i], w = [-1.2, 1.2, -1.15][i], v = .5, stop = a - .1, hold = b + 5.2, d1 = Math.min(t, stop) * v, d2 = Math.max(0, t - hold - i * .5) * v, k = smooth(a, a + .8, t) * (1 - smooth(hold - .6, hold, t)); at(m.P, lerp(x0, w, k), 0, [2.4, 3.3, 4.8][i] - d1 - d2, Math.PI + .04 * Math.sin(t * .7 + i)); aim(m.P, t < stop ? d1 : d2, k * .95); fire(m.P, m.m, t, R[i], 24); });
    const fl = [a + 2.78, b + 1.12]; c.bad.forEach(({ P, m }, i) => { const t0 = [a - 1.3, b - 1.1][i], x = i ? 1.9 - 1.2 * smooth(t0, t0 + 1, t) : -1.9 + 1.4 * smooth(t0, t0 + 1, t); at(P, x, 0, [-8, -7.9][i], 0); aim(P, 0, .1); P.root.visible = t > t0; fire(P, m, t, i ? G2 : G1, 34); const k = fallK(t - fl[i]); if (k) lie(P, k, i ? -.4 : .4); });
    c.sp.forEach((q, i) => { const h = i < 4 ? a + .15 * i + .1 : a + 1 + .13 * (i - 4), d = t - h; q.visible = d > 0 && d < .7; q.position.set((i % 2 ? 1.7 : -1.7) * (1 - .3 * d), 1.9 + (i % 3) * .2 + d - 4 * d * d, -1.5 - i * .5); }); const cut = [0, a - 1.4, a + 1.75, a + 2.72, 12.6, b - 1.2, b + 2.4], v = cut.findLastIndex((x) => t >= x), u = t - cut[v];
    if (v === 1 || v === 3) cam([.75 - u * .03, 1.5, -3.3 - u * .06], [-.35, v === 3 ? lerp(1.15, .75, smooth(0, 1.2, u)) : 1.2, -8], 42);       // the gunman
    else if (v === 2) cam([.1, 1.15, -4.9 + u * .05], [-.05, .95, -1], 46);                                                          // the soldiers, from in front
    else if (v === 5) cam([-.8 + u * .03, 1.45, -3.2 - u * .06], [.55, lerp(1.2, .8, smooth(2.2, 3.4, u)), -8], 42);
    else cam([.15, 1.55, lerp(6.2, 4.4, smooth(0, s.dur, t))], [0, 1.2, -8], 46);
  };

  // through the lead man's eyes
  cast('eyes', 'hall', (g) => { const v = G(g), k = 0x2c3036, w = G(v, .2, -.26, -.62); box(w, .07, .11, .62, k); box(w, .05, .05, .3, 0x1c1e22, 0, .02, -.42); box(w, .02, .07, .03, k, 0, .09, -.38); cyl(w, .035, .035, .36, 7, 0x4a4f58, 0, .13, -.05).rotation.x = Math.PI / 2; box(w, .05, .24, .08, k, 0, -.16, -.02); box(w, .1, .1, .16, 0x15161a, 0, -.06, -.3); box(w, .1, .1, .4, 0x2b2f38, -.1, -.12, -.1).rotation.y = -.35; box(w, .1, .12, .3, 0x2b2f38, .03, -.12, .25); const b = cyl(w, .05, 1.2, 9, 9, H.beamMat, 0, .13, -4.7); b.rotation.x = Math.PI / 2; const P = sas(g, 0, 0, true); torch(P, 6); return { v, w, P, pf: puffs(g, 22, [[-1.6, 1.6], [1.4, 3.2], [-19, -3]], .22) }; });
  SHOTS.eyes = (c, t, s) => {
    INSIDE(1.05); c.pf(t * .5); glow(t, -1, 1.4, -18, 34); const d = t * .52, sway = Math.sin(t * 1.55) * .025, look = .34 * smooth(3.5, 5, t) * (1 - smooth(6.5, 8, t)) - .34 * smooth(10, 11.5, t) * (1 - smooth(13, 14.5, t)), y = 1.62 + .014 * Math.cos(t * 3.1), z = 3.4 - d;
    cam([.35 + sway, y, z], [.35 + sway + 6 * look, 1.42, z - 6], 58); camera.updateMatrixWorld(); c.v.position.copy(camera.position); c.v.quaternion.copy(camera.quaternion); c.w.position.set(.2 - .05 * look + .006 * Math.sin(t * 1.5), -.26 + .005 * Math.cos(t * 3.1), -.62); at(c.P, -.75, 0, z - 2.7, Math.PI + .12 * Math.sin(t * .5)); aim(c.P, d, 0);
  };

  cast('telex', 'hall', (g) => { const lit = basic({ color: 0xffd890, fog: false }); return { lit: box(g, .06, 2.46, 1.24, lit, -1.7, 1.2, -8), door: hallDoor(g, -1, -8), hole: box(g, .07, 2.35, 1.1, basic({ color: 0x0c0a08 }), -1.695, 1.18, -8), men: [0, 1, 2].map(() => { const P = sas(g, 0, 0, true); torch(P, 3.2); return P; }), pf: puffs(g, 14, [[-1.5, 1.5], [1.8, 3.2], [-17, -5]], .2) }; });
  SHOTS.telex = (c, t, s) => {
    INSIDE(); c.pf(t * .5); glow(t, 1, 1.4, -18, 26); const T = shots([[2.2, 4, .14], [3.3, 5, .14], [5, 3, .14]]), on = T.some((x) => t >= x && t < x + .06); c.lit.visible = on; if (on) { flash.color.set(0xffd890); flash.position.set(-1.1, .3, -8); flash.intensity = 22; } const K = 11, bang = t - K - 1.7;
    c.men.forEach((P, i) => { const z0 = -1.2 + i * 1.1, z1 = [-6.9, -6.0, -9.2][i], v = 1.25, L = Math.abs(z1 - (i === 2 ? .8 : z0)), d = clamp((t - 5 - i * .5) * v, 0, L), z = (i === 2 ? .8 : z0) - d, e = Math.max(0, t - K - 2.5 - [0, 1, 2][i] * .9) * .95, n = Math.abs(z1 + 8), x = [-1.05, -1, .1][i]; at(P, x - Math.max(0, e - n), 0, z + (z1 > -8 ? -1 : 1) * Math.min(e, n), e > n - .2 && e > 0 ? -Math.PI / 2 : i === 2 && d >= L ? -.9 : Math.PI); aim(P, e ? e : d < L ? d : 0, 0); if (i === 2 && t > K - .6 && t < K + .5) { const k = Math.sin(Math.PI * clamp((t - K + .55) / .9, 0, 1)); P.root.rotation.y = lerp(-.9, -1.3, k); rx(P.lR, -1.5 * k, .4); } P.root.visible = P.root.position.x > -2.2 && t > 5; });
    c.door.rotation.y = 1.7 * smooth(K, K + .25, t); c.hole.visible = t > K; flash.color.set(0xffe8c0); if (bang > 0) flashAt(bang, -1, 1.4, -8, 90); cam(mix([1.25, 1.6, -3.2], [1.2, 1.55, -4], t / s.dur), [-1.1, 1.15, -8], 50, bang); return { white: bang > 0 ? .45 * Math.exp(-bang * 5) : 0 };
  };

  cast('secure', 'room', (g) => { const seat = [...Array(10)].map((_, i) => i === 3 || i === 7 ? person(g, -4.2 + i * .93, -3, { kind: 'gunman', top: i === 3 ? 0x7a7058 : 0x46503a }) : civ(g, i, -4.2 + i * .93, -3 + (i % 2) * .35)); const guns = [3, 7].map((i) => { const m = G(g, -4.2 + i * .93, .06, -1.9); box(m, .05, .09, .42, 0x101114); box(m, .05, .05, .3, 0x101114, 0, 0, .3); m.rotation.set(0, i, 0); return m; }); const men = [0, 1, 2].map(() => { const P = sas(g, 0, 0, true); torch(P, 5.5); return P; }); return { seat, guns, men, pf: puffs(g, 20, [[-5, 5], [1.4, 3.6], [-2.6, 2.6]], .2) }; });
  SHOTS.secure = (c, t, s) => {
    INSIDE(1.25); c.pf(t * .5); lamp.position.set(0, 2.6, .5); lamp.color.set(0xfff0d8); lamp.intensity = 9; c.seat.forEach((P, i) => { const bad = i === 3 || i === 7; pose(P, 'sit', t * .5 + i * 2); P.root.rotation.y = .2 * Math.sin(i * 5); if (bad) P.gun.visible = false; }); const T = s.drop; c.guns.forEach((m, i) => { const d = Math.max(0, t - T - i * .8); m.position.y = Math.max(.06, .7 - 4.9 * d * d); m.position.z = -2.5 + Math.min(.7, d * 1.6); m.visible = d > 0; });
    c.men.forEach((P, i) => { const e = [[-2.4, .9], [2.3, .7], [.2, 1.9]][i], L = 4.6, d = clamp((t - .5 - i * 1.3) * .7, 0, L), dx = 4.9 - e[0], dz = 3.6 - e[1], n = d / L; at(P, 4.9 - dx * n, 0, 3.6 - dz * n, Math.PI + (n < 1 ? .9 * (1 - n) * .8 : 0) + .28 * Math.sin(t * .7 + i * 2.1)); aim(P, n < 1 ? d : 0, 0); }); cam(mix([4.8, 2.3, 4.6], [3.4, 2.1, 4.2], t / s.dur), mix([-.6, .9, -1.8], [-1, .8, -2.2], t / s.dur), 52);
  };

  // hostages down the stairs, hand to hand
  const sy = (x) => 3.9 - clamp(x + 4.2, 0, 8.4) * .5;
  cast('stairs', 'stairs', (g) => { const men = [-4.4, -2, .4, 2.8, 5.4].map((x) => { const P = sas(g, x, -1.05); P.gun.visible = false; return { P, x }; }), last = sas(g, 7.4, .4), out = [...Array(15)].map((_, i) => i === 2 ? person(g, 0, 0, { kind: 'police' }) : civ(g, i)); const nade = ball(out[5].aR[1], .075, 0x4a5a34, 0, -.36, .03); return { men, last, ml: muzzle(last), out, nade, pf: puffs(g, 14, [[-7, 5], [4, 7], [-1, .4]], .22) }; });
  SHOTS.stairs = (c, t, s) => {
    mood(0x25211f, 8, 26, 0xc0bcb4, 0x524a44, 1.5, 0xffe0b8, 1.3, [4, 8, 7]); c.pf(t * .5); glow(t, -7.5, 5.6, 1, 30); const S = s.spot, F = S + 3.6, V = .85, X = (i, q) => 4.6 - (S - q) * V + (5 - i) * 1.15;
    c.out.forEach((P, i) => { const q = i > 5 && t > S - .3 ? (t < F + 2.4 ? S - .3 : t - 2.7 - (F - S)) : i === 5 ? Math.min(t, S) : t, x = X(i, q); at(P, x, sy(x), .15, Math.PI / 2); stroll(P, x); if (i > 5 && q === S - .3) pose(P, 'stand'); rx(P.aL, -.9, -.4); P.root.visible = x > -9 && x < 9;
      if (i === 5) { rx(P.aR, -.5, -1.1); if (t > S) { const k = smooth(S + .6, S + 1.6, t); P.root.position.x += .7 * k; P.root.position.z += 1.5 * k; P.root.rotation.y = Math.PI / 2 - 1.2 * k; pose(P, 'stand'); rx(P.aR, -.9, -.7); const f = fallK(t - F - .15); if (f) lie(P, f); } } });
    c.men.forEach((m, i) => { at(m.P, m.x, sy(m.x), -1, 0); pose(m.P, 'stand'); const u = Math.sin(t * 1.9 + i * 1.7); m.P.body.rotation.y = .35 * u; rx(m.P.aL, -1.2, -.3); rx(m.P.aR, -1.2 + .12 * u, -.3); if (i === 4 && t > S && t < S + 2) { rx(m.P.aL, -1.6, -.05); rx(m.P.aR, -1.6, -.05); } });
    at(c.last, 7.7, -.3, -.4, t > S ? -.85 : -1.3); aim(c.last, 0, 0); fire(c.last, c.ml, t, shots([[F, 3]]), 26); const x5 = X(5, Math.min(t, S)), a = S - 5; if (t < a) cam(mix([4.8, 3.2, 8.4], [3.6, 3.4, 7.6], t / a), [-.6, 3, -.3], 48); else if (t < S + .3) cam([x5 + 1.5, sy(x5) + 1.35, 2.5], [x5 + .1, sy(x5) + .95, .15], 40); else cam(mix([3.2, 2.2, 5.6], [3.6, 2.2, 5.2], (t - S) / (s.dur - S)), [5.4, .7, .2], 48);
  };

  cast('garden', 'rear', (g) => { const out = [...Array(19)].map((_, i) => i === 4 ? person(g, 0, 0, { kind: 'police' }) : civ(g, i)); return { out, men: [[-1.5, 2.7, .3], [1.5, 2.7, -.3], [-7.6, 8, 1.4], [7.6, 8, -1.4]].map(([x, z, r]) => { const P = sas(g, x, z, true); P.root.rotation.y = r; return P; }), door: box(g, 1.45, 2.65, .05, DARK, 0, 1.5, 1.96), fl: WX.map((x, i) => flames(g, x, 5, .1, 1.1, 8)), h: WX.map((x) => box(g, 1.3, 2.7, .06, DARK, x, 6.2, .03)), p: WX.map((x) => plume(g, x, 7, .3, 12, 0x34312f, .7)) }; });
  SHOTS.garden = (c, t, s) => {
    EVE(0); c.fl.forEach((f, i) => f(t * .7 + i, .9, 2.2)); c.p.forEach((p, i) => p(t * .7 + i * 2)); glow(t, 0, 6.2, 2.6, 24);
    c.out.forEach((P, i) => { const tx = -6.3 + ((i * 7) % 10) * 1.35 + (i > 9 ? .6 : 0), tz = i > 9 ? 9.4 : 7.4, dx = tx, dz = tz - 2, L = Math.hypot(dx, dz), d = clamp((t - i * .95 + 3) * 1.25, 0, L), n = d / L; P.root.visible = d > 0; at(P, dx * n, 0, 2 + dz * n, n < 1 ? Math.atan2(dx, dz) : .2 * Math.sin(i * 7)); if (n < 1) stroll(P, d); else { pose(P, 'sit', 0); for (const [l, q] of [[P.aL, 1], [P.aR, -1]]) { l[0].rotation.set(-1.1, 0, .1 * q); l[1].rotation.set(-.5, 0, -.3 * q); } } });
    c.men.forEach((P, i) => { aim(P, 0, 0); pose(P, 'stand'); P.head.rotation.y = .2 * Math.sin(t * .5 + i * 2); }); cam(mix([5.8, 2.1, 14.5], [3, 3.4, 18.6], smooth(0, s.dur, t)), mix([0, 1.9, 3], [0, 3.4, 2], smooth(0, s.dur, t)), 46);
  };
  SHOTS.over_now = (c, t, s) => { const r = SHOTS.lawn(c, t * .7, { dur: s.dur * .7 }); EVE(0); return { ...r, black: 0 }; };
  SHOTS.over_now.cast = 'lawn';

  // ============================================================ AFTERMATH
  cast('count', 'board', (g) => ({ men: [...Array(26)].map((_, i) => { const a = i < 5 ? 0 : i < 24 ? 1 : 2, j = a === 0 ? i : a === 1 ? i - 5 : i - 24, x = a === 0 ? -7.2 + (j % 3) * .85 : a === 1 ? -3.1 + (j % 7) * .95 : 5.8 + j * 1.1, z = a === 2 ? 0 : -(j / (a ? 7 : 3) | 0) * 1.3, P = i === 11 ? person(g, x, z, { kind: 'police' }) : civ(g, i, x, z); return { P, a }; }) }));
  SHOTS.count = (c, t, s) => {
    STUDIO(); const T = [mark(s, 1), mark(s, 2), mark(s, 3)]; c.men.forEach(({ P, a }, i) => { pose(P, 'stand'); P.head.rotation.y = .08 * Math.sin(t * .5 + i * 3); P.root.visible = !(a === 2 && t > T[2] + 1.2); }); cam(mix([0, 2.7, 12], [0, 2.4, 10.8], t / s.dur), [0, 1.2, 0], 46);
    const N = [['5 RELEASED', [-6.4, 2.1, 0]], ['19 RESCUED', [-.2, 2.1, 0]], ['2 KILLED', [6.35, 2.1, 0]]]; return { notes: N.filter((_, i) => t > T[i] + .4).map(([text, p]) => ({ text, p, plain: true })) };
  };
  cast('medals', 'board', (g) => {
    const medal = (x, stripes, face) => { const m = G(g, x, 1.7, 0), rb = tex(32, 4, (c) => { for (let i = 0; i < 32; i++) px(c, i, 0, col(stripes(i)), 1, 4); }); box(m, .62, .75, .05, lam({ map: rb }), 0, .62, 0); box(m, .7, .07, .08, 0xb8bcc4, 0, .22, 0); const d = cyl(m, .42, .42, .07, 20, 0xc8ccd4, 0, -.22, 0); d.rotation.x = Math.PI / 2; const r = cyl(m, .35, .35, .09, 20, 0xa8acb6, 0, -.22, 0); r.rotation.x = Math.PI / 2; box(m, .32, .1, .1, 0xd8dce4, 0, -.42, .02); box(m, .1, .12, .1, 0xd8dce4, .01, -.33, .02); box(m, .17, .22, .1, 0xd8dce4, .02, -.19, .02); box(m, .06, .06, .1, 0xd8dce4, -.09, -.2, .02); box(m, .2, .05, .1, 0xd8dce4, .02, -.06, .02); return m; };
    const gm = (i) => [3, 4, 9, 10, 15, 16, 21, 22, 27, 28].includes(i) ? 0x24407a : 0xa01c2c, q = (i) => i < 11 || i > 20 ? 0x1c2a5a : i === 15 || i === 16 ? 0xe07a98 : 0xc4ccd4; return { a: medal(-1.5, gm), b: medal(1.5, q) };
  });
  SHOTS.medals = (c, t, s) => { STUDIO(); const m = mark(s, 2), k = smooth(m - 1, m + 1.2, t); c.a.rotation.y = .35 * Math.sin(t * .4); c.b.rotation.y = .35 * Math.sin(t * .4 + 1); cam(mix([-1.2, 1.8, 3.1], [1.7, 1.8, 3], k), mix([-1.3, 1.72, 0], [1.6, 1.72, 0], k), 44); return { notes: t < m - 1 ? (t > 1 ? [{ text: 'GEORGE MEDAL', p: [-1.2, 1.5, .1], dx: 270, dy: 120 }] : []) : t > m + 1.2 ? [{ text: "QUEEN'S GALLANTRY MEDAL", p: [1.3, 1.5, .1], dx: 90, dy: 250 }] : [] }; };
  cast('after', 'front', (g) => { const soot = basic({ color: 0x1a1614 }); for (const x of WX) for (const [y, h] of [[6.2, 2.7], [9.9, 2.1]]) { box(g, 1.35, h, .06, soot, x, y, .03); box(g, 1.1, 1.2, .05, lam({ color: 0x4c443c, transparent: true, opacity: .75 }), x, y + h / 2 + .5, .03); } const P = person(g, 1.9, 3.4, { kind: 'police' }), Q = person(g, -1.9, 3.4, { kind: 'police' }); for (let i = 0; i < 5; i++) { box(g, .08, 1, .08, 0xd8d8d8, -6 + i * 3, .5, 7); if (i < 4) box(g, 3, .14, .05, i % 2 ? 0xe8e8e8 : 0xc83028, -4.5 + i * 3, .95, 7); } return { P, Q }; });
  SHOTS.after = (c, t, s) => { mood(0xb4bfc4, 25, 100, 0xe0e6ea, 0x74726c, 1.6, 0xfff2dc, 1.5, [8, 14, 12]); for (const P of [c.P, c.Q]) { pose(P, 'stand'); P.head.rotation.y = .15 * Math.sin(t * .4 + P.root.position.x); } cam(mix([3.8, 2.4, 15.5], [1.5, 5.4, 23], smooth(0, s.dur, t)), mix([0, 4.2, 0], [0, 7, 0], smooth(0, s.dur, t)), 46); };
  SHOTS.court = (c, t, s) => { mood(0x9aa4aa, 16, 60, 0xc4ccd2, 0x5c5c60, 1.45, 0xe4e8ec, .9, [6, 12, 10]); wave(t * .4); cam(mix([-2.6, 1.9, 9], [-1.2, 1.9, 7.4], t / s.dur), [0, 2, 0], 44); };
  SHOTS.court.cast = 'door';
  E.kit = { aim, stroll, lie, fallK, muzzle, shots, fire, glow, mark, INSIDE, EVE, sas, torch, flames, puffs };
}
