import { getProductThumbnail } from '../api/catalogApi';
import { ProductPhoto } from './index';

/**
 * 상품 썸네일 — 업로드 이미지(HERO) 우선, 없으면 ProductPhoto 플레이스홀더.
 */
export default function ProductThumbnail({
  product,
  ratio = '4/5',
  className = '',
  ...photoProps
}) {
  const thumb = getProductThumbnail(product);
  const aspect = thumb?.ratio || ratio;

  if (thumb?.url) {
    return (
      <div
        className={`product-thumbnail ${className}`.trim()}
        style={{ aspectRatio: aspect }}
      >
        <img src={thumb.url} alt={product?.name || ''} loading="lazy" decoding="async" />
      </div>
    );
  }

  return (
    <div className={className} style={{ aspectRatio: ratio }}>
      <ProductPhoto
        ratio={ratio}
        tone={product?.tone}
        kind={product?.kind}
        {...photoProps}
      />
    </div>
  );
}
