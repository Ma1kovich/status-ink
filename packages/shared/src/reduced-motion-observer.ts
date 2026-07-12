import type { ReducedMotionPreference } from './adapter-options';

export interface ReducedMotionObserver {
  readonly value: boolean;
  subscribe(update: (reducedMotion: boolean) => void): () => void;
}

export function createReducedMotionObserver(
  preference: ReducedMotionPreference | undefined,
): ReducedMotionObserver {
  if (preference !== undefined && preference !== 'auto') {
    return createFixedObserver(preference);
  }

  if (typeof globalThis.matchMedia !== 'function') {
    return createFixedObserver(false);
  }

  const media = globalThis.matchMedia('(prefers-reduced-motion: reduce)');

  return {
    get value() {
      return media.matches;
    },
    subscribe(update) {
      const listener = (event: MediaQueryListEvent): void => update(event.matches);

      update(media.matches);

      if (typeof media.addEventListener === 'function') {
        media.addEventListener('change', listener);
        return once(() => media.removeEventListener('change', listener));
      }

      media.addListener(listener);
      return once(() => media.removeListener(listener));
    },
  };
}

function createFixedObserver(value: boolean): ReducedMotionObserver {
  return {
    value,
    subscribe(update) {
      update(value);
      return () => undefined;
    },
  };
}

function once(cleanup: () => void): () => void {
  let active = true;

  return () => {
    if (!active) {
      return;
    }

    active = false;
    cleanup();
  };
}
