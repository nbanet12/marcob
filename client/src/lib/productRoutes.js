/** 상품 URL·어드민 경로에 쓰는 공개 번호 */
export function productIdx(product) {
  if (product?.idx != null) return product.idx;
  return null;
}

export function shopProductPath(product) {
  const idx = productIdx(product);
  return idx != null ? `/shop/${idx}` : '/shop';
}

export function adminProductEditPath(product, base = '/admin') {
  const idx = productIdx(product);
  return idx != null ? `${base}/products/${idx}` : `${base}/products`;
}
