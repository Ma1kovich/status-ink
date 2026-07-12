<script setup lang="ts">
import { ref, watch } from 'vue';

import { highlightCode, type CodeLanguage } from '../syntax-highlighter';

const props = defineProps<{
  code: string;
  language: CodeLanguage;
}>();

const html = ref('');

watch(
  [() => props.code, () => props.language],
  async ([code, language], _previousValue, onCleanup) => {
    let current = true;
    onCleanup(() => {
      current = false;
    });

    const result = await highlightCode(code, language);
    if (current) html.value = result;
  },
  { immediate: true },
);
</script>

<template>
  <div class="code-output" v-html="html"></div>
</template>
