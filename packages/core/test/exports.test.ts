import { describe, expect, it } from 'vitest';

import * as core from '../src/index';

describe('@status-ink/core exports', () => {
  it('exports configurable glyph effect factories', () => {
    expect(core.createBinaryEffect).toBeTypeOf('function');
    expect(core.createDecodeEffect).toBeTypeOf('function');
    expect(core.createDnaEffect).toBeTypeOf('function');
    expect(core.createGlitchEffect).toBeTypeOf('function');
    expect(core.createHackerEffect).toBeTypeOf('function');
  });

  it('exports the custom text effect input helper', () => {
    expect(core.createTextEffectInput).toBeTypeOf('function');
  });

  it('keeps the old grapheme authoring helpers out of the package root', () => {
    expect('createGraphemeTextEffect' in core).toBe(false);
    expect('segmentGraphemes' in core).toBe(false);
    expect('GraphemeText' in core).toBe(false);
    expect('GraphemeTextEffect' in core).toBe(false);
  });

  it('keeps built-in effect internals out of the package root', () => {
    expect('builtInEffectNames' in core).toBe(false);
    expect('builtInEffects' in core).toBe(false);
    expect('createBuiltInEffects' in core).toBe(false);
    expect('createBrailleEffect' in core).toBe(false);
    expect('createInkEffect' in core).toBe(false);
    expect('createSpotlightEffect' in core).toBe(false);
    expect('createWipeEffect' in core).toBe(false);
  });
});
