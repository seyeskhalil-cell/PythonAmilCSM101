import React from 'react';
import {Audio, Sequence, staticFile} from 'remotion';
import {ClayRoot, StretchCtx} from '../../lib/clay';
import {D_A, S1Hook, S2Pod, S3Ferment, S4Dry, S5Ship, S6Roast} from './scenes_v1_a';
import {S10Conch, S11Temper, S12Mould, S13Outro, S7Crack, S8Grind, S9Refine} from './scenes_v1_b';

// Voiceover: one take (ElevenLabs), placed at VO_AT. Paragraph starts (seconds) were found
// from pauses in the audio + text proportions, see narration_v1.md.
export const VO_AT = 15;
const VO_LEN = 211.49;
const PARA = [0, 9.07, 38.4, 61.64, 78.03, 82.41, 98.43, 113.39, 133.63, 150.1, 167.38, 191.89, 204.06];
const LEAD = 8; // visuals start a little before each paragraph
const starts = PARA.map((t, i) => (i === 0 ? 0 : Math.round(t * 30) + VO_AT - LEAD));
export const TOTAL = Math.round(VO_LEN * 30) + VO_AT + 60;
const ends = [...starts.slice(1), TOTAL];

// [component, authored length or null if authored at real length]
const SCENES: [React.FC, number | null][] = [
  [S1Hook, D_A.hook],
  [S2Pod, D_A.pod],
  [S3Ferment, D_A.ferment],
  [S4Dry, D_A.dry],
  [S5Ship, D_A.ship],
  [S6Roast, D_A.roast],
  [S7Crack, null],
  [S8Grind, null],
  [S9Refine, null],
  [S10Conch, null],
  [S11Temper, null],
  [S12Mould, null],
  [S13Outro, null],
];

const VO_END = VO_AT + Math.round(VO_LEN * 30);

export const HowChocolate_v1: React.FC = () => (
  <ClayRoot>
    {SCENES.map(([C, authored], i) => {
      const dur = ends[i] - starts[i];
      return (
        <Sequence key={i} from={starts[i]} durationInFrames={dur} name={`S${i + 1}`}>
          <StretchCtx.Provider value={authored ? authored / dur : 1}>
            <C />
          </StretchCtx.Provider>
        </Sequence>
      );
    })}
    <Sequence from={VO_AT} name="Voice">
      <Audio src={staticFile('vo/chocolate_vo_v1.mp3')} volume={1} />
    </Sequence>
    {/* music ducks under the voice, comes up at the end */}
    <Audio src={staticFile('sfx/music_bed.wav')} volume={(fr) => (fr < VO_AT ? 0.35 : fr < VO_END - 10 ? 0.12 : 0.4)} />
    <Audio src={staticFile('sfx/hum_long.wav')} volume={0.12} />
  </ClayRoot>
);
