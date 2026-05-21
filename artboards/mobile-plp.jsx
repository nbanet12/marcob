// 05b — Mobile PLP
const MobilePLP = () => {
  const products = [
    { name: 'Halo, narrow', ref: 'OBJ-R-014', price: '1,240,000', tone: 'bone', kind: 'ring', new: true },
    { name: 'Drop, oblong', ref: 'OBJ-E-002', price: '480,000', tone: 'ink', kind: 'earring' },
    { name: 'Anchor chain', ref: 'OBJ-N-008', price: '2,180,000', tone: 'stone', kind: 'chain' },
    { name: 'Vessel cuff', ref: 'OBJ-B-021', price: '690,000', tone: 'warm', kind: 'cuff', new: true },
    { name: 'Talisman, small', ref: 'OBJ-P-006', price: '1,840,000', tone: 'blush', kind: 'pendant' },
    { name: 'Vellum signet', ref: 'OBJ-R-019', price: '1,520,000', tone: 'bone', kind: 'ring' },
    { name: 'Comma stud', ref: 'OBJ-E-011', price: '320,000', tone: 'stone', kind: 'earring' },
    { name: 'Bone, broad', ref: 'OBJ-R-022', price: '980,000', tone: 'warm', kind: 'ring' },
  ];
  return (
    <div className="objet-root mobile-frame" style={{ width: 390, height: 2200 }}>
      <div style={{ height: 44, display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0 22px', fontFamily: 'var(--sans)', fontSize: 13, fontWeight: 600 }}>
        <span>9:41</span>
        <span style={{ fontFamily: 'var(--mono)', fontSize: 10, letterSpacing: '0.1em' }}>OBJET.studio</span>
        <span>●●●●</span>
      </div>
      <div style={{ height: 56, display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0 22px', borderBottom: '1px solid var(--line-soft)' }}>
        <button style={{ background: 'none', border: 'none', fontFamily: 'var(--mono)', fontSize: 11, letterSpacing: '0.18em', textTransform: 'uppercase' }}>← Back</button>
        <div style={{ fontFamily: 'var(--serif)', fontSize: 20, letterSpacing: '0.3em', paddingLeft: '0.3em' }}>OBJET</div>
        <button style={{ background: 'none', border: 'none', fontFamily: 'var(--mono)', fontSize: 11, letterSpacing: '0.18em', textTransform: 'uppercase' }}>Search</button>
      </div>

      {/* Header */}
      <section style={{ padding: '40px 22px 24px' }}>
        <div className="eyebrow" style={{ marginBottom: 18 }}>Shop / All pieces</div>
        <h1 className="display" style={{ fontSize: 56, lineHeight: 0.9, letterSpacing: '-0.02em' }}>
          The <span className="display-italic">collection,</span><br/>in full.
        </h1>
      </section>

      {/* Filter chips — horizontal scroll */}
      <div style={{ padding: '20px 22px', borderTop: '1px solid var(--line)', borderBottom: '1px solid var(--line)', position: 'sticky', top: 0, background: 'rgba(243,239,231,0.95)', backdropFilter: 'blur(12px)', zIndex: 30 }}>
        <div style={{ display: 'flex', gap: 6, overflowX: 'auto' }}>
          {['All · 50', 'Rings', 'Necklaces', 'Earrings', 'Bracelets', 'Objects'].map((c,i)=>(
            <button key={i} style={{
              background: i === 0 ? 'var(--ink)' : 'transparent',
              color: i === 0 ? 'var(--bone)' : 'var(--ink)',
              border: '1px solid ' + (i === 0 ? 'var(--ink)' : 'var(--line)'),
              fontFamily: 'var(--sans)', fontSize: 11, letterSpacing: '0.1em',
              textTransform: 'uppercase', padding: '8px 14px', borderRadius: 999, fontWeight: 500, whiteSpace: 'nowrap', flexShrink: 0
            }}>{c}</button>
          ))}
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 14, fontFamily: 'var(--mono)', fontSize: 10, letterSpacing: '0.14em', textTransform: 'uppercase', color: 'var(--pewter)' }}>
          <span>+ Material  +  Price  +  Edition</span>
          <span>Sort ↓</span>
        </div>
      </div>

      {/* 2-col asymmetric grid */}
      <section style={{ padding: '32px 22px 60px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}>
          {products.map((p,i)=>(
            <div key={i} className="product-card" style={{ marginTop: i % 2 === 1 ? 32 : 0 }}>
              <div style={{ position: 'relative' }}>
                <ProductPhoto tone={p.tone} kind={p.kind} refLabel={p.ref.split('-').pop()} topR="" botL={p.new ? 'NEW' : ''} botR="" ratio={i % 3 === 0 ? '3/4' : '4/5'} />
                {p.new && (
                  <div style={{ position: 'absolute', top: 10, right: 10, fontFamily: 'var(--mono)', fontSize: 8, letterSpacing: '0.18em', background: 'var(--ink)', color: 'var(--bone)', padding: '3px 7px', textTransform: 'uppercase' }}>ED 04</div>
                )}
              </div>
              <div className="product-info" style={{ flexDirection: 'column', alignItems: 'flex-start', gap: 4 }}>
                <div className="name" style={{ fontSize: 16 }}>{p.name}</div>
                <div className="price" style={{ fontSize: 11 }}>₩ {p.price}</div>
              </div>
            </div>
          ))}
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14, marginTop: 60 }}>
          <div className="eyebrow">Showing 8 of 50</div>
          <button className="btn ghost" style={{ width: '100%' }}>Reveal more <span className="arr">↓</span></button>
        </div>
      </section>
    </div>
  );
};
window.MobilePLP = MobilePLP;
