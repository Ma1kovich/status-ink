// @vitest-environment jsdom

import type { TextEffect } from '@status-ink/core';
import { flushSync, mount, unmount } from 'svelte';
import { afterEach, describe, expect, it, vi } from 'vitest';

import StatusInkProbe from './StatusInkProbe.svelte';
import StatusInkAnnouncementProbe from './StatusInkAnnouncementProbe.svelte';

function createSimpleEffect(): TextEffect {
  return {
    enter(status) {
      return [{ display: status.slice(0, status.length), durationMs: 0 }];
    },
    transition(from, to) {
      return [
        {
          display: `transition:${from.slice(0, from.length)}->${to.slice(0, to.length)}`,
          durationMs: 0,
        },
      ];
    },
  };
}

describe('Svelte StatusInk', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('animates controlled prop updates through rendered output', async () => {
    vi.useFakeTimers();
    const target = document.createElement('div');
    const probe = mount(StatusInkProbe, {
      props: { effect: createSimpleEffect() },
      target,
    });

    flushSync();
    expect(target.textContent).toBe('Thinking');

    flushSync(() => probe.updateStatus('Working'));
    await vi.advanceTimersByTimeAsync(0);
    flushSync();

    expect(target.textContent).toBe('transition:Thinking->Working');
    await unmount(probe);
  });

  it('announces a controlled enter only after the completed status is published', async () => {
    vi.useFakeTimers();
    const target = document.createElement('div');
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
    const probe = mount(StatusInkAnnouncementProbe, { props: { effect }, target });

    flushSync();
    expect(target.querySelector('[role="status"]')?.textContent).toBe('');

    await vi.advanceTimersByTimeAsync(10);
    flushSync();

    expect(target.querySelector('[role="status"]')?.textContent).toBe('Loading');
    await unmount(probe);
  });
});
