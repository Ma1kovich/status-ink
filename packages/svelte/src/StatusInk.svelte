<script lang="ts">
  import { resolveVisualTreatment } from '@status-ink/shared';

  import type { StatusInkProps } from './StatusInk.types';
  import { useStatusInkRendering } from './useStatusInk.svelte.js';

  let props: StatusInkProps = $props();
  const ink = useStatusInkRendering(() => props);
  const visualTreatment = $derived(
    resolveVisualTreatment({
      ariaLive: props['aria-live'],
      reducedMotion: ink.reducedMotion,
      shimmer: props.shimmer,
      speed: props.speed,
    }),
  );
  const shimmerStyle = $derived(
    `--status-ink-shimmer-duration: ${visualTreatment.shimmerDurationMs}ms`,
  );

</script>

{#if visualTreatment.ariaLive}
  <span aria-live={visualTreatment.ariaLive} class="status-ink__sr" role="status"
    >{ink.announcementText}</span
  >
{/if}{#if visualTreatment.shimmer}
  <span class="status-ink status-ink--shimmer" style={shimmerStyle}>
    <span aria-hidden={visualTreatment.hideDisplayFromAssistiveTechnology ? 'true' : undefined}
      >{ink.text}</span
    >
    <span aria-hidden="true" class="status-ink__shimmer">
      <span class="status-ink__highlight">{ink.text}</span>
    </span>
  </span>
{:else}
  <span
    aria-hidden={visualTreatment.hideDisplayFromAssistiveTechnology ? 'true' : undefined}
    class="status-ink">{ink.text}</span
  >
{/if}
