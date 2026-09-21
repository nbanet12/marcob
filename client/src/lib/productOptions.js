export function optionLabel(option) {
  return `${option.label} (+${Number(option.additionalPrice || 0).toLocaleString('ko-KR')}원)`;
}

export function configuredPrice(product, { material, size, gemstone } = {}) {
  const extra = (rows, value) => Number(rows?.find((r) => r.label === value)?.additionalPrice || 0);
  return Number(product?.price || 0) + extra(product?.materials, material)
    + extra(product?.sizes, size) + extra(product?.gemstones, gemstone);
}

export function selectionSummary(item) {
  return [item.materialLabel || item.material, item.sizeLabel || item.size, item.gemstoneLabel || item.gemstone]
    .filter(Boolean).join(' · ');
}

/** Lowest configured offer; unavailable sizes must not advertise an unpurchasable lower price. */
export function minimumConfiguredPrice(product) {
  const min = (rows) => rows?.length ? Math.min(...rows.map((row) => Number(row?.additionalPrice || 0))) : 0;
  const sizes = product?.sizes || [];
  const availableSizes = sizes.filter((row) => row.unlimited || row.quantity > 0 || typeof row === 'string');
  return Number(product?.price || 0) + min(product?.materials) + min(product?.gemstones)
    + min(availableSizes.length ? availableSizes : sizes);
}
