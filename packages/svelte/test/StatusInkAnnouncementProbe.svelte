<script lang="ts">
  import type { TextEffect } from '@status-ink/core';

  import { StatusInk } from '../src/index';

  interface Props {
    effect: TextEffect;
  }

  let { effect }: Props = $props();
</script>

<StatusInk
  aria-live="polite"
  effects={[effect]}
  initial="enter"
  shimmer={false}
  status="Loading"
/>
