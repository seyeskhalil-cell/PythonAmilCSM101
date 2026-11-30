import React from 'react';
import {AbsoluteFill, Audio, Easing, Sequence, continueRender, delayRender, interpolate, random, staticFile, useCurrentFrame} from 'remotion';

// Sketchbook / blueprint look: black ink only on graph paper, hand-lettered notes,
// measurement arrows, lines that draw themselves on. Rendered at 15 fps.
export const SKETCH_FPS = 15;
const INK = '#141414';
const PAPER = '#F3F0E8';
const GRID = 'rgba(40,60,90,0.13)';
const HAND = 'ArchitectsDaughter, cursive';
const TITLE = 'CaveatBold, cursive';

const fontHandle = delayRender('sketch fonts');
Promise.all([
  new FontFace('ArchitectsDaughter', `url(${staticFile('fonts/ArchitectsDaughter.woff2')})`).load(),
  new FontFace('CaveatBold', `url(${staticFile('fonts/Caveat-Bold.woff2')})`).load(),
])
  .then((fs) => {
    fs.forEach((f) => document.fonts.add(f));
    continueRender(fontHandle);
  })
  .catch(() => continueRender(fontHandle));

const p = (f: number, a: number, b: number, e = Easing.inOut(Easing.cubic)) => interpolate(f, [a, b], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: e});

/** A path that draws itself on between frames a and b. */
const Ink: React.FC<{d: string; f: number; a: number; b: number; w?: number; dash?: string; fill?: string}> = ({d, f, a, b, w = 5, dash, fill = 'none'}) => {
  const t = p(f, a, b, Easing.out(Easing.quad));
  if (t <= 0) return null;
  return dash ? (
    <path d={d} stroke={INK} strokeWidth={w} fill="none" strokeLinecap="round" strokeDasharray={dash} opacity={t} />
  ) : (
    <path d={d} pathLength={1} stroke={INK} strokeWidth={w} fill={t >= 1 ? fill : 'none'} strokeLinecap="round" strokeLinejoin="round" strokeDasharray="1 1" strokeDashoffset={1 - t} />
  );
};

/** Hand-lettered note that writes itself left→right. */
const Note: React.FC<{x: number; y: number; text: string; f: number; a: number; size?: number; font?: string; anchor?: 'start' | 'middle'; per?: number}> = ({x, y, text, f, a, size = 44, font = HAND, anchor = 'start', per = 0.6}) => {
  const n = Math.floor(Math.max(0, f - a) / per);
  if (n <= 0) return null;
  return (
    <text x={x} y={y} fontFamily={font} fontSize={size} fill={INK} textAnchor={anchor}>
      {text.slice(0, n)}
    </text>
  );
};

/** Dimension arrow with end ticks (blueprint style). */
const Dim: React.FC<{x1: number; y1: number; x2: number; y2: number; f: number; a: number; b: number}> = ({x1, y1, x2, y2, f, a, b}) => {
  const t = p(f, a, b);
  if (t <= 0) return null;
  const ang = Math.atan2(y2 - y1, x2 - x1);
  const hx = x1 + (x2 - x1) * t;
  const hy = y1 + (y2 - y1) * t;
  const head = (x: number, y: number, dir: number) => `M ${x} ${y} l ${Math.cos(ang + dir + 2.6) * 22} ${Math.sin(ang + dir + 2.6) * 22} M ${x} ${y} l ${Math.cos(ang + dir - 2.6) * 22} ${Math.sin(ang + dir - 2.6) * 22}`;
  return (
    <g stroke={INK} strokeWidth={3} fill="none" strokeLinecap="round">
      <path d={`M ${x1} ${y1} L ${hx} ${hy}`} />
      <path d={head(x1, y1, Math.PI)} />
      {t >= 1 && <path d={head(x2, y2, 0)} />}
    </g>
  );
};

export const SketchTest_v1: React.FC = () => {
  const f = useCurrentFrame();
  const boil = Math.floor(f / 2) % 3; // lines "boil" like redrawn sketches
  const apple = p(f, 56, 72, Easing.in(Easing.quad));
  const zoom = p(f, 82, 104);
  const cam = 1 - 0.45 * zoom;
  return (
    <AbsoluteFill style={{background: PAPER}}>
      {/* graph paper */}
      <AbsoluteFill style={{backgroundImage: `linear-gradient(${GRID} 2px, transparent 2px), linear-gradient(90deg, ${GRID} 2px, transparent 2px), linear-gradient(rgba(40,60,90,0.06) 1px, transparent 1px), linear-gradient(90deg, rgba(40,60,90,0.06) 1px, transparent 1px)`, backgroundSize: '120px 120px, 120px 120px, 24px 24px, 24px 24px'}} />
      <svg width={0} height={0} style={{position: 'absolute'}}>
        <filter id="fx-sketch" x="-2%" y="-2%" width="104%" height="104%">
          <feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves={1} seed={boil + 3} result="n" />
          <feDisplacementMap in="SourceGraphic" in2="n" scale={4} />
        </filter>
      </svg>
      <AbsoluteFill style={{filter: 'url(#fx-sketch)'}}>
        <svg viewBox="0 0 1920 1080" width="100%" height="100%">
          <g opacity={1 - zoom}>
            <Note x={960} y={120} text="How Newton discovered gravity" f={f} a={0} size={96} font={TITLE} anchor="middle" per={0.4} />
            <Ink d="M 520 160 L 1400 168" f={f} a={10} b={22} w={4} />
          </g>
          <g transform={`translate(0 ${-20 * zoom}) translate(960 600) scale(${cam}) translate(-960 -600)`}>
            {/* ground + hatching */}
            <Ink d="M 160 860 Q 700 850 1760 862" f={f} a={8} b={20} />
            {[...Array(14)].map((_, i) => (
              <Ink key={i} d={`M ${220 + i * 100} 868 l -40 40`} f={f} a={14 + i * 0.5} b={20 + i * 0.5} w={3} />
            ))}
            {/* tree */}
            <Ink d="M 640 860 C 650 760 630 640 660 520 M 720 860 C 712 760 730 640 700 520" f={f} a={12} b={28} />
            <Ink d="M 540 520 C 420 500 400 340 520 300 C 520 180 700 160 760 240 C 860 190 980 290 920 380 C 1000 460 900 560 780 530 C 720 580 600 580 540 520 Z" f={f} a={20} b={40} />
            {[...Array(6)].map((_, i) => (
              <Ink key={i} d={`M ${560 + i * 55} ${330 + (i % 2) * 40} q 20 -20 40 0`} f={f} a={34 + i} b={40 + i} w={3} />
            ))}
            {/* Newton, seated (simple ink figure with a curly wig) */}
            <g transform="translate(860 700)">
              <Ink d="M 0 -60 a 34 40 0 1 0 0.1 0" f={f} a={30} b={40} />
              <Ink d="M -38 -70 q -16 20 -6 40 q -14 18 0 38 q -10 20 6 34 M 38 -70 q 16 20 6 40 q 14 18 0 38 q 10 20 -6 34" f={f} a={34} b={44} w={4} />
              <Ink d="M -10 -30 a 4 4 0 1 0 0.1 0 M 14 -30 a 4 4 0 1 0 0.1 0" f={f} a={40} b={44} w={4} />
              <Ink d="M 0 24 L -10 120 L 90 130 L 100 160 M -10 120 L -40 160 M 0 50 L 60 90" f={f} a={38} b={52} />
              {f >= 70 && <Note x={40} y={-110} text="!" f={f} a={70} size={90} font={TITLE} />}
            </g>
            {/* the apple: falls, with motion lines + measurement */}
            <g transform={`translate(800 ${430 + apple * 390})`}>
              <Ink d="M 0 -22 a 22 22 0 1 0 0.1 0" f={f} a={44} b={52} fill={INK} />
              <Ink d="M 0 -22 q 6 -16 14 -20" f={f} a={50} b={54} w={4} />
            </g>
            {f >= 60 && f < 90 && [-14, 0, 14].map((dx) => <Ink key={dx} d={`M ${800 + dx} ${430 + apple * 390 - 40} l 0 -50`} f={f} a={60} b={62} w={3} />)}
            <Dim x1={1000} y1={430} x2={1000} y2={820} f={f} a={60} b={74} />
            <Note x={1030} y={640} text="falls ↓  g ≈ 9.8 m/s²" f={f} a={72} size={46} />
            {/* zoomed out: Earth, Moon, orbit */}
            <g opacity={zoom}>
              <Ink d="M 960 860 a 1250 1250 0 1 0 0.1 0" f={f} a={84} b={104} w={7} />
              <Note x={960} y={1010} text="EARTH" f={f} a={100} size={80} anchor="middle" />
              <Ink d="M -300 -300 Q 960 -900 2300 -280" f={f} a={96} b={116} w={4} dash="22 18" />
              <Ink d="M 1980 -330 a 70 70 0 1 0 0.1 0" f={f} a={104} b={112} w={6} />
              <Note x={2080} y={-250} text="MOON" f={f} a={110} size={70} />
              <Dim x1={1960} y1={-240} x2={1600} y2={200} f={f} a={112} b={124} />
              <Note x={1700} y={-60} text="same pull?" f={f} a={120} size={64} />
            </g>
          </g>
          {/* the idea, written in */}
          <Note x={960} y={990} text="F = G · m₁m₂ / r²" f={f} a={126} size={84} anchor="middle" per={0.5} />
          {f >= 138 && <Ink d="M 640 1012 Q 960 1030 1280 1008" f={f} a={138} b={146} w={4} />}
        </svg>
      </AbsoluteFill>
      <Audio src={staticFile('music/Wallpaper.mp3')} volume={0.25} />
      {[
        [8, 'scribble'],
        [20, 'scribble'],
        [34, 'scribble'],
        [62, 'whoosh'],
        [72, 'thud'],
        [74, 'pencil_tap'],
        [84, 'whoosh'],
        [96, 'scribble'],
        [126, 'scribble'],
        [140, 'ding_whoosh'],
      ].map(([at, s], i) => (
        <Sequence key={i} from={at as number} durationInFrames={30} layout="none">
          <Audio src={staticFile(`sfx/${s}.wav`)} volume={s === 'scribble' ? 0.6 : 0.8} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
