import React from 'react';
import {
  AbsoluteFill,
  Audio,
  Easing,
  Sequence,
  continueRender,
  delayRender,
  interpolate,
  interpolateColors,
  random,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import {LOOKS, Look, LookCtx, LookFilters, useLook} from './looks';

// Same story, timing and SFX as ChocolateTest_v1, re-skinned per look.
const T = {land: 18, roastStart: 60, crack: 128, grindStart: 165, intoRollers: 178, pourStart: 225, reveal: 258, end: 300};
const SFX: {src: string; at: number; vol?: number; dur?: number}[] = [
  {src: 'pop', at: T.land},
  {src: 'sizzle', at: T.roastStart, vol: 0.7, dur: 60},
  {src: 'crack', at: T.crack},
  {src: 'whoosh', at: T.crack + 3, vol: 0.8},
  {src: 'grind', at: T.intoRollers - 3, vol: 0.8, dur: 50},
  {src: 'plop', at: T.pourStart + 8},
  {src: 'plop', at: T.pourStart + 20, vol: 0.6},
  {src: 'ding_whoosh', at: T.reveal - 8},
];

const fontHandle = delayRender('font');
new FontFace('HIB', `url(${staticFile('fonts/InterDisplay-Black.otf')})`)
  .load()
  .then((f) => {
    document.fonts.add(f);
    continueRender(fontHandle);
  })
  .catch(() => continueRender(fontHandle));

export const Hat: React.FC<{s?: number}> = ({s = 1}) => {
  const {C, outline} = useLook();
  return (
    <g transform={`scale(${s})`}>
      <path d="M -70 0 Q -70 -62 0 -62 Q 70 -62 70 0 Z" fill={C.hat} stroke={C.ink} strokeWidth={8 * outline} />
      <rect x={-88} y={-6} width={176} height={16} rx={8} fill={C.hat} stroke={C.ink} strokeWidth={7 * outline} />
      <rect x={-8} y={-60} width={16} height={40} rx={6} fill={C.hatDark} />
    </g>
  );
};

export const Eye: React.FC<{dx: number; y: number; blink: number; look: 'l' | 'r' | 'c'; dizzy: boolean; f: number}> = ({dx, y, blink, look, dizzy, f}) => {
  const L = useLook();
  const {C} = L;
  if (dizzy)
    return (
      <path d={`M ${dx - 14} ${y} a 14 14 0 1 1 14 14 a 8 8 0 1 1 -8 -8`} transform={`rotate(${f * 25} ${dx} ${y})`} stroke={C.ink} strokeWidth={6} fill="none" />
    );
  const px = dx + (look === 'l' ? -4 : 3);
  if (L.rubberHose)
    // tall oval eyes with pie-cut pupils
    return (
      <g>
        <ellipse cx={dx} cy={y - 6} rx={20} ry={34 * blink} fill={C.eyeWhite} stroke={C.ink} strokeWidth={6} />
        <ellipse cx={px} cy={y} rx={11} ry={22 * blink} fill={C.ink} />
        <path d={`M ${px} ${y - 6} l 9 -10 l 0 14 Z`} fill={C.eyeWhite} />
      </g>
    );
  return (
    <g>
      <ellipse cx={dx} cy={y} rx={22} ry={28 * blink} fill={C.eyeWhite} stroke={C.ink} strokeWidth={6} />
      <circle cx={px} cy={y + 4} r={11 * blink} fill={C.ink} />
    </g>
  );
};

export const Nub: React.FC<{color: string; squash?: number; mood?: string; sweat?: number; shellCrack?: number; f: number}> = ({
  color,
  squash = 1,
  mood = 'happy',
  sweat = 0,
  shellCrack = 0,
  f,
}) => {
  const L = useLook();
  const {C, outline} = L;
  const sw = 220 * squash;
  const sh = 300 / squash;
  const blink = f % 70 > 65 ? 0.15 : 1;
  const eyeY = -sh * 0.08;
  const swing = L.rubberHose ? Math.sin(f * 0.35) * 18 : 0; // rubber-hose bounce
  const up = mood === 'proud';
  const arm = (side: 1 | -1) => {
    const x0 = side * (sw / 2 - 6);
    const ex = side * 55;
    const ey = up ? -80 : 50 + side * swing;
    return (
      <g>
        <path d={`M ${x0} 10 q ${side * 40} ${up ? -70 : 20} ${ex} ${ey}`} stroke={C.ink} strokeWidth={L.rubberHose ? 12 : 10} fill="none" strokeLinecap="round" />
        {L.rubberHose && <circle cx={x0 + ex} cy={10 + ey} r={17} fill={C.eyeWhite} stroke={C.ink} strokeWidth={5} />}
      </g>
    );
  };
  const mouth =
    mood === 'happy' || mood === 'proud' ? (
      <path d={`M -34 ${sh * 0.14} Q 0 ${sh * 0.14 + 30} 34 ${sh * 0.14}`} stroke={C.ink} strokeWidth={7} fill="none" strokeLinecap="round" />
    ) : mood === 'worried' ? (
      <path d={`M -26 ${sh * 0.2} Q 0 ${sh * 0.12} 26 ${sh * 0.2}`} stroke={C.ink} strokeWidth={7} fill="none" strokeLinecap="round" />
    ) : (
      <ellipse cx={0} cy={sh * 0.17} rx={14} ry={18} fill={C.ink} />
    );
  return (
    <g>
      {arm(-1)}
      {arm(1)}
      <ellipse cx={0} cy={0} rx={sw / 2} ry={sh / 2} fill={color} stroke={C.ink} strokeWidth={9 * outline} />
      <path d={`M 0 ${-sh / 2 + 18} Q ${sw * 0.12} 0 0 ${sh / 2 - 18}`} stroke={C.ink} strokeOpacity={0.35 + shellCrack * 0.65} strokeWidth={5 + shellCrack * 5} fill="none" />
      {L.filter !== 'pixel' && <ellipse cx={-sw * 0.22} cy={-sh * 0.24} rx={sw * 0.07} ry={sh * 0.1} fill="#fff" opacity={0.18} />}
      <Eye dx={-40} y={eyeY} blink={blink} look={mood === 'worried' ? 'l' : 'r'} dizzy={mood === 'dizzy'} f={f} />
      <Eye dx={40} y={eyeY} blink={blink} look={mood === 'worried' ? 'l' : 'r'} dizzy={mood === 'dizzy'} f={f} />
      {mouth}
      {sweat > 0 &&
        [0, 1].map((i) => {
          const p = (f * 0.04 + i * 0.5) % 1;
          return (
            <path key={i} d="M 0 -16 Q 10 0 0 8 Q -10 0 0 -16 Z" transform={`translate(${(i ? 1 : -1) * (sw / 2 - 6)} ${-sh * 0.25 + p * 60})`} fill={C.teal} stroke={C.ink} strokeWidth={3} opacity={sweat * (1 - p)} />
          );
        })}
      <g transform={`translate(0 ${-sh / 2 + 8})`}>
        <Hat />
      </g>
    </g>
  );
};

export const Flames: React.FC<{f: number}> = ({f}) => {
  const {C, outline} = useLook();
  return (
    <g>
      {[-300, -150, 0, 150, 300].map((x, i) => {
        const h = 90 + 25 * Math.sin(f * 0.6 + i * 1.7);
        return (
          <g key={x} transform={`translate(${x} 0)`}>
            <path d={`M -45 0 Q -50 ${-h * 0.6} 0 ${-h} Q 50 ${-h * 0.6} 45 0 Z`} fill={C.amber} stroke={C.ink} strokeWidth={6 * outline} />
            <path d={`M -20 0 Q -22 ${-h * 0.35} 0 ${-h * 0.55} Q 22 ${-h * 0.35} 20 0 Z`} fill={C.hat} />
          </g>
        );
      })}
    </g>
  );
};

export const Roller: React.FC<{x: number; dir: number; f: number}> = ({x, dir, f}) => {
  const {C, outline} = useLook();
  return (
    <g transform={`translate(${x} 0) rotate(${dir * f * 14})`}>
      <circle r={120} fill={C.metal} stroke={C.ink} strokeWidth={9 * Math.max(outline, 0.5)} />
      <circle r={120} fill="none" stroke={C.teal} strokeWidth={6} strokeDasharray="30 22" opacity={0.8} />
      <circle r={22} fill={C.ink} />
      <rect x={-6} y={-110} width={12} height={60} fill={C.ink} opacity={0.5} />
    </g>
  );
};

const Caption: React.FC<{text: string; start: number; f: number; fps: number}> = ({text, start, f, fps}) => {
  const L = useLook();
  const {C} = L;
  const s = spring({frame: f - start, fps, config: {damping: 12, mass: 0.6}});
  const base: React.CSSProperties = {
    position: 'absolute',
    top: 64,
    width: '100%',
    textAlign: 'center',
    fontFamily: L.font === 'Inter Display' ? 'HIB, Inter Display, sans-serif' : `${L.font}, serif`,
    fontSize: L.captionSize,
    fontWeight: 900,
    transform: `scale(${0.6 + 0.4 * s}) rotate(${(1 - s) * -6}deg)`,
    opacity: s,
  };
  if (L.captionStyle === 'tiles')
    return (
      <div style={{...base, display: 'flex', justifyContent: 'center', gap: 6}}>
        {text.split('').map((ch, i) =>
          ch === ' ' ? (
            <span key={i} style={{width: 30}} />
          ) : (
            <span
              key={i}
              style={{
                background: [C.paper, C.hat, C.teal, C.amber][i % 4],
                color: i % 4 === 0 ? C.ink : C.paper,
                padding: '0 14px',
                transform: `rotate(${(random(`r${text}${i}`) - 0.5) * 12}deg) translateY(${(random(`y${text}${i}`) - 0.5) * 14}px)`,
                boxShadow: '5px 7px 0 rgba(40,25,15,0.4)',
                fontSize: L.captionSize * 0.85,
              }}
            >
              {ch}
            </span>
          ),
        )}
      </div>
    );
  if (L.captionStyle === 'brush')
    return <div style={{...base, color: C.ink, fontStyle: 'italic', letterSpacing: 4}}>{text}</div>;
  if (L.captionStyle === 'titlecard')
    return (
      <div style={{...base, top: 50}}>
        <span style={{display: 'inline-block', padding: '6px 48px 14px', border: `8px double ${C.ink}`, borderRadius: 40, background: C.paper, color: C.ink, letterSpacing: 6}}>
          {text}
        </span>
      </div>
    );
  if (L.captionStyle === 'pixel')
    return <div style={{...base, color: C.paper, letterSpacing: 8, textShadow: `8px 8px 0 ${C.ink}, -4px -4px 0 ${C.amber}`}}>{text}</div>;
  if (L.captionStyle === 'clay')
    return <div style={{...base, color: C.hat, letterSpacing: 2}}>{text}</div>;
  return <div style={{...base, color: C.paper, textShadow: `0 8px 0 ${C.ink}`}}>{text}</div>;
};

const Background: React.FC<{look: Look; heat: number; frame: number}> = ({look, heat, frame}) => {
  const {C} = look;
  const glow = interpolateColors(heat, [0, 1], [C.bg2, C.glow]);
  if (look.filter === 'pixel')
    return (
      <AbsoluteFill style={{background: C.bg}}>
        {[0, 1, 2, 3].map((i) => (
          <div key={i} style={{position: 'absolute', left: 960 - (4 - i) * 180, top: 600 - (4 - i) * 110, width: (4 - i) * 360, height: (4 - i) * 220, background: interpolateColors(i / 4, [0, 1], [C.bg, glow]), opacity: 0.6}} />
        ))}
        <div style={{position: 'absolute', top: 880, width: '100%', height: 200, background: C.ink}} />
      </AbsoluteFill>
    );
  if (look.filter === 'paper' || look.filter === 'ink')
    return (
      <AbsoluteFill style={{background: `radial-gradient(circle at 50% 60%, ${glow} 0%, ${C.bg} 75%)`}}>
        <svg width="100%" height="100%" style={{position: 'absolute', opacity: look.filter === 'ink' ? 0.18 : 0.28, mixBlendMode: 'multiply'}}>
          <rect width="100%" height="100%" filter="url(#fx-fibers)" />
        </svg>
        {look.filter === 'paper' && <div style={{position: 'absolute', top: 870, width: '100%', height: 220, background: '#8C6A48', boxShadow: '0 -8px 14px rgba(40,25,15,0.35)'}} />}
        {look.filter === 'ink' && (
          <svg width="100%" height="100%" style={{position: 'absolute'}}>
            <path d="M 80 890 Q 600 860 1000 885 T 1850 880" stroke={C.ink} strokeWidth={10} fill="none" opacity={0.75} filter="url(#fx-ink)" />
            <ellipse cx={1600} cy={260} rx={110} ry={110} fill={C.amber} opacity={0.22} />
          </svg>
        )}
      </AbsoluteFill>
    );
  return (
    <AbsoluteFill style={{background: `radial-gradient(circle at 50% 60%, ${glow} 0%, ${C.bg} 72%)`}}>
      <div style={{position: 'absolute', top: 880, width: '100%', height: 200, background: C.ink, opacity: look.oldFilm ? 0.25 : 0.5}} />
    </AbsoluteFill>
  );
};

const OldFilm: React.FC<{frame: number}> = ({frame}) => {
  const flick = 0.06 * random(`fl${frame}`);
  const scratchX = random(`sx${Math.floor(frame / 4)}`) * 1920;
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <svg width="100%" height="100%" style={{position: 'absolute', opacity: 0.22, mixBlendMode: 'multiply'}}>
        <rect width="100%" height="100%" filter="url(#fx-grain)" />
      </svg>
      {random(`sc${Math.floor(frame / 4)}`) > 0.4 && <div style={{position: 'absolute', left: scratchX, top: 0, width: 2, height: '100%', background: 'rgba(20,18,16,0.35)'}} />}
      <AbsoluteFill style={{background: `rgba(255,250,235,${flick})`}} />
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at center, rgba(0,0,0,0) 55%, rgba(0,0,0,0.55) 100%)'}} />
    </AbsoluteFill>
  );
};

export const StyleTest_v1: React.FC<{lookId: string}> = ({lookId}) => {
  const look = LOOKS.find((l) => l.id === lookId) ?? LOOKS[0];
  const {C} = look;
  const frame = useCurrentFrame();
  const f = Math.floor(frame / look.step) * look.step; // animation frame (held for stop-motion/on-twos looks)
  const {fps} = useVideoConfig();
  const CX = 960;
  const CY = 600;

  const drop = spring({frame: f, fps, config: {damping: 14, mass: 0.9}, durationInFrames: T.land});
  const landSquash = f >= T.land ? 1 + 0.35 * Math.exp(-(f - T.land) / 4) * Math.cos((f - T.land) * 0.7) : 1;
  let nubY = interpolate(drop, [0, 1], [-400, CY]);
  if (look.rubberHose && f >= T.land + 10) nubY += -Math.abs(Math.sin(f * 0.18)) * 14; // bouncing on the beat

  const heat = interpolate(f, [T.roastStart, T.roastStart + 50], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const roastOn = f >= T.roastStart && f < T.crack;
  let nubColor = interpolateColors(heat, [0, 1], [C.rawBean, C.roasted]);
  const shake = roastOn ? Math.sin(f * 2.1) * 6 * heat : 0;

  const crackP = interpolate(f, [T.crack, T.crack + 25], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic)});
  const preCrack = interpolate(f, [T.crack - 10, T.crack], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const isNib = f >= T.crack;
  if (isNib) nubColor = C.nib;
  const nubScale = isNib ? interpolate(crackP, [0, 1], [1, 0.72]) : 1;

  const intoP = interpolate(f, [T.grindStart, T.intoRollers], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.in(Easing.cubic)});
  const grinding = f >= T.grindStart && f < T.pourStart;
  if (f >= T.grindStart) nubY = interpolate(intoP, [0, 1], [CY, 470]);
  const nubVisible = f < T.intoRollers + 2;
  const flow = interpolate(f, [T.intoRollers, T.intoRollers + 20], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});

  const fill = interpolate(f, [T.pourStart, T.reveal - 6], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.cubic)});
  const reveal = spring({frame: f - T.reveal, fps, config: {damping: 11}});
  const pourOn = f >= T.pourStart && f < T.reveal;
  const cam = interpolate(f, [0, T.reveal], [1, 1.08], {extrapolateRight: 'clamp'}) + 0.06 * reveal;
  const weave = look.oldFilm ? `translate(${(random(`wx${f}`) - 0.5) * 4}px, ${(random(`wy${f}`) - 0.5) * 5}px)` : '';

  const mood = f < T.roastStart ? 'happy' : f < T.crack ? 'worried' : f < T.grindStart ? 'happy' : 'dizzy';
  const cap: [string, number] =
    f < T.roastStart ? ['COCOA BEAN', 4] : f < T.crack ? ['ROASTED', T.roastStart] : f < T.grindStart ? ['CRACKED', T.crack] : f < T.pourStart ? ['GROUND', T.grindStart] : f < T.reveal ? ['MOULDED', T.pourStart] : ['CHOCOLATE', T.reveal];
  const fxStyle: React.CSSProperties = look.filter === 'none' ? {} : {filter: `url(#fx-${look.filter})`};
  const ow = look.outline;

  return (
    <LookCtx.Provider value={look}>
      <AbsoluteFill style={{transform: weave}}>
        <LookFilters look={look} frame={frame} />
        <Background look={look} heat={roastOn ? heat : 0} frame={f} />
        <AbsoluteFill style={fxStyle}>
          <AbsoluteFill style={{transform: `scale(${cam})`}}>
            <svg viewBox="0 0 1920 1080" width="100%" height="100%">
              {f >= T.roastStart - 5 && f < T.crack + 10 && (
                <g transform={`translate(${CX} 880)`} opacity={interpolate(f, [T.roastStart - 5, T.roastStart, T.crack, T.crack + 10], [0, 1, 1, 0])}>
                  <Flames f={f} />
                  <rect x={-420} y={-130} width={840} height={30} rx={10} fill={C.tray} stroke={C.ink} strokeWidth={7 * ow} />
                </g>
              )}
              {isNib && crackP < 1 && (
                <g opacity={1 - crackP}>
                  <path d="M 0 -150 A 110 150 0 0 0 0 150" transform={`translate(${CX - 20 - crackP * 700} ${CY - crackP * 300}) rotate(${-crackP * 260})`} fill="none" stroke={C.roasted} strokeWidth={26} />
                  <path d="M 0 -150 A 110 150 0 0 1 0 150" transform={`translate(${CX + 20 + crackP * 700} ${CY - crackP * 260}) rotate(${crackP * 260})`} fill="none" stroke={C.roasted} strokeWidth={26} />
                </g>
              )}
              {f >= T.grindStart - 10 && f < T.pourStart + 10 && (
                <g opacity={interpolate(f, [T.grindStart - 10, T.grindStart, T.pourStart, T.pourStart + 10], [0, 1, 1, 0])}>
                  <rect x={CX - 12} y={600} width={24} height={300 * flow} rx={12} fill={C.choc} stroke={C.ink} strokeWidth={5 * ow} />
                  <ellipse cx={CX} cy={890} rx={160 * flow} ry={26 * flow} fill={C.choc} stroke={C.ink} strokeWidth={6 * ow} />
                  <g transform={`translate(0 ${470 + (grinding ? Math.sin(f * 3) * 3 : 0)})`}>
                    <Roller x={CX - 124} dir={1} f={f} />
                    <Roller x={CX + 124} dir={-1} f={f} />
                  </g>
                </g>
              )}
              {nubVisible && (
                <g transform={`translate(${CX + shake} ${nubY}) scale(${nubScale * (grinding ? 1 - intoP * 0.5 : 1)})`}>
                  <Nub f={f} color={nubColor} squash={f < T.grindStart ? landSquash : 1} mood={mood} sweat={roastOn ? heat : 0} shellCrack={preCrack} />
                </g>
              )}
              {f >= T.pourStart - 5 && (
                <g transform={`translate(${CX} ${700 - reveal * 60}) rotate(${reveal * -8})`}>
                  {pourOn && <rect x={-14} y={-560} width={28} height={520} rx={14} fill={C.choc} stroke={C.ink} strokeWidth={5 * ow} />}
                  <rect x={-330} y={-60} width={660} height={240} rx={22} fill={C.tray} stroke={C.ink} strokeWidth={9 * ow} opacity={1 - reveal} />
                  <rect x={-310} y={160 - 200 * fill} width={620} height={200 * fill} rx={14} fill={C.choc} stroke={C.ink} strokeWidth={f >= T.reveal ? 9 * Math.max(ow, 0.4) : 0} />
                  {f >= T.reveal &&
                    [0, 1, 2, 3].map((i) =>
                      [0, 1].map((j) => (
                        <rect key={`${i}${j}`} x={-290 + i * 150} y={-30 + j * 95} width={130} height={80} rx={10} fill="none" stroke={C.chocLine} strokeWidth={6} opacity={i === 1 || i === 2 ? 0.25 : 1} />
                      )),
                    )}
                  {f >= T.reveal && (
                    <>
                      <g transform="translate(0 50) scale(1.05)">
                        <Eye dx={-40} y={-20} blink={1} look="r" dizzy={false} f={f} />
                        <Eye dx={40} y={-20} blink={1} look="r" dizzy={false} f={f} />
                        <path d="M -40 40 Q 0 85 40 40" stroke={C.eyeWhite} strokeWidth={9} fill="none" strokeLinecap="round" />
                      </g>
                      <g transform="translate(0 -46)">
                        <Hat s={0.85} />
                      </g>
                      {[[-380, -120], [370, -90], [-300, 220], [330, 230]].map(([x, y], i) => {
                        const p = spring({frame: f - T.reveal - i * 3, fps, config: {damping: 9}});
                        return (
                          <path key={i} d="M 0 -30 L 8 -8 L 30 0 L 8 8 L 0 30 L -8 8 L -30 0 L -8 -8 Z" transform={`translate(${x} ${y}) scale(${p}) rotate(${f * 4})`} fill={C.amber} stroke={C.ink} strokeWidth={4 * ow} />
                        );
                      })}
                    </>
                  )}
                </g>
              )}
            </svg>
          </AbsoluteFill>
          <Caption text={cap[0]} start={cap[1]} f={f} fps={fps} />
        </AbsoluteFill>

        {look.brandMark === 'seal' ? (
          <div style={{position: 'absolute', right: 44, bottom: 36, width: 64, height: 64, background: C.amber, color: C.paper, fontFamily: 'Caladea, serif', fontSize: 44, display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: 6, transform: 'rotate(-4deg)'}}>
            →
          </div>
        ) : (
          <div style={{position: 'absolute', right: 40, bottom: 30, fontFamily: 'HIB, sans-serif', fontSize: 44, color: look.oldFilm ? C.ink : C.amber, opacity: 0.9}}>→</div>
        )}
        {look.oldFilm && <OldFilm frame={frame} />}

        {/* old-film look desaturates everything */}
        {look.oldFilm && <AbsoluteFill style={{backdropFilter: 'grayscale(1) sepia(0.3) contrast(1.1)'}} />}

        <Audio src={staticFile('sfx/hum.wav')} volume={0.35} />
        {look.oldFilm && <Audio src={staticFile('sfx/crackle.wav')} volume={0.5} />}
        {SFX.map((s, i) => (
          <Sequence key={i} from={s.at} durationInFrames={s.dur ?? 60} layout="none">
            <Audio src={staticFile(`sfx/${s.src}.wav`)} volume={s.vol ?? 1} />
          </Sequence>
        ))}
      </AbsoluteFill>
    </LookCtx.Provider>
  );
};
