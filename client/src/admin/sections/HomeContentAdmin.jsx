import { useState } from 'react';
import { getAdminState, updateAdminState } from '../store';
import { AdminField, FeLink } from '../components';
import { AdminSplit } from '../AdminSplit';

export default function HomeContentAdmin() {
  const state = getAdminState();
  const [home, setHome] = useState({ ...state.home });

  const set = (key, val) => setHome((h) => ({ ...h, [key]: val }));

  const toggleId = (key, id) => {
    setHome((h) => {
      const list = h[key] || [];
      const next = list.includes(id) ? list.filter((x) => x !== id) : [...list, id];
      return { ...h, [key]: next };
    });
  };

  const save = (e) => {
    e.preventDefault();
    updateAdminState((s) => ({ ...s, home }));
    alert('홈 콘텐츠가 저장되었습니다. FE 홈(/)에서 확인하세요.');
  };

  const previewData = {
    name: `${home.heroLine1} ${home.heroLine2}`,
    ref: 'HOME',
    mat: home.heroLead?.slice(0, 48) + '…',
    price: 0,
    tone: 'bone',
    kind: 'ring',
    edition: 'Hero',
    visible: true,
    sizes: home.marqueeItems?.slice(0, 2) || [],
  };

  return (
    <AdminSplit data={previewData} previewLabel="홈 히어로 미리보기">
      <form className="admin-form" onSubmit={save}>
        <p style={{ fontSize: 14, color: 'var(--ink-2)', marginBottom: 8 }}>
          변경 사항은 즉시 <FeLink route="/" label="홈" /> 화면에 반영됩니다.
        </p>

        <AdminField label="히어로 제목 (1행)">
          <input value={home.heroLine1} onChange={(e) => set('heroLine1', e.target.value)} />
        </AdminField>
        <AdminField label="히어로 제목 (이탤릭)">
          <input value={home.heroLine2} onChange={(e) => set('heroLine2', e.target.value)} />
        </AdminField>
        <AdminField label="히어로 설명">
          <textarea value={home.heroLead} onChange={(e) => set('heroLead', e.target.value)} />
        </AdminField>

        <AdminField label="에디토리얼 그리드 (추천 상품 5)" hint="홈 상단 추천 그리드">
          <div className="admin-chips">
            {state.products.map((p) => (
              <button
                key={p.id}
                type="button"
                className={`admin-chip${home.featuredProductIds.includes(p.id) ? ' selected' : ''}`}
                onClick={() => toggleId('featuredProductIds', p.id)}
              >
                {p.name}
              </button>
            ))}
          </div>
        </AdminField>

        <AdminField label="스티키 쇼케이스 A (좌)">
          <div className="admin-chips">
            {state.products.map((p) => (
              <button
                key={p.id}
                type="button"
                className={`admin-chip${home.stickyShowcaseA.includes(p.id) ? ' selected' : ''}`}
                onClick={() => toggleId('stickyShowcaseA', p.id)}
              >
                {p.name}
              </button>
            ))}
          </div>
        </AdminField>

        <AdminField label="스티키 쇼케이스 B (우)">
          <div className="admin-chips">
            {state.products.map((p) => (
              <button
                key={p.id}
                type="button"
                className={`admin-chip${home.stickyShowcaseB.includes(p.id) ? ' selected' : ''}`}
                onClick={() => toggleId('stickyShowcaseB', p.id)}
              >
                {p.name}
              </button>
            ))}
          </div>
        </AdminField>

        <AdminField label="마키 텍스트 (줄바꿈 구분)">
          <textarea
            value={(home.marqueeItems || []).join('\n')}
            onChange={(e) => set('marqueeItems', e.target.value.split('\n').filter(Boolean))}
          />
        </AdminField>

        <AdminField label="저널 프리뷰 개수">
          <input
            type="number"
            min={0}
            max={6}
            value={home.journalPreviewCount}
            onChange={(e) => set('journalPreviewCount', Number(e.target.value))}
          />
        </AdminField>

        <div className="admin-actions">
          <button type="submit" className="admin-btn admin-btn--primary">저장</button>
          <FeLink route="/" label="FE 홈 미리보기" />
        </div>
      </form>
    </AdminSplit>
  );
}
