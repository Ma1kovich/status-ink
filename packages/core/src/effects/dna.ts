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

const DNA_BASES = 'ACGT';

function randomDnaBase(random: RandomSource): string {
  return randomFrom(DNA_BASES, random);
}

function buildDnaDisplay(
  graphemes: readonly string[],
  locked: readonly boolean[],
  random: RandomSource,
): string {
  let result = '';

  for (let i = 0; i < graphemes.length; i++) {
    result += locked[i] ? graphemes[i] : randomDnaBase(random);
  }

  return result;
}

export function createDnaEffect(random?: RandomSource): TextEffect {
  return {
    enter(text) {
      const frameRandom = resolveEffectRandom(
        random,
        'dna',
        'enter',
        textEffectInputToString(text),
      );
      const frames: TextFrame[] = [];
      const graphemes = textEffectInputToArray(text);
      const locked = filledBooleans(text.length, false);

      for (let tick = 0; tick < 8; tick++) {
        frames.push(textFrame(buildDnaDisplay(graphemes, locked, frameRandom), 70));
      }

      for (let i = 0; i < text.length; i++) {
        for (let tick = 0; tick < 2; tick++) {
          frames.push(textFrame(buildDnaDisplay(graphemes, locked, frameRandom), 55));
        }

        locked[i] = true;
        frames.push(textFrame(buildDnaDisplay(graphemes, locked, frameRandom), 35));
      }

      return frames;
    },

    transition(from, to) {
      const frameRandom = resolveEffectRandom(
        random,
        'dna',
        'transition',
        textEffectInputToString(from),
        textEffectInputToString(to),
      );
      const frames: TextFrame[] = [];
      const fromGraphemes = textEffectInputToArray(from);
      const toGraphemes = textEffectInputToArray(to);
      const locked = filledBooleans(from.length, true);

      for (let i = from.length - 1; i >= 0; i--) {
        locked[i] = false;
        frames.push(textFrame(buildDnaDisplay(fromGraphemes, locked, frameRandom), 35));
      }

      for (let tick = 0; tick < 6; tick++) {
        frames.push(
          textFrame(
            buildDnaDisplay(toGraphemes, filledBooleans(to.length, false), frameRandom),
            70,
          ),
        );
      }

      const inLocked = filledBooleans(to.length, false);

      for (let i = 0; i < to.length; i++) {
        for (let tick = 0; tick < 2; tick++) {
          frames.push(textFrame(buildDnaDisplay(toGraphemes, inLocked, frameRandom), 55));
        }

        inLocked[i] = true;
        frames.push(textFrame(buildDnaDisplay(toGraphemes, inLocked, frameRandom), 35));
      }

      return frames;
    },
  };
}

export const dnaEffect = createDnaEffect();
