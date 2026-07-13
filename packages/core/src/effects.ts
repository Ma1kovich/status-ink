import { binaryEffect, createBinaryEffect } from './effects/binary';
import { brailleEffect, createBrailleEffect } from './effects/braille';
import { createDecodeEffect, decodeEffect } from './effects/decode';
import { createDnaEffect, dnaEffect } from './effects/dna';
import { createGlitchEffect, glitchEffect } from './effects/glitch';
import { createHackerEffect, hackerEffect } from './effects/hacker';
import { createInkEffect, inkEffect } from './effects/ink';
import { createMorphEffect, morphEffect } from './effects/morph';
import { createMorseEffect, morseEffect } from './effects/morse';
import { createRedactedEffect, redactedEffect } from './effects/redacted';
import { createShuffleEffect, shuffleEffect } from './effects/shuffle';
import { createSpotlightEffect, spotlightEffect } from './effects/spotlight';
import { createTypewriterEffect, typewriterEffect } from './effects/typewriter';
import { createWipeEffect, wipeEffect } from './effects/wipe';
import type { RandomSource } from './random';
import type { TextEffect } from './types';

export {
  binaryEffect,
  brailleEffect,
  createBinaryEffect,
  createDecodeEffect,
  createDnaEffect,
  createGlitchEffect,
  createHackerEffect,
  decodeEffect,
  dnaEffect,
  glitchEffect,
  hackerEffect,
  inkEffect,
  morphEffect,
  morseEffect,
  redactedEffect,
  shuffleEffect,
  spotlightEffect,
  typewriterEffect,
  wipeEffect,
};

export type { GlyphEffectOptions } from './effects/glyph-pool';

export function createBuiltInEffects(random?: RandomSource): readonly TextEffect[] {
  const glyphOptions = random ? { random } : undefined;

  return [
    createBinaryEffect(glyphOptions),
    createBrailleEffect(random),
    createDecodeEffect(glyphOptions),
    createDnaEffect(glyphOptions),
    createGlitchEffect(glyphOptions),
    createHackerEffect(glyphOptions),
    createMorphEffect(),
    createMorseEffect(),
    createRedactedEffect(random),
    createShuffleEffect(random),
    createTypewriterEffect(),
    createInkEffect(random),
    createSpotlightEffect(),
    createWipeEffect(),
  ];
}

export const effects: readonly TextEffect[] = [
  binaryEffect,
  brailleEffect,
  decodeEffect,
  dnaEffect,
  glitchEffect,
  hackerEffect,
  morphEffect,
  morseEffect,
  redactedEffect,
  shuffleEffect,
  typewriterEffect,
  inkEffect,
  spotlightEffect,
  wipeEffect,
];
