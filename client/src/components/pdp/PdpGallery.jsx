import { useEffect, useRef, useState } from 'react';
import { ProductPhoto } from '../index';

export default function PdpGallery({ product, editionLabel, gallery }) {
  const slides = (gallery || []).filter((img) => img?.url);
  const [index, setIndex] = useState(0);
  const touch = useRef({ x: 0, y: 0, active: false });

  useEffect(() => {
    setIndex(0);
  }, [product?.idx, product?.id]);

  if (!slides.length) {
    return (
      <div className="pdp-swipe">
        <ProductPhoto
          tone={product.tone}
          kind={product.kind}
          refLabel={product.ref}
          topR={editionLabel?.toUpperCase()}
          botL={product.mat?.toUpperCase()}
          ratio="4/5"
        />
      </div>
    );
  }

  const go = (next) => {
    const max = slides.length;
    setIndex(((next % max) + max) % max);
  };

  const onTouchStart = (e) => {
    const t = e.touches[0];
    touch.current = { x: t.clientX, y: t.clientY, active: true };
  };

  const onTouchEnd = (e) => {
    if (!touch.current.active) return;
    const t = e.changedTouches[0];
    const dx = t.clientX - touch.current.x;
    const dy = t.clientY - touch.current.y;
    touch.current.active = false;
    if (Math.abs(dx) < 40 || Math.abs(dx) < Math.abs(dy)) return;
    go(index + (dx < 0 ? 1 : -1));
  };

  return (
    <div
      className="pdp-swipe"
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
    >
      <div className="pdp-swipe__viewport">
        <div
          className="pdp-swipe__track"
          style={{ transform: `translateX(-${index * 100}%)` }}
        >
          {slides.map((img, i) => (
            <div key={`${img.url}-${i}`} className="pdp-swipe__slide">
              <img
                src={img.url}
                alt={`${product.name} ${i + 1}`}
                loading={i === 0 ? 'eager' : 'lazy'}
                decoding="async"
              />
            </div>
          ))}
        </div>
        {slides.length > 1 ? (
          <>
            <button type="button" className="pdp-swipe__nav pdp-swipe__nav--prev" onClick={() => go(index - 1)} aria-label="이전 이미지">‹</button>
            <button type="button" className="pdp-swipe__nav pdp-swipe__nav--next" onClick={() => go(index + 1)} aria-label="다음 이미지">›</button>
          </>
        ) : null}
      </div>
      {slides.length > 1 ? (
        <div className="pdp-swipe__dots" role="tablist" aria-label="상품 이미지">
          {slides.map((img, i) => (
            <button
              key={`${img.url}-dot-${i}`}
              type="button"
              className={`pdp-swipe__dot${i === index ? ' is-active' : ''}`}
              aria-label={`${i + 1}번째 이미지`}
              aria-current={i === index}
              onClick={() => setIndex(i)}
            />
          ))}
        </div>
      ) : null}
    </div>
  );
}
