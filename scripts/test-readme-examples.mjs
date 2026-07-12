import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

import { compile as compileSvelte } from 'svelte/compiler';
import { compileScript, compileTemplate, parse as parseVue } from '@vue/compiler-sfc';

import { releasePackages, root } from './release-packages.mjs';

const readmes = [
  'README.md',
  ...releasePackages.map(({ workspace }) => join(workspace, 'README.md')),
];
const temporaryDirectory = await mkdtemp(join(root, '.readme-examples-'));
const typeScriptFiles = [];
let compiled = 0;

try {
  for (const path of readmes) {
    const markdown = await readFile(join(root, path), 'utf8');
    const examples = [...markdown.matchAll(/```(ts|tsx|vue|svelte)\n([\s\S]*?)```/gu)];
    assert(examples.length > 0, `${path} has no compilable examples`);

    for (const example of examples) {
      const [, language, source] = example;
      assert(source, `${path} contains an empty ${language} example`);
      const name = `${path} example at offset ${example.index}`;

      if (language === 'ts' || language === 'tsx') {
        const file = join(temporaryDirectory, `example-${compiled}.${language}`);
        await writeFile(file, source);
        typeScriptFiles.push(file);
      } else {
        compileFrameworkExample(name, language, source);
      }
      compiled += 1;
    }
  }

  const cssDeclaration = join(temporaryDirectory, 'style.d.ts');
  await writeFile(cssDeclaration, "declare module '*.css';\n");
  typecheckTypeScriptExamples([...typeScriptFiles, cssDeclaration]);
} finally {
  await rm(temporaryDirectory, { force: true, recursive: true });
}

process.stdout.write(
  `${compiled} README examples compile; TypeScript and React examples also typecheck.\n`,
);

function compileFrameworkExample(name, language, source) {
  if (language === 'vue') {
    const vueSource = /<(?:script|template)(?:\s|>)/u.test(source)
      ? source
      : `<template>\n${source}</template>`;
    const { descriptor, errors } = parseVue(vueSource, { filename: name });
    if (errors.length > 0) {
      throw new Error(`${name} does not parse as Vue: ${errors.map(String).join('; ')}`);
    }

    if (descriptor.script || descriptor.scriptSetup) {
      compileScript(descriptor, { id: name });
    }

    if (descriptor.template) {
      const result = compileTemplate({
        filename: name,
        id: name,
        source: descriptor.template.content,
      });
      if (result.errors.length > 0) {
        throw new Error(
          `${name} template does not compile: ${result.errors.map(String).join('; ')}`,
        );
      }
    }
    return;
  }

  if (language === 'svelte') {
    compileSvelte(source, { filename: name, generate: false });
    return;
  }

  throw new Error(`${name} has an unsupported language: ${language}`);
}

function typecheckTypeScriptExamples(files) {
  const result = spawnSync(
    join(root, 'node_modules', '.bin', 'tsc'),
    [
      '--noEmit',
      '--ignoreConfig',
      '--strict',
      '--skipLibCheck',
      '--module',
      'ESNext',
      '--moduleResolution',
      'Bundler',
      '--target',
      'ES2022',
      '--jsx',
      'react-jsx',
      ...files,
    ],
    { cwd: root, encoding: 'utf8' },
  );

  if (result.status !== 0) {
    process.stderr.write(result.stdout);
    process.stderr.write(result.stderr);
    throw new Error('TypeScript and React README examples failed to typecheck.');
  }
}
