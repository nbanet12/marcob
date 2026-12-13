import { categoryVisible } from './storefrontFlags.js';

/** 대시보드 스위치가 켜져 있을 때만, NEW가 체크된 상품을 메인에 낸다. */
export function newCategoryProducts(products, settings) {
  if (settings?.homeNewVisible !== true) return [];
  return (products || []).filter((product) => (
    product?.stockNew
    && product.visible !== false
    && categoryVisible(settings, product.cat)
  ));
}
