export type RandomSource = () => number;

export function createSeededRandom(seed: string): RandomSource {
  let state = hashString(seed);

  return () => {
    state = (state + 0x6d2b79f5) | 0;

    let value = state;
    value = Math.imul(value ^ (value >>> 15), value | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);

    return ((value ^ (value >>> 14)) >>> 0) / 0x100000000;
  };
}

export function readRandom(random: RandomSource): number {
  const value = random();

  if (!Number.isFinite(value) || value < 0 || value >= 1) {
    throw new Error(
      'random must return a finite number greater than or equal to 0 and less than 1.',
    );
  }

  return value;
}

export function randomIndex(length: number, random: RandomSource): number {
  return Math.floor(readRandom(random) * length);
}

function hashString(str: string): number {
  let hash = 0x811c9dc5;

  for (const ch of str) {
    hash ^= ch.codePointAt(0) ?? 0;
    hash = Math.imul(hash, 0x01000193);
  }

  return hash | 0;
}
