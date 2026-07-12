import type { RandomSource } from '../random';
import type { TextEffect, TextEffectInput, TextFrame } from '../types';
import {
  textEffectInputToArray,
  textEffectInputToString,
  isWhitespaceGrapheme,
  resolveEffectRandom,
  shuffledIndices,
  textFrame,
} from './utils';

const INK_STAGES = ['·', '•', '●'] as const;
const FRAME_DURATION_MS = 45;
type InkDirection = 'absorb' | 'bloom';

function animatedIndices(graphemes: readonly string[], random: RandomSource): number[] {
  return shuffledIndices(graphemes.length, random).filter(
    (index) => !isWhitespaceGrapheme(graphemes[index] ?? ''),
  );
}

function inkDisplay(graphemes: readonly string[], stages: readonly number[]): string {
  let result = '';

  for (let index = 0; index < graphemes.length; index++) {
    const grapheme = graphemes[index] ?? '';
    const stage = stages[index] ?? 0;
    result += isWhitespaceGrapheme(grapheme) ? grapheme : (INK_STAGES[stage] ?? grapheme);
  }

  return result;
}

function animateInk(
  text: TextEffectInput,
  random: RandomSource,
  direction: InkDirection,
): TextFrame[] {
  const graphemes = textEffectInputToArray(text);
  const indices = animatedIndices(graphemes, random);

  if (indices.length === 0) {
    return direction === 'bloom'
      ? [textFrame(textEffectInputToString(text), FRAME_DURATION_MS)]
      : [];
  }

  const initialStage = direction === 'bloom' ? 0 : INK_STAGES.length;
  const stages: number[] = graphemes.map(() => initialStage);
  const frames =
    direction === 'bloom' ? [textFrame(inkDisplay(graphemes, stages), FRAME_DURATION_MS)] : [];

  for (let tick = 0; tick < indices.length + INK_STAGES.length - 1; tick++) {
    for (const [rank, index] of indices.entries()) {
      const progress = Math.min(Math.max(tick - rank + 1, 0), INK_STAGES.length);
      stages[index] = direction === 'bloom' ? progress : INK_STAGES.length - progress;
    }

    frames.push(textFrame(inkDisplay(graphemes, stages), FRAME_DURATION_MS));
  }

  return frames;
}

function joinInkAnimations(absorbed: TextFrame[], bloomed: TextFrame[]): TextFrame[] {
  const repeatedBoundary = absorbed.at(-1)?.display === bloomed[0]?.display;
  return repeatedBoundary ? [...absorbed, ...bloomed.slice(1)] : [...absorbed, ...bloomed];
}

export function createInkEffect(random?: RandomSource): TextEffect {
  return {
    enter(text) {
      const frameRandom = resolveEffectRandom(
        random,
        'ink',
        'enter',
        textEffectInputToString(text),
      );

      return animateInk(text, frameRandom, 'bloom');
    },

    transition(from, to) {
      const frameRandom = resolveEffectRandom(
        random,
        'ink',
        'transition',
        textEffectInputToString(from),
        textEffectInputToString(to),
      );

      return joinInkAnimations(
        animateInk(from, frameRandom, 'absorb'),
        animateInk(to, frameRandom, 'bloom'),
      );
    },
  };
}

export const inkEffect = createInkEffect();
