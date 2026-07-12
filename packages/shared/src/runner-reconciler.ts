import type {
  StatusInkAutonomousControllerOptions,
  StatusInkControlledControllerOptions,
  StatusInkController,
} from './controller';

type ControlledRunnerOptions = StatusInkControlledControllerOptions;

export type RunnerTarget =
  | { kind: 'autonomous'; options: StatusInkAutonomousControllerOptions }
  | { kind: 'controlled'; options: ControlledRunnerOptions; status: string };

export interface RunnerReconciler {
  reconcile(
    target: RunnerTarget,
    context?: { ignoreEffectIdentity: boolean },
  ): Promise<void> | undefined;
  reset(): void;
}

export function createRunnerReconciler(controller: StatusInkController): RunnerReconciler {
  let snapshot: RunnerTarget | undefined;

  return {
    reconcile(target, context) {
      if (target.kind === 'controlled') {
        const shouldRestart =
          snapshot?.kind !== 'controlled' ||
          !sameControlledOptions(
            snapshot.options,
            target.options,
            context?.ignoreEffectIdentity ?? false,
          );

        if (shouldRestart) {
          controller.restartControlled(target.status, target.options);
          snapshot = target;
          return controller.done();
        }

        if (snapshot?.kind !== 'controlled' || snapshot.status !== target.status) {
          controller.updateControlledStatus(target.status);
        }

        snapshot = target;
        return undefined;
      }

      const shouldRestart =
        snapshot?.kind !== 'autonomous' ||
        !sameAutonomousOptions(
          snapshot.options,
          target.options,
          context?.ignoreEffectIdentity ?? false,
        );

      if (shouldRestart) {
        controller.restartAutonomous(target.options);
        snapshot = target;
        return controller.done();
      }

      snapshot = target;
      return undefined;
    },
    reset() {
      snapshot = undefined;
    },
  };
}

function sameControlledOptions(
  previous: ControlledRunnerOptions,
  next: ControlledRunnerOptions,
  ignoreEffectIdentity: boolean,
): boolean {
  return (
    (ignoreEffectIdentity || sameEffects(previous.effects, next.effects)) &&
    sameControlledOptionsExceptEffects(previous, next)
  );
}

function sameAutonomousOptions(
  previous: StatusInkAutonomousControllerOptions,
  next: StatusInkAutonomousControllerOptions,
  ignoreEffectIdentity: boolean,
): boolean {
  return (
    (ignoreEffectIdentity || sameEffects(previous.effects, next.effects)) &&
    sameAutonomousOptionsExceptEffects(previous, next)
  );
}

function sameControlledOptionsExceptEffects(
  previous: ControlledRunnerOptions,
  next: ControlledRunnerOptions,
): boolean {
  return (
    previous.initial === next.initial &&
    previous.random === next.random &&
    previous.reducedMotion === next.reducedMotion &&
    previous.seed === next.seed &&
    previous.speed === next.speed
  );
}

function sameAutonomousOptionsExceptEffects(
  previous: StatusInkAutonomousControllerOptions,
  next: StatusInkAutonomousControllerOptions,
): boolean {
  return (
    sameStatuses(previous.statuses, next.statuses) &&
    sameRange(previous.effectSwitchEvery, next.effectSwitchEvery) &&
    sameRange(previous.holdMs, next.holdMs) &&
    previous.loop === next.loop &&
    previous.order === next.order &&
    previous.random === next.random &&
    previous.reducedMotion === next.reducedMotion &&
    previous.seed === next.seed &&
    previous.speed === next.speed
  );
}

function sameStatuses(
  previous: readonly string[] | undefined,
  next: readonly string[] | undefined,
): boolean {
  if (previous === next) return true;
  if (!previous || !next || previous.length !== next.length) return false;
  return previous.every((status, index) => status === next[index]);
}

function sameEffects(
  previous: StatusInkAutonomousControllerOptions['effects'],
  next: StatusInkAutonomousControllerOptions['effects'],
): boolean {
  if (previous === next) return true;
  if (!previous || !next || previous.length !== next.length) return false;
  return previous.every((effect, index) => effect === next[index]);
}

function sameRange(
  previous: StatusInkAutonomousControllerOptions['holdMs'],
  next: StatusInkAutonomousControllerOptions['holdMs'],
): boolean {
  if (previous === next) return true;
  if (typeof previous === 'number' || typeof next === 'number' || !previous || !next) return false;
  return previous.min === next.min && previous.max === next.max;
}
