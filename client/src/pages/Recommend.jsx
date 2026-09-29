import { useEffect, useMemo, useState } from 'react';
import { Reveal, Footer, Link } from '../components';
import ProductThumbnail from '../components/ProductThumbnail';
import { fmtPrice } from '../data';
import { useCatalog } from '../context/CatalogContext';
import { apiFetchPlacements } from '../api/commerceApi';
import { shopProductPath } from '../lib/productRoutes';

export default function Recommend() {
  const { collections, products, getCollectionProducts, getProduct } = useCatalog();
  const [placementIds, setPlacementIds] = useState([]);

  useEffect(() => {
    let cancelled = false;
    apiFetchPlacements('RECOMMEND')
      .then((rows) => {
        if (cancelled) return;
        const sorted = [...(rows || [])].sort((a, b) => (a.sortOrder || 0) - (b.sortOrder || 0));
        setPlacementIds(sorted.map((r) => r.productId).filter(Boolean));
      })
      .catch(() => {
        if (!cancelled) setPlacementIds([]);
      });
    return () => { cancelled = true; };
  }, []);

  const items = useMemo(() => {
    const seen = new Set();
    const out = [];
    const push = (p) => {
      if (!p) return;
      const key = p.id ?? p.idx;
      if (seen.has(key)) return;
      seen.add(key);
      out.push(p);
    };
    placementIds.forEach((id) => push(getProduct(id) || products.find((p) => p.id === id)));
    collections.forEach((c) => {
      getCollectionProducts(c).forEach(push);
    });
    if (!out.length) return products.slice(0, 12);
    return out;
  }, [collections, products, getCollectionProducts, getProduct, placementIds]);

  return (
    <main className="page-enter">
      <section style={{ padding: 'calc(var(--nav-h) + 80px) var(--gx) 60px' }}>
        <Reveal>
          <div className="eyebrow" style={{ marginBottom: 28 }}>Curated / All editions</div>
          <h1 className="display" style={{ fontSize: 'clamp(48px, 9vw, 96px)', lineHeight: 0.92, letterSpacing: '-0.025em' }}>
            <span className="display-italic">Recommend.</span>
          </h1>
          <p style={{ fontSize: 14, color: 'var(--ink-2)', marginTop: 20, maxWidth: 480 }}>
            Chosen from every edition — objects worth keeping in view.
          </p>
        </Reveal>
      </section>

      <section style={{ padding: '20px var(--gx) 100px' }}>
        <div className="listing-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(var(--shop-cols, 3), 1fr)', gap: 'clamp(20px, 2.4vw, 40px)' }}>
          {items.map((p, i) => (
            <Reveal key={p.id ?? p.idx} delay={Math.min((i % 4) * 60, 300)}>
              <Link className="product-card" to={shopProductPath(p)}>
                <ProductThumbnail product={p} ratio="4/5" refLabel={p.ref?.split('-').pop()} topR={p.cat?.toUpperCase()} />
                <div className="product-info">
                  <div>
                    <div className="name">{p.name}</div>
                    <div className="ref">{p.ref}</div>
                  </div>
                  <div className="price">{fmtPrice(p.price)}</div>
                </div>
              </Link>
            </Reveal>
          ))}
          {!items.length ? (
            <p className="eyebrow" style={{ gridColumn: '1 / -1' }}>Pieces are being prepared.</p>
          ) : null}
        </div>
      </section>

      <Footer />

      <style>{`
        @media (max-width: 900px) {
          .listing-grid { grid-template-columns: 1fr 1fr !important; gap: 22px !important; }
        }
      `}</style>
    </main>
  );
}
