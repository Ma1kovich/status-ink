<script lang="ts">
  import type { TextEffect } from '@status-ink/core';

  import { StatusInk } from '../src/index';

  interface Props {
    effect: TextEffect;
  }

  let { effect }: Props = $props();
  let status = $state('Thinking');

  export function updateStatus(nextStatus: string): void {
    status = nextStatus;
  }
</script>

<StatusInk effects={[effect]} shimmer={false} {status} />
