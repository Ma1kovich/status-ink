import { createBuiltInEffects } from './effects';
import { createFramePublisher, playFrames } from './playback';
import { createSeededRandom, randomIndex, readRandom, type RandomSource } from './random';
import { createTextEffectInput } from './text-segmentation';
import type {
  DisplayTextUpdate,
  StatusTransition,
  StatusTransitionInitial,
  StatusTransitionOptions,
  TextEffect,
} from './types';

interface NormalizedStatusTransitionOptions {
  status: string;
  effects: readonly TextEffect[];
  initial: StatusTransitionInitial;
  reducedMotion: boolean;
  speed: number;
}

interface RandomStreams {
  effects: RandomSource;
  frames: RandomSource;
}

export function startStatusTransition(options: StatusTransitionOptions): StatusTransition {
  const seed = options.seed ?? '';
  const random = createRandomStreams(seed, options.random);
  const normalizedOptions = normalizeOptions(options, random.frames);
  const controller = new AbortController();
  const externalSignal = options.signal;
  const publisher = createFramePublisher();
  let currentDisplay = normalizedOptions.status;
  let activeController: AbortController | undefined;
  let stopped = false;
  let doneResolve!: () => void;
  let doneReject!: (reason?: unknown) => void;
  let doneSettled = false;
  const done = new Promise<void>((resolve, reject) => {
    doneResolve = resolve;
    doneReject = reject;
  });

  const settleDone = (reason?: unknown): void => {
    if (doneSettled) {
      return;
    }

    doneSettled = true;

    if (reason === undefined) {
      doneResolve();
    } else {
      doneReject(reason);
    }
  };

  const publish = (displayText: string): void => {
    currentDisplay = displayText;
    publisher.publish(displayText);
  };

  const fail = (error: unknown): void => {
    stopped = true;
    activeController?.abort(error);
    controller.abort(error);
    publisher.clear();
    settleDone(error);
  };

  const publishDirect = (displayText: string): void => {
    try {
      publish(displayText);
    } catch (error: unknown) {
      fail(error);
    }
  };

  const playLatest = (frames: ReturnType<TextEffect['enter']>): void => {
    activeController?.abort();
    const playbackController = new AbortController();
    activeController = playbackController;

    playFrames(frames, publish, playbackController.signal, normalizedOptions.speed)
      .catch((error: unknown) => {
        if (
          playbackController.signal.aborted &&
          Object.is(error, playbackController.signal.reason)
        ) {
          return;
        }

        fail(error);
      })
      .finally(() => {
        if (activeController === playbackController) {
          activeController = undefined;
        }
      });
  };

  const stop = (reason?: unknown): void => {
    if (stopped) {
      return;
    }

    stopped = true;
    publisher.clear();
    activeController?.abort(reason);
    controller.abort(reason);
    settleDone();
  };

  if (options.update) {
    publisher.subscribe(options.update);
  }

  if (externalSignal?.aborted) {
    stop(externalSignal.reason);
  } else {
    externalSignal?.addEventListener('abort', () => stop(externalSignal.reason), {
      once: true,
    });
  }

  if (!stopped) {
    if (normalizedOptions.reducedMotion || normalizedOptions.initial === 'static') {
      publishDirect(normalizedOptions.status);
    } else {
      playLatest(
        pickEffect(normalizedOptions.effects, random.effects).enter(
          createTextEffectInput(normalizedOptions.status),
        ),
      );
    }
  }

  return {
    update(status) {
      if (stopped) {
        return;
      }

      if (normalizedOptions.reducedMotion) {
        activeController?.abort();
        publishDirect(status);
        return;
      }

      const from = currentDisplay;
      playLatest(
        pickEffect(normalizedOptions.effects, random.effects).transition(
          createTextEffectInput(from),
          createTextEffectInput(status),
        ),
      );
    },
    subscribe(update: DisplayTextUpdate) {
      return publisher.subscribe(update);
    },
    stop,
    done,
  };
}

function normalizeOptions(
  options: StatusTransitionOptions,
  effectRandom: RandomSource,
): NormalizedStatusTransitionOptions {
  const reducedMotion = options.reducedMotion ?? false;

  return {
    status: options.status,
    effects: reducedMotion
      ? (options.effects ?? [])
      : normalizeEffects(options.effects, effectRandom),
    initial: normalizeInitial(options.initial),
    speed: normalizeSpeed(options.speed),
    reducedMotion,
  };
}

function normalizeEffects(
  effects: readonly TextEffect[] | undefined,
  random: () => number,
): readonly TextEffect[] {
  const normalized = effects ?? createBuiltInEffects(random);

  if (normalized.length === 0) {
    throw new Error('startStatusTransition requires at least one effect.');
  }

  return normalized;
}

function normalizeInitial(
  initial: StatusTransitionOptions['initial'] = 'static',
): StatusTransitionInitial {
  if (initial !== 'static' && initial !== 'enter') {
    throw new Error('initial must be "static" or "enter".');
  }

  return initial;
}

function normalizeSpeed(speed = 1): number {
  if (!Number.isFinite(speed) || speed <= 0) {
    throw new Error('speed must be a finite number greater than 0.');
  }

  return speed;
}

function createRandomStreams(seed: string, random?: RandomSource): RandomStreams {
  if (random) {
    const normalized = normalizeRandom(random);
    return {
      effects: normalized,
      frames: normalized,
    };
  }

  return {
    effects: createSeededRandom(`${seed}:controlled-effects`),
    frames: createSeededRandom(`${seed}:controlled-frames`),
  };
}

function normalizeRandom(random: RandomSource): RandomSource {
  return () => readRandom(random);
}

function pickEffect(effects: readonly TextEffect[], random: RandomSource): TextEffect {
  return effects[randomIndex(effects.length, random)] as TextEffect;
}
