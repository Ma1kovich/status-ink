import { describe, expect, it } from 'vitest';

import { createSeededRandom } from '../src/index';

describe('createSeededRandom', () => {
  it('repeats the same sequence for the same seed', () => {
    const firstRandom = createSeededRandom('repeatable');
    const secondRandom = createSeededRandom('repeatable');

    const firstSequence = Array.from({ length: 8 }, () => firstRandom());
    const secondSequence = Array.from({ length: 8 }, () => secondRandom());

    expect(secondSequence).toEqual(firstSequence);
  });

  it('varies the sequence for different seeds', () => {
    const firstRandom = createSeededRandom('first');
    const secondRandom = createSeededRandom('second');

    const firstSequence = Array.from({ length: 8 }, () => firstRandom());
    const secondSequence = Array.from({ length: 8 }, () => secondRandom());

    expect(secondSequence).not.toEqual(firstSequence);
  });

  it('varies the sequence for different astral unicode seeds', () => {
    const firstRandom = createSeededRandom('😀');
    const secondRandom = createSeededRandom('😁');

    const firstSequence = Array.from({ length: 8 }, () => firstRandom());
    const secondSequence = Array.from({ length: 8 }, () => secondRandom());

    expect(secondSequence).not.toEqual(firstSequence);
  });

  it('returns values greater than or equal to 0 and less than 1', () => {
    const random = createSeededRandom('range');
    const values = Array.from({ length: 100 }, () => random());

    for (const value of values) {
      expect(Number.isFinite(value)).toBe(true);
      expect(value).toBeGreaterThanOrEqual(0);
      expect(value).toBeLessThan(1);
    }
  });
});
