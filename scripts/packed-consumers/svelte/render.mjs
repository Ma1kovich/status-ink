import assert from 'node:assert/strict';
import { svelte } from '@sveltejs/vite-plugin-svelte';
import { createServer } from 'vite';

const server = await createServer({
  appType: 'custom',
  logLevel: 'silent',
  plugins: [svelte()],
  root: process.cwd(),
  server: { middlewareMode: true },
});

try {
  const { renderConsumer } = await server.ssrLoadModule('/render-entry.mjs');
  const body = renderConsumer();

  assert.match(body, /class="status-ink"/);
  assert.match(body, />Loading</);
} finally {
  await server.close();
}
