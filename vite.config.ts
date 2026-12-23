import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

const rootDir = fileURLToPath(new URL('.', import.meta.url));

const apiProxy = {
  '/api/ai-hearing': {
    target: 'http://127.0.0.1:8787',
    changeOrigin: true,
  },
  '/api/live-meeting': {
    target: 'http://127.0.0.1:8787',
    changeOrigin: true,
  },
};

export default defineConfig({
  base: './',
  plugins: [react()],
  resolve: {
    alias: {
      '@': resolve(rootDir, 'src'),
    },
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks(id: string) {
          if (id.includes('/node_modules/')) {
            if (/\/node_modules\/(react|react-dom|scheduler|zustand)\//.test(id)) return 'vendor-react';
            if (id.includes('/node_modules/framer-motion/') || id.includes('/node_modules/motion-')) return 'vendor-motion';
            if (id.includes('/node_modules/lucide-react/')) return 'vendor-icons';
            if (id.includes('/node_modules/zod/')) return 'vendor-zod';
            return undefined;
          }
          const caseMatch = /\/src\/data\/cases\/([^/]+)\//.exec(id);
          if (caseMatch && caseMatch[1]) return `case-${caseMatch[1]}`;
          return undefined;
        },
      },
    },
  },
  server: {
    proxy: apiProxy,
  },
  preview: {
    proxy: apiProxy,
  },
  test: {
    environment: 'node',
    include: ['src/**/*.test.ts', 'src/**/*.test.tsx'],
  },
});
