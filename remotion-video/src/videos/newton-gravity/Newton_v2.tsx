import React from 'react';
import {Audio, Easing, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {Arrow, Cross, FPS, INK, Ink, Note, Person, Say, Sfx, SfxCue, SketchPage, SketchRoot, TITLE, lerp, p} from '../../lib/sketch';

// How Newton Discovered Gravity v2 = v1 + a 1.2 s pause before every paragraph, and speech-bubble
// tails that point at the speaker, and fast classical music: Bach, Brandenburg No. 4 (owner feedback).
// Beats stay in ORIGINAL voice seconds; shift() adds the inserted pauses.
// Every beat is placed in VOICE seconds (from the transcript) via V().
const VO_AT = 0.5; // voice starts 0.5 s in
const GAP = 1.2;
const CUTS = [8.95, 25.88, 44.0, 53.67, 81.03, 98.49, 118.7, 134.66, 149.91].map((c) => c - 0.15);
const shift = (t: number) => t + GAP * CUTS.filter((c) => t >= c).length;
export const V = (t: number) => Math.round((shift(t) + VO_AT) * FPS);
const VO_LEN = 157.31;
export const TOTAL = V(VO_LEN + 2.5);
// Paragraph (scene) starts in voice seconds.
const S = [0, 8.95, 25.88, 44.0, 53.67, 81.03, 98.49, 118.7, 134.66, 149.91, VO_LEN + 2.5];
const vis = (f: number, i: number) => (i === 0 ? 1 : p(f, V(S[i]) - 4, V(S[i]))) * (i === S.length - 2 ? 1 : 1 - p(f, V(S[i + 1]) - 4, V(S[i + 1])));

const Ground: React.FC<{f: number; a: number; y?: number}> = ({f, a, y = 860}) => (
  <g>
    <Ink d={`M 160 ${y} Q 700 ${y - 10} 1760 ${y + 2}`} f={f} a={a} b={a + 10} />
    {[...Array(14)].map((_, i) => (
      <Ink key={i} d={`M ${220 + i * 100} ${y + 8} l -40 40`} f={f} a={a + 3 + i * 0.4} b={a + 7 + i * 0.4} w={3} />
    ))}
  </g>
);
const Tree: React.FC<{f: number; a: number; x?: number; s?: number}> = ({f, a, x = 0, s = 1}) => (
  <g transform={`translate(${x} 0) scale(${s})`}>
    <Ink d="M 640 860 C 650 760 630 640 660 520 M 720 860 C 712 760 730 640 700 520" f={f} a={a} b={a + 10} />
    <Ink d="M 540 520 C 420 500 400 340 520 300 C 520 180 700 160 760 240 C 860 190 980 290 920 380 C 1000 460 900 560 780 530 C 720 580 600 580 540 520 Z" f={f} a={a + 6} b={a + 20} />
    {[...Array(6)].map((_, i) => (
      <Ink key={i} d={`M ${560 + i * 55} ${330 + (i % 2) * 40} q 20 -20 40 0`} f={f} a={a + 16 + i} b={a + 20 + i} w={3} />
    ))}
  </g>
);
const Apple: React.FC<{f: number; a: number; x: number; y: number}> = ({f, a, x, y}) => (
  <g transform={`translate(${x} ${y})`}>
    <Ink d="M 0 -22 a 22 22 0 1 0 0.1 0" f={f} a={a} b={a + 4} fill={INK} />
    <Ink d="M 0 -22 q 6 -16 14 -20" f={f} a={a + 3} b={a + 5} w={4} />
  </g>
);
const Title: React.FC<{text: string; f: number; a: number}> = ({text, f, a}) => (
  <g>
    <Note x={960} y={120} text={text} f={f} a={a} size={92} font={TITLE} anchor="middle" per={0.3} />
    <Ink d={`M ${960 - text.length * 19} 150 L ${960 + text.length * 19} 156`} f={f} a={a + text.length * 0.3} b={a + text.length * 0.3 + 6} w={4} />
  </g>
);

// ---------- scenes ----------
const S1: React.FC<{f: number}> = ({f}) => {
  const fall = p(f, V(1.2), V(2.2), Easing.in(Easing.quad));
  const bonk = f >= V(2.2);
  return (
    <SketchPage opacity={vis(f, 0)}>
      <Ground f={f} a={0} />
      <Tree f={f} a={2} />
      <Person x={830} y={700} f={f} a={6} wig sit />
      <Apple f={f} a={10} x={830} y={lerp(fall, 420, 600)} />
      {bonk &&
        [0, 1, 2].map((i) => (
          <Note key={i} x={830 + Math.cos(f * 0.4 + i * 2.1) * 80} y={600 + Math.sin(f * 0.4 + i * 2.1) * 30} text="✶" f={f} a={V(2.2)} size={50} anchor="middle" />
        ))}
      <Note x={1260} y={420} text="GRAVITY!" f={f} a={V(4.4)} size={110} font={TITLE} anchor="middle" per={0.6} rot={-6} />
      <Cross x={900} y={560} s={4} f={f} a={V(5.8)} />
      <g transform="rotate(-8 1300 760)">
        <Ink d="M 1110 700 h 380 v 120 h -380 Z" f={f} a={V(6.8)} b={V(7.2)} w={7} />
        <Note x={1300} y={785} text="MYTH" f={f} a={V(6.9)} size={80} font={TITLE} anchor="middle" />
      </g>
    </SketchPage>
  );
};

const S2: React.FC<{f: number}> = ({f}) => {
  const walk = p(f, V(16.5), V(20.3));
  return (
    <SketchPage opacity={vis(f, 1)}>
      <Title text="1665" f={f} a={V(8.95)} />
      <Note x={960} y={230} text="PLAGUE" f={f} a={V(10.9)} size={70} anchor="middle" per={0.8} />
      {/* Cambridge college */}
      <g transform="translate(420 520)">
        <Ink d="M -200 200 V 0 H 200 V 200 Z M -200 0 L -200 -80 L -160 -120 L -120 -80 L -120 0 M 120 0 L 120 -80 L 160 -120 L 200 -80 L 200 0 M -50 200 V 110 Q 0 70 50 110 V 200" f={f} a={V(12.4)} b={V(13.6)} />
        {[-140, -60, 60, 140].map((x) => <Ink key={x} d={`M ${x - 18} 40 h 36 v 46 h -36 Z`} f={f} a={V(13.2)} w={3} />)}
        <Note x={0} y={260} text="Cambridge" f={f} a={V(12.8)} size={46} anchor="middle" />
        <Ink d="M -60 120 L 60 190 M 60 120 L -60 190" f={f} a={V(14.2)} b={V(14.7)} w={8} />
        <Note x={0} y={-150} text="CLOSED" f={f} a={V(14.2)} size={56} anchor="middle" per={0.6} />
      </g>
      {/* road to Woolsthorpe */}
      <Arrow x1={680} y1={640} x2={1300} y2={640} f={f} a={V(15.7)} b={V(17.5)} />
      <g transform="translate(1520 560)">
        <Ink d="M -150 160 V 20 L 0 -90 L 150 20 V 160 Z M -40 160 V 80 H 40 V 160 M 70 40 h 50 v 40 h -50 Z" f={f} a={V(17.2)} b={V(18.6)} />
        <Note x={0} y={230} text="Woolsthorpe (family farm)" f={f} a={V(18.6)} size={42} anchor="middle" per={0.3} />
      </g>
      <Person x={lerp(walk, 760, 1240)} y={590} f={f} a={V(16.0)} s={0.55} wig />
      <Note x={960} y={880} text="no lectures · lots of time to think" f={f} a={V(21.1)} size={50} anchor="middle" per={0.35} />
      <Note x={960} y={960} text="→ he got to work" f={f} a={V(24.3)} size={50} anchor="middle" per={0.35} />
    </SketchPage>
  );
};

const S3: React.FC<{f: number}> = ({f}) => {
  const fall = p(f, V(31.0), V(32.4), Easing.in(Easing.quad));
  return (
    <SketchPage opacity={vis(f, 2)}>
      <Note x={60} y={110} text="1726 · Newton tells his friend William Stukeley:" f={f} a={V(25.9)} size={46} per={0.3} />
      <Ground f={f} a={V(26.5)} />
      <Tree f={f} a={V(27.2)} x={-200} />
      <Person x={720} y={700} f={f} a={V(28.5)} wig sit />
      <Apple f={f} a={V(30.4)} x={600} y={lerp(fall, 420, 838)} />
      {/* why always down? */}
      <Arrow x1={1060} y1={420} x2={1060} y2={760} f={f} a={V(34.9)} b={V(35.8)} w={6} />
      <Note x={1090} y={600} text="always ↓ ?" f={f} a={V(35.2)} size={50} />
      <Arrow x1={1340} y1={560} x2={1600} y2={560} f={f} a={V(37.9)} b={V(38.4)} />
      <Note x={1470} y={530} text="sideways?" f={f} a={V(37.9)} size={40} anchor="middle" />
      <Cross x={1470} y={560} s={0.7} f={f} a={V(38.7)} />
      <Arrow x1={1700} y1={700} x2={1700} y2={420} f={f} a={V(39.2)} b={V(39.7)} />
      <Note x={1700} y={390} text="up?" f={f} a={V(39.2)} size={40} anchor="middle" />
      <Cross x={1700} y={560} s={0.7} f={f} a={V(39.9)} />
      <Note x={960} y={1000} text="→ pulled toward the CENTRE OF THE EARTH" f={f} a={V(40.5)} size={52} anchor="middle" per={0.3} />
    </SketchPage>
  );
};

const S4: React.FC<{f: number}> = ({f}) => {
  const out = p(f, V(44.0), V(46.0));
  const climb = p(f, V(45.6), V(52.5), Easing.inOut(Easing.quad));
  return (
    <SketchPage opacity={vis(f, 3)}>
      <g transform={`translate(960 860) scale(${lerp(out, 1, 0.45)}) translate(-960 -860)`}>
        <Ground f={f} a={V(43.6)} />
        <Tree f={f} a={V(43.6)} />
        <Person x={830} y={700} f={f} a={V(43.6)} wig sit />
      </g>
      <Ink d="M -200 860 Q 960 760 2120 860" f={f} a={V(45.0)} b={V(46.2)} w={6} />
      <Note x={1500} y={1000} text="EARTH" f={f} a={V(45.4)} size={60} />
      <path d={`M 680 640 L ${lerp(climb, 680, 1560)} ${lerp(climb, 640, 190)}`} stroke={INK} strokeWidth={5} strokeDasharray="14 14" fill="none" />
      <Note x={760} y={580} text="tree top…" f={f} a={V(46.5)} size={42} />
      <Note x={1060} y={430} text="why stop there?" f={f} a={V(49.0)} size={46} />
      <Ink d="M 1640 190 a 80 80 0 1 0 0.1 0" f={f} a={V(50.4)} b={V(51.4)} w={6} />
      <Note x={1640} y={410} text="MOON" f={f} a={V(51.0)} size={56} anchor="middle" />
      <Note x={1260} y={140} text="same pull?" f={f} a={V(52.4)} size={56} font={TITLE} />
    </SketchPage>
  );
};

const S5: React.FC<{f: number}> = ({f}) => {
  // Newton's cannon on a small Earth
  const cx = 960;
  const cy = 620;
  const R = 300;
  const shot = (a: number, len: number, full = false) => {
    const t = p(f, V(a), V(a) + (full ? 40 : 18), Easing.out(Easing.quad));
    if (t <= 0) return null;
    const pts = [...Array(41)].map((_, i) => {
      const k = (i / 40) * t;
      const ang = -Math.PI / 2 + k * len;
      const r = full ? R + 70 : R + 70 - (70 * (k * len) ** 2) / len ** 2;
      return `${cx + Math.cos(ang) * r} ${cy + Math.sin(ang) * r}`;
    });
    return <path d={`M ${pts.join(' L ')}`} stroke={INK} strokeWidth={4} fill="none" strokeDasharray="12 10" />;
  };
  return (
    <SketchPage opacity={vis(f, 4)}>
      <Note x={960} y={110} text="Why doesn't the Moon fall down?" f={f} a={V(53.7)} size={80} font={TITLE} anchor="middle" per={0.3} />
      <Ink d={`M ${cx} ${cy - R} a ${R} ${R} 0 1 0 0.1 0`} f={f} a={V(57.3)} b={V(58.6)} w={6} />
      <Ink d={`M ${cx - 60} ${cy - R + 8} L ${cx} ${cy - R - 70} L ${cx + 60} ${cy - R + 8}`} f={f} a={V(58.2)} b={V(59.0)} w={5} />
      <Ink d={`M ${cx - 10} ${cy - R - 70} h 50 v -16 h -50 Z`} f={f} a={V(59.0)} b={V(59.6)} w={4} fill={INK} />
      {shot(60.4, 0.6)}
      <Note x={1080} y={300} text="slow" f={f} a={V(61.1)} size={40} />
      {shot(63.8, 1.4)}
      <Note x={1300} y={480} text="faster" f={f} a={V(65.0)} size={40} />
      {shot(66.8, Math.PI * 2, true)}
      <Note x={1380} y={760} text="fast enough…" f={f} a={V(68.1)} size={44} />
      <Note x={160} y={560} text="keeps falling…" f={f} a={V(72.4)} size={48} />
      <Note x={160} y={630} text="…& keeps missing" f={f} a={V(73.8)} size={48} />
      <Note x={160} y={740} text="= ORBIT" f={f} a={V(75.5)} size={80} font={TITLE} />
      <Ink d={`M ${cx + 520} ${cy - 330} a 55 55 0 1 0 0.1 0`} f={f} a={V(77.2)} b={V(78.0)} w={5} />
      <Note x={cx + 600} y={cy - 360} text="Moon: falling too" f={f} a={V(77.3)} size={42} />
      <Note x={cx + 600} y={cy - 300} text="…never hits" f={f} a={V(79.3)} size={42} />
    </SketchPage>
  );
};

const S6: React.FC<{f: number}> = ({f}) => (
  <SketchPage opacity={vis(f, 5)}>
    <Note x={960} y={110} text="The Moon test" f={f} a={V(81.0)} size={90} font={TITLE} anchor="middle" per={0.4} />
    <Ink d="M 300 420 a 120 120 0 1 0 0.1 0" f={f} a={V(81.4)} b={V(82.4)} w={6} />
    <Note x={300} y={720} text="Earth" f={f} a={V(82.0)} size={46} anchor="middle" />
    <Ink d="M 1620 500 a 40 40 0 1 0 0.1 0" f={f} a={V(82.2)} b={V(82.8)} w={5} />
    <Note x={1620} y={620} text="Moon" f={f} a={V(82.6)} size={46} anchor="middle" />
    <Arrow x1={300} y1={760} x2={1620} y2={760} f={f} a={V(83.2)} b={V(85.4)} both />
    <Note x={960} y={740} text="≈ 60 × Earth's radius" f={f} a={V(84.5)} size={50} anchor="middle" per={0.35} />
    <Note x={960} y={860} text="pull ∝ 1 / distance²" f={f} a={V(88.0)} size={60} anchor="middle" per={0.35} />
    <Note x={960} y={960} text="1 / 60² = 1 / 3600" f={f} a={V(91.2)} size={70} anchor="middle" per={0.35} />
    {/* big pull at Earth, tiny at Moon */}
    <Arrow x1={300} y1={240} x2={300} y2={290} f={f} a={V(92.5)} w={8} />
    <Arrow x1={1550} y1={540} x2={1530} y2={540} f={f} a={V(94.0)} w={3} />
    <Note x={1280} y={360} text="✓ matches" f={f} a={V(95.6)} size={90} font={TITLE} anchor="middle" />
  </SketchPage>
);

const S7: React.FC<{f: number}> = ({f}) => {
  const papers = p(f, V(116.4), V(118.4));
  return (
    <SketchPage opacity={vis(f, 6)}>
      <Ink d="M 160 820 h 420 v -260 h -420 Z M 160 690 h 420 M 340 620 h 60 M 340 750 h 60" f={f} a={V(98.5)} b={V(99.6)} />
      <Note x={370} y={530} text="…sat on it" f={f} a={V(99.3)} size={50} anchor="middle" />
      <Note x={960} y={140} text="1666 → 1684" f={f} a={V(101.2)} size={92} font={TITLE} anchor="middle" per={0.5} />
      <Person x={1520} y={620} f={f} a={V(104.4)} hat />
      <Note x={1520} y={900} text="Edmond Halley" f={f} a={V(105.6)} size={44} anchor="middle" />
      <Say x={1420} y={350} text="Orbit shape?" f={f} a={V(108.0)} tx={1520} ty={560} />
      <Person x={860} y={620} f={f} a={V(103.0)} wig flip />
      <Say x={700} y={300} text="An ellipse." f={f} a={V(113.0)} tx={860} ty={560} />
      <Ink d="M 560 470 m -110 0 a 110 50 0 1 0 220 0 a 110 50 0 1 0 -220 0" f={f} a={V(114.0)} b={V(115.0)} w={4} />
      {papers > 0 &&
        [...Array(7)].map((_, i) => (
          <g key={i} transform={`translate(${370 + (i - 3) * 60 * papers} ${560 - 300 * papers + (i % 2) * 40}) rotate(${(i - 3) * 25 * papers})`}>
            <path d="M -30 -40 h 60 v 80 h -60 Z M -18 -20 h 36 M -18 0 h 36 M -18 20 h 24" stroke={INK} strokeWidth={3} fill="rgba(243,240,232,0.9)" />
          </g>
        ))}
      <Note x={370} y={960} text="…where are my notes?" f={f} a={V(116.6)} size={46} anchor="middle" per={0.35} />
    </SketchPage>
  );
};

const S8: React.FC<{f: number}> = ({f}) => (
  <SketchPage opacity={vis(f, 7)}>
    <Person x={300} y={620} f={f} a={V(118.6)} hat />
    <Say x={420} y={330} text="Write it down!" f={f} a={V(119.2)} tx={300} ty={560} />
    <g transform="translate(960 560) rotate(-4)">
      <Ink d="M -220 -260 h 440 v 520 h -440 Z M -190 -260 v 520" f={f} a={V(121.2)} b={V(122.4)} w={6} />
      <Note x={20} y={-120} text="PRINCIPIA" f={f} a={V(123.6)} size={72} font={TITLE} anchor="middle" />
      <Note x={20} y={-40} text="Mathematica" f={f} a={V(124.2)} size={40} anchor="middle" />
      <Note x={20} y={160} text="1687" f={f} a={V(122.2)} size={70} font={TITLE} anchor="middle" />
    </g>
    <Note x={960} y={960} text="one of the most important science books ever" f={f} a={V(125.1)} size={46} anchor="middle" per={0.3} />
    {[0, 1, 2].map((i) => (
      <Ink key={i} d={`M ${150 + i * 26} ${900 - i * 12} a 26 12 0 1 0 0.1 0`} f={f} a={V(128.6) + i * 2} w={4} />
    ))}
    <Note x={240} y={1030} text="printing paid by Halley" f={f} a={V(128.8)} size={40} anchor="middle" />
    <Person x={1620} y={650} f={f} a={V(130.9)} s={0.9} />
    <Note x={1620} y={920} text="Robert Hooke" f={f} a={V(131.4)} size={44} anchor="middle" />
    <Say x={1500} y={380} text="I said that first!" f={f} a={V(132.2)} tx={1620} ty={600} />
  </SketchPage>
);

const S9: React.FC<{f: number}> = ({f}) => {
  const big = p(f, V(139.4), V(140.4));
  const far = p(f, V(141.4), V(142.6));
  const m1x = 660;
  const m2x = lerp(far, 1260, 1660);
  const aw = lerp(far, 1, 0.25) * lerp(big, 1, 1.8);
  return (
    <SketchPage opacity={vis(f, 8)}>
      <Note x={960} y={110} text="Every mass pulls every other mass" f={f} a={V(135.9)} size={70} font={TITLE} anchor="middle" per={0.3} />
      <Ink d={`M ${m1x} ${440 - 70 * lerp(big, 1, 1.5)} a ${70 * lerp(big, 1, 1.5)} ${70 * lerp(big, 1, 1.5)} 0 1 0 0.1 0`} f={f} a={V(135.0)} b={V(136.2)} w={6} />
      <Ink d={`M ${m2x} ${440 - 50} a 50 50 0 1 0 0.1 0`} f={f} a={V(135.4)} b={V(136.4)} w={6} />
      {f >= V(137.0) && (
        <>
          <Arrow x1={m1x + 110} y1={440} x2={m1x + 110 + 160 * aw} y2={440} f={f} a={V(137.0)} w={4 + 4 * aw} />
          <Arrow x1={m2x - 70} y1={440} x2={m2x - 70 - 160 * aw} y2={440} f={f} a={V(137.0)} w={4 + 4 * aw} />
        </>
      )}
      <Note x={660} y={640} text="more mass → more pull" f={f} a={V(139.4)} size={46} anchor="middle" />
      <Note x={1300} y={640} text="2× distance → ¼ pull" f={f} a={V(141.5)} size={46} anchor="middle" />
      <Note x={960} y={820} text="F = G · m₁m₂ / r²" f={f} a={V(144.0)} size={100} anchor="middle" per={0.4} />
      <Note x={960} y={880} text="(modern notation)" f={f} a={V(145.5)} size={32} anchor="middle" />
      <Note x={960} y={990} text="apples · the Moon · planets · tides" f={f} a={V(144.4)} size={48} anchor="middle" per={0.3} />
    </SketchPage>
  );
};

const S10: React.FC<{f: number}> = ({f}) => (
  <SketchPage opacity={vis(f, 9)}>
    <Ground f={f} a={V(149.6)} />
    <Tree f={f} a={V(149.6)} />
    <Apple f={f} a={V(150.0)} x={830} y={838} />
    <Ink d="M 1640 260 a 70 70 0 1 0 0.1 0" f={f} a={V(151.0)} b={V(151.8)} w={5} />
    <Ink d="M 1200 420 Q 1500 160 1760 300" f={f} a={V(151.4)} w={4} dash="14 12" />
    <Note x={1300} y={640} text="ground = sky" f={f} a={V(153.6)} size={110} font={TITLE} anchor="middle" per={0.6} />
    <Ink d="M 1010 680 Q 1300 696 1590 676" f={f} a={V(155.6)} b={V(156.4)} w={5} />
    <Ink d="M 1030 700 Q 1300 716 1570 698" f={f} a={V(156.2)} b={V(157.0)} w={4} />
  </SketchPage>
);

const SCENES = [S1, S2, S3, S4, S5, S6, S7, S8, S9, S10];

// Light SFX (gain applied in Sfx). [voice-seconds, sound, volume]
const CUES: [number, string, number?][] = [
  [0, 'scribble'], [1.2, 'whoosh', 0.6], [2.2, 'thud'], [5.8, 'scribble'], [6.8, 'pencil_tap'],
  [9, 'scribble'], [12.4, 'scribble'], [14.2, 'pencil_tap'], [15.7, 'whoosh', 0.5], [17.2, 'scribble'],
  [26.5, 'scribble'], [31, 'whoosh', 0.5], [32.4, 'thud'], [38.7, 'pencil_tap'], [39.9, 'pencil_tap'],
  [45, 'whoosh', 0.6], [50.4, 'scribble'],
  [57.3, 'scribble'], [60.4, 'thud', 0.8], [63.8, 'thud', 0.8], [66.8, 'thud', 0.8], [67, 'whoosh', 0.6], [75.5, 'ting', 0.6],
  [81.4, 'scribble'], [83.2, 'scribble'], [91.2, 'pencil_tap'], [95.6, 'ting', 0.7],
  [98.5, 'scribble'], [104.4, 'pencil_tap'], [104.7, 'pencil_tap'], [113, 'ting', 0.5], [116.4, 'whoosh', 0.6],
  [121.2, 'scribble'], [122.4, 'thud', 0.7], [128.6, 'pencil_tap'], [132.2, 'scribble'],
  [135, 'scribble'], [144, 'scribble'], [146.5, 'ting', 0.6],
  [149.6, 'scribble'], [153.6, 'scribble'], [156.4, 'ding_whoosh', 0.7],
];

export const Newton_v2: React.FC = () => {
  const f = useCurrentFrame();
  const sc = SCENES.findIndex((_, i) => f < V(S[i + 1]));
  const active = [sc - 1, sc, sc + 1].filter((i) => i >= 0 && i < SCENES.length);
  return (
    <SketchRoot>
      {active.map((i) => {
        const C = SCENES[i];
        return <C key={i} f={f} />;
      })}
      <Sequence from={V(0)} name="Voice">
        <Audio src={staticFile('vo/newton_vo_v2_paused.wav')} />
      </Sequence>
      <Audio src={staticFile('music/Brandenburg_No4_Allegro.mp3')} volume={(fr) => (fr < V(0) ? 0.5 : fr < V(VO_LEN) ? 0.2 : 0.5 * Math.min(1, (TOTAL - fr) / (2 * FPS)))} />
      <Sfx cues={CUES.map(([t, s, v]) => [V(t), s, v])} />
    </SketchRoot>
  );
};
