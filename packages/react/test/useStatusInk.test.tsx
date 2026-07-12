// @vitest-environment jsdom

import type { TextEffect } from '@status-ink/core';
import React, { useEffect } from 'react';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { StatusInk, useStatusInk } from '../src/index';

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

function render(root: Root, element: React.ReactNode): void {
  act(() => {
    root.render(element);
  });
}

type MediaQueryChangeListener = (event: MediaQueryListEvent) => void;

function stubReducedMotionPreference(matches: boolean): {
  activeListeners(): number;
  dispatch(matches: boolean): void;
} {
  let currentMatches = matches;
  const listeners = new Set<MediaQueryChangeListener>();
  const media = {
    addEventListener(type: string, listener: EventListenerOrEventListenerObject | null) {
      if (type === 'change' && typeof listener === 'function') {
        listeners.add(listener as MediaQueryChangeListener);
      }
    },
    addListener(listener: MediaQueryChangeListener | null) {
      if (listener) {
        listeners.add(listener);
      }
    },
    dispatchEvent() {
      return true;
    },
    get matches() {
      return currentMatches;
    },
    media: '(prefers-reduced-motion: reduce)',
    onchange: null,
    removeEventListener(type: string, listener: EventListenerOrEventListenerObject | null) {
      if (type === 'change' && typeof listener === 'function') {
        listeners.delete(listener as MediaQueryChangeListener);
      }
    },
    removeListener(listener: MediaQueryChangeListener | null) {
      if (listener) {
        listeners.delete(listener);
      }
    },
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
        listener(event);
      }
    },
  };
}

describe('React Status Ink', () => {
  let container: HTMLDivElement;
  let root: Root;

  beforeEach(() => {
    (
      globalThis as typeof globalThis & { IS_REACT_ACT_ENVIRONMENT?: boolean }
    ).IS_REACT_ACT_ENVIRONMENT = true;
    vi.useFakeTimers();
    container = document.createElement('div');
    document.body.append(container);
    root = createRoot(container);
  });

  afterEach(() => {
    act(() => {
      root.unmount();
    });
    container.remove();
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it('animates controlled prop updates through rendered output', () => {
    const effect = createSimpleEffect();

    render(root, <StatusInk effects={[effect]} shimmer={false} status="Thinking" />);

    expect(container.textContent).toBe('Thinking');

    render(root, <StatusInk effects={[effect]} shimmer={false} status="Working" />);

    expect(container.textContent).toBe('transition:Thinking->Working');
  });

  it('announces a controlled enter only after the completed status is published', async () => {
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

    render(
      root,
      <StatusInk
        ariaLive="polite"
        effects={[effect]}
        initial="enter"
        shimmer={false}
        status="Loading"
      />,
    );

    expect(container.querySelector('[role="status"]')?.textContent).toBe('');

    await act(async () => {
      await vi.advanceTimersByTimeAsync(10);
    });

    expect(container.querySelector('[role="status"]')?.textContent).toBe('Loading');
  });

  it('continues running after React StrictMode replays effects', () => {
    const effect = createSimpleEffect();

    render(
      root,
      <React.StrictMode>
        <StatusInk effects={[effect]} shimmer={false} status="Thinking" />
      </React.StrictMode>,
    );

    render(
      root,
      <React.StrictMode>
        <StatusInk effects={[effect]} shimmer={false} status="Working" />
      </React.StrictMode>,
    );

    expect(container.textContent).toBe('transition:Thinking->Working');
  });

  it('stops controlled updates after unmount', () => {
    render(root, <StatusInk effects={[createSimpleEffect()]} shimmer={false} status="Thinking" />);

    act(() => {
      root.unmount();
    });

    expect(container.textContent).toBe('');
  });

  it('exposes hook text, reduced-motion, stop, and done values', async () => {
    const snapshots: Array<{
      done: Promise<void>;
      reducedMotion: boolean;
      stop: (reason?: unknown) => void;
      text: string;
    }> = [];

    function Probe() {
      const state = useStatusInk({
        effects: [createSimpleEffect()],
        holdMs: 1,
        order: 'provided',
        reducedMotion: true,
        statuses: ['One', 'Two'],
      });

      useEffect(() => {
        snapshots.push(state);
      });

      return <span>{state.text}</span>;
    }

    render(root, <Probe />);

    expect(container.textContent).toBe('One');
    expect(snapshots.at(-1)?.reducedMotion).toBe(true);
    expect(typeof snapshots.at(-1)?.stop).toBe('function');
    expect(snapshots.at(-1)?.done).toBeInstanceOf(Promise);
    expect(snapshots.at(-1)?.done).not.toBe(snapshots.at(0)?.done);

    snapshots.at(-1)?.stop();
    await act(async () => {
      await vi.advanceTimersByTimeAsync(1);
    });

    expect(container.textContent).toBe('One');
  });

  it('uses the OS reduced-motion preference before starting auto-mode animation', () => {
    stubReducedMotionPreference(true);
    const effect = {
      enter: vi.fn<TextEffect['enter']>((status) => [
        { display: `enter:${status.slice(0, status.length)}`, durationMs: 0 },
      ]),
      transition: vi.fn<TextEffect['transition']>((from, to) => [
        {
          display: `transition:${from.slice(0, from.length)}->${to.slice(0, to.length)}`,
          durationMs: 0,
        },
      ]),
    };

    render(
      root,
      <StatusInk
        effects={[effect]}
        holdMs={1}
        order="provided"
        shimmer={false}
        statuses={['One', 'Two']}
      />,
    );

    expect(container.textContent).toBe('One');
    expect(effect.enter).not.toHaveBeenCalled();
  });

  it('follows OS reduced-motion changes and stops observing after unmount', () => {
    const preference = stubReducedMotionPreference(false);
    const snapshots: boolean[] = [];

    function Probe() {
      const state = useStatusInk({
        effects: [createSimpleEffect()],
        statuses: ['One', 'Two'],
      });

      useEffect(() => {
        snapshots.push(state.reducedMotion);
      }, [state.reducedMotion]);

      return <span>{state.text}</span>;
    }

    render(root, <Probe />);
    expect(snapshots.at(-1)).toBe(false);
    expect(preference.activeListeners()).toBe(1);

    act(() => preference.dispatch(true));
    expect(snapshots.at(-1)).toBe(true);

    act(() => root.unmount());
    expect(preference.activeListeners()).toBe(0);

    preference.dispatch(false);
    expect(snapshots.at(-1)).toBe(true);
  });

  it('restarts autonomous rendering from changed status options', async () => {
    const transitions: string[] = [];
    const effect: TextEffect = {
      enter(status) {
        return [{ display: `enter:${status.slice(0, status.length)}`, durationMs: 0 }];
      },
      transition(from, to) {
        transitions.push(`${from.slice(0, from.length)}->${to.slice(0, to.length)}`);
        return [
          {
            display: `transition:${from.slice(0, from.length)}->${to.slice(0, to.length)}`,
            durationMs: 0,
          },
        ];
      },
    };

    render(
      root,
      <StatusInk
        effects={[effect]}
        holdMs={10}
        order="provided"
        shimmer={false}
        statuses={['One', 'Two']}
      />,
    );

    expect(container.textContent).toBe('enter:One');

    render(
      root,
      <StatusInk
        effects={[effect]}
        holdMs={10}
        order="provided"
        shimmer={false}
        statuses={['Three', 'Four']}
      />,
    );

    expect(container.textContent).toBe('enter:Three');

    await act(async () => {
      await vi.advanceTimersByTimeAsync(10);
    });

    expect(container.textContent).toBe('transition:Three->Four');
    expect(transitions).toEqual(['Three->Four']);
  });
});
