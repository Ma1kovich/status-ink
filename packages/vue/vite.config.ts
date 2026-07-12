import vue from '@vitejs/plugin-vue';
import { defineConfig } from 'vite-plus';

export default defineConfig({
  plugins: [vue()],
  pack: {
    dts: {
      vue: true,
    },
    deps: {
      neverBundle: ['vue', '@status-ink/core', '@status-ink/shared'],
    },
    entry: ['src/index.ts'],
    format: ['esm'],
    plugins: [vue()],
    sourcemap: true,
  },
});
