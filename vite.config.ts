import { svelte } from '@sveltejs/vite-plugin-svelte';
import vue from '@vitejs/plugin-vue';
import { defineConfig } from 'vite-plus';

export default defineConfig({
  plugins: [svelte(), vue()],
  resolve: {
    conditions: ['browser'],
    alias: {
      '@status-ink/core': new URL('./packages/core/src/index.ts', import.meta.url).pathname,
      '@status-ink/react/style.css': new URL('./packages/shared/src/style.css', import.meta.url)
        .pathname,
      '@status-ink/react': new URL('./packages/react/src/index.ts', import.meta.url).pathname,
      '@status-ink/shared': new URL('./packages/shared/src/index.ts', import.meta.url).pathname,
      '@status-ink/svelte/style.css': new URL('./packages/shared/src/style.css', import.meta.url)
        .pathname,
      '@status-ink/svelte': new URL('./packages/svelte/src/index.ts', import.meta.url).pathname,
      '@status-ink/vue/style.css': new URL('./packages/shared/src/style.css', import.meta.url)
        .pathname,
      '@status-ink/vue': new URL('./packages/vue/src/index.ts', import.meta.url).pathname,
    },
  },
  fmt: {
    ignorePatterns: ['dist/**'],
    singleQuote: true,
    sortPackageJson: true,
  },
  lint: {
    ignorePatterns: ['dist/**'],
    options: {
      typeAware: true,
      typeCheck: true,
    },
  },
  test: {
    coverage: {
      exclude: ['**/*.d.ts'],
      include: ['packages/*/src/**/*.{svelte,ts,tsx,vue}'],
      provider: 'v8',
    },
    include: ['packages/**/*.test.{ts,tsx}', 'apps/**/*.test.{ts,tsx}'],
  },
});
