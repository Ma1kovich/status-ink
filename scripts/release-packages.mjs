import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

export const root = dirname(dirname(fileURLToPath(import.meta.url)));
export const releasePackages = [
  { name: '@status-ink/core', workspace: 'packages/core' },
  { name: '@status-ink/vue', workspace: 'packages/vue' },
  { name: '@status-ink/react', workspace: 'packages/react' },
  { name: '@status-ink/svelte', workspace: 'packages/svelte' },
];
export const adapterPackages = releasePackages.filter(({ name }) => name !== '@status-ink/core');

export function workspaceArguments() {
  return releasePackages.flatMap(({ workspace }) => ['--workspace', workspace]);
}

export async function consumerFixtures() {
  const rootManifest = await readManifest('package.json');
  const manifests = new Map(
    await Promise.all(
      adapterPackages.map(async ({ name, workspace }) => [
        name,
        await readManifest(join(workspace, 'package.json')),
      ]),
    ),
  );
  const react = requiredManifest(manifests, '@status-ink/react');
  const vue = requiredManifest(manifests, '@status-ink/vue');
  const svelte = requiredManifest(manifests, '@status-ink/svelte');
  const vite = await readManifest('node_modules/vite/package.json');

  return [
    {
      adapter: '@status-ink/react',
      dependencies: pickVersions(react.devDependencies, [
        '@types/react',
        '@types/react-dom',
        'react',
        'react-dom',
      ]),
      name: 'react',
    },
    {
      adapter: '@status-ink/vue',
      dependencies: pickVersions(vue.devDependencies, ['@vue/server-renderer', 'vue']),
      name: 'vue',
    },
    {
      adapter: '@status-ink/svelte',
      dependencies: {
        ...pickVersions(rootManifest.devDependencies, ['@sveltejs/vite-plugin-svelte']),
        ...pickVersions(svelte.devDependencies, ['svelte']),
        vite: requiredVersion(vite, 'vite'),
      },
      name: 'svelte',
    },
  ].map((fixture) => ({
    ...fixture,
    dependencies: {
      ...fixture.dependencies,
      ...pickVersions(rootManifest.devDependencies, ['typescript']),
    },
  }));
}

async function readManifest(path) {
  return JSON.parse(await readFile(join(root, path), 'utf8'));
}

function pickVersions(dependencies, names) {
  return Object.fromEntries(
    names.map((name) => {
      const version = dependencies?.[name];
      assert.equal(typeof version, 'string', `missing dependency version for ${name}`);
      return [name, version];
    }),
  );
}

function requiredManifest(manifests, name) {
  const manifest = manifests.get(name);
  assert(manifest, `missing workspace manifest for ${name}`);
  return manifest;
}

function requiredVersion(manifest, name) {
  assert.equal(typeof manifest.version, 'string', `missing package version for ${name}`);
  return manifest.version;
}
