import React from 'react';
import {Audio, Sequence, staticFile} from 'remotion';
import {AUTHOR_FPS, OffsetCtx, PAPER, StretchCtx, ThemeRoot} from '../../lib/clay';
import {D_A, S1Hook, S2Pod, S3Ferment, S4Dry, S5Ship, S6Roast} from './scenes_v1_a';
import {S10Conch, S11Temper, S12Mould, S13Outro, S7Crack, S8Grind, S9Refine} from './scenes_v1_b';

// v5 = v4 + a 1.2 s pause before every paragraph, speaker-aimed bubbles, and fast classical music
// (Bach, Brandenburg No. 4, Allegro; Kevin MacLeod recording, CC BY 4.0) (owner feedback).
// v4 = calmer mix: louder voice (-16 LUFS), SFX at 35%, no hum, piano bed (Kevin MacLeod "Gymnopedie No 1", CC BY 4.0).
// v2: paper cutout look, rendered at 15 fps (scenes are authored in 30 fps frames),
// voice = v1 take with the spoken scene labels cut out (chocolate_vo_v2.wav).
export const FPS = 15;
const RATE = AUTHOR_FPS / FPS;
const VO_AT = 15; // authored frames
const GAP = 1.2;
const VO_LEN = 182.45 + 12 * GAP;
// Where each paragraph's narration starts in the v2 voice (seconds, from transcription).
const PARA = [0.15, 9.87, 36.16, 54.92, 66.34, 71.17, 84.9, 97.61, 115.55, 129.62, 145.02, 164.95, 177.58].map((t, i) => t + GAP * i);
const LEAD = 8;
const starts = PARA.map((t, i) => (i === 0 ? 0 : Math.round(t * AUTHOR_FPS) + VO_AT - LEAD));
const TOTAL_A = Math.round(VO_LEN * AUTHOR_FPS) + VO_AT + 60;
const ends = [...starts.slice(1), TOTAL_A];
export const TOTAL = Math.ceil(TOTAL_A / RATE);

// [scene, authored length, mode]. 'stretch' = scaled to fit; 'trim' = authored against the
// v1 voice, whose spoken label is now gone, so skip that much from the scene's start.
const V1_LEN = [449, 607, 494, 518, 736, 365, 291];
// Exact label time removed from the START of each of these scenes in v1 (authored frames).
// (Mould's label sat at the end of Tempering, so Mould skips nothing.)
const V1_SKIP = [67, 69, 72, 56, 62, 0, 62];
const SCENES: [React.FC, number, 'stretch' | 'trim', number?][] = [
  [S1Hook, D_A.hook, 'stretch'],
  [S2Pod, D_A.pod, 'stretch'],
  [S3Ferment, D_A.ferment, 'stretch'],
  [S4Dry, D_A.dry, 'stretch'],
  [S5Ship, D_A.ship, 'stretch'],
  [S6Roast, D_A.roast, 'stretch'],
  [S7Crack, V1_LEN[0], 'trim', V1_SKIP[0]],
  [S8Grind, V1_LEN[1], 'trim', V1_SKIP[1]],
  [S9Refine, V1_LEN[2], 'trim', V1_SKIP[2]],
  [S10Conch, V1_LEN[3], 'trim', V1_SKIP[3]],
  [S11Temper, V1_LEN[4], 'trim', V1_SKIP[4]],
  [S12Mould, V1_LEN[5], 'trim', V1_SKIP[5]],
  [S13Outro, V1_LEN[6], 'trim', V1_SKIP[6]],
];
const VO_END = Math.round((VO_AT + VO_LEN * AUTHOR_FPS) / RATE);

export const HowChocolate_v5: React.FC = () => (
  <ThemeRoot look={PAPER} label="#3A2A1E" rate={RATE} sfxGain={0.35}>
    {SCENES.map(([C, authored, mode, skip], i) => {
      const durA = ends[i] - starts[i];
      const from = Math.round(starts[i] / RATE);
      const dur = Math.round(ends[i] / RATE) - from;
      const k = mode === 'stretch' ? (authored / durA) * RATE : RATE;
      const off = mode === 'trim' ? skip ?? 0 : 0;
      return (
        <Sequence key={i} from={from} durationInFrames={dur} name={`S${i + 1}`}>
          <StretchCtx.Provider value={k}>
            <OffsetCtx.Provider value={off}>
              <C />
            </OffsetCtx.Provider>
          </StretchCtx.Provider>
        </Sequence>
      );
    })}
    <Sequence from={Math.round(VO_AT / RATE)} name="Voice">
      <Audio src={staticFile('vo/chocolate_vo_v4_paused.wav')} />
    </Sequence>
    <Audio src={staticFile('music/Brandenburg_No4_Allegro.mp3')} volume={(fr) => (fr < VO_AT / RATE ? 0.5 : fr < VO_END - 5 ? 0.2 : 0.5 * Math.min(1, (TOTAL - fr) / (2 * FPS)))} />
  </ThemeRoot>
);
