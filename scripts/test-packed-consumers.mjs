import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { cp, mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { basename, join } from 'node:path';

import { consumerFixtures, root, workspaceArguments } from './release-packages.mjs';

const cache = process.env.STATUS_INK_NPM_CACHE ?? join(tmpdir(), 'status-ink-npm-cache');
const temporaryRoot = await mkdtemp(join(tmpdir(), 'status-ink-packed-consumers-'));
const tarballDirectory = join(temporaryRoot, 'tarballs');
const fixtures = await consumerFixtures();

try {
  await mkdir(tarballDirectory);
  const packed = runJson('npm', [
    'pack',
    ...workspaceArguments(),
    '--json',
    '--pack-destination',
    tarballDirectory,
    '--cache',
    cache,
  ]);
  const tarballs = new Map(
    packed.map((entry) => [entry.name, join(tarballDirectory, basename(entry.filename))]),
  );

  for (const fixture of fixtures) {
    const adapterPackage = packed.find((entry) => entry.name === fixture.adapter);
    assert(adapterPackage, `missing packed package ${fixture.adapter}`);
    assert(
      adapterPackage.bundled.includes('@status-ink/shared'),
      `${fixture.adapter} did not bundle @status-ink/shared`,
    );

    await verifyFixture(fixture, tarballs);
  }

  process.stdout.write(
    'Packed consumer fixtures rendered successfully for React, Vue, and Svelte.\n',
  );
} finally {
  await rm(temporaryRoot, { force: true, recursive: true });
}

async function verifyFixture(fixture, tarballs) {
  const fixtureDirectory = join(temporaryRoot, fixture.name);
  const sourceDirectory = join(root, 'scripts', 'packed-consumers', fixture.name);
  const coreTarball = tarballs.get('@status-ink/core');
  const adapterTarball = tarballs.get(fixture.adapter);

  assert(coreTarball, 'missing packed package @status-ink/core');
  assert(adapterTarball, `missing packed package ${fixture.adapter}`);

  await cp(sourceDirectory, fixtureDirectory, { recursive: true });
  await writeFile(
    join(fixtureDirectory, 'package.json'),
    `${JSON.stringify(
      {
        dependencies: {
          '@status-ink/core': `file:${coreTarball}`,
          [fixture.adapter]: `file:${adapterTarball}`,
          ...fixture.dependencies,
        },
        name: `status-ink-${fixture.name}-packed-consumer`,
        private: true,
        type: 'module',
      },
      null,
      2,
    )}\n`,
  );

  run(
    'npm',
    [
      'install',
      '--ignore-scripts',
      '--no-audit',
      '--no-fund',
      '--package-lock=false',
      '--cache',
      cache,
    ],
    fixtureDirectory,
  );
  run(
    join(fixtureDirectory, 'node_modules', '.bin', 'tsc'),
    [
      '--noEmit',
      '--strict',
      '--module',
      'ESNext',
      '--moduleResolution',
      'Bundler',
      '--target',
      'ES2022',
      'types.ts',
    ],
    fixtureDirectory,
  );
  run(process.execPath, ['render.mjs'], fixtureDirectory);
}

function runJson(command, arguments_) {
  return JSON.parse(run(command, arguments_));
}

function run(command, arguments_, cwd = root) {
  const result = spawnSync(command, arguments_, {
    cwd,
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'pipe'],
  });

  if (result.status !== 0) {
    process.stderr.write(result.stdout);
    process.stderr.write(result.stderr);
    throw new Error(`${command} ${arguments_.join(' ')} failed`);
  }

  return result.stdout;
}
