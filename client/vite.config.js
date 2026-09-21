import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import { pageSeo, renderHtml } from './server/seo.mjs';

const rootDir = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(rootDir, '..');

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, repoRoot, '');
  const origin = (env.VITE_PUBLIC_ORIGIN || env.WEB_CLIENT_URL
    || (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : 'http://localhost:5173')).replace(/\/$/, '');
  return {
  envDir: '..',
  appType: 'spa',
  plugins: [react(), {
    name: 'homepage-seo',
    async transformIndexHtml(html) {
      return renderHtml(html, await pageSeo('/', origin), origin);
    },
  }],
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
  };
});
