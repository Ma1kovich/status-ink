import type { StatusInkOptions } from './adapter-options';

export interface VisualTreatmentOptions {
  ariaLive?: 'off' | 'polite' | 'assertive' | undefined;
  reducedMotion: boolean;
  shimmer?: boolean | undefined;
  speed?: number | undefined;
}

export interface VisualTreatment {
  ariaLive: 'polite' | 'assertive' | undefined;
  hideDisplayFromAssistiveTechnology: boolean;
  shimmer: boolean;
  shimmerDurationMs: number;
}

export function resolveVisualTreatment(options: VisualTreatmentOptions): VisualTreatment {
  const ariaLive = options.ariaLive === 'off' ? undefined : options.ariaLive;

  return {
    ariaLive,
    hideDisplayFromAssistiveTechnology: ariaLive !== undefined,
    shimmer: (options.shimmer ?? true) && !options.reducedMotion,
    shimmerDurationMs: resolveShimmerDuration(options.speed),
  };
}

export function initialAnnouncementText(options: StatusInkOptions): string {
  if (options.status !== undefined) {
    return options.initial === 'enter' ? '' : options.status;
  }

  return options.statuses[0] ?? '';
}

export function nextAnnouncementText(options: {
  current: string;
  displayText: string;
  statusOptions: StatusInkOptions;
}): string {
  if (options.statusOptions.status !== undefined) {
    return options.displayText === options.statusOptions.status
      ? options.statusOptions.status
      : options.current;
  }

  return options.statusOptions.statuses.includes(options.displayText)
    ? options.displayText
    : options.current;
}

function resolveShimmerDuration(speed: number | undefined): number {
  const resolved = speed ?? 1;

  return Number.isFinite(resolved) && resolved > 0 ? 3_000 / resolved : 3_000;
}
