/** @typedef {{ label: string, quantity?: number }} ProductSizeRow */

export function getPublishAtMs(product) {
  if (!product?.publishAt) return null;
  const t = new Date(product.publishAt).getTime();
  return Number.isNaN(t) ? null : t;
}

export function getPreOrderStartMs(product) {
  if (!product?.preOrderStartAt) return null;
  const t = new Date(product.preOrderStartAt).getTime();
  return Number.isNaN(t) ? null : t;
}

export function getPreOrderEndMs(product) {
  if (!product?.preOrderEndAt) return null;
  const t = new Date(product.preOrderEndAt).getTime();
  return Number.isNaN(t) ? null : t;
}

export function isPublished(product, now = Date.now()) {
  if (product?.preOrder) {
    const start = getPreOrderStartMs(product);
    return start != null && now >= start;
  }
  if (product?.published === true) return true;
  if (product?.published === false) {
    const at = getPublishAtMs(product);
    return at != null && now >= at;
  }
  const at = getPublishAtMs(product);
  if (!at) return true;
  return now >= at;
}

export function isPreOrderUpcoming(product, now = Date.now()) {
  if (!product?.preOrder) return false;
  const start = getPreOrderStartMs(product);
  return start != null && now < start;
}

export function isPreOrderActive(product, now = Date.now()) {
  if (product?.preOrderActive === true) return true;
  if (product?.preOrderActive === false) return false;
  if (!product?.preOrder) return false;
  const start = getPreOrderStartMs(product);
  const end = getPreOrderEndMs(product);
  if (!start || !end) return false;
  return now >= start && now <= end;
}

export function isPreOrderEnded(product, now = Date.now()) {
  if (!product?.preOrder) return false;
  const end = getPreOrderEndMs(product);
  return end != null && now > end;
}

export function isComingSoon(product, now = Date.now()) {
  if (product?.preOrder) {
    return isPreOrderUpcoming(product, now);
  }
  return !isPublished(product, now) && !!product?.showBeforeOpen;
}

export function canPurchase(product, now = Date.now()) {
  if (product?.preOrder) {
    return isPreOrderActive(product, now);
  }
  return isPublished(product, now);
}

export function getPurchasePhase(product, now = Date.now()) {
  if (product?.preOrder) {
    if (isPreOrderEnded(product, now)) return 'pre-ended';
    if (isPreOrderUpcoming(product, now)) return 'pre-upcoming';
    if (isPreOrderActive(product, now)) return 'pre-active';
    return 'pre-ended';
  }
  if (!isPublished(product, now) && product?.showBeforeOpen) return 'open-upcoming';
  if (!isPublished(product, now)) return 'hidden';
  return 'open';
}

export function getCountdownTargetMs(product, now = Date.now()) {
  const phase = getPurchasePhase(product, now);
  if (phase === 'pre-upcoming') return getPreOrderStartMs(product);
  if (phase === 'pre-active') return getPreOrderEndMs(product);
  if (phase === 'open-upcoming') return getPublishAtMs(product);
  return null;
}

export function formatCountdown(ms) {
  if (ms <= 0) return { days: 0, hours: 0, minutes: 0, seconds: 0, label: '00:00:00' };
  const totalSec = Math.floor(ms / 1000);
  const days = Math.floor(totalSec / 86400);
  const hours = Math.floor((totalSec % 86400) / 3600);
  const minutes = Math.floor((totalSec % 3600) / 60);
  const seconds = totalSec % 60;
  const pad = (n) => String(n).padStart(2, '0');
  const time = `${pad(hours)}:${pad(minutes)}:${pad(seconds)}`;
  const label = days > 0 ? `${days}d ${time}` : time;
  return { days, hours, minutes, seconds, label };
}

/** API·로컬·정적 데이터 호환 */
export function normalizeSizeStock(product, inventory = {}) {
  const rows = product?.sizes;
  if (Array.isArray(rows) && rows.length) {
    if (typeof rows[0] === 'object' && rows[0]?.label != null) {
      return rows.map((s) => ({
        label: String(s.label),
        quantity: Math.max(0, Number(s.quantity) || 0),
        additionalPrice: Number(s.additionalPrice) || 0,
        unlimited: s.unlimited === true,
      }));
    }
    return rows.map((label) => ({
      label: String(label),
      quantity: Math.max(0, Number(inventory[product.id]?.bySize?.[label]) || 0),
    }));
  }
  const bySize = inventory[product?.id]?.bySize || {};
  const labels = Object.keys(bySize);
  if (labels.length) {
    return labels.map((label) => ({
      label,
      quantity: Math.max(0, Number(bySize[label]) || 0),
    }));
  }
  return [{ label: 'One', quantity: 1 }];
}

export function stockForSize(product, sizeLabel, inventory = {}) {
  const row = normalizeSizeStock(product, inventory).find((s) => s.label === sizeLabel);
  return row?.unlimited ? Number.POSITIVE_INFINITY : (row?.quantity ?? 0);
}
