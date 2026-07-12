import { randomIndex, type RandomSource } from '../random';
import type { TextEffect, TextFrame } from '../types';
import {
  textEffectInputToArray,
  textEffectInputToString,
  filledBooleans,
  holdLastFrame,
  resolveEffectRandom,
  shuffleArrayInPlace,
  textFrame,
} from './utils';

function buildShuffleDisplay(
  chars: readonly string[],
  locked: readonly boolean[],
  target: readonly string[],
): string {
  let result = '';

  for (let i = 0; i < target.length; i++) {
    result += locked[i] ? target[i] : (chars[i] ?? ' ');
  }

  return result;
}

export function createShuffleEffect(random?: RandomSource): TextEffect {
  return {
    enter(text) {
      const frameRandom = resolveEffectRandom(
        random,
        'shuffle',
        'enter',
        textEffectInputToString(text),
      );
      const frames: TextFrame[] = [];
      const graphemes = textEffectInputToArray(text);
      const chars = [...graphemes];
      const locked = filledBooleans(text.length, false);
      shuffleArrayInPlace(chars, frameRandom);

      frames.push(textFrame(buildShuffleDisplay(chars, locked, graphemes), 300));

      for (let i = 0; i < text.length; i++) {
        const targetChar = graphemes[i];
        let swapIdx = -1;

        for (let j = i; j < chars.length; j++) {
          if (!locked[j] && chars[j] === targetChar) {
            swapIdx = j;
            break;
          }
        }

        if (swapIdx !== -1 && swapIdx !== i) {
          [chars[i], chars[swapIdx]] = [chars[swapIdx] as string, chars[i] as string];
        }

        locked[i] = true;
        frames.push(textFrame(buildShuffleDisplay(chars, locked, graphemes), 80));
      }

      return frames;
    },

    transition(from, to) {
      const frameRandom = resolveEffectRandom(
        random,
        'shuffle',
        'transition',
        textEffectInputToString(from),
        textEffectInputToString(to),
      );
      const frames: TextFrame[] = [];
      const fromGraphemes = textEffectInputToArray(from);
      const toGraphemes = textEffectInputToArray(to);
      const outChars = [...fromGraphemes];
      const outLocked = filledBooleans(from.length, true);

      for (let i = from.length - 1; i >= 0; i--) {
        outLocked[i] = false;

        const unlocked = outChars.map((_, idx) => idx).filter((idx) => !outLocked[idx]);
        if (unlocked.length > 1) {
          const j = unlocked[randomIndex(unlocked.length, frameRandom)] as number;
          [outChars[i], outChars[j]] = [outChars[j] as string, outChars[i] as string];
        }

        frames.push(textFrame(buildShuffleDisplay(outChars, outLocked, fromGraphemes), 40));
      }

      holdLastFrame(frames, 200);

      const inChars = [...toGraphemes];
      const inLocked = filledBooleans(to.length, false);
      shuffleArrayInPlace(inChars, frameRandom);

      frames.push(textFrame(buildShuffleDisplay(inChars, inLocked, toGraphemes), 200));

      for (let i = 0; i < to.length; i++) {
        const targetChar = toGraphemes[i];
        let swapIdx = -1;

        for (let j = i; j < inChars.length; j++) {
          if (!inLocked[j] && inChars[j] === targetChar) {
            swapIdx = j;
            break;
          }
        }

        if (swapIdx !== -1 && swapIdx !== i) {
          [inChars[i], inChars[swapIdx]] = [inChars[swapIdx] as string, inChars[i] as string];
        }

        inLocked[i] = true;
        frames.push(textFrame(buildShuffleDisplay(inChars, inLocked, toGraphemes), 80));
      }

      return frames;
    },
  };
}

export const shuffleEffect = createShuffleEffect();
