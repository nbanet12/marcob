import { PRODUCTS as DEFAULT_PRODUCTS, COLLECTIONS as DEFAULT_COLLECTIONS } from '../data/index.js';

const STORAGE_KEY = 'marcob-admin-data';
const VERSION = 2;

export const DEFAULT_HOME = {
  heroLine1: 'Quiet',
  heroLine2: 'objects.',
  heroLead: 'Sculptural jewellery, cast in small batches and finished by hand in Seoul. Each piece is numbered before it leaves the bench.',
  heroCtaLabel: 'Enter the edition',
  heroImageUrl: '',
  heroImageUrlMobile: '',
  heroSlides: [],
  heroRatio: 'auto',
  heroRatioMobile: 'auto',
  heroMaxHeight: 920,
  heroMaxHeightMobile: 0,
  stickyImageA: '',
  stickyImageAMobile: '',
  stickyRatioA: 'auto',
  stickyRatioAMobile: 'auto',
  stickyMaxHeightA: 0,
  stickyMaxHeightAMobile: 420,
  stickyImageB: '',
  stickyImageBMobile: '',
  stickyRatioB: 'auto',
  stickyRatioBMobile: 'auto',
  stickyMaxHeightB: 0,
  stickyMaxHeightBMobile: 420,
  stickyImageC: '',
  stickyImageCMobile: '',
  stickyRatioC: 'auto',
  stickyRatioCMobile: 'auto',
  stickyMaxHeightC: 0,
  stickyMaxHeightCMobile: 420,
  stickyShowcaseC: [],
  stickyLabelA: 'Edition 04 · Lookbook',
  stickyLabelB: 'Archive · Selected',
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

export const DEFAULT_SILVER = {
  eyebrow: 'Silver',
  headline: '은에 대하여',
  headlineItalic: '소개',
  lead: '',
  body: '',
  detailTitle: '',
  detailBody: '',
  history: [
    { year: '', title: '', body: '' },
    { year: '', title: '', body: '' },
  ],
};

const DEFAULT_SETTINGS = {
  siteName: 'Marcob.',
  bagEnabled: true,
  reservationEnabled: true,
  footerNewsletterEnabled: false,
  customPageEnabled: false,
  navCollectionsEnabled: false,
  navAtelierEnabled: false,
  navRecommendEnabled: false,
  homeAtelierSectionEnabled: false,
  homeNewVisible: false,
  categoryVisibility: {
    Rings: true,
    Necklaces: true,
    Earrings: true,
    Bracelets: true,
    Objects: true,
  },
  contactEmail: 'hello@marcob.studio',
  hostingProvider: 'Vercel (웹), Amazon Web Services (API·DB)',
  legalName: '뎅 마시 (Den Marshi)',
  ceoName: '이환',
  businessAddress: '경기도 양주시 삼숭로 155, 상가동 1층 4호(삼숭동, 1필지)',
  businessPhone: '010-2970-7981',
  businessNumber: '222-11-93177',
  mailOrderNumber: '2026-경기양주-2948',
  mailOrderOffice: '',
  asPhone: '010-2970-7981',
  footerCols: [
    { h: 'Shop', items: ['Shop', 'Collections', 'Recommend'] },
    { h: 'Atelier', items: ['Story', 'Care', 'Visit'] },
    { h: 'House', items: ['Shipping & returns', 'Terms', 'Privacy', 'Contact'] },
  ],
};

function buildDefaultInventory(products) {
  const inv = {};
  products.forEach((p) => {
    const bySize = {};
    (p.sizes || []).forEach((s) => {
      const label = typeof s === 'string' ? s : s?.label;
      if (!label) return;
      bySize[label] = typeof s === 'object' ? Math.max(0, Number(s.quantity) || 0) : 1;
    });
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
    silver: structuredClone(DEFAULT_SILVER),
    inventory: buildDefaultInventory(products),
    settings: structuredClone(DEFAULT_SETTINGS),
  };
}

let cache = null;
const listeners = new Set();

function persist(next) {
  cache = { ...defaultState(), ...next, version: VERSION };
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({
      version: VERSION,
      products: cache.products,
      collections: cache.collections,
      home: cache.home,
      story: cache.story,
      silver: cache.silver,
      settings: cache.settings,
      inventory: cache.inventory,
    }));
  } catch { /* quota / private mode */ }
  listeners.forEach((fn) => fn(cache));
  window.dispatchEvent(new CustomEvent('marcob-admin-update'));
  return cache;
}

export function getAdminState() {
  if (cache) return cache;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed?.version === VERSION) {
        cache = { ...defaultState(), ...parsed, version: VERSION };
        return cache;
      }
    }
  } catch { /* ignore */ }
  cache = defaultState();
  return cache;
}

/** API가 성공했을 때만 호출. 다음 실패 때 스토어프론트 폴백으로 쓴다. */
export function cacheApiSnapshot(partial) {
  return persist({ ...getAdminState(), ...partial });
}

export function saveAdminState(partial) {
  return persist({ ...getAdminState(), ...partial });
}

export function updateAdminState(updater) {
  const next = typeof updater === 'function' ? updater(getAdminState()) : updater;
  return persist(next);
}

export function subscribeAdminState(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function resetAdminState() {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch { /* ignore */ }
  cache = defaultState();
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
