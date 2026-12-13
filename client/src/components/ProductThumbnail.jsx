import { getProductThumbnail } from '../api/catalogApi';
import { ProductPhoto } from './index';

/**
 * 상품 썸네일 — 업로드 이미지(HERO) 우선, 없으면 ProductPhoto 플레이스홀더.
 */
export default function ProductThumbnail({
  product,
  ratio = '4/5',
  className = '',
  priority = false,
  ...photoProps
}) {
  const thumb = getProductThumbnail(product);
  const aspect = thumb?.ratio || ratio;
  const responsive = thumb?.fullUrl && thumb.fullUrl !== thumb.url;

  if (thumb?.url) {
    return (
      <div
        className={`product-thumbnail ${className}`.trim()}
        style={{ aspectRatio: aspect }}
      >
        <img
          src={thumb.url}
          alt={product?.name || ''}
          srcSet={responsive ? `${thumb.url} 960w, ${thumb.fullUrl} 2400w` : undefined}
          sizes={responsive ? '(max-width: 700px) 72vw, 320px' : undefined}
          loading={priority ? 'eager' : 'lazy'}
          fetchPriority={priority ? 'high' : 'auto'}
          decoding="async"
        />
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
