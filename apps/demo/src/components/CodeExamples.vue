<script setup lang="ts">
import { ExternalLink } from '@lucide/vue';
import { ref } from 'vue';

import { codeExamples, type Integration } from '../demo-content';
import type { CodeLanguage } from '../syntax-highlighter';
import HighlightedCode from './HighlightedCode.vue';

const integrationToLanguage: Record<Integration, CodeLanguage> = {
  react: 'tsx',
  svelte: 'svelte',
  typescript: 'typescript',
  vue: 'vue',
};
const selectedIntegration = ref<Integration>('react');
const stackBlitzUrls: Record<Integration, string> = {
  react:
    'https://stackblitz.com/fork/github/Ma1kovich/status-ink/tree/main/examples/react?startScript=dev',
  svelte:
    'https://stackblitz.com/fork/github/Ma1kovich/status-ink/tree/main/examples/svelte?startScript=dev',
  typescript:
    'https://stackblitz.com/fork/github/Ma1kovich/status-ink/tree/main/examples/core?startScript=dev',
  vue: 'https://stackblitz.com/fork/github/Ma1kovich/status-ink/tree/main/examples/vue?startScript=dev',
};
</script>

<template>
  <section id="examples" class="code-section" aria-labelledby="code-title">
    <div class="section-heading section-heading--compact">
      <h2 id="code-title">Choose your integration.</h2>
    </div>

    <div class="code-example">
      <div class="code-tabs" aria-label="Integration code examples">
        <button
          v-for="(_, integration) in codeExamples"
          :key="integration"
          :aria-pressed="selectedIntegration === integration"
          type="button"
          @click="selectedIntegration = integration"
        >
          {{ integration }}
        </button>
      </div>
      <HighlightedCode
        :code="codeExamples[selectedIntegration]"
        :language="integrationToLanguage[selectedIntegration]"
      />
      <a
        class="stackblitz-link"
        :href="stackBlitzUrls[selectedIntegration]"
        rel="noopener"
        target="_blank"
      >
        Open in StackBlitz <ExternalLink aria-hidden="true" :size="14" />
      </a>
    </div>
  </section>
</template>
