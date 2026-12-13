import { useEffect, useRef, useState } from 'react';
import { ProductPhoto } from '../index';

export default function PdpGallery({ product, editionLabel, gallery }) {
  const slides = (gallery || []).filter((img) => img?.url);
  const [index, setIndex] = useState(0);
  const [dragDx, setDragDx] = useState(0);
  const [dragging, setDragging] = useState(false);
  const viewportRef = useRef(null);
  const drag = useRef({ active: false, startX: 0, dx: 0 });

  useEffect(() => {
    setIndex(0);
    setDragDx(0);
    setDragging(false);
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

  const endDrag = () => {
    if (!drag.current.active) return;
    const dx = drag.current.dx;
    const width = viewportRef.current?.offsetWidth || 1;
    drag.current.active = false;
    setDragging(false);
    setDragDx(0);
    const threshold = Math.min(72, width * 0.16);
    if (dx < -threshold) go(index + 1);
    else if (dx > threshold) go(index - 1);
  };

  const onPointerDown = (e) => {
    if (slides.length < 2) return;
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    drag.current = { active: true, startX: e.clientX, dx: 0 };
    e.currentTarget.setPointerCapture?.(e.pointerId);
  };

  const onPointerMove = (e) => {
    if (!drag.current.active) return;
    const dx = e.clientX - drag.current.startX;
    drag.current.dx = dx;
    if (!dragging && Math.abs(dx) > 6) setDragging(true);
    if (dragging || Math.abs(dx) > 6) setDragDx(dx);
  };

  return (
    <div className="pdp-swipe">
      <div
        ref={viewportRef}
        className={`pdp-swipe__viewport${slides.length > 1 ? ' is-draggable' : ''}${dragging ? ' is-dragging' : ''}`}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
      >
        <div
          className="pdp-swipe__track"
          style={{
            transform: `translateX(calc(${-index * 100}% + ${dragging ? dragDx : 0}px))`,
            transition: dragging ? 'none' : undefined,
          }}
        >
          {slides.map((img, i) => (
            <div key={`${img.url}-${i}`} className="pdp-swipe__slide">
              <img
                src={img.url}
                alt={`${product.name} ${i + 1}`}
                srcSet={img.thumbUrl ? `${img.thumbUrl} 960w, ${img.url} 2400w` : undefined}
                sizes={img.thumbUrl ? '(max-width: 900px) 100vw, 50vw' : undefined}
                loading={i === 0 ? 'eager' : 'lazy'}
                fetchPriority={i === 0 ? 'high' : 'low'}
                decoding="async"
                draggable={false}
              />
            </div>
          ))}
        </div>
        {slides.length > 1 ? (
          <>
            <button
              type="button"
              className="pdp-swipe__nav pdp-swipe__nav--prev"
              aria-label="이전 이미지"
              onPointerDown={(e) => e.stopPropagation()}
              onClick={() => go(index - 1)}
            >
              ‹
            </button>
            <button
              type="button"
              className="pdp-swipe__nav pdp-swipe__nav--next"
              aria-label="다음 이미지"
              onPointerDown={(e) => e.stopPropagation()}
              onClick={() => go(index + 1)}
            >
              ›
            </button>
          </>
        ) : null}
      </div>
      {slides.length > 1 ? (
        <div className="pdp-swipe__thumbs" role="tablist" aria-label="상품 이미지">
          {slides.map((img, i) => (
            <button
              key={`${img.url}-thumb-${i}`}
              type="button"
              className={`pdp-swipe__thumb${i === index ? ' is-active' : ''}`}
              aria-label={`${i + 1}번째 이미지`}
              aria-current={i === index}
              onClick={() => setIndex(i)}
            >
              <img src={img.thumbUrl || img.url} alt="" loading="lazy" decoding="async" draggable={false} />
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
