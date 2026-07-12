<script setup lang="ts">
import { ExternalLink } from '@lucide/vue';
import '@status-ink/vue/style.css';

import CodeExamples from './components/CodeExamples.vue';
import EffectLab from './components/EffectLab.vue';
import ProductHero from './components/ProductHero.vue';
import ThemeSwitcher from './components/ThemeSwitcher.vue';
</script>

<template>
  <a class="skip-link" href="#effect-lab" rel="noopener" target="_blank">Skip to effect lab</a>

  <header class="site-header">
    <a class="wordmark" href="#top" rel="noopener" target="_blank">
      <img alt="" src="/status-ink-splatter.svg" />
      <span>status ink</span>
    </a>
    <nav aria-label="Primary navigation">
      <a href="#examples" rel="noopener" target="_blank">Examples</a>
      <a href="#effect-lab" rel="noopener" target="_blank">Effect lab</a>
      <a href="https://github.com/Ma1kovich/status-ink" rel="noopener" target="_blank">GitHub</a>
    </nav>
    <ThemeSwitcher />
  </header>

  <main id="top">
    <ProductHero />
    <CodeExamples />
    <EffectLab />
  </main>

  <footer>
    <a class="wordmark" href="#top" rel="noopener" target="_blank">
      <img alt="" src="/status-ink-splatter.svg" />
      <span>status ink</span>
    </a>
    <p>Framework-neutral status text transitions for TypeScript, React, Vue, and Svelte.</p>
    <a href="https://github.com/Ma1kovich/status-ink" rel="noopener" target="_blank"
      >Source on GitHub <ExternalLink aria-hidden="true" :size="15"
    /></a>
  </footer>
</template>
