/**
 * Marcob. 관리자 기능 정의 — 각 항목은 클라이언트 화면과 1:1 대응.
 */
export const ADMIN_BASE = '/admin';

export const ADMIN_FEATURES = [
  {
    id: 'dashboard',
    label: '대시보드',
    path: `${ADMIN_BASE}/dashboard`,
    feRoute: null,
    description: '오늘 처리할 일과 스토어 상태 요약',
    api: 'GET /api/admin/dashboard',
    primaryLabel: null,
  },
  {
    id: 'orders',
    label: '주문·예약',
    path: `${ADMIN_BASE}/orders`,
    feRoute: '/account',
    description: '상태·결제·배송을 목록에서 바로 처리',
    api: 'GET/PATCH/DELETE /api/admin/orders',
    primaryLabel: null,
  },
  {
    id: 'coupons',
    label: '쿠폰',
    path: `${ADMIN_BASE}/coupons`,
    feRoute: '/account/coupons',
    description: '쿠폰 발행 후 가입 기간 등으로 회원을 찾아 부여',
    api: 'GET/POST/PATCH/DELETE /api/admin/coupons',
  },
  {
    id: 'queue',
    label: '문의·커스텀',
    path: `${ADMIN_BASE}/queue`,
    feRoute: '/account',
    description: '고객 문의와 커스텀 제작 신청 처리',
    api: 'GET/POST/PATCH/DELETE /api/admin/inquiries · /api/admin/custom-requests',
    primaryLabel: null,
  },
  {
    id: 'inquiries',
    label: '문의',
    path: `${ADMIN_BASE}/inquiries`,
    feRoute: '/account',
    description: '고객 문의 목록, 답변·상태 관리',
    api: 'GET/POST/PATCH/DELETE /api/admin/inquiries',
    hidden: true,
  },
  {
    id: 'custom',
    label: '커스텀신청',
    path: `${ADMIN_BASE}/custom`,
    feRoute: '/account',
    description: '커스텀 제작 신청 목록, 상태·메모 관리',
    api: 'GET/POST/PATCH/DELETE /api/admin/custom-requests',
    hidden: true,
  },
  {
    id: 'products',
    label: '상품 관리',
    path: `${ADMIN_BASE}/products`,
    feRoute: '/shop',
    feDetail: '/shop/1',
    description: '상품 정보·가격·노출·오픈 예약',
    api: 'GET/POST/PUT/DELETE /api/admin/products',
    primaryLabel: '+ 새 상품',
    primaryPath: `${ADMIN_BASE}/products/new`,
  },
  {
    id: 'inventory',
    label: '재고',
    path: `${ADMIN_BASE}/inventory`,
    feRoute: '/shop',
    description: '사이즈별 수량과 샵 노출',
    api: 'GET/PUT /api/admin/inventory',
    primaryLabel: '+ 새 상품',
    primaryPath: `${ADMIN_BASE}/products/new`,
  },
  {
    id: 'collections',
    label: '컬렉션(에디션)',
    path: `${ADMIN_BASE}/collections`,
    feRoute: '/collections',
    feDetail: '/collections/:id',
    description: '시즌 에디션과 포함 상품',
    api: 'GET/POST/PUT/DELETE /api/admin/collections',
    primaryLabel: '+ 새 컬렉션',
    primaryPath: `${ADMIN_BASE}/collections/new`,
  },
  {
    id: 'placements',
    label: '진열',
    path: `${ADMIN_BASE}/placements`,
    feRoute: '/',
    description: '메인·추천·샵 레이어 순서',
    api: 'GET/PUT /api/admin/placements',
  },
  {
    id: 'content',
    label: '홈·스토리 콘텐츠',
    path: `${ADMIN_BASE}/content`,
    feRoute: '/',
    description: '히어로 카피, 쇼케이스, 브랜드 내러티브',
    api: 'GET/PUT /api/admin/content/home · /story · /silver',
  },
  {
    id: 'home',
    label: '홈 콘텐츠',
    path: `${ADMIN_BASE}/home`,
    feRoute: '/',
    description: '히어로 카피, 추천 상품, 스티키 쇼케이스, 마키, 저널 프리뷰',
    api: 'GET/PUT /api/admin/content/home',
    hidden: true,
  },
  {
    id: 'story',
    label: '아틀리어·스토리',
    path: `${ADMIN_BASE}/story`,
    feRoute: '/story',
    description: '브랜드 내러티브, 연혁, 방문 안내, 저널',
    api: 'GET/PUT /api/admin/content/story',
    hidden: true,
  },
  {
    id: 'silver',
    label: '실버 소개',
    path: `${ADMIN_BASE}/silver`,
    feRoute: '/silver',
    description: '실버 소개와 연혁',
    api: 'GET/PUT /api/admin/content/silver',
    hidden: true,
  },
  {
    id: 'customers',
    label: '회원',
    path: `${ADMIN_BASE}/customers`,
    feRoute: '/account',
    description: '회원 목록과 권한',
    api: 'GET/POST/PATCH/PUT/DELETE /api/admin/users',
  },
  {
    id: 'appearance',
    label: '스타일 조정',
    path: `${ADMIN_BASE}/appearance`,
    feRoute: '/',
    description: '색상·타이포그래피·레이아웃을 저장하여 스토어에 적용',
    api: 'GET/PUT /api/admin/content/appearance',
  },
  {
    id: 'settings',
    label: '사이트 설정',
    path: `${ADMIN_BASE}/settings`,
    feRoute: null,
    description: '기본 정보와 스토어프론트 기능 토글',
    api: 'GET/PUT /api/admin/content/settings',
    primaryLabel: '설정 저장',
  },
];

export const ADMIN_NAV_GROUPS = [
  { label: '판매', ids: ['dashboard', 'orders', 'coupons', 'queue'] },
  { label: '카탈로그', ids: ['products', 'inventory', 'collections', 'placements'] },
  { label: '콘텐츠', ids: ['content'] },
  { label: '고객', ids: ['customers'] },
  { label: '설정', ids: ['settings', 'appearance'] },
];

export const ADMIN_NAV = ADMIN_FEATURES.filter((f) => !f.hidden).map((f) => ({
  id: f.id,
  label: f.label,
  path: f.path,
}));

export function featureById(id) {
  return ADMIN_FEATURES.find((f) => f.id === id);
}

export function navSectionId(section) {
  if (section === 'inquiries' || section === 'custom') return 'queue';
  if (section === 'home' || section === 'story' || section === 'silver') return 'content';
  return section;
}
