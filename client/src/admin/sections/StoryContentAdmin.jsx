import { useState } from 'react';
import { getAdminState, updateAdminState } from '../store';
import { AdminField, FeLink } from '../components';

export default function StoryContentAdmin() {
  const state = getAdminState();
  const [story, setStory] = useState({ ...state.story });

  const set = (key, val) => setStory((s) => ({ ...s, [key]: val }));

  const updateChronology = (idx, field, val) => {
    setStory((s) => {
      const chronology = [...s.chronology];
      chronology[idx] = { ...chronology[idx], [field]: val };
      return { ...s, chronology };
    });
  };

  const addChronology = () => {
    setStory((s) => ({
      ...s,
      chronology: [...s.chronology, { year: '', title: '', body: '' }],
    }));
  };

  const save = (e) => {
    e.preventDefault();
    updateAdminState((s) => ({ ...s, story }));
    alert('아틀리어 콘텐츠가 저장되었습니다.');
  };

  return (
    <form className="admin-form" onSubmit={save} style={{ maxWidth: 720 }}>
      <p style={{ fontSize: 14, color: 'var(--ink-2)' }}>
        <FeLink route="/story" label="FE Atelier 페이지" /> 콘텐츠를 관리합니다.
      </p>

      <AdminField label="Eyebrow">
        <input value={story.eyebrow} onChange={(e) => set('eyebrow', e.target.value)} />
      </AdminField>
      <div className="admin-field--row">
        <AdminField label="헤드라인">
          <input value={story.headline} onChange={(e) => set('headline', e.target.value)} />
        </AdminField>
        <AdminField label="헤드라인 (이탤릭)">
          <input value={story.headlineItalic} onChange={(e) => set('headlineItalic', e.target.value)} />
        </AdminField>
      </div>
      <AdminField label="리드 문단">
        <textarea value={story.lead} onChange={(e) => set('lead', e.target.value)} />
      </AdminField>

      <div className="admin-card" style={{ marginTop: 8 }}>
        <div className="admin-card__title">연혁 (Chronology)</div>
        {story.chronology.map((item, i) => (
          <div key={i} style={{ marginBottom: 16, paddingBottom: 16, borderBottom: '1px solid var(--line)' }}>
            <div className="admin-field--row">
              <AdminField label="연도">
                <input value={item.year} onChange={(e) => updateChronology(i, 'year', e.target.value)} />
              </AdminField>
              <AdminField label="제목">
                <input value={item.title} onChange={(e) => updateChronology(i, 'title', e.target.value)} />
              </AdminField>
            </div>
            <AdminField label="본문">
              <textarea value={item.body} onChange={(e) => updateChronology(i, 'body', e.target.value)} />
            </AdminField>
          </div>
        ))}
        <button type="button" className="admin-btn" onClick={addChronology}>+ 연혁 추가</button>
      </div>

      <AdminField label="방문 안내 제목">
        <input value={story.visitHeadline} onChange={(e) => set('visitHeadline', e.target.value)} />
      </AdminField>
      <AdminField label="방문 안내 본문">
        <textarea value={story.visitBody} onChange={(e) => set('visitBody', e.target.value)} />
      </AdminField>
      <AdminField label="방문 예약 이메일">
        <input type="email" value={story.visitEmail} onChange={(e) => set('visitEmail', e.target.value)} />
      </AdminField>

      <div className="admin-actions">
        <button type="submit" className="admin-btn admin-btn--primary">저장</button>
        <FeLink route="/story" />
      </div>
    </form>
  );
}
