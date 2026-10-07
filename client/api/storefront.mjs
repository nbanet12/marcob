import { readFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { pageSeo, renderHtml } from '../server/seo.mjs';

const roots = [
  process.cwd(),
  join(dirname(fileURLToPath(import.meta.url)), '..'),
];

async function readProjectFile(name) {
  let lastError;
  for (const root of roots) {
    try {
      return await readFile(join(root, name), 'utf8');
    } catch (error) {
      lastError = error;
    }
  }
  throw lastError;
}

let template;
export default async function handler(req, res) {
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  // No shared caching: visibility and custom-page switches must take effect immediately.
  res.setHeader('Cache-Control', 'private, no-store');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  try {
    template ||= await readProjectFile('dist/index.html');
  } catch {
    res.statusCode = 503;
    res.setHeader('Retry-After', '60');
    res.end('<!doctype html><html lang="ko"><title>Marcob.</title><p>잠시 후 다시 방문해 주세요.</p></html>');
    return;
  }

  try {
    const config = JSON.parse(await readProjectFile('vercel.json'));
    const apiOrigin = process.env.SEO_API_ORIGIN || config.rewrites.find((rule) => rule.source === '/api/:path*').destination.split('/api/')[0];
    const requestUrl = new URL(req.url, 'https://localhost');
    const raw = req.query?.path ?? requestUrl.searchParams.get('path') ?? '';
    const path = `/${String(raw).replace(/^\/+|\/+$/g, '')}`.split(/[?#]/)[0];
    const origin = new URL(process.env.VITE_PUBLIC_ORIGIN || process.env.WEB_CLIENT_URL
      || `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL || req.headers.host}`).origin;
    const fetchData = async (route) => {
      const response = await fetch(`${apiOrigin}${route}`, { signal: AbortSignal.timeout(5000), headers: { Accept: 'application/json' } });
      if (response.status === 404) return null;
      if (!response.ok) throw new Error('Catalog unavailable');
      return response.json();
    };
    const meta = await pageSeo(path, origin, fetchData);
    if (meta.noindex) res.setHeader('X-Robots-Tag', 'noindex, nofollow');
    res.statusCode = meta.status;
    res.end(renderHtml(template, meta, origin));
  } catch {
    // Catalog lookup failed. Still open the app instead of the one-line outage page.
    res.statusCode = 200;
    res.end(template);
  }
}
