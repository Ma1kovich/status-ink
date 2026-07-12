import {
  createRunnerReconciler,
  createStatusInkController,
  createReducedMotionObserver,
  initialAnnouncementText,
  initialDisplayText,
  nextAnnouncementText,
  resolveRunnerTarget,
  type AutonomousStatusInkOptions,
  type ControlledStatusInkOptions,
  type StatusInkOptions,
} from '@status-ink/shared';
import { onDestroy } from 'svelte';

export type { ReducedMotionPreference } from '@status-ink/shared';

export type UseControlledStatusInkOptions = ControlledStatusInkOptions;
export type UseAutonomousStatusInkOptions = AutonomousStatusInkOptions;
export type UseStatusInkOptions = StatusInkOptions;

export interface UseStatusInkReturn {
  readonly text: string;
  readonly reducedMotion: boolean;
  readonly done: Promise<void>;
  stop(reason?: unknown): void;
}

export function useStatusInk(options: () => UseStatusInkOptions): UseStatusInkReturn {
  const ink = useStatusInkRendering(options);

  return {
    get done() {
      return ink.done;
    },
    get reducedMotion() {
      return ink.reducedMotion;
    },
    stop(reason?: unknown) {
      ink.stop(reason);
    },
    get text() {
      return ink.text;
    },
  };
}

export interface UseStatusInkRenderingReturn extends UseStatusInkReturn {
  readonly announcementText: string;
}

export function useStatusInkRendering(
  options: () => UseStatusInkOptions,
): UseStatusInkRenderingReturn {
  const initialOptions = options();
  let text = $state(initialDisplayText(initialOptions));
  let announcementText = $state(initialAnnouncementText(initialOptions));
  let reducedMotion = $state(createReducedMotionObserver(initialOptions.reducedMotion).value);
  let done = $state<Promise<void>>(Promise.resolve());
  const controller = createStatusInkController((nextDisplay) => {
    text = nextDisplay;
    announcementText = nextAnnouncementText({
      current: announcementText,
      displayText: nextDisplay,
      statusOptions: options(),
    });
  });
  const reconciler = createRunnerReconciler(controller);

  $effect(() => {
    return createReducedMotionObserver(options().reducedMotion).subscribe((matches) => {
      reducedMotion = matches;
    });
  });

  $effect(() => {
    const nextDone = reconciler.reconcile(resolveRunnerTarget(options(), reducedMotion));

    if (nextDone) {
      done = nextDone;
    }
  });

  onDestroy(() => {
    controller.stop();
  });

  return {
    get announcementText() {
      return announcementText;
    },
    get done() {
      return done;
    },
    get reducedMotion() {
      return reducedMotion;
    },
    stop(reason?: unknown) {
      controller.stop(reason);
    },
    get text() {
      return text;
    },
  };
}
