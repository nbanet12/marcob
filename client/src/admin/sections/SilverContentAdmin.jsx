import { useAdminDraft } from '../useAdminDraft';
import { useCallback, useState } from 'react';
import { cacheApiSnapshot } from '../store';
import { CompactField, FeLink } from '../components';
import { useCatalog } from '../../context/CatalogContext';
import { useAuth } from '../../context/Auth';
import { apiAdminPutContent } from '../../api/commerceApi';
import { navigate } from '../../hooks/useRoute';
import { ADMIN_BASE } from '../features';
import { useAdminChrome, useAdminHeader } from '../chrome';

export default function SilverContentAdmin() {
  const { silver: liveSilver, refreshContent } = useCatalog();
  const { isAdmin } = useAuth();
  const { addLog, showToast } = useAdminChrome();
  const [silver, setSilver, { remoteChanged, markSaved, acceptRemote }] = useAdminDraft({
    ...liveSilver,
    history: liveSilver.history || [],
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const set = (key, val) => setSilver((s) => ({ ...s, [key]: val }));

  const updateHistory = (idx, field, val) => {
    setSilver((s) => {
      const history = [...(s.history || [])];
      history[idx] = { ...history[idx], [field]: val };
      return { ...s, history };
    });
  };

  const addHistory = () => {
    setSilver((s) => ({
      ...s,
      history: [...(s.history || []), { year: '', title: '', body: '' }],
    }));
  };

  const removeHistory = (idx) => {
    setSilver((s) => ({
      ...s,
      history: (s.history || []).filter((_, i) => i !== idx),
    }));
  };

  const save = useCallback(async (e) => {
    e?.preventDefault?.();
    if (remoteChanged) {
      setError('다른 관리자가 내용을 수정했습니다. 최신 내용을 불러온 뒤 다시 저장해 주세요.');
      return;
    }
    setError('');
    setSaving(true);
    try {
      if (!isAdmin) {
        setError('실버 소개 저장은 ADMIN 로그인이 필요합니다.');
        return;
      }
      const savedContent = await apiAdminPutContent('silver', silver);
      markSaved(savedContent);
      cacheApiSnapshot({ silver });
      await refreshContent();
      addLog('실버 소개 저장');
      showToast('실버 소개를 저장했습니다');
    } catch (err) {
      setError(err.message || '저장에 실패했습니다.');
    } finally {
      setSaving(false);
    }
  }, [isAdmin, silver, remoteChanged, markSaved, refreshContent, addLog, showToast]);

  useAdminHeader({
    primaryLabel: saving ? '저장 중…' : '저장',
    primaryAction: save,
  });

  return (
    <form id="admin-silver-form" className="admin-content-form" onSubmit={save}>
      <div className="admin-filter-row">
        <button type="button" className="admin-btn" onClick={() => navigate(`${ADMIN_BASE}/content`)}>← 콘텐츠</button>
        <span style={{ fontSize: 12, color: '#666' }}>실버 소개와 연혁</span>
      </div>
      {remoteChanged ? <div className="admin-draft-notice" role="status">다른 관리자의 변경사항이 있습니다. 입력값은 보존했습니다. <button type="button" className="admin-btn" onClick={acceptRemote}>최신 내용 불러오기</button></div> : null}
      {error ? <div className="admin-alert admin-alert--error">{error}</div> : null}

      <p className="admin-muted" style={{ margin: '0 0 16px', fontSize: 13, color: '#666' }}>
        페이지는 소개, 이미지 두 칸, 연혁으로 나뉘어 있고 가운데에 모입니다. 네모는 이미지가 들어갈 자리입니다.
      </p>
      <section className="admin-panel">
        <div className="admin-panel__head">
          <span className="admin-panel__title">01 소개</span>
        </div>
        <div className="admin-field-grid">
          <CompactField label="Eyebrow" span>
            <input value={silver.eyebrow || ''} onChange={(e) => set('eyebrow', e.target.value)} />
          </CompactField>
          <CompactField label="헤드라인">
            <input value={silver.headline || ''} onChange={(e) => set('headline', e.target.value)} />
          </CompactField>
          <CompactField label="헤드라인 (이탤릭)">
            <input value={silver.headlineItalic || ''} onChange={(e) => set('headlineItalic', e.target.value)} />
          </CompactField>
          <CompactField label="소개 리드" span>
            <textarea value={silver.lead || ''} onChange={(e) => set('lead', e.target.value)} />
          </CompactField>
          <CompactField label="소개 본문" span>
            <textarea value={silver.body || ''} onChange={(e) => set('body', e.target.value)} />
          </CompactField>
        </div>
      </section>

      <section className="admin-panel">
        <div className="admin-panel__head">
          <span className="admin-panel__title">02 가운데 문단</span>
        </div>
        <div className="admin-field-grid">
          <CompactField label="제목" span>
            <input value={silver.detailTitle || ''} onChange={(e) => set('detailTitle', e.target.value)} />
          </CompactField>
          <CompactField label="본문" span>
            <textarea value={silver.detailBody || ''} onChange={(e) => set('detailBody', e.target.value)} />
          </CompactField>
        </div>
      </section>

      <section className="admin-panel">
        <div className="admin-panel__head">
          <span className="admin-panel__title">03 연혁</span>
          <span className="admin-panel__hint">{(silver.history || []).length}개</span>
        </div>
        <div className="admin-panel__body" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {(silver.history || []).map((item, i) => (
            <div key={i} className="admin-chrono-row">
              <div className="admin-field-grid">
                <CompactField label="연도">
                  <input value={item.year || ''} onChange={(e) => updateHistory(i, 'year', e.target.value)} />
                </CompactField>
                <CompactField label="제목">
                  <input value={item.title || ''} onChange={(e) => updateHistory(i, 'title', e.target.value)} />
                </CompactField>
                <CompactField label="본문" span>
                  <textarea value={item.body || ''} onChange={(e) => updateHistory(i, 'body', e.target.value)} />
                </CompactField>
              </div>
              <button type="button" className="admin-btn admin-btn--sm" onClick={() => removeHistory(i)}>삭제</button>
            </div>
          ))}
          <button type="button" className="admin-btn" style={{ borderStyle: 'dashed' }} onClick={addHistory}>+ 연혁 추가</button>
        </div>
      </section>

      <div className="admin-actions">
        <button type="submit" className="admin-btn admin-btn--primary" disabled={saving}>
          {saving ? '저장 중…' : '저장'}
        </button>
        <FeLink route="/silver" label="FE 실버 소개 미리보기" />
      </div>
    </form>
  );
}
