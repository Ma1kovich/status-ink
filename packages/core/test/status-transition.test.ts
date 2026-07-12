import { afterEach, describe, expect, it, vi } from 'vitest';

import { startStatusTransition, type TextEffect } from '../src/index';

describe('startStatusTransition', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('publishes the initial status directly by default', async () => {
    const updates: string[] = [];
    const effect: TextEffect = {
      enter() {
        throw new Error('enter should not be called');
      },
      transition() {
        throw new Error('transition should not be called');
      },
    };

    const transition = startStatusTransition({
      status: 'Thinking',
      update: (display) => updates.push(display),
      effects: [effect],
    });

    transition.stop();
    await transition.done;

    expect(updates).toEqual(['Thinking']);
  });

  it('can enter the initial status when requested', async () => {
    vi.useFakeTimers();

    const updates: string[] = [];
    const effect: TextEffect = {
      enter(status) {
        return [
          { display: `enter:${status.slice(0, status.length)}:1`, durationMs: 10 },
          { display: `enter:${status.slice(0, status.length)}:2`, durationMs: 0 },
        ];
      },
      transition() {
        throw new Error('transition should not be called');
      },
    };

    const transition = startStatusTransition({
      status: 'Thinking',
      initial: 'enter',
      update: (display) => updates.push(display),
      effects: [effect],
    });

    expect(updates).toEqual(['enter:Thinking:1']);

    await vi.advanceTimersByTimeAsync(10);
    transition.stop();
    await transition.done;

    expect(updates).toEqual(['enter:Thinking:1', 'enter:Thinking:2']);
  });

  it('passes user-visible text to custom effects', async () => {
    vi.useFakeTimers();

    const updates: string[] = [];
    const effect: TextEffect = {
      enter(status) {
        return [{ display: status.slice(0, status.length), durationMs: 0 }];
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

    const transition = startStatusTransition({
      status: 'Cafe\u0301',
      initial: 'enter',
      update: (display) => updates.push(display),
      effects: [effect],
    });

    await vi.advanceTimersByTimeAsync(0);
    transition.update('\u{1F469}\u200D\u{1F4BB}');
    await vi.advanceTimersByTimeAsync(0);
    transition.stop();
    await transition.done;

    expect(updates).toEqual(['Cafe\u0301', 'transition:4->1:\u{1F469}\u200D\u{1F4BB}']);
  });

  it('transitions from the latest displayed text to the next status', async () => {
    vi.useFakeTimers();

    const updates: string[] = [];
    const effect: TextEffect = {
      enter(status) {
        return [{ display: status.slice(0, status.length), durationMs: 0 }];
      },
      transition(from, to) {
        return [
          { display: `${from.slice(0, from.length)}->${to.slice(0, to.length)}:1`, durationMs: 10 },
          { display: `${from.slice(0, from.length)}->${to.slice(0, to.length)}:2`, durationMs: 0 },
        ];
      },
    };

    const transition = startStatusTransition({
      status: 'Thinking',
      update: (display) => updates.push(display),
      effects: [effect],
    });

    transition.update('Working');
    expect(updates).toEqual(['Thinking', 'Thinking->Working:1']);

    await vi.advanceTimersByTimeAsync(10);
    transition.stop();
    await transition.done;

    expect(updates).toEqual(['Thinking', 'Thinking->Working:1', 'Thinking->Working:2']);
  });

  it('cancels stale frames when a newer status arrives', async () => {
    vi.useFakeTimers();

    const updates: string[] = [];
    const effect: TextEffect = {
      enter(status) {
        return [{ display: status.slice(0, status.length), durationMs: 0 }];
      },
      transition(from, to) {
        return [
          { display: `${from.slice(0, from.length)}->${to.slice(0, to.length)}:1`, durationMs: 10 },
          { display: `${from.slice(0, from.length)}->${to.slice(0, to.length)}:2`, durationMs: 0 },
        ];
      },
    };

    const transition = startStatusTransition({
      status: 'Thinking',
      update: (display) => updates.push(display),
      effects: [effect],
    });

    transition.update('Working');
    transition.update('Done');

    await vi.advanceTimersByTimeAsync(10);
    transition.stop();
    await transition.done;

    expect(updates).toEqual([
      'Thinking',
      'Thinking->Working:1',
      'Thinking->Working:1->Done:1',
      'Thinking->Working:1->Done:2',
    ]);
  });

  it('publishes new statuses directly in reduced motion without effects', async () => {
    const updates: string[] = [];
    const effect: TextEffect = {
      enter() {
        throw new Error('enter should not be called');
      },
      transition() {
        throw new Error('transition should not be called');
      },
    };

    const transition = startStatusTransition({
      status: 'Thinking',
      update: (display) => updates.push(display),
      effects: [effect],
      reducedMotion: true,
    });

    transition.update('Working');
    transition.update('Done');
    transition.stop();
    await transition.done;

    expect(updates).toEqual(['Thinking', 'Working', 'Done']);
  });

  it('prevents updates after stop', async () => {
    vi.useFakeTimers();

    const updates: string[] = [];
    const effect: TextEffect = {
      enter(status) {
        return [{ display: status.slice(0, status.length), durationMs: 0 }];
      },
      transition(from, to) {
        return [
          { display: `${from.slice(0, from.length)}->${to.slice(0, to.length)}`, durationMs: 0 },
        ];
      },
    };

    const transition = startStatusTransition({
      status: 'Thinking',
      update: (display) => updates.push(display),
      effects: [effect],
    });

    transition.stop();
    transition.update('Working');
    await vi.advanceTimersByTimeAsync(1);
    await transition.done;

    expect(updates).toEqual(['Thinking']);
  });
});
