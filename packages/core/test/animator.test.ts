import { afterEach, describe, expect, it, vi } from 'vitest';

import {
  effects,
  startStatusAnimator,
  typewriterEffect,
  type StatusAnimatorOptions,
  type TextEffect,
} from '../src/index';

const noop = (): void => undefined;

describe('startStatusAnimator', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('repeats built-in animation output for the same seed', async () => {
    vi.useFakeTimers();

    async function collectUpdates(seed: string): Promise<string[]> {
      const updates: string[] = [];
      const animator = startStatusAnimator({
        statuses: ['Alpha', 'Beta', 'Gamma'],
        update: (display) => updates.push(display),
        seed,
        holdMs: 1,
      });

      await vi.advanceTimersByTimeAsync(700);
      animator.stop();
      await animator.done;

      return updates;
    }

    const firstRun = await collectUpdates('repeatable');
    vi.clearAllTimers();
    const secondRun = await collectUpdates('repeatable');

    expect(secondRun).toEqual(firstRun);
  });

  it('can vary built-in animation output for different seeds', async () => {
    vi.useFakeTimers();

    async function collectUpdates(seed: string): Promise<string[]> {
      const updates: string[] = [];
      const animator = startStatusAnimator({
        statuses: ['Alpha', 'Beta', 'Gamma'],
        update: (display) => updates.push(display),
        seed,
        holdMs: 1,
      });

      await vi.advanceTimersByTimeAsync(700);
      animator.stop();
      await animator.done;

      return updates;
    }

    const firstRun = await collectUpdates('first-seed');
    vi.clearAllTimers();
    const secondRun = await collectUpdates('second-seed');

    expect(secondRun).not.toEqual(firstRun);
  });

  it('repeats explicit public built-in effect output for the same seed', async () => {
    vi.useFakeTimers();

    async function collectUpdates(seed: string): Promise<string[]> {
      const updates: string[] = [];
      const animator = startStatusAnimator({
        statuses: ['Alpha', 'Beta', 'Gamma'],
        update: (display) => updates.push(display),
        seed,
        effects,
        holdMs: 1,
      });

      await vi.advanceTimersByTimeAsync(700);
      animator.stop();
      await animator.done;

      return updates;
    }

    const firstRun = await collectUpdates('explicit-effects');
    vi.clearAllTimers();
    const secondRun = await collectUpdates('explicit-effects');

    expect(secondRun).toEqual(firstRun);
  });

  it('accepts a named built-in effect imported from the package root', async () => {
    vi.useFakeTimers();

    const updates: string[] = [];
    const animator = startStatusAnimator({
      statuses: ['Ready'],
      update: (display) => updates.push(display),
      effects: [typewriterEffect],
      holdMs: 10_000,
    });

    await vi.advanceTimersByTimeAsync(1_000);
    animator.stop();
    await animator.done;

    expect(updates.at(-1)).toBe('Ready');
  });

  it('enters the first seeded status and transitions through statuses until stopped', async () => {
    vi.useFakeTimers();

    const updates: string[] = [];
    const effect: TextEffect = {
      enter(text) {
        return [{ display: `enter:${text.slice(0, text.length)}`, durationMs: 0 }];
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

    const animator = startStatusAnimator({
      statuses: ['Alpha', 'Beta', 'Gamma'],
      update: (display) => updates.push(display),
      seed: 'abc',
      effects: [effect],
      holdMs: 10,
      random: () => 0,
    });

    await vi.advanceTimersByTimeAsync(0);
    await vi.advanceTimersByTimeAsync(10);
    await vi.advanceTimersByTimeAsync(10);
    animator.stop();
    await animator.done;

    expect(updates).toEqual(['enter:Alpha', 'transition:Alpha->Beta', 'transition:Beta->Gamma']);
  });

  it('passes user-visible text to custom effects', async () => {
    vi.useFakeTimers();

    const updates: string[] = [];
    const effect: TextEffect = {
      enter(text) {
        return [{ display: `enter:${text.length}:${text.slice(0, text.length)}`, durationMs: 0 }];
      },
      transition(from, to) {
        return [
          {
            display: `transition:${from.length}->${to.length}:${to.slice(0, to.length)}`,
            durationMs: 0,
          },
        ];
      },
    };

    const animator = startStatusAnimator({
      statuses: ['Cafe\u0301', '\u{1F44D}\u{1F3FD}'],
      update: (display) => updates.push(display),
      effects: [effect],
      holdMs: 1,
      order: 'provided',
    });

    await vi.advanceTimersByTimeAsync(1);
    animator.stop();
    await animator.done;

    expect(updates).toEqual(['enter:4:Cafe\u0301', 'transition:4->1:\u{1F44D}\u{1F3FD}']);
  });

  it('can use statuses in the order provided by the caller', async () => {
    vi.useFakeTimers();

    const updates: string[] = [];
    const effect: TextEffect = {
      enter(text) {
        return [{ display: `enter:${text.slice(0, text.length)}`, durationMs: 0 }];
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

    const animator = startStatusAnimator({
      statuses: ['First', 'Second', 'Third'],
      update: (display) => updates.push(display),
      effects: [effect],
      holdMs: 1,
      order: 'provided',
    });

    await vi.advanceTimersByTimeAsync(2);
    animator.stop();
    await animator.done;

    expect(updates).toEqual([
      'enter:First',
      'transition:First->Second',
      'transition:Second->Third',
    ]);
  });

  it('can play the ordered statuses once without looping', async () => {
    vi.useFakeTimers();

    const updates: string[] = [];
    const effect: TextEffect = {
      enter(text) {
        return [{ display: `enter:${text.slice(0, text.length)}`, durationMs: 0 }];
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

    const animator = startStatusAnimator({
      statuses: ['One', 'Two', 'Three'],
      update: (display) => updates.push(display),
      effects: [effect],
      holdMs: 10,
      loop: false,
      order: 'provided',
    });

    await vi.advanceTimersByTimeAsync(20);
    await animator.done;

    expect(updates).toEqual(['enter:One', 'transition:One->Two', 'transition:Two->Three']);
  });

  it('resolves after entering the only status when one-shot playback has one status', async () => {
    vi.useFakeTimers();

    const updates: string[] = [];
    const effect: TextEffect = {
      enter(text) {
        return [{ display: `enter:${text.slice(0, text.length)}`, durationMs: 0 }];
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

    const animator = startStatusAnimator({
      statuses: ['Only'],
      update: (display) => updates.push(display),
      effects: [effect],
      holdMs: 1,
      loop: false,
      order: 'provided',
    });

    await animator.done;

    expect(updates).toEqual(['enter:Only']);
  });

  it('scales effect frame durations with a playback speed factor', async () => {
    vi.useFakeTimers();

    const updates: string[] = [];
    const effect: TextEffect = {
      enter(text) {
        return [{ display: `enter:${text.slice(0, text.length)}`, durationMs: 20 }];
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

    const animator = startStatusAnimator({
      statuses: ['One', 'Two'],
      update: (display) => updates.push(display),
      effects: [effect],
      holdMs: 1,
      order: 'provided',
      speed: 2,
    });

    await vi.advanceTimersByTimeAsync(10);
    expect(updates).toEqual(['enter:One']);

    await vi.advanceTimersByTimeAsync(1);
    animator.stop();
    await animator.done;

    expect(updates).toEqual(['enter:One', 'transition:One->Two']);
  });

  it('cycles full statuses without invoking effects when reduced motion is enabled', async () => {
    vi.useFakeTimers();

    const updates: string[] = [];
    const effect: TextEffect = {
      enter() {
        throw new Error('enter should not be called');
      },
      transition() {
        throw new Error('transition should not be called');
      },
    };

    const animator = startStatusAnimator({
      statuses: ['One', 'Two', 'Three'],
      update: (display) => updates.push(display),
      effects: [effect],
      holdMs: 1,
      order: 'provided',
      reducedMotion: true,
    });

    await vi.advanceTimersByTimeAsync(2);
    animator.stop();
    await animator.done;

    expect(updates).toEqual(['One', 'Two', 'Three']);
  });

  it('does not require effects when reduced motion is enabled', async () => {
    vi.useFakeTimers();

    const updates: string[] = [];
    const animator = startStatusAnimator({
      statuses: ['One', 'Two'],
      update: (display) => updates.push(display),
      effects: [],
      holdMs: 1,
      order: 'provided',
      reducedMotion: true,
    });

    await vi.advanceTimersByTimeAsync(1);
    animator.stop();
    await animator.done;

    expect(updates).toEqual(['One', 'Two']);
  });

  it('can play reduced-motion statuses once without looping', async () => {
    vi.useFakeTimers();

    const updates: string[] = [];
    const effect: TextEffect = {
      enter() {
        throw new Error('enter should not be called');
      },
      transition() {
        throw new Error('transition should not be called');
      },
    };

    const animator = startStatusAnimator({
      statuses: ['One', 'Two'],
      update: (display) => updates.push(display),
      effects: [effect],
      holdMs: 10,
      loop: false,
      order: 'provided',
      reducedMotion: true,
    });

    await vi.advanceTimersByTimeAsync(10);
    await animator.done;

    expect(updates).toEqual(['One', 'Two']);
  });

  it('supports subscription-only callers', async () => {
    vi.useFakeTimers();

    const updates: string[] = [];
    const effect: TextEffect = {
      enter(text) {
        return [{ display: `enter:${text.slice(0, text.length)}`, durationMs: 0 }];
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

    const animator = startStatusAnimator({
      statuses: ['One', 'Two'],
      effects: [effect],
      holdMs: 1,
      random: () => 0,
    });

    animator.subscribe((display) => updates.push(display));

    await vi.advanceTimersByTimeAsync(1);
    animator.stop();
    await animator.done;

    expect(updates).toEqual(['enter:One', 'transition:One->Two']);
  });

  it('stops notifying an unsubscribed listener', async () => {
    vi.useFakeTimers();

    const updates: string[] = [];
    const effect: TextEffect = {
      enter(text) {
        return [{ display: text.slice(0, text.length), durationMs: 0 }];
      },
      transition(from, to) {
        return [
          { display: `${from.slice(0, from.length)}->${to.slice(0, to.length)}`, durationMs: 0 },
        ];
      },
    };

    const animator = startStatusAnimator({
      statuses: ['One', 'Two'],
      effects: [effect],
      holdMs: 1,
      random: () => 0,
    });

    const unsubscribe = animator.subscribe((display) => updates.push(display));
    unsubscribe();
    unsubscribe();

    await vi.advanceTimersByTimeAsync(1);
    animator.stop();
    await animator.done;

    expect(updates).toEqual(['One']);
  });

  it('keeps other subscribers active when one listener unsubscribes', async () => {
    vi.useFakeTimers();

    const firstUpdates: string[] = [];
    const secondUpdates: string[] = [];
    const effect: TextEffect = {
      enter(text) {
        return [{ display: text.slice(0, text.length), durationMs: 0 }];
      },
      transition(from, to) {
        return [
          { display: `${from.slice(0, from.length)}->${to.slice(0, to.length)}`, durationMs: 0 },
        ];
      },
    };

    const animator = startStatusAnimator({
      statuses: ['One', 'Two'],
      effects: [effect],
      holdMs: 1,
      random: () => 0,
    });

    const unsubscribeFirst = animator.subscribe((display) => firstUpdates.push(display));
    animator.subscribe((display) => secondUpdates.push(display));
    unsubscribeFirst();

    await vi.advanceTimersByTimeAsync(1);
    animator.stop();
    await animator.done;

    expect(firstUpdates).toEqual(['One']);
    expect(secondUpdates).toEqual(['One', 'One->Two']);
  });

  it('does not notify a subscriber twice when it subscribes during a frame', async () => {
    vi.useFakeTimers();

    const firstUpdates: string[] = [];
    const secondUpdates: string[] = [];
    const effect: TextEffect = {
      enter(text) {
        return [{ display: text.slice(0, text.length), durationMs: 0 }];
      },
      transition(from, to) {
        return [
          { display: `${from.slice(0, from.length)}->${to.slice(0, to.length)}`, durationMs: 0 },
        ];
      },
    };
    let animator: ReturnType<typeof startStatusAnimator>;

    animator = startStatusAnimator({
      statuses: ['One', 'Two'],
      update(display) {
        firstUpdates.push(display);

        if (display === 'One->Two') {
          animator.subscribe((nextDisplay) => secondUpdates.push(nextDisplay));
        }
      },
      effects: [effect],
      holdMs: 1,
      random: () => 0,
    });

    await vi.advanceTimersByTimeAsync(1);
    animator.stop();
    await animator.done;

    expect(firstUpdates).toEqual(['One', 'One->Two']);
    expect(secondUpdates).toEqual(['One->Two']);
  });

  it('notifies later subscribers before rejecting for a throwing subscriber', async () => {
    vi.useFakeTimers();

    const updates: string[] = [];
    const effect: TextEffect = {
      enter(text) {
        return [{ display: text.slice(0, text.length), durationMs: 0 }];
      },
      transition(from, to) {
        return [
          { display: `${from.slice(0, from.length)}->${to.slice(0, to.length)}`, durationMs: 0 },
        ];
      },
    };
    let shouldThrow = false;
    const error = new Error('subscriber failed');

    const animator = startStatusAnimator({
      statuses: ['One', 'Two'],
      update(display) {
        if (shouldThrow && display === 'One->Two') {
          throw error;
        }
      },
      effects: [effect],
      holdMs: 1,
      random: () => 0,
    });
    animator.subscribe((display) => updates.push(display));
    shouldThrow = true;
    const done = expect(animator.done).rejects.toThrow(error);

    await vi.advanceTimersByTimeAsync(1);

    await done;
    expect(updates).toEqual(['One', 'One->Two']);
  });

  it('switches effects on the configured cadence', async () => {
    vi.useFakeTimers();

    const updates: string[] = [];
    const firstEffect: TextEffect = {
      enter(text) {
        return [{ display: `first enter:${text.slice(0, text.length)}`, durationMs: 0 }];
      },
      transition(from, to) {
        return [
          {
            display: `first transition:${from.slice(0, from.length)}->${to.slice(0, to.length)}`,
            durationMs: 0,
          },
        ];
      },
    };
    const secondEffect: TextEffect = {
      enter(text) {
        return [{ display: `second enter:${text.slice(0, text.length)}`, durationMs: 0 }];
      },
      transition(from, to) {
        return [
          {
            display: `second transition:${from.slice(0, from.length)}->${to.slice(0, to.length)}`,
            durationMs: 0,
          },
        ];
      },
    };
    const randomValues = [0, 0, 0, 0.99, 0, 0];

    const animator = startStatusAnimator({
      statuses: ['One', 'Two'],
      update: (display) => updates.push(display),
      effects: [firstEffect, secondEffect],
      holdMs: 1,
      effectSwitchEvery: 1,
      random: () => randomValues.shift() ?? 0,
    });

    await vi.advanceTimersByTimeAsync(0);
    await vi.advanceTimersByTimeAsync(1);
    await vi.advanceTimersByTimeAsync(1);
    animator.stop();
    await animator.done;

    expect(updates).toContain('first enter:One');
    expect(updates).toContain('second transition:One->Two');
    expect(updates).toContain('first transition:Two->One');
  });

  it('can switch effects on a seeded ranged cadence', async () => {
    vi.useFakeTimers();

    const updates: string[] = [];
    const firstEffect: TextEffect = {
      enter(text) {
        return [{ display: `first enter:${text.slice(0, text.length)}`, durationMs: 0 }];
      },
      transition(from, to) {
        return [
          {
            display: `first transition:${from.slice(0, from.length)}->${to.slice(0, to.length)}`,
            durationMs: 0,
          },
        ];
      },
    };
    const secondEffect: TextEffect = {
      enter(text) {
        return [{ display: `second enter:${text.slice(0, text.length)}`, durationMs: 0 }];
      },
      transition(from, to) {
        return [
          {
            display: `second transition:${from.slice(0, from.length)}->${to.slice(0, to.length)}`,
            durationMs: 0,
          },
        ];
      },
    };
    const randomValues = [0, 0, 0, 0, 0.99, 0];

    const animator = startStatusAnimator({
      statuses: ['One', 'Two', 'Three'],
      update: (display) => updates.push(display),
      effects: [firstEffect, secondEffect],
      holdMs: 1,
      effectSwitchEvery: { min: 2, max: 3 },
      order: 'provided',
      random: () => randomValues.shift() ?? 0,
    });

    await vi.advanceTimersByTimeAsync(2);
    animator.stop();
    await animator.done;

    expect(updates).toEqual([
      'first enter:One',
      'first transition:One->Two',
      'second transition:Two->Three',
    ]);
  });

  it('stops when an external signal aborts', async () => {
    vi.useFakeTimers();

    const controller = new AbortController();
    const updates: string[] = [];
    const effect: TextEffect = {
      enter(text) {
        return [{ display: text.slice(0, text.length), durationMs: 0 }];
      },
      transition(from, to) {
        return [
          {
            display: `${from.slice(0, from.length)}->${to.slice(0, to.length)}`,
            durationMs: 10_000,
          },
        ];
      },
    };

    const animator = startStatusAnimator({
      statuses: ['One', 'Two'],
      update: (display) => updates.push(display),
      effects: [effect],
      holdMs: 1,
      signal: controller.signal,
    });

    await vi.advanceTimersByTimeAsync(1);
    controller.abort('external stop');

    await animator.done;
    expect(updates).toEqual(['One', 'One->Two']);
  });

  it('prevents future notifications after stop', async () => {
    vi.useFakeTimers();

    const updates: string[] = [];
    const lateUpdates: string[] = [];
    const effect: TextEffect = {
      enter(text) {
        return [{ display: text.slice(0, text.length), durationMs: 0 }];
      },
      transition(from, to) {
        return [
          { display: `${from.slice(0, from.length)}->${to.slice(0, to.length)}`, durationMs: 0 },
        ];
      },
    };

    const animator = startStatusAnimator({
      statuses: ['One', 'Two'],
      update: (display) => updates.push(display),
      effects: [effect],
      holdMs: 1,
      random: () => 0,
    });

    animator.stop();
    animator.subscribe((display) => lateUpdates.push(display));
    await vi.advanceTimersByTimeAsync(10);
    await animator.done;

    expect(updates).toEqual(['One']);
    expect(lateUpdates).toEqual([]);
  });

  it('cancels pending hold timing when stopped', async () => {
    vi.useFakeTimers();

    const updates: string[] = [];
    const effect: TextEffect = {
      enter(text) {
        return [{ display: text.slice(0, text.length), durationMs: 0 }];
      },
      transition(from, to) {
        return [
          { display: `${from.slice(0, from.length)}->${to.slice(0, to.length)}`, durationMs: 0 },
        ];
      },
    };

    const animator = startStatusAnimator({
      statuses: ['One', 'Two'],
      update: (display) => updates.push(display),
      effects: [effect],
      holdMs: 1_000,
      order: 'provided',
    });

    expect(updates).toEqual(['One']);

    animator.stop();
    await vi.advanceTimersByTimeAsync(1_000);
    await animator.done;

    expect(updates).toEqual(['One']);
  });

  it('uses the update option as an initial subscriber', async () => {
    vi.useFakeTimers();

    const updates: string[] = [];
    const effect: TextEffect = {
      enter(text) {
        return [{ display: text.slice(0, text.length), durationMs: 0 }];
      },
      transition(from, to) {
        return [
          { display: `${from.slice(0, from.length)}->${to.slice(0, to.length)}`, durationMs: 0 },
        ];
      },
    };

    const animator = startStatusAnimator({
      statuses: ['One', 'Two'],
      update: (display) => updates.push(display),
      effects: [effect],
      holdMs: 1,
      random: () => 0,
    });

    await vi.advanceTimersByTimeAsync(1);
    animator.stop();
    await animator.done;

    expect(updates).toEqual(['One', 'One->Two']);
  });

  it('rejects invalid custom frame durations', async () => {
    const effect: TextEffect = {
      enter(text) {
        return [{ display: text.slice(0, text.length), durationMs: Number.NaN }];
      },
      transition(from, to) {
        return [
          { display: `${from.slice(0, from.length)}->${to.slice(0, to.length)}`, durationMs: 0 },
        ];
      },
    };

    const animator = startStatusAnimator({
      statuses: ['One'],
      update: () => undefined,
      effects: [effect],
      holdMs: 1,
    });

    await expect(animator.done).rejects.toThrow('durationMs');
  });

  it('stops when started with an already-aborted external signal', async () => {
    const controller = new AbortController();
    const updates: string[] = [];
    const effect: TextEffect = {
      enter(text) {
        return [{ display: text.slice(0, text.length), durationMs: 0 }];
      },
      transition(from, to) {
        return [
          { display: `${from.slice(0, from.length)}->${to.slice(0, to.length)}`, durationMs: 0 },
        ];
      },
    };
    controller.abort('already stopped');

    const animator = startStatusAnimator({
      statuses: ['One'],
      update: (display) => updates.push(display),
      effects: [effect],
      holdMs: 1,
      signal: controller.signal,
    });

    await animator.done;
    expect(updates).toEqual([]);
  });

  it('passes caller-provided randomness to default built-in effects', async () => {
    vi.useFakeTimers();

    const updates: string[] = [];
    const randomValues = [0, 0];
    const animator = startStatusAnimator({
      statuses: ['AB'],
      update: (display) => updates.push(display),
      holdMs: 1_000,
      random: () => randomValues.shift() ?? 0.99,
    });

    animator.stop();

    await animator.done;
    expect(updates[0]).toBe('11');
  });

  it.each([
    { status: '1', random: () => 1 },
    { status: 'negative', random: () => -0.1 },
    { status: 'NaN', random: () => Number.NaN },
  ])('rejects invalid animator randomness: $status', async ({ random }) => {
    vi.useFakeTimers();

    const animator = startStatusAnimator({
      statuses: ['AB'],
      update: () => undefined,
      holdMs: 1_000,
      random,
    });

    await expect(animator.done).rejects.toThrow('random must return');
  });

  it.each<{ options: StatusAnimatorOptions; message: string }>([
    {
      options: { statuses: [], update: noop },
      message: 'at least one status',
    },
    {
      options: { statuses: ['One'], update: noop, effects: [] },
      message: 'at least one effect',
    },
    {
      options: { statuses: ['One'], update: noop, holdMs: { min: 2, max: 1 } },
      message: 'holdMs.min',
    },
    {
      options: { statuses: ['One'], update: noop, holdMs: -1 },
      message: 'holdMs',
    },
    {
      options: { statuses: ['One'], update: noop, holdMs: Number.NaN },
      message: 'holdMs',
    },
    {
      options: { statuses: ['One'], update: noop, effectSwitchEvery: 0 },
      message: 'effectSwitchEvery',
    },
    {
      options: { statuses: ['One'], update: noop, effectSwitchEvery: { min: 2, max: 1 } },
      message: 'effectSwitchEvery.min',
    },
    {
      options: { statuses: ['One'], update: noop, effectSwitchEvery: { min: 0, max: 1 } },
      message: 'effectSwitchEvery.min',
    },
    {
      options: { statuses: ['One'], update: noop, speed: 0 },
      message: 'speed',
    },
    {
      options: { statuses: ['One'], update: noop, speed: Number.NaN },
      message: 'speed',
    },
    {
      options: { statuses: ['One'], update: noop, order: 'random' as never },
      message: 'order',
    },
  ])('rejects invalid options: $message', ({ options, message }) => {
    expect(() => startStatusAnimator(options)).toThrow(message);
  });
});
