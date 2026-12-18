import { ProductPhoto } from '../components';
import { fmtPrice } from '../data';
import { AdminPreviewFrame, AdminPreviewToolbar } from './AdminPreviewFrame';
import { ProductAdminPreview } from './previews/ProductAdminPreview';
import { usePreviewDevice } from './usePreviewDevice';

function DefaultAdminPreview({ form }) {
  const hero = form.images?.find((i) => i.url) || (form.imageUrl ? { url: form.imageUrl, ratio: '4/5' } : null);

  return (
    <>
      <div className="admin-preview__shop-card">
        <div className="admin-preview__photo">
          {hero?.url ? (
            <img src={hero.url} alt="" className="admin-preview__img" style={{ aspectRatio: hero.ratio || '4/5' }} />
          ) : (
            <ProductPhoto
              tone={form.tone || 'bone'}
              kind={form.kind || 'ring'}
              refLabel={form.ref}
              topR={form.editionLabel?.toUpperCase()}
              botL={form.mat?.toUpperCase()}
              ratio="4/5"
            />
          )}
        </div>
        <div className="admin-preview__info">
          <div className="admin-preview__name">
            {form.name || '상품명'}
            {form.stockNew ? <span className="admin-badge" style={{ marginLeft: 8 }}>NEW</span> : null}
          </div>
          <div className="admin-preview__meta">{form.ref || 'REF'} · {form.mat || '재질'}</div>
          <div className="admin-preview__price">{fmtPrice(form.price || 0)}</div>
        </div>
      </div>

      {(form.images || []).filter((i) => i.url).length > 1 ? (
        <div className="admin-preview__gallery">
          {form.images.filter((i) => i.url).slice(1).map((img, i) => (
            <img key={i} src={img.url} alt="" style={{ aspectRatio: img.ratio || '1/1' }} />
          ))}
        </div>
      ) : null}

      <div className="admin-preview__pdp">
        <div className="eyebrow" style={{ marginBottom: 8 }}>설정 요약</div>
        <div className="admin-preview__summary-lines">
          <div><strong>사이즈</strong> · {(form.sizeRows || form.sizes || []).map((s) => (typeof s === 'string' ? s : `${s.label}×${s.quantity}`)).join(', ') || '—'}</div>
          <div><strong>노출</strong> · {form.visible !== false ? '샵 표시' : '숨김'}{form.adminOnly ? ' · 어드민 only' : ''}{form.showBeforeOpen ? ' · 오픈 전 미리보기' : ''}</div>
          <div><strong>오픈</strong> · {form.publishAt ? form.publishAt : '즉시'}</div>
          {form.preOrder ? (
            <div><strong>프리오더</strong> · {form.preOrderStartAt || '—'} ~ {form.preOrderEndAt || '—'}</div>
          ) : null}
        </div>
      </div>
    </>
  );
}

export function AdminSplit({
  data,
  children,
  previewLabel = 'FE 미리보기',
  previewVariant = 'default',
  extra = null,
}) {
  const form = data || {};
  const [device, setDevice] = usePreviewDevice(previewVariant === 'product' ? 'web' : 'mobile');

  const previewContent = previewVariant === 'product'
    ? <ProductAdminPreview form={form} device={device} />
    : <DefaultAdminPreview form={form} />;

  return (
    <div className={`admin-split admin-split--${previewVariant}`}>
      <div className="admin-split__form admin-product-workspace">
        {children}
      </div>
      <aside className="admin-split__preview">
        <div className="admin-panel admin-preview">
          <div className="admin-panel__head">
            <span className="admin-panel__title">{previewLabel}</span>
            <span className="admin-panel__hint">{device === 'mobile' ? '모바일' : '웹'}</span>
          </div>
          <div className="admin-panel__body">
            <AdminPreviewToolbar device={device} onDeviceChange={setDevice} />
            <AdminPreviewFrame device={device}>
              {previewContent}
            </AdminPreviewFrame>
          </div>
        </div>
        {extra}
      </aside>
    </div>
  );
}
