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
  plugins: [react(), tailwindcss()],
  esbuild: {
    drop: ["console", "debugger"]
  },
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
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsidml0ZS5jb25maWcudHMiXSwKICAic291cmNlc0NvbnRlbnQiOiBbImNvbnN0IF9fdml0ZV9pbmplY3RlZF9vcmlnaW5hbF9kaXJuYW1lID0gXCJDOlxcXFxVc2Vyc1xcXFxoYXJpaFxcXFxPbmVEcml2ZVxcXFxEZXNrdG9wXFxcXEtMQVJcXFxcS0xBUl9CMkJfRlJPTlRFTkRcIjtjb25zdCBfX3ZpdGVfaW5qZWN0ZWRfb3JpZ2luYWxfZmlsZW5hbWUgPSBcIkM6XFxcXFVzZXJzXFxcXGhhcmloXFxcXE9uZURyaXZlXFxcXERlc2t0b3BcXFxcS0xBUlxcXFxLTEFSX0IyQl9GUk9OVEVORFxcXFx2aXRlLmNvbmZpZy50c1wiO2NvbnN0IF9fdml0ZV9pbmplY3RlZF9vcmlnaW5hbF9pbXBvcnRfbWV0YV91cmwgPSBcImZpbGU6Ly8vQzovVXNlcnMvaGFyaWgvT25lRHJpdmUvRGVza3RvcC9LTEFSL0tMQVJfQjJCX0ZST05URU5EL3ZpdGUuY29uZmlnLnRzXCI7aW1wb3J0IHsgZGVmaW5lQ29uZmlnIH0gZnJvbSAndml0ZSc7XHJcbmltcG9ydCB0YWlsd2luZGNzcyBmcm9tICdAdGFpbHdpbmRjc3Mvdml0ZSc7XHJcbmltcG9ydCByZWFjdCBmcm9tICdAdml0ZWpzL3BsdWdpbi1yZWFjdCc7XHJcbmltcG9ydCBwYXRoIGZyb20gJ3BhdGgnO1xyXG5pbXBvcnQgeyBmaWxlVVJMVG9QYXRoIH0gZnJvbSAndXJsJztcclxuXHJcbmNvbnN0IF9fZmlsZW5hbWUgPSBmaWxlVVJMVG9QYXRoKGltcG9ydC5tZXRhLnVybCk7XHJcbmNvbnN0IF9fZGlybmFtZSA9IHBhdGguZGlybmFtZShfX2ZpbGVuYW1lKTtcclxuXHJcbi8vIGh0dHBzOi8vdml0ZWpzLmRldi9jb25maWcvXHJcbmV4cG9ydCBkZWZhdWx0IGRlZmluZUNvbmZpZyh7XHJcbiAgcGx1Z2luczogW3JlYWN0KCksIHRhaWx3aW5kY3NzKCldLFxyXG4gIGVzYnVpbGQ6IHtcclxuICAgIGRyb3A6IFsnY29uc29sZScsICdkZWJ1Z2dlciddLFxyXG4gIH0sXHJcbiAgcmVzb2x2ZToge1xyXG4gICAgYWxpYXM6IHtcclxuICAgICAgJ0AnOiBwYXRoLnJlc29sdmUoX19kaXJuYW1lLCAnLi9zcmMnKSxcclxuICAgIH0sXHJcbiAgfSxcclxuICAvKlxyXG4gIHNlcnZlcjoge1xyXG4gICAgcHJveHk6IHtcclxuICAgICAgLy8gSG90ZWwgc2VhcmNoIHNlcnZpY2UgXHUyMDE0IHBvcnQgNTAxMlxyXG4gICAgICAnL2Rlc3RpbmF0aW9ucyc6IHtcclxuICAgICAgICB0YXJnZXQ6ICdodHRwOi8vbG9jYWxob3N0OjUwMTInLFxyXG4gICAgICAgIGNoYW5nZU9yaWdpbjogdHJ1ZSxcclxuICAgICAgICBwcm94eVRpbWVvdXQ6IDEyMDAwMCwgLy8gMTIwIHNlY29uZHNcclxuICAgICAgICB0aW1lb3V0OiAxMjAwMDAsXHJcbiAgICAgIH0sXHJcbiAgICAgIC8vIEhvdGVsIGJvb2tpbmcgc2VydmljZSBcdTIwMTQgcG9ydCA1MDEzXHJcbiAgICAgICcvaG90ZWxzJzoge1xyXG4gICAgICAgIHRhcmdldDogJ2h0dHA6Ly9sb2NhbGhvc3Q6NTAxMycsXHJcbiAgICAgICAgY2hhbmdlT3JpZ2luOiB0cnVlLFxyXG4gICAgICB9LFxyXG4gICAgICAvLyBJbnN1cmFuY2Ugc2VydmljZSBcdTIwMTQgcG9ydCA1MDE0XHJcbiAgICAgICcvYXBpL2luc3VyYW5jZSc6IHtcclxuICAgICAgICB0YXJnZXQ6ICdodHRwOi8vbG9jYWxob3N0OjUwMTQnLFxyXG4gICAgICAgIGNoYW5nZU9yaWdpbjogdHJ1ZSxcclxuICAgICAgfSxcclxuICAgIH0sXHJcbiAgfSxcclxuICAqL1xyXG59KTtcclxuIl0sCiAgIm1hcHBpbmdzIjogIjtBQUFrVyxTQUFTLG9CQUFvQjtBQUMvWCxPQUFPLGlCQUFpQjtBQUN4QixPQUFPLFdBQVc7QUFDbEIsT0FBTyxVQUFVO0FBQ2pCLFNBQVMscUJBQXFCO0FBSm1NLElBQU0sMkNBQTJDO0FBTWxSLElBQU0sYUFBYSxjQUFjLHdDQUFlO0FBQ2hELElBQU0sWUFBWSxLQUFLLFFBQVEsVUFBVTtBQUd6QyxJQUFPLHNCQUFRLGFBQWE7QUFBQSxFQUMxQixTQUFTLENBQUMsTUFBTSxHQUFHLFlBQVksQ0FBQztBQUFBLEVBQ2hDLFNBQVM7QUFBQSxJQUNQLE1BQU0sQ0FBQyxXQUFXLFVBQVU7QUFBQSxFQUM5QjtBQUFBLEVBQ0EsU0FBUztBQUFBLElBQ1AsT0FBTztBQUFBLE1BQ0wsS0FBSyxLQUFLLFFBQVEsV0FBVyxPQUFPO0FBQUEsSUFDdEM7QUFBQSxFQUNGO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQXdCRixDQUFDOyIsCiAgIm5hbWVzIjogW10KfQo=
