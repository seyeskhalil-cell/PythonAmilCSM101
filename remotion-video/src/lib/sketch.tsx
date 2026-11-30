import React from 'react';
import {AbsoluteFill, Audio, Easing, Sequence, continueRender, delayRender, interpolate, staticFile, useCurrentFrame} from 'remotion';

// Sketch / blueprint toolkit (docs/STYLE_sketch.md). Videos using it render at 15 fps and
// place beats in VOICE SECONDS via V(t), so drawing lines up with the narration.
export const FPS = 15;
export const INK = '#141414';
export const PAPER = '#F3F0E8';
export const HAND = 'ArchitectsDaughter, cursive';
export const TITLE = 'CaveatBold, cursive';
export const SFX_GAIN = 0.35; // light SFX (CLAUDE.md §4)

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

export const p = (f: number, a: number, b: number, e = Easing.inOut(Easing.cubic)) =>
  interpolate(f, [a, b], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: e});
export const lerp = (t: number, a: number, b: number) => a + (b - a) * t;

/** Graph paper + the ink "boil" filter; children are drawn in a 1920×1080 svg. */
export const SketchPage: React.FC<{children: React.ReactNode; opacity?: number; cam?: number; cx?: number; cy?: number}> = ({children, opacity = 1, cam = 1, cx = 960, cy = 540}) => (
  <AbsoluteFill style={{filter: 'url(#fx-sketch)', opacity}}>
    <svg viewBox="0 0 1920 1080" width="100%" height="100%">
      <g transform={`translate(${cx} ${cy}) scale(${cam}) translate(${-cx} ${-cy})`}>{children}</g>
    </svg>
  </AbsoluteFill>
);

export const SketchRoot: React.FC<{children: React.ReactNode}> = ({children}) => {
  const f = useCurrentFrame();
  const boil = Math.floor(f / 2) % 3;
  const GRID = 'rgba(40,60,90,0.13)';
  return (
    <AbsoluteFill style={{background: PAPER}}>
      <AbsoluteFill
        style={{
          backgroundImage: `linear-gradient(${GRID} 2px, transparent 2px), linear-gradient(90deg, ${GRID} 2px, transparent 2px), linear-gradient(rgba(40,60,90,0.06) 1px, transparent 1px), linear-gradient(90deg, rgba(40,60,90,0.06) 1px, transparent 1px)`,
          backgroundSize: '120px 120px, 120px 120px, 24px 24px, 24px 24px',
        }}
      />
      <svg width={0} height={0} style={{position: 'absolute'}}>
        <filter id="fx-sketch" x="-2%" y="-2%" width="104%" height="104%">
          <feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves={1} seed={boil + 3} result="n" />
          <feDisplacementMap in="SourceGraphic" in2="n" scale={4} />
        </filter>
      </svg>
      {children}
    </AbsoluteFill>
  );
};

/** A path that draws itself on between frames a and b (fills once fully drawn). */
export const Ink: React.FC<{d: string; f: number; a: number; b?: number; w?: number; dash?: string; fill?: string; o?: number}> = ({d, f, a, b, w = 5, dash, fill = 'none', o = 1}) => {
  const t = p(f, a, b ?? a + 8, Easing.out(Easing.quad));
  if (t <= 0) return null;
  return dash ? (
    <path d={d} stroke={INK} strokeWidth={w} fill="none" strokeLinecap="round" strokeDasharray={dash} opacity={t * o} />
  ) : (
    <path d={d} pathLength={1} stroke={INK} strokeWidth={w} fill={t >= 1 ? fill : 'none'} strokeLinecap="round" strokeLinejoin="round" strokeDasharray="1 1" strokeDashoffset={1 - t} opacity={o} />
  );
};

/** Hand-lettered note that writes itself left→right. */
export const Note: React.FC<{x: number; y: number; text: string; f: number; a: number; size?: number; font?: string; anchor?: 'start' | 'middle' | 'end'; per?: number; rot?: number}> = ({x, y, text, f, a, size = 48, font = HAND, anchor = 'start', per = 0.5, rot = 0}) => {
  const n = Math.floor(Math.max(0, f - a) / per);
  if (n <= 0) return null;
  return (
    <text x={x} y={y} fontFamily={font} fontSize={size} fill={INK} textAnchor={anchor} transform={rot ? `rotate(${rot} ${x} ${y})` : undefined}>
      {text.slice(0, n)}
    </text>
  );
};

/** Arrow (one head) or dimension line (two heads) that draws on. */
export const Arrow: React.FC<{x1: number; y1: number; x2: number; y2: number; f: number; a: number; b?: number; both?: boolean; w?: number}> = ({x1, y1, x2, y2, f, a, b, both, w = 4}) => {
  const t = p(f, a, b ?? a + 8);
  if (t <= 0) return null;
  const ang = Math.atan2(y2 - y1, x2 - x1);
  const hx = x1 + (x2 - x1) * t;
  const hy = y1 + (y2 - y1) * t;
  const head = (x: number, y: number, dir: number) =>
    `M ${x} ${y} l ${Math.cos(ang + dir + 2.6) * 24} ${Math.sin(ang + dir + 2.6) * 24} M ${x} ${y} l ${Math.cos(ang + dir - 2.6) * 24} ${Math.sin(ang + dir - 2.6) * 24}`;
  return (
    <g stroke={INK} strokeWidth={w} fill="none" strokeLinecap="round">
      <path d={`M ${x1} ${y1} L ${hx} ${hy}`} />
      {both && <path d={head(x1, y1, Math.PI)} />}
      {t >= 1 && <path d={head(x2, y2, 0)} />}
    </g>
  );
};

/** Big scribbled ✗ over an area. */
export const Cross: React.FC<{x: number; y: number; s?: number; f: number; a: number}> = ({x, y, s = 1, f, a}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <Ink d="M -60 -60 L 60 60" f={f} a={a} b={a + 4} w={10} />
    <Ink d="M 60 -60 L -60 60" f={f} a={a + 3} b={a + 7} w={10} />
  </g>
);

/** Simple ink person. wig: Newton-style curls; hat: tricorn-ish; age changes posture slightly. */
export const Person: React.FC<{x: number; y: number; f: number; a: number; s?: number; wig?: boolean; hat?: boolean; sit?: boolean; flip?: boolean}> = ({x, y, f, a, s = 1, wig, hat, sit, flip}) => (
  <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
    <Ink d="M 0 -60 a 34 40 0 1 0 0.1 0" f={f} a={a} b={a + 6} />
    {wig && <Ink d="M -38 -70 q -16 20 -6 40 q -14 18 0 38 q -10 20 6 34 M 38 -70 q 16 20 6 40 q 14 18 0 38 q 10 20 -6 34" f={f} a={a + 3} b={a + 9} w={4} />}
    {hat && <Ink d="M -50 -92 L 50 -92 L 30 -120 L -30 -120 Z" f={f} a={a + 3} b={a + 8} w={4} fill={INK} />}
    <Ink d="M -10 -30 a 4 4 0 1 0 0.1 0 M 14 -30 a 4 4 0 1 0 0.1 0" f={f} a={a + 6} b={a + 8} w={4} />
    {sit ? (
      <Ink d="M 0 24 L -10 120 L 90 130 L 100 160 M -10 120 L -40 160 M 0 50 L 60 90" f={f} a={a + 5} b={a + 14} />
    ) : (
      <Ink d="M 0 24 L 0 140 L -30 230 M 0 140 L 30 230 M 0 60 L -50 110 M 0 60 L 50 110" f={f} a={a + 5} b={a + 14} />
    )}
  </g>
);


/** Speech-bubble tail aimed at the speaker (tx, ty in the same coordinates as x, y).
 * Returns [base1, tip, base2] in bubble-local coordinates. */
export const tailPts = (x: number, y: number, width: number, h: number, tx: number, ty: number) => {
  const below = ty > y;
  const ey = below ? h / 2 - 2 : -h / 2 + 2;
  const bx = Math.max(-width / 2 + 50, Math.min(width / 2 - 50, tx - x));
  const dx = tx - x - bx;
  const dy = ty - y - ey;
  const d = Math.hypot(dx, dy) || 1;
  const len = Math.max(30, Math.min(d - 30, 130));
  return [
    [bx - 22, ey],
    [bx + (dx / d) * len, ey + (dy / d) * len],
    [bx + 22, ey],
  ];
};

/** Speech bubble drawn in ink, text written in; tail points at the speaker (tx, ty). */
export const Say: React.FC<{x: number; y: number; text: string; f: number; a: number; tx?: number; ty?: number; w?: number; size?: number}> = ({x, y, text, f, a, tx, ty, w, size = 44}) => {
  const width = w ?? 60 + text.length * size * 0.5;
  const [b1, tip, b2] = tailPts(x, y, width, 110, tx ?? x - width / 2, ty ?? y + 200);
  return (
    <g transform={`translate(${x} ${y})`}>
      <Ink d={`M ${-width / 2 + 30} -55 h ${width - 60} q 30 0 30 30 v 50 q 0 30 -30 30 h ${-(width - 60)} q -30 0 -30 -30 v -50 q 0 -30 30 -30 Z`} f={f} a={a} b={a + 6} w={4} fill="rgb(243,240,232)" />
      {f >= a + 6 && (
        <>
          <path d={`M ${b1.join(' ')} L ${tip.join(' ')} L ${b2.join(' ')}`} stroke={INK} strokeWidth={4} fill="rgb(243,240,232)" strokeLinejoin="round" />
          <path d={`M ${b1[0] + 3} ${b1[1]} L ${b2[0] - 3} ${b2[1]}`} stroke="rgb(243,240,232)" strokeWidth={7} />
        </>
      )}
      <Note x={0} y={size * 0.3} text={text} f={f} a={a + 5} size={size} anchor="middle" per={0.35} />
    </g>
  );
};

export type SfxCue = [number, string, number?]; // [frame, sound, volume]
export const Sfx: React.FC<{cues: SfxCue[]}> = ({cues}) => (
  <>
    {cues.map(([at, src, vol], i) => (
      <Sequence key={i} from={Math.max(0, Math.round(at))} durationInFrames={45} layout="none">
        <Audio src={staticFile(`sfx/${src}.wav`)} volume={(vol ?? 1) * SFX_GAIN} />
      </Sequence>
    ))}
  </>
);
