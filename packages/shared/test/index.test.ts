import type { TextEffect } from '@status-ink/core';
import { afterEach, describe, expect, it, vi } from 'vitest';

import {
  createReducedMotionObserver,
  createRunnerReconciler,
  createStatusInkController,
  initialDisplayText,
  resolveRunnerTarget,
  type StatusInkAutonomousControllerOptions,
} from '../src/index';

interface MatchMediaStub {
  activeListeners: number;
  dispatch(matches: boolean): void;
}

type MediaQueryChangeListener = (event: MediaQueryListEvent) => void;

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

function createControllerSpy() {
  return {
    done: vi.fn(() => Promise.resolve()),
    restartAutonomous: vi.fn(),
    restartControlled: vi.fn(),
    stop: vi.fn(),
    updateControlledStatus: vi.fn(),
  };
}

const autonomousOptionChanges: ReadonlyArray<
  readonly [
    string,
    (options: StatusInkAutonomousControllerOptions) => StatusInkAutonomousControllerOptions,
  ]
> = [
  ['effects', (options) => ({ ...options, effects: [createSimpleEffect()] })],
  ['effectSwitchEvery', (options) => ({ ...options, effectSwitchEvery: 4 })],
  ['holdMs', (options) => ({ ...options, holdMs: 30 })],
  ['loop', (options) => ({ ...options, loop: false })],
  ['order', (options) => ({ ...options, order: 'seeded' })],
  ['random', (options) => ({ ...options, random: () => 0.75 })],
  ['reducedMotion', (options) => ({ ...options, reducedMotion: true })],
  ['seed', (options) => ({ ...options, seed: 'next' })],
  ['speed', (options) => ({ ...options, speed: 2 })],
  ['statuses', (options) => ({ ...options, statuses: ['Three', 'Four'] })],
];

function stubReducedMotionPreference(
  matches: boolean,
  listenerMode: 'modern' | 'legacy' = 'modern',
): MatchMediaStub {
  let currentMatches = matches;
  const listeners = new Set<MediaQueryChangeListener>();
  const media = {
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
    removeListener(listener: MediaQueryChangeListener | null) {
      if (listener) {
        listeners.delete(listener);
      }
    },
  } as unknown as MediaQueryList;

  if (listenerMode === 'modern') {
    Object.assign(media, {
      addEventListener(type: string, listener: EventListenerOrEventListenerObject | null) {
        if (type === 'change' && typeof listener === 'function') {
          listeners.add(listener as MediaQueryChangeListener);
        }
      },
      removeEventListener(type: string, listener: EventListenerOrEventListenerObject | null) {
        if (type === 'change' && typeof listener === 'function') {
          listeners.delete(listener as MediaQueryChangeListener);
        }
      },
    });
  }

  vi.stubGlobal(
    'matchMedia',
    vi.fn(() => media),
  );

  return {
    dispatch(nextMatches) {
      currentMatches = nextMatches;
      const event = { matches: nextMatches } as MediaQueryListEvent;
      for (const listener of listeners) {
        listener(event);
      }
    },
    get activeListeners() {
      return listeners.size;
    },
  };
}

describe('@status-ink/shared', () => {
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it('updates a controlled status without restarting equivalent runner options', () => {
    const controller = createControllerSpy();
    const reconciler = createRunnerReconciler(controller);
    const options = { reducedMotion: false };

    void reconciler.reconcile({ kind: 'controlled', options, status: 'Thinking' });
    void reconciler.reconcile({ kind: 'controlled', options, status: 'Working' });

    expect(controller.restartControlled).toHaveBeenCalledOnce();
    expect(controller.updateControlledStatus).toHaveBeenCalledWith('Working');
  });

  it('restarts runners when controlled options or mode change', () => {
    const controller = createControllerSpy();
    const reconciler = createRunnerReconciler(controller);

    void reconciler.reconcile({
      kind: 'controlled',
      options: { reducedMotion: false },
      status: 'Thinking',
    });
    void reconciler.reconcile({
      kind: 'controlled',
      options: { reducedMotion: false, speed: 2 },
      status: 'Working',
    });
    void reconciler.reconcile({
      kind: 'autonomous',
      options: { reducedMotion: false, statuses: ['One', 'Two'] },
    });

    expect(controller.restartControlled).toHaveBeenCalledTimes(2);
    expect(controller.restartControlled).toHaveBeenLastCalledWith('Working', {
      reducedMotion: false,
      speed: 2,
    });
    expect(controller.restartAutonomous).toHaveBeenCalledOnce();
    expect(controller.updateControlledStatus).not.toHaveBeenCalled();
  });

  it('does not restart autonomous runners for equivalent option values', () => {
    const controller = createControllerSpy();
    const reconciler = createRunnerReconciler(controller);
    const effect = createSimpleEffect();
    const target = () => ({
      kind: 'autonomous' as const,
      options: {
        effects: [effect],
        effectSwitchEvery: { min: 2, max: 3 },
        holdMs: { min: 10, max: 20 },
        order: 'provided' as const,
        reducedMotion: false,
        statuses: ['One', 'Two'],
      },
    });

    void reconciler.reconcile(target());
    void reconciler.reconcile(target());
    void reconciler.reconcile(target());

    expect(controller.restartAutonomous).toHaveBeenCalledOnce();
  });

  it.each(autonomousOptionChanges)(
    'restarts autonomous runners when %s changes',
    (_name, changeOptions) => {
      const controller = createControllerSpy();
      const reconciler = createRunnerReconciler(controller);
      const effect = createSimpleEffect();
      const random = () => 0.25;
      const options: StatusInkAutonomousControllerOptions = {
        effects: [effect],
        effectSwitchEvery: { min: 2, max: 3 },
        holdMs: { min: 10, max: 20 },
        loop: true,
        order: 'provided',
        random,
        reducedMotion: false,
        seed: 'initial',
        speed: 1,
        statuses: ['One', 'Two'],
      };

      void reconciler.reconcile({ kind: 'autonomous', options });
      void reconciler.reconcile({
        kind: 'autonomous',
        options: changeOptions(options),
      });

      expect(controller.restartAutonomous).toHaveBeenCalledTimes(2);
    },
  );

  it('can ignore effect identity for a framework-local done render', () => {
    const controller = createControllerSpy();
    const reconciler = createRunnerReconciler(controller);

    void reconciler.reconcile({
      kind: 'controlled',
      options: { effects: [createSimpleEffect()] },
      status: 'Thinking',
    });
    void reconciler.reconcile(
      {
        kind: 'controlled',
        options: { effects: [createSimpleEffect()] },
        status: 'Thinking',
      },
      { ignoreEffectIdentity: true },
    );

    expect(controller.restartControlled).toHaveBeenCalledOnce();
  });

  it('starts cleanly after the reconciler snapshot is reset', () => {
    const controller = createControllerSpy();
    const reconciler = createRunnerReconciler(controller);
    const target = {
      kind: 'controlled' as const,
      options: { reducedMotion: false },
      status: 'Thinking',
    };

    void reconciler.reconcile(target);
    reconciler.reset();
    void reconciler.reconcile(target);

    expect(controller.restartControlled).toHaveBeenCalledTimes(2);
  });

  it('normalizes adapter options into controlled and autonomous runner targets', () => {
    expect(
      resolveRunnerTarget(
        {
          effects: [createSimpleEffect()],
          reducedMotion: 'auto',
          status: 'Thinking',
        },
        true,
      ),
    ).toEqual({
      kind: 'controlled',
      options: {
        effects: expect.any(Array),
        reducedMotion: true,
      },
      status: 'Thinking',
    });
    expect(
      resolveRunnerTarget(
        {
          holdMs: 10,
          order: 'provided',
          statuses: ['One', 'Two'],
        },
        false,
      ),
    ).toEqual({
      kind: 'autonomous',
      options: {
        holdMs: 10,
        order: 'provided',
        reducedMotion: false,
        statuses: ['One', 'Two'],
      },
    });
  });

  it('owns controlled runner restarts and status updates', async () => {
    vi.useFakeTimers();
    const displays: string[] = [];
    const controller = createStatusInkController((display) => displays.push(display));

    controller.restartControlled('Thinking', {
      effects: [createSimpleEffect()],
    });

    expect(displays).toEqual(['Thinking']);

    controller.updateControlledStatus('Working');
    await vi.advanceTimersByTimeAsync(0);

    expect(displays).toEqual(['Thinking', 'transition:Thinking->Working']);
  });

  it('stops stale autonomous runners before restart', async () => {
    vi.useFakeTimers();
    const displays: string[] = [];
    const controller = createStatusInkController((display) => displays.push(display));

    controller.restartAutonomous({
      effects: [createSimpleEffect()],
      holdMs: 10,
      order: 'provided',
      statuses: ['One', 'Two'],
    });
    controller.restartAutonomous({
      effects: [createSimpleEffect()],
      holdMs: 10,
      order: 'provided',
      statuses: ['Three', 'Four'],
    });

    await vi.advanceTimersByTimeAsync(10);

    expect(displays).toEqual(['enter:One', 'enter:Three', 'transition:Three->Four']);
  });

  it('stops controlled updates after stop', async () => {
    vi.useFakeTimers();
    const displays: string[] = [];
    const controller = createStatusInkController((display) => displays.push(display));

    controller.restartControlled('Thinking', {
      effects: [createSimpleEffect()],
    });
    controller.stop();
    controller.updateControlledStatus('Working');
    await vi.advanceTimersByTimeAsync(0);

    expect(displays).toEqual(['Thinking']);
  });

  it('computes initial display text', () => {
    expect(initialDisplayText({ status: 'Loading' })).toBe('Loading');
    expect(initialDisplayText({ statuses: ['One', 'Two'] })).toBe('One');
    expect(initialDisplayText({ statuses: [] })).toBe('');
  });

  it('resolves auto reduced motion before observation starts', () => {
    stubReducedMotionPreference(true);

    expect(createReducedMotionObserver(undefined).value).toBe(true);
    expect(createReducedMotionObserver('auto').value).toBe(true);
  });

  it('falls back without browser media-query support', () => {
    const updates: boolean[] = [];
    const observer = createReducedMotionObserver('auto');

    const stop = observer.subscribe((value) => updates.push(value));
    stop();

    expect(observer.value).toBe(false);
    expect(updates).toEqual([false]);
  });

  it.each([true, false])(
    'preserves the explicit preference %s without querying the browser',
    (value) => {
      const matchMedia = vi.fn();
      vi.stubGlobal('matchMedia', matchMedia);
      const updates: boolean[] = [];
      const observer = createReducedMotionObserver(value);

      observer.subscribe((next) => updates.push(next));

      expect(observer.value).toBe(value);
      expect(updates).toEqual([value]);
      expect(matchMedia).not.toHaveBeenCalled();
    },
  );

  it.each(['modern', 'legacy'] as const)(
    'observes %s reduced-motion media queries with idempotent cleanup',
    (listenerMode) => {
      const preference = stubReducedMotionPreference(false, listenerMode);
      const updates: boolean[] = [];
      const observer = createReducedMotionObserver('auto');
      const stop = observer.subscribe((matches) => updates.push(matches));
      preference.dispatch(true);
      stop();
      stop();
      preference.dispatch(false);

      expect(updates).toEqual([false, true]);
      expect(preference.activeListeners).toBe(0);
    },
  );
});
