<script lang="ts">
  import { StatusInk } from '@status-ink/svelte';
  import '@status-ink/svelte/style.css';

  const controlledStatuses = ['Queued', 'Tracing dependencies', 'Ready to ship'];
  let mounted = $state(true);
  let reducedMotion = $state(false);
  let statusIndex = $state(0);

  const interval = window.setInterval(() => {
    statusIndex = (statusIndex + 1) % controlledStatuses.length;
  }, 2200);

  $effect(() => () => window.clearInterval(interval));
</script>

<main>
  <p class="eyebrow">@status-ink/svelte</p>
  <h1>Animated status text for Svelte.</h1>
  <label><input bind:checked={reducedMotion} type="checkbox" /> Reduce motion</label>
  <button onclick={() => (mounted = !mounted)} type="button">
    {mounted ? 'Unmount examples' : 'Mount examples'}
  </button>
  {#if mounted}
    <section>
      <h2>Controlled status</h2>
      <p class="status">
        <StatusInk
          aria-live="polite"
          initial="enter"
          {reducedMotion}
          seed="svelte-controlled"
          status={controlledStatuses[statusIndex] ?? controlledStatuses[0]}
        />
      </p>
    </section>
    <section>
      <h2>Autonomous fallback</h2>
      <p class="status">
        <StatusInk
          effectSwitchEvery={1}
          holdMs={1400}
          order="provided"
          {reducedMotion}
          seed="svelte-autonomous"
          statuses={['Checking cache', 'Building example', 'Rendering preview']}
        />
      </p>
    </section>
  {:else}
    <p>Examples stopped.</p>
  {/if}
</main>
