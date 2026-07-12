import { defineConfig } from 'vite-plus';

export default defineConfig({
  pack: {
    dts: true,
    deps: {
      neverBundle: ['react', 'react-dom', '@status-ink/core', '@status-ink/shared'],
    },
    entry: ['src/index.ts'],
    format: ['esm'],
    sourcemap: true,
  },
});
