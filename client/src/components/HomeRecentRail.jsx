import { useRef } from 'react';
import { Link } from './index';
import ProductThumbnail from './ProductThumbnail';
import { fmtPrice } from '../data';
import { shopProductPath } from '../lib/productRoutes';
import { categoryVisible } from '../lib/storefrontFlags';

const LIMIT = 12;

export function recentProducts(products, settings) {
  return [...(products || [])]
    .filter((p) => categoryVisible(settings, p.cat))
    .sort((a, b) => (Number(b.idx) || 0) - (Number(a.idx) || 0))
    .slice(0, LIMIT);
}

export default function HomeRecentRail({ products }) {
  const scroller = useRef(null);
  const drag = useRef({ active: false, x: 0, left: 0, moved: false });

  if (!products?.length) return null;

  const scrollByCard = (dir) => {
    const el = scroller.current;
    if (!el) return;
    const card = el.querySelector('.home-recent__card');
    const styles = getComputedStyle(el);
    const gap = parseFloat(styles.columnGap || styles.gap) || 24;
    const amount = (card?.getBoundingClientRect().width || 280) + gap;
    el.scrollBy({ left: dir * amount, behavior: 'smooth' });
  };

  const onPointerDown = (e) => {
    if (e.pointerType === 'touch' || e.button !== 0) return;
    const el = scroller.current;
    if (!el) return;
    drag.current = { active: true, x: e.clientX, left: el.scrollLeft, moved: false };
  };

  const onPointerMove = (e) => {
    if (!drag.current.active || !scroller.current) return;
    const dx = e.clientX - drag.current.x;
    if (Math.abs(dx) > 6) drag.current.moved = true;
    scroller.current.scrollLeft = drag.current.left - dx;
  };

  const endDrag = () => {
    drag.current.active = false;
  };

  const onClickCapture = (e) => {
    if (!drag.current.moved) return;
    e.preventDefault();
    e.stopPropagation();
    drag.current.moved = false;
  };

  return (
    <section className="home-recent" aria-label="최근 상품">
      <div className="home-recent__head">
        <h2 className="display home-recent__title">New pieces.</h2>
        <div className="home-recent__actions">
          <button type="button" className="home-recent__arrow" aria-label="이전 상품" onClick={() => scrollByCard(-1)}>
            ←
          </button>
          <button type="button" className="home-recent__arrow" aria-label="다음 상품" onClick={() => scrollByCard(1)}>
            →
          </button>
        </div>
      </div>
      <div
        className="home-recent__scroller"
        ref={scroller}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onClickCapture={onClickCapture}
      >
        {products.map((p, i) => (
          <Link key={p.id || p.idx} className="home-recent__card product-card" to={shopProductPath(p)}>
            <ProductThumbnail product={p} ratio="4/5" priority={i === 0} />
            <div className="home-recent__meta">
              <div className="home-recent__name">{p.name}</div>
              <div className="home-recent__price">{fmtPrice(p.price)}</div>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
