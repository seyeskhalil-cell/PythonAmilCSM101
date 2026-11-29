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
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';

// ---- Brand tokens (CLAUDE.md §1) ----
const C = {
  bg: '#1B1714',
  bg2: '#2A221C',
  amber: '#FF9A1F',
  teal: '#2EC4B6',
  ink: '#0E0B09',
  paper: '#F5EFE6',
  hat: '#FFD23F',
  rawBean: '#7B4B5A', // fermented, dried beans are purple-brown
  roasted: '#5A3420',
  nib: '#4A2A18',
  choc: '#3B2214',
};

// ---- One place for all timing: scenes + SFX share it (CLAUDE.md §4) ----
const T = {
  land: 18,
  roastStart: 60,
  crack: 128,
  grindStart: 165,
  intoRollers: 178,
  pourStart: 225,
  reveal: 258,
  end: 300,
};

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

// ---- Font: bundled, loaded before first frame ----
const fontHandle = delayRender('font');
new FontFace('HIB', `url(${staticFile('fonts/InterDisplay-Black.otf')})`)
  .load()
  .then((f) => {
    document.fonts.add(f);
    continueRender(fontHandle);
  })
  .catch(() => continueRender(fontHandle));

// ---- Nub, the mascot ----
const Nub: React.FC<{
  color: string;
  w?: number;
  h?: number;
  squash?: number; // >1 = wider/flatter
  mood?: 'happy' | 'worried' | 'dizzy' | 'proud';
  sweat?: number; // 0..1
  shellCrack?: number; // 0..1 shows crease
  frame: number;
}> = ({color, w = 220, h = 300, squash = 1, mood = 'happy', sweat = 0, shellCrack = 0, frame}) => {
  const sw = w * squash;
  const sh = h / squash;
  const blink = frame % 70 > 65 ? 0.15 : 1;
  const eyeY = -sh * 0.08;
  const eye = (dx: number) =>
    mood === 'dizzy' ? (
      <path
        d={`M ${dx - 14} ${eyeY} a 14 14 0 1 1 14 14 a 8 8 0 1 1 -8 -8`}
        transform={`rotate(${frame * 25} ${dx} ${eyeY})`}
        stroke={C.ink}
        strokeWidth={6}
        fill="none"
      />
    ) : (
      <g>
        <ellipse cx={dx} cy={eyeY} rx={22} ry={28 * blink} fill={C.paper} stroke={C.ink} strokeWidth={6} />
        <circle cx={dx + (mood === 'worried' ? -4 : 3)} cy={eyeY + 4} r={11 * blink} fill={C.ink} />
      </g>
    );
  const mouth =
    mood === 'happy' || mood === 'proud' ? (
      <path d={`M -34 ${sh * 0.14} Q 0 ${sh * 0.14 + (mood === 'proud' ? 40 : 28)} 34 ${sh * 0.14}`} stroke={C.ink} strokeWidth={7} fill="none" strokeLinecap="round" />
    ) : mood === 'worried' ? (
      <path d={`M -26 ${sh * 0.2} Q 0 ${sh * 0.12} 26 ${sh * 0.2}`} stroke={C.ink} strokeWidth={7} fill="none" strokeLinecap="round" />
    ) : (
      <ellipse cx={0} cy={sh * 0.17} rx={14} ry={18} fill={C.ink} />
    );
  return (
    <g>
      {/* arms */}
      <path d={`M ${-sw / 2 + 6} 10 q -40 ${mood === 'proud' ? -70 : 20} -55 ${mood === 'proud' ? -80 : 50}`} stroke={C.ink} strokeWidth={10} fill="none" strokeLinecap="round" />
      <path d={`M ${sw / 2 - 6} 10 q 40 ${mood === 'proud' ? -70 : 20} 55 ${mood === 'proud' ? -80 : 50}`} stroke={C.ink} strokeWidth={10} fill="none" strokeLinecap="round" />
      {/* body */}
      <ellipse cx={0} cy={0} rx={sw / 2} ry={sh / 2} fill={color} stroke={C.ink} strokeWidth={9} />
      {/* bean crease */}
      <path d={`M 0 ${-sh / 2 + 18} Q ${sw * 0.12} 0 0 ${sh / 2 - 18}`} stroke={C.ink} strokeOpacity={0.35 + shellCrack * 0.65} strokeWidth={5 + shellCrack * 5} fill="none" />
      {/* highlight */}
      <ellipse cx={-sw * 0.22} cy={-sh * 0.24} rx={sw * 0.07} ry={sh * 0.1} fill="#fff" opacity={0.18} />
      {eye(-40)}
      {eye(40)}
      {mouth}
      {/* sweat */}
      {sweat > 0 &&
        [0, 1].map((i) => {
          const p = ((frame * 0.04 + i * 0.5) % 1);
          return (
            <path
              key={i}
              d="M 0 -16 Q 10 0 0 8 Q -10 0 0 -16 Z"
              transform={`translate(${(i ? 1 : -1) * (sw / 2 - 6)} ${-sh * 0.25 + p * 60})`}
              fill={C.teal}
              stroke={C.ink}
              strokeWidth={3}
              opacity={sweat * (1 - p)}
            />
          );
        })}
      {/* hard hat */}
      <g transform={`translate(0 ${-sh / 2 + 8})`}>
        <path d="M -70 0 Q -70 -62 0 -62 Q 70 -62 70 0 Z" fill={C.hat} stroke={C.ink} strokeWidth={8} />
        <rect x={-88} y={-6} width={176} height={16} rx={8} fill={C.hat} stroke={C.ink} strokeWidth={7} />
        <rect x={-8} y={-60} width={16} height={40} rx={6} fill="#E8B800" />
      </g>
    </g>
  );
};

const Caption: React.FC<{text: string; start: number; frame: number; fps: number}> = ({text, start, frame, fps}) => {
  const s = spring({frame: frame - start, fps, config: {damping: 12, mass: 0.6}});
  return (
    <div
      style={{
        position: 'absolute',
        top: 70,
        width: '100%',
        textAlign: 'center',
        fontFamily: 'HIB, Inter Display, sans-serif',
        fontSize: 120,
        letterSpacing: -2,
        color: C.paper,
        textShadow: `0 8px 0 ${C.ink}`,
        transform: `scale(${0.6 + 0.4 * s}) rotate(${(1 - s) * -6}deg)`,
        opacity: s,
      }}
    >
      {text}
    </div>
  );
};

const Flames: React.FC<{frame: number; on: number}> = ({frame, on}) => (
  <g opacity={on}>
    {[-300, -150, 0, 150, 300].map((x, i) => {
      const hgt = 90 + 25 * Math.sin(frame * 0.6 + i * 1.7);
      return (
        <g key={x} transform={`translate(${x} 0)`}>
          <path d={`M -45 0 Q -50 ${-hgt * 0.6} 0 ${-hgt} Q 50 ${-hgt * 0.6} 45 0 Z`} fill={C.amber} stroke={C.ink} strokeWidth={6} />
          <path d={`M -20 0 Q -22 ${-hgt * 0.35} 0 ${-hgt * 0.55} Q 22 ${-hgt * 0.35} 20 0 Z`} fill={C.hat} />
        </g>
      );
    })}
  </g>
);

const Roller: React.FC<{x: number; dir: number; frame: number}> = ({x, dir, frame}) => (
  <g transform={`translate(${x} 0) rotate(${dir * frame * 14})`}>
    <circle r={120} fill="#5C6B70" stroke={C.ink} strokeWidth={9} />
    <circle r={120} fill="none" stroke={C.teal} strokeWidth={6} strokeDasharray="30 22" opacity={0.8} />
    <circle r={22} fill={C.ink} />
    <rect x={-6} y={-110} width={12} height={60} fill={C.ink} opacity={0.5} />
  </g>
);

export const ChocolateTest_v1: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const CX = 960;
  const CY = 600;

  // ---- Scene 1: bean drops in ----
  const drop = spring({frame: frame - 0, fps, config: {damping: 14, mass: 0.9}, durationInFrames: T.land});
  const landSquash =
    1 + 0.35 * Math.exp(-Math.max(0, frame - T.land) / 4) * Math.cos((frame - T.land) * 0.7) * (frame >= T.land ? 1 : 0);
  let nubY = interpolate(drop, [0, 1], [-400, CY]);

  // ---- Scene 2: roasting ----
  const heat = interpolate(frame, [T.roastStart, T.roastStart + 50], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const roastOn = frame >= T.roastStart && frame < T.crack ? 1 : 0;
  let nubColor = interpolateColors(heat, [0, 1], [C.rawBean, C.roasted]);
  const shake = roastOn ? Math.sin(frame * 2.1) * 6 * heat : 0;

  // ---- Scene 3: crack + winnow (shell halves fly off) ----
  const crackP = interpolate(frame, [T.crack, T.crack + 25], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic)});
  const preCrack = interpolate(frame, [T.crack - 10, T.crack], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const isNib = frame >= T.crack;
  if (isNib) nubColor = C.nib;
  const nubScale = isNib ? interpolate(crackP, [0, 1], [1, 0.72]) : 1;

  // ---- Scene 4: grinding ----
  const intoP = interpolate(frame, [T.grindStart, T.intoRollers], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.in(Easing.cubic)});
  const grinding = frame >= T.grindStart && frame < T.pourStart;
  if (frame >= T.grindStart) nubY = interpolate(intoP, [0, 1], [CY, 470]);
  const nubVisible = frame < T.intoRollers + 2;
  const flow = interpolate(frame, [T.intoRollers, T.intoRollers + 20], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});

  // ---- Scene 5: pour into mould + reveal ----
  const fill = interpolate(frame, [T.pourStart, T.reveal - 6], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.cubic)});
  const reveal = spring({frame: frame - T.reveal, fps, config: {damping: 11}});
  const pourOn = frame >= T.pourStart && frame < T.reveal;

  // camera: slow push, punch-in on reveal (CLAUDE.md §3)
  const cam = interpolate(frame, [0, T.reveal], [1, 1.08], {extrapolateRight: 'clamp'}) + 0.06 * reveal;

  const mood = frame < T.roastStart ? 'happy' : frame < T.crack ? 'worried' : frame < T.grindStart ? 'happy' : 'dizzy';
  const caption =
    frame < T.roastStart ? ['COCOA BEAN.', 4] : frame < T.crack ? ['ROASTED.', T.roastStart] : frame < T.grindStart ? ['CRACKED.', T.crack] : frame < T.pourStart ? ['GROUND.', T.grindStart] : frame < T.reveal ? ['MOULDED.', T.pourStart] : ['CHOCOLATE.', T.reveal];

  const bgGlow = interpolateColors(roastOn ? heat : 0, [0, 1], [C.bg2, '#5A2E12']);

  return (
    <AbsoluteFill style={{background: `radial-gradient(circle at 50% 60%, ${bgGlow} 0%, ${C.bg} 70%)`}}>
      <AbsoluteFill style={{transform: `scale(${cam})`}}>
        <svg viewBox="0 0 1920 1080" width="100%" height="100%">
          {/* floor */}
          <rect x={0} y={880} width={1920} height={200} fill={C.ink} opacity={0.5} />

          {/* roasting tray + flames */}
          {frame >= T.roastStart - 5 && frame < T.crack + 10 && (
            <g transform={`translate(${CX} 880)`} opacity={interpolate(frame, [T.roastStart - 5, T.roastStart, T.crack, T.crack + 10], [0, 1, 1, 0])}>
              <Flames frame={frame} on={1} />
              <rect x={-420} y={-130} width={840} height={30} rx={10} fill="#3A3A3A" stroke={C.ink} strokeWidth={7} />
            </g>
          )}

          {/* shell halves flying away (winnowing) */}
          {isNib && crackP < 1 && (
            <g opacity={1 - crackP}>
              <path d="M 0 -150 A 110 150 0 0 0 0 150" transform={`translate(${CX - 20 - crackP * 700} ${CY - crackP * 300}) rotate(${-crackP * 260})`} fill="none" stroke={C.roasted} strokeWidth={26} />
              <path d="M 0 -150 A 110 150 0 0 1 0 150" transform={`translate(${CX + 20 + crackP * 700} ${CY - crackP * 260}) rotate(${crackP * 260})`} fill="none" stroke={C.roasted} strokeWidth={26} />
            </g>
          )}

          {/* rollers + liquid stream */}
          {frame >= T.grindStart - 10 && frame < T.pourStart + 10 && (
            <g opacity={interpolate(frame, [T.grindStart - 10, T.grindStart, T.pourStart, T.pourStart + 10], [0, 1, 1, 0])}>
              <rect x={CX - 12} y={600} width={24} height={300 * flow} rx={12} fill={C.choc} stroke={C.ink} strokeWidth={5} />
              <ellipse cx={CX} cy={890} rx={160 * flow} ry={26 * flow} fill={C.choc} stroke={C.ink} strokeWidth={6} />
              <g transform={`translate(0 ${470 + (grinding ? Math.sin(frame * 3) * 3 : 0)})`}>
                <Roller x={CX - 124} dir={1} frame={frame} />
                <Roller x={CX + 124} dir={-1} frame={frame} />
              </g>
            </g>
          )}

          {/* Nub */}
          {nubVisible && (
            <g transform={`translate(${CX + shake} ${nubY + (frame < T.land ? 0 : 150 * (1 - 1 / landSquash) * 0.3)}) scale(${nubScale * (grinding ? 1 - intoP * 0.5 : 1)})`}>
              <Nub
                frame={frame}
                color={nubColor}
                squash={frame < T.grindStart ? landSquash : 1}
                mood={mood as 'happy'}
                sweat={roastOn ? heat : 0}
                shellCrack={preCrack}
              />
            </g>
          )}

          {/* mould + pour */}
          {frame >= T.pourStart - 5 && (
            <g transform={`translate(${CX} ${700 - reveal * 60}) rotate(${reveal * -8})`}>
              {pourOn && <rect x={-14} y={-560} width={28} height={520} rx={14} fill={C.choc} stroke={C.ink} strokeWidth={5} />}
              <rect x={-330} y={-60} width={660} height={240} rx={22} fill="#2F3A3D" stroke={C.ink} strokeWidth={9} opacity={1 - reveal} />
              {/* chocolate filling the mould, becomes the bar */}
              <g>
                <rect x={-310} y={160 - 200 * fill} width={620} height={200 * fill} rx={14} fill={C.choc} stroke={C.ink} strokeWidth={frame >= T.reveal ? 9 : 0} />
                {frame >= T.reveal &&
                  [0, 1, 2, 3].map((i) =>
                    [0, 1].map((j) => (
                      <rect key={`${i}${j}`} x={-290 + i * 150} y={-30 + j * 95} width={130} height={80} rx={10} fill="none" stroke="#5A3420" strokeWidth={6} opacity={i === 1 || i === 2 ? 0.25 : 1} />
                    )),
                  )}
                {frame >= T.reveal && (
                  <g transform="translate(0 50) scale(1.05)">
                    <ellipse cx={-40} cy={-20} rx={22} ry={28} fill={C.paper} stroke={C.ink} strokeWidth={6} />
                    <ellipse cx={40} cy={-20} rx={22} ry={28} fill={C.paper} stroke={C.ink} strokeWidth={6} />
                    <circle cx={-37} cy={-16} r={11} fill={C.ink} />
                    <circle cx={43} cy={-16} r={11} fill={C.ink} />
                    <path d="M -40 40 Q 0 85 40 40" stroke={C.paper} strokeWidth={9} fill="none" strokeLinecap="round" />
                  </g>
                )}
                {frame >= T.reveal && (
                  <g transform={`translate(0 ${-46}) scale(0.85)`}>
                    <path d="M -70 0 Q -70 -62 0 -62 Q 70 -62 70 0 Z" fill={C.hat} stroke={C.ink} strokeWidth={8} />
                    <rect x={-88} y={-6} width={176} height={16} rx={8} fill={C.hat} stroke={C.ink} strokeWidth={7} />
                  </g>
                )}
              </g>
              {/* sparkles */}
              {frame >= T.reveal &&
                [[-380, -120], [370, -90], [-300, 220], [330, 230]].map(([x, y], i) => {
                  const p = spring({frame: frame - T.reveal - i * 3, fps, config: {damping: 9}});
                  return (
                    <path key={i} d="M 0 -30 L 8 -8 L 30 0 L 8 8 L 0 30 L -8 8 L -30 0 L -8 -8 Z" transform={`translate(${x} ${y}) scale(${p}) rotate(${frame * 4})`} fill={C.amber} stroke={C.ink} strokeWidth={4} />
                  );
                })}
            </g>
          )}
        </svg>
      </AbsoluteFill>

      <Caption text={caption[0] as string} start={caption[1] as number} frame={frame} fps={fps} />

      {/* brand mark */}
      <div style={{position: 'absolute', right: 40, bottom: 30, fontFamily: 'HIB, sans-serif', fontSize: 44, color: C.amber, opacity: 0.9}}>→</div>

      {/* ---- Sound ---- */}
      <Audio src={staticFile('sfx/hum.wav')} volume={0.35} />
      {SFX.map((s, i) => (
        <Sequence key={i} from={s.at} durationInFrames={s.dur ?? 60} layout="none">
          <Audio src={staticFile(`sfx/${s.src}.wav`)} volume={s.vol ?? 1} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
