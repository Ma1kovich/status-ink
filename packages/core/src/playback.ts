import { delay } from './timing';
import type { DisplayTextUpdate, TextFrame } from './types';

export function createFramePublisher(): {
  publish(displayText: string): void;
  subscribe(update: DisplayTextUpdate): () => void;
  clear(): void;
} {
  const subscribers = new Set<DisplayTextUpdate>();
  let latestDisplay: string | undefined;
  let closed = false;

  return {
    publish(displayText) {
      if (closed) {
        return;
      }

      latestDisplay = displayText;

      let publishError: unknown;
      const activeSubscribers = Array.from(subscribers);

      for (const subscriber of activeSubscribers) {
        if (closed) {
          break;
        }

        if (!subscribers.has(subscriber)) {
          continue;
        }

        try {
          subscriber(displayText);
        } catch (error: unknown) {
          publishError ??= error;
        }
      }

      if (publishError !== undefined) {
        throw publishError;
      }
    },
    subscribe(update) {
      if (closed) {
        return () => undefined;
      }

      subscribers.add(update);

      if (latestDisplay !== undefined) {
        update(latestDisplay);
      }

      return () => {
        subscribers.delete(update);
      };
    },
    clear() {
      closed = true;
      subscribers.clear();
    },
  };
}

export async function playFrames(
  frames: readonly TextFrame[],
  update: DisplayTextUpdate,
  signal: AbortSignal,
  speed: number,
): Promise<void> {
  for (const frame of frames) {
    if (signal.aborted) {
      throw signal.reason;
    }

    assertValidFrameDuration(frame.durationMs);
    update(frame.display);

    const durationMs = frame.durationMs / speed;

    if (durationMs > 0) {
      await delay(durationMs, signal);
    }
  }
}

export function assertValidFrameDuration(durationMs: number): void {
  if (!Number.isFinite(durationMs) || durationMs < 0) {
    throw new Error('Text frame durationMs must be a finite number greater than or equal to 0.');
  }
}
