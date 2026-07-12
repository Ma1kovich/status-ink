import assert from 'node:assert/strict';
import { access, readFile, readdir } from 'node:fs/promises';
import { join } from 'node:path';

import { releasePackages, root } from './release-packages.mjs';

const repositoryUrl = 'git+https://github.com/Ma1kovich/status-ink.git';
const homepageUrl = 'https://ma1kovich.github.io/status-ink/';
const bugsUrl = 'https://github.com/Ma1kovich/status-ink/issues';
const author = { name: 'Ma1kovich', url: 'https://github.com/Ma1kovich' };

for (const { name, workspace } of releasePackages) {
  const manifest = await readJson(join(workspace, 'package.json'));
  assert.equal(manifest.name, name);
  assert.deepEqual(manifest.author, author, `${name} has unexpected author metadata`);
  assert.equal(manifest.homepage, homepageUrl, `${name} has an unexpected homepage`);
  assert.equal(manifest.bugs?.url, bugsUrl, `${name} has an unexpected issue tracker`);
  assert.equal(manifest.repository?.url, repositoryUrl, `${name} has an unexpected repository`);
  assert.equal(manifest.repository?.directory, workspace);
  assert.equal(manifest.engines?.node, '>=18', `${name} has an unexpected Node range`);

  const readme = await readText(join(workspace, 'README.md'));
  const exampleName = name.replace('@status-ink/', '');
  assert(
    readme.includes(
      `https://stackblitz.com/fork/github/Ma1kovich/status-ink/tree/main/examples/${exampleName}?startScript=dev`,
    ),
    `${name} README is missing its StackBlitz link`,
  );
  assert(readme.includes(homepageUrl), `${name} README is missing the live demo link`);
  assert(!/see the root readme/iu.test(readme), `${name} README contains an unstable reference`);
}

for (const exampleName of ['core', 'react', 'vue', 'svelte']) {
  const manifest = await readJson(join('examples', exampleName, 'package.json'));
  const statusInkDependencies = Object.entries(manifest.dependencies).filter(([name]) =>
    name.startsWith('@status-ink/'),
  );
  assert(statusInkDependencies.length > 0, `${exampleName} has no Status Ink dependency`);

  for (const [name, version] of statusInkDependencies) {
    assert.equal(version, '0.1.0', `${exampleName} must use exact ${name}@0.1.0`);
  }
}

await access(join(root, '.github', 'assets', 'status-ink-demo.gif'));
await access(join(root, '.github', 'assets', 'status-ink-demo.png'));

const rootReadme = await readText('README.md');
assert(!rootReadme.includes('Core example'), 'README uses the obsolete Core example label');

const demoHtml = await readText('apps/demo/index.html');
assert(!/\bCore\b/u.test(demoHtml), 'demo metadata uses the obsolete Core label');

const demoApp = await readText('apps/demo/src/App.vue');
assert(
  !/<a[^>]+href="#\S+"[^>]+target="_blank"/u.test(demoApp),
  'demo opens same-page navigation in a new tab',
);

const productHero = await readText('apps/demo/src/components/ProductHero.vue');
assert(
  !/<a[^>]+href="#\S+"[^>]+target="_blank"/u.test(productHero),
  'hero opens same-page navigation in a new tab',
);

const publicFiles = [
  'README.md',
  'CONTRIBUTING.md',
  'SECURITY.md',
  'package.json',
  ...(await filesUnder('apps/demo')),
  ...(await filesUnder('examples')),
  ...(await filesUnder('packages')),
];

for (const path of publicFiles) {
  if (!/\.(?:css|html|js|json|md|mjs|svelte|ts|tsx|vue)$/u.test(path)) {
    continue;
  }

  const contents = await readText(path);
  assert(!contents.includes('animated-text-prototype'), `${path} contains the prototype name`);
}

process.stdout.write('Public metadata, examples, assets, and repository links are consistent.\n');

async function filesUnder(directory) {
  const entries = await readdir(join(root, directory), { withFileTypes: true });
  const files = await Promise.all(
    entries.map((entry) => {
      const path = join(directory, entry.name);
      if (entry.isDirectory() && ['dist', 'node_modules'].includes(entry.name)) {
        return [];
      }
      return entry.isDirectory() ? filesUnder(path) : [path];
    }),
  );
  return files.flat();
}

async function readJson(path) {
  return JSON.parse(await readText(path));
}

async function readText(path) {
  return readFile(join(root, path), 'utf8');
}
