import { defineConfig } from 'vite-plus';

export default defineConfig({
  pack: {
    deps: {
      neverBundle: ['@status-ink/core'],
    },
    dts: true,
    entry: ['src/index.ts'],
    format: ['esm'],
    sourcemap: true,
  },
});
