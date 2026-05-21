// 02 — Product Listing Page (PLP)
// Editorial filter rail + asymmetric varying-height grid.

const ListingArtboard = () => {
  const products = [
    { name: 'Halo, narrow', ref: 'OBJ-R-014', price: '1,240,000', tone: 'bone', kind: 'ring', cat: 'Ring', new: true },
    { name: 'Drop, oblong', ref: 'OBJ-E-002', price: '480,000', tone: 'ink', kind: 'earring', cat: 'Earring' },
    { name: 'Anchor chain', ref: 'OBJ-N-008', price: '2,180,000', tone: 'stone', kind: 'chain', cat: 'Necklace' },
    { name: 'Vessel cuff', ref: 'OBJ-B-021', price: '690,000', tone: 'warm', kind: 'cuff', cat: 'Bracelet', new: true },
    { name: 'Talisman, small', ref: 'OBJ-P-006', price: '1,840,000', tone: 'blush', kind: 'pendant', cat: 'Necklace' },
    { name: 'Vellum signet', ref: 'OBJ-R-019', price: '1,520,000', tone: 'bone', kind: 'ring', cat: 'Ring' },
    { name: 'Hour, II', ref: 'OBJ-O-003', price: '3,250,000', tone: 'ash', kind: 'bag', cat: 'Object' },
    { name: 'Comma stud', ref: 'OBJ-E-011', price: '320,000', tone: 'stone', kind: 'earring', cat: 'Earring' },
    { name: 'Bone, broad', ref: 'OBJ-R-022', price: '980,000', tone: 'warm', kind: 'ring', cat: 'Ring' },
    { name: 'Marin, mid', ref: 'OBJ-N-015', price: '1,680,000', tone: 'ink', kind: 'chain', cat: 'Necklace' },
    { name: 'Vessel, wide', ref: 'OBJ-B-024', price: '880,000', tone: 'blush', kind: 'cuff', cat: 'Bracelet' },
    { name: 'Iris pendant', ref: 'OBJ-P-009', price: '1,140,000', tone: 'bone', kind: 'pendant', cat: 'Necklace' },
  ];

  // Asymmetric heights for editorial rhythm
  const heights = ['4/5', '3/4', '4/5', '3/4', '4/5', '4/5', '3/4', '1/1', '4/5', '3/4', '4/5', '3/4'];

  return (
    <div className="objet-root" style={{ width: 1440, height: 3600 }}>
      <ObjetNav solid />

      {/* Editorial header */}
      <section style={{ padding: '160px 64px 60px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
          <div>
            <div className="eyebrow" style={{ marginBottom: 28 }}>Shop / All pieces</div>
            <h1 className="display" style={{ fontSize: 132, lineHeight: 0.9, letterSpacing: '-0.025em' }}>
              The <span className="display-italic">collection,</span><br/>in full.
            </h1>
          </div>
          <div style={{ paddingBottom: 24, textAlign: 'right' }}>
            <div className="eyebrow" style={{ marginBottom: 8 }}>50 pieces shown</div>
            <div style={{ fontFamily: 'var(--mono)', fontSize: 11, color: 'var(--pewter)' }}>↻ Updated 14 May 2026</div>
          </div>
        </div>
      </section>

      {/* Filter rail — horizontal, editorial */}
      <section style={{ position: 'sticky', top: 72, padding: '0 64px 0', borderTop: '1px solid var(--line)', borderBottom: '1px solid var(--line)', background: 'rgba(243,239,231,0.92)', backdropFilter: 'blur(12px)', zIndex: 40 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', height: 72 }}>
          <div style={{ display: 'flex', gap: 4 }}>
            {['All', 'Rings', 'Necklaces', 'Earrings', 'Bracelets', 'Objects'].map((c,i) => (
              <button key={i} style={{
                background: i === 0 ? 'var(--ink)' : 'transparent',
                color: i === 0 ? 'var(--bone)' : 'var(--ink)',
                border: '1px solid ' + (i === 0 ? 'var(--ink)' : 'var(--line)'),
                fontFamily: 'var(--sans)', fontSize: 11, letterSpacing: '0.12em',
                textTransform: 'uppercase', padding: '10px 18px', cursor: 'pointer',
                borderRadius: 999, fontWeight: 500
              }}>{c}</button>
            ))}
          </div>
          <div style={{ display: 'flex', gap: 28, alignItems: 'center' }}>
            <button style={{ background: 'none', border: 'none', cursor: 'pointer', display: 'flex', gap: 8, alignItems: 'center', fontFamily: 'var(--sans)', fontSize: 11, letterSpacing: '0.12em', textTransform: 'uppercase', fontWeight: 500 }}>
              <span style={{ fontFamily: 'var(--mono)' }}>+</span> Material
            </button>
            <button style={{ background: 'none', border: 'none', cursor: 'pointer', display: 'flex', gap: 8, alignItems: 'center', fontFamily: 'var(--sans)', fontSize: 11, letterSpacing: '0.12em', textTransform: 'uppercase', fontWeight: 500 }}>
              <span style={{ fontFamily: 'var(--mono)' }}>+</span> Price
            </button>
            <button style={{ background: 'none', border: 'none', cursor: 'pointer', display: 'flex', gap: 8, alignItems: 'center', fontFamily: 'var(--sans)', fontSize: 11, letterSpacing: '0.12em', textTransform: 'uppercase', fontWeight: 500 }}>
              <span style={{ fontFamily: 'var(--mono)' }}>+</span> Edition
            </button>
            <div className="vline" style={{ height: 20 }} />
            <button style={{ background: 'none', border: 'none', cursor: 'pointer', fontFamily: 'var(--sans)', fontSize: 11, letterSpacing: '0.12em', textTransform: 'uppercase', fontWeight: 500 }}>
              Sort — Newest <span style={{ fontFamily: 'var(--mono)' }}>↓</span>
            </button>
          </div>
        </div>
      </section>

      {/* Asymmetric grid — 3 col but each item has its own aspect ratio for rhythm */}
      <section style={{ padding: '60px 64px 0' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 'clamp(32px, 4vw, 64px)', gridAutoRows: 'min-content' }}>
          {products.map((p, i) => (
            <div key={i} className="product-card" style={{ marginTop: i % 3 === 1 ? 64 : i % 3 === 2 ? 0 : 0 }}>
              <div style={{ position: 'relative' }}>
                <ProductPhoto tone={p.tone} kind={p.kind} refLabel={p.ref.split('-').pop()} topR={p.cat.toUpperCase()} botL={p.new ? 'NEW' : ''} botR="" ratio={heights[i]} />
                {p.new && (
                  <div style={{ position: 'absolute', top: 16, right: 16, fontFamily: 'var(--mono)', fontSize: 9, letterSpacing: '0.2em', background: 'var(--ink)', color: 'var(--bone)', padding: '5px 10px', textTransform: 'uppercase' }}>Edition 04</div>
                )}
              </div>
              <div className="product-info">
                <div>
                  <div className="name">{p.name}</div>
                  <div className="ref">{p.ref}</div>
                </div>
                <div className="price">₩ {p.price}</div>
              </div>
            </div>
          ))}
        </div>

        {/* Load more */}
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 18, marginTop: 120, marginBottom: 80 }}>
          <div className="eyebrow">Showing 12 of 50</div>
          <div style={{ width: 240, height: 1, background: 'var(--line)', position: 'relative' }}>
            <div style={{ position: 'absolute', left: 0, top: 0, height: 1, width: '24%', background: 'var(--ink)' }} />
          </div>
          <button className="btn ghost" style={{ marginTop: 16 }}>Reveal more <span className="arr">↓</span></button>
        </div>
      </section>
    </div>
  );
};

window.ListingArtboard = ListingArtboard;
