import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

// While the panel is being built the numbers come from a server that runs beside it.
export default defineConfig({
  plugins: [react()],
  server: { port: 5610, proxy: { '/api': 'http://127.0.0.1:8090' } },
  build: { outDir: 'dist', target: 'es2022', chunkSizeWarningLimit: 1500 },
});
