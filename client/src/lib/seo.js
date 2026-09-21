const SITE_NAME = 'Marcob.';
const DEFAULT_TITLE = 'Marcob. — Quiet objects, made in Seoul';
const DEFAULT_DESCRIPTION = '서울 아틀리에 Marcob.의 조형적인 주얼리. 링, 네크리스, 이어링과 한정 에디션을 만나보세요.';

function upsertMeta(attr, key, content) {
  if (typeof document === 'undefined') return;
  let el = document.head.querySelector(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content || '');
}

function upsertLink(rel, href) {
  if (typeof document === 'undefined') return;
  let el = document.head.querySelector(`link[rel="${rel}"]`);
  if (!el) {
    el = document.createElement('link');
    el.setAttribute('rel', rel);
    document.head.appendChild(el);
  }
  el.setAttribute('href', href);
}

export function siteOrigin() {
  const fromEnv = (import.meta.env.VITE_PUBLIC_ORIGIN || import.meta.env.VITE_WEB_CLIENT_URL || '').replace(/\/$/, '');
  if (fromEnv) return fromEnv;
  if (typeof window !== 'undefined' && window.location?.origin) return window.location.origin;
  return 'http://localhost:5173';
}

export function canonicalUrl(path) {
  const origin = siteOrigin();
  if (!path || path === '/') return `${origin}/`;
  const clean = path.split(/[?#]/)[0];
  return `${origin}${clean.startsWith('/') ? clean : `/${clean}`}`;
}

export function seoImage(image) {
  try {
    if (image) {
      const url = new URL(image, siteOrigin());
      if (['http:', 'https:'].includes(url.protocol)) return url.href;
    }
  } catch { /* Invalid catalog URLs use the default share image. */ }
  return canonicalUrl('/social-image.jpg');
}

export function applySeo({
  title,
  description = DEFAULT_DESCRIPTION,
  path = '/',
  image,
  type = 'website',
  noindex = false,
} = {}) {
  const fullTitle = title ? `${title} — ${SITE_NAME}` : DEFAULT_TITLE;
  const url = canonicalUrl(path);
  document.title = fullTitle;
  upsertMeta('name', 'description', description);
  upsertMeta('name', 'robots', noindex ? 'noindex,nofollow' : 'index,follow');
  upsertLink('canonical', url);
  upsertMeta('property', 'og:title', fullTitle);
  upsertMeta('property', 'og:description', description);
  upsertMeta('property', 'og:url', url);
  upsertMeta('property', 'og:type', type);
  upsertMeta('property', 'og:site_name', SITE_NAME);
  const resolvedImage = seoImage(image);
  upsertMeta('property', 'og:locale', 'ko_KR');
  upsertMeta('property', 'og:image', resolvedImage);
  upsertMeta('name', 'twitter:image', resolvedImage);
  upsertMeta('name', 'twitter:card', 'summary_large_image');
  upsertMeta('name', 'twitter:title', fullTitle);
  upsertMeta('name', 'twitter:description', description);
}

export function jsonLd(data) {
  if (typeof document === 'undefined') return;
  const id = 'marcob-jsonld';
  let el = document.getElementById(id);
  if (!data) {
    el?.remove();
    return;
  }
  if (!el) {
    el = document.createElement('script');
    el.type = 'application/ld+json';
    el.id = id;
    document.head.appendChild(el);
  }
  el.textContent = JSON.stringify(data);
}

export { DEFAULT_DESCRIPTION, DEFAULT_TITLE, SITE_NAME };
