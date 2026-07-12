import { render } from 'svelte/server';

import Consumer from './Consumer.svelte';

export function renderConsumer() {
  return render(Consumer).body;
}
