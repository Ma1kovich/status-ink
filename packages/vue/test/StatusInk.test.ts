import { renderToString } from '@vue/server-renderer';
import { createSSRApp } from 'vue';
import { describe, expect, it } from 'vitest';

import { runStatusInkConformance } from '../../../test/adapter-conformance';
import { StatusInk } from '../src/index';

runStatusInkConformance({
  name: 'Vue',
  render(props) {
    return renderToString(createSSRApp(StatusInk, { ...props }));
  },
});

describe('Vue StatusInk', () => {
  it('has a stable component name', () => {
    expect(StatusInk.name).toBe('StatusInk');
  });
});
