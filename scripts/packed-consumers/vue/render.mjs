import assert from 'node:assert/strict';
import { createSSRApp, h } from 'vue';
import { renderToString } from '@vue/server-renderer';
import { StatusInk } from '@status-ink/vue';

const app = createSSRApp({
  render: () => h(StatusInk, { shimmer: false, status: 'Loading' }),
});
const markup = await renderToString(app);

assert.match(markup, /class="status-ink"/);
assert.match(markup, />Loading</);
