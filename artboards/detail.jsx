// 03 — Product Detail Page (PDP)
// Sticky image rail, refined buying panel, sculpted detail sections.

const DetailArtboard = () => (
  <div className="objet-root" style={{ width: 1440, height: 4200 }}>
    <ObjetNav solid />

    {/* Breadcrumb */}
    <div style={{ padding: '96px 64px 0' }}>
      <div className="eyebrow" style={{ display: 'flex', gap: 14, alignItems: 'center' }}>
        <span>Shop</span><span style={{ opacity: 0.4 }}>/</span><span>Rings</span><span style={{ opacity: 0.4 }}>/</span><span style={{ color: 'var(--ink)' }}>Halo, narrow</span>
      </div>
    </div>

    {/* Main split — image gallery left, buying panel right */}
    <section style={{ padding: '40px 64px 0', display: 'grid', gridTemplateColumns: '1fr 460px', gap: 80, alignItems: 'start' }}>

      {/* LEFT — image stack */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        <div style={{ position: 'relative' }}>
          <ProductPhoto tone="bone" kind="ring" refLabel="N° 037 / 240" topR="EDITION 04" botL="14K SOLID GOLD" botR="" ratio="4/5" />
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
          <ProductPhoto tone="warm" kind="ring" refLabel="VIEW 02" topR="" botL="DETAIL" botR="" ratio="1/1" />
          <ProductPhoto tone="ink" kind="ring" refLabel="VIEW 03" topR="" botL="WORN" botR="" ratio="1/1" />
        </div>
        <ProductPhoto tone="stone" kind="ring" refLabel="VIEW 04" topR="" botL="SCALE" botR="REF 16.5 MM" ratio="16/9" />
      </div>

      {/* RIGHT — sticky buying panel */}
      <div style={{ position: 'sticky', top: 100, display: 'flex', flexDirection: 'column' }}>
        <div className="eyebrow" style={{ marginBottom: 18 }}>N° 037 of 240 · Edition 04</div>
        <h1 className="display" style={{ fontSize: 60, lineHeight: 0.95, marginBottom: 14 }}>
          Halo, <span className="display-italic">narrow</span>
        </h1>
        <div style={{ fontFamily: 'var(--mono)', fontSize: 12, color: 'var(--pewter)', letterSpacing: '0.08em', marginBottom: 28 }}>OBJ-R-014 · Solid 14k yellow gold</div>

        <p style={{ fontSize: 14, lineHeight: 1.7, color: 'var(--ink-2)', marginBottom: 36 }}>
          A narrow band, cast in solid gold and finished entirely by hand. The surface carries small irregularities — the visible signature of the maker. Worn alone or stacked.
        </p>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', borderTop: '1px solid var(--line)', paddingTop: 24, marginBottom: 32 }}>
          <div className="eyebrow">Price</div>
          <div style={{ fontFamily: 'var(--serif)', fontSize: 36, fontWeight: 300 }}>₩ 1,240,000</div>
        </div>

        {/* Material */}
        <div style={{ marginBottom: 28 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 14 }}>
            <div className="eyebrow">Material</div>
            <div style={{ fontFamily: 'var(--sans)', fontSize: 12 }}>Solid 14k yellow</div>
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
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 14 }}>
            <div className="eyebrow">Size</div>
            <a className="eyebrow" style={{ textDecoration: 'underline', textUnderlineOffset: 4, cursor: 'pointer' }}>Find your size →</a>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 6 }}>
            {['8','9','10','11','12','13','14'].map((s,i)=>(
              <button key={i} style={{
                background: i === 2 ? 'var(--ink)' : 'transparent',
                color: i === 2 ? 'var(--bone)' : 'var(--ink)',
                border: '1px solid ' + (i === 2 ? 'var(--ink)' : 'var(--line)'),
                fontFamily: 'var(--mono)', fontSize: 12, height: 44,
                cursor: 'pointer',
                opacity: i === 6 ? 0.35 : 1,
              }}>{s}</button>
            ))}
          </div>
        </div>

        {/* Engraving */}
        <div style={{ marginBottom: 32, padding: '20px 22px', border: '1px solid var(--line)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <div className="eyebrow" style={{ marginBottom: 6 }}>Engraving</div>
            <div style={{ fontSize: 13, color: 'var(--ink-2)' }}>Complimentary, up to 12 characters</div>
          </div>
          <button style={{ background: 'none', border: '1px solid var(--ink)', padding: '8px 14px', fontFamily: 'var(--mono)', fontSize: 11, letterSpacing: '0.16em', textTransform: 'uppercase', cursor: 'pointer' }}>Add →</button>
        </div>

        <button className="btn dark" style={{ width: '100%', marginBottom: 12 }}>Place reservation <span className="arr">→</span></button>
        <button className="btn ghost" style={{ width: '100%' }}>Save to bag</button>

        {/* Trust strip */}
        <div style={{ marginTop: 36, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 18, paddingTop: 28, borderTop: '1px solid var(--line)' }}>
          {[
            { h: 'Made to order', s: '14 day lead time' },
            { h: 'Lifetime care', s: 'Free repolishing' },
            { h: 'Worldwide ship.', s: 'EMS, signed' },
            { h: 'Atelier visit', s: 'By appointment' },
          ].map((x,i)=>(
            <div key={i}>
              <div style={{ fontFamily: 'var(--sans)', fontSize: 12, fontWeight: 500, marginBottom: 4 }}>{x.h}</div>
              <div style={{ fontSize: 11, color: 'var(--pewter)' }}>{x.s}</div>
            </div>
          ))}
        </div>
      </div>
    </section>

    {/* Specifications strip */}
    <section style={{ marginTop: 200, padding: '0 64px' }}>
      <div className="hr-strong" />
      <div style={{ display: 'grid', gridTemplateColumns: '280px 1fr', padding: '80px 0', gap: 80 }}>
        <SectionIndex num="01" label="Specifications" />
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '40px 64px' }}>
          {[
            ['Material', '14k solid yellow gold, recycled'],
            ['Weight', '4.8 g (US 10)'],
            ['Width', '2.2 mm'],
            ['Profile', 'D-section, half-round'],
            ['Finish', 'Hand-brushed, matte'],
            ['Maker', 'Han, atelier Marcob.'],
            ['Cast', 'Lost-wax, Seoul'],
            ['Stamp', 'Marcob. · 585 · 037'],
            ['Edition', '240 individually numbered'],
          ].map(([k,v],i)=>(
            <div key={i} style={{ borderTop: '1px solid var(--line-soft)', paddingTop: 20 }}>
              <div className="eyebrow" style={{ marginBottom: 8 }}>{k}</div>
              <div style={{ fontFamily: 'var(--serif)', fontSize: 22, lineHeight: 1.2 }}>{v}</div>
            </div>
          ))}
        </div>
      </div>
    </section>

    {/* Editorial Field Notes — emotional storytelling section */}
    <section style={{ padding: '40px 64px 0' }}>
      <div className="hr-strong" />
      <div style={{ display: 'grid', gridTemplateColumns: '280px 1fr', padding: '80px 0', gap: 80 }}>
        <SectionIndex num="02" label="Field notes" />
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 64, alignItems: 'start' }}>
          <div>
            <h3 className="display" style={{ fontSize: 44, lineHeight: 1, marginBottom: 28 }}>
              On the hand of the maker.
            </h3>
            <p style={{ fontSize: 14, lineHeight: 1.75, color: 'var(--ink-2)' }}>
              Each Halo is cast individually, then filed, brushed, and finished by Han at our atelier in Seongsu. The narrow profile sits flush against the finger, gathering a soft patina with wear. We do not polish to a mirror finish — we believe the small marks of process belong on the object.
            </p>
            <p style={{ fontSize: 14, lineHeight: 1.75, color: 'var(--ink-2)', marginTop: 18 }}>
              Returned annually for re-finishing, the Halo remains as it was made: handed, quiet, particular.
            </p>
          </div>
          <ProductPhoto tone="warm" kind="ring" refLabel="ATELIER 037" topR="HAND-FINISH" botL="HAN · 8 YRS" botR="SEONGSU" ratio="4/5" />
        </div>
      </div>
    </section>

    {/* Pairs well / cross-sell */}
    <section style={{ padding: '40px 64px 120px' }}>
      <div className="hr-strong" />
      <div style={{ paddingTop: 80, marginBottom: 60 }}>
        <SectionIndex num="03" label="Pairs well" />
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 32 }}>
        {[
          { name: 'Vellum signet', ref: 'OBJ-R-019', price: '1,520,000', tone: 'bone', kind: 'ring' },
          { name: 'Bone, broad', ref: 'OBJ-R-022', price: '980,000', tone: 'warm', kind: 'ring' },
          { name: 'Halo, wide', ref: 'OBJ-R-015', price: '1,480,000', tone: 'stone', kind: 'ring' },
          { name: 'Anchor chain', ref: 'OBJ-N-008', price: '2,180,000', tone: 'ink', kind: 'chain' },
        ].map((p,i)=>(
          <div key={i} className="product-card">
            <ProductPhoto tone={p.tone} kind={p.kind} refLabel={p.ref.split('-').pop()} topR="" botL="" botR="" ratio="4/5" />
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
    </section>
  </div>
);

window.DetailArtboard = DetailArtboard;
