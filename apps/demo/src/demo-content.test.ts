import { createTextEffectInput } from '@status-ink/core';
import { describe, expect, it } from 'vitest';

import { codeExamples, customEffectExample, labEffectExamples } from './demo-content';

describe('custom lab effect', () => {
  it('is the last selectable effect example', () => {
    expect(labEffectExamples.at(-1)).toBe(customEffectExample);
  });

  it('resolves grapheme text inward from both edges', () => {
    const frames = customEffectExample.effect.enter(createTextEffectInput('Ready'));

    expect(frames.map((frame) => frame.display)).toEqual(['·····', 'R···y', 'Re·dy', 'Ready']);
    expect(frames.every((frame) => frame.durationMs === 70)).toBe(true);
  });

  it('reverses the previous status before converging on the next one', () => {
    const frames = customEffectExample.effect.transition(
      createTextEffectInput('Old'),
      createTextEffectInput('Ready'),
    );

    expect(frames.map((frame) => frame.display)).toEqual([
      'Old',
      'O·d',
      '···',
      'R···y',
      'Re·dy',
      'Ready',
    ]);
  });
});

describe('integration examples', () => {
  it('starts with React and labels the framework-free example as TypeScript', () => {
    expect(Object.keys(codeExamples)).toEqual(['react', 'vue', 'svelte', 'typescript']);
  });
});
