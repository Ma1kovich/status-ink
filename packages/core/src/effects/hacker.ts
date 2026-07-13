import type { RandomSource } from '../random';
import type { TextEffect, TextFrame } from '../types';
import { normalizeGlyphPool, randomGlyph, type GlyphEffectOptions } from './glyph-pool';
import {
  textEffectInputToArray,
  textEffectInputToString,
  resolveEffectRandom,
  textFrame,
} from './utils';

const HACKER_CHARS = 'abcdefghijklmnopqrstuvwxyz';

function randomHackerChar(glyphs: readonly string[], random: RandomSource): string {
  return randomGlyph(glyphs, random);
}

function buildHackerDisplay(
  graphemes: readonly string[],
  locked: number,
  cycling: readonly string[],
  glyphs: readonly string[],
  random: RandomSource,
): string {
  let result = '';

  for (let i = 0; i < graphemes.length; i++) {
    result += i < locked ? graphemes[i] : (cycling[i] ?? randomHackerChar(glyphs, random));
  }

  return result;
}

export function createHackerEffect(options: GlyphEffectOptions = {}): TextEffect {
  const glyphs = normalizeGlyphPool(options.glyphs, HACKER_CHARS);

  return {
    enter(text) {
      const frameRandom = resolveEffectRandom(
        options.random,
        'hacker',
        'enter',
        textEffectInputToString(text),
      );
      const frames: TextFrame[] = [];
      const graphemes = textEffectInputToArray(text);
      const cycling = graphemes.map(() => randomHackerChar(glyphs, frameRandom));
      let locked = 0;

      for (let tick = 0; tick < 6; tick++) {
        for (let i = 0; i < cycling.length; i++) {
          cycling[i] = randomHackerChar(glyphs, frameRandom);
        }
        frames.push(
          textFrame(buildHackerDisplay(graphemes, locked, cycling, glyphs, frameRandom), 50),
        );
      }

      for (let i = 0; i < text.length; i++) {
        for (let tick = 0; tick < 3; tick++) {
          for (let j = i; j < cycling.length; j++) {
            cycling[j] = randomHackerChar(glyphs, frameRandom);
          }
          frames.push(
            textFrame(buildHackerDisplay(graphemes, i, cycling, glyphs, frameRandom), 40),
          );
        }

        locked = i + 1;
        frames.push(
          textFrame(buildHackerDisplay(graphemes, locked, cycling, glyphs, frameRandom), 30),
        );
      }

      return frames;
    },

    transition(from, to) {
      const frameRandom = resolveEffectRandom(
        options.random,
        'hacker',
        'transition',
        textEffectInputToString(from),
        textEffectInputToString(to),
      );
      const frames: TextFrame[] = [];
      const fromGraphemes = textEffectInputToArray(from);
      const toGraphemes = textEffectInputToArray(to);
      const cycling = fromGraphemes.map(() => randomHackerChar(glyphs, frameRandom));

      for (let locked = from.length; locked >= 0; locked--) {
        for (let j = locked; j < cycling.length; j++) {
          cycling[j] = randomHackerChar(glyphs, frameRandom);
        }
        frames.push(
          textFrame(buildHackerDisplay(fromGraphemes, locked, cycling, glyphs, frameRandom), 35),
        );
      }

      const toCycling = toGraphemes.map(() => randomHackerChar(glyphs, frameRandom));

      for (let tick = 0; tick < 6; tick++) {
        for (let i = 0; i < toCycling.length; i++) {
          toCycling[i] = randomHackerChar(glyphs, frameRandom);
        }
        frames.push(
          textFrame(buildHackerDisplay(toGraphemes, 0, toCycling, glyphs, frameRandom), 50),
        );
      }

      let locked = 0;

      for (let i = 0; i < to.length; i++) {
        for (let tick = 0; tick < 3; tick++) {
          for (let j = i; j < toCycling.length; j++) {
            toCycling[j] = randomHackerChar(glyphs, frameRandom);
          }
          frames.push(
            textFrame(buildHackerDisplay(toGraphemes, i, toCycling, glyphs, frameRandom), 40),
          );
        }

        locked = i + 1;
        frames.push(
          textFrame(buildHackerDisplay(toGraphemes, locked, toCycling, glyphs, frameRandom), 30),
        );
      }

      return frames;
    },
  };
}

export const hackerEffect = createHackerEffect();
