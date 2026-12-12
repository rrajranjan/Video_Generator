import React from 'react';
import {AbsoluteFill, Series, interpolate, staticFile} from 'remotion';
import {Audio} from '@remotion/media';
import timing from './timing2.json';
import {SCENES} from './storyScenes';

export const FPS = 30;
const PAD = 0.8;
const ids = Object.keys(timing) as Array<keyof typeof timing>;
const frames = ids.map((id) => Math.ceil((timing[id] + PAD) * FPS));
export const STORY_FRAMES = frames.reduce((a, b) => a + b, 0);

// Background music: a looping track under the voice. Set MUSIC_VOLUME to 0 to turn it off.
const MUSIC_VOLUME = 0.1;
const FADE = 2 * FPS;
const musicVolume = (f: number) =>
  MUSIC_VOLUME * interpolate(f, [0, FADE, STORY_FRAMES - FADE, STORY_FRAMES], [0, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});

export const Story: React.FC = () => (
  <AbsoluteFill style={{background: '#f6f8fc'}}>
    {MUSIC_VOLUME > 0 && <Audio src={staticFile('music/bg.wav')} loop volume={musicVolume} />}
    <Series>
      {ids.map((id, i) => {
        const Scene = SCENES[i];
        return (
          <Series.Sequence key={id} durationInFrames={frames[i]}>
            <Scene />
            <Audio src={staticFile(`audio2/${id}.wav`)} />
          </Series.Sequence>
        );
      })}
    </Series>
  </AbsoluteFill>
);
