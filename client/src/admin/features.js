/**
 * Marcob. 관리자 기능 정의 — 각 항목은 클라이언트 화면과 1:1 대응.
 * 백엔드 API 설계 시 이 목록을 기준으로 엔드포인트를 매핑하세요.
 */
export const ADMIN_BASE = '/test';

export const ADMIN_FEATURES = [
  {
    id: 'dashboard',
    label: '대시보드',
    path: ADMIN_BASE,
    feRoute: null,
    description: '매출·주문·재고·회원 요약, 최근 활동',
    api: 'GET /api/admin/dashboard',
  },
  {
    id: 'products',
    label: '상품 관리',
    path: `${ADMIN_BASE}/products`,
    feRoute: '/shop',
    feDetail: '/shop/1',
    description: '상품 CRUD, 가격·재질·사이즈·노출 여부 (에디션은 컬렉션에서 연동)',
    api: 'GET/POST/PUT/DELETE /api/admin/products',
  },
  {
    id: 'collections',
    label: '컬렉션(에디션) 관리',
    path: `${ADMIN_BASE}/collections`,
    feRoute: '/collections',
    feDetail: '/collections/:id',
    description: '시즌 에디션 CRUD, 포함 상품 연동 (상품당 1개 에디션)',
    api: 'GET/POST/PUT/DELETE /api/admin/collections',
  },
  {
    id: 'home',
    label: '홈 콘텐츠',
    path: `${ADMIN_BASE}/home`,
    feRoute: '/',
    description: '히어로 카피, 추천 상품, 스티키 쇼케이스, 마키, 저널 프리뷰',
    api: 'GET/PUT /api/admin/home',
  },
  {
    id: 'story',
    label: '아틀리어·스토리',
    path: `${ADMIN_BASE}/story`,
    feRoute: '/story',
    description: '브랜드 내러티브, 연혁, 방문 안내, 저널',
    api: 'GET/PUT /api/admin/story',
  },
  {
    id: 'orders',
    label: '주문·예약',
    path: `${ADMIN_BASE}/orders`,
    feRoute: '/account',
    description: 'Place reservation / Save to bag 주문·예약 상태 관리',
    api: 'GET/PUT /api/admin/orders',
  },
  {
    id: 'inventory',
    label: '재고',
    path: `${ADMIN_BASE}/inventory`,
    feRoute: '/shop/1',
    description: '사이즈별 재고, NEW 배지, 품절 처리',
    api: 'GET/PUT /api/admin/inventory',
  },
  {
    id: 'customers',
    label: '회원',
    path: `${ADMIN_BASE}/customers`,
    feRoute: '/account',
    description: '회원 목록, 역할(USER/ADMIN), 가입일',
    api: 'GET/PUT /api/admin/users',
  },
  {
    id: 'newsletter',
    label: '뉴스레터',
    path: `${ADMIN_BASE}/newsletter`,
    feRoute: '/',
    description: '푸터 구독자 목록,보내기',
    api: 'GET/POST/DELETE /api/admin/newsletter',
  },
  {
    id: 'settings',
    label: '사이트 설정',
    path: `${ADMIN_BASE}/settings`,
    feRoute: null,
    description: '푸터 링크, 연락처, 장바구니/예약 기능 토글',
    api: 'GET/PUT /api/admin/settings',
  },
];

export const ADMIN_NAV = ADMIN_FEATURES.filter((f) => f.id !== 'dashboard').map((f) => ({
  id: f.id,
  label: f.label,
  path: f.path,
}));
