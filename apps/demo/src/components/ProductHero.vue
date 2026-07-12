<script setup lang="ts">
import { ExternalLink, Terminal } from '@lucide/vue';
import { StatusInk } from '@status-ink/vue';

import { effectExamples } from '../demo-content';

const heroStatuses = [
  'Checking release configuration',
  'Tracing package boundaries',
  'Reviewing accessibility states',
  'Preparing the final report',
] as const;
const heroEffects = effectExamples.map(({ effect }) => effect);
</script>

<template>
  <section class="hero" aria-labelledby="hero-title">
    <div class="hero__copy">
      <h1 id="hero-title">Make waiting<br />feel <em>alive.</em></h1>
      <p class="hero__lede">
        Framework-neutral text effects for loading states, AI progress, and every small moment
        between queued and done.
      </p>

      <div class="hero__actions">
        <a class="button button--primary" href="#effect-lab" rel="noopener" target="_blank"
          >Explore the effects</a
        >
        <a
          class="button button--secondary"
          href="https://github.com/Ma1kovich/status-ink"
          rel="noopener"
          target="_blank"
          >View repository <ExternalLink aria-hidden="true" :size="15"
        /></a>
      </div>

      <div class="install-command" aria-label="Install command">
        <Terminal aria-hidden="true" :size="15" />
        <code>npm install @status-ink/core</code>
      </div>
    </div>

    <div class="hero-preview" aria-label="Status Ink in an AI assistant interface">
      <div class="window-bar" aria-hidden="true">
        <span></span><span></span><span></span>
        <p>assistant · workspace</p>
      </div>
      <div class="conversation">
        <div class="prompt-bubble">Can you audit the release configuration?</div>
        <div class="assistant-row">
          <span class="assistant-rule" aria-hidden="true"></span>
          <div>
            <p class="assistant-label">Status Ink</p>
            <p class="hero-status">
              <StatusInk
                :effect-switch-every="1"
                :effects="heroEffects"
                :hold-ms="1100"
                loop
                order="provided"
                seed="hero-showcase"
                :statuses="heroStatuses"
              />
            </p>
          </div>
        </div>
        <div class="progress-track" aria-hidden="true"><span></span></div>
        <div class="preview-meta"><span>12 files scanned</span><span>0 warnings</span></div>
      </div>
    </div>
  </section>
</template>
