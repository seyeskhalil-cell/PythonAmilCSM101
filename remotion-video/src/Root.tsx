import React from 'react';
import {AbsoluteFill, Composition, interpolate, useCurrentFrame} from 'remotion';
import {ChocolateTest_v1} from './videos/chocolate-test/ChocolateTest_v1';
import {StyleTest_v1} from './videos/style-test/StyleTest_v1';
import {LOOKS} from './videos/style-test/looks';
import {HowChocolate_v1, TOTAL as CHOC_TOTAL} from './videos/how-chocolate-is-made/HowChocolate_v1';
import {HowChocolate_v2, TOTAL as CHOC2_TOTAL, FPS as CHOC2_FPS} from './videos/how-chocolate-is-made/HowChocolate_v2';
import {HowChocolate_v3} from './videos/how-chocolate-is-made/HowChocolate_v3';
import {HowChocolate_v4} from './videos/how-chocolate-is-made/HowChocolate_v4';
import {SketchTest_v1, SKETCH_FPS} from './videos/sketch-test/SketchTest_v1';
import {Newton_v1, TOTAL as NEWTON_TOTAL} from './videos/newton-gravity/Newton_v1';
import {Newton_v2, TOTAL as NEWTON2_TOTAL} from './videos/newton-gravity/Newton_v2';
import {HowChocolate_v5, TOTAL as CHOC5_TOTAL} from './videos/how-chocolate-is-made/HowChocolate_v5';

const Hello: React.FC = () => {
  const frame = useCurrentFrame();
  const opacity = interpolate(frame, [0, 30], [0, 1], {extrapolateRight: 'clamp'});
  return (
    <AbsoluteFill style={{backgroundColor: 'white', justifyContent: 'center', alignItems: 'center'}}>
      <h1 style={{fontSize: 100, opacity}}>Hello Remotion</h1>
    </AbsoluteFill>
  );
};

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="Hello" component={Hello} durationInFrames={60} fps={30} width={1280} height={720} />
    <Composition id="ChocolateTest-v1" component={ChocolateTest_v1} durationInFrames={300} fps={30} width={1920} height={1080} />
    {LOOKS.map((l) => (
      <Composition key={l.id} id={`Style-${l.id}-v1`} component={StyleTest_v1} defaultProps={{lookId: l.id}} durationInFrames={300} fps={30} width={1920} height={1080} />
    ))}
    <Composition id="HowChocolate-v1" component={HowChocolate_v1} durationInFrames={CHOC_TOTAL} fps={30} width={1920} height={1080} />
    <Composition id="HowChocolate-v2" component={HowChocolate_v2} durationInFrames={CHOC2_TOTAL} fps={CHOC2_FPS} width={1920} height={1080} />
    <Composition id="Newton-v1" component={Newton_v1} durationInFrames={NEWTON_TOTAL} fps={SKETCH_FPS} width={1920} height={1080} />
    <Composition id="Newton-v2" component={Newton_v2} durationInFrames={NEWTON2_TOTAL} fps={SKETCH_FPS} width={1920} height={1080} />
    <Composition id="HowChocolate-v5" component={HowChocolate_v5} durationInFrames={CHOC5_TOTAL} fps={CHOC2_FPS} width={1920} height={1080} />
    <Composition id="SketchTest-v1" component={SketchTest_v1} durationInFrames={150} fps={SKETCH_FPS} width={1920} height={1080} />
    <Composition id="HowChocolate-v3" component={HowChocolate_v3} durationInFrames={CHOC2_TOTAL} fps={CHOC2_FPS} width={1920} height={1080} />
    <Composition id="HowChocolate-v4" component={HowChocolate_v4} durationInFrames={CHOC2_TOTAL} fps={CHOC2_FPS} width={1920} height={1080} />
  </>
);
