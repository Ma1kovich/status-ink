<script setup lang="ts">
import { StatusInk } from '@status-ink/vue';
import '@status-ink/vue/style.css';
import { ref } from 'vue';

const controlledStatuses = ['Queued', 'Tracing dependencies', 'Ready to ship'];
const reducedMotion = ref(false);
const statusIndex = ref(0);

function advanceStatus() {
  statusIndex.value = (statusIndex.value + 1) % controlledStatuses.length;
}
</script>

<template>
  <main>
    <p class="eyebrow">@status-ink/vue</p>
    <h1>Animated status text for Vue</h1>
    <label><input v-model="reducedMotion" type="checkbox" /> Reduce motion</label>
    <section>
      <h2>Controlled status</h2>
      <p class="status">
        <StatusInk
          aria-live="polite"
          initial="enter"
          :reduced-motion="reducedMotion"
          seed="vue-controlled"
          :status="controlledStatuses[statusIndex] ?? controlledStatuses[0]"
        />
      </p>
      <button type="button" @click="advanceStatus">Next status</button>
    </section>
    <section>
      <h2>Autonomous rotation</h2>
      <p class="status">
        <StatusInk
          :effect-switch-every="1"
          :hold-ms="1400"
          order="provided"
          :reduced-motion="reducedMotion"
          seed="vue-autonomous"
          :statuses="['Checking cache', 'Building example', 'Rendering preview']"
        />
      </p>
    </section>
  </main>
</template>
