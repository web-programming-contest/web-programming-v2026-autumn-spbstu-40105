import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Фронтенд запускается на localhost:3000, бекенд — на localhost:8080.
// Запросы на /api/* проксируются на бекенд, чтобы cookie сессии работали без CORS-сложностей.
export default defineConfig({
  plugins: [react()],
  // относительные пути к файлам — чтобы демо-сборку можно было открыть с любого адреса
  base: process.env.VITE_DEMO === '1' ? './' : '/',
  server: {
    port: 3000,
    strictPort: true,
    proxy: {
      '/api': {
        target: process.env.API_URL || 'http://localhost:8080',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api/, ''),
      },
    },
  },
  preview: { port: 3000 },
});
