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

export default function StoryContentAdmin() {
  const { story: liveStory, refreshContent } = useCatalog();
  const { isAdmin } = useAuth();
  const { addLog, showToast } = useAdminChrome();
  const [story, setStory, { remoteChanged, markSaved, acceptRemote }] = useAdminDraft({ ...liveStory, chronology: liveStory.chronology || [] });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');


  const set = (key, val) => setStory((s) => ({ ...s, [key]: val }));

  const updateChronology = (idx, field, val) => {
    setStory((s) => {
      const chronology = [...(s.chronology || [])];
      chronology[idx] = { ...chronology[idx], [field]: val };
      return { ...s, chronology };
    });
  };

  const addChronology = () => {
    setStory((s) => ({
      ...s,
      chronology: [...(s.chronology || []), { year: '', title: '', body: '' }],
    }));
  };

  const removeChronology = (idx) => {
    setStory((s) => ({
      ...s,
      chronology: (s.chronology || []).filter((_, i) => i !== idx),
    }));
  };

  const save = useCallback(async (e) => {
    e?.preventDefault?.();
    if (remoteChanged) { setError('다른 관리자가 내용을 수정했습니다. 최신 내용을 불러온 뒤 다시 저장해 주세요.'); return; }
    setError('');
    setSaving(true);
    try {
      if (!isAdmin) {
        setError('스토리 저장은 ADMIN 로그인이 필요합니다.');
        return;
      }
      const savedContent = await apiAdminPutContent('story', story);
      markSaved(savedContent);
      cacheApiSnapshot({ story });
      await refreshContent();
      addLog('스토리 콘텐츠 저장');
      showToast('스토리 콘텐츠를 저장했습니다');
    } catch (err) {
      setError(err.message || '저장에 실패했습니다.');
    } finally {
      setSaving(false);
    }
  }, [isAdmin, story, remoteChanged, markSaved, refreshContent, addLog, showToast]);

  useAdminHeader({
    primaryLabel: saving ? '저장 중…' : '저장',
    primaryAction: save,
  });

  return (
    <form id="admin-story-form" className="admin-content-form" onSubmit={save}>
      <div className="admin-filter-row">
        <button type="button" className="admin-btn" onClick={() => navigate(`${ADMIN_BASE}/content`)}>← 콘텐츠</button>
        <span style={{ fontSize: 12, color: '#666' }}>브랜드 내러티브와 연혁</span>
      </div>
      {remoteChanged ? <div className="admin-draft-notice" role="status">다른 관리자의 변경사항이 있습니다. 입력값은 보존했습니다. <button type="button" className="admin-btn" onClick={acceptRemote}>최신 내용 불러오기</button></div> : null}
      {error ? <div className="admin-alert admin-alert--error">{error}</div> : null}

      <section className="admin-panel">
        <div className="admin-panel__head">
          <span className="admin-panel__title">인트로</span>
        </div>
          <div className="admin-field-grid">
          <CompactField label="Eyebrow" span>
            <input value={story.eyebrow || ''} onChange={(e) => set('eyebrow', e.target.value)} />
          </CompactField>
          <CompactField label="헤드라인">
            <input value={story.headline || ''} onChange={(e) => set('headline', e.target.value)} />
          </CompactField>
          <CompactField label="헤드라인 (이탤릭)">
            <input value={story.headlineItalic || ''} onChange={(e) => set('headlineItalic', e.target.value)} />
          </CompactField>
          <CompactField label="리드 문단" span>
            <textarea value={story.lead || ''} onChange={(e) => set('lead', e.target.value)} />
          </CompactField>
        </div>
      </section>

      <section className="admin-panel">
        <div className="admin-panel__head">
          <span className="admin-panel__title">연혁</span>
          <span className="admin-panel__hint">{(story.chronology || []).length}개</span>
        </div>
        <div className="admin-panel__body" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {(story.chronology || []).map((item, i) => (
            <div key={i} className="admin-chrono-row">
              <div className="admin-field-grid">
                <CompactField label="연도">
                  <input value={item.year} onChange={(e) => updateChronology(i, 'year', e.target.value)} />
                </CompactField>
                <CompactField label="제목">
                  <input value={item.title} onChange={(e) => updateChronology(i, 'title', e.target.value)} />
                </CompactField>
                <CompactField label="본문" span>
                  <textarea value={item.body} onChange={(e) => updateChronology(i, 'body', e.target.value)} />
                </CompactField>
              </div>
              <button type="button" className="admin-btn admin-btn--sm" onClick={() => removeChronology(i)}>삭제</button>
            </div>
          ))}
          <button type="button" className="admin-btn" style={{ borderStyle: 'dashed' }} onClick={addChronology}>+ 연혁 추가</button>
        </div>
      </section>

      <section className="admin-panel">
        <div className="admin-panel__head">
          <span className="admin-panel__title">방문 안내</span>
        </div>
          <div className="admin-field-grid">
          <CompactField label="제목" span>
            <input value={story.visitHeadline || ''} onChange={(e) => set('visitHeadline', e.target.value)} />
          </CompactField>
          <CompactField label="본문" span>
            <textarea value={story.visitBody || ''} onChange={(e) => set('visitBody', e.target.value)} />
          </CompactField>
          <CompactField label="예약 이메일" span>
            <input type="email" value={story.visitEmail || ''} onChange={(e) => set('visitEmail', e.target.value)} />
          </CompactField>
        </div>
      </section>

      <div className="admin-actions">
        <button type="submit" className="admin-btn admin-btn--primary" disabled={saving}>
          {saving ? '저장 중…' : '저장'}
        </button>
        <FeLink route="/story" label="FE Atelier 미리보기" />
      </div>
    </form>
  );
}
