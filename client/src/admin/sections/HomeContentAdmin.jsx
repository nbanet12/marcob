import { useAdminDraft } from '../useAdminDraft';
import { useCallback, useRef, useState } from 'react';
import { getAdminState, cacheApiSnapshot } from '../store';
import { CompactField, FeLink } from '../components';
import { AdminSplit } from '../AdminSplit';
import { useCatalog } from '../../context/CatalogContext';
import { useAuth } from '../../context/Auth';
import { apiAdminPutContent } from '../../api/commerceApi';
import { apiAdminUploadContentImage } from '../../api/catalogApi';
import { HOME_DEFAULT_IMAGES, isCustomHomeImage } from '../../assets/homeImages';
import { HOME_RATIO_OPTIONS, MOBILE_CROP_PRESETS, parseRatio } from '../../lib/homeFrame';
import ImageCropModal from '../ImageCropModal';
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

function ContentImageField({
  label,
  hint,
  url,
  defaultSrc,
  defaultHint = '기본 이미지를 사용합니다',
  uploading,
  previewRatio,
  onChange,
  onFile,
  onReset,
}) {
  const inputRef = useRef(null);
  const custom = isCustomHomeImage(url);
  const preview = custom ? String(url).trim() : defaultSrc;
  const ratio = parseRatio(previewRatio);

  return (
    <div className="admin-image-slot admin-content-image">
      <div className="admin-image-slot__head">
        <span>{label}</span>
        <span>{custom ? '변경됨' : '기본값'}</span>
      </div>
      {preview ? (
        <img
          className="admin-image-slot__preview admin-content-image__preview"
          src={preview}
          alt=""
          style={ratio ? { aspectRatio: `${ratio[0]} / ${ratio[1]}` } : undefined}
        />
      ) : (
        <div
          className="admin-image-slot__empty admin-content-image__empty"
          style={ratio ? { aspectRatio: `${ratio[0]} / ${ratio[1]}` } : undefined}
        >{defaultHint}</div>
      )}
      <div className="admin-content-image__actions">
        <button type="button" className="admin-btn" disabled={uploading} onClick={() => inputRef.current?.click()}>
          {uploading ? '업로드 중…' : custom ? '이미지 교체' : '이미지 변경'}
        </button>
        <button
          type="button"
          className="admin-btn"
          disabled={uploading || !custom}
          onClick={() => {
            onChange('');
            onReset?.();
          }}
        >
          기본으로 되돌리기
        </button>
      </div>
      <p className="admin-content-image__note">
        {custom ? hint : `${hint} · 기존 기본 이미지를 사용 중입니다`}
      </p>
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        hidden
        onChange={(e) => {
          const file = e.target.files?.[0];
          e.target.value = '';
          if (file) onFile(file);
        }}
      />
      <CompactField label="또는 이미지 URL" span>
        <input value={url || ''} onChange={(e) => onChange(e.target.value)} placeholder="비우면 기본 이미지" />
      </CompactField>
    </div>
  );
}

function FrameControls({ ratio, maxHeight, onRatio, onMax }) {
  return (
    <div className="admin-frame-controls">
      <CompactField label="비율">
        <select value={ratio || 'auto'} onChange={(e) => onRatio(e.target.value)}>
          {HOME_RATIO_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>{opt.label}</option>
          ))}
        </select>
      </CompactField>
      <CompactField label="최대 높이(px)" hint="0이면 화면 높이">
        <input
          type="number"
          min="0"
          max="1600"
          step="10"
          value={Number.isFinite(Number(maxHeight)) ? maxHeight : 0}
          onChange={(e) => onMax(e.target.value === '' ? 0 : Number(e.target.value))}
        />
      </CompactField>
    </div>
  );
}

function HomeFrameEditor({
  webLabel,
  mobileLabel,
  hint,
  webUrl,
  mobileUrl,
  webDefault,
  ratio,
  ratioMobile,
  maxHeight,
  maxHeightMobile,
  uploadingWeb,
  uploadingMobile,
  onWebUrl,
  onMobileUrl,
  onRatio,
  onRatioMobile,
  onMax,
  onMaxMobile,
  onWebFile,
  onMobileFile,
}) {
  return (
    <div className="admin-frame-editor">
      <p className="admin-content-image__note">
        {hint} 화면 너비 900px 이하에서는 모바일 이미지·비율·높이가 적용됩니다. 모바일 높이는 보이는 화면(100dvh)을 넘지 않아 힌지와 노치 안에 맞습니다. 모바일 이미지를 비우면 웹 이미지를 그대로 씁니다.
      </p>
      <div className="admin-frame-editor__pair">
        <div>
          <ContentImageField
            label={webLabel}
            hint="넓은 화면"
            url={webUrl}
            defaultSrc={webDefault}
            previewRatio={ratio}
            uploading={uploadingWeb}
            onChange={onWebUrl}
            onFile={onWebFile}
          />
          <FrameControls ratio={ratio} maxHeight={maxHeight} onRatio={onRatio} onMax={onMax} />
        </div>
        <div>
          <ContentImageField
            label={mobileLabel}
            hint="900px 이하"
            url={mobileUrl}
            defaultHint="비우면 웹 이미지"
            previewRatio={ratioMobile}
            uploading={uploadingMobile}
            onChange={onMobileUrl}
            onFile={onMobileFile}
          />
          <FrameControls ratio={ratioMobile} maxHeight={maxHeightMobile} onRatio={onRatioMobile} onMax={onMaxMobile} />
        </div>
      </div>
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
  const [uploadingSlot, setUploadingSlot] = useState('');
  const [cropJob, setCropJob] = useState(null);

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

  const uploadImage = async (key, slot, file) => {
    setError('');
    setUploadingSlot(slot);
    try {
      const res = await apiAdminUploadContentImage(slot, file);
      set(key, res.imageUrl || '');
      showToast('이미지를 올렸습니다. 저장을 눌러 홈에 반영하세요.');
    } catch (err) {
      setError(err.message || '이미지 업로드에 실패했습니다.');
    } finally {
      setUploadingSlot('');
    }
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
    imageUrl: home.heroImageUrl || undefined,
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
            <span className="admin-panel__hint">최상단 이미지와 카피</span>
          </div>
          <div className="admin-panel__body">
            <HomeFrameEditor
              webLabel="웹 히어로"
              mobileLabel="모바일 히어로"
              hint="메인 최상단. 파일을 고르면 점선으로 보일 영역과 저장 크기를 정합니다."
              webUrl={home.heroImageUrl}
              mobileUrl={home.heroImageUrlMobile}
              webDefault={HOME_DEFAULT_IMAGES.hero}
              ratio={home.heroRatio}
              ratioMobile={home.heroRatioMobile}
              maxHeight={home.heroMaxHeight}
              maxHeightMobile={home.heroMaxHeightMobile}
              uploadingWeb={uploadingSlot === 'hero'}
              uploadingMobile={uploadingSlot === 'hero-mobile'}
              onWebUrl={(val) => set('heroImageUrl', val)}
              onMobileUrl={(val) => set('heroImageUrlMobile', val)}
              onRatio={(val) => set('heroRatio', val)}
              onRatioMobile={(val) => set('heroRatioMobile', val)}
              onMax={(val) => set('heroMaxHeight', val)}
              onMaxMobile={(val) => set('heroMaxHeightMobile', val)}
              onWebFile={(file) => setCropJob({
                file,
                key: 'heroImageUrl',
                slot: 'hero',
                label: '웹 히어로',
                ratio: home.heroRatio,
                maxHeight: home.heroMaxHeight,
              })}
              onMobileFile={(file) => setCropJob({
                file,
                key: 'heroImageUrlMobile',
                slot: 'hero-mobile',
                label: '모바일 히어로',
                ratio: home.heroRatioMobile,
                maxHeight: home.heroMaxHeightMobile,
                presets: MOBILE_CROP_PRESETS,
                ratioKey: 'heroRatioMobile',
              })}
            />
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
            <CompactField label="버튼 문구">
              <input value={home.heroCtaLabel || ''} onChange={(e) => set('heroCtaLabel', e.target.value)} />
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
            <span className="admin-panel__title">좌·우 고정 이미지</span>
            <span className="admin-panel__hint">각 1장</span>
          </div>
          <div className="admin-panel__body">
            <div className="admin-sticky-pair">
              <div className="admin-sticky-pair__col">
                <HomeFrameEditor
                  webLabel="웹 · 좌측"
                  mobileLabel="모바일 · 좌측"
                  hint="좌측 고정 이미지."
                  webUrl={home.stickyImageA}
                  mobileUrl={home.stickyImageAMobile}
                  webDefault={HOME_DEFAULT_IMAGES['sticky-a']}
                  ratio={home.stickyRatioA}
                  ratioMobile={home.stickyRatioAMobile}
                  maxHeight={home.stickyMaxHeightA}
                  maxHeightMobile={home.stickyMaxHeightAMobile}
                  uploadingWeb={uploadingSlot === 'sticky-a'}
                  uploadingMobile={uploadingSlot === 'sticky-a-mobile'}
                  onWebUrl={(val) => set('stickyImageA', val)}
                  onMobileUrl={(val) => set('stickyImageAMobile', val)}
                  onRatio={(val) => set('stickyRatioA', val)}
                  onRatioMobile={(val) => set('stickyRatioAMobile', val)}
                  onMax={(val) => set('stickyMaxHeightA', val)}
                  onMaxMobile={(val) => set('stickyMaxHeightAMobile', val)}
                  onWebFile={(file) => uploadImage('stickyImageA', 'sticky-a', file)}
                  onMobileFile={(file) => uploadImage('stickyImageAMobile', 'sticky-a-mobile', file)}
                />
              </div>
              <div className="admin-sticky-pair__col">
                <HomeFrameEditor
                  webLabel="웹 · 우측"
                  mobileLabel="모바일 · 우측"
                  hint="우측 고정 이미지."
                  webUrl={home.stickyImageB}
                  mobileUrl={home.stickyImageBMobile}
                  webDefault={HOME_DEFAULT_IMAGES['sticky-b']}
                  ratio={home.stickyRatioB}
                  ratioMobile={home.stickyRatioBMobile}
                  maxHeight={home.stickyMaxHeightB}
                  maxHeightMobile={home.stickyMaxHeightBMobile}
                  uploadingWeb={uploadingSlot === 'sticky-b'}
                  uploadingMobile={uploadingSlot === 'sticky-b-mobile'}
                  onWebUrl={(val) => set('stickyImageB', val)}
                  onMobileUrl={(val) => set('stickyImageBMobile', val)}
                  onRatio={(val) => set('stickyRatioB', val)}
                  onRatioMobile={(val) => set('stickyRatioBMobile', val)}
                  onMax={(val) => set('stickyMaxHeightB', val)}
                  onMaxMobile={(val) => set('stickyMaxHeightBMobile', val)}
                  onWebFile={(file) => uploadImage('stickyImageB', 'sticky-b', file)}
                  onMobileFile={(file) => uploadImage('stickyImageBMobile', 'sticky-b-mobile', file)}
                />
              </div>
            </div>
            <div className="admin-sticky-follow">
              <HomeFrameEditor
                webLabel="웹 · 하단 좌측"
                mobileLabel="모바일 · 하단 좌측"
                hint="좌·우 이미지 아래에 붙는 왼쪽 이미지. 웹·모바일을 비우면 첫 번째 좌측 이미지와 같게 보입니다."
                webUrl={home.stickyImageC}
                mobileUrl={home.stickyImageCMobile}
                webDefault={String(home.stickyImageA || '').trim() || HOME_DEFAULT_IMAGES['sticky-a']}
                ratio={home.stickyRatioC}
                ratioMobile={home.stickyRatioCMobile}
                maxHeight={home.stickyMaxHeightC}
                maxHeightMobile={home.stickyMaxHeightCMobile}
                uploadingWeb={uploadingSlot === 'sticky-c'}
                uploadingMobile={uploadingSlot === 'sticky-c-mobile'}
                onWebUrl={(val) => set('stickyImageC', val)}
                onMobileUrl={(val) => set('stickyImageCMobile', val)}
                onRatio={(val) => set('stickyRatioC', val)}
                onRatioMobile={(val) => set('stickyRatioCMobile', val)}
                onMax={(val) => set('stickyMaxHeightC', val)}
                onMaxMobile={(val) => set('stickyMaxHeightCMobile', val)}
                onWebFile={(file) => uploadImage('stickyImageC', 'sticky-c', file)}
                onMobileFile={(file) => uploadImage('stickyImageCMobile', 'sticky-c-mobile', file)}
              />
            </div>
          </div>
        </section>

        <section className="admin-panel">
          <div className="admin-panel__head">
            <span className="admin-panel__title">좌측 쇼케이스 상품</span>
            <span className="admin-panel__hint">{(home.stickyShowcaseA || []).length}개 선택</span>
          </div>
          <div className="admin-panel__body">
            <ProductChips catalog={catalog} selected={home.stickyShowcaseA} onToggle={(p) => toggleId('stickyShowcaseA', p)} />
          </div>
        </section>

        <section className="admin-panel">
          <div className="admin-panel__head">
            <span className="admin-panel__title">우측 쇼케이스 상품</span>
            <span className="admin-panel__hint">{(home.stickyShowcaseB || []).length}개 선택</span>
          </div>
          <div className="admin-panel__body">
            <ProductChips catalog={catalog} selected={home.stickyShowcaseB} onToggle={(p) => toggleId('stickyShowcaseB', p)} />
          </div>
        </section>

        <section className="admin-panel">
          <div className="admin-panel__head">
            <span className="admin-panel__title">하단 좌측 쇼케이스 상품</span>
            <span className="admin-panel__hint">{(home.stickyShowcaseC || []).length ? `${home.stickyShowcaseC.length}개 선택` : '비우면 첫 번째 상품'}</span>
          </div>
          <div className="admin-panel__body">
            <ProductChips catalog={catalog} selected={home.stickyShowcaseC} onToggle={(p) => toggleId('stickyShowcaseC', p)} />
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
      {cropJob ? (
        <ImageCropModal
          file={cropJob.file}
          label={cropJob.label}
          ratio={cropJob.ratio}
          maxHeight={cropJob.maxHeight}
          ratioPresets={cropJob.presets}
          onRatioPick={cropJob.ratioKey ? (value) => set(cropJob.ratioKey, value) : undefined}
          onCancel={() => setCropJob(null)}
          onApply={async (cropped) => {
            const job = cropJob;
            setCropJob(null);
            await uploadImage(job.key, job.slot, cropped);
          }}
        />
      ) : null}
    </AdminSplit>
  );
}
