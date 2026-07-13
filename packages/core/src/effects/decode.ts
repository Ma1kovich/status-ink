import type { RandomSource } from '../random';
import type { TextEffect, TextFrame } from '../types';
import { normalizeGlyphPool, randomGlyph, type GlyphEffectOptions } from './glyph-pool';
import {
  textEffectInputToArray,
  textEffectInputToString,
  filledBooleans,
  holdLastFrame,
  resolveEffectRandom,
  textFrame,
} from './utils';

const GLYPHS = '░▒▓◆◇○●◈◊▪▫';

function scrambledGlyphs(
  graphemes: readonly string[],
  resolved: readonly boolean[],
  glyphs: readonly string[],
  random: RandomSource,
): string {
  let result = '';

  for (let i = 0; i < graphemes.length; i++) {
    result += resolved[i] ? (graphemes[i] ?? '') : randomGlyph(glyphs, random);
  }

  return result;
}

export function createDecodeEffect(options: GlyphEffectOptions = {}): TextEffect {
  const glyphs = normalizeGlyphPool(options.glyphs, GLYPHS);

  return {
    enter(text) {
      const frameRandom = resolveEffectRandom(
        options.random,
        'decode',
        'enter',
        textEffectInputToString(text),
      );
      const frames: TextFrame[] = [];
      const graphemes = textEffectInputToArray(text);
      const resolved = filledBooleans(text.length, false);

      for (let i = 0; i <= text.length; i++) {
        frames.push(textFrame(scrambledGlyphs(graphemes, resolved, glyphs, frameRandom), 80));
        if (i < text.length) {
          resolved[i] = true;
        }
      }

      return frames;
    },

    transition(from, to) {
      const frameRandom = resolveEffectRandom(
        options.random,
        'decode',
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
          textFrame(scrambledGlyphs(fromGraphemes, outResolved, glyphs, frameRandom), 40),
        );
      }

      holdLastFrame(frames, 300);

      const inResolved = filledBooleans(to.length, false);

      for (let i = 0; i <= to.length; i++) {
        frames.push(textFrame(scrambledGlyphs(toGraphemes, inResolved, glyphs, frameRandom), 80));
        if (i < to.length) {
          inResolved[i] = true;
        }
      }

      return frames;
    },
  };
}

export const decodeEffect = createDecodeEffect();
