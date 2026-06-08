import { ProductPhoto } from '../index';
import { normalizeProductImages } from '../../api/catalogApi';

const GALLERY_META = [
  { ratio: '4/5', refLabel: 'N° 037 / 240', botL: 'DETAIL' },
  { ratio: '1/1', refLabel: 'VIEW 02', botL: 'DETAIL' },
  { ratio: '1/1', refLabel: 'VIEW 03', botL: 'WORN' },
  { ratio: '16/9', refLabel: 'VIEW 04', botL: 'SCALE', botR: 'REF 16.5 MM' },
];

function renderSlot(product, slotMeta, image, index, editionLabel) {
  if (image?.url) {
    return (
      <div key={index} className="product-photo" style={{ aspectRatio: slotMeta.ratio, overflow: 'hidden' }}>
        <img
          src={image.url}
          alt={product.name}
          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
          loading={index === 0 ? 'eager' : 'lazy'}
          decoding="async"
        />
      </div>
    );
  }

  return (
    <ProductPhoto
      key={index}
      tone={product.tone}
      kind={product.kind}
      refLabel={slotMeta.refLabel}
      topR={index === 0 ? editionLabel?.toUpperCase() : slotMeta.topR}
      botL={index === 0 ? product.mat?.toUpperCase() : slotMeta.botL}
      botR={slotMeta.botR}
      ratio={slotMeta.ratio}
    />
  );
}

/** 상단 고정 4슬롯 갤러리 (HERO + 2열 + 와이드) */
export default function PdpGallery({ product, editionLabel }) {
  const slots = normalizeProductImages(product);
  const galleryImages = slots.slice(0, 4);
  if (!galleryImages[0]?.url && product.imageUrl) {
    galleryImages[0] = { ...galleryImages[0], url: product.imageUrl, ratio: '4/5' };
  }

  return (
    <div className="pdp-gallery">
      {renderSlot(product, GALLERY_META[0], galleryImages[0], 0, editionLabel)}
      <div className="pdp-gallery__row">
        {renderSlot(product, GALLERY_META[1], galleryImages[1], 1, editionLabel)}
        {renderSlot(product, GALLERY_META[2], galleryImages[2], 2, editionLabel)}
      </div>
      {renderSlot(product, GALLERY_META[3], galleryImages[3], 3, editionLabel)}
    </div>
  );
}
