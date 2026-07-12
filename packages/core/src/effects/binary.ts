import { readRandom, type RandomSource } from '../random';
import type { TextEffect, TextFrame } from '../types';
import {
  textEffectInputToArray,
  textEffectInputToString,
  filledBooleans,
  resolveEffectRandom,
  textFrame,
} from './utils';

function binaryString(
  graphemes: readonly string[],
  resolved: readonly boolean[],
  stream: boolean,
  random: RandomSource,
): string {
  let result = '';

  for (let i = 0; i < graphemes.length; i++) {
    if (resolved[i]) {
      result += graphemes[i] ?? '';
    } else {
      result += stream ? (readRandom(random) < 0.5 ? '0' : '1') : ' ';
    }
  }

  return result;
}

export function createBinaryEffect(random?: RandomSource): TextEffect {
  return {
    enter(text) {
      const frameRandom = resolveEffectRandom(
        random,
        'binary',
        'enter',
        textEffectInputToString(text),
      );
      const frames: TextFrame[] = [];
      const graphemes = textEffectInputToArray(text);
      const resolved = filledBooleans(text.length, false);

      for (let tick = 0; tick < 4; tick++) {
        frames.push(textFrame(binaryString(graphemes, resolved, true, frameRandom), 80));
      }

      for (let i = 0; i < text.length; i++) {
        resolved[i] = true;
        frames.push(textFrame(binaryString(graphemes, resolved, true, frameRandom), 70));
      }

      return frames;
    },

    transition(from, to) {
      const frameRandom = resolveEffectRandom(
        random,
        'binary',
        'transition',
        textEffectInputToString(from),
        textEffectInputToString(to),
      );
      const frames: TextFrame[] = [];
      const fromGraphemes = textEffectInputToArray(from);
      const toGraphemes = textEffectInputToArray(to);
      const outResolved = filledBooleans(from.length, true);

      for (let i = from.length - 1; i >= 0; i--) {
        outResolved[i] = false;
        frames.push(textFrame(binaryString(fromGraphemes, outResolved, true, frameRandom), 40));
      }

      for (let tick = 0; tick < 4; tick++) {
        frames.push(
          textFrame(
            binaryString(toGraphemes, filledBooleans(to.length, false), true, frameRandom),
            80,
          ),
        );
      }

      const inResolved = filledBooleans(to.length, false);

      for (let i = 0; i < to.length; i++) {
        inResolved[i] = true;
        frames.push(textFrame(binaryString(toGraphemes, inResolved, true, frameRandom), 70));
      }

      return frames;
    },
  };
}

export const binaryEffect = createBinaryEffect();
