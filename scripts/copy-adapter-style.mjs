import assert from 'node:assert/strict';
import { copyFile, mkdir } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const workspace = process.argv[2];

assert(workspace, 'adapter workspace is required');

const destination = join(root, workspace, 'dist', 'style.css');

await mkdir(dirname(destination), { recursive: true });
await copyFile(join(root, 'packages/shared/src/style.css'), destination);
