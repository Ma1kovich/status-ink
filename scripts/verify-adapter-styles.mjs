import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';

import { adapterPackages, root } from './release-packages.mjs';

const canonicalStyle = await readFile(join(root, 'packages/shared/src/style.css'), 'utf8');

for (const { name, workspace } of adapterPackages) {
  const exportedStyle = await readFile(join(root, workspace, 'dist/style.css'), 'utf8');

  assert.equal(exportedStyle, canonicalStyle, `${name} style.css is not canonical`);
}

process.stdout.write('Adapter style.css exports match the canonical implementation.\n');
