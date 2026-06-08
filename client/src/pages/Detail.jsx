import { useEffect, useMemo, useState } from 'react';
import { Reveal, Footer, ProductPhoto, navigate } from '../components';
import ProductThumbnail from '../components/ProductThumbnail';
import OpenCountdown from '../components/OpenCountdown';
import { fmtPrice } from '../data';
import { useCatalog } from '../context/CatalogContext';
import { useAuth } from '../context/Auth';
import { updateAdminState } from '../admin/store';
import { getPdpMedia } from '../lib/pdpMedia';
import {
  canPurchase,
  getPurchasePhase,
  normalizeSizeStock,
  stockForSize,
} from '../lib/productAvailability';
import { useOpenCountdown } from '../hooks/useOpenCountdown';
import PdpGallery from '../components/pdp/PdpGallery';
import PdpDetailStack from '../components/pdp/PdpDetailStack';
import PdpImage from '../components/pdp/PdpImage';

function pickDefaultSize(sizeStock) {
  const inStock = sizeStock.find((s) => s.quantity > 0);
  if (inStock) return inStock.label;
  return sizeStock[Math.floor(sizeStock.length / 2)]?.label || sizeStock[0]?.label || 'One';
}

export default function Detail({ id }) {
  const { products: PRODUCTS, settings, inventory, getProduct, getProductEditionLabel } = useCatalog();
  const { user } = useAuth();
  const product = getProduct(id) || PRODUCTS.find((p) => p.id === id) || PRODUCTS[0];
  const editionLabel = getProductEditionLabel(product);
  const sizeStock = useMemo(() => normalizeSizeStock(product, inventory), [product, inventory]);
  const [size, setSize] = useState(() => pickDefaultSize(sizeStock));
  const [material, setMaterial] = useState(0);
  const { phase } = useOpenCountdown(product);
  const selectedStock = stockForSize(product, size, inventory);
  const canBuy = canPurchase(product) && selectedStock > 0;

  useEffect(() => {
    setSize(pickDefaultSize(sizeStock));
  }, [product.id, sizeStock]);

  const { hero, details } = getPdpMedia(product);
  const notesImage = details[0] || hero;

  const materials = [
    { swatch: '#c4a472', label: '14k yellow' },
    { swatch: '#d9d6cf', label: 'Sterling silver' },
    { swatch: '#c9b8a8', label: '14k rose' },
    { swatch: '#2a2724', label: 'Oxidised silver' },
  ];

  const placeOrder = (type) => {
    if (!canBuy) return;
    const order = {
      id: `ord-${Date.now()}`,
      ref: `${type === 'reservation' ? 'RSV' : 'BAG'}-${new Date().getFullYear()}-${String(Math.floor(Math.random() * 9000) + 1000)}`,
      customerName: user?.name || 'Guest',
      customerEmail: user?.email || 'guest@example.com',
      productId: product.id,
      productName: product.name,
      size,
      status: 'pending',
      type,
      amount: product.price,
      createdAt: new Date().toISOString(),
      note: materials[material].label,
    };
    updateAdminState((s) => ({ ...s, orders: [order, ...s.orders] }));
    alert(type === 'reservation'
      ? `예약이 접수되었습니다. ${order.ref}`
      : `장바구니에 저장되었습니다. ${order.ref}`);
  };

  const pairs = PRODUCTS.filter(p => p.id !== product.id && p.cat === product.cat).slice(0, 4);
  while (pairs.length < 4) pairs.push(PRODUCTS[(pairs.length + 1) * 2 % PRODUCTS.length]);

  const purchasePhase = getPurchasePhase(product);
  const reserveLabel = purchasePhase === 'pre-ended'
    ? 'Pre-order closed'
    : purchasePhase === 'pre-upcoming' || purchasePhase === 'open-upcoming'
      ? 'Opens soon'
      : product.preOrder
        ? 'Pre-order'
        : 'Place reservation';
  const mobileReserveLabel = reserveLabel === 'Place reservation' ? 'Reserve' : reserveLabel;

  return (
    <main className="page-enter pdp">
      <div className="pdp-crumb">
        <div className="eyebrow pdp-crumb__inner">
          <a style={{ cursor: 'pointer' }} onClick={() => navigate('/shop')}>Shop</a>
          <span className="pdp-crumb__sep">/</span>
          <a style={{ cursor: 'pointer' }} onClick={() => navigate('/shop')}>{product.cat}</a>
          <span className="pdp-crumb__sep">/</span>
          <span style={{ color: 'var(--ink)' }}>{product.name}</span>
        </div>
      </div>

      <section className="pdp-main">
        <PdpGallery product={product} editionLabel={editionLabel} />

        <aside className="pdp-buy">
          <div className="eyebrow" style={{ marginBottom: 18 }}>N° 037 of 240 · {editionLabel || '—'}</div>
          <h1 className="display pdp-buy__title">
            {product.name.split(',').map((part, i, arr) => (
              <span key={i}>
                {i === arr.length - 1 && arr.length > 1
                  ? <span className="display-italic">,{part}</span>
                  : part}
              </span>
            ))}
          </h1>
          <div className="pdp-buy__ref">{product.ref} · {product.mat}</div>

          <p className="pdp-buy__lead">
            A {product.name.toLowerCase()}, cast in {product.mat.toLowerCase()} and finished entirely by hand. The surface carries small irregularities — the visible signature of the maker. Worn alone or stacked.
          </p>

          <div className="pdp-buy__price-row">
            <div className="eyebrow">Price</div>
            <div className="pdp-buy__price">{fmtPrice(product.price)}</div>
          </div>

          {['pre-upcoming', 'pre-active', 'open-upcoming'].includes(phase) ? (
            <OpenCountdown product={product} className="pdp-buy__countdown" />
          ) : null}
          {purchasePhase === 'pre-ended' ? (
            <div className="pdp-buy__badge eyebrow">Pre-order closed</div>
          ) : null}

          <div style={{ marginBottom: 28 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 14 }}>
              <div className="eyebrow">Material</div>
              <div style={{ fontFamily: 'var(--sans)', fontSize: 12 }}>{materials[material].label}</div>
            </div>
            <div style={{ display: 'flex', gap: 14 }}>
              {materials.map((m, i) => (
                <span key={i} className={`swatch ${material === i ? 'active' : ''}`} style={{ background: m.swatch }} onClick={() => setMaterial(i)} />
              ))}
            </div>
          </div>

          <div style={{ marginBottom: 28 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 14 }}>
              <div className="eyebrow">Size</div>
              <a className="eyebrow" style={{ textDecoration: 'underline', textUnderlineOffset: 4, cursor: 'pointer' }}>Find your size →</a>
            </div>
            <div className="size-grid" style={{ gridTemplateColumns: `repeat(${Math.min(sizeStock.length, 7)}, 1fr)` }}>
              {sizeStock.map((row) => {
                const out = row.quantity <= 0;
                return (
                  <button key={row.label} disabled={out} onClick={() => setSize(row.label)} style={{
                    background: size === row.label ? 'var(--ink)' : 'transparent',
                    color: out ? 'var(--pewter)' : size === row.label ? 'var(--bone)' : 'var(--ink)',
                    border: '1px solid ' + (size === row.label ? 'var(--ink)' : 'var(--line)'),
                    fontFamily: 'var(--mono)', fontSize: 12, height: 44,
                    cursor: out ? 'not-allowed' : 'pointer',
                    transition: 'all .25s var(--ease)', opacity: out ? 0.45 : 1,
                  }}>{row.label}{out ? ' — sold out' : ''}</button>
                );
              })}
            </div>
          </div>

          <div className="pdp-buy__engrave">
            <div>
              <div className="eyebrow" style={{ marginBottom: 6 }}>Engraving</div>
              <div style={{ fontSize: 13, color: 'var(--ink-2)' }}>Complimentary, up to 12 characters</div>
            </div>
            <button type="button" className="pdp-buy__engrave-btn">Add →</button>
          </div>

          {settings.reservationEnabled !== false ? (
            <button
              className="btn dark"
              style={{ width: '100%', marginBottom: 12, opacity: canBuy ? 1 : 0.45 }}
              disabled={!canBuy}
              onClick={() => placeOrder('reservation')}
            >
              {reserveLabel} <span className="arr">→</span>
            </button>
          ) : null}
          {settings.bagEnabled ? (
            <button
              className="btn ghost"
              style={{ width: '100%', opacity: canBuy ? 1 : 0.45 }}
              disabled={!canBuy}
              onClick={() => placeOrder('order')}
            >
              Save to bag
            </button>
          ) : null}

          <div className="pdp-buy__trust">
            {[
              { h: 'Made to order',  s: '14 day lead time' },
              { h: 'Lifetime care',  s: 'Free repolishing' },
              { h: 'Worldwide ship.', s: 'EMS, signed' },
              { h: 'Atelier visit',  s: 'By appointment' },
            ].map((x, i) => (
              <div key={i}>
                <div style={{ fontFamily: 'var(--sans)', fontSize: 12, fontWeight: 500, marginBottom: 4 }}>{x.h}</div>
                <div style={{ fontSize: 11, color: 'var(--pewter)' }}>{x.s}</div>
              </div>
            ))}
          </div>
        </aside>
      </section>

      <PdpDetailStack product={product} details={details} />

      <section className="pdp-section">
        <div className="hr-strong" />
        <div className="pdp-strip">
          <div className="pdp-spec-grid">
            {[
              ['Material', product.mat + ', recycled'],
              ['Weight', '4.8 g (US 10)'],
              ['Width', '2.2 mm'],
              ['Profile', 'D-section, half-round'],
              ['Finish', 'Hand-brushed, matte'],
              ['Maker', 'Han, atelier Marcob.'],
              ['Cast', 'Lost-wax, Seoul'],
              ['Stamp', 'Marcob. · 585 · 037'],
              ['Edition', '240 numbered'],
            ].map(([k, v], i) => (
              <Reveal key={i} delay={i * 50}>
                <div className="pdp-spec-item">
                  <div className="eyebrow" style={{ marginBottom: 8 }}>{k}</div>
                  <div className="pdp-spec-value">{v}</div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="pdp-section">
        <div className="hr-strong" />
        <div className="pdp-strip">
          <div className="pdp-notes">
            <Reveal>
              <h3 className="display pdp-notes__title">
                On the hand of the maker.
              </h3>
              <p className="pdp-notes__text">
                Each {product.name} is cast individually, then filed, brushed, and finished by Han at our atelier in Seongsu. The narrow profile sits flush against the finger, gathering a soft patina with wear. We do not polish to a mirror finish — we believe the small marks of process belong on the object.
              </p>
              <p className="pdp-notes__text">
                Returned annually for re-finishing, the {product.name} remains as it was made: handed, quiet, particular.
              </p>
            </Reveal>
            <Reveal delay={120}>
              {notesImage?.url ? (
                <PdpImage image={notesImage} alt={product.name} caption="Atelier" className="pdp-figure--notes" />
              ) : (
                <ProductPhoto tone="warm" kind={product.kind} refLabel="ATELIER 037" topR="HAND-FINISH" botL="HAN · 8 YRS" botR="SEONGSU" ratio="4/5" />
              )}
            </Reveal>
          </div>
        </div>
      </section>

      <section className="pdp-section pdp-section--pairs">
        <div className="hr-strong" />
        <div className="pdp-pairs-wrap">
          <div className="pdp-pairs">
            {pairs.slice(0, 4).map((p, i) => (
              <Reveal key={p.id + i} delay={i * 70}>
                <a className="product-card" onClick={() => navigate(`/shop/${p.idx}`)}>
                  <ProductThumbnail product={p} tone={p.tone} kind={p.kind} ratio="4/5" />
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
        </div>
      </section>

      <Footer />

      <div className="mobile-cta-bar">
        <div>
          <div className="eyebrow" style={{ fontSize: 9, marginBottom: 2 }}>{size} · {materials[material].label}</div>
          <div style={{ fontFamily: 'var(--serif)', fontSize: 18 }}>{fmtPrice(product.price)}</div>
        </div>
        {settings.reservationEnabled !== false ? (
          <button
            className="btn dark"
            style={{ flex: 1, height: 48, opacity: canBuy ? 1 : 0.45 }}
            disabled={!canBuy}
            onClick={() => placeOrder('reservation')}
          >
            {mobileReserveLabel} <span className="arr">→</span>
          </button>
        ) : null}
      </div>
    </main>
  );
}
