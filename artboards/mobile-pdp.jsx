// 05c — Mobile PDP
const MobilePDP = () => (
  <div className="objet-root mobile-frame" style={{ width: 390, height: 2600 }}>
    <div style={{ height: 44, display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0 22px', fontFamily: 'var(--sans)', fontSize: 13, fontWeight: 600 }}>
      <span>9:41</span>
      <span style={{ fontFamily: 'var(--mono)', fontSize: 10, letterSpacing: '0.1em' }}>OBJET.studio</span>
      <span>●●●●</span>
    </div>
    <div style={{ height: 56, display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0 22px', borderBottom: '1px solid var(--line-soft)' }}>
      <button style={{ background: 'none', border: 'none', fontFamily: 'var(--mono)', fontSize: 11, letterSpacing: '0.18em', textTransform: 'uppercase' }}>← Shop</button>
      <div style={{ fontFamily: 'var(--serif)', fontSize: 20, letterSpacing: '0.3em', paddingLeft: '0.3em' }}>OBJET</div>
      <button style={{ background: 'none', border: 'none', fontFamily: 'var(--mono)', fontSize: 11, letterSpacing: '0.18em', textTransform: 'uppercase' }}>♡</button>
    </div>

    {/* Image */}
    <section style={{ padding: 0 }}>
      <ProductPhoto tone="bone" kind="ring" refLabel="N° 037 / 240" topR="ED 04" botL="14K GOLD" botR="" ratio="4/5" />
      {/* Image dots */}
      <div style={{ display: 'flex', justifyContent: 'center', gap: 8, padding: '14px 0' }}>
        {[0,1,2,3].map(i=>(
          <span key={i} style={{ width: i === 0 ? 22 : 6, height: 6, borderRadius: 3, background: i === 0 ? 'var(--ink)' : 'var(--line)' }} />
        ))}
      </div>
    </section>

    {/* Title */}
    <section style={{ padding: '8px 22px 0' }}>
      <div className="eyebrow" style={{ marginBottom: 16 }}>N° 037 of 240 · Edition 04</div>
      <h1 className="display" style={{ fontSize: 48, lineHeight: 0.95, marginBottom: 10 }}>
        Halo, <span className="display-italic">narrow</span>
      </h1>
      <div style={{ fontFamily: 'var(--mono)', fontSize: 11, color: 'var(--pewter)', letterSpacing: '0.08em', marginBottom: 24 }}>OBJ-R-014 · Solid 14k</div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', borderTop: '1px solid var(--line)', borderBottom: '1px solid var(--line)', padding: '18px 0', marginBottom: 28 }}>
        <div className="eyebrow">Price</div>
        <div style={{ fontFamily: 'var(--serif)', fontSize: 28 }}>₩ 1,240,000</div>
      </div>

      <p style={{ fontSize: 14, lineHeight: 1.7, color: 'var(--ink-2)', marginBottom: 32 }}>
        A narrow band, cast in solid gold and finished entirely by hand. Worn alone or stacked.
      </p>

      {/* Material */}
      <div style={{ marginBottom: 24 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 12 }}>
          <div className="eyebrow">Material</div>
          <div style={{ fontSize: 12 }}>14k yellow</div>
        </div>
        <div style={{ display: 'flex', gap: 14 }}>
          <span className="swatch active" style={{ background: '#c4a472' }}></span>
          <span className="swatch" style={{ background: '#d9d6cf' }}></span>
          <span className="swatch" style={{ background: '#c9b8a8' }}></span>
          <span className="swatch" style={{ background: '#2a2724' }}></span>
        </div>
      </div>

      {/* Size */}
      <div style={{ marginBottom: 28 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 12 }}>
          <div className="eyebrow">Size</div>
          <a className="eyebrow" style={{ textDecoration: 'underline', textUnderlineOffset: 4 }}>Find size →</a>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 6 }}>
          {['8','9','10','11','12','13','14'].map((s,i)=>(
            <button key={i} style={{
              background: i === 2 ? 'var(--ink)' : 'transparent',
              color: i === 2 ? 'var(--bone)' : 'var(--ink)',
              border: '1px solid ' + (i === 2 ? 'var(--ink)' : 'var(--line)'),
              fontFamily: 'var(--mono)', fontSize: 12, height: 40, cursor: 'pointer',
              opacity: i === 6 ? 0.35 : 1,
            }}>{s}</button>
          ))}
        </div>
      </div>

      {/* Engraving */}
      <div style={{ marginBottom: 28, padding: '16px 18px', border: '1px solid var(--line)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <div className="eyebrow" style={{ marginBottom: 4 }}>Engraving</div>
          <div style={{ fontSize: 12, color: 'var(--ink-2)' }}>Complimentary, 12 chars</div>
        </div>
        <button style={{ background: 'none', border: '1px solid var(--ink)', padding: '6px 12px', fontFamily: 'var(--mono)', fontSize: 10, letterSpacing: '0.14em', textTransform: 'uppercase' }}>Add →</button>
      </div>
    </section>

    {/* Specs */}
    <section style={{ padding: '40px 22px 0' }}>
      <div className="hr-strong" style={{ marginBottom: 36 }} />
      <SectionIndex num="01" label="Specifications" />
      <div style={{ marginTop: 28 }}>
        {[
          ['Material', '14k solid gold'],
          ['Weight', '4.8 g (US 10)'],
          ['Width', '2.2 mm'],
          ['Finish', 'Hand-brushed, matte'],
          ['Maker', 'Han, atelier OBJET'],
          ['Edition', '240 numbered'],
        ].map(([k,v],i)=>(
          <div key={i} style={{ display: 'flex', justifyContent: 'space-between', padding: '18px 0', borderBottom: '1px solid var(--line-soft)' }}>
            <div className="eyebrow">{k}</div>
            <div style={{ fontFamily: 'var(--serif)', fontSize: 17 }}>{v}</div>
          </div>
        ))}
      </div>
    </section>

    {/* Field notes */}
    <section style={{ padding: '60px 22px 0' }}>
      <SectionIndex num="02" label="Field notes" />
      <h3 className="display" style={{ fontSize: 32, lineHeight: 1.05, margin: '24px 0 18px' }}>
        On the hand of the <span className="display-italic">maker.</span>
      </h3>
      <p style={{ fontSize: 14, lineHeight: 1.7, color: 'var(--ink-2)' }}>
        Each Halo is cast individually, then filed, brushed, and finished by Han. The narrow profile sits flush against the finger, gathering a soft patina with wear.
      </p>
    </section>

    {/* Pairs well */}
    <section style={{ padding: '60px 22px 140px' }}>
      <SectionIndex num="03" label="Pairs well" />
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginTop: 28 }}>
        {[
          { name: 'Vellum signet', ref: 'R-019', price: '1,520,000', tone: 'bone', kind: 'ring' },
          { name: 'Bone, broad', ref: 'R-022', price: '980,000', tone: 'warm', kind: 'ring' },
        ].map((p,i)=>(
          <div key={i}>
            <ProductPhoto tone={p.tone} kind={p.kind} refLabel={p.ref} topR="" botL="" botR="" ratio="4/5" />
            <div style={{ marginTop: 10 }}>
              <div className="name" style={{ fontFamily: 'var(--serif)', fontSize: 15 }}>{p.name}</div>
              <div className="price" style={{ fontSize: 11, marginTop: 4 }}>₩ {p.price}</div>
            </div>
          </div>
        ))}
      </div>
    </section>

    {/* Sticky bottom CTA */}
    <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, background: 'rgba(243,239,231,0.96)', backdropFilter: 'blur(20px)', borderTop: '1px solid var(--line)', padding: '14px 22px 28px', display: 'flex', gap: 12, alignItems: 'center' }}>
      <div>
        <div className="eyebrow" style={{ fontSize: 9, marginBottom: 2 }}>US 10 · 14k yellow</div>
        <div style={{ fontFamily: 'var(--serif)', fontSize: 18 }}>₩ 1,240,000</div>
      </div>
      <button className="btn dark" style={{ flex: 1, height: 48 }}>Reserve <span className="arr">→</span></button>
    </div>
  </div>
);
window.MobilePDP = MobilePDP;
