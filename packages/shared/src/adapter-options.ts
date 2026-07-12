import type { StatusAnimatorOptions, StatusTransitionOptions } from '@status-ink/core';

import type {
  StatusInkAutonomousControllerOptions,
  StatusInkControlledControllerOptions,
} from './controller';
import type { RunnerTarget } from './runner-reconciler';

export type ReducedMotionPreference = boolean | 'auto';

interface SharedStatusInkOptions {
  effects?: StatusAnimatorOptions['effects'];
  seed?: StatusAnimatorOptions['seed'];
  speed?: StatusAnimatorOptions['speed'];
  reducedMotion?: ReducedMotionPreference;
  random?: StatusAnimatorOptions['random'];
}

export interface ControlledStatusInkOptions extends SharedStatusInkOptions {
  status: StatusTransitionOptions['status'];
  initial?: StatusTransitionOptions['initial'];
  statuses?: never;
  holdMs?: never;
  effectSwitchEvery?: never;
  loop?: never;
  order?: never;
}

export interface AutonomousStatusInkOptions extends SharedStatusInkOptions {
  statuses: StatusAnimatorOptions['statuses'];
  status?: never;
  initial?: never;
  holdMs?: StatusAnimatorOptions['holdMs'];
  effectSwitchEvery?: StatusAnimatorOptions['effectSwitchEvery'];
  loop?: StatusAnimatorOptions['loop'];
  order?: StatusAnimatorOptions['order'];
}

export type StatusInkOptions = AutonomousStatusInkOptions | ControlledStatusInkOptions;

export function resolveRunnerTarget(
  options: StatusInkOptions,
  reducedMotion: boolean,
): RunnerTarget {
  if (isControlledOptions(options)) {
    return {
      kind: 'controlled',
      options: resolveControlledOptions(options, reducedMotion),
      status: options.status,
    };
  }

  return {
    kind: 'autonomous',
    options: resolveAutonomousOptions(options, reducedMotion),
  };
}

function resolveControlledOptions(
  options: ControlledStatusInkOptions,
  reducedMotion: boolean,
): StatusInkControlledControllerOptions {
  const resolved: StatusInkControlledControllerOptions = { reducedMotion };

  if (options.effects !== undefined) resolved.effects = options.effects;
  if (options.initial !== undefined) resolved.initial = options.initial;
  if (options.random !== undefined) resolved.random = options.random;
  if (options.seed !== undefined) resolved.seed = options.seed;
  if (options.speed !== undefined) resolved.speed = options.speed;

  return resolved;
}

function resolveAutonomousOptions(
  options: AutonomousStatusInkOptions,
  reducedMotion: boolean,
): StatusInkAutonomousControllerOptions {
  const resolved: StatusInkAutonomousControllerOptions = {
    reducedMotion,
    statuses: options.statuses,
  };

  if (options.effectSwitchEvery !== undefined) {
    resolved.effectSwitchEvery = options.effectSwitchEvery;
  }
  if (options.effects !== undefined) resolved.effects = options.effects;
  if (options.holdMs !== undefined) resolved.holdMs = options.holdMs;
  if (options.loop !== undefined) resolved.loop = options.loop;
  if (options.order !== undefined) resolved.order = options.order;
  if (options.random !== undefined) resolved.random = options.random;
  if (options.seed !== undefined) resolved.seed = options.seed;
  if (options.speed !== undefined) resolved.speed = options.speed;

  return resolved;
}

function isControlledOptions(options: StatusInkOptions): options is ControlledStatusInkOptions {
  return 'status' in options && options.status !== undefined;
}
