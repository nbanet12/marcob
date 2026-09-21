import { readFile } from 'node:fs/promises';
import { pageSeo, renderHtml } from '../server/seo.mjs';

let template;
export default async function handler(req, res) {
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  // No shared caching: visibility and custom-page switches must take effect immediately.
  res.setHeader('Cache-Control', 'private, no-store');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  try {
    template ||= await readFile(`${process.cwd()}/dist/index.html`, 'utf8');
    const config = JSON.parse(await readFile(`${process.cwd()}/vercel.json`, 'utf8'));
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
    res.statusCode = 503;
    res.setHeader('Retry-After', '60');
    // Do not return a false product 404 during an API outage.
    res.end(template || '<!doctype html><html lang="ko"><title>Marcob.</title><p>잠시 후 다시 방문해 주세요.</p></html>');
  }
}
