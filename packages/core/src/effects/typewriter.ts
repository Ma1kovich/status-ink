import type { TextEffect, TextFrame } from '../types';
import { holdLastFrame, textFrame } from './utils';

export function createTypewriterEffect(): TextEffect {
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

      for (let i = from.length; i >= 0; i--) {
        frames.push(textFrame(from.slice(0, i), 35));
      }

      holdLastFrame(frames, 300);

      for (let i = 0; i <= to.length; i++) {
        frames.push(textFrame(to.slice(0, i), 60));
      }

      return frames;
    },
  };
}

export const typewriterEffect = createTypewriterEffect();
