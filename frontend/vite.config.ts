import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { loadEnv } from 'vite';
import { defineConfig } from 'vitest/config';

export default defineConfig(({ mode }) => {
  // The .env file lives in the repository root. Only the proxy reads it here.
  const env = loadEnv(mode, '..', 'API_');

  return {
    envDir: '..',
    plugins: [react(), tailwindcss()],
    resolve: { tsconfigPaths: true },
    server: {
      port: 5173,
      strictPort: true,
      // Same origin in the browser, so the session cookie needs no CORS.
      proxy: { '/api': `http://localhost:${env.API_PORT ?? '3333'}` },
    },
    test: {
      globals: true,
      environment: 'jsdom',
      setupFiles: './src/test/setup.ts',
    },
  };
});
