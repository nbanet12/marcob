import { ProductPhoto } from '../../components';
import OpenCountdown from '../../components/OpenCountdown';
import { fmtPrice } from '../../data';
import { getPurchasePhase, normalizeSizeStock } from '../../lib/productAvailability';
import { splitProductImages } from '../../api/catalogApi';

function GalleryImage({ form, slot, index }) {
  const img = slot;
  if (img?.url) {
    return (
      <div className="admin-pdp-preview__photo" style={{ aspectRatio: 'auto' }}>
        <img src={img.url} alt="" style={{ width: '100%', height: 'auto', objectFit: 'contain' }} />
      </div>
    );
  }
  if (index !== 0) return null;
  return (
    <ProductPhoto
      tone={form.tone || 'bone'}
      kind={form.kind || 'ring'}
      refLabel={form.ref}
      topR={form.editionLabel?.toUpperCase()}
      botL={form.mat?.toUpperCase()}
      ratio="4/5"
    />
  );
}

function BuyPanel({ form }) {
  const sizeStock = normalizeSizeStock(form);
  const mid = sizeStock[Math.floor(sizeStock.length / 2)]?.label || sizeStock[0]?.label || 'One';
  const phase = getPurchasePhase(form);

  return (
    <aside className="admin-pdp-preview__buy">
      <div className="admin-pdp-preview__eyebrow">
        {form.idx != null ? `N° ${String(form.idx).padStart(3, '0')}` : (form.ref || 'REF')}
        {' · '}
        {form.editionLabel || '—'}
      </div>
      <h2 className="admin-pdp-preview__title">{form.name || '상품명'}</h2>
      <div className="admin-pdp-preview__ref">{form.ref || 'REF'} · {form.mat || '재질'}</div>
      <p className="admin-pdp-preview__lead">
        A {form.name?.toLowerCase() || 'piece'}, cast in {form.mat?.toLowerCase() || 'metal'} and finished by hand.
      </p>
      <div className="admin-pdp-preview__price-row">
        <span className="admin-pdp-preview__eyebrow">Price</span>
        <span className="admin-pdp-preview__price">{fmtPrice(form.price || 0)}</span>
      </div>
      <div className="admin-pdp-preview__sizes">
        <span className="admin-pdp-preview__eyebrow">Size</span>
        <div className="admin-pdp-preview__size-grid">
          {sizeStock.map((row) => (
            <span
              key={row.label}
              className={`admin-pdp-preview__size${row.label === mid ? ' is-active' : ''}${row.quantity <= 0 ? ' is-out' : ''}`}
            >
              {row.label}{row.quantity <= 0 ? ' — sold out' : ''}
            </span>
          ))}
        </div>
      </div>
      {['pre-upcoming', 'pre-active', 'open-upcoming'].includes(phase) ? (
        <OpenCountdown product={form} className="admin-pdp-preview__countdown" />
      ) : null}
      <button type="button" className="admin-pdp-preview__cta" disabled={phase !== 'open' && phase !== 'pre-active'}>
        {phase === 'pre-ended'
          ? 'Pre-order closed'
          : phase === 'pre-upcoming' || phase === 'open-upcoming'
            ? 'Opens soon'
            : form.preOrder
              ? 'Pre-order →'
              : 'Place reservation →'}
      </button>
      {form.stockNew ? <span className="admin-badge admin-pdp-preview__badge">NEW</span> : null}
    </aside>
  );
}

export function ProductAdminPreview({ form, device }) {
  const { gallery, details } = splitProductImages(form);

  return (
    <div className={`admin-pdp-preview admin-pdp-preview--${device === 'web' ? 'web' : 'mobile'}`}>
      <div className="admin-pdp-preview__crumb">
        <span>Shop</span><span>/</span><span>{form.cat || 'Category'}</span><span>/</span><span>{form.name || '상품명'}</span>
      </div>
      <div className={`admin-pdp-preview__main${device !== 'web' ? ' admin-pdp-preview__main--stack' : ''}`}>
        <div className="admin-pdp-preview__gallery">
          <GalleryImage form={form} slot={gallery[0]} index={0} />
          {gallery.length > 1 ? (
            <div className="admin-pdp-preview__eyebrow" style={{ marginTop: 8 }}>
              스와이프 {gallery.length}장
            </div>
          ) : null}
          {details.map((img, i) => (
            <GalleryImage key={`${img.url}-${i}`} form={form} slot={img} index={i + 1} />
          ))}
        </div>
        <BuyPanel form={form} />
      </div>
      <div className="admin-pdp-preview__summary">
        <div><strong>노출</strong> · {form.visible !== false ? '샵 표시' : '숨김'}{form.adminOnly ? ' · 어드민 only' : ''}</div>
        <div><strong>오픈</strong> · {form.publishAt || '즉시'}</div>
        <div><strong>이미지</strong> · 스와이프 {gallery.length} · 상세 {details.length}</div>
      </div>
    </div>
  );
}
