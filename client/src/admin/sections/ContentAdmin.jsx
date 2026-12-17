import { navigate } from '../../hooks/useRoute';
import { useCatalog } from '../../context/CatalogContext';
import { ADMIN_BASE } from '../features';
import { AdminPill } from '../components';
import { useAdminHeader } from '../chrome';
import { HERO_AUTOPLAY_MS, heroSlides } from '../../lib/homeFrame';

function heroImageLabel(home) {
  const count = heroSlides(home || {}).length;
  if (!count) return '기본 화면';
  if (count === 1) {
    return [home?.heroImageUrl && '웹', home?.heroImageUrlMobile && '모바일'].filter(Boolean).join(' · ') || '1장';
  }
  return `${count}장 · ${HERO_AUTOPLAY_MS / 1000}초 스와이프`;
}

export default function ContentAdmin() {
  const { home, story, silver } = useCatalog();
  useAdminHeader();

  const blocks = [
    {
      title: '홈 히어로',
      status: 'LIVE',
      fields: [
        { label: '헤드라인', value: [home?.heroLine1, home?.heroLine2].filter(Boolean).join(' ') || '—' },
        { label: '리드', value: (home?.heroLead || '').slice(0, 80) || '—' },
        { label: '히어로 이미지', value: heroImageLabel(home) },
      ],
      hint: '메인 히어로 이미지·카피와 추천 상품',
      path: `${ADMIN_BASE}/home`,
    },
    {
      title: '스티키 쇼케이스',
      status: 'LIVE',
      fields: [
        { label: '영역', value: '스크롤 고정 상품 쇼케이스' },
        { label: '고정 이미지', value: [home?.stickyImageA, home?.stickyImageAMobile, home?.stickyImageB, home?.stickyImageBMobile, home?.stickyImageC, home?.stickyImageCMobile].filter(Boolean).length ? '웹·모바일 설정됨' : '기본 이미지' },
      ],
      hint: '좌·우·하단 좌측 고정 이미지와 상품을 홈 콘텐츠에서 편집합니다',
      path: `${ADMIN_BASE}/home`,
    },
    {
      title: '아틀리에 · 스토리',
      status: 'LIVE',
      fields: [
        { label: '제목', value: [story?.headline, story?.headlineItalic].filter(Boolean).join(' ') || '아틀리에' },
        { label: '리드', value: (story?.lead || '').slice(0, 80) || '—' },
      ],
      hint: '브랜드 내러티브와 연혁',
      path: `${ADMIN_BASE}/story`,
    },
    {
      title: '실버 소개',
      status: 'LIVE',
      fields: [
        { label: '제목', value: [silver?.headline, silver?.headlineItalic].filter(Boolean).join(' ') || '실버' },
        { label: '소개', value: (silver?.lead || '').slice(0, 80) || '—' },
        { label: '연혁', value: `${(silver?.history || []).length}개` },
      ],
      hint: '소개와 연혁을 실버 페이지에서 편집합니다',
      path: `${ADMIN_BASE}/silver`,
    },
  ];

  return (
    <div className="admin-content-grid">
      {blocks.map((b) => (
        <section key={b.title} className="admin-panel">
          <div className="admin-panel__head">
            <span className="admin-panel__title">{b.title}</span>
            <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <AdminPill kind={b.status === 'LIVE' ? 'ok' : 'warn'}>{b.status}</AdminPill>
              <button type="button" className="admin-btn admin-btn--sm" onClick={() => navigate(b.path)}>편집</button>
            </span>
          </div>
          <div className="admin-panel__body">
            {b.fields.map((f) => (
              <label key={f.label} style={{ display: 'block', marginBottom: 10 }}>
                <span style={{ display: 'block', fontSize: 11.5, fontWeight: 600, color: '#333', marginBottom: 5 }}>{f.label}</span>
                <input value={f.value} readOnly style={{ width: '100%', padding: '8px 10px', border: '1px solid rgba(0,0,0,.14)', borderRadius: 6, fontSize: 13, background: '#fafafa' }} />
              </label>
            ))}
            <span style={{ fontSize: 11, color: '#666' }}>{b.hint}</span>
          </div>
        </section>
      ))}
    </div>
  );
}
