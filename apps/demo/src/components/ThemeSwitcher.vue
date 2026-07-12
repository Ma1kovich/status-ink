<script setup lang="ts">
import { ref, watchEffect } from 'vue';

type Theme = 'system' | 'light' | 'dark';

const theme = ref<Theme>('system');

watchEffect(() => {
  if (theme.value === 'system') {
    delete document.documentElement.dataset.theme;
    return;
  }

  document.documentElement.dataset.theme = theme.value;
});
</script>

<template>
  <fieldset class="theme-switcher">
    <legend class="sr-only">Color theme</legend>
    <button
      v-for="option in ['system', 'light', 'dark'] as const"
      :key="option"
      :aria-pressed="theme === option"
      type="button"
      @click="theme = option"
    >
      {{ option }}
    </button>
  </fieldset>
</template>
