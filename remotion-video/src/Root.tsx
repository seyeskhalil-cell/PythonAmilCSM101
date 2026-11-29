import React from 'react';
import {AbsoluteFill, Composition, interpolate, useCurrentFrame} from 'remotion';
import {ChocolateTest_v1} from './videos/chocolate-test/ChocolateTest_v1';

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
  </>
);
