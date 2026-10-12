export const SHOP_CATEGORIES = ['Rings', 'Necklaces', 'Earrings', 'Bracelets', 'Objects'];

export const SHOP_CATEGORY_LABEL = {
  Rings: '링',
  Necklaces: '목걸이',
  Earrings: '귀걸이',
  Bracelets: '팔찌',
  Objects: '오브제',
};

export function categoryVisibilityMap(settings) {
  const raw = settings?.categoryVisibility;
  const map = {};
  SHOP_CATEGORIES.forEach((name) => {
    if (raw && typeof raw === 'object' && typeof raw[name] === 'boolean') {
      map[name] = raw[name];
    } else {
      map[name] = name === 'Necklaces';
    }
  });
  return map;
}

export function categoryVisible(settings, name) {
  return categoryVisibilityMap(settings)[name] === true;
}

export function visibleCategories(settings) {
  return SHOP_CATEGORIES.filter((name) => categoryVisible(settings, name));
}

export function navSectionEnabled(settings, key) {
  return settings?.[key] === true;
}
