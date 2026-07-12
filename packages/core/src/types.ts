export type DisplayTextUpdate = (displayText: string) => void;

export interface TextFrame {
  display: string;
  durationMs: number;
}

export interface TextEffectInput {
  readonly length: number;
  at(index: number): string | undefined;
  slice(start?: number, end?: number): string;
}

export interface TextEffect {
  enter(text: TextEffectInput): readonly TextFrame[];
  transition(from: TextEffectInput, to: TextEffectInput): readonly TextFrame[];
}

export interface StatusAnimatorRange {
  min: number;
  max: number;
}

export type StatusOrder = 'seeded' | 'provided';

export interface StatusAnimatorOptions {
  /** Caller-owned statuses for autonomous cycling. */
  statuses: readonly string[];
  /** Optional initial subscriber for display text updates. */
  update?: DisplayTextUpdate;
  /** Stable value used to make status, effect, frame, and timing choices repeatable. */
  seed?: string;
  /** Text effects available to the animator. Defaults to every built-in effect. */
  effects?: readonly TextEffect[];
  /** Milliseconds to hold a full status before moving to the next status. */
  holdMs?: number | StatusAnimatorRange;
  /** Select another effect before every Nth status transition. */
  effectSwitchEvery?: number | StatusAnimatorRange;
  /** Whether ordered statuses cycle forever. Defaults to true. */
  loop?: boolean;
  /** How the animator orders statuses before playback. Defaults to seeded. */
  order?: StatusOrder;
  /** Positive playback speed factor for effect frames. */
  speed?: number;
  /** Skip effect frames while still cycling full statuses over time. */
  reducedMotion?: boolean;
  /** Caller-owned random source for tests or direct repeatability control. */
  random?: () => number;
  /** External cancellation signal. */
  signal?: AbortSignal;
}

export interface StatusAnimator {
  subscribe(update: DisplayTextUpdate): () => void;
  stop(reason?: unknown): void;
  done: Promise<void>;
}

export type StatusTransitionInitial = 'static' | 'enter';

export interface StatusTransitionOptions {
  /** Caller-owned current status for controlled updates. */
  status: string;
  /** Whether the initial status renders directly or enters through an effect. Defaults to static. */
  initial?: StatusTransitionInitial;
  /** Optional initial subscriber for display text updates. */
  update?: DisplayTextUpdate;
  /** Stable value used to make effect and frame choices repeatable. */
  seed?: string;
  /** Text effects available to the transition. Defaults to every built-in effect. */
  effects?: readonly TextEffect[];
  /** Positive playback speed factor for effect frames. */
  speed?: number;
  /** Skip effect frames while still publishing status updates. */
  reducedMotion?: boolean;
  /** Caller-owned random source for tests or direct repeatability control. */
  random?: () => number;
  /** External cancellation signal. */
  signal?: AbortSignal;
}

export interface StatusTransition {
  update(status: string): void;
  subscribe(update: DisplayTextUpdate): () => void;
  stop(reason?: unknown): void;
  done: Promise<void>;
}
