const BUY_NOW_KEY = 'marcob-buy-now';

export function readBuyNowItem() {
  try {
    const raw = sessionStorage.getItem(BUY_NOW_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function setBuyNowItems(items) {
  sessionStorage.setItem(BUY_NOW_KEY, JSON.stringify({ items }));
}

export function setBuyNowItem(item) {
  setBuyNowItems([item]);
}

export function clearBuyNowItem() {
  sessionStorage.removeItem(BUY_NOW_KEY);
}

export function buyNowLines(stored) {
  if (!stored) return [];
  if (Array.isArray(stored.items)) return stored.items;
  if (stored.productIdx != null) return [stored];
  return [];
}
