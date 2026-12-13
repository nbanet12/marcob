import { useCallback, useEffect, useState } from 'react';
import { useCatalog } from '../../context/CatalogContext';
import { apiAdminPutContent } from '../../api/commerceApi';
import { TWEAK_DEFAULTS, appearancePayload, normalizeTweaks, readSavedMainStyle } from '../../tweaks/settings';
import { STYLE_PRESETS } from '../../tweaks/stylePresets';
import { CompactField, ToggleRow } from '../components';
import { useAdminChrome, useAdminHeader } from '../chrome';
import { useAdminDraft } from '../useAdminDraft';

const COLORS = [
  ['bgColor', '페이지 배경'], ['accentColor', '강조 색'], ['mutedColor', '보조 텍스트'],
  ['secondaryMutedColor', '2차 보조 텍스트'], ['heroBgTop', '히어로 배경 (위)'],
  ['heroBgBottom', '히어로 배경 (아래)'], ['heroTitleColor', '히어로 제목'],
  ['heroItalicColor', '히어로 이탤릭 제목'], ['heroLeadColor', '히어로 설명'], ['productCardBg', '상품 카드 단색'],
];
const SLIDERS = [
  ['baseScale', '본문 크기 (%)', 50, 200], ['displayScale', '대형 제목 크기 (%)', 50, 200],
  ['metaScale', '메타 정보 크기 (%)', 50, 200], ['pagePadding', '페이지 여백', 0, 200],
  ['shopCols', '상품 그리드 열 수', 1, 6], ['lineWeight', '구분선 농도', 0, 100],
  ['grainIntensity', '그레인 강도', 0, 150],
];

export default function AppearanceAdmin() {
  const { appearance, refreshContent } = useCatalog();
  const [draft, setDraft, { dirty, remoteChanged, markSaved, acceptRemote }] = useAdminDraft(normalizeTweaks(appearance));
  const { addLog, showToast } = useAdminChrome();
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [savedMainStyle, setSavedMainStyle] = useState(() => readSavedMainStyle(appearance));
  const set = (key, value) => setDraft((current) => ({ ...current, [key]: value, stylePreset: null }));

  useEffect(() => {
    setSavedMainStyle(readSavedMainStyle(appearance));
  }, [appearance]);

  const publish = useCallback(async (tweaks, snapshot, log, toast) => {
    if (saving) return;
    if (remoteChanged) { setError('다른 관리자의 최신 설정을 불러온 뒤 변경 사항을 다시 적용해 주세요.'); return; }
    setSaving(true);
    setError('');
    try {
      const saved = await apiAdminPutContent('appearance', appearancePayload(tweaks, snapshot));
      markSaved(normalizeTweaks(saved));
      setSavedMainStyle(readSavedMainStyle(saved));
      await refreshContent();
      addLog(log);
      showToast(toast);
    } catch (err) {
      setError(err.message || '스타일을 저장하지 못했습니다.');
    } finally { setSaving(false); }
  }, [saving, remoteChanged, refreshContent, addLog, showToast, markSaved]);

  const save = useCallback((event) => {
    event?.preventDefault?.();
    return publish(draft, savedMainStyle, '스토어 스타일 저장', '스타일을 저장하여 스토어에 적용했습니다');
  }, [draft, savedMainStyle, publish]);

  const saveCurrentMainStyle = useCallback(() => {
    const current = normalizeTweaks(draft);
    return publish(current, current, '현재 메인 스타일 저장', '현재 화면을 메인 스타일로 저장했습니다');
  }, [draft, publish]);

  useAdminHeader({ count: dirty ? '저장하지 않은 변경' : '', primaryLabel: saving ? '저장 중…' : '스타일 저장', primaryAction: save });

  return (
    <form onSubmit={save}>
      <p style={{ marginBottom: 18, fontSize: 13 }}>저장한 스타일은 모든 방문자에게 적용됩니다. 현재 메인 스타일 저장은 지금 편집 중인 색·글자·레이아웃을 메인 스타일로 남기고 스토어에도 바로 적용합니다.</p>
      {error ? <p className="admin-status-bar__warn" role="alert">{error}</p> : null}
      {remoteChanged ? <div className="admin-draft-notice" role="status">다른 관리자가 스타일을 변경했습니다. 현재 입력값은 보존했습니다. <button type="button" className="admin-btn" onClick={acceptRemote}>최신 설정 불러오기</button></div> : null}
      <div className="admin-filter-row">
        {STYLE_PRESETS.map((preset) => <button key={preset.id} type="button" className="admin-btn" onClick={() => setDraft((current) => ({ ...current, ...preset.values }))}>{preset.label}</button>)}
        <button type="button" className="admin-btn" onClick={() => setDraft({ ...TWEAK_DEFAULTS })}>기본 스타일로 되돌리기</button>
        <button type="button" className="admin-btn admin-btn--primary" onClick={saveCurrentMainStyle} disabled={saving}>현재 메인 스타일 저장</button>
        <button type="button" className="admin-btn" onClick={() => savedMainStyle && setDraft({ ...savedMainStyle })} disabled={!savedMainStyle || saving}>저장된 메인 스타일 적용</button>
      </div>
      <div className="admin-appearance-grid">
        <section className="admin-panel">
          <div className="admin-panel__head"><span className="admin-panel__title">색상</span></div>
          <div className="admin-field-grid">
            {COLORS.map(([key, label]) => <CompactField key={key} label={label}><input type="color" value={draft[key]} onChange={(e) => set(key, e.target.value)} aria-label={label} /></CompactField>)}
          </div>
        </section>
        <section className="admin-panel">
          <div className="admin-panel__head"><span className="admin-panel__title">타이포그래피 · 간격</span></div>
          <div className="admin-field-grid">
            {SLIDERS.map(([key, label, min, max]) => <CompactField key={key} label={`${label} · ${draft[key]}`} span><input type="range" min={min} max={max} step="1" value={draft[key]} onChange={(e) => set(key, Number(e.target.value))} aria-label={label} /></CompactField>)}
          </div>
        </section>
        <section className="admin-panel">
          <div className="admin-panel__head"><span className="admin-panel__title">표시 · 레이아웃</span></div>
          <div className="admin-field-grid">
            <CompactField label="내비게이션" span><select value={draft.navTone} onChange={(e) => set('navTone', e.target.value)}><option value="transparent">투명</option><option value="solid">솔리드</option><option value="dark">다크</option><option value="darkHeader">다크 헤더</option></select></CompactField>
            <CompactField label="상품 그리드" span><select value={draft.gridLayout} onChange={(e) => set('gridLayout', e.target.value)}><option value="aligned">정렬</option><option value="editorial">에디토리얼</option></select></CompactField>
            <CompactField label="상품 카드 배경" span><select value={draft.productCardMode} onChange={(e) => set('productCardMode', e.target.value)}><option value="tone">에디션 톤</option><option value="solid">단색</option></select></CompactField>
          </div>
          <ToggleRow label="등장 애니메이션" on={draft.revealMotion} onClick={() => set('revealMotion', !draft.revealMotion)} />
          <ToggleRow label="메인 히어로 제목 표시" on={draft.heroHeadlineVisible} onClick={() => set('heroHeadlineVisible', !draft.heroHeadlineVisible)} />
          <ToggleRow label="메인 12피스 섹션" hint="끄면 홈의 Twelve pieces 그리드를 숨깁니다" on={draft.homeFeaturedVisible} onClick={() => set('homeFeaturedVisible', !draft.homeFeaturedVisible)} />
          <ToggleRow label="메인 카테고리 섹션" hint="끄면 아틀리에 아래 Rings·Necklaces 영역을 숨깁니다" on={draft.homeCategoriesVisible} onClick={() => set('homeCategoriesVisible', !draft.homeCategoriesVisible)} />
          <ToggleRow label="운영 상품 이미지 표시" on={draft.liveImages} onClick={() => set('liveImages', !draft.liveImages)} />
          <div className="admin-appearance-preview" style={{ marginTop: 18, background: draft.bgColor, color: draft.accentColor }}>
            <div style={{ fontSize: `${28 * draft.displayScale / 100}px` }}>Quiet objects.</div>
            <p style={{ color: draft.mutedColor, marginTop: 12, fontSize: `${14 * draft.baseScale / 100}px` }}>Hand-finished in Seoul.</p>
            <p style={{ color: draft.secondaryMutedColor, marginTop: 8, fontSize: `${11 * draft.metaScale / 100}px` }}>Marcob. · Edition</p>
          </div>
        </section>
      </div>
    </form>
  );
}
