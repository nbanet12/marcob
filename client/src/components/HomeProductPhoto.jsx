import { useHomeImageEdit } from '../context/HomeImageEdit';
import { ProductPhoto } from './index';

/**
 * 운영 모드 + 메인 슬롯/상품 id에 맞는 실사 이미지, 없으면 ProductPhoto 플레이스홀더.
 */
export default function HomeProductPhoto({
  productId,
  slotId,
  ratio = '4/5',
  className = '',
  ...photoProps
}) {
  const { resolveImageSrc } = useHomeImageEdit();
  const src = resolveImageSrc({ slotId, productId });

  if (src) {
    return (
      <div
        className={`home-product-photo ${className}`.trim()}
        style={{ aspectRatio: ratio, position: 'relative', overflow: 'hidden' }}
      >
        <img className="home-product-photo__img" src={src} alt="" loading="lazy" decoding="async" />
      </div>
    );
  }

  return (
    <div className={className} style={ratio ? { aspectRatio: ratio } : undefined}>
      <ProductPhoto ratio={ratio} {...photoProps} />
    </div>
  );
}
