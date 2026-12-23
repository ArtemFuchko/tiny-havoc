import { defineConfig } from 'vite';

// Relative base: the build must run from any subfolder (GitHub Pages /tiny-havoc/, CrazyGames iframe).
export default defineConfig({
  base: './',
  build: { outDir: 'dist', target: 'es2022' },
});
