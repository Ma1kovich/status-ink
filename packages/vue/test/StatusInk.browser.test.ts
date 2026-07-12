// @vitest-environment jsdom

import type { TextEffect } from '@status-ink/core';
import { createApp, nextTick } from 'vue';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { StatusInk } from '../src/index';

describe('Vue StatusInk', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('announces a controlled enter only after the completed status is published', async () => {
    vi.useFakeTimers();
    const effect: TextEffect = {
      enter(status) {
        return [
          { display: status.slice(0, 4), durationMs: 10 },
          { display: status.slice(0, status.length), durationMs: 0 },
        ];
      },
      transition(_from, to) {
        return [{ display: to.slice(0, to.length), durationMs: 0 }];
      },
    };
    const target = document.createElement('div');
    const app = createApp(StatusInk, {
      ariaLive: 'polite',
      effects: [effect],
      initial: 'enter',
      shimmer: false,
      status: 'Loading',
    });

    app.mount(target);
    await nextTick();

    expect(target.querySelector('[role="status"]')?.textContent).toBe('');

    await vi.advanceTimersByTimeAsync(10);
    await nextTick();

    expect(target.querySelector('[role="status"]')?.textContent).toBe('Loading');
    app.unmount();
  });
});
