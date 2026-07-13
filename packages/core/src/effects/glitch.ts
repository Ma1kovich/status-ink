import type { RandomSource } from '../random';
import type { TextEffect, TextFrame } from '../types';
import { normalizeGlyphPool, randomGlyph, type GlyphEffectOptions } from './glyph-pool';
import {
  textEffectInputToArray,
  textEffectInputToString,
  holdLastFrame,
  resolveEffectRandom,
  shuffleArrayInPlace,
  textFrame,
} from './utils';

const GLITCH_CHARS = '!@#$%^&*<>{}[]|/\\~`';

function corruptAt(
  graphemes: readonly string[],
  positions: ReadonlySet<number>,
  glyphs: readonly string[],
  random: RandomSource,
): string {
  let result = '';

  for (let i = 0; i < graphemes.length; i++) {
    result += positions.has(i) ? randomGlyph(glyphs, random) : (graphemes[i] ?? '');
  }

  return result;
}

export function createGlitchEffect(options: GlyphEffectOptions = {}): TextEffect {
  const glyphs = normalizeGlyphPool(options.glyphs, GLITCH_CHARS);

  return {
    enter(text) {
      const frameRandom = resolveEffectRandom(
        options.random,
        'glitch',
        'enter',
        textEffectInputToString(text),
      );
      const frames: TextFrame[] = [];
      const graphemes = textEffectInputToArray(text);
      const corrupted = new Set<number>(Array.from({ length: text.length }, (_, i) => i));
      frames.push(textFrame(corruptAt(graphemes, corrupted, glyphs, frameRandom), 100));

      for (let i = 0; i < text.length; i++) {
        for (let frame = 0; frame < 2; frame++) {
          frames.push(textFrame(corruptAt(graphemes, corrupted, glyphs, frameRandom), 40));
        }

        corrupted.delete(i);
        frames.push(textFrame(corruptAt(graphemes, corrupted, glyphs, frameRandom), 30));
      }

      return frames;
    },

    transition(from, to) {
      const frameRandom = resolveEffectRandom(
        options.random,
        'glitch',
        'transition',
        textEffectInputToString(from),
        textEffectInputToString(to),
      );
      const frames: TextFrame[] = [];
      const fromGraphemes = textEffectInputToArray(from);
      const toGraphemes = textEffectInputToArray(to);
      const maxLen = Math.max(from.length, to.length);
      const corrupted = new Set<number>();
      const indices = Array.from({ length: from.length }, (_, i) => i);
      shuffleArrayInPlace(indices, frameRandom);

      for (const idx of indices) {
        corrupted.add(idx);
        frames.push(textFrame(corruptAt(fromGraphemes, corrupted, glyphs, frameRandom), 35));
      }

      holdLastFrame(frames, 150);

      const toCorrupted = new Set<number>(Array.from({ length: maxLen }, (_, i) => i));

      for (let i = 0; i < to.length; i++) {
        for (let frame = 0; frame < 2; frame++) {
          frames.push(textFrame(corruptAt(toGraphemes, toCorrupted, glyphs, frameRandom), 40));
        }

        toCorrupted.delete(i);
        frames.push(textFrame(corruptAt(toGraphemes, toCorrupted, glyphs, frameRandom), 30));
      }

      return frames;
    },
  };
}

export const glitchEffect = createGlitchEffect();
