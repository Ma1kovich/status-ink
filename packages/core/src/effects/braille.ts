import type { RandomSource } from '../random';
import type { TextEffect, TextFrame } from '../types';
import {
  textEffectInputToArray,
  textEffectInputToString,
  filledBooleans,
  randomFrom,
  resolveEffectRandom,
  textFrame,
} from './utils';

const BRAILLE_DOTS = '⠁⠂⠄⠈⠐⠠⠃⠅⠉⠑⠡⠆⠊⠒⠢⠌⠔⠤⠋⠓⠣⠕⠥⠖⠦⠗⠧⠞⠮⠷⠿';

function randomBrailleDot(random: RandomSource): string {
  return randomFrom(BRAILLE_DOTS, random);
}

function denseBrailleDot(progress: number): string {
  const idx = Math.min(Math.floor(progress * BRAILLE_DOTS.length), BRAILLE_DOTS.length - 1);
  return BRAILLE_DOTS[idx] ?? '';
}

export function createBrailleEffect(random?: RandomSource): TextEffect {
  return {
    enter(text) {
      const frameRandom = resolveEffectRandom(
        random,
        'braille',
        'enter',
        textEffectInputToString(text),
      );
      const frames: TextFrame[] = [];
      const graphemes = textEffectInputToArray(text);

      for (let step = 0; step < 6; step++) {
        let result = '';

        for (let i = 0; i < text.length; i++) {
          result += randomBrailleDot(frameRandom);
        }

        frames.push(textFrame(result, 80));
      }

      const resolved = filledBooleans(text.length, false);

      for (let i = 0; i < text.length; i++) {
        for (let tick = 0; tick < 2; tick++) {
          let result = '';

          for (let j = 0; j < text.length; j++) {
            result += resolved[j] ? graphemes[j] : denseBrailleDot((tick + 1) / 3);
          }

          frames.push(textFrame(result, 50));
        }

        resolved[i] = true;

        let result = '';

        for (let j = 0; j < text.length; j++) {
          result += resolved[j] ? graphemes[j] : randomBrailleDot(frameRandom);
        }

        frames.push(textFrame(result, 40));
      }

      return frames;
    },

    transition(from, to) {
      const frameRandom = resolveEffectRandom(
        random,
        'braille',
        'transition',
        textEffectInputToString(from),
        textEffectInputToString(to),
      );
      const frames: TextFrame[] = [];
      const fromGraphemes = textEffectInputToArray(from);
      const toGraphemes = textEffectInputToArray(to);
      const dissolved = filledBooleans(from.length, false);

      for (let i = from.length - 1; i >= 0; i--) {
        dissolved[i] = true;

        let result = '';

        for (let j = 0; j < from.length; j++) {
          result += dissolved[j] ? randomBrailleDot(frameRandom) : fromGraphemes[j];
        }

        frames.push(textFrame(result, 35));
      }

      for (let tick = 0; tick < 5; tick++) {
        let result = '';

        for (let i = 0; i < to.length; i++) {
          result += randomBrailleDot(frameRandom);
        }

        frames.push(textFrame(result, 70));
      }

      const resolved = filledBooleans(to.length, false);

      for (let i = 0; i < to.length; i++) {
        for (let tick = 0; tick < 2; tick++) {
          let result = '';

          for (let j = 0; j < to.length; j++) {
            result += resolved[j] ? toGraphemes[j] : denseBrailleDot((tick + 1) / 3);
          }

          frames.push(textFrame(result, 50));
        }

        resolved[i] = true;

        let result = '';

        for (let j = 0; j < to.length; j++) {
          result += resolved[j] ? toGraphemes[j] : randomBrailleDot(frameRandom);
        }

        frames.push(textFrame(result, 40));
      }

      return frames;
    },
  };
}

export const brailleEffect = createBrailleEffect();
