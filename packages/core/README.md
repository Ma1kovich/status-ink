# @status-ink/core

Framework-free primitives for animated status and progress text.

```sh
npm install @status-ink/core
```

## Controlled status

```ts
import { startStatusTransition } from '@status-ink/core';

const transition = startStatusTransition({ status: 'Queued' });
const unsubscribe = transition.subscribe((display) => console.log(display));

transition.update('Running');
transition.update('Complete');

unsubscribe();
transition.stop();
await transition.done;
```

Set `initial: 'enter'` to animate the first status. Newer updates cancel stale frames instead of
queueing them.

## Autonomous fallback

```ts
import { startStatusAnimator } from '@status-ink/core';

const animator = startStatusAnimator({
  statuses: ['Loading', 'Indexing', 'Rendering'],
  holdMs: 2500,
  reducedMotion: false,
});
const unsubscribe = animator.subscribe((display) => console.log(display));

unsubscribe();
animator.stop();
await animator.done;
```

Status labels are caller-owned. Built-in effects are available as named imports and through the
ordered `effects` array. `speed` changes effect playback; it does not change `holdMs`.

## Custom glyph pools

The `binary`, `decode`, `dna`, `glitch`, and `hacker` effects can draw from a custom grapheme-aware
pool:

```ts
import { createDecodeEffect, createSeededRandom, startStatusTransition } from '@status-ink/core';

const digitalDecode = createDecodeEffect({
  glyphs: '01',
  random: createSeededRandom('digital'),
});

startStatusTransition({
  status: 'Loading',
  effects: [digitalDecode],
});
```

Omit `glyphs` to use the effect's built-in pool. An empty pool is rejected.

[Open the TypeScript example in StackBlitz](https://stackblitz.com/fork/github/Ma1kovich/status-ink/tree/main/examples/core?startScript=dev)

[Documentation](https://github.com/Ma1kovich/status-ink#readme) ·
[Live demo](https://ma1kovich.github.io/status-ink/) ·
[Issues](https://github.com/Ma1kovich/status-ink/issues) ·
[npm](https://www.npmjs.com/package/@status-ink/core)
