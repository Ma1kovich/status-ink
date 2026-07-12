import type { TextEffect, TextFrame } from '../types';
import {
  textEffectInputToArray,
  textEffectInputToString,
  isWhitespaceGrapheme,
  textFrame,
} from './utils';

const PLACEHOLDER = '·';
const FRAME_DURATION_MS = 60;

function spotlightDisplay(graphemes: readonly string[], focus: number): string {
  let result = '';

  for (let index = 0; index < graphemes.length; index++) {
    const grapheme = graphemes[index] ?? '';

    if (isWhitespaceGrapheme(grapheme)) {
      result += grapheme;
    } else if (index === focus) {
      result += `‹${grapheme}›`;
    } else {
      result += PLACEHOLDER;
    }
  }

  return result;
}

function scan(graphemes: readonly string[], reverse = false): TextFrame[] {
  const indices = graphemes
    .map((grapheme, index) => ({ grapheme, index }))
    .filter(({ grapheme }) => !isWhitespaceGrapheme(grapheme))
    .map(({ index }) => index);

  if (reverse) {
    indices.reverse();
  }

  return indices.map((index) => textFrame(spotlightDisplay(graphemes, index), FRAME_DURATION_MS));
}

export function createSpotlightEffect(): TextEffect {
  return {
    enter(text) {
      const graphemes = textEffectInputToArray(text);
      return [...scan(graphemes), textFrame(textEffectInputToString(text), FRAME_DURATION_MS)];
    },

    transition(from, to) {
      const fromGraphemes = textEffectInputToArray(from);
      const toGraphemes = textEffectInputToArray(to);

      return [
        ...scan(fromGraphemes, true),
        ...scan(toGraphemes),
        textFrame(textEffectInputToString(to), FRAME_DURATION_MS),
      ];
    },
  };
}

export const spotlightEffect = createSpotlightEffect();
