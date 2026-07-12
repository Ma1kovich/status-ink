import type { TextEffect, TextFrame } from '../types';
import { textFrame } from './utils';

export function createMorphEffect(): TextEffect {
  return {
    enter(text) {
      const frames: TextFrame[] = [];

      for (let i = 0; i <= text.length; i++) {
        frames.push(textFrame(text.slice(0, i), 60));
      }

      return frames;
    },

    transition(from, to) {
      const frames: TextFrame[] = [];
      const maxLen = Math.max(from.length, to.length);

      for (let step = 0; step <= maxLen; step++) {
        let result = '';

        for (let i = 0; i < maxLen; i++) {
          if (i < step) {
            result += to.at(i) ?? '';
          } else {
            result += from.at(i) ?? '';
          }
        }

        frames.push(textFrame(result, 60));
      }

      return frames;
    },
  };
}

export const morphEffect = createMorphEffect();
