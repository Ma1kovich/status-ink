import type { TextEffect } from '@status-ink/core';
import {
  createRenderer,
  defineComponent,
  h,
  nextTick,
  ref,
  type App,
  type MaybeRefOrGetter,
  type Ref,
} from 'vue';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { useStatusInk } from '../src/index';

interface TestNode {
  children: TestNode[];
  text?: string;
  type: string;
}

const renderer = createRenderer<TestNode, TestNode>({
  createComment(text) {
    return { children: [], text, type: 'comment' };
  },
  createElement(type) {
    return { children: [], type };
  },
  createText(text) {
    return { children: [], text, type: 'text' };
  },
  insert(child, parent) {
    parent.children.push(child);
  },
  nextSibling() {
    return null;
  },
  parentNode() {
    return null;
  },
  patchProp() {
    // No-op host renderer for exercising setup/lifecycle behavior.
  },
  remove() {
    // No-op host renderer for exercising setup/lifecycle behavior.
  },
  setElementText(node, text) {
    node.text = text;
  },
  setText(node, text) {
    node.text = text;
  },
});

function mountComposable(setup: () => void): App<TestNode> {
  const app = renderer.createApp(
    defineComponent({
      setup() {
        setup();
        return () => h('span');
      },
    }),
  );

  app.mount({ children: [], type: 'root' });
  return app;
}

interface MatchMediaStub {
  activeListeners: number;
  dispatch(matches: boolean): void;
}

type MediaQueryChangeListener = (event: MediaQueryListEvent) => void;

function stubReducedMotionPreference(matches: boolean): MatchMediaStub {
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
  const stub = {
    dispatch(nextMatches: boolean) {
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

  vi.stubGlobal(
    'matchMedia',
    vi.fn(() => media),
  );

  return stub;
}

function createSimpleEffect(): TextEffect {
  return {
    enter(status) {
      return [{ display: `enter:${textEffectInputValue(status)}`, durationMs: 0 }];
    },
    transition(from, to) {
      return [
        {
          display: `transition:${textEffectInputValue(from)}->${textEffectInputValue(to)}`,
          durationMs: 0,
        },
      ];
    },
  };
}

function textEffectInputValue(text: Parameters<TextEffect['enter']>[0]): string {
  return text.slice(0, text.length);
}

function mountReducedMotionComposable(
  options: {
    reducedMotion?: MaybeRefOrGetter<boolean | 'auto'>;
  } = {},
): {
  app: App<TestNode>;
  reducedMotion: Ref<boolean>;
  stop: (reason?: unknown) => void;
  text: Ref<string>;
} {
  let reducedMotion: Ref<boolean> | undefined;
  let stop: ((reason?: unknown) => void) | undefined;
  let text: Ref<string> | undefined;

  const app = mountComposable(() => {
    ({ reducedMotion, stop, text } = useStatusInk({
      effects: [createSimpleEffect()],
      holdMs: 1,
      statuses: ['One', 'Two'],
      order: 'provided',
      ...options,
    }));
  });

  if (!reducedMotion || !stop || !text) {
    throw new Error('useStatusInk did not initialize during test mount.');
  }

  return { app, reducedMotion, stop, text };
}

describe('useStatusInk', () => {
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it('publishes animated display text through a Vue ref', async () => {
    vi.useFakeTimers();

    let text: Ref<string> | undefined;
    const effect: TextEffect = {
      enter(status) {
        return [{ display: `enter:${textEffectInputValue(status)}`, durationMs: 0 }];
      },
      transition(from, to) {
        return [
          {
            display: `transition:${textEffectInputValue(from)}->${textEffectInputValue(to)}`,
            durationMs: 0,
          },
        ];
      },
    };

    const app = mountComposable(() => {
      ({ text } = useStatusInk({
        effects: [effect],
        holdMs: 1,
        statuses: ['One', 'Two'],
        order: 'provided',
      }));
    });

    expect(text?.value).toBe('enter:One');

    await vi.advanceTimersByTimeAsync(1);
    expect(text?.value).toBe('transition:One->Two');

    app.unmount();
  });

  it('publishes controlled status changes through a Vue ref', async () => {
    vi.useFakeTimers();

    let text: Ref<string> | undefined;
    const status = ref('Thinking');
    const effect: TextEffect = {
      enter(nextStatus) {
        return [{ display: `enter:${textEffectInputValue(nextStatus)}`, durationMs: 0 }];
      },
      transition(from, to) {
        return [
          {
            display: `transition:${textEffectInputValue(from)}->${textEffectInputValue(to)}`,
            durationMs: 0,
          },
        ];
      },
    };

    const app = mountComposable(() => {
      ({ text } = useStatusInk({
        effects: [effect],
        status,
      }));
    });

    expect(text?.value).toBe('Thinking');

    status.value = 'Working';
    await nextTick();

    expect(text?.value).toBe('transition:Thinking->Working');

    app.unmount();
  });

  it('cancels stale controlled transition frames when newer statuses arrive', async () => {
    vi.useFakeTimers();

    let text: Ref<string> | undefined;
    const status = ref('Thinking');
    const effect: TextEffect = {
      enter(nextStatus) {
        return [{ display: textEffectInputValue(nextStatus), durationMs: 0 }];
      },
      transition(from, to) {
        return [
          {
            display: `${textEffectInputValue(from)}->${textEffectInputValue(to)}:1`,
            durationMs: 10,
          },
          {
            display: `${textEffectInputValue(from)}->${textEffectInputValue(to)}:2`,
            durationMs: 0,
          },
        ];
      },
    };

    const app = mountComposable(() => {
      ({ text } = useStatusInk({
        effects: [effect],
        status,
      }));
    });

    status.value = 'Working';
    await nextTick();
    expect(text?.value).toBe('Thinking->Working:1');

    status.value = 'Done';
    await nextTick();
    expect(text?.value).toBe('Thinking->Working:1->Done:1');

    await vi.advanceTimersByTimeAsync(10);
    expect(text?.value).toBe('Thinking->Working:1->Done:2');

    app.unmount();
  });

  it('stops controlled status updates when the owner component unmounts', async () => {
    vi.useFakeTimers();

    let text: Ref<string> | undefined;
    const status = ref('Thinking');
    const effect: TextEffect = {
      enter(nextStatus) {
        return [{ display: textEffectInputValue(nextStatus), durationMs: 0 }];
      },
      transition(from, to) {
        return [
          {
            display: `${textEffectInputValue(from)}->${textEffectInputValue(to)}`,
            durationMs: 0,
          },
        ];
      },
    };

    const app = mountComposable(() => {
      ({ text } = useStatusInk({
        effects: [effect],
        status,
      }));
    });

    expect(text?.value).toBe('Thinking');

    app.unmount();
    status.value = 'Working';
    await nextTick();
    await vi.advanceTimersByTimeAsync(1);

    expect(text?.value).toBe('Thinking');
  });

  it('stops animation when the owner component unmounts', async () => {
    vi.useFakeTimers();

    let text: Ref<string> | undefined;
    const effect: TextEffect = {
      enter(status) {
        return [{ display: textEffectInputValue(status), durationMs: 0 }];
      },
      transition(_from, to) {
        return [{ display: textEffectInputValue(to), durationMs: 0 }];
      },
    };

    const app = mountComposable(() => {
      ({ text } = useStatusInk({
        effects: [effect],
        holdMs: 1,
        statuses: ['One', 'Two'],
        order: 'provided',
      }));
    });

    expect(text?.value).toBe('One');

    app.unmount();
    await vi.advanceTimersByTimeAsync(1);

    expect(text?.value).toBe('One');
  });

  it('restarts from reactive option changes', async () => {
    vi.useFakeTimers();

    let text: Ref<string> | undefined;
    const statuses = ref(['One']);

    const app = mountComposable(() => {
      ({ text } = useStatusInk({
        holdMs: 1,
        statuses,
        loop: false,
        order: 'provided',
        reducedMotion: true,
      }));
    });

    expect(text?.value).toBe('One');

    statuses.value = ['Two'];
    await nextTick();

    expect(text?.value).toBe('Two');

    app.unmount();
  });

  it('restarts from in-place reactive status mutations', async () => {
    vi.useFakeTimers();

    let text: Ref<string> | undefined;
    const statuses = ref(['One']);

    const app = mountComposable(() => {
      ({ text } = useStatusInk({
        holdMs: 1,
        statuses,
        loop: false,
        order: 'provided',
        reducedMotion: true,
      }));
    });

    expect(text?.value).toBe('One');

    statuses.value.splice(0, 1, 'Two');
    await nextTick();

    expect(text?.value).toBe('Two');

    app.unmount();
  });

  it('unwraps in-place reactive range mutations', async () => {
    vi.useFakeTimers();

    const enter = vi.fn<TextEffect['enter']>((status) => [
      { display: textEffectInputValue(status), durationMs: 0 },
    ]);
    const holdMs = ref({ min: 10, max: 20 });
    const effect: TextEffect = {
      enter,
      transition(_from, to) {
        return [{ display: textEffectInputValue(to), durationMs: 0 }];
      },
    };

    const app = mountComposable(() => {
      useStatusInk({
        effects: [effect],
        holdMs,
        statuses: ['One', 'Two'],
        order: 'provided',
      });
    });

    expect(enter).toHaveBeenCalledOnce();

    holdMs.value.min = 30;
    holdMs.value.max = 40;
    await nextTick();

    expect(enter).toHaveBeenCalledTimes(2);

    app.unmount();
  });

  it('restarts from reactive effect changes', async () => {
    const firstEnter = vi.fn<TextEffect['enter']>((status) => [
      { display: `first:${textEffectInputValue(status)}`, durationMs: 0 },
    ]);
    const secondEnter = vi.fn<TextEffect['enter']>((status) => [
      { display: `second:${textEffectInputValue(status)}`, durationMs: 0 },
    ]);
    const firstEffect: TextEffect = {
      enter: firstEnter,
      transition: vi.fn(() => []),
    };
    const secondEffect: TextEffect = {
      enter: secondEnter,
      transition: vi.fn(() => []),
    };
    const effects = ref([firstEffect]);
    let text: Ref<string> | undefined;

    const app = mountComposable(() => {
      ({ text } = useStatusInk({
        effects,
        holdMs: 10,
        statuses: ['One', 'Two'],
        order: 'provided',
      }));
    });

    expect(firstEnter).toHaveBeenCalledOnce();
    expect(text?.value).toBe('first:One');

    effects.value = [secondEffect];
    await nextTick();

    expect(secondEnter).toHaveBeenCalledOnce();
    expect(text?.value).toBe('second:One');

    app.unmount();
  });

  it('stops the previous runner when reactive statuses restart animation', async () => {
    vi.useFakeTimers();

    let text: Ref<string> | undefined;
    const statuses = ref(['One', 'Two']);
    const transitions: string[] = [];
    const effect: TextEffect = {
      enter(status) {
        return [{ display: `enter:${textEffectInputValue(status)}`, durationMs: 0 }];
      },
      transition(from, to) {
        transitions.push(`${textEffectInputValue(from)}->${textEffectInputValue(to)}`);
        return [
          {
            display: `transition:${textEffectInputValue(from)}->${textEffectInputValue(to)}`,
            durationMs: 0,
          },
        ];
      },
    };

    const app = mountComposable(() => {
      ({ text } = useStatusInk({
        effects: [effect],
        holdMs: 10,
        statuses,
        order: 'provided',
      }));
    });

    expect(text?.value).toBe('enter:One');

    statuses.value = ['Three', 'Four'];
    await nextTick();

    expect(text?.value).toBe('enter:Three');

    await vi.advanceTimersByTimeAsync(10);

    expect(text?.value).toBe('transition:Three->Four');
    expect(transitions).toEqual(['Three->Four']);

    app.unmount();
    await vi.advanceTimersByTimeAsync(10);

    expect(transitions).toEqual(['Three->Four']);
  });

  it('uses the OS reduced-motion preference in auto mode', () => {
    stubReducedMotionPreference(true);

    const { app, reducedMotion, text } = mountReducedMotionComposable();

    expect(reducedMotion?.value).toBe(true);
    expect(text?.value).toBe('One');

    app.unmount();
  });

  it('lets explicit reduced-motion options override the OS preference', () => {
    stubReducedMotionPreference(true);

    const forcedAnimation = mountReducedMotionComposable({ reducedMotion: false });
    expect(forcedAnimation.reducedMotion?.value).toBe(false);
    expect(forcedAnimation.text?.value).toBe('enter:One');
    forcedAnimation.app.unmount();

    stubReducedMotionPreference(false);

    const forcedReduced = mountReducedMotionComposable({ reducedMotion: true });
    expect(forcedReduced.reducedMotion?.value).toBe(true);
    expect(forcedReduced.text?.value).toBe('One');
    forcedReduced.app.unmount();
  });

  it('restarts when the OS reduced-motion preference changes and cleans up the listener', async () => {
    vi.useFakeTimers();
    const preference = stubReducedMotionPreference(false);

    const { app, reducedMotion, text } = mountReducedMotionComposable();

    expect(reducedMotion?.value).toBe(false);
    expect(text?.value).toBe('enter:One');

    preference.dispatch(true);
    await nextTick();

    expect(reducedMotion?.value).toBe(true);
    expect(text?.value).toBe('One');

    app.unmount();
    preference.dispatch(false);
    await nextTick();
    await vi.advanceTimersByTimeAsync(1);

    expect(reducedMotion?.value).toBe(true);
    expect(text?.value).toBe('One');
    expect(preference.activeListeners).toBe(0);
  });

  it('removes reduced-motion listeners and prevents restarts after stop', async () => {
    vi.useFakeTimers();
    const preference = stubReducedMotionPreference(false);

    const { app, stop, text } = mountReducedMotionComposable();

    expect(text.value).toBe('enter:One');

    stop();
    preference.dispatch(true);
    await nextTick();
    await vi.advanceTimersByTimeAsync(1);

    expect(text.value).toBe('enter:One');
    expect(preference.activeListeners).toBe(0);

    app.unmount();
  });
});
