import {
  startStatusAnimator,
  startStatusTransition,
  type StatusAnimator,
  type StatusAnimatorOptions,
  type StatusTransition,
  type StatusTransitionOptions,
} from '@status-ink/core';

export type StatusInkControlledControllerOptions = Omit<
  StatusTransitionOptions,
  'status' | 'update'
>;

export type StatusInkAutonomousControllerOptions = Omit<StatusAnimatorOptions, 'update'>;

export interface StatusInkController {
  done(): Promise<void>;
  restartAutonomous(options: StatusInkAutonomousControllerOptions): void;
  restartControlled(status: string, options: StatusInkControlledControllerOptions): void;
  stop(reason?: unknown): void;
  updateControlledStatus(status: string): void;
}

export function createStatusInkController(
  update: (displayText: string) => void,
): StatusInkController {
  let runner: StatusAnimator | StatusTransition | undefined;
  let transition: StatusTransition | undefined;
  let done = Promise.resolve();

  const stopRunner = (reason?: unknown): void => {
    runner?.stop(reason);
    runner = undefined;
    transition = undefined;
  };

  return {
    done() {
      return done;
    },
    restartAutonomous(options) {
      stopRunner();
      runner = startStatusAnimator({ ...options, update });
      done = runner.done;
    },
    restartControlled(status, options) {
      stopRunner();
      transition = startStatusTransition({ ...options, status, update });
      runner = transition;
      done = transition.done;
    },
    stop(reason) {
      stopRunner(reason);
    },
    updateControlledStatus(status) {
      transition?.update(status);
    },
  };
}
