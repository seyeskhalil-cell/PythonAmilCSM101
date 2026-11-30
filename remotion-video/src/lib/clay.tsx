import React, {createContext, useContext} from 'react';
import {AbsoluteFill, Audio, Easing, Img, Sequence, interpolate, interpolateColors, random, spring, staticFile, useCurrentFrame} from 'remotion';
import {LOOKS, Look, LookCtx, LookFilters} from '../videos/style-test/looks';
import {Eye, Hat} from '../videos/style-test/StyleTest_v1'; // also loads the bundled font

export const CLAY = LOOKS.find((l) => l.id === 'clay')!;
/** Paper cutout look as used for full videos: 15 drawings/s so it maps 1:1 onto a 15 fps render. */
export const PAPER: Look = {...LOOKS.find((l) => l.id === 'paper')!, step: 2, filter: 'paperlite'};
/** The look of the composition being rendered. Set by ThemeRoot before children render. */
export const ACTIVE = {look: CLAY as Look, sfxGain: 1};
/** Scenes are authored in 30 fps frames, whatever fps the composition renders at. */
export const AUTHOR_FPS = 30;
const EXTRA = {
  leaf: '#5E9B45',
  leafDark: '#3F7432',
  podYellow: '#E9A93A',
  podRed: '#C4562F',
  pulp: '#F2EADF',
  wood: '#A0703F',
  woodDark: '#7A522C',
  burlap: '#B08A5A',
  sea: '#2F8F9A',
  shell: '#B07A50',
  sugar: '#FFFDF7',
  red: '#D9483B',
};
// K is the live palette: base colors come from the active look (ThemeRoot reassigns them).
export const K = {...CLAY.C, label: CLAY.C.paper, ...EXTRA};
export const FONT = 'HIB, Inter Display, sans-serif';

/** Time-stretch for a scene authored at one length but fitted to the voice at another:
 * value = authoredFrames / actualFrames. 1 = no stretch. */
export const StretchCtx = createContext(1);
/** Authored frames skipped at the start of a scene (e.g. audio that was cut from the front). */
export const OffsetCtx = createContext(0);
/** Scene-local authored frame (not held). */
export const useT = () => useCurrentFrame() * useContext(StretchCtx) + useContext(OffsetCtx);
/** Animation frame held "on twos" (CLAUDE.md §3). Audio uses real frames. */
export const useF = () => {
  const t = useT();
  const st = ACTIVE.look.step;
  return Math.floor(t / st) * st;
};
/** 0→1 progress between frames a and b, clamped. */
export const p = (f: number, a: number, b: number, ease?: (t: number) => number) =>
  interpolate(f, [a, b], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ease});
export const lerp = (t: number, a: number, b: number) => a + (b - a) * t;
export const eOut = Easing.out(Easing.cubic);
export const eIn = Easing.in(Easing.cubic);
export const eIO = Easing.inOut(Easing.cubic);
export const useSpring = (f: number, at: number, damping = 13, dur?: number) =>
  spring({frame: f - at, fps: AUTHOR_FPS, config: {damping}, durationInFrames: dur});

/** Sets the active look + palette, then renders children with its SVG filters available.
 * rate = authored frames per rendered frame (2 when a 30 fps-authored video renders at 15 fps). */
export const ThemeRoot: React.FC<{look: Look; label: string; rate?: number; sfxGain?: number; children: React.ReactNode}> = ({look, label, rate = 1, sfxGain = 1, children}) => {
  ACTIVE.look = look;
  ACTIVE.sfxGain = sfxGain;
  Object.assign(K, look.C, {label});
  const frame = useCurrentFrame() * rate;
  return (
    <LookCtx.Provider value={look}>
      <AbsoluteFill style={{background: K.bg}}>
        <LookFilters look={look} frame={frame} />
        {children}
      </AbsoluteFill>
    </LookCtx.Provider>
  );
};
export const ClayRoot: React.FC<{children: React.ReactNode}> = ({children}) => (
  <ThemeRoot look={CLAY} label={CLAY.C.paper}>
    {children}
  </ThemeRoot>
);
const fxUrl = () => `url(#fx-${ACTIVE.look.filter})`;

/** Warm backdrop, spotlight pool and tabletop floor. glow 0..1 tints the pool with heat. */
export const Backdrop: React.FC<{glow?: number; glowColor?: string; x?: number; y?: number; floor?: boolean}> = ({glow = 0, glowColor = K.glow, x = 50, y = 58, floor = true}) =>
  ACTIVE.look.filter.startsWith('paper') ? (
    // Cardboard: a pre-made texture image (cheap) + a soft colored light pool for heat.
    <AbsoluteFill>
      <Img src={staticFile('textures/cardboard.jpg')} style={{width: '100%', height: '100%'}} />
      <AbsoluteFill style={{background: `radial-gradient(circle at ${x}% ${y}%, ${glowColor} 0%, rgba(0,0,0,0) 55%)`, opacity: 0.25 + 0.55 * glow}} />
      {floor && <div style={{position: 'absolute', top: 870, width: '100%', height: 220, background: '#8C6A48', boxShadow: '0 -8px 14px rgba(40,25,15,0.35)'}} />}
    </AbsoluteFill>
  ) : (
  <AbsoluteFill style={{background: `radial-gradient(circle at ${x}% ${y}%, ${interpolateColors(glow, [0, 1], [K.bg2, glowColor])} 0%, ${K.bg} 70%)`}}>
    {floor && <div style={{position: 'absolute', top: 880, width: '100%', height: 200, background: K.ink, opacity: 0.45}} />}
  </AbsoluteFill>
  );

/** Everything inside gets the clay filter (light, lumps, thumbprints, contact shadow). */
export const ClaySvg: React.FC<{children: React.ReactNode; cam?: number; camX?: number; camY?: number}> = ({children, cam = 1, camX = 0, camY = 0}) => (
  <AbsoluteFill style={{filter: fxUrl()}}>
    <AbsoluteFill style={{transform: `translate(${camX}px, ${camY}px) scale(${cam})`}}>
      <svg viewBox="0 0 1920 1080" width="100%" height="100%">
        {children}
      </svg>
    </AbsoluteFill>
  </AbsoluteFill>
);

type Cue = [number, string];
const current = (f: number, cues: Cue[]) => {
  let c: Cue | null = null;
  for (const q of cues) if (f >= q[0]) c = q;
  return c;
};

/** Big clay word(s) at the top. cues: [frame, text]; '' hides. */
export const Caption: React.FC<{cues: Cue[]; size?: number}> = ({cues, size = 112}) => {
  const f = useF();
  const c = current(f, cues);
  if (!c || !c[1]) return null;
  const s = spring({frame: f - c[0], fps: AUTHOR_FPS, config: {damping: 12, mass: 0.6}});
  if (ACTIVE.look.captionStyle === 'tiles') {
    const text = c[1];
    return (
      <AbsoluteFill style={{filter: fxUrl()}}>
        <div style={{position: 'absolute', top: 54, width: '100%', display: 'flex', justifyContent: 'center', gap: 6, fontFamily: FONT, fontSize: size * 0.8, transform: `scale(${0.6 + 0.4 * s}) rotate(${(1 - s) * -6}deg)`, opacity: s}}>
          {text.split('').map((ch, i) =>
            ch === ' ' ? (
              <span key={i} style={{width: 28}} />
            ) : (
              <span key={i} style={{background: [K.paper, K.hat, K.teal, K.amber][i % 4], color: i % 4 === 0 ? K.ink : K.paper, padding: '0 12px', transform: `rotate(${(random(`r${text}${i}`) - 0.5) * 10}deg) translateY(${(random(`y${text}${i}`) - 0.5) * 12}px)`}}>
                {ch}
              </span>
            ),
          )}
        </div>
      </AbsoluteFill>
    );
  }
  return (
    <AbsoluteFill style={{filter: fxUrl()}}>
      <div style={{position: 'absolute', top: 58, width: '100%', textAlign: 'center', fontFamily: FONT, fontSize: size, color: K.hat, letterSpacing: 2, transform: `scale(${0.6 + 0.4 * s}) rotate(${(1 - s) * -6}deg)`, opacity: s}}>
        {c[1]}
      </div>
    </AbsoluteFill>
  );
};

/** Plain, readable fact line at the bottom (carries what narration would say). */
export const Fact: React.FC<{cues: Cue[]}> = ({cues}) => {
  const f = useT();
  const c = current(f, cues);
  if (!c || !c[1]) return null;
  const o = p(f, c[0], c[0] + 8);
  return (
    <div style={{position: 'absolute', bottom: 34, width: '100%', display: 'flex', justifyContent: 'center', opacity: o, transform: `translateY(${(1 - o) * 14}px)`}}>
      <div style={{maxWidth: 1500, padding: '14px 34px 18px', borderRadius: 26, background: 'rgba(22,13,9,0.72)', color: K.paper, fontFamily: FONT, fontSize: 44, lineHeight: 1.22, textAlign: 'center'}}>
        {c[1]}
      </div>
    </div>
  );
};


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

/** Comic speech bubble (svg, inside ClaySvg). Pass tx/ty = the speaker's head so the tail points at them. */
export const Bubble: React.FC<{x: number; y: number; text: string; f: number; at: number; until?: number; w?: number; tail?: 'l' | 'r'; tx?: number; ty?: number}> = ({x, y, text, f, at, until = 1e9, w, tail = 'l', tx, ty}) => {
  const s = useSpring(f, at, 11);
  if (f < at || f >= until) return null;
  const width = w ?? 40 + text.length * 27;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {tx !== undefined && ty !== undefined ? (
        <path d={`M ${tailPts(x, y, width, 100, tx, ty).map((q) => q.join(' ')).join(' L ')} Z`} fill={K.paper} />
      ) : (
        <path d={tail === 'l' ? `M ${-width / 2 + 40} 40 L ${-width / 2 + 10} 90 L ${-width / 2 + 90} 40 Z` : `M ${width / 2 - 40} 40 L ${width / 2 - 10} 90 L ${width / 2 - 90} 40 Z`} fill={K.paper} />
      )}
      <rect x={-width / 2} y={-50} width={width} height={100} rx={44} fill={K.paper} />
      <text x={0} y={16} textAnchor="middle" fontFamily={FONT} fontSize={46} fill={K.ink}>
        {text}
      </text>
    </g>
  );
};

/** Rounded clay sign with text. */
export const Plaque: React.FC<{x: number; y: number; w: number; h?: number; text: string; size?: number; color?: string; fg?: string; s?: number}> = ({x, y, w, h = 110, text, size = 56, color = K.tray, fg = K.paper, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={28} fill={color} />
    <text x={0} y={size * 0.36} textAnchor="middle" fontFamily={FONT} fontSize={size} fill={fg}>
      {text}
    </text>
  </g>
);

export const arc = (r: number, a0: number, a1: number) => {
  const pt = (a: number) => [r * Math.cos(a - Math.PI / 2), r * Math.sin(a - Math.PI / 2)];
  const [x0, y0] = pt(a0);
  const [x1, y1] = pt(a1);
  return `M 0 0 L ${x0} ${y0} A ${r} ${r} 0 ${a1 - a0 > Math.PI ? 1 : 0} 1 ${x1} ${y1} Z`;
};

/** Chocolate bar, optionally with Nub's face + hat. */
export const ChocBar: React.FC<{f: number; face?: boolean; wink?: boolean; dull?: boolean; color?: string}> = ({f, face, wink, dull, color = K.choc}) => (
  <g>
    <rect x={-310} y={-40} width={620} height={200} rx={16} fill={dull ? '#7A6A5E' : color} />
    {[0, 1, 2, 3].map((i) =>
      [0, 1].map((j) => (
        <rect key={`${i}${j}`} x={-290 + i * 150} y={-30 + j * 95} width={130} height={80} rx={10} fill="none" stroke={dull ? '#9A8C80' : K.chocLine} strokeWidth={6} opacity={face && (i === 1 || i === 2) ? 0.25 : 1} />
      )),
    )}
    {dull && [-200, -40, 120].map((x) => <path key={x} d={`M ${x} -30 q 30 60 -10 170`} stroke="#B9AEA4" strokeWidth={8} fill="none" opacity={0.7} />)}
    {face && (
      <>
        <g transform="translate(0 50) scale(1.05)">
          <Eye dx={-40} y={-20} blink={1} look="r" dizzy={false} f={f} />
          {wink ? <path d="M 18 -20 Q 40 -36 62 -20" stroke={K.ink} strokeWidth={8} fill="none" strokeLinecap="round" /> : <Eye dx={40} y={-20} blink={1} look="r" dizzy={false} f={f} />}
          <path d="M -40 40 Q 0 85 40 40" stroke={K.eyeWhite} strokeWidth={9} fill="none" strokeLinecap="round" />
        </g>
        <g transform="translate(0 -46)">
          <Hat s={0.85} />
        </g>
      </>
    )}
  </g>
);

export const Sparkles: React.FC<{f: number; at: number; pts: number[][]}> = ({f, at, pts}) => {
  return (
    <g>
      {pts.map(([x, y], i) => {
        const s = spring({frame: f - at - i * 3, fps: AUTHOR_FPS, config: {damping: 9}});
        return <path key={i} d="M 0 -30 L 8 -8 L 30 0 L 8 8 L 0 30 L -8 8 L -30 0 L -8 -8 Z" transform={`translate(${x} ${y}) scale(${s}) rotate(${f * 4})`} fill={K.amber} />;
      })}
    </g>
  );
};

/** Cocoa pod (ribbed). */
export const Pod: React.FC<{color?: string; s?: number}> = ({color = K.podYellow, s = 1}) => (
  <g transform={`scale(${s})`}>
    <ellipse rx={52} ry={96} fill={color} />
    {[-30, -10, 10, 30].map((x) => (
      <path key={x} d={`M ${x} -88 Q ${x * 1.5} 0 ${x} 88`} stroke={K.ink} strokeOpacity={0.25} strokeWidth={5} fill="none" />
    ))}
    <rect x={-8} y={-112} width={16} height={24} rx={6} fill={K.woodDark} />
  </g>
);

/** Gloved clay hand. */
export const Glove: React.FC<{rot?: number}> = ({rot = 0}) => (
  <g transform={`rotate(${rot})`}>
    <rect x={-20} y={-10} width={160} height={70} rx={30} fill={K.teal} />
    <ellipse cx={0} cy={25} rx={55} ry={50} fill={K.teal} />
    <ellipse cx={-30} cy={-20} rx={18} ry={30} fill={K.teal} />
  </g>
);

export type SfxCue = {src: string; at: number; vol?: number; dur?: number; loop?: boolean};
export const Sfx: React.FC<{cues: SfxCue[]}> = ({cues}) => {
  const k = useContext(StretchCtx);
  const off = useContext(OffsetCtx);
  return (
  <>
    {cues.map((s, i) => {
      const at = s.at - off;
      const dur = s.dur ?? 60;
      if (at + (s.loop ? dur : 0) <= 0 || (!s.loop && at < 0)) return null;
      return (
      <Sequence key={i} from={Math.round(Math.max(0, at) / k)} durationInFrames={Math.max(1, Math.round((s.loop ? dur + Math.min(0, at) : dur) / k))} layout="none">
        <Audio src={staticFile(`sfx/${s.src}.wav`)} volume={(s.vol ?? 1) * ACTIVE.sfxGain} loop={s.loop} />
      </Sequence>
      );
    })}
  </>
  );
};
