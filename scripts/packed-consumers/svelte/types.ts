import {
  StatusInk,
  useStatusInk,
  type ReducedMotionPreference,
  type UseStatusInkOptions,
} from '@status-ink/svelte';

const preference: ReducedMotionPreference = 'auto';
const options: UseStatusInkOptions = { reducedMotion: preference, status: 'Loading' };

void StatusInk;
void useStatusInk;
void options;
