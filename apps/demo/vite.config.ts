import vue from '@vitejs/plugin-vue';
import { defineConfig } from 'vite-plus';

export default defineConfig({
  base: '/status-ink/',
  plugins: [vue()],
  resolve: {
    alias: {
      '@status-ink/core': new URL('../../packages/core/src/index.ts', import.meta.url).pathname,
      '@status-ink/shared': new URL('../../packages/shared/src/index.ts', import.meta.url).pathname,
      '@status-ink/vue/style.css': new URL('../../packages/shared/src/style.css', import.meta.url)
        .pathname,
      '@status-ink/vue': new URL('../../packages/vue/src/index.ts', import.meta.url).pathname,
    },
  },
});
