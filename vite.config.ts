import { defineConfig } from 'vite';

// GitHub Pages serves this branch's /docs folder, under /MMA-MOD/, so asset paths must be relative.
export default defineConfig({
  base: './',
  build: { outDir: 'docs', emptyOutDir: true },
});
