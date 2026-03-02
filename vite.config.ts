import { defineConfig } from 'vite';
import tailwindcss from '@tailwindcss/vite';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [tailwindcss()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  }
  // server: {
  //   proxy: {
  //     // Route search API calls to hotel-search-service (port 5000)
  //     '/api/search': {
  //       target: 'http://localhost:5000',
  //       changeOrigin: true,
  //     },
  //     // Route booking API calls to hotel-booking-service (port 5002)
  //     '/api/booking': {
  //       target: 'http://localhost:5002',
  //       changeOrigin: true,
  //     },
  //   },
  // },
});
