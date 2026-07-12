import type { RandomSource } from '../random';
import type { TextEffect, TextFrame } from '../types';
import {
  textEffectInputToArray,
  textEffectInputToString,
  randomFrom,
  resolveEffectRandom,
  textFrame,
} from './utils';

const HACKER_CHARS = 'abcdefghijklmnopqrstuvwxyz';

function randomHackerChar(random: RandomSource): string {
  return randomFrom(HACKER_CHARS, random);
}

function buildHackerDisplay(
  graphemes: readonly string[],
  locked: number,
  cycling: readonly string[],
  random: RandomSource,
): string {
  let result = '';

  for (let i = 0; i < graphemes.length; i++) {
    result += i < locked ? graphemes[i] : (cycling[i] ?? randomHackerChar(random));
  }

  return result;
}

export function createHackerEffect(random?: RandomSource): TextEffect {
  return {
    enter(text) {
      const frameRandom = resolveEffectRandom(
        random,
        'hacker',
        'enter',
        textEffectInputToString(text),
      );
      const frames: TextFrame[] = [];
      const graphemes = textEffectInputToArray(text);
      const cycling = graphemes.map(() => randomHackerChar(frameRandom));
      let locked = 0;

      for (let tick = 0; tick < 6; tick++) {
        for (let i = 0; i < cycling.length; i++) {
          cycling[i] = randomHackerChar(frameRandom);
        }
        frames.push(textFrame(buildHackerDisplay(graphemes, locked, cycling, frameRandom), 50));
      }

      for (let i = 0; i < text.length; i++) {
        for (let tick = 0; tick < 3; tick++) {
          for (let j = i; j < cycling.length; j++) {
            cycling[j] = randomHackerChar(frameRandom);
          }
          frames.push(textFrame(buildHackerDisplay(graphemes, i, cycling, frameRandom), 40));
        }

        locked = i + 1;
        frames.push(textFrame(buildHackerDisplay(graphemes, locked, cycling, frameRandom), 30));
      }

      return frames;
    },

    transition(from, to) {
      const frameRandom = resolveEffectRandom(
        random,
        'hacker',
        'transition',
        textEffectInputToString(from),
        textEffectInputToString(to),
      );
      const frames: TextFrame[] = [];
      const fromGraphemes = textEffectInputToArray(from);
      const toGraphemes = textEffectInputToArray(to);
      const cycling = fromGraphemes.map(() => randomHackerChar(frameRandom));

      for (let locked = from.length; locked >= 0; locked--) {
        for (let j = locked; j < cycling.length; j++) {
          cycling[j] = randomHackerChar(frameRandom);
        }
        frames.push(textFrame(buildHackerDisplay(fromGraphemes, locked, cycling, frameRandom), 35));
      }

      const toCycling = toGraphemes.map(() => randomHackerChar(frameRandom));

      for (let tick = 0; tick < 6; tick++) {
        for (let i = 0; i < toCycling.length; i++) {
          toCycling[i] = randomHackerChar(frameRandom);
        }
        frames.push(textFrame(buildHackerDisplay(toGraphemes, 0, toCycling, frameRandom), 50));
      }

      let locked = 0;

      for (let i = 0; i < to.length; i++) {
        for (let tick = 0; tick < 3; tick++) {
          for (let j = i; j < toCycling.length; j++) {
            toCycling[j] = randomHackerChar(frameRandom);
          }
          frames.push(textFrame(buildHackerDisplay(toGraphemes, i, toCycling, frameRandom), 40));
        }

        locked = i + 1;
        frames.push(textFrame(buildHackerDisplay(toGraphemes, locked, toCycling, frameRandom), 30));
      }

      return frames;
    },
  };
}

export const hackerEffect = createHackerEffect();
