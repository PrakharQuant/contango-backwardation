import { defineConfig } from 'vite';

export default defineConfig({
  base: '/contango-backwardation/',
  build: {
    outDir: 'dist',
    sourcemap: false,
  },
});
