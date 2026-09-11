import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

const rootDir = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(rootDir, '..');

export default defineConfig({
  envDir: '..',
  appType: 'spa',
  plugins: [react()],
  resolve: {
    alias: {
      '@policies': path.join(repoRoot, 'docs/policies'),
    },
  },
  server: {
    fs: {
      allow: [rootDir, repoRoot],
    },
    proxy: {
      '/api': {
        target: 'http://localhost:8080',
        changeOrigin: true,
      },
      '/sitemap.xml': {
        target: 'http://localhost:8080',
        changeOrigin: true,
        rewrite: () => '/api/sitemap.xml',
      },
      '/robots.txt': {
        target: 'http://localhost:8080',
        changeOrigin: true,
        rewrite: () => '/api/robots.txt',
      },
    },
  },
});
