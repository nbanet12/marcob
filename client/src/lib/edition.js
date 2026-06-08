/** 상품·에디션(컬렉션) 연동 — 상품 1개당 에디션 1개 */

export function productKey(product) {
  if (product?.idx != null) return product.idx;
  return product?.id ?? null;
}

export function productKeysMatch(a, b) {
  if (a == null || b == null) return false;
  return String(a) === String(b);
}

export function collectionHasProduct(collection, productOrKey) {
  const key = typeof productOrKey === 'object' ? productKey(productOrKey) : productOrKey;
  if (key == null) return false;
  return (collection?.products || []).some((pk) => productKeysMatch(pk, key));
}

export function findCollectionForProduct(collections, product) {
  const key = productKey(product);
  if (key == null || !collections?.length) return null;
  return collections.find((c) => collectionHasProduct(c, key)) ?? null;
}

export function findCollectionOwner(collections, productOrKey, excludeCollectionId) {
  const key = typeof productOrKey === 'object' ? productKey(productOrKey) : productOrKey;
  if (key == null || !collections?.length) return null;
  return collections.find(
    (c) => c.id !== excludeCollectionId && collectionHasProduct(c, key),
  ) ?? null;
}

export function formatEditionLabel(collection) {
  if (!collection) return null;
  const n = collection.n ? `Edition ${collection.n}` : '';
  if (collection.title && n) return `${n} · ${collection.title}`;
  return n || collection.title || null;
}

export function productEditionDisplay(product, collections) {
  return formatEditionLabel(findCollectionForProduct(collections, product));
}

export function resolveProductFromRef(ref, products, getProduct) {
  if (getProduct) {
    const fromCatalog = getProduct(ref);
    if (fromCatalog) return fromCatalog;
  }
  if (!products?.length) return null;
  const n = Number(ref);
  if (!Number.isNaN(n)) {
    return products.find((p) => p.idx === n) ?? null;
  }
  return products.find((p) => p.id === ref) ?? null;
}

export function getCollectionProductsResolved(collection, products, getProduct) {
  if (!collection?.products?.length) return [];
  return collection.products
    .map((ref) => resolveProductFromRef(ref, products, getProduct))
    .filter(Boolean);
}

/** 저장 시 다른 에디션에서 동일 상품 제거 */
export function enforceExclusiveCollections(collections, targetId, productKeys) {
  const keys = productKeys || [];
  return collections.map((col) => {
    if (col.id === targetId) {
      return { ...col, products: [...keys] };
    }
    return {
      ...col,
      products: (col.products || []).filter(
        (pk) => !keys.some((k) => productKeysMatch(pk, k)),
      ),
    };
  });
}
