import type { TextEffect, TextFrame } from '../types';
import { holdLastFrame, textFrame } from './utils';

const MORSE: Record<string, string> = {
  A: '·−',
  B: '−···',
  C: '−·−·',
  D: '−··',
  E: '·',
  F: '··−·',
  G: '−−·',
  H: '····',
  I: '··',
  J: '·−−−',
  K: '−·−',
  L: '·−··',
  M: '−−',
  N: '−·',
  O: '−−−',
  P: '·−−·',
  Q: '−−·−',
  R: '·−·',
  S: '···',
  T: '−',
  U: '··−',
  V: '···−',
  W: '·−−',
  X: '−··−',
  Y: '−·−−',
  Z: '−−··',
};

function morseSteps(grapheme: string): readonly string[] {
  const code = MORSE[grapheme.toUpperCase()];

  if (!code) {
    return [grapheme];
  }

  return Array.from({ length: code.length }, (_, index) => code.slice(0, index + 1));
}

export function createMorseEffect(): TextEffect {
  return {
    enter(text) {
      const frames: TextFrame[] = [];
      let resolved = '';

      for (let i = 0; i < text.length; i++) {
        const grapheme = text.at(i) ?? '';
        for (const step of morseSteps(grapheme)) {
          frames.push(textFrame(resolved + step, 60));
        }

        holdLastFrame(frames, 120);
        resolved += grapheme;
        frames.push(textFrame(resolved, 40));
      }

      return frames;
    },

    transition(from, to) {
      const frames: TextFrame[] = [];

      for (let i = from.length - 1; i >= 0; i--) {
        const kept = from.slice(0, i);
        const code = morseSteps(from.at(i) ?? '').at(-1) ?? '';
        frames.push(textFrame(kept + code, 80));
        frames.push(textFrame(kept, 30));
      }

      holdLastFrame(frames, 250);

      let resolved = '';

      for (let i = 0; i < to.length; i++) {
        const grapheme = to.at(i) ?? '';
        for (const step of morseSteps(grapheme)) {
          frames.push(textFrame(resolved + step, 60));
        }

        holdLastFrame(frames, 120);
        resolved += grapheme;
        frames.push(textFrame(resolved, 40));
      }

      return frames;
    },
  };
}

export const morseEffect = createMorseEffect();
