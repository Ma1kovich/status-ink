import type { RandomSource } from '../random';
import { randomIndex } from '../random';
import { createTextEffectInput } from '../text-segmentation';

export interface GlyphEffectOptions {
  /** Substitute glyphs, segmented as whole user-visible characters. */
  readonly glyphs?: string;
  /** Caller-owned random source for direct repeatability control. */
  readonly random?: RandomSource;
}

export function normalizeGlyphPool(
  glyphs: string | undefined,
  defaultGlyphs: string,
): readonly string[] {
  const input = createTextEffectInput(glyphs ?? defaultGlyphs);

  if (input.length === 0) {
    throw new Error('glyphs must contain at least one grapheme.');
  }

  return Array.from({ length: input.length }, (_, index) => input.at(index) ?? '');
}

export function randomGlyph(glyphs: readonly string[], random: RandomSource): string {
  return glyphs[randomIndex(glyphs.length, random)] ?? '';
}
