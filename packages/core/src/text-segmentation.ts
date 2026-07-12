import GraphemerImport from 'graphemer';

import type { TextEffectInput } from './types';

const GraphemerConstructor =
  (GraphemerImport as unknown as { default?: typeof GraphemerImport }).default ?? GraphemerImport;
const fallbackSplitter = new GraphemerConstructor();

function segmentGraphemes(text: string): readonly string[] {
  const segments = segmentWithIntl(text);

  if (segments) {
    return segments;
  }

  return fallbackSplitter.splitGraphemes(text);
}

export function createTextEffectInput(value: string): TextEffectInput {
  const graphemes = segmentGraphemes(value);

  return {
    length: graphemes.length,
    at(index) {
      return graphemes.at(index);
    },
    slice(start, end) {
      return graphemes.slice(start, end).join('');
    },
  };
}

function segmentWithIntl(text: string): readonly string[] | undefined {
  if (typeof Intl.Segmenter !== 'function') {
    return undefined;
  }

  return Array.from(
    new Intl.Segmenter(undefined, { granularity: 'grapheme' }).segment(text),
    (part) => {
      return part.segment;
    },
  );
}
