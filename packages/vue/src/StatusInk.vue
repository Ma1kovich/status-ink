<script setup lang="ts">
import type { StatusAnimatorOptions, StatusTransitionOptions } from '@status-ink/core';
import { resolveVisualTreatment } from '@status-ink/shared';
import { computed } from 'vue';

import { useStatusInkRendering, type ReducedMotionPreference } from './useStatusInk';

defineOptions({
  name: 'StatusInk',
});

interface SharedStatusInkProps {
  effects?: StatusAnimatorOptions['effects'];
  seed?: StatusAnimatorOptions['seed'];
  speed?: StatusAnimatorOptions['speed'];
  reducedMotion?: ReducedMotionPreference;
  random?: StatusAnimatorOptions['random'];
  shimmer?: boolean;
  ariaLive?: 'off' | 'polite' | 'assertive';
}

interface ControlledStatusInkProps extends SharedStatusInkProps {
  status: string;
  initial?: StatusTransitionOptions['initial'];
  statuses?: never;
  holdMs?: never;
  effectSwitchEvery?: never;
  loop?: never;
  order?: never;
}

interface AutonomousStatusInkProps extends SharedStatusInkProps {
  statuses: readonly string[];
  status?: never;
  initial?: never;
  holdMs?: StatusAnimatorOptions['holdMs'];
  effectSwitchEvery?: StatusAnimatorOptions['effectSwitchEvery'];
  loop?: StatusAnimatorOptions['loop'];
  order?: StatusAnimatorOptions['order'];
}

type StatusInkProps = AutonomousStatusInkProps | ControlledStatusInkProps;

const props = withDefaults(defineProps<StatusInkProps>(), {
  ariaLive: 'off',
  reducedMotion: 'auto',
  shimmer: true,
});

const { announcementText, reducedMotion, text } = useStatusInkRendering(props);
const visualTreatment = computed(() =>
  resolveVisualTreatment({
    ariaLive: props.ariaLive,
    reducedMotion: reducedMotion.value,
    shimmer: props.shimmer,
    speed: props.speed,
  }),
);
const shimmerStyle = computed(() => {
  return {
    '--status-ink-shimmer-duration': `${visualTreatment.value.shimmerDurationMs}ms`,
  };
});
</script>

<template>
  <template v-if="visualTreatment.ariaLive">
    <span class="status-ink__sr" role="status" :aria-live="visualTreatment.ariaLive">{{
      announcementText
    }}</span>
    <span
      v-if="!visualTreatment.shimmer"
      class="status-ink"
      :aria-hidden="visualTreatment.hideDisplayFromAssistiveTechnology"
      >{{ text }}</span
    >
    <span v-else class="status-ink status-ink--shimmer" :style="shimmerStyle">
      <span :aria-hidden="visualTreatment.hideDisplayFromAssistiveTechnology">{{ text }}</span>
      <span class="status-ink__shimmer" aria-hidden="true">
        <span class="status-ink__highlight">{{ text }}</span>
      </span>
    </span>
  </template>
  <span v-else-if="!visualTreatment.shimmer" class="status-ink">{{ text }}</span>
  <span v-else class="status-ink status-ink--shimmer" :style="shimmerStyle">
    <span>{{ text }}</span>
    <span class="status-ink__shimmer" aria-hidden="true">
      <span class="status-ink__highlight">{{ text }}</span>
    </span>
  </span>
</template>
