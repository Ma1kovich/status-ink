<script lang="ts">
  import type { TextEffect } from '@status-ink/core';

  import { useStatusInk } from '../src/index';

  interface Props {
    effect: TextEffect;
  }

  let { effect }: Props = $props();
  const ink = useStatusInk(() => ({
    effects: [effect],
    holdMs: 1,
    order: 'provided',
    statuses: ['One', 'Two'],
  }));

  export function reducedMotion(): boolean {
    return ink.reducedMotion;
  }

  export function stop(reason?: unknown): void {
    ink.stop(reason);
  }

  export function done(): Promise<void> {
    return ink.done;
  }
</script>

<span>{ink.text}</span>
