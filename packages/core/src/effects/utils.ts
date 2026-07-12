import { createSeededRandom, randomIndex, type RandomSource } from '../random';
import type { TextEffectInput, TextFrame } from '../types';

export function textFrame(display: string, durationMs: number): TextFrame {
  return { display, durationMs };
}

export function holdLastFrame(frames: TextFrame[], durationMs: number): void {
  const lastFrame = frames.at(-1);

  if (lastFrame) {
    lastFrame.durationMs += durationMs;
  }
}

export function randomFrom(chars: string, random: RandomSource): string {
  return chars[randomIndex(chars.length, random)] ?? '';
}

export function filledBooleans(length: number, value: boolean): boolean[] {
  return Array.from({ length }, () => value);
}

export function textEffectInputToArray(text: TextEffectInput): string[] {
  return Array.from({ length: text.length }, (_, index) => text.at(index) ?? '');
}

export function textEffectInputToString(text: TextEffectInput): string {
  return text.slice(0, text.length);
}

export function isWhitespaceGrapheme(grapheme: string): boolean {
  return /^\s+$/u.test(grapheme);
}

export function shuffleArrayInPlace<T>(items: T[], random: RandomSource): void {
  for (let i = items.length - 1; i > 0; i--) {
    const j = randomIndex(i + 1, random);
    [items[i], items[j]] = [items[j] as T, items[i] as T];
  }
}

export function shuffledIndices(length: number, random: RandomSource): number[] {
  const indices = Array.from({ length }, (_, i) => i);
  shuffleArrayInPlace(indices, random);
  return indices;
}

export function resolveEffectRandom(
  random: RandomSource | undefined,
  effectName: string,
  methodName: string,
  ...texts: readonly string[]
): RandomSource {
  return random ?? createSeededRandom(JSON.stringify([effectName, methodName, ...texts]));
}
