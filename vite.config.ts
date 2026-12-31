import { defineConfig } from 'vite';

// Relative base: the build must run from any subfolder (GitHub Pages /tiny-havoc/, CrazyGames iframe).
export default defineConfig({
  base: './',
  build: {
    outDir: 'dist',
    target: 'es2022',
    assetsInlineLimit: (file) => (/assets\/(thumbs|stickers)\//.test(file) ? false : undefined), // hundreds of small pictures for the shelves, nobody waits for them in front of the menu
  },
});
