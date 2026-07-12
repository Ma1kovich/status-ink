import { describe, expect, it, vi } from 'vitest';

import {
  binaryEffect,
  brailleEffect,
  decodeEffect,
  dnaEffect,
  effects,
  glitchEffect,
  hackerEffect,
  inkEffect,
  createTextEffectInput,
  createSeededRandom,
  morphEffect,
  morseEffect,
  redactedEffect,
  shuffleEffect,
  spotlightEffect,
  typewriterEffect,
  wipeEffect,
  type TextEffect,
  type TextFrame,
} from '../../src/index';
import { createBuiltInEffects } from '../../src/effects';

function expectTimedFrames(frames: readonly TextFrame[]): void {
  expect(frames.length).toBeGreaterThan(0);
  expect(frames.some((frame) => frame.durationMs > 0)).toBe(true);

  for (const frame of frames) {
    expect(typeof frame.display).toBe('string');
    expect(Number.isFinite(frame.durationMs)).toBe(true);
    expect(frame.durationMs).toBeGreaterThanOrEqual(0);
  }
}

function hasLoneSurrogate(text: string): boolean {
  for (let i = 0; i < text.length; i++) {
    const code = text.charCodeAt(i);

    if (code >= 0xd800 && code <= 0xdbff) {
      const next = text.charCodeAt(i + 1);
      if (!(next >= 0xdc00 && next <= 0xdfff)) {
        return true;
      }
      i++;
      continue;
    }

    if (code >= 0xdc00 && code <= 0xdfff) {
      return true;
    }
  }

  return false;
}

function expectWholeGraphemeFrames(
  frames: readonly TextFrame[],
  text: string,
  partials: readonly string[],
  effectName: string,
): void {
  for (const frame of frames) {
    expect(hasLoneSurrogate(frame.display), effectName).toBe(false);

    for (const partial of partials) {
      if (!frame.display.includes(text)) {
        expect(frame.display, effectName).not.toContain(partial);
      }
    }
  }
}

const graphemeRegressionCases = [
  {
    label: 'combining accent',
    text: 'Mark Z\u0301',
    partials: ['Mark Z'],
  },
  {
    label: 'emoji modifier',
    text: 'Done \u{1F44D}\u{1F3FD}',
    partials: ['Done \u{1F44D}'],
  },
  {
    label: 'emoji variation selector',
    text: 'Warn \u26A0\uFE0F',
    partials: ['Warn \u26A0'],
  },
  {
    label: 'regional flag',
    text: 'Deploy \u{1F1E9}\u{1F1EA}',
    partials: ['Deploy \u{1F1E9}'],
  },
  {
    label: 'zero-width-joiner sequence',
    text: 'Code \u{1F469}\u200D\u{1F4BB}',
    partials: ['Code \u{1F469}', 'Code \u{1F469}\u200D'],
  },
];

const builtInEffectCases = [
  { name: 'binary', effect: binaryEffect },
  { name: 'braille', effect: brailleEffect },
  { name: 'decode', effect: decodeEffect },
  { name: 'dna', effect: dnaEffect },
  { name: 'glitch', effect: glitchEffect },
  { name: 'hacker', effect: hackerEffect },
  { name: 'morph', effect: morphEffect },
  { name: 'morse', effect: morseEffect },
  { name: 'redacted', effect: redactedEffect },
  { name: 'shuffle', effect: shuffleEffect },
  { name: 'typewriter', effect: typewriterEffect },
  { name: 'ink', effect: inkEffect },
  { name: 'spotlight', effect: spotlightEffect },
  { name: 'wipe', effect: wipeEffect },
] as const;

const BINARY_EFFECT_INDEX = 0;
const DECODE_EFFECT_INDEX = 2;
const INK_EFFECT_INDEX = effects.indexOf(inkEffect);

function effectAt(effectList: readonly TextEffect[], index: number): TextEffect {
  const effect = effectList[index];

  if (!effect) {
    throw new Error(`Missing built-in effect at index ${index}.`);
  }

  return effect;
}

function enter(effect: TextEffect, text: string): readonly TextFrame[] {
  return effect.enter(createTextEffectInput(text));
}

function transition(effect: TextEffect, from: string, to: string): readonly TextFrame[] {
  return effect.transition(createTextEffectInput(from), createTextEffectInput(to));
}

describe('built-in effects', () => {
  it('exports named effects and the ordered effect list', () => {
    expect(effects).toEqual(builtInEffectCases.map(({ effect }) => effect));
  });

  it.each(builtInEffectCases)(
    '$name enter returns timed frames ending at the target text',
    ({ effect }) => {
      const frames = enter(effect, 'Ready');

      expectTimedFrames(frames);
      expect(frames.at(-1)?.display).toBe('Ready');
    },
  );

  it.each(builtInEffectCases)(
    '$name transition returns timed frames ending at the target text',
    ({ effect }) => {
      const frames = transition(effect, 'Loading', 'Ready');

      expectTimedFrames(frames);
      expect(frames.at(-1)?.display).toBe('Ready');
    },
  );

  it('creates built-in effects with caller-provided randomness', () => {
    const lowBinaryEffect = effectAt(
      createBuiltInEffects(() => 0),
      BINARY_EFFECT_INDEX,
    );
    const highBinaryEffect = effectAt(
      createBuiltInEffects(() => 0.999),
      BINARY_EFFECT_INDEX,
    );

    expect(enter(lowBinaryEffect, 'AB')[0]?.display).toBe('00');
    expect(enter(highBinaryEffect, 'AB')[0]?.display).toBe('11');
  });

  it('creates built-in effects with repeatable seeded randomness', () => {
    const firstDecodeEffect = effectAt(
      createBuiltInEffects(createSeededRandom('effects')),
      DECODE_EFFECT_INDEX,
    );
    const secondDecodeEffect = effectAt(
      createBuiltInEffects(createSeededRandom('effects')),
      DECODE_EFFECT_INDEX,
    );
    const otherDecodeEffect = effectAt(
      createBuiltInEffects(createSeededRandom('other-effects')),
      DECODE_EFFECT_INDEX,
    );

    expect(enter(secondDecodeEffect, 'AB')).toEqual(enter(firstDecodeEffect, 'AB'));
    expect(enter(otherDecodeEffect, 'AB')).not.toEqual(enter(firstDecodeEffect, 'AB'));
  });

  it('passes caller-provided randomness to the ink effect', () => {
    const lowInkEffect = effectAt(
      createBuiltInEffects(() => 0),
      INK_EFFECT_INDEX,
    );
    const highInkEffect = effectAt(
      createBuiltInEffects(() => 0.999),
      INK_EFFECT_INDEX,
    );

    expect(enter(lowInkEffect, 'AB')[1]?.display).toBe('·•');
    expect(enter(highInkEffect, 'AB')[1]?.display).toBe('•·');
  });

  it('blooms ink spots into the target text', () => {
    const frames = enter(inkEffect, 'A B');

    expect(frames[0]?.display).toBe('· ·');
    expect(frames.some(({ display }) => display.includes('●'))).toBe(true);
    expect(frames.at(-1)?.display).toBe('A B');
  });

  it('absorbs the old text before blooming into the new text', () => {
    const ink = effectAt(
      createBuiltInEffects(() => 0),
      INK_EFFECT_INDEX,
    );

    expect(transition(ink, 'AB', 'CD').map(({ display }) => display)).toEqual([
      'A●',
      '●•',
      '•·',
      '··',
      '·•',
      '•●',
      '●D',
      'CD',
    ]);
  });

  it('scans one whole grapheme at a time with the spotlight effect', () => {
    expect(enter(spotlightEffect, 'A B').map(({ display }) => display)).toEqual([
      '‹A› ·',
      '· ‹B›',
      'A B',
    ]);
  });

  it('scans the old text out and the new text in with the spotlight effect', () => {
    expect(transition(spotlightEffect, 'AB', 'CD').map(({ display }) => display)).toEqual([
      '·‹B›',
      '‹A›·',
      '‹C›·',
      '·‹D›',
      'CD',
    ]);
  });

  it('wipes concealed positions into the target text', () => {
    expect(enter(wipeEffect, 'AB').map(({ display }) => display)).toEqual(['█░', 'A█', 'AB']);
  });

  it('wipes between values through a visible boundary', () => {
    expect(transition(wipeEffect, 'AB', 'XYZ').map(({ display }) => display)).toEqual([
      '█B░',
      'X█░',
      'XY█',
      'XYZ',
    ]);
  });

  it.each([
    { name: 'ink', effect: inkEffect },
    { name: 'spotlight', effect: spotlightEffect },
    { name: 'wipe', effect: wipeEffect },
  ])('$name preserves whitespace in intermediate frames', ({ effect }) => {
    expect(enter(effect, 'A B').every(({ display }) => display.includes(' '))).toBe(true);
  });

  it.each([
    { name: 'ink', effect: inkEffect },
    { name: 'spotlight', effect: spotlightEffect },
    { name: 'wipe', effect: wipeEffect },
  ])('$name handles empty text', ({ effect }) => {
    expect(enter(effect, '').map(({ display }) => display)).toEqual(['']);
    expect(transition(effect, '', '').map(({ display }) => display)).toEqual(['']);
    expect(transition(effect, 'Ready', '').at(-1)?.display).toBe('');
    expect(transition(effect, '', 'Ready').at(-1)?.display).toBe('Ready');
  });

  it('does not delay ink animation for whitespace-only text', () => {
    expect(enter(inkEffect, '   ')).toEqual([{ display: '   ', durationMs: 45 }]);
    expect(transition(inkEffect, '   ', '   ')).toEqual([{ display: '   ', durationMs: 45 }]);
  });

  it('keeps public singleton effects repeatable across calls', () => {
    expect(enter(binaryEffect, 'AB')).toEqual(enter(binaryEffect, 'AB'));
    expect(transition(redactedEffect, 'AB', 'CD')).toEqual(transition(redactedEffect, 'AB', 'CD'));
  });

  it('does not read global Math.random for built-in effect frames', () => {
    const randomSpy = vi.spyOn(Math, 'random').mockImplementation(() => {
      throw new Error('Math.random should not be called by built-in effects');
    });

    try {
      for (const { effect } of builtInEffectCases) {
        expectTimedFrames(enter(effect, 'Ready'));
        expectTimedFrames(transition(effect, 'Loading', 'Ready'));
      }
    } finally {
      randomSpy.mockRestore();
    }
  });

  it('models user-visible characters for custom effects', () => {
    const text = createTextEffectInput('Cafe\u0301 \u{1F44D}\u{1F3FD}');

    expect('value' in text).toBe(false);
    expect(text.length).toBe(6);
    expect(text.at(3)).toBe('e\u0301');
    expect(text.at(5)).toBe('\u{1F44D}\u{1F3FD}');
    expect(text.slice()).toBe('Cafe\u0301 \u{1F44D}\u{1F3FD}');
    expect(text.slice(0, 4)).toBe('Cafe\u0301');
  });

  it.each(graphemeRegressionCases)(
    'lets custom effects reveal user-visible characters without splitting: $label',
    ({ text, partials }) => {
      function reveal(input: Parameters<TextEffect['enter']>[0]): readonly TextFrame[] {
        return Array.from({ length: input.length + 1 }, (_, index) => ({
          display: input.slice(0, index),
          durationMs: 60,
        }));
      }

      const revealEffect: TextEffect = {
        enter(textInput) {
          return reveal(textInput);
        },
        transition(_from, to) {
          return reveal(to);
        },
      };

      const frames = revealEffect.enter(createTextEffectInput(text));

      expect(frames.at(-1)?.display).toBe(text);
      expectWholeGraphemeFrames(frames, text, partials, 'custom reveal');
    },
  );

  it('typewriter enter reveals combining marks with their base character', () => {
    const frames = enter(typewriterEffect, 'Cafe\u0301');

    expect(frames.map((frame) => frame.display)).not.toContain('Cafe');
    expect(frames.at(-1)?.display).toBe('Cafe\u0301');
  });

  it('morph transition reveals combining marks with their base character', () => {
    const frames = transition(morphEffect, 'Busy', 'Cafe\u0301');

    expect(frames.map((frame) => frame.display)).not.toContain('Cafe');
    expect(frames.at(-1)?.display).toBe('Cafe\u0301');
  });

  it.each(graphemeRegressionCases)(
    'built-in effects preserve whole graphemes during enter: $label',
    ({ text, partials }) => {
      for (const { effect, name } of builtInEffectCases) {
        expectWholeGraphemeFrames(enter(effect, text), text, partials, name);
      }
    },
  );

  it.each(graphemeRegressionCases)(
    'built-in effects preserve whole graphemes during transitions: $label',
    ({ text, partials }) => {
      for (const { effect, name } of builtInEffectCases) {
        expectWholeGraphemeFrames(transition(effect, text, text), text, partials, name);
      }
    },
  );

  it.each(graphemeRegressionCases)(
    'built-in effects preserve whole graphemes during mixed transitions: $label',
    ({ text, partials }) => {
      for (const { effect, name } of builtInEffectCases) {
        expectWholeGraphemeFrames(transition(effect, 'ASCII', text), text, partials, name);
        expectWholeGraphemeFrames(transition(effect, text, 'ASCII'), text, partials, name);
      }
    },
  );

  it.each([
    { label: '1', random: () => 1 },
    { label: 'negative', random: () => -0.1 },
    { label: 'NaN', random: () => Number.NaN },
  ])('rejects invalid built-in effect randomness: $label', ({ random }) => {
    const binary = effectAt(createBuiltInEffects(random), BINARY_EFFECT_INDEX);

    expect(() => enter(binary, 'AB')).toThrow('random must return');
  });
});
