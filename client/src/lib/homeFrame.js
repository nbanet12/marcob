/** 홈 레이아웃이 한 줄로 접히는 너비. 이 이하에서 모바일 이미지를 보여 준다. */
export const HOME_MOBILE_BREAKPOINT = 900;

export const HOME_RATIO_OPTIONS = [
  { value: 'auto', label: '자동 · 높이만' },
  { value: '16/9', label: '16:9 가로' },
  { value: '3/2', label: '3:2' },
  { value: '4/3', label: '4:3' },
  { value: '1/1', label: '1:1' },
  { value: '4/5', label: '4:5 세로' },
  { value: '3/4', label: '3:4' },
  { value: '9/16', label: '9:16' },
  { value: '9/19', label: '9:19' },
];

/** 모바일 히어로 편집에서 점선을 한 번에 맞추는 화면 비율. */
export const MOBILE_CROP_PRESETS = [
  { value: '9/16', label: '9:16' },
  { value: '9/19', label: '9:19' },
];

export function parseRatio(value) {
  const match = String(value || '').trim().match(/^(\d+(?:\.\d+)?)\s*\/\s*(\d+(?:\.\d+)?)$/);
  if (!match) return null;
  const width = Number(match[1]);
  const height = Number(match[2]);
  if (!(width > 0) || !(height > 0)) return null;
  return [width, height];
}

/** 0 이하는 화면 높이(100dvh). 그 외에는 200–1600px. */
export function frameLength(value, fallback) {
  const n = Number(value);
  if (!Number.isFinite(n) || n <= 0) return fallback;
  return `${Math.min(1600, Math.max(200, Math.round(n)))}px`;
}

function ratioVars(prefix, web, mobile) {
  const wide = parseRatio(web);
  const narrow = parseRatio(mobile);
  return {
    [`--${prefix}-rw`]: wide ? String(wide[0]) : '0',
    [`--${prefix}-rh`]: wide ? String(wide[1]) : '0',
    [`--${prefix}-rw-m`]: narrow ? String(narrow[0]) : '0',
    [`--${prefix}-rh-m`]: narrow ? String(narrow[1]) : '0',
  };
}

export function heroFrameStyle(home = {}) {
  return {
    '--hero-max': frameLength(home.heroMaxHeight, '920px'),
    '--hero-max-mobile': frameLength(home.heroMaxHeightMobile, '100dvh'),
    ...ratioVars('hero', home.heroRatio, home.heroRatioMobile),
  };
}

export function stickyFrameStyle(home = {}, side = 'a') {
  const key = side === 'b' ? 'B' : side === 'c' ? 'C' : 'A';
  return {
    '--frame-max': frameLength(home[`stickyMaxHeight${key}`], '100dvh'),
    '--frame-max-mobile': frameLength(home[`stickyMaxHeight${key}Mobile`], '420px'),
    ...ratioVars('frame', home[`stickyRatio${key}`], home[`stickyRatio${key}Mobile`]),
  };
}

export function frameFlags(ratio, ratioMobile) {
  return {
    'data-ratio': parseRatio(ratio) ? 'set' : 'auto',
    'data-ratio-mobile': parseRatio(ratioMobile) ? 'set' : 'auto',
  };
}

/** 모바일 주소가 웹과 같을 때는 이미지를 한 장만 그린다. */
export function frameSources(web, mobile) {
  const wide = String(web || '').trim();
  const narrow = String(mobile || '').trim();
  const desktop = wide || narrow;
  return {
    web: desktop,
    mobile: narrow && narrow !== desktop ? narrow : '',
  };
}

/** 지금 화면에서 실제로 보여줄 주소. 숨긴 쪽은 요청하지 않는다. */
export function visibleFrameSrc(web, mobile, narrow) {
  const sources = frameSources(web, mobile);
  if (narrow && sources.mobile) return sources.mobile;
  return sources.web;
}

/** 히어로가 다음 사진으로 넘어가는 간격. */
export const HERO_AUTOPLAY_MS = 6000;

/** 첫 장(웹·모바일)과 추가 장을 합친 상한. */
export const HERO_SLIDE_LIMIT = 8;

/**
 * 메인에 실제로 보여줄 히어로 장.
 * 첫 장은 기존 웹·모바일 주소이고, 둘 다 빈 추가 장은 빠진다.
 */
export function heroSlides(home = {}) {
  const slides = [];
  const push = (web, mobile) => {
    const sources = frameSources(web, mobile);
    if (!sources.web) return;
    slides.push(sources);
  };
  push(home.heroImageUrl, home.heroImageUrlMobile);
  const extra = Array.isArray(home.heroSlides) ? home.heroSlides : [];
  extra.forEach((slide) => push(slide?.webUrl, slide?.mobileUrl));
  return slides;
}
