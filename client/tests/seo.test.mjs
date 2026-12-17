import test from 'node:test';
import assert from 'node:assert/strict';
import { pageSeo, renderHtml } from '../server/seo.mjs';

const origin = 'https://shop.example';
const product = { idx: 7, name: 'Gold <ring>', ref: 'R-7', mat: 'gold', price: 100000, visible: true, published: true,
  sizes: [{ label: 'One', quantity: 0, unlimited: true }] };

test('home can be found as 마르콥 and Marcob', async () => {
  const seo = await pageSeo('/', origin);
  assert.match(seo.title, /마르콥/);
  assert.match(seo.title, /Marcob/);
  assert.match(seo.description, /마르콥/);
  assert.match(seo.description, /Marcob/);
  assert.equal(seo.data.name, '마르콥');
  assert.ok(seo.data.alternateName.includes('Marcob.'));
  const html = renderHtml('<head><!--seo:start--><!--seo:end--></head><div id="root"></div>', seo, origin);
  assert.ok(html.includes('마르콥 Marcob.'));
  const withNaver = renderHtml(
    '<head><!--seo:start--><!--seo:end--><meta name="naver-site-verification" content="e0a76f057d2c5fca2a21212671739fe553198dbf" /></head><div id="root"></div>',
    seo,
    origin,
  );
  assert.ok(withNaver.includes('name="naver-site-verification"'));
});

test('server HTML contains escaped product metadata, canonical and orderable stock', async () => {
  const seo = await pageSeo('/shop/7', origin, async () => product);
  assert.equal(seo.status, 200);
  assert.equal(seo.data.offers.availability, 'https://schema.org/InStock');
  const html = renderHtml('<head><!--seo:start--><!--seo:end--></head><div id="root"></div>', seo, origin);
  assert.ok(html.includes('Gold &lt;ring&gt;'));
  assert.ok(html.includes('https://shop.example/shop/7'));
  assert.ok(!html.includes('Gold <ring>'));
  assert.ok(html.includes('\\u003c'));
});

test('hidden, unavailable and unknown products return real noindex 404', async () => {
  for (const data of [null, { ...product, visible: false }, { ...product, publishAt: '2999-01-01T00:00:00Z' }]) {
    const seo = await pageSeo('/shop/7', origin, async () => data);
    assert.equal(seo.status, 404);
    assert.equal(seo.noindex, true);
  }
  assert.equal((await pageSeo('/unknown', origin)).status, 404);
});

test('custom switch fails closed and private pages are excluded', async () => {
  assert.equal((await pageSeo('/custom', origin, async () => ({}))).status, 404);
  const custom = await pageSeo('/custom', origin, async () => ({ customPageEnabled: true }));
  assert.equal(custom.status, 200);
  assert.equal(custom.noindex, true);
  for (const path of ['/admin', '/admin/appearance', '/checkout/success', '/auth/reset', '/account/closed']) {
    assert.equal((await pageSeo(path, origin)).noindex, true);
  }
});

test('sold out is never reported as preorder and a product replaces home HTML', async () => {
  const seo = await pageSeo('/shop/7', origin, async () => ({ ...product, sizes: [{ quantity: 0 }] }));
  assert.equal(seo.data.offers.availability, 'https://schema.org/OutOfStock');
  const home = renderHtml('<!--seo:start--><!--seo:end--><div id="root"></div>', await pageSeo('/', origin), origin);
  const html = renderHtml(home, seo, origin);
  assert.equal((html.match(/<title>/g) || []).length, 1);
  assert.equal((html.match(/id="marcob-jsonld"/g) || []).length, 1);
  assert.ok(html.includes('<article>'));
});

test('upstream outage propagates instead of turning into permanent product 404', async () => {
  await assert.rejects(pageSeo('/shop/7', origin, async () => { throw new Error('offline'); }), /offline/);
});

test('product names containing replacement tokens cannot duplicate the template', async () => {
  const seo = await pageSeo('/shop/7', origin, async () => ({ ...product, name: "$& $` $'" }));
  const html = renderHtml('<!--seo:start--><!--seo:end--><div id="root"></div>', seo, origin);
  assert.equal((html.match(/id="root"/g) || []).length, 1);
  assert.equal((html.match(/<!--seo:start-->/g) || []).length, 1);
  assert.equal((html.match(/<title>/g) || []).length, 1);
});

test('offer price includes required options and omits out-of-stock cheaper sizes', async () => {
  const seo = await pageSeo('/shop/7', origin, async () => ({ ...product,
    materials: [{ additionalPrice: 3000 }], gemstones: [{ additionalPrice: 4000 }],
    sizes: [{ quantity: 0, additionalPrice: 0 }, { quantity: 2, additionalPrice: 2000 }],
  }));
  assert.equal(seo.data.offers.price, 109000);
  assert.ok(seo.description.includes('109,000'));
  const legacy = await pageSeo('/shop/7', origin, async () => ({ ...product, sizes: [] }));
  assert.equal(legacy.data.offers.availability, 'https://schema.org/InStock');
});
