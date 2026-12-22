import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), 'VITE_');

  return {
    plugins: [react(), tailwindcss()],
    server: {
      port: 5173,
      proxy: {
        '/api': {
          target: env.VITE_API_BASE_URL || 'http://localhost:8081',
          changeOrigin: true,
          configure: (proxy) => {
            // The request is server-to-server, so Spring's CORS checks should not apply.
            proxy.on('proxyReq', (proxyReq) => proxyReq.removeHeader('origin'));

            // Tell the frontend clearly that the backend is down.
            proxy.on('error', (_error, _req, res) => {
              if (!res.writeHead || res.headersSent) return;
              res.writeHead(503, { 'Content-Type': 'application/json' });
              res.end(JSON.stringify({ code: 'BACKEND_UNAVAILABLE' }));
            });
          },
        },
      },
    },
  };
});
