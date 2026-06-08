import { PRODUCTS as DEFAULT_PRODUCTS, COLLECTIONS as DEFAULT_COLLECTIONS } from '../data/index.js';

const STORAGE_KEY = 'marcob-admin-data';
const VERSION = 1;

const DEFAULT_HOME = {
  heroLine1: 'Quiet',
  heroLine2: 'objects.',
  heroLead: 'Sculptural jewellery, cast in small batches and finished by hand in Seoul. Each piece is numbered before it leaves the bench.',
  featuredProductIds: ['halo-narrow', 'drop-oblong', 'anchor-chain', 'vessel-cuff', 'talisman-small'],
  stickyShowcaseA: ['halo-narrow', 'drop-oblong', 'anchor-chain', 'vessel-cuff', 'talisman-small'],
  stickyShowcaseB: ['vellum-signet', 'hour-ii', 'comma-stud', 'bone-broad', 'marin-mid'],
  marqueeItems: [
    'Edition 10 — Quiet objects',
    'Hand-finished in Seoul',
    '14k gold · brushed silver',
    'Numbered before dispatch',
    'Small batches of twelve',
  ],
  journalPreviewCount: 3,
};

const DEFAULT_STORY = {
  eyebrow: 'The atelier',
  headline: 'A house of',
  headlineItalic: 'quiet objects.',
  lead: 'Marcob. began at a bench in Seoul in 2018 — a typed list of eight rings, sent by post. The studio still works in small editions, hand-finishing every piece before it leaves.',
  chronology: [
    { year: '2018', title: 'Bench in Seoul', body: 'First pieces cast from wax drawings. Orders by letter.' },
    { year: '2020', title: 'Edition system', body: 'Seasonal editions introduced — twelve pieces, numbered.' },
    { year: '2022', title: 'Quiet I', body: 'First named edition. Eight pieces, since archived.' },
    { year: '2026', title: 'Edition 10', body: 'Quiet objects — the current season.' },
  ],
  visitHeadline: 'Visit by appointment',
  visitBody: 'The atelier is open on Thursdays and Fridays, 11:00–17:00. Write to book a visit.',
  visitEmail: 'atelier@marcob.studio',
};

const DEFAULT_SETTINGS = {
  siteName: 'Marcob.',
  bagEnabled: false,
  reservationEnabled: true,
  footerNewsletterEnabled: true,
  contactEmail: 'hello@marcob.studio',
  footerCols: [
    { h: 'Shop', items: ['New edition', 'Rings', 'Necklaces', 'Earrings', 'Objects', 'Archive'] },
    { h: 'Atelier', items: ['The studio', 'Casting', 'Care guide', 'Engraving', 'Repairs'] },
    { h: 'House', items: ['Journal', 'Stockists', 'Press', 'Contact', '@marcob.studio'] },
  ],
};

const DEFAULT_ORDERS = [
  {
    id: 'ord-001',
    ref: 'RSV-2026-0142',
    customerName: '김서연',
    customerEmail: 'seoyeon@example.com',
    productId: 'halo-narrow',
    productName: 'Halo, narrow',
    size: '11',
    status: 'pending',
    type: 'reservation',
    amount: 1240000,
    createdAt: '2026-06-01T10:30:00Z',
    note: '각인: S.Y.',
  },
  {
    id: 'ord-002',
    ref: 'RSV-2026-0141',
    customerName: 'Lee Min',
    customerEmail: 'min.lee@example.com',
    productId: 'anchor-chain',
    productName: 'Anchor chain',
    size: '45 cm',
    status: 'confirmed',
    type: 'reservation',
    amount: 2180000,
    createdAt: '2026-05-28T14:00:00Z',
    note: '',
  },
  {
    id: 'ord-003',
    ref: 'BAG-2026-0088',
    customerName: '박지훈',
    customerEmail: 'jihoon@example.com',
    productId: 'comma-stud',
    productName: 'Comma stud',
    size: 'Pair',
    status: 'shipped',
    type: 'order',
    amount: 320000,
    createdAt: '2026-05-20T09:15:00Z',
    note: '',
  },
];

const DEFAULT_CUSTOMERS = [
  { id: 'u-demo-1', name: '김서연', email: 'seoyeon@example.com', role: 'USER', createdAt: '2026-03-12' },
  { id: 'u-demo-2', name: 'Lee Min', email: 'min.lee@example.com', role: 'USER', createdAt: '2026-02-08' },
  { id: 'u-demo-3', name: '박지훈', email: 'jihoon@example.com', role: 'USER', createdAt: '2026-01-20' },
];

const DEFAULT_NEWSLETTER = [
  { id: 'nl-1', email: 'letters@example.com', subscribedAt: '2026-05-01' },
  { id: 'nl-2', email: 'studio.fan@example.com', subscribedAt: '2026-04-15' },
];

function buildDefaultInventory(products) {
  const inv = {};
  products.forEach((p) => {
    const bySize = {};
    (p.sizes || []).forEach((s) => { bySize[s] = Math.floor(Math.random() * 5) + 1; });
    inv[p.id] = {
      visible: true,
      total: Object.values(bySize).reduce((a, b) => a + b, 0),
      bySize,
    };
  });
  return inv;
}

function defaultState() {
  const products = structuredClone(DEFAULT_PRODUCTS);
  return {
    version: VERSION,
    products,
    collections: structuredClone(DEFAULT_COLLECTIONS),
    home: structuredClone(DEFAULT_HOME),
    story: structuredClone(DEFAULT_STORY),
    orders: structuredClone(DEFAULT_ORDERS),
    customers: structuredClone(DEFAULT_CUSTOMERS),
    newsletter: structuredClone(DEFAULT_NEWSLETTER),
    inventory: buildDefaultInventory(products),
    settings: structuredClone(DEFAULT_SETTINGS),
  };
}

let cache = null;
const listeners = new Set();

export function getAdminState() {
  if (cache) return cache;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      cache = { ...defaultState(), ...parsed, version: VERSION };
      return cache;
    }
  } catch { /* ignore */ }
  cache = defaultState();
  return cache;
}

export function saveAdminState(partial) {
  cache = { ...getAdminState(), ...partial, version: VERSION };
  localStorage.setItem(STORAGE_KEY, JSON.stringify(cache));
  listeners.forEach((fn) => fn(cache));
  window.dispatchEvent(new CustomEvent('marcob-admin-update'));
  return cache;
}

export function updateAdminState(updater) {
  const next = typeof updater === 'function' ? updater(getAdminState()) : updater;
  return saveAdminState(next);
}

export function subscribeAdminState(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function resetAdminState() {
  cache = defaultState();
  localStorage.removeItem(STORAGE_KEY);
  listeners.forEach((fn) => fn(cache));
  window.dispatchEvent(new CustomEvent('marcob-admin-update'));
}

export function getVisibleProducts() {
  const { products, inventory } = getAdminState();
  return products.filter((p) => inventory[p.id]?.visible !== false);
}

export function getProductById(id) {
  return getAdminState().products.find((p) => p.id === id) ?? null;
}

export function getCollectionById(id) {
  return getAdminState().collections.find((c) => c.id === id) ?? null;
}

export const ORDER_STATUSES = ['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled'];
export const PRODUCT_CATEGORIES = ['Rings', 'Necklaces', 'Earrings', 'Bracelets', 'Objects'];
export const PRODUCT_TONES = ['bone', 'ink', 'stone', 'warm', 'blush', 'ash'];
export const PRODUCT_KINDS = ['ring', 'earring', 'chain', 'cuff', 'pendant', 'bag'];

/** value = DB·FE 표시 문자열 */
export const PRODUCT_MATERIALS = [
  { value: 'Sterling silver', label: 'Sterling silver (925)' },
  { value: 'Oxidised silver', label: 'Oxidised silver' },
  { value: '14k yellow gold', label: '14k Yellow gold' },
  { value: '18k yellow gold', label: '18k Yellow gold' },
  { value: '14k white gold', label: '14k White gold' },
  { value: '18k white gold', label: '18k White gold' },
  { value: '14k rose gold', label: '14k Rose gold' },
  { value: '18k rose gold', label: '18k Rose gold' },
  { value: 'Platinum', label: 'Platinum' },
  { value: 'Gold vermeil', label: 'Gold vermeil' },
  { value: 'Mixed metal', label: 'Mixed metal' },
];

export const EDITION_CUSTOM = '__custom__';

export const PRODUCT_EDITIONS = [
  { value: 'Edition 10', label: 'Edition 10 — Quiet objects' },
  { value: 'Edition 09', label: 'Edition 09 — Object II' },
  { value: 'Edition 08', label: 'Edition 08 — Bone' },
  { value: 'Edition 07', label: 'Edition 07 — Marin' },
  { value: 'Edition 06', label: 'Edition 06 — Halo' },
  { value: 'Edition 05', label: 'Edition 05' },
  { value: 'Edition 04', label: 'Edition 04' },
  { value: 'Edition 03', label: 'Edition 03' },
  { value: 'Edition 02', label: 'Edition 02' },
  { value: 'Edition 01', label: 'Edition 01' },
];
