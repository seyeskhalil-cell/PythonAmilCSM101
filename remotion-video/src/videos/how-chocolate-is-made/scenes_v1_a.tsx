import React from 'react';
import {AbsoluteFill, interpolateColors, random} from 'remotion';
import {Flames, Nub} from '../style-test/StyleTest_v1';
import {Backdrop, Bubble, Caption, ChocBar, ClaySvg, Fact, Glove, K, Plaque, Pod, Sfx, arc, eIn, eIO, eOut, lerp, p, useF, useSpring} from '../../lib/clay';

// Durations (frames @30fps) for scenes 1–6. Scene files own their SFX cue lists.
export const D_A = {hook: 300, pod: 540, ferment: 540, dry: 360, ship: 180, roast: 420};

// ---------- 1. Hook ----------
export const S1Hook: React.FC = () => {
  const f = useF();
  const inS = useSpring(f, 0, 13, 36);
  const snap = p(f, 52, 88, eOut);
  const out = p(f, 118, 146, eIn);
  const drop = useSpring(f, 156, 14, 20);
  const landed = f >= 176;
  const sq = landed ? 1 + 0.35 * Math.exp(-(f - 176) / 4) * Math.cos((f - 176) * 0.7) : 1;
  const half = (side: -1 | 1) => (
    <g transform={`translate(${side * (snap * 120 + out * 900)} ${snap * 20}) rotate(${side * snap * 14})`} opacity={1 - out}>
      <g clipPath={`url(#clip${side < 0 ? 'L' : 'R'})`}>
        <ChocBar f={f} />
      </g>
    </g>
  );
  return (
    <AbsoluteFill>
      <Backdrop />
      <ClaySvg cam={1 + p(f, 60, 150) * 0.06}>
        <defs>
          <clipPath id="clipL">
            <path d="M -400 -100 L 0 -100 L 20 -40 L -15 10 L 18 60 L -10 110 L 10 200 L -400 200 Z" />
          </clipPath>
          <clipPath id="clipR">
            <path d="M 400 -100 L 0 -100 L 20 -40 L -15 10 L 18 60 L -10 110 L 10 200 L 400 200 Z" />
          </clipPath>
        </defs>
        {f < 150 && (
          <g transform={`translate(${lerp(inS, -700, 960)} 520) rotate(${(1 - inS) * -540})`}>
            {f < 52 ? <ChocBar f={f} /> : <>{half(-1)}{half(1)}</>}
            {f >= 52 &&
              [...Array(10)].map((_, i) => {
                const t = (f - 52) / 30;
                return <circle key={i} cx={(random(`cx${i}`) - 0.5) * 120 * t * 3} cy={40 + 60 * t * t * 4 - random(`cy${i}`) * 80 * t} r={8 + random(`r${i}`) * 10} fill={K.choc} opacity={Math.max(0, 1 - t / 3)} />;
              })}
          </g>
        )}
        {f >= 156 && (
          <g transform={`translate(960 ${lerp(drop, -300, 620)})`}>
            <Nub f={f} color={K.rawBean} squash={sq} mood="happy" />
          </g>
        )}
        <Bubble x={1290} y={420} text="Hi. I'm Nub." f={f} at={205} tx={1040} ty={560} />
      </ClaySvg>
      <Caption cues={[[6, 'THIS...'], [150, ''], [176, '...WAS THIS?']]} />
      <Fact cues={[[210, 'Every chocolate bar starts as a bitter seed that grows on a tree.']]} />
      <Sfx cues={[{src: 'whoosh', at: 0}, {src: 'thud', at: 34}, {src: 'snap', at: 52}, {src: 'whoosh', at: 118, vol: 0.6}, {src: 'pop', at: 176}, {src: 'pop', at: 205, vol: 0.4}]} />
    </AbsoluteFill>
  );
};

// ---------- 2. The pod ----------
export const S2Pod: React.FC = () => {
  const f = useF();
  const sway = (i: number) => Math.sin(f * 0.07 + i) * 4;
  const chop = p(f, 118, 148, eIn);
  const fall = p(f, 150, 176, eIn);
  const toCenter = p(f, 196, 232, eIO);
  const open = useSpring(f, 232, 12);
  const toLeft = p(f, 380, 410, eIO);
  const pie = useSpring(f, 392, 13);
  const treeX = -toCenter * 900;
  const podX = lerp(toCenter, 620, 960) - toLeft * 420;
  const podY = lerp(toCenter, lerp(fall, 740, 820), 560);
  const podS = lerp(toCenter, 1, 2.3) * lerp(toLeft, 1, 0.75);
  return (
    <AbsoluteFill>
      <Backdrop glow={0.35} glowColor="#5E6A3A" />
      <ClaySvg>
        <g transform={`translate(${treeX} 90)`} opacity={1 - toCenter}>
          <rect x={560} y={60} width={130} height={830} rx={50} fill={K.woodDark} />
          <path d="M 620 260 Q 470 170 380 120" stroke={K.woodDark} strokeWidth={46} fill="none" strokeLinecap="round" />
          {[[420, 150, 140], [620, 100, 170], [850, 150, 150], [300, 250, 110], [960, 270, 110]].map(([x, y, r], i) => (
            <circle key={i} cx={x + sway(i)} cy={y} r={r} fill={i % 2 ? K.leaf : K.leafDark} />
          ))}
          <g transform={`translate(${540} 440) rotate(${-14 + sway(1)})`}>
            <Pod color={K.podRed} />
          </g>
          <g transform={`translate(${710} 400) rotate(${12 + sway(2)})`}>
            <Pod />
          </g>
          <g transform={`translate(${530} 650) rotate(${-10 + sway(3)})`}>
            <Pod />
          </g>
          {/* glove + machete */}
          {f >= 100 && f < 200 && (
            <g transform={`translate(${lerp(chop, 1350, 820)} ${lerp(chop, 420, 560)}) rotate(${lerp(chop, -50, 25)})`}>
              <rect x={-170} y={-12} width={190} height={34} rx={14} fill={K.metal} />
              <Glove />
            </g>
          )}
        </g>
        {/* the pod being harvested */}
        <g transform={`translate(${podX} ${podY}) scale(${podS})`}>
          {f < 232 ? (
            <g transform={`rotate(${lerp(fall, 8, 80) * (1 - toCenter)})`}>
              <Pod />
            </g>
          ) : (
            <>
              <g transform={`translate(${-open * 70} 0) rotate(${-open * 35})`}>
                <path d="M 0 -96 A 52 96 0 0 0 0 96 Z" fill={K.podYellow} />
                <path d="M -4 -80 A 38 80 0 0 0 -4 80 Z" fill={K.pulp} opacity={0.8} />
              </g>
              <g transform={`translate(${open * 70} 0) rotate(${open * 35})`}>
                <path d="M 0 -96 A 52 96 0 0 1 0 96 Z" fill={K.podYellow} />
                <path d="M 4 -80 A 38 80 0 0 1 4 80 Z" fill={K.pulp} opacity={0.8} />
              </g>
              <ellipse rx={48} ry={86} fill={K.pulp} />
              {[...Array(26)].map((_, i) => {
                const a = i * 2.4;
                const r = 0.25 + 0.75 * Math.sqrt(i / 26);
                return <ellipse key={i} cx={Math.cos(a) * 34 * r} cy={Math.sin(a) * 72 * r} rx={9} ry={12} fill="#E6D3C8" />;
              })}
              <g transform="translate(0 -4) scale(0.13)">
                <Nub f={f} color={K.pulp} mood="happy" />
              </g>
            </>
          )}
        </g>
        {f >= 384 && (
          <g transform={`translate(1360 560) scale(${pie})`}>
            <circle r={200} fill={K.metal} />
            <path d={arc(200, 0, 2 * Math.PI * 0.383)} fill={K.amber} />
            <path d={arc(200, 2 * Math.PI * 0.383, 2 * Math.PI * 0.486)} fill={K.teal} />
            <text x={150} y={-200} fontFamily="HIB" fontSize={44} fill={K.amber}>Côte d'Ivoire</text>
            <text x={160} y={150} fontFamily="HIB" fontSize={44} fill={K.teal}>Ghana</text>
            <text x={-280} y={190} fontFamily="HIB" fontSize={44} fill={K.label}>Rest of world</text>
          </g>
        )}
        <Bubble x={1300} y={330} text="Morning!" f={f} at={262} until={380} tx={985} ty={540} />
      </ClaySvg>
      <Caption cues={[[4, 'THE CACAO TREE'], [236, '20–60 BEANS'], [388, 'NEARLY HALF']]} />
      <Fact
        cues={[
          [30, "Cacao pods grow straight off the tree's trunk."],
          [118, 'Farmers cut them down by hand…'],
          [240, 'Inside each pod: about 20–60 seeds in sweet white pulp. Those seeds are cocoa beans.'],
          [396, "Côte d'Ivoire and Ghana grow nearly half of the world's cocoa."],
        ]}
      />
      <Sfx cues={[{src: 'birds', at: 0, vol: 0.7, dur: 180}, {src: 'whoosh', at: 130, vol: 0.5}, {src: 'thwack', at: 148}, {src: 'thud', at: 176}, {src: 'crack', at: 232}, {src: 'squelch', at: 234}, {src: 'pop', at: 262, vol: 0.4}, {src: 'pop', at: 392}]} />
    </AbsoluteFill>
  );
};

// ---------- 3. Fermentation ----------
export const S3Ferment: React.FC = () => {
  const f = useF();
  const leaves = p(f, 40, 84, eOut);
  const t = p(f, 60, 460);
  const day = 1 + Math.floor(Math.min(6, Math.max(0, (f - 110) / 45)));
  const beanCol = interpolateColors(t, [0, 1], [K.pulp, K.rawBean]);
  const heat = p(f, 90, 300);
  return (
    <AbsoluteFill>
      <Backdrop glow={heat * 0.9} />
      <ClaySvg>
        {/* heap */}
        {[...Array(46)].map((_, i) => {
          const row = Math.floor(i / 10);
          const x = 600 + (i % 10) * 76 + row * 30 + (random(`hx${i}`) - 0.5) * 20;
          const y = 850 - row * 52;
          if (x > 1380 - row * 60 || x < 560 + row * 60) return null;
          return <ellipse key={i} cx={x} cy={y} rx={30} ry={22} fill={beanCol} />;
        })}
        <g transform={`translate(960 ${lerp(leaves, 0, 0) + 620})`}>
          <Nub f={f} color={beanCol} mood={f > 150 ? 'worried' : 'happy'} sweat={heat} squash={1} />
        </g>
        {/* banana leaves sliding over the heap */}
        {[[-260, -30, -8], [0, -60, 4], [260, -20, 10]].map(([dx, dy, r], i) => (
          <g key={i} transform={`translate(${960 + dx} ${lerp(leaves, -500, 720 + dy)}) rotate(${r})`}>
            <path d="M -260 0 Q 0 -110 260 0 Q 0 110 -260 0 Z" fill={i === 1 ? K.leaf : K.leafDark} />
            <path d="M -240 0 L 240 0" stroke={K.leafDark} strokeWidth={8} />
          </g>
        ))}
        {/* heat shimmer + microbe bubbles */}
        {[...Array(5)].map((_, i) => {
          const y = 620 - ((f * 2 + i * 60) % 300);
          return <path key={i} d={`M ${700 + i * 130} ${y} q 20 -30 0 -60 q -20 -30 0 -60`} stroke={K.amber} strokeWidth={10} fill="none" strokeLinecap="round" opacity={heat * 0.7 * (1 - ((f * 2 + i * 60) % 300) / 300)} />;
        })}
        {[...Array(8)].map((_, i) => {
          const q = ((f * 1.5 + i * 40) % 220) / 220;
          return <circle key={`b${i}`} cx={720 + i * 70 + Math.sin(f * 0.1 + i) * 12} cy={700 - q * 220} r={8 + (i % 3) * 5} fill={K.paper} opacity={heat * 0.5 * (1 - q)} />;
        })}
        {f >= 110 && <Plaque x={1620} y={300} w={300} h={130} text={`DAY ${day}`} size={70} color={K.amber} fg={K.ink} />}
        <Bubble x={1330} y={460} text="Is it warm in here?" f={f} at={200} until={330} tx={1040} ty={590} />
      </ClaySvg>
      <Caption cues={[[4, 'FERMENTED']]} />
      <Fact
        cues={[
          [40, 'Fresh beans are piled up and covered, usually for about 5–7 days.'],
          [300, 'Microbes eat the pulp, the heap heats up, and the chocolate flavour starts to form.'],
        ]}
      />
      <Sfx
        cues={[
          {src: 'whoosh', at: 40, vol: 0.5},
          {src: 'sizzle', at: 100, vol: 0.25, dur: 440, loop: true},
          ...[0, 1, 2, 3, 4, 5, 6].map((k) => ({src: 'tick', at: 110 + 45 * k, vol: 0.8})),
          {src: 'plop', at: 160, vol: 0.3},
          {src: 'plop', at: 270, vol: 0.3},
          {src: 'plop', at: 380, vol: 0.3},
          {src: 'pop', at: 200, vol: 0.4},
        ]}
      />
    </AbsoluteFill>
  );
};

// ---------- 4. Drying ----------
export const S4Dry: React.FC = () => {
  const f = useF();
  const rake = p(f, 90, 200, eIO);
  const meter = lerp(p(f, 200, 270, eOut), 0.6, 0.07);
  return (
    <AbsoluteFill>
      <Backdrop glow={0.7} glowColor="#9A6A2A" x={80} y={20} />
      <ClaySvg>
        <g transform={`translate(1620 220) rotate(${f * 0.8})`}>
          {[...Array(10)].map((_, i) => (
            <rect key={i} x={-14} y={-190} width={28} height={60} rx={14} fill={K.hat} transform={`rotate(${i * 36})`} />
          ))}
          <circle r={110} fill={K.hat} />
        </g>
        <rect x={340} y={740} width={1160} height={44} rx={16} fill={K.wood} />
        {[400, 1420].map((x) => <rect key={x} x={x} y={770} width={30} height={110} rx={10} fill={K.woodDark} />)}
        {[...Array(26)].map((_, i) => (
          <ellipse key={i} cx={380 + i * 43 + (random(`d${i}`) - 0.5) * 10} cy={725 + (i % 2) * 6} rx={22} ry={15} fill={i % 3 ? K.rawBean : '#8A5060'} />
        ))}
        <g transform="translate(940 660) rotate(-90) scale(0.62)">
          <Nub f={f} color={K.rawBean} mood="happy" />
          <rect x={-78} y={-56} width={66} height={48} rx={20} fill={K.ink} />
          <rect x={12} y={-56} width={66} height={48} rx={20} fill={K.ink} />
          <rect x={-14} y={-40} width={28} height={10} fill={K.ink} />
        </g>
        {f >= 80 && f < 215 && (
          <g transform={`translate(${lerp(rake, 260, 1480)} 640)`}>
            <rect x={-8} y={-260} width={16} height={260} rx={8} fill={K.woodDark} transform="rotate(20)" />
            <rect x={-90} y={0} width={180} height={22} rx={10} fill={K.metal} />
            {[...Array(7)].map((_, i) => <rect key={i} x={-84 + i * 27} y={18} width={10} height={40} rx={4} fill={K.metal} />)}
            <g transform="translate(-60 -250) scale(0.6)">
              <Glove rot={-70} />
            </g>
          </g>
        )}
        <g transform="translate(1660 640)">
          <rect x={-46} y={-170} width={92} height={340} rx={40} fill={K.tray} />
          <rect x={-30} y={150 - 300 * meter} width={60} height={300 * meter} rx={24} fill={K.teal} />
          <text x={0} y={240} textAnchor="middle" fontFamily="HIB" fontSize={56} fill={K.label}>
            {f >= 200 ? '≈7%' : 'WATER'}
          </text>
        </g>
        <Bubble x={640} y={520} text="Finally, a holiday." f={f} at={40} until={180} tx={890} ty={650} />
      </ClaySvg>
      <Caption cues={[[4, 'DRIED']]} />
      <Fact cues={[[30, 'Then they dry in the sun for about 1–2 weeks…'], [200, '…until only about 7% of their moisture is left. Now they can travel.']]} />
      <Sfx cues={[{src: 'cicadas', at: 0, vol: 0.5, dur: 360, loop: true}, {src: 'scrape', at: 95}, {src: 'scrape', at: 150, vol: 0.7}, {src: 'slide_down', at: 200}]} />
    </AbsoluteFill>
  );
};

// ---------- 5. Shipping ----------
export const S5Ship: React.FC = () => {
  const f = useF();
  const sail = p(f, 60, 128, eIO);
  const fac = useSpring(f, 128, 14);
  const stamp = (at: number) => (f >= at ? 1 + 0.2 * Math.exp(-(f - at) / 3) : 1);
  return (
    <AbsoluteFill>
      <Backdrop glow={0.2} />
      <ClaySvg>
        {f < 64 && (
          <g transform={`translate(960 640) scale(${stamp(20) * stamp(34) * stamp(48)}, ${1 / (stamp(20) * stamp(34) * stamp(48))})`}>
            <g transform="translate(0 -230) scale(0.55)">
              <Nub f={f} color={K.rawBean} mood="happy" />
            </g>
            <path d="M -200 -170 Q 0 -230 200 -170 L 230 220 Q 0 260 -230 220 Z" fill={K.burlap} />
            {f >= 20 && (
              <text x={0} y={40} textAnchor="middle" fontFamily="HIB" fontSize={84} fill={K.woodDark}>
                COCOA
              </text>
            )}
          </g>
        )}
        {f >= 60 && f < 132 && (
          <>
            <path d={`M 0 820 ${[...Array(13)].map((_, i) => `Q ${i * 160 + 80} ${800 + (i % 2 ? -26 : 26) + Math.sin(f * 0.2 + i) * 6} ${(i + 1) * 160} 820`).join(' ')} L 1920 1080 L 0 1080 Z`} fill={K.sea} />
            <g transform={`translate(${lerp(sail, -500, 2400)} ${760 + Math.sin(f * 0.25) * 8})`}>
              <path d="M -300 0 L 300 0 L 240 110 L -250 110 Z" fill={K.red} />
              <rect x={-160} y={-120} width={180} height={120} rx={14} fill={K.paper} />
              <rect x={60} y={-170} width={60} height={170} rx={10} fill={K.tray} />
              {[0, 1, 2].map((i) => <circle key={i} cx={90 + i * 40} cy={-210 - i * 50} r={26 + i * 8} fill={K.paper} opacity={0.6 - i * 0.15} />)}
              {[-260, -200].map((x) => <rect key={x} x={x} y={-60} width={50} height={60} rx={12} fill={K.burlap} />)}
            </g>
          </>
        )}
        {f >= 128 && (
          <g transform={`translate(960 ${lerp(fac, 1100, 600)})`}>
            <path d="M -460 -100 L -340 -200 L -340 -100 L -220 -200 L -220 -100 L -100 -200 L -100 -100 L 460 -100 L 460 280 L -460 280 Z" fill={K.metal} />
            <rect x={240} y={-380} width={90} height={290} rx={16} fill={K.tray} />
            <rect x={-120} y={60} width={240} height={220} rx={20} fill={K.tray} />
            <text x={0} y={-10} textAnchor="middle" fontFamily="HIB" fontSize={70} fill={K.paper}>
              FACTORY
            </text>
          </g>
        )}
        <Bubble x={1400} y={300} text="Window seat, please." f={f} at={4} until={60} tx={1020} ty={400} />
      </ClaySvg>
      <Caption cues={[[4, 'SHIPPED']]} />
      <Fact cues={[[8, 'Bagged up and shipped to chocolate factories around the world.']]} />
      <Sfx cues={[{src: 'thud', at: 20}, {src: 'thud', at: 34}, {src: 'thud', at: 48}, {src: 'horn', at: 66}, {src: 'whoosh', at: 120, vol: 0.5}, {src: 'clank', at: 150}]} />
    </AbsoluteFill>
  );
};

// ---------- 6. Roasting ----------
export const S6Roast: React.FC = () => {
  const f = useF();
  const t = p(f, 30, 380);
  const th = f * 0.06;
  const col = interpolateColors(t, [0, 1], [K.rawBean, K.roasted]);
  return (
    <AbsoluteFill>
      <Backdrop glow={0.4 + 0.6 * t} />
      <ClaySvg>
        <g transform="translate(960 880)">
          <Flames f={f} />
        </g>
        {[700, 1220].map((x) => <rect key={x} x={x - 20} y={600} width={40} height={180} rx={12} fill={K.tray} />)}
        <g transform="translate(960 470)">
          <circle r={290} fill={K.metal} />
          <circle r={225} fill={interpolateColors(t, [0, 1], ['#6A3A1E', K.amber])} />
          {[0, 1, 2, 3].map((i) => (
            <rect key={i} x={-8} y={-225} width={16} height={120} rx={8} fill={K.tray} transform={`rotate(${f * 3.4 + i * 90})`} />
          ))}
          {[...Array(10)].map((_, i) => {
            const a = th * 1.3 + i * 0.63;
            return <ellipse key={i} cx={Math.cos(a) * 150} cy={Math.sin(a) * 150} rx={26} ry={18} fill={col} transform={`rotate(${a * 57} ${Math.cos(a) * 150} ${Math.sin(a) * 150})`} />;
          })}
          <g transform={`translate(${Math.cos(th) * 70} ${Math.sin(th) * 70 + 20}) rotate(${Math.sin(th) * 25}) scale(0.5)`}>
            <Nub f={f} color={col} mood="worried" sweat={t} />
          </g>
        </g>
        <g transform="translate(1600 330)">
          <rect x={-26} y={-150} width={52} height={250} rx={26} fill={K.paper} />
          <rect x={-12} y={90 - 220 * (0.3 + 0.6 * t)} width={24} height={220 * (0.3 + 0.6 * t)} rx={12} fill={K.red} />
          <circle cy={110} r={44} fill={K.red} />
          <text x={0} y={220} textAnchor="middle" fontFamily="HIB" fontSize={50} fill={K.label}>
            105–150 °C
          </text>
        </g>
        <Bubble x={1360} y={150} text="Medium-rare, please!" f={f} at={280} until={420} tx={960 + Math.cos(th) * 70} ty={470 + Math.sin(th) * 70} />
      </ClaySvg>
      <Caption cues={[[4, 'ROASTED']]} />
      <Fact cues={[[40, 'At the factory, the beans are roasted, typically somewhere around 105–150 °C.'], [220, 'It darkens them and builds that roasty, chocolatey smell.']]} />
      <Sfx cues={[{src: 'grind', at: 0, vol: 0.35, dur: 420, loop: true}, {src: 'sizzle', at: 20, vol: 0.45, dur: 400, loop: true}, {src: 'crack', at: 120, vol: 0.25}, {src: 'crack', at: 200, vol: 0.25}, {src: 'crack', at: 290, vol: 0.25}, {src: 'pop', at: 280, vol: 0.4}]} />
    </AbsoluteFill>
  );
};
