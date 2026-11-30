import React from 'react';
import {AbsoluteFill, interpolateColors, random} from 'remotion';
import {Eye, Hat, Nub, Roller} from '../style-test/StyleTest_v1';
import {Backdrop, Bubble, Caption, ChocBar, ClaySvg, Fact, Glove, K, Plaque, Sfx, Sparkles, arc, eIn, eIO, eOut, lerp, p, useF, useSpring} from '../../lib/clay';

// Scenes 7–13 are authored at their real (voice-fitted) lengths; beats sit on narration phrases.

const Belt: React.FC<{f: number; y?: number}> = ({f, y = 780}) => (
  <g>
    <rect x={0} y={y} width={1920} height={40} rx={20} fill={K.tray} />
    {[...Array(14)].map((_, i) => (
      <circle key={i} cx={((i * 150 + f * 4) % 2100) - 90} cy={y + 20} r={14} fill={K.metal} />
    ))}
  </g>
);

// ---------- 7. Cracking & winnowing (449f) ----------
export const S7Crack: React.FC = () => {
  const f = useF();
  const ride = p(f, 0, 90, eOut);
  const jaw = f < 96 ? p(f, 70, 96, eIn) : 1 - p(f, 100, 130, eOut);
  const cracked = f >= 98;
  const jets = f >= 120 && f < 280;
  return (
    <AbsoluteFill>
      <Backdrop glow={0.3} />
      <ClaySvg>
        <Belt f={f < 90 ? f : 90} />
        {/* cracker */}
        <rect x={830} y={160} width={260} height={120} rx={24} fill={K.metal} />
        <rect x={860} y={lerp(jaw, 280, 470)} width={200} height={90} rx={18} fill={K.tray} />
        <rect x={940} y={250} width={40} height={lerp(jaw, 40, 230)} fill={K.metal} />
        {/* air nozzle */}
        <g transform="translate(560 640)">
          <rect x={-120} y={-40} width={160} height={80} rx={26} fill={K.teal} />
          {jets &&
            [...Array(6)].map((_, i) => {
              const q = ((f * 9 + i * 70) % 420) / 420;
              return <rect key={i} x={60 + q * 1100} y={-30 + (i % 3) * 22} width={120} height={12} rx={6} fill={K.teal} opacity={0.8 * (1 - q)} />;
            })}
        </g>
        {/* shell flakes blown away */}
        {cracked &&
          [...Array(10)].map((_, i) => {
            const fly = Math.max(0, f - 120) * (10 + random(`v${i}`) * 8);
            return (
              <path
                key={i}
                d="M -26 -10 Q 0 -30 26 -8 L 18 14 Q 0 0 -20 12 Z"
                transform={`translate(${960 + (random(`x${i}`) - 0.5) * 160 + fly} ${660 + (random(`y${i}`) - 0.5) * 90 - fly * 0.08}) rotate(${f * (6 + i)})`}
                fill={K.shell}
                opacity={f > 260 ? 0 : 1}
              />
            );
          })}
        {/* nib pile */}
        {cracked &&
          [...Array(16)].map((_, i) => {
            const d = p(f, 100 + i * 3, 130 + i * 3, eIn);
            return <path key={i} d="M -14 -10 L 10 -14 L 16 6 L -6 14 Z" transform={`translate(${880 + (i % 8) * 22} ${lerp(d, 640, 760 - Math.floor(i / 8) * 18)}) rotate(${i * 37})`} fill={K.nib} />;
          })}
        {/* Nub: whole roasted bean → nib */}
        <g transform={`translate(${lerp(ride, 260, 960) + (cracked ? -150 : 0)} ${cracked ? 640 : 650}) scale(${cracked ? 0.42 : 0.55})`}>
          <Nub f={f} color={cracked ? K.nib : K.roasted} mood={cracked && f < 200 ? 'worried' : 'happy'} shellCrack={p(f, 80, 96)} />
        </g>
        <Bubble x={560} y={420} text="My shell!!" f={f} at={150} until={270} tx={810} ty={600} />
        <Bubble x={600} y={420} text="Lighter already." f={f} at={330} tx={810} ty={600} />
      </ClaySvg>
      <Caption cues={[[4, 'CRACKED'], [270, 'NIBS']]} />
      <Fact cues={[[10, 'The roasted beans are cracked open…'], [110, '…and jets of air blow the light shells away.'], [270, "What's left are nibs: the heart of the cocoa bean."]]} />
      <Sfx
        cues={[
          {src: 'grind', at: 0, vol: 0.2, dur: 90, loop: true},
          {src: 'clank', at: 92, vol: 0.6},
          {src: 'crack', at: 97},
          {src: 'crack', at: 103, vol: 0.7},
          {src: 'whoosh', at: 120},
          {src: 'whoosh', at: 165, vol: 0.7},
          {src: 'whoosh', at: 210, vol: 0.6},
          {src: 'plop', at: 115, vol: 0.3},
          {src: 'plop', at: 128, vol: 0.3},
          {src: 'pop', at: 150, vol: 0.4},
          {src: 'pop', at: 330, vol: 0.4},
        ]}
      />
    </AbsoluteFill>
  );
};

// ---------- 8. Grinding (607f) ----------
export const S8Grind: React.FC = () => {
  const f = useF();
  const nubIn = p(f, 95, 135, eIn);
  const flow = p(f, 140, 200);
  const pool = p(f, 160, 420, eOut);
  const pie = useSpring(f, 215, 13);
  return (
    <AbsoluteFill>
      <Backdrop glow={0.25} />
      <ClaySvg>
        {/* hopper */}
        <path d="M 720 200 L 1200 200 L 1040 370 L 880 370 Z" fill={K.metal} />
        {[...Array(12)].map((_, i) => {
          const q = ((f * 2.2 + i * 37) % 200) / 200;
          return <path key={i} d="M -14 -10 L 10 -14 L 16 6 L -6 14 Z" transform={`translate(${820 + (i % 6) * 55} ${lerp(q, 40, 260)}) rotate(${i * 50 + f * 3})`} fill={K.nib} opacity={f < 420 ? 1 : 0} />;
        })}
        {f < 140 && (
          <g transform={`translate(${lerp(nubIn, 1300, 960)} ${lerp(nubIn, 120, 300)}) rotate(${nubIn * 200}) scale(${0.4 - nubIn * 0.25})`}>
            <Nub f={f} color={K.nib} mood="dizzy" />
          </g>
        )}
        <g transform={`translate(0 ${480 + Math.sin(f * 3) * 3})`}>
          <Roller x={836} dir={1} f={f} />
          <Roller x={1084} dir={-1} f={f} />
        </g>
        {/* cocoa liquor stream + pool */}
        <rect x={938} y={600} width={44} height={260 * flow} rx={22} fill={K.choc} />
        <ellipse cx={960} cy={870} rx={60 + 380 * pool} ry={14 + 40 * pool} fill={K.choc} />
        <ellipse cx={900} cy={860} rx={40 + 120 * pool} ry={6 + 8 * pool} fill="#fff" opacity={0.18} />
        {f >= 205 && (
          <g transform={`translate(1520 470) scale(${pie})`}>
            <circle r={150} fill={K.nib} />
            <path d={arc(150, 0, 2 * Math.PI * 0.53)} fill={K.hat} />
            <text x={0} y={230} textAnchor="middle" fontFamily="HIB" fontSize={54} fill={K.label}>
              ≈ HALF FAT
            </text>
            <text x={60} y={-10} textAnchor="middle" fontFamily="HIB" fontSize={36} fill={K.ink}>
              cocoa
            </text>
            <text x={60} y={30} textAnchor="middle" fontFamily="HIB" fontSize={36} fill={K.ink}>
              butter
            </text>
          </g>
        )}
        <Bubble x={1500} y={130} text="Wheeee!" f={f} at={90} until={150} tx={lerp(nubIn, 1300, 960)} ty={lerp(nubIn, 120, 300)} />
        <Bubble x={500} y={640} text="No alcohol?! Aw." f={f} at={520} tx={800} ty={860} />
      </ClaySvg>
      <Caption cues={[[4, 'GROUND'], [370, 'COCOA LIQUOR']]} />
      <Fact cues={[[20, 'The nibs are ground between heavy rollers…'], [140, '…and they turn into a liquid!'], [215, 'Nibs are roughly half fat (cocoa butter).'], [370, 'The result: a thick paste called cocoa liquor.'], [500, '(There is no alcohol in it.)']]} />
      <Sfx cues={[{src: 'grind', at: 0, vol: 0.6, dur: 607, loop: true}, {src: 'pop', at: 90, vol: 0.4}, {src: 'whoosh', at: 100, vol: 0.5}, {src: 'glug', at: 150}, {src: 'glug', at: 260, vol: 0.6}, {src: 'pop', at: 215}, {src: 'pop', at: 520, vol: 0.4}]} />
    </AbsoluteFill>
  );
};

// ---------- 9. Mixing & refining (494f) ----------
export const S9Refine: React.FC = () => {
  const f = useF();
  const tilt = p(f, 0, 30, eOut) * (1 - p(f, 130, 160));
  const milk = useSpring(f, 80, 13);
  const shrink = p(f, 260, 440, eIO);
  const rollers = [[900, 720], [1020, 630], [1140, 540], [1260, 450], [1380, 360]];
  return (
    <AbsoluteFill>
      <Backdrop glow={0.2} />
      <ClaySvg>
        <rect x={180} y={700} width={560} height={170} rx={40} fill={K.tray} />
        <ellipse cx={460} cy={712} rx={250} ry={30} fill={K.choc} />
        <g transform={`translate(330 260) rotate(${tilt * 70})`}>
          <rect x={-90} y={-130} width={180} height={240} rx={30} fill={K.paper} />
          <text x={0} y={10} textAnchor="middle" fontFamily="HIB" fontSize={46} fill={K.ink}>SUGAR</text>
        </g>
        {f > 20 && f < 170 &&
          [...Array(14)].map((_, i) => {
            const q = ((f * 3 + i * 31) % 300) / 300;
            return <rect key={i} x={420 + (i % 4) * 18} y={300 + q * 400} width={12} height={12} rx={3} fill={K.sugar} />;
          })}
        {f >= 80 && (
          <g transform={`translate(620 260) scale(${milk * (1 - p(f, 220, 240))})`}>
            <rect x={-150} y={-70} width={300} height={140} rx={30} fill={K.teal} />
            <text x={0} y={-8} textAnchor="middle" fontFamily="HIB" fontSize={40} fill={K.paper}>MILK CHOC?</text>
            <text x={0} y={40} textAnchor="middle" fontFamily="HIB" fontSize={36} fill={K.paper}>+ milk powder</text>
          </g>
        )}
        {f >= 160 && (
          <g opacity={p(f, 160, 180)}>
            <path d={`M 760 780 ${rollers.map(([x, y]) => `L ${x} ${y}`).join(' ')} L 1500 300`} stroke={K.choc} strokeWidth={34} fill="none" strokeLinecap="round" />
            {rollers.map(([x, y], i) => (
              <g key={i} transform={`translate(${x} ${y}) rotate(${f * 8 * (i % 2 ? -1 : 1)})`}>
                <circle r={62} fill={K.metal} />
                <rect x={-5} y={-55} width={10} height={40} fill={K.tray} />
              </g>
            ))}
          </g>
        )}
        {f >= 240 && (
          <g transform={`translate(1620 560) scale(${p(f, 240, 260, eOut) * 0.9})`}>
            <circle r={170} fill={K.paper} />
            {[...Array(14)].map((_, i) => {
              const sz = lerp(shrink, 46, 7);
              return <rect key={i} x={(random(`mx${i}`) - 0.5) * 220 - sz / 2} y={(random(`my${i}`) - 0.5) * 220 - sz / 2} width={sz} height={sz} rx={sz / 4} fill={K.choc} transform={`rotate(${i * 30})`} />;
            })}
            <circle r={170} fill="none" stroke={K.metal} strokeWidth={30} />
            <text x={0} y={240} textAnchor="middle" fontFamily="HIB" fontSize={50} fill={K.label}>
              {f >= 380 ? '≈15–35 µm' : 'ZOOM'}
            </text>
          </g>
        )}
        <Bubble x={760} y={520} text="Sweet." f={f} at={40} until={140} tx={520} ty={705} />
      </ClaySvg>
      <Caption cues={[[4, 'SUGAR IN'], [200, 'REFINED']]} />
      <Fact cues={[[10, 'Sugar goes in, plus milk powder for milk chocolate.'], [200, 'Steel rollers crush everything into particles of about 15–35 microns…'], [380, '…too small for your tongue to feel.']]} />
      <Sfx cues={[{src: 'sprinkle', at: 20}, {src: 'sprinkle', at: 70, vol: 0.7}, {src: 'pop', at: 80, vol: 0.5}, {src: 'grind', at: 170, vol: 0.4, dur: 324, loop: true}, {src: 'sweep_down', at: 260, vol: 0.6}, {src: 'ting', at: 385}]} />
    </AbsoluteFill>
  );
};

// ---------- 10. Conching (518f) ----------
export const S10Conch: React.FC = () => {
  const f = useF();
  const swing = Math.sin(f * 0.09) * 24;
  const long = f >= 400;
  const surf = (x: number) => 560 + Math.sin(x * 0.012 + f * 0.12) * 14;
  return (
    <AbsoluteFill>
      <Backdrop glow={0.3} />
      <ClaySvg>
        <rect x={320} y={480} width={1280} height={400} rx={70} fill={K.metal} />
        <path d={`M 360 ${surf(360)} ${[...Array(25)].map((_, i) => `L ${360 + i * 50} ${surf(360 + i * 50)}`).join(' ')} L 1560 840 L 360 840 Z`} fill={K.choc} />
        {[760, 1160].map((x, i) => (
          <g key={x} transform={`translate(${x} 380) rotate(${i ? -swing : swing})`}>
            <rect x={-14} y={0} width={28} height={300} rx={12} fill={K.tray} />
            <rect x={-70} y={240} width={140} height={90} rx={24} fill={K.tray} />
          </g>
        ))}
        <rect x={700} y={340} width={520} height={60} rx={26} fill={K.tray} />
        {[0, 1, 2].map((i) => {
          const q = ((f * 1.2 + i * 60) % 180) / 180;
          return <path key={i} d={`M ${560 + i * 400} ${520 - q * 260} q 30 -40 0 -80 q -30 -40 0 -80`} stroke={K.paper} strokeWidth={14} fill="none" strokeLinecap="round" opacity={0.45 * (1 - q)} />;
        })}
        {/* Nub floating: just eyes + hat poking out */}
        <g transform={`translate(${960 + Math.sin(f * 0.05) * 160} ${surf(960) - 10 + Math.sin(f * 0.2) * 6})`}>
          <Eye dx={-26} y={0} blink={1} look="r" dizzy={false} f={f} />
          <Eye dx={26} y={0} blink={1} look="r" dizzy={false} f={f} />
          <g transform="translate(0 -40) scale(0.6)">
            <Hat />
          </g>
        </g>
        <g transform="translate(1680 250)">
          <circle r={110} fill={K.paper} />
          <rect x={-6} y={-90} width={12} height={90} rx={6} fill={K.ink} transform={`rotate(${f * (long ? 30 : 8)})`} />
          <rect x={-8} y={-60} width={16} height={60} rx={6} fill={K.ink} transform={`rotate(${f * (long ? 2.5 : 0.7)})`} />
          <text x={0} y={180} textAnchor="middle" fontFamily="HIB" fontSize={50} fill={K.label}>
            {f < 280 ? 'HOURS…' : long ? 'UP TO 72 H' : 'A FEW HOURS'}
          </text>
        </g>
        <Bubble x={560} y={250} text="Three DAYS?!" f={f} at={420} tx={960 + Math.sin(f * 0.05) * 160} ty={540} />
      </ClaySvg>
      <Caption cues={[[4, 'CONCHED']]} />
      <Fact cues={[[20, 'Conching: hours of mixing and kneading.'], [140, 'It smooths the texture and lets harsh, sour flavours escape.'], [290, 'Cheaper chocolate: a few hours. Fancy chocolate: up to about 3 days.']]} />
      <Sfx cues={[{src: 'slosh', at: 0, vol: 0.55, dur: 518, loop: true}, {src: 'ticks_fast', at: 280, vol: 0.6, dur: 60}, {src: 'ticks_fast', at: 400, vol: 0.8, dur: 60}, {src: 'pop', at: 420, vol: 0.4}]} />
    </AbsoluteFill>
  );
};

// ---------- 11. Tempering (736f) ----------
export const S11Temper: React.FC = () => {
  const f = useF();
  const cool = p(f, 105, 195, eIO);
  const warm = p(f, 200, 380, eIO);
  const snapIn = useSpring(f, 470, 12);
  const compare = p(f, 560, 590, eIO);
  // graph points: melted (high) → cooled (low) → re-warmed (31–32 °C)
  const P0 = [380, 320];
  const P1 = [600, 640];
  const P2 = [860, 520];
  const lineCool = `M ${P0[0]} ${P0[1]} L ${lerp(cool, P0[0], P1[0])} ${lerp(cool, P0[1], P1[1])}`;
  const lineWarm = warm > 0 ? `M ${P1[0]} ${P1[1]} L ${lerp(warm, P1[0], P2[0])} ${lerp(warm, P1[1], P2[1])}` : '';
  return (
    <AbsoluteFill>
      <Backdrop glow={0.15} />
      <ClaySvg>
        <g opacity={1 - compare}>
          {/* graph */}
          <rect x={300} y={240} width={640} height={480} rx={40} fill={K.tray} />
          <path d={lineCool} stroke={K.teal} strokeWidth={22} strokeLinecap="round" fill="none" />
          {lineWarm && <path d={lineWarm} stroke={K.amber} strokeWidth={22} strokeLinecap="round" fill="none" />}
          {f >= 330 && (
            <>
              <path d={`M 330 ${P2[1]} L 910 ${P2[1]}`} stroke={K.hat} strokeWidth={6} strokeDasharray="20 16" />
              <text x={620} y={P2[1] - 30} textAnchor="middle" fontFamily="HIB" fontSize={48} fill={K.hat}>31–32 °C</text>
            </>
          )}
          <text x={620} y={790} textAnchor="middle" fontFamily="HIB" fontSize={42} fill={K.label}>
            {f < 200 ? 'COOL…' : 'WARM AGAIN'}
          </text>
          {/* crystals: messy → neat */}
          {f >= 390 && (
            <g transform={`translate(1380 480) scale(${p(f, 390, 410, eOut)})`}>
              <rect x={-260} y={-240} width={520} height={480} rx={40} fill={K.tray} />
              {[...Array(16)].map((_, i) => {
                const gx = ((i % 4) - 1.5) * 100;
                const gy = (Math.floor(i / 4) - 1.5) * 100;
                const rx = (random(`cx${i}`) - 0.5) * 380;
                const ry = (random(`cy${i}`) - 0.5) * 360;
                return <rect key={i} x={-34} y={-34} width={68} height={68} rx={12} fill={snapIn > 0.5 ? K.hat : K.shell} transform={`translate(${lerp(snapIn, rx, gx)} ${lerp(snapIn, ry, gy)}) rotate(${lerp(snapIn, random(`cr${i}`) * 180, 0)})`} />;
              })}
              <text x={0} y={320} textAnchor="middle" fontFamily="HIB" fontSize={48} fill={K.label}>
                {f >= 470 ? 'STABLE CRYSTALS' : 'CRYSTALS'}
              </text>
            </g>
          )}
        </g>
        {f >= 560 && (
          <g opacity={compare}>
            <g transform="translate(560 540) scale(0.85) rotate(-4)">
              <ChocBar f={f} dull />
            </g>
            <text x={560} y={800} textAnchor="middle" fontFamily="HIB" fontSize={50} fill={K.label}>NOT TEMPERED</text>
            <g transform={`translate(1360 540) scale(0.85) rotate(4)`}>
              <ChocBar f={f} />
              <rect x={-300} y={-30} width={600} height={30} rx={15} fill="#fff" opacity={0.25} />
            </g>
            <text x={1360} y={800} textAnchor="middle" fontFamily="HIB" fontSize={50} fill={K.hat}>TEMPERED ✓</text>
            <Sparkles f={f} at={600} pts={[[1040, 400], [1680, 420], [1100, 700], [1650, 690]]} />
          </g>
        )}
      </ClaySvg>
      <Caption cues={[[4, 'TEMPERED'], [560, 'SHINE + SNAP']]} />
      <Fact
        cues={[
          [10, 'The trickiest part: tempering.'],
          [105, 'The chocolate is cooled…'],
          [200, '…then gently warmed again: about 31–32 °C for dark chocolate.'],
          [390, 'This sets the cocoa butter in its one stable crystal form…'],
          [560, '…which gives chocolate its shine and its snap.'],
        ]}
      />
      <Sfx
        cues={[
          {src: 'sweep_down', at: 105},
          {src: 'sweep_up', at: 200},
          {src: 'ting', at: 330, vol: 0.5},
          ...[0, 1, 2, 3, 4].map((k) => ({src: 'tick', at: 466 + k * 5, vol: 0.7})),
          {src: 'whoosh', at: 556, vol: 0.5},
          {src: 'ting', at: 600},
          {src: 'snap', at: 680},
        ]}
      />
    </AbsoluteFill>
  );
};

// ---------- 12. Moulding & reveal (365f) ----------
export const S12Mould: React.FC = () => {
  const f = useF();
  const shake = f >= 85 && f < 160 ? Math.sin(f * 2.4) * 10 : 0;
  const tunnel = p(f, 165, 235, eIO);
  const reveal = useSpring(f, 330, 11);
  const fillOf = (i: number) => p(f, 5 + i * 25, 30 + i * 25, eOut);
  return (
    <AbsoluteFill>
      <Backdrop glow={f >= 330 ? 0.8 : 0.2} glowColor={K.amber} />
      <ClaySvg>
        <g opacity={1 - p(f, 318, 332)}>
          <Belt f={0} y={820} />
          {[0, 1, 2].map((i) => (
            <g key={i} transform={`translate(${560 + i * 400 + shake} 740)`}>
              <rect x={-170} y={-70} width={340} height={140} rx={22} fill={K.tray} />
              <rect x={-150} y={50 - 110 * fillOf(i)} width={300} height={110 * fillOf(i)} rx={14} fill={K.choc} />
              {f >= 5 + i * 25 && f < 32 + i * 25 && <rect x={-14} y={-420} width={28} height={380} rx={14} fill={K.choc} />}
              <rect x={-50} y={-470} width={100} height={60} rx={20} fill={K.metal} />
            </g>
          ))}
          {/* cooling tunnel */}
          {f >= 160 && (
            <g transform={`translate(${lerp(tunnel, 2300, 960)} 0)`}>
              <path d="M -760 830 L -760 560 Q -760 400 -600 400 L 600 400 Q 760 400 760 560 L 760 830 Z" fill={K.teal} opacity={0.85} />
              <text x={0} y={520} textAnchor="middle" fontFamily="HIB" fontSize={70} fill={K.paper}>COOLING</text>
              {[...Array(6)].map((_, i) => (
                <path key={i} d="M 0 -18 L 0 18 M -16 -9 L 16 9 M -16 9 L 16 -9" stroke={K.paper} strokeWidth={6} transform={`translate(${-500 + i * 200} ${640 + Math.sin(f * 0.1 + i) * 20})`} />
              ))}
            </g>
          )}
        </g>
        {f >= 326 && (
          <g transform={`translate(960 ${lerp(reveal, 900, 500)}) scale(${0.6 + 0.6 * reveal}) rotate(${(1 - reveal) * 20})`}>
            <ChocBar f={f} face />
          </g>
        )}
        {f >= 330 && <Sparkles f={f} at={332} pts={[[480, 300], [1440, 320], [560, 760], [1380, 760]]} />}
      </ClaySvg>
      <Caption cues={[[4, 'MOULDED'], [85, 'SHAKEN'], [165, 'COOLED'], [240, ''], [334, 'CHOCOLATE']]} />
      <Fact cues={[[5, 'Poured into moulds…'], [85, '…shaken to knock out the air bubbles…'], [165, '…and cooled until it sets.'], [318, '']]} />
      <Sfx
        cues={[
          {src: 'plop', at: 12},
          {src: 'plop', at: 37},
          {src: 'plop', at: 62},
          {src: 'grind', at: 85, vol: 0.3, dur: 75, loop: true},
          {src: 'whoosh', at: 165, vol: 0.7},
          {src: 'sizzle', at: 180, vol: 0.2, dur: 55},
          {src: 'ding_whoosh', at: 322},
        ]}
      />
    </AbsoluteFill>
  );
};

// ---------- 13. Outro (291f) ----------
export const S13Outro: React.FC = () => {
  const f = useF();
  const slide = p(f, 0, 30, eIO);
  const q = useSpring(f, 40, 12);
  const name = useSpring(f, 150, 12);
  const wink = f >= 110 && f < 130;
  return (
    <AbsoluteFill>
      <Backdrop glow={0.5} glowColor={K.amber} />
      <ClaySvg>
        <g transform={`translate(${lerp(slide, 960, 560)} 500) scale(${lerp(slide, 1.2, 0.85)})`}>
          <ChocBar f={f} face wink={wink} />
        </g>
        {f >= 40 && (
          <g transform={`translate(1380 480) scale(${q})`}>
            <circle r={190} fill={K.tray} />
            <text x={0} y={80} textAnchor="middle" fontFamily="HIB" fontSize={240} fill={K.hat}>?</text>
          </g>
        )}
        {f >= 150 && (
          <g transform={`translate(960 850) scale(${name})`}>
            <rect x={-420} y={-70} width={840} height={130} rx={50} fill={K.amber} />
            <text x={0} y={22} textAnchor="middle" fontFamily="HIB" fontSize={70} fill={K.ink}>HOW IT BECOMES →</text>
          </g>
        )}
        <Sparkles f={f} at={0} pts={[[260, 260], [860, 240], [240, 700]]} />
      </ClaySvg>
      <Caption cues={[[30, 'NEXT TIME…']]} />
      <Sfx cues={[{src: 'whoosh', at: 0, vol: 0.5}, {src: 'pop', at: 40}, {src: 'tick', at: 110}, {src: 'pop', at: 150, vol: 0.6}, {src: 'sting', at: 172}]} />
    </AbsoluteFill>
  );
};
