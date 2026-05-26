/** One-click tweak bundles — merged into live tweak state via setTweak. */
export const STYLE_PRESETS = [
  {
    id: 'cool',
    label: '차가운 느낌',
    hint: '쿨 그레이·스틸 블루, 여유 있는 레이아웃, 낮은 그레인',
    swatch: ['#f5f7fa', '#6b8fa8', '#5c6b78'],
    values: {
      stylePreset: 'cool',
      bgColor: '#f5f7fa',
      accentColor: '#6b8fa8',
      mutedColor: '#5c6b78',
      secondaryMutedColor: '#8a9aa8',
      baseScale: 98,
      displayScale: 96,
      metaScale: 102,
      revealMotion: true,
      shopCols: 3,
      gridLayout: 'aligned',
      navTone: 'transparent',
      lineWeight: 18,
      grainIntensity: 28,
      pagePadding: 72,
      heroBgTop: '#e2e8ef',
      heroBgBottom: '#9aabb8',
      heroTitleColor: '#141a22',
      heroItalicColor: '#5c6b78',
      heroLeadColor: '#24303d',
      productCardMode: 'solid',
      productCardBg: '#ffffff',
    },
  },
  {
    id: 'cool2',
    label: '차가운 느낌2',
    hint: '화이트 메인 · 블랙·그레이 무채색, 흰 카드',
    swatch: ['#ffffff', '#0a0a0a', '#8a8a8a'],
    values: {
      stylePreset: 'cool2',
      bgColor: '#ffffff',
      accentColor: '#1a1a1a',
      mutedColor: '#5c5c5c',
      secondaryMutedColor: '#8a8a8a',
      baseScale: 100,
      displayScale: 98,
      metaScale: 100,
      revealMotion: true,
      shopCols: 3,
      gridLayout: 'aligned',
      navTone: 'transparent',
      lineWeight: 16,
      grainIntensity: 20,
      pagePadding: 72,
      heroBgTop: '#f5f5f5',
      heroBgBottom: '#dcdcdc',
      heroTitleColor: '#0a0a0a',
      heroItalicColor: '#4a4a4a',
      heroLeadColor: '#3a3a3a',
      productCardMode: 'solid',
      productCardBg: '#ffffff',
    },
  },
];

export function getStylePreset(id) {
  return STYLE_PRESETS.find((p) => p.id === id);
}

/** Restore site defaults and clear active style preset. */
export function getPresetClearValues(defaults) {
  return { ...defaults, stylePreset: null };
}
