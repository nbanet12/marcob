export const BRAND_KO = '마르콥';
export const BRAND_EN = 'Marcob.';
export const BRAND_NAME = '마르콥 Marcob.';
export const DEFAULT_TITLE = '마르콥 Marcob. — 서울 아틀리에 주얼리';
export const DEFAULT_DESCRIPTION = '마르콥(Marcob.)은 서울 아틀리에에서 소수로 만드는 주얼리입니다. 링, 네크리스, 이어링과 한정 에디션을 만나보세요.';

export function organizationJsonLd(url) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: BRAND_KO,
    alternateName: [BRAND_EN, 'Marcob', BRAND_KO],
    url,
    description: DEFAULT_DESCRIPTION,
  };
}
