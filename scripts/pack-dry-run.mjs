import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { adapterPackages, releasePackages, workspaceArguments } from './release-packages.mjs';

const publicPackageNames = new Set(releasePackages.map(({ name }) => name));
const adapterPackageNames = new Set(adapterPackages.map(({ name }) => name));
const cache = process.env.STATUS_INK_NPM_CACHE ?? join(tmpdir(), 'status-ink-npm-cache');
const result = spawnSync(
  'npm',
  ['pack', ...workspaceArguments(), '--dry-run', '--json', '--cache', cache],
  {
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'inherit'],
  },
);

if (result.status !== 0) {
  process.exit(result.status ?? 1);
}

const packages = JSON.parse(result.stdout);
const packageNames = new Set(packages.map((entry) => entry.name));

assert.deepEqual(packageNames, publicPackageNames, 'npm pack selected an unexpected package set');

for (const entry of packages) {
  const files = new Set(entry.files.map(({ path }) => path));
  assert(files.has('README.md'), `${entry.name} tarball is missing README.md`);
  assert(files.has('LICENSE'), `${entry.name} tarball is missing LICENSE`);
  assert(files.has('package.json'), `${entry.name} tarball is missing package.json`);
  assert(
    [...files].some((path) => path.startsWith('dist/') && /\.m?js$/u.test(path)),
    `${entry.name} tarball is missing JavaScript output`,
  );
  assert(
    [...files].some((path) => path.startsWith('dist/') && /\.d\.(?:m)?ts$/u.test(path)),
    `${entry.name} tarball is missing declarations`,
  );

  if (adapterPackageNames.has(entry.name)) {
    assert(
      entry.bundled.includes('@status-ink/shared'),
      `${entry.name} does not bundle @status-ink/shared`,
    );
    assert(files.has('dist/style.css'), `${entry.name} tarball is missing adapter CSS`);
  }
}

process.stdout.write(`${JSON.stringify(packages, null, 2)}\n`);
