// 05a — Mobile Home
const MobileHome = () => (
  <div className="objet-root mobile-frame" style={{ width: 390, height: 3550 }}>
    {/* Mobile status bar */}
    <div style={{ height: 44, display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0 22px', fontFamily: 'var(--sans)', fontSize: 13, fontWeight: 600 }}>
      <span>9:41</span>
      <span style={{ fontFamily: 'var(--mono)', fontSize: 10, letterSpacing: '0.1em' }}>OBJET.studio</span>
      <span>●●●●</span>
    </div>

    {/* Mobile nav */}
    <div style={{ height: 56, display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0 22px', borderBottom: '1px solid var(--line-soft)' }}>
      <button style={{ background: 'none', border: 'none', fontFamily: 'var(--mono)', fontSize: 11, letterSpacing: '0.18em', textTransform: 'uppercase' }}>Menu</button>
      <div style={{ fontFamily: 'var(--serif)', fontSize: 20, letterSpacing: '0.3em', paddingLeft: '0.3em' }}>OBJET</div>
      <button style={{ background: 'none', border: 'none', fontFamily: 'var(--mono)', fontSize: 11, letterSpacing: '0.18em', textTransform: 'uppercase' }}>Bag·2</button>
    </div>

    {/* Hero */}
    <section style={{ position: 'relative', height: 720, padding: '24px 22px 32px' }}>
      <div style={{ position: 'absolute', inset: '24px 22px 32px', background: 'linear-gradient(180deg, #e8e2d5 0%, #b8ab93 100%)', overflow: 'hidden' }}>
        <div className="grain" />
        <div style={{ position: 'absolute', left: '50%', top: '50%', transform: 'translate(-50%,-50%)', width: 220, height: 220 }}>
          <svg viewBox="0 0 200 200" style={{ width: '100%', height: '100%' }}>
            <ellipse cx="100" cy="100" rx="72" ry="36" fill="none" stroke="#1a1612" strokeWidth="10" />
          </svg>
        </div>
        <div style={{ position: 'absolute', top: 16, left: 18, right: 18, display: 'flex', justifyContent: 'space-between', fontFamily: 'var(--mono)', fontSize: 9, letterSpacing: '0.16em', color: 'rgba(12,11,9,0.55)', textTransform: 'uppercase' }}>
          <span>FW 26 · ED 04</span>
          <span>N° 037 / 240</span>
        </div>
        <div style={{ position: 'absolute', bottom: 28, left: 22, right: 22 }}>
          <div className="eyebrow" style={{ marginBottom: 18 }}>The new edition</div>
          <h1 className="display" style={{ fontSize: 76, lineHeight: 0.88, letterSpacing: '-0.02em' }}>
            Quiet<br/><span className="display-italic" style={{ color: 'var(--pewter)' }}>objects.</span>
          </h1>
        </div>
      </div>
    </section>

    {/* Sub-hero CTA */}
    <section style={{ padding: '0 22px 56px' }}>
      <p style={{ fontSize: 14, lineHeight: 1.6, color: 'var(--ink-2)', marginBottom: 24 }}>
        Twelve sculptural pieces, cast in solid gold and matte silver, finished by hand in our Seoul atelier.
      </p>
      <button className="btn dark" style={{ width: '100%' }}>Enter the edition <span className="arr">→</span></button>
    </section>

    {/* Marquee */}
    <div style={{ borderTop: '1px solid var(--line)', borderBottom: '1px solid var(--line)', padding: '16px 0', overflow: 'hidden' }}>
      <div className="marquee">
        <div className="marquee-track">
          {['Edition 04 — now released', '·', 'Atelier visits by appointment', '·', 'Hand-finished in Seoul', '·', 'Edition 04 — now released', '·', 'Atelier visits by appointment', '·']
            .map((t,i)=>(<span key={i} className="eyebrow" style={{ fontSize: 11 }}>{t}</span>))}
        </div>
      </div>
    </div>

    {/* Featured pieces — single column vertical */}
    <section style={{ padding: '56px 22px 0' }}>
      <SectionIndex num="01" label="The edition" />
      <h2 className="display" style={{ fontSize: 38, lineHeight: 1, marginTop: 28, marginBottom: 40 }}>
        Twelve pieces, <span className="display-italic">made slowly.</span>
      </h2>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 40 }}>
        {[
          { name: 'Halo, narrow', ref: 'OBJ-R-014', price: '1,240,000', tone: 'bone', kind: 'ring' },
          { name: 'Drop, oblong', ref: 'OBJ-E-002', price: '480,000', tone: 'ink', kind: 'earring' },
          { name: 'Anchor chain', ref: 'OBJ-N-008', price: '2,180,000', tone: 'stone', kind: 'chain' },
        ].map((p,i)=>(
          <div key={i} className="product-card">
            <ProductPhoto tone={p.tone} kind={p.kind} refLabel={`N° 0${i+1}`} topR={p.ref.split('-').pop()} botL="" botR="" ratio="4/5" />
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

    {/* CTA dark */}
    <section style={{ padding: '80px 22px 60px' }}>
      <div style={{ background: 'var(--ink)', color: 'var(--bone)', padding: '48px 28px' }}>
        <div className="eyebrow" style={{ color: 'rgba(217,209,191,0.6)', marginBottom: 20 }}>02 — Atelier</div>
        <h3 className="display" style={{ fontSize: 36, lineHeight: 1, color: 'var(--bone)', marginBottom: 24 }}>
          Made in <span className="display-italic" style={{ color: 'var(--champagne)' }}>quiet rooms,</span> Seongsu.
        </h3>
        <button className="btn" style={{ borderColor: 'rgba(217,209,191,0.5)', color: 'var(--bone)', width: '100%' }}>Visit the atelier <span className="arr">→</span></button>
      </div>
    </section>

    {/* Footer */}
    <section style={{ padding: '0 22px 24px' }}>
      <div className="hr-strong" style={{ marginBottom: 32 }} />
      <div className="eyebrow" style={{ marginBottom: 16 }}>Dispatch</div>
      <p className="display" style={{ fontSize: 26, lineHeight: 1.1, marginBottom: 22 }}>Letters from the atelier, four times a year.</p>
      <div style={{ display: 'flex', borderBottom: '1px solid var(--ink)', paddingBottom: 10, marginBottom: 40 }}>
        <input placeholder="your@email" style={{ background: 'transparent', border: 'none', outline: 'none', flex: 1, fontSize: 14, fontFamily: 'var(--sans)' }} />
        <button style={{ background: 'none', border: 'none', fontFamily: 'var(--mono)', fontSize: 11, letterSpacing: '0.18em', textTransform: 'uppercase' }}>→</button>
      </div>
      <div style={{ display: 'flex', justifyContent: 'space-between', fontFamily: 'var(--mono)', fontSize: 9, letterSpacing: '0.14em', textTransform: 'uppercase', color: 'var(--pewter)' }}>
        <span>© OBJET 2026</span>
        <span>KO · EN · JP</span>
      </div>
    </section>
  </div>
);

window.MobileHome = MobileHome;
