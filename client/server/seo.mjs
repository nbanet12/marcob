import { minimumConfiguredPrice } from '../src/lib/productOptions.js';

export const DEFAULT_DESCRIPTION = '서울 아틀리에 Marcob.의 조형적인 주얼리. 링, 네크리스, 이어링과 한정 에디션을 만나보세요.';
const TITLES = {
  '/': 'Marcob. — Quiet objects, made in Seoul', '/shop': 'Shop — Marcob.',
  '/collections': 'Collections — Marcob.', '/story': 'Atelier — Marcob.', '/silver': '실버 소개 — Marcob.', '/recommend': '추천 — Marcob.',
  '/terms': '이용약관 — Marcob.', '/privacy': '개인정보처리방침 — Marcob.',
  '/shipping-returns': '배송 · 취소 · 교환 — Marcob.', '/care': '케어 · A/S — Marcob.',
};
export function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
}
export function safeImage(value, origin) {
  try { const url = new URL(value, origin); return ['https:', 'http:'].includes(url.protocol) ? url.href : ''; } catch { return ''; }
}
function visible(product) {
  return product && product.visible !== false
    && (!product.publishAt || Date.parse(product.publishAt) <= Date.now() || product.showBeforeOpen === true);
}
export async function pageSeo(path, origin, fetchData) {
  const meta = { title: TITLES[path] || 'Marcob.', description: DEFAULT_DESCRIPTION, path,
    image: `${origin}/social-image.jpg`, status: 200, noindex: false, content: '', data: null };
  const notFound = () => ({ ...meta, title: '페이지를 찾을 수 없습니다 — Marcob.', noindex: true, status: 404 });
  if (path === '/') {
    meta.data = { '@context': 'https://schema.org', '@type': 'Organization', name: 'Marcob.', url: `${origin}/` };
  } else if (/^\/shop\/[^/]+$/.test(path)) {
    const id = decodeURIComponent(path.slice(6));
    const product = /^\d+$/.test(id) ? await fetchData(`/api/products/${id}`)
      : (await fetchData('/api/products'))?.find((p) => p.id === id);
    if (!visible(product)) return notFound();
    if (product.idx != null) meta.path = `/shop/${product.idx}`;
    meta.title = `${product.name} — Marcob.`;
    const price = minimumConfiguredPrice(product);
    meta.description = `${product.name} · ${product.mat || product.cat || 'Marcob. 주얼리'} · ${price.toLocaleString('ko-KR')}원부터. 서울 아틀리에 Marcob.`;
    meta.image = safeImage(product.images?.find((img) => img.role !== 'detail')?.url || product.imageUrl, origin) || meta.image;
    const stock = !product.sizes?.length || product.sizes.some((size) => size.unlimited || Number(size.quantity) > 0 || typeof size === 'string');
    const available = product.preOrder ? product.preOrderActive === true : product.published !== false;
    meta.data = { '@context': 'https://schema.org', '@type': 'Product', name: product.name,
      image: [meta.image], description: meta.description, sku: product.ref || String(product.idx),
      brand: { '@type': 'Brand', name: 'Marcob.' }, offers: { '@type': 'Offer',
        url: `${origin}${meta.path}`, priceCurrency: 'KRW', price,
        availability: `https://schema.org/${available && stock ? (product.preOrder ? 'PreOrder' : 'InStock') : 'OutOfStock'}` } };
    meta.content = `<article><h1>${escapeHtml(product.name)}</h1><p>${escapeHtml(meta.description)}</p><img src="${escapeHtml(meta.image)}" alt="${escapeHtml(product.name)}" width="480" /></article>`;
  } else if (/^\/collections\/[^/]+$/.test(path)) {
    const collection = await fetchData(`/api/collections/${encodeURIComponent(decodeURIComponent(path.slice(13)))}`);
    if (!collection || collection.visible === false) return notFound();
    meta.title = `${collection.title} — Marcob.`;
    meta.description = collection.sub || DEFAULT_DESCRIPTION;
  } else if (path === '/custom') {
    const settings = await fetchData('/api/content/settings');
    if (settings?.customPageEnabled !== true) return notFound();
    meta.noindex = true;
  } else if (!TITLES[path]) {
    if (/^\/(?:admin|test)(?:\/.*)?$/.test(path)
      || /^\/(?:login|signup|cart|wishlist|inquiry|checkout(?:\/(?:success|fail))?|account(?:\/(?:profile|addresses|orders|coupons|consents|withdraw|closed))?|orders(?:\/[^/]+)?|auth\/(?:forgot|reset))$/.test(path)) meta.noindex = true;
    else return notFound();
  }
  if (!meta.noindex && !meta.content) meta.content = `<h1>${escapeHtml(meta.title)}</h1><p>${escapeHtml(meta.description)}</p>`;
  return meta;
}

export function renderHtml(template, meta, origin) {
  const canonical = `${origin}${meta.path === '/' ? '/' : meta.path}`;
  const tag = (kind, name, content) => `<meta ${kind}="${name}" content="${escapeHtml(content)}" />`;
  const head = [
    `<title>${escapeHtml(meta.title)}</title>`,
    tag('name', 'description', meta.description), tag('name', 'robots', meta.noindex ? 'noindex,nofollow' : 'index,follow'),
    `<link rel="canonical" href="${escapeHtml(canonical)}" />`,
    tag('property', 'og:title', meta.title), tag('property', 'og:description', meta.description),
    tag('property', 'og:url', canonical), tag('property', 'og:type', 'website'),
    tag('property', 'og:site_name', 'Marcob.'), tag('property', 'og:locale', 'ko_KR'), tag('property', 'og:image', meta.image),
    tag('name', 'twitter:card', 'summary_large_image'), tag('name', 'twitter:title', meta.title),
    tag('name', 'twitter:description', meta.description), tag('name', 'twitter:image', meta.image),
    meta.data ? `<script id="marcob-jsonld" type="application/ld+json">${JSON.stringify(meta.data).replace(/</g, '\\u003c')}</script>` : '',
  ].join('\n');
  const body = `<main>${meta.content || `<h1>${escapeHtml(meta.title)}</h1>`}<nav><a href="/shop">Shop</a> · <a href="/collections">Collections</a> · <a href="/story">Atelier</a> · <a href="/silver">Silver</a></nav></main>`;
  const prerender = `<div id="seo-prerender" class="seo-prerender" hidden>${body}</div>`;
  const withHead = template.replace(/<!--seo:start-->[\s\S]*?<!--seo:end-->/, () => `<!--seo:start-->${head}<!--seo:end-->`);
  if (/id="seo-prerender"/.test(withHead)) {
    return withHead.replace(/<div id="seo-prerender"[^>]*>[\s\S]*?<\/div>/, () => prerender);
  }
  return withHead.replace(/<div id="root"/, () => `${prerender}<div id="root"`);
}
