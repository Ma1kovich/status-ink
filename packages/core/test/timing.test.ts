import { describe, expect, it } from 'vitest';

import { delay } from '../src/index';

describe('delay', () => {
  it('rejects immediately when the signal is already aborted', async () => {
    const controller = new AbortController();
    controller.abort('already stopped');

    await expect(delay(1, controller.signal)).rejects.toBe('already stopped');
  });
});
