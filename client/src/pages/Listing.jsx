import { useMemo, useState } from 'react';
import { Reveal, Footer, Link } from '../components';
import ProductThumbnail from '../components/ProductThumbnail';
import { fmtPrice } from '../data';
import { useCatalog } from '../context/CatalogContext';
import { isComingSoon, isPreOrderActive, isPreOrderEnded, isPreOrderUpcoming } from '../lib/productAvailability';
import { shopProductPath } from '../lib/productRoutes';
import { categoryVisible, visibleCategories } from '../lib/storefrontFlags';

const PRICE_BANDS = [
  { id: 'All', label: 'All prices' },
  { id: 'lt1', label: 'Under ₩1,000,000', test: (p) => p.price < 1_000_000 },
  { id: 'mid', label: '₩1,000,000 – ₩2,000,000', test: (p) => p.price >= 1_000_000 && p.price < 2_000_000 },
  { id: 'gt2', label: '₩2,000,000+', test: (p) => p.price >= 2_000_000 },
];

export default function Listing() {
  const { products: PRODUCTS, settings, getProductEditionLabel } = useCatalog();
  const [cat, setCat] = useState('All');
  const [sort, setSort] = useState('Newest');
  const [matFilter, setMatFilter] = useState('All');
  const [priceFilter, setPriceFilter] = useState('All');
  const [editionFilter, setEditionFilter] = useState('All');
  const [openExtra, setOpenExtra] = useState(null);

  const openCategories = useMemo(() => visibleCategories(settings), [settings]);
  const listed = useMemo(
    () => PRODUCTS.filter((p) => categoryVisible(settings, p.cat)),
    [PRODUCTS, settings],
  );
  const activeCat = cat !== 'All' && openCategories.includes(cat) ? cat : 'All';
  const cats = ['All', ...openCategories];
  const sorts = ['Newest', 'Price ↑', 'Price ↓'];
  const materials = useMemo(
    () => ['All', ...new Set(listed.map((p) => p.mat).filter(Boolean))],
    [listed],
  );
  const editions = useMemo(
    () => ['All', ...new Set(listed.map((p) => getProductEditionLabel(p)).filter(Boolean))],
    [listed, getProductEditionLabel],
  );

  let items = activeCat === 'All' ? listed : listed.filter((p) => p.cat === activeCat);
  if (matFilter !== 'All') items = items.filter((p) => p.mat === matFilter);
  if (priceFilter !== 'All') {
    const band = PRICE_BANDS.find((b) => b.id === priceFilter);
    if (band?.test) items = items.filter(band.test);
  }
  if (editionFilter !== 'All') items = items.filter((p) => getProductEditionLabel(p) === editionFilter);
  if (sort === 'Price ↑') items = [...items].sort((a, b) => a.price - b.price);
  if (sort === 'Price ↓') items = [...items].sort((a, b) => b.price - a.price);

  const toggleExtra = (key) => setOpenExtra((cur) => (cur === key ? null : key));

  return (
    <main className="page-enter">
      <section style={{ padding: 'calc(var(--nav-h) + 80px) var(--gx) 60px' }}>
        <div className="listing-head">
          <div>
            <div className="eyebrow" style={{ marginBottom: 28 }}>Shop / All pieces</div>
            <h1 className="display" style={{ fontSize: 'clamp(40px, 11vw, 132px)', lineHeight: 0.9, letterSpacing: '-0.025em' }}>
              The <span className="display-italic">collection,</span><br/>in full.
            </h1>
          </div>
          <div className="listing-head-right">
            <div className="eyebrow" style={{ marginBottom: 8 }}>{items.length} of {listed.length} shown</div>
          </div>
        </div>
      </section>

      <section className="filter-rail">
        <div className="filter-rail__row">
          <div className="chip-row filter-rail__cats">
            {cats.map((c) => (
              <button key={c} className={`chip ${activeCat === c ? 'active' : ''}`} onClick={() => setCat(c)}>
                {c}{c === 'All' ? ` · ${listed.length}` : ''}
              </button>
            ))}
          </div>
          <div className="filter-extras">
            <button type="button" className={`filter-pill${matFilter !== 'All' || openExtra === 'mat' ? ' active' : ''}`} onClick={() => toggleExtra('mat')}>
              <span style={{ fontFamily: 'var(--mono)' }}>+</span> Material{matFilter !== 'All' ? ` · ${matFilter}` : ''}
            </button>
            <button type="button" className={`filter-pill${priceFilter !== 'All' || openExtra === 'price' ? ' active' : ''}`} onClick={() => toggleExtra('price')}>
              <span style={{ fontFamily: 'var(--mono)' }}>+</span> Price{priceFilter !== 'All' ? ' · on' : ''}
            </button>
            <button type="button" className={`filter-pill${editionFilter !== 'All' || openExtra === 'edition' ? ' active' : ''}`} onClick={() => toggleExtra('edition')}>
              <span style={{ fontFamily: 'var(--mono)' }}>+</span> Edition{editionFilter !== 'All' ? ' · on' : ''}
            </button>
            <div className="filter-extras__rule" />
            <div className="filter-sort">
              <select
                value={sort} onChange={(e) => setSort(e.target.value)}
                aria-label="Sort"
              >
                {sorts.map((s) => <option key={s}>{s}</option>)}
              </select>
              <span className="filter-sort__caret">↓</span>
            </div>
          </div>
        </div>
        {openExtra === 'mat' ? (
          <div className="chip-row listing-filter-panel">
            {materials.map((m) => (
              <button key={m} type="button" className={`chip ${matFilter === m ? 'active' : ''}`} onClick={() => { setMatFilter(m); setOpenExtra(null); }}>
                {m}
              </button>
            ))}
          </div>
        ) : null}
        {openExtra === 'price' ? (
          <div className="chip-row listing-filter-panel">
            {PRICE_BANDS.map((b) => (
              <button key={b.id} type="button" className={`chip ${priceFilter === b.id ? 'active' : ''}`} onClick={() => { setPriceFilter(b.id); setOpenExtra(null); }}>
                {b.label}
              </button>
            ))}
          </div>
        ) : null}
        {openExtra === 'edition' ? (
          <div className="chip-row listing-filter-panel">
            {editions.map((ed) => (
              <button key={ed} type="button" className={`chip ${editionFilter === ed ? 'active' : ''}`} onClick={() => { setEditionFilter(ed); setOpenExtra(null); }}>
                {ed}
              </button>
            ))}
          </div>
        ) : null}
      </section>

      <section style={{ padding: '20px var(--gx) 0' }}>
        <div className="shop-product-grid">
          {items.map((p, i) => (
            <Reveal key={p.id} delay={Math.min(i * 40, 240)}>
              <Link className="product-card" to={shopProductPath(p)}>
                <div className="shop-product-grid__media">
                  <ProductThumbnail
                    product={p}
                    priority={i < 3}
                    ratio="4/5"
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
                  </div>
                  <div className="price">{fmtPrice(p.price)}</div>
                </div>
              </Link>
            </Reveal>
          ))}
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 18, marginTop: 80, marginBottom: 80 }}>
          <div className="eyebrow">Showing {items.length} of {PRODUCTS.length}</div>
          <div style={{ width: 240, height: 1, background: 'var(--line)', position: 'relative' }}>
            <div style={{ position: 'absolute', left: 0, top: 0, height: 1, width: `${PRODUCTS.length ? (items.length / PRODUCTS.length) * 100 : 0}%`, background: 'var(--ink)', transition: 'width .6s var(--ease)' }} />
          </div>
        </div>
      </section>

      <Footer />

      <style>{`
        .listing-head { display: flex; justify-content: space-between; align-items: flex-end; gap: 32px; flex-wrap: wrap; }
        .listing-head-right { padding-bottom: 24px; text-align: right; }
        .filter-rail {
          position: sticky; top: var(--nav-h); z-index: 40;
          padding: 14px var(--gx);
          border-top: 1px solid var(--line); border-bottom: 1px solid var(--line);
          background: color-mix(in srgb, var(--bone) 92%, transparent);
          backdrop-filter: blur(12px); -webkit-backdrop-filter: blur(12px);
        }
        .filter-rail__row {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 12px 24px;
          flex-wrap: wrap;
        }
        .filter-rail__cats {
          display: flex;
          gap: 4px;
          overflow-x: auto;
          flex: 1 1 220px;
          min-width: 0;
        }
        .filter-extras {
          display: flex;
          gap: 16px 22px;
          align-items: center;
          flex-wrap: wrap;
          flex: 0 1 auto;
        }
        .filter-extras__rule { width: 1px; height: 16px; background: var(--line); flex-shrink: 0; }
        .filter-sort { position: relative; }
        .filter-sort select {
          appearance: none; -webkit-appearance: none; background: transparent; border: none;
          font-family: var(--sans); font-size: 11px; letter-spacing: 0.12em; text-transform: uppercase;
          font-weight: 500; cursor: pointer; padding-right: 22px;
        }
        .filter-sort__caret {
          position: absolute; right: 4px; top: 50%; transform: translateY(-50%);
          font-family: var(--mono); font-size: 10px; pointer-events: none;
        }
        .filter-pill {
          background: none; border: none; cursor: pointer;
          font-family: var(--sans); font-size: 11px; letter-spacing: 0.12em;
          text-transform: uppercase; font-weight: 500;
          display: flex; gap: 8px; align-items: center;
          line-height: 1.2;
        }
        .filter-pill.active { text-decoration: underline; text-underline-offset: 4px; }
        .listing-filter-panel { display: flex; gap: 4px; padding: 12px 0 4px; overflow-x: auto; }
        .chip-row { scrollbar-width: none; }
        .chip-row::-webkit-scrollbar { display: none; }
        @media (max-width: 960px) {
          .listing-head-right { text-align: left; padding-bottom: 0; }
          .filter-rail__row { flex-direction: column; align-items: stretch; gap: 12px; }
          .filter-rail__cats { flex: 1 1 auto; width: 100%; }
          .filter-extras { width: 100%; }
          .filter-extras__rule { display: none; }
        }
      `}</style>
    </main>
  );
}
