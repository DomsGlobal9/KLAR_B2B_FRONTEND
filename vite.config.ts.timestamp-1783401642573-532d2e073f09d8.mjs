// vite.config.ts
import { defineConfig } from "file:///C:/Users/harih/OneDrive/Desktop/KLAR/KLAR_B2B_FRONTEND/node_modules/vite/dist/node/index.js";
import tailwindcss from "file:///C:/Users/harih/OneDrive/Desktop/KLAR/KLAR_B2B_FRONTEND/node_modules/@tailwindcss/vite/dist/index.mjs";
import react from "file:///C:/Users/harih/OneDrive/Desktop/KLAR/KLAR_B2B_FRONTEND/node_modules/@vitejs/plugin-react/dist/index.js";
import path from "path";
import { fileURLToPath } from "url";
var __vite_injected_original_import_meta_url = "file:///C:/Users/harih/OneDrive/Desktop/KLAR/KLAR_B2B_FRONTEND/vite.config.ts";
var __filename = fileURLToPath(__vite_injected_original_import_meta_url);
var __dirname = path.dirname(__filename);
var vite_config_default = defineConfig({
  test: {
    environment: "jsdom",
    globals: true,
    setupFiles: []
  },
  plugins: [react(), tailwindcss()],
  // esbuild: {
  //   drop: ['console', 'debugger'],
  // },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src")
    }
  }
  /*
  server: {
    proxy: {
      // Hotel search service — port 5012
      '/destinations': {
        target: 'http://localhost:5012',
        changeOrigin: true,
        proxyTimeout: 120000, // 120 seconds
        timeout: 120000,
      },
      // Hotel booking service — port 5013
      '/hotels': {
        target: 'http://localhost:5013',
        changeOrigin: true,
      },
      // Insurance service — port 5014
      '/api/insurance': {
        target: 'http://localhost:5014',
        changeOrigin: true,
      },
    },
  },
  */
});
export {
  vite_config_default as default
};
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsidml0ZS5jb25maWcudHMiXSwKICAic291cmNlc0NvbnRlbnQiOiBbImNvbnN0IF9fdml0ZV9pbmplY3RlZF9vcmlnaW5hbF9kaXJuYW1lID0gXCJDOlxcXFxVc2Vyc1xcXFxoYXJpaFxcXFxPbmVEcml2ZVxcXFxEZXNrdG9wXFxcXEtMQVJcXFxcS0xBUl9CMkJfRlJPTlRFTkRcIjtjb25zdCBfX3ZpdGVfaW5qZWN0ZWRfb3JpZ2luYWxfZmlsZW5hbWUgPSBcIkM6XFxcXFVzZXJzXFxcXGhhcmloXFxcXE9uZURyaXZlXFxcXERlc2t0b3BcXFxcS0xBUlxcXFxLTEFSX0IyQl9GUk9OVEVORFxcXFx2aXRlLmNvbmZpZy50c1wiO2NvbnN0IF9fdml0ZV9pbmplY3RlZF9vcmlnaW5hbF9pbXBvcnRfbWV0YV91cmwgPSBcImZpbGU6Ly8vQzovVXNlcnMvaGFyaWgvT25lRHJpdmUvRGVza3RvcC9LTEFSL0tMQVJfQjJCX0ZST05URU5EL3ZpdGUuY29uZmlnLnRzXCI7aW1wb3J0IHsgZGVmaW5lQ29uZmlnIH0gZnJvbSAndml0ZSc7XHJcbmltcG9ydCB0YWlsd2luZGNzcyBmcm9tICdAdGFpbHdpbmRjc3Mvdml0ZSc7XHJcbmltcG9ydCByZWFjdCBmcm9tICdAdml0ZWpzL3BsdWdpbi1yZWFjdCc7XHJcbmltcG9ydCBwYXRoIGZyb20gJ3BhdGgnO1xyXG5pbXBvcnQgeyBmaWxlVVJMVG9QYXRoIH0gZnJvbSAndXJsJztcclxuXHJcbmNvbnN0IF9fZmlsZW5hbWUgPSBmaWxlVVJMVG9QYXRoKGltcG9ydC5tZXRhLnVybCk7XHJcbmNvbnN0IF9fZGlybmFtZSA9IHBhdGguZGlybmFtZShfX2ZpbGVuYW1lKTtcclxuXHJcbi8vIGh0dHBzOi8vdml0ZWpzLmRldi9jb25maWcvXHJcbmV4cG9ydCBkZWZhdWx0IGRlZmluZUNvbmZpZyh7XHJcbiAgdGVzdDoge1xyXG4gICAgZW52aXJvbm1lbnQ6ICdqc2RvbScsXHJcbiAgICBnbG9iYWxzOiB0cnVlLFxyXG4gICAgc2V0dXBGaWxlczogW10sXHJcbiAgfSxcclxuICBwbHVnaW5zOiBbcmVhY3QoKSwgdGFpbHdpbmRjc3MoKV0sXHJcbiAgLy8gZXNidWlsZDoge1xyXG4gIC8vICAgZHJvcDogWydjb25zb2xlJywgJ2RlYnVnZ2VyJ10sXHJcbiAgLy8gfSxcclxuICByZXNvbHZlOiB7XHJcbiAgICBhbGlhczoge1xyXG4gICAgICAnQCc6IHBhdGgucmVzb2x2ZShfX2Rpcm5hbWUsICcuL3NyYycpLFxyXG4gICAgfSxcclxuICB9LFxyXG4gIC8qXHJcbiAgc2VydmVyOiB7XHJcbiAgICBwcm94eToge1xyXG4gICAgICAvLyBIb3RlbCBzZWFyY2ggc2VydmljZSBcdTIwMTQgcG9ydCA1MDEyXHJcbiAgICAgICcvZGVzdGluYXRpb25zJzoge1xyXG4gICAgICAgIHRhcmdldDogJ2h0dHA6Ly9sb2NhbGhvc3Q6NTAxMicsXHJcbiAgICAgICAgY2hhbmdlT3JpZ2luOiB0cnVlLFxyXG4gICAgICAgIHByb3h5VGltZW91dDogMTIwMDAwLCAvLyAxMjAgc2Vjb25kc1xyXG4gICAgICAgIHRpbWVvdXQ6IDEyMDAwMCxcclxuICAgICAgfSxcclxuICAgICAgLy8gSG90ZWwgYm9va2luZyBzZXJ2aWNlIFx1MjAxNCBwb3J0IDUwMTNcclxuICAgICAgJy9ob3RlbHMnOiB7XHJcbiAgICAgICAgdGFyZ2V0OiAnaHR0cDovL2xvY2FsaG9zdDo1MDEzJyxcclxuICAgICAgICBjaGFuZ2VPcmlnaW46IHRydWUsXHJcbiAgICAgIH0sXHJcbiAgICAgIC8vIEluc3VyYW5jZSBzZXJ2aWNlIFx1MjAxNCBwb3J0IDUwMTRcclxuICAgICAgJy9hcGkvaW5zdXJhbmNlJzoge1xyXG4gICAgICAgIHRhcmdldDogJ2h0dHA6Ly9sb2NhbGhvc3Q6NTAxNCcsXHJcbiAgICAgICAgY2hhbmdlT3JpZ2luOiB0cnVlLFxyXG4gICAgICB9LFxyXG4gICAgfSxcclxuICB9LFxyXG4gICovXHJcbn0pO1xyXG4iXSwKICAibWFwcGluZ3MiOiAiO0FBQWtXLFNBQVMsb0JBQW9CO0FBQy9YLE9BQU8saUJBQWlCO0FBQ3hCLE9BQU8sV0FBVztBQUNsQixPQUFPLFVBQVU7QUFDakIsU0FBUyxxQkFBcUI7QUFKbU0sSUFBTSwyQ0FBMkM7QUFNbFIsSUFBTSxhQUFhLGNBQWMsd0NBQWU7QUFDaEQsSUFBTSxZQUFZLEtBQUssUUFBUSxVQUFVO0FBR3pDLElBQU8sc0JBQVEsYUFBYTtBQUFBLEVBQzFCLE1BQU07QUFBQSxJQUNKLGFBQWE7QUFBQSxJQUNiLFNBQVM7QUFBQSxJQUNULFlBQVksQ0FBQztBQUFBLEVBQ2Y7QUFBQSxFQUNBLFNBQVMsQ0FBQyxNQUFNLEdBQUcsWUFBWSxDQUFDO0FBQUE7QUFBQTtBQUFBO0FBQUEsRUFJaEMsU0FBUztBQUFBLElBQ1AsT0FBTztBQUFBLE1BQ0wsS0FBSyxLQUFLLFFBQVEsV0FBVyxPQUFPO0FBQUEsSUFDdEM7QUFBQSxFQUNGO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQXdCRixDQUFDOyIsCiAgIm5hbWVzIjogW10KfQo=
