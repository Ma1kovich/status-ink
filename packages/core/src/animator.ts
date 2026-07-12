import { createBuiltInEffects } from './effects';
import { createFramePublisher, playFrames } from './playback';
import { createSeededRandom, randomIndex, readRandom, type RandomSource } from './random';
import { createTextEffectInput } from './text-segmentation';
import { delay } from './timing';
import type {
  DisplayTextUpdate,
  StatusAnimator,
  StatusAnimatorOptions,
  TextEffect,
  StatusOrder,
} from './types';

interface NormalizedNumberRange {
  min: number;
  max: number;
}

interface NormalizedAnimatorOptions {
  statuses: readonly string[];
  effects: readonly TextEffect[];
  hold: NormalizedNumberRange;
  effectSwitchEvery: NormalizedNumberRange;
  loop: boolean;
  order: StatusOrder;
  speed: number;
  reducedMotion: boolean;
}

interface RandomStreams {
  statuses: RandomSource;
  effects: RandomSource;
  effectSwitchEvery: RandomSource;
  frames: RandomSource;
  hold: RandomSource;
}

const DEFAULT_HOLD_MS: NormalizedNumberRange = { min: 5000, max: 10000 };
const DEFAULT_EFFECT_SWITCH_EVERY: NormalizedNumberRange = { min: 2, max: 2 };

export function startStatusAnimator(options: StatusAnimatorOptions): StatusAnimator {
  const seed = options.seed ?? '';
  const random = createRandomStreams(seed, options.random);
  const normalizedOptions = normalizeOptions(options, random.frames);
  const controller = new AbortController();
  const externalSignal = options.signal;
  const publisher = createFramePublisher();

  if (options.update) {
    publisher.subscribe(options.update);
  }

  if (externalSignal?.aborted) {
    controller.abort(externalSignal.reason);
  } else {
    externalSignal?.addEventListener('abort', () => controller.abort(externalSignal.reason), {
      once: true,
    });
  }

  const done = runStatusAnimator({
    statuses: normalizedOptions.statuses,
    publish: (display) => publisher.publish(display),
    effects: normalizedOptions.effects,
    hold: normalizedOptions.hold,
    effectSwitchEvery: normalizedOptions.effectSwitchEvery,
    loop: normalizedOptions.loop,
    order: normalizedOptions.order,
    speed: normalizedOptions.speed,
    reducedMotion: normalizedOptions.reducedMotion,
    random,
    signal: controller.signal,
  })
    .catch((error: unknown) => {
      if (controller.signal.aborted && Object.is(error, controller.signal.reason)) {
        return;
      }

      throw error;
    })
    .finally(() => {
      publisher.clear();
    });

  return {
    subscribe(update) {
      return publisher.subscribe(update);
    },
    stop(reason?: unknown) {
      publisher.clear();
      controller.abort(reason);
    },
    done,
  };
}

function normalizeOptions(
  options: StatusAnimatorOptions,
  effectRandom: RandomSource,
): NormalizedAnimatorOptions {
  const reducedMotion = options.reducedMotion ?? false;

  return {
    statuses: normalizeStatuses(options.statuses),
    effects: reducedMotion
      ? (options.effects ?? [])
      : normalizeEffects(options.effects, effectRandom),
    hold: normalizeHoldMs(options.holdMs),
    effectSwitchEvery: normalizeEffectSwitchEvery(options.effectSwitchEvery),
    loop: options.loop ?? true,
    order: normalizeOrder(options.order),
    speed: normalizeSpeed(options.speed),
    reducedMotion,
  };
}

function normalizeStatuses(statuses: readonly string[]): readonly string[] {
  if (statuses.length === 0) {
    throw new Error('startStatusAnimator requires at least one status.');
  }

  return statuses;
}

function normalizeEffects(
  effects: readonly TextEffect[] | undefined,
  random: () => number,
): readonly TextEffect[] {
  const normalized = effects ?? createBuiltInEffects(random);

  if (normalized.length === 0) {
    throw new Error('startStatusAnimator requires at least one effect.');
  }

  return normalized;
}

function normalizeHoldMs(holdMs: StatusAnimatorOptions['holdMs']): NormalizedNumberRange {
  if (holdMs === undefined) {
    return DEFAULT_HOLD_MS;
  }

  if (typeof holdMs === 'number') {
    assertFiniteNonNegative(holdMs, 'holdMs');
    return { min: holdMs, max: holdMs };
  }

  assertFiniteNonNegative(holdMs.min, 'holdMs.min');
  assertFiniteNonNegative(holdMs.max, 'holdMs.max');

  if (holdMs.min > holdMs.max) {
    throw new Error('holdMs.min must be less than or equal to holdMs.max.');
  }

  return holdMs;
}

function normalizeEffectSwitchEvery(
  effectSwitchEvery: StatusAnimatorOptions['effectSwitchEvery'],
): NormalizedNumberRange {
  if (effectSwitchEvery === undefined) {
    return DEFAULT_EFFECT_SWITCH_EVERY;
  }

  if (typeof effectSwitchEvery === 'number') {
    assertPositiveInteger(effectSwitchEvery, 'effectSwitchEvery');
    return { min: effectSwitchEvery, max: effectSwitchEvery };
  }

  assertPositiveInteger(effectSwitchEvery.min, 'effectSwitchEvery.min');
  assertPositiveInteger(effectSwitchEvery.max, 'effectSwitchEvery.max');

  if (effectSwitchEvery.min > effectSwitchEvery.max) {
    throw new Error('effectSwitchEvery.min must be less than or equal to effectSwitchEvery.max.');
  }

  return effectSwitchEvery;
}

function normalizeOrder(order: StatusAnimatorOptions['order'] = 'seeded'): StatusOrder {
  if (order !== 'seeded' && order !== 'provided') {
    throw new Error('order must be "seeded" or "provided".');
  }

  return order;
}

function normalizeSpeed(speed = 1): number {
  if (!Number.isFinite(speed) || speed <= 0) {
    throw new Error('speed must be a finite number greater than 0.');
  }

  return speed;
}

function assertFiniteNonNegative(value: number, name: string): void {
  if (!Number.isFinite(value) || value < 0) {
    throw new Error(`${name} must be a finite number greater than or equal to 0.`);
  }
}

function assertPositiveInteger(value: number, name: string): void {
  if (!Number.isInteger(value) || value < 1) {
    throw new Error(`${name} must be an integer greater than 0.`);
  }
}

function createRandomStreams(seed: string, random?: RandomSource): RandomStreams {
  if (random) {
    const normalized = normalizeRandom(random);
    return {
      statuses: normalized,
      effects: normalized,
      effectSwitchEvery: normalized,
      frames: normalized,
      hold: normalized,
    };
  }

  return {
    statuses: createSeededRandom(`${seed}:statuses`),
    effects: createSeededRandom(`${seed}:effects`),
    effectSwitchEvery: createSeededRandom(`${seed}:effect-switch-every`),
    frames: createSeededRandom(`${seed}:frames`),
    hold: createSeededRandom(`${seed}:hold`),
  };
}

function normalizeRandom(random: RandomSource): RandomSource {
  return () => readRandom(random);
}

function orderedStatuses(
  statuses: readonly string[],
  order: StatusOrder,
  random: RandomSource,
): readonly string[] {
  if (order === 'provided') {
    return statuses;
  }

  const start = randomIndex(statuses.length, random);
  return statuses.map((_, i) => statuses[(start + i) % statuses.length] as string);
}

function pickEffect(effects: readonly TextEffect[], random: RandomSource): TextEffect {
  return effects[randomIndex(effects.length, random)] as TextEffect;
}

function randomHold(hold: NormalizedNumberRange, random: RandomSource): number {
  return hold.min + readRandom(random) * (hold.max - hold.min);
}

function randomInteger(range: NormalizedNumberRange, random: RandomSource): number {
  if (range.min === range.max) {
    return range.min;
  }

  return range.min + randomIndex(range.max - range.min + 1, random);
}

async function runStatusAnimator(options: {
  statuses: readonly string[];
  publish: DisplayTextUpdate;
  effects: readonly TextEffect[];
  hold: NormalizedNumberRange;
  effectSwitchEvery: NormalizedNumberRange;
  loop: boolean;
  order: StatusOrder;
  speed: number;
  reducedMotion: boolean;
  random: RandomStreams;
  signal: AbortSignal;
}): Promise<void> {
  const statuses = orderedStatuses(options.statuses, options.order, options.random.statuses);

  if (options.reducedMotion) {
    await runReducedMotionStatusAnimator({ ...options, statuses });
    return;
  }

  let statusIndex = 0;
  let effect = pickEffect(options.effects, options.random.effects);
  let effectSwitchEvery = randomInteger(
    options.effectSwitchEvery,
    options.random.effectSwitchEvery,
  );
  let transitionsWithCurrentEffect = 0;

  await playFrames(
    effect.enter(createTextEffectInput(statuses[0] as string)),
    options.publish,
    options.signal,
    options.speed,
  );

  while (true) {
    const nextStatusIndex = nextStatusIndexFor(statusIndex, statuses.length, options.loop);

    if (nextStatusIndex === undefined) {
      return;
    }

    await delay(randomHold(options.hold, options.random.hold), options.signal);

    const from = statuses[statusIndex % statuses.length] as string;
    const to = statuses[nextStatusIndex % statuses.length] as string;
    transitionsWithCurrentEffect++;

    if (transitionsWithCurrentEffect >= effectSwitchEvery) {
      effect = pickEffect(options.effects, options.random.effects);
      effectSwitchEvery = randomInteger(
        options.effectSwitchEvery,
        options.random.effectSwitchEvery,
      );
      transitionsWithCurrentEffect = 0;
    }

    await playFrames(
      effect.transition(createTextEffectInput(from), createTextEffectInput(to)),
      options.publish,
      options.signal,
      options.speed,
    );
    statusIndex = nextStatusIndex;
  }
}

async function runReducedMotionStatusAnimator(options: {
  statuses: readonly string[];
  publish: DisplayTextUpdate;
  hold: NormalizedNumberRange;
  loop: boolean;
  random: RandomStreams;
  signal: AbortSignal;
}): Promise<void> {
  let statusIndex = 0;

  publishStatus(options.statuses, statusIndex, options.publish, options.signal);

  while (true) {
    const nextStatusIndex = nextStatusIndexFor(statusIndex, options.statuses.length, options.loop);

    if (nextStatusIndex === undefined) {
      return;
    }

    await delay(randomHold(options.hold, options.random.hold), options.signal);
    publishStatus(options.statuses, nextStatusIndex, options.publish, options.signal);
    statusIndex = nextStatusIndex;
  }
}

function nextStatusIndexFor(
  statusIndex: number,
  statusCount: number,
  loop: boolean,
): number | undefined {
  const nextStatusIndex = statusIndex + 1;

  if (!loop && nextStatusIndex >= statusCount) {
    return undefined;
  }

  return nextStatusIndex;
}

function publishStatus(
  statuses: readonly string[],
  statusIndex: number,
  update: DisplayTextUpdate,
  signal: AbortSignal,
): void {
  if (signal.aborted) {
    throw signal.reason;
  }

  update(statuses[statusIndex % statuses.length] as string);
}
