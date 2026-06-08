import { normalizeProductImages } from '../api/catalogApi';

/** PDP 상세 이미지 슬롯 (1–5). FE·Admin 공통 메타 */
export const PDP_DETAIL_SLOTS = [
  { slot: 1, ratio: '1/1', label: 'DETAIL 01', hint: '상세 1 · 1:1' },
  { slot: 2, ratio: '1/1', label: 'DETAIL 02', hint: '상세 2 · 1:1' },
  { slot: 3, ratio: '3/4', label: 'DETAIL 03', hint: '상세 3 · 3:4' },
  { slot: 4, ratio: '16/9', label: 'DETAIL 04', hint: '상세 4 · 와이드' },
  { slot: 5, ratio: '1/1', label: 'DETAIL 05', hint: '상세 5 · 1:1' },
];

export function getPdpMedia(product) {
  const slots = normalizeProductImages(product);
  const hero = slots[0]?.url ? slots[0] : null;
  const details = slots.slice(1).filter((img) => img?.url);
  return {
    hero,
    details,
    hasUploads: !!(hero || details.length),
  };
}
