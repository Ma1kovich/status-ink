export {
  resolveRunnerTarget,
  type AutonomousStatusInkOptions,
  type ControlledStatusInkOptions,
  type ReducedMotionPreference,
  type StatusInkOptions,
} from './adapter-options';
export {
  createStatusInkController,
  type StatusInkAutonomousControllerOptions,
  type StatusInkControlledControllerOptions,
  type StatusInkController,
} from './controller';
export {
  createRunnerReconciler,
  type RunnerReconciler,
  type RunnerTarget,
} from './runner-reconciler';
export { createReducedMotionObserver, type ReducedMotionObserver } from './reduced-motion-observer';
export {
  initialAnnouncementText,
  nextAnnouncementText,
  resolveVisualTreatment,
  type VisualTreatment,
  type VisualTreatmentOptions,
} from './visual-treatment';

export function initialDisplayText(options: {
  status?: string;
  statuses?: readonly string[];
}): string {
  if (options.status !== undefined) {
    return options.status;
  }

  return options.statuses?.[0] ?? '';
}
