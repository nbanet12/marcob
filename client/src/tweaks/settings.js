export const TWEAK_DEFAULTS = {
  bgColor: '#F5EFE0', accentColor: '#1A1A1A', mutedColor: '#928F87', secondaryMutedColor: '#B0ADA6',
  baseScale: 100, displayScale: 100, metaScale: 100, revealMotion: true,
  shopCols: 3, gridLayout: 'aligned', navTone: 'transparent', lineWeight: 30,
  grainIntensity: 70, pagePadding: 60, stylePreset: null,
  heroBgTop: '#F5EFE0', heroBgBottom: '#E8E2D4', heroTitleColor: '#1A1A1A',
  heroItalicColor: '#5C5A55', heroLeadColor: '#3A3936', heroHeadlineVisible: true,
  homeFeaturedVisible: false, homeCategoriesVisible: false,
  productCardMode: 'tone', productCardBg: '#F5EFE0', liveImages: false,
};

const RANGES = {
  baseScale: [50, 200], displayScale: [50, 200], metaScale: [50, 200],
  shopCols: [1, 6], lineWeight: [0, 100], grainIntensity: [0, 150], pagePadding: [0, 200],
};
const ENUMS = {
  gridLayout: ['aligned', 'editorial'], navTone: ['transparent', 'solid', 'dark', 'darkHeader'],
  productCardMode: ['tone', 'solid'], stylePreset: [null, 'cool', 'cool2'],
};

/** Only accept supported values from CMS or a stale browser cache. */
export function normalizeTweaks(input) {
  const output = { ...TWEAK_DEFAULTS };
  for (const [key, value] of Object.entries(input || {})) {
    if (!(key in output)) continue;
    if (RANGES[key]) {
      if (typeof value === 'number' && Number.isFinite(value)) {
        const [min, max] = RANGES[key];
        output[key] = Math.min(max, Math.max(min, Math.round(value)));
      }
    } else if (ENUMS[key]) {
      if (ENUMS[key].includes(value)) output[key] = value;
    } else if (typeof output[key] === 'boolean') {
      if (typeof value === 'boolean') output[key] = value;
    } else if (typeof value === 'string' && /^#[0-9a-f]{6}$/i.test(value)) {
      output[key] = value;
    }
  }
  return output;
}

/** Publish the live tweaks and keep the remembered main-style snapshot beside them. */
export function appearancePayload(tweaks, savedMainStyle) {
  return {
    ...normalizeTweaks(tweaks),
    savedMainStyle: savedMainStyle ? normalizeTweaks(savedMainStyle) : null,
  };
}

export function readSavedMainStyle(input) {
  const raw = input?.savedMainStyle;
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  return normalizeTweaks(raw);
}
