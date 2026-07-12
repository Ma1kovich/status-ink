import { readFile } from 'node:fs/promises';
import { describe, expect, it } from 'vitest';

import {
  initialAnnouncementText,
  nextAnnouncementText,
  resolveVisualTreatment,
} from '../src/visual-treatment';

describe('visual treatment', () => {
  it('initializes announcement text without treating enter display as complete', () => {
    expect(initialAnnouncementText({ status: 'Loading' })).toBe('Loading');
    expect(initialAnnouncementText({ initial: 'enter', status: 'Loading' })).toBe('');
    expect(initialAnnouncementText({ statuses: ['One', 'Two'] })).toBe('One');
    expect(initialAnnouncementText({ statuses: [] })).toBe('');
  });

  it('advances controlled announcement text only for a completed status', () => {
    expect(
      nextAnnouncementText({
        current: 'Thinking',
        displayText: 'Thinking->Working:1',
        statusOptions: { status: 'Working' },
      }),
    ).toBe('Thinking');

    expect(
      nextAnnouncementText({
        current: 'Thinking',
        displayText: 'Working',
        statusOptions: { status: 'Working' },
      }),
    ).toBe('Working');
  });

  it('advances autonomous announcement text only for a completed active status', () => {
    expect(
      nextAnnouncementText({
        current: 'One',
        displayText: 'scrambling:Two',
        statusOptions: { statuses: ['One', 'Two'] },
      }),
    ).toBe('One');

    expect(
      nextAnnouncementText({
        current: 'One',
        displayText: 'Two',
        statusOptions: { statuses: ['One', 'Two'] },
      }),
    ).toBe('Two');

    expect(
      nextAnnouncementText({
        current: 'Removed',
        displayText: 'animation frame',
        statusOptions: { statuses: ['Next'] },
      }),
    ).toBe('Removed');
  });

  it('resolves live-region and shimmer policy', () => {
    expect(
      resolveVisualTreatment({
        ariaLive: 'polite',
        reducedMotion: false,
        speed: 2,
      }),
    ).toEqual({
      ariaLive: 'polite',
      hideDisplayFromAssistiveTechnology: true,
      shimmer: true,
      shimmerDurationMs: 1500,
    });

    expect(
      resolveVisualTreatment({
        ariaLive: 'off',
        reducedMotion: true,
      }),
    ).toEqual({
      ariaLive: undefined,
      hideDisplayFromAssistiveTechnology: false,
      shimmer: false,
      shimmerDurationMs: 3000,
    });

    expect(
      resolveVisualTreatment({
        reducedMotion: false,
        shimmer: false,
        speed: 0,
      }),
    ).toMatchObject({ shimmer: false, shimmerDurationMs: 3000 });
  });

  it('defines the canonical stylesheet interface', async () => {
    const styles = await readFile(new URL('../src/style.css', import.meta.url), 'utf8');

    expect(styles).toContain('.status-ink--shimmer');
    expect(styles).toContain('.status-ink__sr');
    expect(styles).toContain('--status-ink-shimmer-duration');
    expect(styles).toContain('--status-ink-shimmer-width');
    expect(styles).toContain('--status-ink-shimmer-mask');
    expect(styles).toContain('--status-ink-shimmer-highlight-color');
    expect(styles).toContain('mask-position');
    expect(styles).not.toContain('transform: translateX');
  });
});
