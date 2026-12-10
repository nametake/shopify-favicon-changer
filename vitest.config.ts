import path from 'path';
import { defineConfig } from 'vitest/config';

// Kept apart from vite.config.ts because the CRXJS plugin expects an extension build.
export default defineConfig({
  resolve: {
    alias: {
      '@': path.resolve(import.meta.dirname, 'src'),
    },
  },
  test: {
    environment: 'jsdom',
    environmentOptions: {
      jsdom: { url: 'https://admin.shopify.com/' },
    },
  },
});
