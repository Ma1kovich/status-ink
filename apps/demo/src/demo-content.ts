import {
  binaryEffect,
  brailleEffect,
  decodeEffect,
  dnaEffect,
  glitchEffect,
  hackerEffect,
  inkEffect,
  morphEffect,
  morseEffect,
  redactedEffect,
  shuffleEffect,
  spotlightEffect,
  typewriterEffect,
  wipeEffect,
  type TextEffect,
} from '@status-ink/core';

import { convergeEffect } from './custom-effect';

export interface EffectExample {
  description: string;
  effect: TextEffect;
  name: string;
}

export const defaultEffect: EffectExample = {
  description: 'Decodes blocky glyphs into readable text.',
  effect: decodeEffect,
  name: 'decode',
};

export const effectExamples: readonly EffectExample[] = [
  {
    description: 'Streams binary digits into resolved text.',
    effect: binaryEffect,
    name: 'binary',
  },
  { description: 'Fills text from tactile dot patterns.', effect: brailleEffect, name: 'braille' },
  defaultEffect,
  { description: 'Builds statuses from genetic code characters.', effect: dnaEffect, name: 'dna' },
  {
    description: 'Adds short digital interference while changing statuses.',
    effect: glitchEffect,
    name: 'glitch',
  },
  {
    description: 'Cycles terminal-style symbols before settling.',
    effect: hackerEffect,
    name: 'hacker',
  },
  { description: 'Morphs shared positions between statuses.', effect: morphEffect, name: 'morph' },
  {
    description: 'Uses Morse-like pulses before revealing text.',
    effect: morseEffect,
    name: 'morse',
  },
  {
    description: 'Reveals statuses from redacted blocks.',
    effect: redactedEffect,
    name: 'redacted',
  },
  {
    description: 'Shuffles visible characters into order.',
    effect: shuffleEffect,
    name: 'shuffle',
  },
  {
    description: 'Types statuses grapheme by grapheme.',
    effect: typewriterEffect,
    name: 'typewriter',
  },
  { description: 'Blooms ink spots into readable text.', effect: inkEffect, name: 'ink' },
  {
    description: 'Scans each visible character with a focus marker.',
    effect: spotlightEffect,
    name: 'spotlight',
  },
  {
    description: 'Sweeps a visible boundary between statuses.',
    effect: wipeEffect,
    name: 'wipe',
  },
];

export const customEffectExample: EffectExample = {
  description: 'Resolves text inward from both edges.',
  effect: convergeEffect,
  name: 'custom',
};

export const labEffectExamples: readonly EffectExample[] = [...effectExamples, customEffectExample];

export const statusChoices = [
  'Queued',
  'Fetching context',
  'Generating answer',
  'Checking output',
  'Ready',
] as const;

export const defaultStatuses = [
  'Preparing workspace',
  'Indexing project files',
  'Generating preview',
  'Checking output',
] as const;

export const codeExamples = {
  react: `import { StatusInk } from '@status-ink/react';
import '@status-ink/react/style.css';

export function Progress() {
  return <StatusInk status="Generating answer" ariaLive="polite" />;
}`,
  vue: `<script setup lang="ts">
import { ref } from 'vue';
import { StatusInk } from '@status-ink/vue';
import '@status-ink/vue/style.css';

const status = ref('Generating answer');
</script>

<template>
  <StatusInk :status="status" aria-live="polite" />
</template>`,
  svelte: `<script lang="ts">
  import { StatusInk } from '@status-ink/svelte';
  import '@status-ink/svelte/style.css';

  let status = $state('Generating answer');
</script>

<StatusInk {status} aria-live="polite" />`,
  typescript: `import { startStatusTransition } from '@status-ink/core';

const ink = startStatusTransition({ status: 'Queued' });
const unsubscribe = ink.subscribe((display) => render(display));
ink.update('Generating answer');

unsubscribe();
ink.stop();`,
} as const;

export type Integration = keyof typeof codeExamples;
