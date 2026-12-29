import { fileURLToPath, URL } from 'node:url';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    host: '127.0.0.1',
    port: 5173,
    proxy: {
      '/api': { target: 'http://127.0.0.1:8787', changeOrigin: false },
    },
  },
  build: {
    target: 'es2022',
    sourcemap: false,
    rollupOptions: {
      input: {
        main: fileURLToPath(new URL('./index.html', import.meta.url)),
        nexus: fileURLToPath(new URL('./nexus-monitoring-rumah/index.html', import.meta.url)),
      },
      output: {
        manualChunks(id: string) {
          if (id.includes('framer-motion')) return 'motion';
          if (id.includes('react-dom') || id.includes('/react/')) return 'react';
          if (id.includes('highlight.js')) return 'highlight';
          return undefined;
        },
      },
    },
  },
});
