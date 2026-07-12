import assert from 'node:assert/strict';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { StatusInk } from '@status-ink/react';

const markup = renderToStaticMarkup(
  createElement(StatusInk, { shimmer: false, status: 'Loading' }),
);

assert.match(markup, /class="status-ink"/);
assert.match(markup, />Loading</);
