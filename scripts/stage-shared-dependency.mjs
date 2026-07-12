import { cp, mkdir, rm } from 'node:fs/promises';
import { join } from 'node:path';

const packageRoot = process.cwd();
const sharedRoot = join(packageRoot, '..', 'shared');
const targetRoot = join(packageRoot, 'node_modules', '@status-ink', 'shared');

await rm(targetRoot, { force: true, recursive: true });
await mkdir(targetRoot, { recursive: true });

await Promise.all(
  ['dist', 'LICENSE', 'package.json', 'README.md'].map((entry) =>
    cp(join(sharedRoot, entry), join(targetRoot, entry), { recursive: true }),
  ),
);
