import { defineConfig } from 'vite';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  server: {
    proxy: {
      '/api/b2b': {
        target: 'http://localhost:5010', // your backend
        changeOrigin: true,
      },
      // Hotel search service — port 5012
      '/api/search': {
        target: 'http://localhost:5012',
        changeOrigin: true,
      },
      // Hotel booking service — port 5013
      '/api/booking': {
        target: 'http://localhost:5013',
        changeOrigin: true,
      },
    },
  },
});
