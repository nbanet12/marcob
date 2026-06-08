import { useState } from 'react';
import { Reveal, Footer, navigate } from '../components';
import ProductThumbnail from '../components/ProductThumbnail';
import { fmtPrice } from '../data';
import { useCatalog } from '../context/CatalogContext';
import { isComingSoon, isPreOrderActive, isPreOrderEnded, isPreOrderUpcoming } from '../lib/productAvailability';

export default function Listing() {
  const { products: PRODUCTS } = useCatalog();
  const [cat, setCat] = useState('All');
  const [sort, setSort] = useState('Newest');
  const cats = ['All', 'Rings', 'Necklaces', 'Earrings', 'Bracelets', 'Objects'];
  const sorts = ['Newest', 'Price ↑', 'Price ↓'];

  let items = cat === 'All' ? PRODUCTS : PRODUCTS.filter(p => p.cat === cat);
  if (sort === 'Price ↑') items = [...items].sort((a,b)=>a.price-b.price);
  if (sort === 'Price ↓') items = [...items].sort((a,b)=>b.price-a.price);

  const heights = ['4/5', '3/4', '4/5', '3/4', '4/5', '4/5', '3/4', '1/1', '4/5', '3/4', '4/5', '3/4'];

  return (
    <main className="page-enter">
      {/* Header */}
      <section style={{ padding: 'calc(var(--nav-h) + 80px) var(--gx) 60px' }}>
        <div className="listing-head">
          <div>
            <div className="eyebrow" style={{ marginBottom: 28 }}>Shop / All pieces</div>
            <h1 className="display" style={{ fontSize: 'clamp(56px, 11vw, 132px)', lineHeight: 0.9, letterSpacing: '-0.025em' }}>
              The <span className="display-italic">collection,</span><br/>in full.
            </h1>
          </div>
          <div className="listing-head-right">
            <div className="eyebrow" style={{ marginBottom: 8 }}>{items.length} of {PRODUCTS.length} shown</div>
            <div style={{ fontFamily: 'var(--mono)', fontSize: 11, color: 'var(--pewter)' }}>↻ Updated 14 May 2026</div>
          </div>
        </div>
      </section>

      {/* Sticky filter rail */}
      <section className="filter-rail">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', height: 'clamp(64px, 8vw, 72px)', gap: 16, flexWrap: 'wrap' }}>
          <div className="chip-row" style={{ display: 'flex', gap: 4, overflowX: 'auto', flex: '1 1 auto' }}>
            {cats.map(c => (
              <button key={c} className={`chip ${cat === c ? 'active' : ''}`} onClick={() => setCat(c)}>
                {c}{c === 'All' ? ` · ${PRODUCTS.length}` : ''}
              </button>
            ))}
          </div>
          <div className="filter-extras">
            <button className="filter-pill"><span style={{ fontFamily: 'var(--mono)' }}>+</span> Material</button>
            <button className="filter-pill"><span style={{ fontFamily: 'var(--mono)' }}>+</span> Price</button>
            <button className="filter-pill"><span style={{ fontFamily: 'var(--mono)' }}>+</span> Edition</button>
            <div style={{ width: 1, height: 20, background: 'var(--line)' }} />
            <div style={{ position: 'relative' }}>
              <select
                value={sort} onChange={(e) => setSort(e.target.value)}
                style={{
                  appearance: 'none', WebkitAppearance: 'none', background: 'transparent', border: 'none',
                  fontFamily: 'var(--sans)', fontSize: 11, letterSpacing: '0.12em', textTransform: 'uppercase',
                  fontWeight: 500, cursor: 'pointer', paddingRight: 18
                }}>
                {sorts.map(s => <option key={s}>{s}</option>)}
              </select>
              <span style={{ position: 'absolute', right: 0, top: '50%', transform: 'translateY(-50%)', fontFamily: 'var(--mono)', fontSize: 10, pointerEvents: 'none' }}>↓</span>
            </div>
          </div>
        </div>
      </section>

      {/* Grid */}
      <section style={{ padding: '60px var(--gx) 0' }}>
        <div className="listing-grid">
          {items.map((p, i) => (
            <Reveal key={p.id} delay={Math.min((i % 4) * 60, 300)} className={`listing-cell offset-${i % 4}`}>
              <a className="product-card" onClick={() => navigate(`/shop/${p.idx}`)}>
                <div style={{ position: 'relative' }}>
                  <ProductThumbnail
                    product={p}
                    ratio={heights[i % heights.length]}
                    refLabel={p.ref.split('-').pop()}
                    topR={p.cat.toUpperCase()}
                    botL={p.stockNew ? 'NEW' : ''}
                  />
                  {isComingSoon(p) ? (
                    <div className="listing-badge listing-badge--soon">Coming soon</div>
                  ) : null}
                  {p.stockNew && !isComingSoon(p) ? (
                    <div className="listing-badge listing-badge--new">NEW</div>
                  ) : null}
                  {p.preOrder && !isPreOrderEnded(p) && (isPreOrderActive(p) || isPreOrderUpcoming(p)) ? (
                    <div className="listing-badge listing-badge--pre">Pre-order</div>
                  ) : null}
                </div>
                <div className="product-info">
                  <div>
                    <div className="name">{p.name}</div>
                    <div className="ref">{p.ref}</div>
                  </div>
                  <div className="price">{fmtPrice(p.price)}</div>
                </div>
              </a>
            </Reveal>
          ))}
        </div>

        {/* Footer of list */}
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 18, marginTop: 120, marginBottom: 80 }}>
          <div className="eyebrow">Showing {items.length} of {PRODUCTS.length}</div>
          <div style={{ width: 240, height: 1, background: 'var(--line)', position: 'relative' }}>
            <div style={{ position: 'absolute', left: 0, top: 0, height: 1, width: `${(items.length / PRODUCTS.length) * 100}%`, background: 'var(--ink)', transition: 'width .6s var(--ease)' }} />
          </div>
        </div>
      </section>

      <Footer />

      <style>{`
        .listing-head { display: flex; justify-content: space-between; align-items: flex-end; gap: 32px; flex-wrap: wrap; }
        .listing-head-right { padding-bottom: 24px; text-align: right; }
        .filter-rail {
          position: sticky; top: var(--nav-h); z-index: 40;
          padding: 0 var(--gx);
          border-top: 1px solid var(--line); border-bottom: 1px solid var(--line);
          background: color-mix(in srgb, var(--bone) 92%, transparent);
          backdrop-filter: blur(12px); -webkit-backdrop-filter: blur(12px);
        }
        .filter-extras { display: flex; gap: 28px; align-items: center; }
        .filter-pill {
          background: none; border: none; cursor: pointer;
          font-family: var(--sans); font-size: 11px; letter-spacing: 0.12em;
          text-transform: uppercase; font-weight: 500;
          display: flex; gap: 8px; align-items: center;
        }
        .listing-grid {
          display: grid; grid-template-columns: repeat(var(--shop-cols, 4), 1fr);
          gap: clamp(20px, 2.4vw, 40px);
          align-items: start;
        }
        .listing-cell.offset-1 { padding-top: clamp(20px, 3vw, 48px); }
        .listing-cell.offset-2 { padding-top: clamp(40px, 5vw, 80px); }
        .listing-cell.offset-3 { padding-top: 0; }
        @media (max-width: 900px) {
          .listing-head-right { text-align: left; padding-bottom: 0; }
          .listing-grid { grid-template-columns: 1fr 1fr; gap: 22px; }
          .listing-cell.offset-1 { padding-top: 32px; }
          .filter-extras { display: none; }
          .chip-row::-webkit-scrollbar { display: none; }
        }
        .chip-row { scrollbar-width: none; }
      `}</style>
    </main>
  );
}
