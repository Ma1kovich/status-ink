import type { TextEffect, TextEffectInput, TextFrame } from '@status-ink/core';

function convergeFrames(text: TextEffectInput): readonly TextFrame[] {
  return Array.from({ length: Math.ceil(text.length / 2) + 1 }, (_, step) => ({
    display:
      text.slice(0, step) +
      '·'.repeat(Math.max(0, text.length - step * 2)) +
      text.slice(Math.max(step, text.length - step)),
    durationMs: 70,
  }));
}

export const convergeEffect: TextEffect = {
  enter: convergeFrames,
  transition(from, to) {
    return [...convergeFrames(from)].reverse().concat(convergeFrames(to).slice(1));
  },
};
