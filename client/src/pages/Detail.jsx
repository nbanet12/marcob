import { useState } from 'react';
import { Reveal, Footer, ProductPhoto, SectionIndex, navigate } from '../components';
import { PRODUCTS, fmtPrice } from '../data';

export default function Detail({ id }) {
  const product = PRODUCTS.find(p => p.id === id) || PRODUCTS[0];
  const [size, setSize] = useState(product.sizes[Math.floor(product.sizes.length / 2)] || product.sizes[0]);
  const [material, setMaterial] = useState(0);

  const materials = [
    { swatch: '#c4a472', label: '14k yellow' },
    { swatch: '#d9d6cf', label: 'Sterling silver' },
    { swatch: '#c9b8a8', label: '14k rose' },
    { swatch: '#2a2724', label: 'Oxidised silver' },
  ];

  const pairs = PRODUCTS.filter(p => p.id !== product.id && p.cat === product.cat).slice(0, 4);
  while (pairs.length < 4) pairs.push(PRODUCTS[(pairs.length + 1) * 2 % PRODUCTS.length]);

  return (
    <main className="page-enter pdp">
      {/* Breadcrumb */}
      <div style={{ padding: 'calc(var(--nav-h) + 28px) var(--gx) 0' }}>
        <div className="eyebrow" style={{ display: 'flex', gap: 14, alignItems: 'center', flexWrap: 'wrap' }}>
          <a style={{ cursor: 'pointer' }} onClick={() => navigate('/shop')}>Shop</a>
          <span style={{ opacity: 0.4 }}>/</span>
          <a style={{ cursor: 'pointer' }} onClick={() => navigate('/shop')}>{product.cat}</a>
          <span style={{ opacity: 0.4 }}>/</span>
          <span style={{ color: 'var(--ink)' }}>{product.name}</span>
        </div>
      </div>

      {/* Main */}
      <section className="pdp-main" style={{ padding: '40px var(--gx) 0' }}>
        {/* LEFT — image stack */}
        <div className="pdp-gallery">
          <ProductPhoto tone={product.tone} kind={product.kind} refLabel={`N° 037 / 240`} topR={product.edition.toUpperCase()} botL={product.mat.toUpperCase()} ratio="4/5" />
          <div className="pdp-gallery-row">
            <ProductPhoto tone={product.tone === 'ink' ? 'warm' : 'warm'} kind={product.kind} refLabel="VIEW 02" botL="DETAIL" ratio="1/1" />
            <ProductPhoto tone="ink" kind={product.kind} refLabel="VIEW 03" botL="WORN" ratio="1/1" />
          </div>
          <ProductPhoto tone="stone" kind={product.kind} refLabel="VIEW 04" botL="SCALE" botR="REF 16.5 MM" ratio="16/9" />
        </div>

        {/* RIGHT — sticky buying panel */}
        <aside className="pdp-buy">
          <div className="eyebrow" style={{ marginBottom: 18 }}>N° 037 of 240 · {product.edition}</div>
          <h1 className="display" style={{ fontSize: 'clamp(40px, 5vw, 60px)', lineHeight: 0.95, marginBottom: 14 }}>
            {product.name.split(',').map((part, i, arr) => (
              <span key={i}>
                {i === arr.length - 1 && arr.length > 1
                  ? <span className="display-italic">,{part}</span>
                  : part}
              </span>
            ))}
          </h1>
          <div style={{ fontFamily: 'var(--mono)', fontSize: 12, color: 'var(--pewter)', letterSpacing: '0.08em', marginBottom: 28 }}>{product.ref} · {product.mat}</div>

          <p style={{ fontSize: 14, lineHeight: 1.7, color: 'var(--ink-2)', marginBottom: 36 }}>
            A {product.name.toLowerCase()}, cast in {product.mat.toLowerCase()} and finished entirely by hand. The surface carries small irregularities — the visible signature of the maker. Worn alone or stacked.
          </p>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', borderTop: '1px solid var(--line)', paddingTop: 24, marginBottom: 32 }}>
            <div className="eyebrow">Price</div>
            <div style={{ fontFamily: 'var(--serif)', fontSize: 'clamp(28px, 3vw, 36px)', fontWeight: 300 }}>{fmtPrice(product.price)}</div>
          </div>

          {/* Material */}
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

          {/* Size */}
          <div style={{ marginBottom: 28 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 14 }}>
              <div className="eyebrow">Size</div>
              <a className="eyebrow" style={{ textDecoration: 'underline', textUnderlineOffset: 4, cursor: 'pointer' }}>Find your size →</a>
            </div>
            <div className="size-grid" style={{ gridTemplateColumns: `repeat(${Math.min(product.sizes.length, 7)}, 1fr)` }}>
              {product.sizes.map((s, i) => (
                <button key={s} onClick={() => setSize(s)} style={{
                  background: size === s ? 'var(--ink)' : 'transparent',
                  color: size === s ? 'var(--bone)' : 'var(--ink)',
                  border: '1px solid ' + (size === s ? 'var(--ink)' : 'var(--line)'),
                  fontFamily: 'var(--mono)', fontSize: 12, height: 44, cursor: 'pointer',
                  transition: 'all .25s var(--ease)',
                }}>{s}</button>
              ))}
            </div>
          </div>

          {/* Engraving */}
          <div style={{ marginBottom: 32, padding: '20px 22px', border: '1px solid var(--line)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 16 }}>
            <div>
              <div className="eyebrow" style={{ marginBottom: 6 }}>Engraving</div>
              <div style={{ fontSize: 13, color: 'var(--ink-2)' }}>Complimentary, up to 12 characters</div>
            </div>
            <button style={{ background: 'none', border: '1px solid var(--ink)', padding: '8px 14px', fontFamily: 'var(--mono)', fontSize: 11, letterSpacing: '0.16em', textTransform: 'uppercase', cursor: 'pointer' }}>Add →</button>
          </div>

          <button className="btn dark" style={{ width: '100%', marginBottom: 12 }} onClick={() => alert(`Reserved: ${product.name}, size ${size}, ${materials[material].label} (demo)`)}>
            Place reservation <span className="arr">→</span>
          </button>
          <button className="btn ghost" style={{ width: '100%' }} onClick={() => alert('Saved (demo)')}>Save to bag</button>

          {/* Trust strip */}
          <div style={{ marginTop: 36, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 18, paddingTop: 28, borderTop: '1px solid var(--line)' }}>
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

      {/* Specifications */}
      <section style={{ marginTop: 'clamp(120px, 14vw, 200px)', padding: '0 var(--gx)' }}>
        <div className="hr-strong" />
        <div className="pdp-strip" style={{ padding: 'clamp(60px, 8vw, 80px) 0' }}>
          <Reveal><SectionIndex num="01" label="Specifications" /></Reveal>
          <div className="pdp-spec-grid">
            {[
              ['Material', product.mat + ', recycled'],
              ['Weight', '4.8 g (US 10)'],
              ['Width', '2.2 mm'],
              ['Profile', 'D-section, half-round'],
              ['Finish', 'Hand-brushed, matte'],
              ['Maker', 'Han, atelier OBJET'],
              ['Cast', 'Lost-wax, Seoul'],
              ['Stamp', 'OBJET · 585 · 037'],
              ['Edition', '240 numbered'],
            ].map(([k, v], i) => (
              <Reveal key={i} delay={i * 50}>
                <div style={{ borderTop: '1px solid var(--line-soft)', paddingTop: 20 }}>
                  <div className="eyebrow" style={{ marginBottom: 8 }}>{k}</div>
                  <div style={{ fontFamily: 'var(--serif)', fontSize: 'clamp(18px, 1.8vw, 22px)', lineHeight: 1.2 }}>{v}</div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Field notes */}
      <section style={{ padding: '0 var(--gx)' }}>
        <div className="hr-strong" />
        <div className="pdp-strip" style={{ padding: 'clamp(60px, 8vw, 80px) 0' }}>
          <Reveal><SectionIndex num="02" label="Field notes" /></Reveal>
          <div className="pdp-notes">
            <Reveal>
              <h3 className="display" style={{ fontSize: 'clamp(28px, 4vw, 44px)', lineHeight: 1, marginBottom: 28 }}>
                On the hand of the maker.
              </h3>
              <p style={{ fontSize: 14, lineHeight: 1.75, color: 'var(--ink-2)' }}>
                Each {product.name} is cast individually, then filed, brushed, and finished by Han at our atelier in Seongsu. The narrow profile sits flush against the finger, gathering a soft patina with wear. We do not polish to a mirror finish — we believe the small marks of process belong on the object.
              </p>
              <p style={{ fontSize: 14, lineHeight: 1.75, color: 'var(--ink-2)', marginTop: 18 }}>
                Returned annually for re-finishing, the {product.name} remains as it was made: handed, quiet, particular.
              </p>
            </Reveal>
            <Reveal delay={120}>
              <ProductPhoto tone="warm" kind={product.kind} refLabel="ATELIER 037" topR="HAND-FINISH" botL="HAN · 8 YRS" botR="SEONGSU" ratio="4/5" />
            </Reveal>
          </div>
        </div>
      </section>

      {/* Pairs well */}
      <section style={{ padding: '0 var(--gx)' }}>
        <div className="hr-strong" />
        <div style={{ padding: 'clamp(60px, 8vw, 80px) 0 120px' }}>
          <div style={{ marginBottom: 60 }}><Reveal><SectionIndex num="03" label="Pairs well" /></Reveal></div>
          <div className="pdp-pairs">
            {pairs.slice(0, 4).map((p, i) => (
              <Reveal key={p.id + i} delay={i * 70}>
                <a className="product-card" onClick={() => navigate(`/shop/${p.id}`)}>
                  <ProductPhoto tone={p.tone} kind={p.kind} refLabel={p.ref.split('-').pop()} ratio="4/5" />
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

      {/* Mobile sticky CTA */}
      <div className="mobile-cta-bar">
        <div>
          <div className="eyebrow" style={{ fontSize: 9, marginBottom: 2 }}>{size} · {materials[material].label}</div>
          <div style={{ fontFamily: 'var(--serif)', fontSize: 18 }}>{fmtPrice(product.price)}</div>
        </div>
        <button className="btn dark" style={{ flex: 1, height: 48 }} onClick={() => alert(`Reserved: ${product.name} (demo)`)}>
          Reserve <span className="arr">→</span>
        </button>
      </div>

      <style>{`
        .pdp-main { display: grid; grid-template-columns: 1fr 460px; gap: clamp(40px, 6vw, 80px); align-items: start; }
        .pdp-gallery { display: flex; flex-direction: column; gap: 16px; }
        .pdp-gallery-row { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
        .pdp-buy { position: sticky; top: calc(var(--nav-h) + 28px); display: flex; flex-direction: column; }
        .pdp-strip { display: grid; grid-template-columns: 280px 1fr; gap: clamp(40px, 6vw, 80px); align-items: start; }
        .pdp-spec-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: clamp(28px, 4vw, 64px); }
        .pdp-notes { display: grid; grid-template-columns: 1fr 1fr; gap: clamp(40px, 5vw, 64px); align-items: start; }
        .pdp-pairs { display: grid; grid-template-columns: repeat(4, 1fr); gap: clamp(20px, 3vw, 32px); }
        .size-grid { display: grid; gap: 6px; }

        @media (max-width: 900px) {
          .pdp-main { grid-template-columns: 1fr; }
          .pdp-buy { position: static; padding-bottom: 80px; }
          .pdp-strip { grid-template-columns: 1fr; }
          .pdp-spec-grid { grid-template-columns: 1fr 1fr; gap: 24px; }
          .pdp-notes { grid-template-columns: 1fr; }
          .pdp-pairs { grid-template-columns: 1fr 1fr; gap: 20px; }
          .pdp { padding-bottom: 90px; }
        }
      `}</style>
    </main>
  );
}
