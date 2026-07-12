<script lang="ts">
  import type { TextEffect } from '@status-ink/core';

  import { useStatusInk } from '../src/index';

  interface Props {
    effect: TextEffect;
  }

  let { effect }: Props = $props();
  let status = $state('Thinking');
  const ink = useStatusInk(() => ({ effects: [effect], status }));

  export function updateStatus(nextStatus: string): void {
    status = nextStatus;
  }
</script>

<span>{ink.text}</span>
