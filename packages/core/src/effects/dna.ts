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

const DNA_BASES = 'ACGT';

function randomDnaBase(glyphs: readonly string[], random: RandomSource): string {
  return randomGlyph(glyphs, random);
}

function buildDnaDisplay(
  graphemes: readonly string[],
  locked: readonly boolean[],
  glyphs: readonly string[],
  random: RandomSource,
): string {
  let result = '';

  for (let i = 0; i < graphemes.length; i++) {
    result += locked[i] ? graphemes[i] : randomDnaBase(glyphs, random);
  }

  return result;
}

export function createDnaEffect(options: GlyphEffectOptions = {}): TextEffect {
  const glyphs = normalizeGlyphPool(options.glyphs, DNA_BASES);

  return {
    enter(text) {
      const frameRandom = resolveEffectRandom(
        options.random,
        'dna',
        'enter',
        textEffectInputToString(text),
      );
      const frames: TextFrame[] = [];
      const graphemes = textEffectInputToArray(text);
      const locked = filledBooleans(text.length, false);

      for (let tick = 0; tick < 8; tick++) {
        frames.push(textFrame(buildDnaDisplay(graphemes, locked, glyphs, frameRandom), 70));
      }

      for (let i = 0; i < text.length; i++) {
        for (let tick = 0; tick < 2; tick++) {
          frames.push(textFrame(buildDnaDisplay(graphemes, locked, glyphs, frameRandom), 55));
        }

        locked[i] = true;
        frames.push(textFrame(buildDnaDisplay(graphemes, locked, glyphs, frameRandom), 35));
      }

      return frames;
    },

    transition(from, to) {
      const frameRandom = resolveEffectRandom(
        options.random,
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
        frames.push(textFrame(buildDnaDisplay(fromGraphemes, locked, glyphs, frameRandom), 35));
      }

      for (let tick = 0; tick < 6; tick++) {
        frames.push(
          textFrame(
            buildDnaDisplay(toGraphemes, filledBooleans(to.length, false), glyphs, frameRandom),
            70,
          ),
        );
      }

      const inLocked = filledBooleans(to.length, false);

      for (let i = 0; i < to.length; i++) {
        for (let tick = 0; tick < 2; tick++) {
          frames.push(textFrame(buildDnaDisplay(toGraphemes, inLocked, glyphs, frameRandom), 55));
        }

        inLocked[i] = true;
        frames.push(textFrame(buildDnaDisplay(toGraphemes, inLocked, glyphs, frameRandom), 35));
      }

      return frames;
    },
  };
}

export const dnaEffect = createDnaEffect();
