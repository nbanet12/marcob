import { useAdminDraft } from '../useAdminDraft';
import { useCallback, useState } from 'react';
import { getAdminState, cacheApiSnapshot } from '../store';
import { CompactField, FeLink } from '../components';
import { AdminSplit } from '../AdminSplit';
import { useCatalog } from '../../context/CatalogContext';
import { useAuth } from '../../context/Auth';
import { apiAdminPutContent } from '../../api/commerceApi';
import { navigate } from '../../hooks/useRoute';
import { ADMIN_BASE } from '../features';
import { useAdminChrome, useAdminHeader } from '../chrome';

function chipSelected(list, product) {
  const ids = list || [];
  return ids.includes(product.id)
    || ids.includes(product.idx)
    || ids.includes(String(product.idx));
}

function chipId(product) {
  return product.id || String(product.idx);
}

function ProductChips({ catalog, selected, onToggle }) {
  return (
    <div className="admin-chips">
      {catalog.map((p) => (
        <button
          key={p.id || p.idx}
          type="button"
          className={`admin-chip${chipSelected(selected, p) ? ' selected' : ''}`}
          onClick={() => onToggle(p)}
        >
          {p.name}
        </button>
      ))}
    </div>
  );
}

export default function HomeContentAdmin() {
  const { products, home: liveHome, refreshContent } = useCatalog();
  const { isAdmin } = useAuth();
  const { addLog, showToast } = useAdminChrome();
  const [home, setHome, { remoteChanged, markSaved, acceptRemote }] = useAdminDraft({ ...liveHome });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');


  const set = (key, val) => setHome((h) => ({ ...h, [key]: val }));

  const toggleId = (key, product) => {
    const id = chipId(product);
    setHome((h) => {
      const list = h[key] || [];
      const selected = chipSelected(list, product);
      const next = selected
        ? list.filter((x) => x !== id && x !== product.id && x !== product.idx && x !== String(product.idx))
        : [...list, id];
      return { ...h, [key]: next };
    });
  };

  const save = useCallback(async (e) => {
    e?.preventDefault?.();
    if (remoteChanged) { setError('다른 관리자가 내용을 수정했습니다. 최신 내용을 불러온 뒤 다시 저장해 주세요.'); return; }
    setError('');
    setSaving(true);
    try {
      if (!isAdmin) {
        setError('홈 콘텐츠 저장은 ADMIN 로그인이 필요합니다.');
        return;
      }
      const savedContent = await apiAdminPutContent('home', home);
      markSaved(savedContent);
      cacheApiSnapshot({ home });
      await refreshContent();
      addLog('홈 콘텐츠 저장');
      showToast('홈 콘텐츠를 저장했습니다');
    } catch (err) {
      setError(err.message || '저장에 실패했습니다.');
    } finally {
      setSaving(false);
    }
  }, [isAdmin, home, remoteChanged, markSaved, refreshContent, addLog, showToast]);

  useAdminHeader({
    primaryLabel: saving ? '저장 중…' : '저장',
    primaryAction: save,
  });

  const previewData = {
    name: `${home.heroLine1 || ''} ${home.heroLine2 || ''}`.trim() || '홈 히어로',
    ref: 'HOME',
    mat: (home.heroLead || '').slice(0, 48),
    price: 0,
    tone: 'bone',
    kind: 'ring',
    edition: 'Hero',
    visible: true,
    sizes: home.marqueeItems?.slice(0, 2) || [],
  };

  const catalog = products.length ? products : getAdminState().products;

  return (
    <AdminSplit data={previewData} previewLabel="홈 히어로 미리보기">
      <form id="admin-home-form" className="admin-content-form" onSubmit={save}>
        <div className="admin-filter-row">
          <button type="button" className="admin-btn" onClick={() => navigate(`${ADMIN_BASE}/content`)}>← 콘텐츠</button>
          <span style={{ fontSize: 12, color: '#666' }}>저장하면 스토어프론트 홈에 반영됩니다</span>
        </div>
        {remoteChanged ? <div className="admin-draft-notice" role="status">다른 관리자의 변경사항이 있습니다. 입력값은 보존했습니다. <button type="button" className="admin-btn" onClick={acceptRemote}>최신 내용 불러오기</button></div> : null}
      {error ? <div className="admin-alert admin-alert--error">{error}</div> : null}

        <section className="admin-panel">
          <div className="admin-panel__head">
            <span className="admin-panel__title">히어로</span>
            <span className="admin-panel__hint">메인 카피</span>
          </div>
          <div className="admin-field-grid">
            <CompactField label="제목 (1행)">
              <input value={home.heroLine1 || ''} onChange={(e) => set('heroLine1', e.target.value)} />
            </CompactField>
            <CompactField label="제목 (이탤릭)">
              <input value={home.heroLine2 || ''} onChange={(e) => set('heroLine2', e.target.value)} />
            </CompactField>
            <CompactField label="설명" span>
              <textarea value={home.heroLead || ''} onChange={(e) => set('heroLead', e.target.value)} />
            </CompactField>
          </div>
        </section>

        <section className="admin-panel">
          <div className="admin-panel__head">
            <span className="admin-panel__title">에디토리얼 그리드</span>
            <span className="admin-panel__hint">{(home.featuredProductIds || []).length}개 선택</span>
          </div>
          <div className="admin-panel__body">
            <ProductChips catalog={catalog} selected={home.featuredProductIds} onToggle={(p) => toggleId('featuredProductIds', p)} />
          </div>
        </section>

        <section className="admin-panel">
          <div className="admin-panel__head">
            <span className="admin-panel__title">스티키 쇼케이스 A</span>
            <span className="admin-panel__hint">좌측</span>
          </div>
          <div className="admin-panel__body">
            <ProductChips catalog={catalog} selected={home.stickyShowcaseA} onToggle={(p) => toggleId('stickyShowcaseA', p)} />
          </div>
        </section>

        <section className="admin-panel">
          <div className="admin-panel__head">
            <span className="admin-panel__title">스티키 쇼케이스 B</span>
            <span className="admin-panel__hint">우측</span>
          </div>
          <div className="admin-panel__body">
            <ProductChips catalog={catalog} selected={home.stickyShowcaseB} onToggle={(p) => toggleId('stickyShowcaseB', p)} />
          </div>
        </section>

        <section className="admin-panel">
          <div className="admin-panel__head">
            <span className="admin-panel__title">마키</span>
          </div>
          <div className="admin-field-grid">
            <CompactField label="마키 텍스트" note="줄바꿈 구분" span>
              <textarea
                value={(home.marqueeItems || []).join('\n')}
                onChange={(e) => set('marqueeItems', e.target.value.split('\n').filter(Boolean))}
              />
            </CompactField>
          </div>
        </section>

        <div className="admin-actions">
          <button type="submit" className="admin-btn admin-btn--primary" disabled={saving}>
            {saving ? '저장 중…' : '저장'}
          </button>
          <FeLink route="/" label="FE 홈 미리보기" />
        </div>
      </form>
    </AdminSplit>
  );
}
