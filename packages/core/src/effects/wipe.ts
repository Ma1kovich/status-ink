import type { TextEffect, TextFrame } from '../types';
import {
  textEffectInputToArray,
  textEffectInputToString,
  isWhitespaceGrapheme,
  textFrame,
} from './utils';

const BOUNDARY = '█';
const PLACEHOLDER = '░';
const FRAME_DURATION_MS = 55;

function displayAt(graphemes: readonly string[], index: number): string {
  return graphemes[index] ?? PLACEHOLDER;
}

function boundaryAt(from: readonly string[], to: readonly string[], index: number): string {
  const fromGrapheme = displayAt(from, index);
  const toGrapheme = displayAt(to, index);

  if (isWhitespaceGrapheme(toGrapheme)) return toGrapheme;
  if (isWhitespaceGrapheme(fromGrapheme)) return fromGrapheme;
  return BOUNDARY;
}

function wipeFrames(from: readonly string[], to: readonly string[]): TextFrame[] {
  const frames: TextFrame[] = [];
  const length = Math.max(from.length, to.length);

  for (let step = 0; step < length; step++) {
    let display = '';

    for (let index = 0; index < length; index++) {
      if (index < step) {
        display += displayAt(to, index);
      } else if (index === step) {
        display += boundaryAt(from, to, index);
      } else {
        display += displayAt(from, index);
      }
    }

    frames.push(textFrame(display, FRAME_DURATION_MS));
  }

  return frames;
}

function concealedSource(target: readonly string[]): string[] {
  return target.map((grapheme) => (isWhitespaceGrapheme(grapheme) ? grapheme : PLACEHOLDER));
}

export function createWipeEffect(): TextEffect {
  return {
    enter(text) {
      const target = textEffectInputToArray(text);
      return [
        ...wipeFrames(concealedSource(target), target),
        textFrame(textEffectInputToString(text), FRAME_DURATION_MS),
      ];
    },

    transition(from, to) {
      return [
        ...wipeFrames(textEffectInputToArray(from), textEffectInputToArray(to)),
        textFrame(textEffectInputToString(to), FRAME_DURATION_MS),
      ];
    },
  };
}

export const wipeEffect = createWipeEffect();
