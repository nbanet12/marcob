import { ProductPhoto } from '../../components';
import OpenCountdown from '../../components/OpenCountdown';
import { fmtPrice } from '../../data';
import { getPurchasePhase, normalizeSizeStock } from '../../lib/productAvailability';

function GalleryImage({ form, slot, index, slotDef }) {
  const img = slot;
  if (img?.url) {
    return (
      <div className="admin-pdp-preview__photo" style={{ aspectRatio: img.ratio || slotDef?.ratio || '4/5' }}>
        <img src={img.url} alt="" />
      </div>
    );
  }
  return (
    <ProductPhoto
      tone={form.tone || 'bone'}
      kind={form.kind || 'ring'}
      refLabel={slotDef?.refLabel || form.ref}
      topR={index === 0 ? form.editionLabel?.toUpperCase() : slotDef?.topR}
      botL={index === 0 ? form.mat?.toUpperCase() : slotDef?.botL}
      botR={slotDef?.botR}
      ratio={slotDef?.ratio || '4/5'}
    />
  );
}

function BuyPanel({ form }) {
  const sizeStock = normalizeSizeStock(form);
  const mid = sizeStock[Math.floor(sizeStock.length / 2)]?.label || sizeStock[0]?.label || 'One';
  const phase = getPurchasePhase(form);

  return (
    <aside className="admin-pdp-preview__buy">
      <div className="admin-pdp-preview__eyebrow">N° 037 of 240 · {form.editionLabel || '—'}</div>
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

const GALLERY_META = [
  { ratio: '4/5' },
  { ratio: '1/1', refLabel: 'VIEW 02', botL: 'DETAIL' },
  { ratio: '1/1', refLabel: 'VIEW 03', botL: 'WORN' },
  { ratio: '16/9', refLabel: 'VIEW 04', botL: 'SCALE', botR: 'REF 16.5 MM' },
];

export function ProductAdminPreview({ form, device }) {
  const images = (form.images || []).filter((i) => i?.url);
  const hero = images[0] || (form.imageUrl ? { url: form.imageUrl, ratio: '4/5' } : null);
  const galleryItems = GALLERY_META.map((meta, i) => images[i] || (i === 0 && hero ? hero : null));

  if (device === 'web') {
    return (
      <div className="admin-pdp-preview admin-pdp-preview--web">
        <div className="admin-pdp-preview__crumb">
          <span>Shop</span><span>/</span><span>{form.cat || 'Category'}</span><span>/</span><span>{form.name || '상품명'}</span>
        </div>
        <div className="admin-pdp-preview__main">
          <div className="admin-pdp-preview__gallery">
            <GalleryImage form={form} slot={galleryItems[0]} index={0} slotDef={GALLERY_META[0]} />
            <div className="admin-pdp-preview__gallery-row">
              <GalleryImage form={form} slot={galleryItems[1]} index={1} slotDef={GALLERY_META[1]} />
              <GalleryImage form={form} slot={galleryItems[2]} index={2} slotDef={GALLERY_META[2]} />
            </div>
            <GalleryImage form={form} slot={galleryItems[3]} index={3} slotDef={GALLERY_META[3]} />
          </div>
          <BuyPanel form={form} />
        </div>
        <div className="admin-pdp-preview__summary">
          <div><strong>노출</strong> · {form.visible !== false ? '샵 표시' : '숨김'}</div>
          <div><strong>오픈</strong> · {form.publishAt || '즉시'}</div>
        </div>
      </div>
    );
  }

  return (
    <div className="admin-pdp-preview admin-pdp-preview--mobile">
      <div className="admin-pdp-preview__crumb admin-pdp-preview__crumb--compact">
        <span>Shop</span><span>/</span><span>{form.name || '상품명'}</span>
      </div>
      <div className="admin-pdp-preview__gallery admin-pdp-preview__gallery--stack">
        {galleryItems.slice(0, 3).map((slot, i) => (
          <GalleryImage key={i} form={form} slot={slot} index={i} slotDef={GALLERY_META[i]} />
        ))}
      </div>
      <BuyPanel form={form} />
    </div>
  );
}
