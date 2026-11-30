/// <reference types="vitest/config" />
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

// The mock (json-server) runs on :3001. Proxying /api keeps the frontend free of base URLs
// and lets `npm run web -- --host` work from a real phone, which can't reach the laptop's localhost.
const MOCK_URL = 'http://127.0.0.1:3001';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    // Opens the browser on `npm run dev` (the terminal stays busy while the servers run,
    // which can look like nothing happened). Off in CI.
    open: process.env.CI ? false : '/',
    proxy: {
      '/api': {
        target: MOCK_URL,
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api/, ''),
      },
    },
  },
  // MapLibre's worker uses ES imports and MapLibre starts it as a module worker.
  worker: { format: 'es' },
  test: {
    environment: 'node',
    include: ['src/**/*.test.ts', 'scripts/**/*.test.mjs'],
  },
});
