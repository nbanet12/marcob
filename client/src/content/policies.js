import { parsePolicyMarkdown } from './parsePolicyMarkdown';
import termsMd from '@policies/terms.md?raw';
import privacyMd from '@policies/privacy.md?raw';
import shippingMd from '@policies/shipping-returns.md?raw';
import careMd from '@policies/care.md?raw';
import thirdPartyMd from '@policies/third-party.md?raw';
import purchaseMd from '@policies/purchase.md?raw';

export const POLICY_PAGES = [
  { id: 'terms', path: '/terms', label: '이용약관', en: 'Terms', markdown: termsMd },
  { id: 'privacy', path: '/privacy', label: '개인정보처리방침', en: 'Privacy', markdown: privacyMd },
  { id: 'shipping-returns', path: '/shipping-returns', label: '배송 · 취소 · 교환', en: 'Shipping & returns', markdown: shippingMd },
  { id: 'care', path: '/care', label: '케어 · A/S', en: 'Care', markdown: careMd },
];

function asTerm(id, markdown) {
  const parsed = parsePolicyMarkdown(markdown);
  return { id, ...parsed };
}

export const POLICIES = {
  terms: asTerm('service', termsMd),
  privacy: asTerm('privacy', privacyMd),
  shipping: asTerm('shipping', shippingMd),
  care: asTerm('care', careMd),
  thirdParty: asTerm('thirdParty', thirdPartyMd),
  purchase: asTerm('purchase', purchaseMd),
};

export function policyByPath(slug) {
  return POLICY_PAGES.find((page) => page.id === slug) || null;
}
