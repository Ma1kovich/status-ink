<script setup lang="ts">
import { ArrowRight, CirclePause, CirclePlay, ExternalLink } from '@lucide/vue';
import { StatusInk, type ReducedMotionPreference } from '@status-ink/vue';
import { computed, ref, shallowRef } from 'vue';

import customEffectCode from '../custom-effect.ts?raw';
import {
  customEffectExample,
  defaultEffect,
  defaultStatuses,
  labEffectExamples,
  statusChoices,
  type EffectExample,
} from '../demo-content';
import HighlightedCode from './HighlightedCode.vue';

const selectedEffect = shallowRef<EffectExample>(defaultEffect);
const currentStatus = ref<(typeof statusChoices)[number]>('Generating answer');
const mode = ref<'live' | 'rotation'>('live');
const motionPreference = ref<ReducedMotionPreference>('auto');
const playing = ref(true);
const seed = ref('status-ink-demo');
const shimmer = ref(true);
const speed = ref(1);
const holdMs = ref(1400);
const statusText = ref(defaultStatuses.join('\n'));

const statuses = computed(() => {
  const parsed = statusText.value
    .split('\n')
    .map((status) => status.trim())
    .filter(Boolean);

  return parsed.length > 0 ? parsed : ['Working'];
});

const customSelected = computed(() => selectedEffect.value === customEffectExample);
</script>

<template>
  <section id="effect-lab" class="lab-section" aria-labelledby="lab-title">
    <div class="section-heading">
      <h2 id="lab-title">Find your signal.</h2>
      <p>
        Try a built-in or inspect the custom example, then tune the status source, speed, and motion
        settings.
      </p>
    </div>

    <div class="lab-layout">
      <div class="lab-main">
        <div class="lab-workspace">
          <div class="primary-preview">
            <div class="primary-preview__header">
              <div>
                <p>Selected effect</p>
                <h3>{{ selectedEffect.name }}</h3>
              </div>
              <button
                class="play-control"
                type="button"
                :aria-label="playing ? 'Pause preview activity' : 'Play preview activity'"
                @click="playing = !playing"
              >
                <CirclePause v-if="playing" aria-hidden="true" :size="15" />
                <CirclePlay v-else aria-hidden="true" :size="15" />
                {{ playing ? 'Pause' : 'Play' }}
              </button>
            </div>

            <div class="primary-preview__stage">
              <p class="stage-label">system / current task</p>
              <p class="stage-status">
                <template v-if="playing">
                  <StatusInk
                    v-if="mode === 'rotation'"
                    aria-live="polite"
                    :effects="[selectedEffect.effect]"
                    :hold-ms="holdMs"
                    loop
                    :reduced-motion="motionPreference"
                    :seed="seed"
                    :shimmer="shimmer"
                    :speed="speed"
                    :statuses="statuses"
                    order="provided"
                  />
                  <StatusInk
                    v-else
                    aria-live="polite"
                    :effects="[selectedEffect.effect]"
                    initial="enter"
                    :reduced-motion="motionPreference"
                    :seed="seed"
                    :shimmer="shimmer"
                    :speed="speed"
                    :status="currentStatus"
                  />
                </template>
                <span v-else>{{ mode === 'rotation' ? statuses[0] : currentStatus }}</span>
              </p>
              <p class="stage-description">{{ selectedEffect.description }}</p>
            </div>
          </div>

          <div class="catalog-workspace">
            <div class="catalog-heading">
              <h3>Effects</h3>
              <p>Choose one to load it into the preview.</p>
            </div>
            <div class="effect-catalog">
              <button
                v-for="(example, index) in labEffectExamples"
                :key="example.name"
                class="effect-option"
                :class="{
                  'effect-option--custom': example === customEffectExample,
                  'effect-option--selected': selectedEffect === example,
                }"
                :aria-pressed="selectedEffect === example"
                type="button"
                @click="selectedEffect = example"
              >
                <span class="effect-option__index" aria-hidden="true">{{
                  String(index + 1).padStart(2, '0')
                }}</span>
                <span class="effect-option__copy">
                  <strong>{{ example.name }}</strong>
                  <small>{{ example.description }}</small>
                </span>
                <ArrowRight class="effect-option__arrow" aria-hidden="true" :size="16" />
              </button>
            </div>
          </div>
        </div>

        <aside
          v-if="customSelected"
          class="custom-effect-card"
          aria-labelledby="custom-effect-title"
        >
          <p class="eyebrow">Custom effect example</p>
          <h3 id="custom-effect-title">Converge from both edges.</h3>
          <p>
            This is the complete effect running in the preview. Implement <code>enter</code> and
            <code>transition</code>, then pass your effect beside the built-ins.
          </p>
          <HighlightedCode :code="customEffectCode" language="typescript" />
          <a
            href="https://github.com/Ma1kovich/status-ink#effects-and-timing"
            rel="noopener"
            target="_blank"
            >Read the custom effects docs <ExternalLink aria-hidden="true" :size="15"
          /></a>
        </aside>
      </div>

      <aside class="lab-controls" aria-label="Effect settings">
        <fieldset>
          <legend>Status source</legend>
          <div class="segmented-control">
            <button :aria-pressed="mode === 'rotation'" type="button" @click="mode = 'rotation'">
              Rotation
            </button>
            <button :aria-pressed="mode === 'live'" type="button" @click="mode = 'live'">
              Live update
            </button>
          </div>
        </fieldset>

        <fieldset v-if="mode === 'live'">
          <legend>Current status</legend>
          <div class="status-buttons">
            <button
              v-for="status in statusChoices"
              :key="status"
              :aria-pressed="currentStatus === status"
              type="button"
              @click="currentStatus = status"
            >
              {{ status }}
            </button>
          </div>
        </fieldset>

        <label v-else class="field">
          <span>Rotating statuses</span>
          <textarea v-model="statusText" rows="4" />
        </label>

        <label class="field field--range">
          <span
            >Speed <output>{{ speed.toFixed(1) }}×</output></span
          >
          <input v-model.number="speed" max="2" min="0.5" step="0.1" type="range" />
        </label>

        <fieldset>
          <legend>Motion preference</legend>
          <div class="segmented-control segmented-control--three">
            <button
              :aria-pressed="motionPreference === 'auto'"
              type="button"
              @click="motionPreference = 'auto'"
            >
              System
            </button>
            <button
              :aria-pressed="motionPreference === false"
              type="button"
              @click="motionPreference = false"
            >
              Full
            </button>
            <button
              :aria-pressed="motionPreference === true"
              type="button"
              @click="motionPreference = true"
            >
              Reduce
            </button>
          </div>
        </fieldset>

        <label class="toggle">
          <input v-model="shimmer" type="checkbox" />
          <span>Shimmer</span>
        </label>

        <details>
          <summary>Advanced timing</summary>
          <div class="advanced-fields">
            <label class="field">
              <span>Seed</span>
              <input v-model="seed" type="text" />
            </label>
            <label v-if="mode === 'rotation'" class="field">
              <span>Hold duration (ms)</span>
              <input v-model.number="holdMs" min="0" step="100" type="number" />
            </label>
          </div>
        </details>
      </aside>
    </div>
  </section>
</template>
