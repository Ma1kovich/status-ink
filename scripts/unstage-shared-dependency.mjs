import { rmdir, rm } from 'node:fs/promises';
import { join } from 'node:path';

const nodeModulesRoot = join(process.cwd(), 'node_modules');
const scopeRoot = join(nodeModulesRoot, '@status-ink');

await rm(join(scopeRoot, 'shared'), { force: true, recursive: true });
await removeIfEmpty(scopeRoot);
await removeIfEmpty(nodeModulesRoot);

async function removeIfEmpty(path) {
  try {
    await rmdir(path);
  } catch (error) {
    if (error.code !== 'ENOENT' && error.code !== 'ENOTEMPTY') {
      throw error;
    }
  }
}
