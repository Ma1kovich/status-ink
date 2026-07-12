import type { RandomSource } from '../random';
import type { TextEffect, TextFrame } from '../types';
import {
  textEffectInputToArray,
  textEffectInputToString,
  filledBooleans,
  holdLastFrame,
  resolveEffectRandom,
  shuffledIndices,
  textFrame,
} from './utils';

const REDACTION_BLOCK = '\u2588';

function buildRedactedDisplay(graphemes: readonly string[], revealed: readonly boolean[]): string {
  let result = '';

  for (let i = 0; i < graphemes.length; i++) {
    result += revealed[i] ? graphemes[i] : REDACTION_BLOCK;
  }

  return result;
}

export function createRedactedEffect(random?: RandomSource): TextEffect {
  return {
    enter(text) {
      const frameRandom = resolveEffectRandom(
        random,
        'redacted',
        'enter',
        textEffectInputToString(text),
      );
      const frames: TextFrame[] = [];
      const graphemes = textEffectInputToArray(text);
      const revealed = filledBooleans(text.length, false);
      frames.push(textFrame(buildRedactedDisplay(graphemes, revealed), 400));

      for (const i of shuffledIndices(text.length, frameRandom)) {
        revealed[i] = true;
        frames.push(textFrame(buildRedactedDisplay(graphemes, revealed), 100));
      }

      return frames;
    },

    transition(from, to) {
      const frameRandom = resolveEffectRandom(
        random,
        'redacted',
        'transition',
        textEffectInputToString(from),
        textEffectInputToString(to),
      );
      const frames: TextFrame[] = [];
      const fromGraphemes = textEffectInputToArray(from);
      const toGraphemes = textEffectInputToArray(to);
      const outRevealed = filledBooleans(from.length, true);

      for (const i of shuffledIndices(from.length, frameRandom)) {
        outRevealed[i] = false;
        frames.push(textFrame(buildRedactedDisplay(fromGraphemes, outRevealed), 50));
      }

      holdLastFrame(frames, 300);

      const inRevealed = filledBooleans(to.length, false);
      frames.push(textFrame(buildRedactedDisplay(toGraphemes, inRevealed), 400));

      for (const i of shuffledIndices(to.length, frameRandom)) {
        inRevealed[i] = true;
        frames.push(textFrame(buildRedactedDisplay(toGraphemes, inRevealed), 100));
      }

      return frames;
    },
  };
}

export const redactedEffect = createRedactedEffect();
