import { describe, expect, it } from 'vitest';

import {
  createBinaryEffect,
  createDecodeEffect,
  createDnaEffect,
  createGlitchEffect,
  createHackerEffect,
  createSeededRandom,
  createTextEffectInput,
  type GlyphEffectOptions,
  type TextEffect,
  type TextFrame,
} from '../../src/index';

interface GlyphEffectCase {
  name: string;
  create: (options?: GlyphEffectOptions) => TextEffect;
  defaultGlyphs: string;
  expectedEnter: readonly TextFrame[];
  expectedTransition: readonly TextFrame[];
}

function frame(display: string, durationMs: number): TextFrame {
  return { display, durationMs };
}

function repeatFrame(display: string, durationMs: number, count: number): TextFrame[] {
  return Array.from({ length: count }, () => frame(display, durationMs));
}

const glyphEffectCases: readonly GlyphEffectCase[] = [
  {
    name: 'binary',
    create: createBinaryEffect,
    defaultGlyphs: '01',
    expectedEnter: [frame('0', 80), ...repeatFrame('1', 80, 3), frame('Z', 70)],
    expectedTransition: [frame('0', 40), ...repeatFrame('1', 80, 4), frame('Z', 70)],
  },
  {
    name: 'decode',
    create: createDecodeEffect,
    defaultGlyphs: '░▒▓◆◇○●◈◊▪▫',
    expectedEnter: [frame('░', 80), frame('Z', 80)],
    expectedTransition: [frame('░', 340), frame('▓', 80), frame('Z', 80)],
  },
  {
    name: 'dna',
    create: createDnaEffect,
    defaultGlyphs: 'ACGT',
    expectedEnter: [
      ...['C', 'G', 'C', 'T', 'C', 'T', 'C', 'T'].map((display) => frame(display, 70)),
      frame('G', 55),
      frame('A', 55),
      frame('Z', 35),
    ],
    expectedTransition: [
      frame('A', 35),
      ...['A', 'C', 'A', 'G', 'A', 'G'].map((display) => frame(display, 70)),
      frame('T', 55),
      frame('G', 55),
      frame('Z', 35),
    ],
  },
  {
    name: 'glitch',
    create: createGlitchEffect,
    defaultGlyphs: '!@#$%^&*<>{}[]|/\\~`',
    expectedEnter: [frame('[', 100), frame('!', 40), frame(']', 40), frame('Z', 30)],
    expectedTransition: [frame('#', 185), frame('[', 40), frame('$', 40), frame('Z', 30)],
  },
  {
    name: 'hacker',
    create: createHackerEffect,
    defaultGlyphs: 'abcdefghijklmnopqrstuvwxyz',
    expectedEnter: [
      ...['s', 'c', 'w', 'x', 'n', 'l'].map((display) => frame(display, 50)),
      ...['t', 'y', 'j'].map((display) => frame(display, 40)),
      frame('Z', 30),
    ],
    expectedTransition: [
      frame('Y', 35),
      frame('b', 35),
      ...['t', 'e', 'j', 'x', 'l', 'x'].map((display) => frame(display, 50)),
      ...['v', 's', 'u'].map((display) => frame(display, 40)),
      frame('Z', 30),
    ],
  },
];

function enter(effect: TextEffect, text: string) {
  return effect.enter(createTextEffectInput(text));
}

function transition(effect: TextEffect, from: string, to: string) {
  return effect.transition(createTextEffectInput(from), createTextEffectInput(to));
}

function graphemes(text: string): string[] {
  const input = createTextEffectInput(text);
  return Array.from({ length: input.length }, (_, index) => input.at(index) ?? '');
}

describe('custom glyph pools', () => {
  it.each(glyphEffectCases)(
    '$name preserves its legacy default output',
    ({ create, expectedEnter, expectedTransition }) => {
      expect(enter(create(), 'Z')).toEqual(expectedEnter);
      expect(transition(create(), 'Y', 'Z')).toEqual(expectedTransition);
    },
  );

  it.each(glyphEffectCases)(
    '$name preserves its default pool with caller-provided randomness',
    ({ create, defaultGlyphs }) => {
      const defaultPool = graphemes(defaultGlyphs);

      expect(enter(create({ random: () => 0 }), 'X')[0]?.display).toBe(defaultPool[0]);
      expect(enter(create({ random: () => 0.999 }), 'X')[0]?.display).toBe(defaultPool.at(-1));
    },
  );

  it.each(glyphEffectCases)('$name uses a custom pool for enter and transition', ({ create }) => {
    const effect = create({ glyphs: '🟢', random: () => 0 });
    const enterFrames = enter(effect, 'XY');
    const transitionFrames = transition(effect, 'AB', 'XY');

    expect(enterFrames.some(({ display }) => display.includes('🟢'))).toBe(true);
    expect(transitionFrames.some(({ display }) => display.includes('🟢'))).toBe(true);
    expect(enterFrames.at(-1)?.display).toBe('XY');
    expect(transitionFrames.at(-1)?.display).toBe('XY');
  });

  it.each(glyphEffectCases)(
    '$name selects whole custom glyphs at random boundaries',
    ({ create }) => {
      const glyphs = 'e\u0301👍🏽';

      expect(enter(create({ glyphs, random: () => 0 }), 'X')[0]?.display).toBe('e\u0301');
      expect(enter(create({ glyphs, random: () => 0.999 }), 'X')[0]?.display).toBe('👍🏽');
    },
  );

  it.each(glyphEffectCases)('$name is repeatable with seeded custom randomness', ({ create }) => {
    const first = create({ glyphs: '🟢🟡🔴', random: createSeededRandom('custom-pool') });
    const second = create({ glyphs: '🟢🟡🔴', random: createSeededRandom('custom-pool') });

    expect(enter(first, 'Status')).toEqual(enter(second, 'Status'));
    expect(transition(first, 'Busy', 'Ready')).toEqual(transition(second, 'Busy', 'Ready'));
  });

  it.each(glyphEffectCases)('$name keeps custom glyphs whole', ({ create }) => {
    const pool = ['e\u0301', '👍🏽', '🇩🇪', '👩‍💻'];
    const poolSet = new Set(pool);
    const effect = create({ glyphs: pool.join(''), random: createSeededRandom('graphemes') });
    const frames = [...enter(effect, 'ABCD'), ...transition(effect, 'WXYZ', 'ABCD')];

    for (const frame of frames) {
      const displayGraphemes = graphemes(frame.display);

      expect(displayGraphemes).toHaveLength(4);

      for (const grapheme of displayGraphemes) {
        expect(poolSet.has(grapheme) || 'ABCDWXYZ'.includes(grapheme)).toBe(true);
      }
    }
  });

  it.each(glyphEffectCases)('$name rejects an empty custom pool', ({ create }) => {
    expect(() => create({ glyphs: '' })).toThrow('glyphs must contain at least one grapheme');
  });
});
