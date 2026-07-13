import type { RandomSource } from '../random';
import type { TextEffect, TextFrame } from '../types';
import { normalizeGlyphPool, randomGlyph, type GlyphEffectOptions } from './glyph-pool';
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
  glyphs: readonly string[],
  random: RandomSource,
): string {
  let result = '';

  for (let i = 0; i < graphemes.length; i++) {
    if (resolved[i]) {
      result += graphemes[i] ?? '';
    } else {
      result += stream ? randomGlyph(glyphs, random) : ' ';
    }
  }

  return result;
}

export function createBinaryEffect(options: GlyphEffectOptions = {}): TextEffect {
  const glyphs = normalizeGlyphPool(options.glyphs, '01');

  return {
    enter(text) {
      const frameRandom = resolveEffectRandom(
        options.random,
        'binary',
        'enter',
        textEffectInputToString(text),
      );
      const frames: TextFrame[] = [];
      const graphemes = textEffectInputToArray(text);
      const resolved = filledBooleans(text.length, false);

      for (let tick = 0; tick < 4; tick++) {
        frames.push(textFrame(binaryString(graphemes, resolved, true, glyphs, frameRandom), 80));
      }

      for (let i = 0; i < text.length; i++) {
        resolved[i] = true;
        frames.push(textFrame(binaryString(graphemes, resolved, true, glyphs, frameRandom), 70));
      }

      return frames;
    },

    transition(from, to) {
      const frameRandom = resolveEffectRandom(
        options.random,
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
        frames.push(
          textFrame(binaryString(fromGraphemes, outResolved, true, glyphs, frameRandom), 40),
        );
      }

      for (let tick = 0; tick < 4; tick++) {
        frames.push(
          textFrame(
            binaryString(toGraphemes, filledBooleans(to.length, false), true, glyphs, frameRandom),
            80,
          ),
        );
      }

      const inResolved = filledBooleans(to.length, false);

      for (let i = 0; i < to.length; i++) {
        inResolved[i] = true;
        frames.push(
          textFrame(binaryString(toGraphemes, inResolved, true, glyphs, frameRandom), 70),
        );
      }

      return frames;
    },
  };
}

export const binaryEffect = createBinaryEffect();
