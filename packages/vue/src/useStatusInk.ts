import { type StatusAnimatorOptions, type StatusTransitionOptions } from '@status-ink/core';
import {
  createRunnerReconciler,
  createStatusInkController,
  createReducedMotionObserver,
  initialAnnouncementText,
  initialDisplayText,
  nextAnnouncementText,
  resolveRunnerTarget,
  type ReducedMotionPreference,
  type StatusInkOptions,
} from '@status-ink/shared';
import {
  getCurrentScope,
  onMounted,
  onScopeDispose,
  readonly,
  ref,
  shallowRef,
  toValue,
  watch,
  type MaybeRefOrGetter,
  type Ref,
} from 'vue';

export type { ReducedMotionPreference } from '@status-ink/shared';

interface SharedUseStatusInkOptions {
  effects?: MaybeRefOrGetter<StatusAnimatorOptions['effects']>;
  seed?: MaybeRefOrGetter<StatusAnimatorOptions['seed']>;
  speed?: MaybeRefOrGetter<StatusAnimatorOptions['speed']>;
  reducedMotion?: MaybeRefOrGetter<ReducedMotionPreference>;
  random?: StatusAnimatorOptions['random'];
}

export interface UseControlledStatusInkOptions extends SharedUseStatusInkOptions {
  status: MaybeRefOrGetter<StatusTransitionOptions['status']>;
  initial?: MaybeRefOrGetter<StatusTransitionOptions['initial']>;
  statuses?: never;
  holdMs?: never;
  effectSwitchEvery?: never;
  loop?: never;
  order?: never;
}

export interface UseAutonomousStatusInkOptions extends SharedUseStatusInkOptions {
  statuses: MaybeRefOrGetter<StatusAnimatorOptions['statuses']>;
  status?: never;
  initial?: never;
  holdMs?: MaybeRefOrGetter<StatusAnimatorOptions['holdMs']>;
  effectSwitchEvery?: MaybeRefOrGetter<StatusAnimatorOptions['effectSwitchEvery']>;
  loop?: MaybeRefOrGetter<StatusAnimatorOptions['loop']>;
  order?: MaybeRefOrGetter<StatusAnimatorOptions['order']>;
}

export type UseStatusInkOptions = UseAutonomousStatusInkOptions | UseControlledStatusInkOptions;

export interface UseStatusInkReturn {
  text: Readonly<Ref<string>>;
  reducedMotion: Readonly<Ref<boolean>>;
  stop: (reason?: unknown) => void;
  done: Readonly<Ref<Promise<void>>>;
}

export function useStatusInk(options: UseStatusInkOptions): UseStatusInkReturn {
  const { announcementText: _announcementText, ...ink } = useStatusInkRendering(options);

  return ink;
}

export interface UseStatusInkRenderingReturn extends UseStatusInkReturn {
  announcementText: Readonly<Ref<string>>;
}

export function useStatusInkRendering(options: UseStatusInkOptions): UseStatusInkRenderingReturn {
  const initialOptions = resolveReactiveOptions(options);
  const text = ref(initialDisplayText(initialOptions));
  const announcementText = ref(initialAnnouncementText(initialOptions));
  const reducedMotion = ref(
    createReducedMotionObserver(resolveOptional(options.reducedMotion)).value,
  );
  const done = shallowRef<Promise<void>>(Promise.resolve());
  const controller = createStatusInkController((nextDisplay) => {
    text.value = nextDisplay;
    announcementText.value = nextAnnouncementText({
      current: announcementText.value,
      displayText: nextDisplay,
      statusOptions: resolveReactiveOptions(options),
    });
  });
  const reconciler = createRunnerReconciler(controller);
  let stopMotionPreference: (() => void) | undefined;
  let stopMotionPreferenceWatcher: (() => void) | undefined;
  let stopRunnerWatcher: (() => void) | undefined;

  const stop = (reason?: unknown): void => {
    stopMotionPreferenceWatcher?.();
    stopMotionPreferenceWatcher = undefined;
    stopMotionPreference?.();
    stopMotionPreference = undefined;
    stopRunnerWatcher?.();
    stopRunnerWatcher = undefined;
    controller.stop(reason);
    reconciler.reset();
  };

  const setMotionPreference = (preference: ReducedMotionPreference): void => {
    stopMotionPreference?.();
    stopMotionPreference = createReducedMotionObserver(preference).subscribe((matches) => {
      reducedMotion.value = matches;
    });
  };

  const start = (): void => {
    stopMotionPreferenceWatcher = watch(
      () => resolveOptional(options.reducedMotion) ?? 'auto',
      setMotionPreference,
      { immediate: true },
    );

    stopRunnerWatcher = watch(
      () => resolveRunnerTarget(resolveReactiveOptions(options), reducedMotion.value),
      (target) => {
        const nextDone = reconciler.reconcile(target);

        if (nextDone) {
          done.value = nextDone;
        }
      },
      {
        deep: true,
        immediate: true,
      },
    );
  };

  if (getCurrentScope()) {
    onMounted(start);
    onScopeDispose(stop);
  } else {
    start();
  }

  return {
    announcementText: readonly(announcementText),
    done: readonly(done),
    reducedMotion: readonly(reducedMotion),
    stop,
    text: readonly(text),
  };
}

function resolveReactiveOptions(options: UseStatusInkOptions): StatusInkOptions {
  const effects = snapshotArray(resolveOptional(options.effects));
  const reducedMotion = resolveOptional(options.reducedMotion);
  const seed = resolveOptional(options.seed);
  const speed = resolveOptional(options.speed);
  const sharedOptions = {
    ...(effects === undefined ? {} : { effects }),
    ...(options.random === undefined ? {} : { random: options.random }),
    ...(reducedMotion === undefined ? {} : { reducedMotion }),
    ...(seed === undefined ? {} : { seed }),
    ...(speed === undefined ? {} : { speed }),
  };
  const status = resolveOptional(options.status);

  if (status !== undefined) {
    const initial = resolveOptional(options.initial);

    return {
      ...sharedOptions,
      ...(initial === undefined ? {} : { initial }),
      status,
    };
  }

  const autonomousOptions = options as UseAutonomousStatusInkOptions;
  const effectSwitchEvery = snapshotRange(resolveOptional(autonomousOptions.effectSwitchEvery));
  const holdMs = snapshotRange(resolveOptional(autonomousOptions.holdMs));
  const loop = resolveOptional(autonomousOptions.loop);
  const order = resolveOptional(autonomousOptions.order);
  const statuses = toValue(autonomousOptions.statuses);

  return {
    ...sharedOptions,
    ...(effectSwitchEvery === undefined ? {} : { effectSwitchEvery }),
    ...(holdMs === undefined ? {} : { holdMs }),
    ...(loop === undefined ? {} : { loop }),
    ...(order === undefined ? {} : { order }),
    statuses: snapshotArray(statuses),
  };
}

function snapshotArray<T>(value: readonly T[]): readonly T[];
function snapshotArray<T>(value: readonly T[] | undefined): readonly T[] | undefined;
function snapshotArray<T>(value: readonly T[] | undefined): readonly T[] | undefined {
  return value === undefined ? undefined : [...value];
}

function snapshotRange(value: StatusAnimatorOptions['holdMs']): StatusAnimatorOptions['holdMs'] {
  return typeof value === 'object' ? { ...value } : value;
}

function resolveOptional<T>(value: MaybeRefOrGetter<T> | undefined): T | undefined {
  return value === undefined ? undefined : toValue(value);
}
