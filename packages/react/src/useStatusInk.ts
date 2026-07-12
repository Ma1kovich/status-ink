import {
  createStatusInkController,
  createRunnerReconciler,
  createReducedMotionObserver,
  initialAnnouncementText,
  initialDisplayText,
  nextAnnouncementText,
  resolveRunnerTarget,
  type AutonomousStatusInkOptions,
  type ControlledStatusInkOptions,
  type RunnerReconciler,
  type StatusInkOptions,
} from '@status-ink/shared';
import { useCallback, useEffect, useRef, useState } from 'react';

export type { ReducedMotionPreference } from '@status-ink/shared';

export type UseControlledStatusInkOptions = ControlledStatusInkOptions;
export type UseAutonomousStatusInkOptions = AutonomousStatusInkOptions;
export type UseStatusInkOptions = StatusInkOptions;

export interface UseStatusInkReturn {
  text: string;
  reducedMotion: boolean;
  stop: (reason?: unknown) => void;
  done: Promise<void>;
}

export function useStatusInk(options: UseStatusInkOptions): UseStatusInkReturn {
  const { announcementText: _announcementText, ...ink } = useStatusInkRendering(options);

  return ink;
}

export interface UseStatusInkRenderingReturn extends UseStatusInkReturn {
  announcementText: string;
}

export function useStatusInkRendering(options: UseStatusInkOptions): UseStatusInkRenderingReturn {
  const [text, setText] = useState(() => initialDisplayText(options));
  const [announcementText, setAnnouncementText] = useState(() => initialAnnouncementText(options));
  const [reducedMotion, setReducedMotion] = useState(
    () => createReducedMotionObserver(options.reducedMotion).value,
  );
  const [done, setDone] = useState<Promise<void>>(Promise.resolve());
  const optionsRef = useRef(options);
  optionsRef.current = options;
  const [{ controller, reconciler }] = useState<{
    controller: ReturnType<typeof createStatusInkController>;
    reconciler: RunnerReconciler;
  }>(() => {
    const controller = createStatusInkController((displayText) => {
      setText(displayText);
      setAnnouncementText((current) =>
        nextAnnouncementText({
          current,
          displayText,
          statusOptions: optionsRef.current,
        }),
      );
    });

    return {
      controller,
      reconciler: createRunnerReconciler(controller),
    };
  });
  // Publishing a new done promise causes a local render, not a caller-owned effects change.
  const ignoreEffectIdentity = useRef(false);

  const resetRunnerSnapshot = useCallback(() => {
    reconciler.reset();
  }, [reconciler]);

  useEffect(() => {
    return createReducedMotionObserver(options.reducedMotion).subscribe(setReducedMotion);
  }, [options.reducedMotion]);

  useEffect(() => {
    const nextDone = reconciler.reconcile(resolveRunnerTarget(options, reducedMotion), {
      ignoreEffectIdentity: ignoreEffectIdentity.current,
    });

    ignoreEffectIdentity.current = false;

    if (nextDone) {
      ignoreEffectIdentity.current = true;
      setDone(nextDone);
    }
  });

  useEffect(() => {
    return () => {
      controller.stop();
      resetRunnerSnapshot();
      ignoreEffectIdentity.current = false;
    };
  }, [controller, resetRunnerSnapshot]);

  const stop = useCallback(
    (reason?: unknown) => {
      controller.stop(reason);
    },
    [controller],
  );

  return {
    announcementText,
    done,
    reducedMotion,
    stop,
    text,
  };
}
