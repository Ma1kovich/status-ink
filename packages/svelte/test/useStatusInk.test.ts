// @vitest-environment jsdom

import type { TextEffect } from '@status-ink/core';
import { flushSync, mount, unmount } from 'svelte';
import { afterEach, describe, expect, it, vi } from 'vitest';

import UseStatusInkProbe from './UseStatusInkProbe.svelte';
import AutonomousStatusInkProbe from './AutonomousStatusInkProbe.svelte';

function stubReducedMotionPreference(matches: boolean): {
  activeListeners(): number;
  dispatch(matches: boolean): void;
} {
  let currentMatches = matches;
  const listeners = new Set<EventListenerOrEventListenerObject>();
  const media = {
    addEventListener(type: string, listener: EventListenerOrEventListenerObject | null) {
      if (type === 'change' && listener) listeners.add(listener);
    },
    addListener() {},
    dispatchEvent() {
      return true;
    },
    get matches() {
      return currentMatches;
    },
    media: '(prefers-reduced-motion: reduce)',
    onchange: null,
    removeEventListener(type: string, listener: EventListenerOrEventListenerObject | null) {
      if (type === 'change' && listener) listeners.delete(listener);
    },
    removeListener() {},
  } as MediaQueryList;

  vi.stubGlobal(
    'matchMedia',
    vi.fn(() => media),
  );
  return {
    activeListeners: () => listeners.size,
    dispatch(nextMatches) {
      currentMatches = nextMatches;
      const event = { matches: nextMatches } as MediaQueryListEvent;
      for (const listener of listeners) {
        if (typeof listener === 'function') {
          listener(event);
        } else {
          listener.handleEvent(event);
        }
      }
    },
  };
}

function createSimpleEffect(): TextEffect {
  return {
    enter(status) {
      return [{ display: `enter:${status.slice(0, status.length)}`, durationMs: 0 }];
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

describe('useStatusInk', () => {
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it('publishes controlled status changes through a rune getter', async () => {
    vi.useFakeTimers();
    const target = document.createElement('div');
    const probe = mount(UseStatusInkProbe, {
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

  it('uses auto reduced motion before starting animation and removes its listener', async () => {
    vi.useFakeTimers();
    const preference = stubReducedMotionPreference(true);
    const enter = vi.fn<TextEffect['enter']>(() => [{ display: 'animated', durationMs: 0 }]);
    const effect: TextEffect = {
      enter,
      transition: vi.fn(() => [{ display: 'animated', durationMs: 0 }]),
    };
    const target = document.createElement('div');
    const probe = mount(AutonomousStatusInkProbe, { props: { effect }, target });

    flushSync();

    expect(probe.reducedMotion()).toBe(true);
    expect(target.textContent).toBe('One');
    expect(enter).not.toHaveBeenCalled();
    expect(preference.activeListeners()).toBe(1);

    await unmount(probe);
    expect(preference.activeListeners()).toBe(0);
  });

  it('follows OS reduced-motion changes until disposal', async () => {
    const preference = stubReducedMotionPreference(false);
    const target = document.createElement('div');
    const probe = mount(AutonomousStatusInkProbe, {
      props: { effect: createSimpleEffect() },
      target,
    });

    flushSync();
    expect(probe.reducedMotion()).toBe(false);

    flushSync(() => preference.dispatch(true));
    expect(probe.reducedMotion()).toBe(true);

    await unmount(probe);
    expect(preference.activeListeners()).toBe(0);

    preference.dispatch(false);
    expect(probe.reducedMotion()).toBe(true);
  });

  it('exposes done and stops future autonomous display updates', async () => {
    vi.useFakeTimers();
    const target = document.createElement('div');
    const probe = mount(AutonomousStatusInkProbe, {
      props: { effect: createSimpleEffect() },
      target,
    });

    flushSync();
    expect(probe.done()).toBeInstanceOf(Promise);
    expect(target.textContent).toBe('enter:One');

    probe.stop();
    await vi.advanceTimersByTimeAsync(1);
    flushSync();

    expect(target.textContent).toBe('enter:One');
    await unmount(probe);
  });
});
