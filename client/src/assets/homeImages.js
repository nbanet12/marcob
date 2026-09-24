import banner1 from './images/banner1.jpeg';
import banner2 from './images/banner2.jpg';

import ring1 from './images/ring/1.jpeg';
import ring2 from './images/ring/2.jpeg';
import ring3 from './images/ring/3.jpeg';
import ring4 from './images/ring/4.jpeg';
import ring5 from './images/ring/5.jpeg';
import ring6 from './images/ring/6.jpeg';

import earring1 from './images/earring/1.jpeg';
import earring2 from './images/earring/2.jpeg';
import earring3 from './images/earring/3.jpeg';
import earring4 from './images/earring/4.jpeg';

import pendant1 from './images/pendant/1.jpeg';
import pendant2 from './images/pendant/2.jpeg';
import pendant3 from './images/pendant/3.jpeg';
import pendant4 from './images/pendant/4.jpeg';
import pendant5 from './images/pendant/5.jpeg';
import pendant6 from './images/pendant/6.jpeg';

import bracelet1 from './images/bracelet/1.jpeg';
import bracelet2 from './images/bracelet/2.jpeg';
import bracelet3 from './images/bracelet/3.jpeg';

export const HOME_IMAGE_SLOTS = {
  hero: 'home-hero',
  cardA: 'home-card-a',
  cardB: 'home-card-b',
  cardC: 'home-card-c',
  cardD: 'home-card-d',
  cardE: 'home-card-e',
};

export const STICKY_BANNERS = {
  a: banner1,
  b: banner2,
};

/** 홈 이미지 슬롯의 번들 기본값. 커스텀 URL이 비면 이 값으로 되돌린다. */
export const HOME_DEFAULT_IMAGES = {
  hero: null,
  'sticky-a': banner1,
  'sticky-b': banner2,
};

export function resolveHomeImage(slot, customUrl) {
  const custom = String(customUrl || '').trim();
  if (custom) return custom;
  return HOME_DEFAULT_IMAGES[slot] || null;
}

export function isCustomHomeImage(customUrl) {
  return Boolean(String(customUrl || '').trim());
}

/** 메인 그리드 슬롯 → 상품 id */
export const HOME_SLOT_PRODUCT = {
  [HOME_IMAGE_SLOTS.cardA]: 'halo-narrow',
  [HOME_IMAGE_SLOTS.cardB]: 'drop-oblong',
  [HOME_IMAGE_SLOTS.cardC]: 'anchor-chain',
  [HOME_IMAGE_SLOTS.cardD]: 'vessel-cuff',
  [HOME_IMAGE_SLOTS.cardE]: 'talisman-small',
};

export const PRODUCT_IMAGES = {
  'halo-narrow': ring1,
  'drop-oblong': earring1,
  'anchor-chain': pendant1,
  'vessel-cuff': bracelet1,
  'talisman-small': pendant2,
  'vellum-signet': ring2,
  'hour-ii': bracelet2,
  'comma-stud': earring2,
  'bone-broad': ring3,
  'marin-mid': pendant3,
  'vessel-wide': bracelet3,
  'iris-pendant': pendant4,
};

export function getProductImage(productId) {
  return PRODUCT_IMAGES[productId] ?? null;
}

export function getProductImageForSlot(slotId) {
  const id = HOME_SLOT_PRODUCT[slotId];
  return id ? getProductImage(id) : null;
}
