// 01 — Landing page
// Cinematic hero, edition strip, featured pieces, editorial banner, journal, dispatch.

const LandingArtboard = () => (
  <div className="objet-root" style={{ width: 1440, height: 5800 }}>
    <ObjetNav />

    {/* ===== HERO ===== */}
    <section style={{ position: 'relative', height: 920, padding: '0 40px' }}>
      {/* Cinematic backdrop — warm gradient that reads as studio backdrop */}
      <div style={{
        position: 'absolute', inset: '0 40px',
        background: 'linear-gradient(180deg, #e8e2d5 0%, #d4cab8 55%, #b8ab93 100%)',
        overflow: 'hidden'
      }}>
        <div style={{
          position: 'absolute', inset: 0,
          backgroundImage: 'radial-gradient(rgba(255,255,255,0.06) 1px, transparent 1px), radial-gradient(rgba(0,0,0,0.05) 1px, transparent 1px)',
          backgroundSize: '3px 3px, 5px 5px',
          mixBlendMode: 'overlay', opacity: 0.6
        }} />
        {/* Sculptural centerpiece — abstract object silhouette */}
        <div style={{ position: 'absolute', left: '50%', top: '52%', transform: 'translate(-50%,-50%)', width: 520, height: 520 }}>
          <svg viewBox="0 0 200 200" style={{ width: '100%', height: '100%', opacity: 0.85 }}>
            <defs>
              <linearGradient id="ringg" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#3a342b" />
                <stop offset="100%" stopColor="#1a1612" />
              </linearGradient>
            </defs>
            <ellipse cx="100" cy="100" rx="72" ry="36" fill="none" stroke="url(#ringg)" strokeWidth="14" />
            <ellipse cx="100" cy="100" rx="72" ry="36" fill="none" stroke="rgba(255,255,255,0.18)" strokeWidth="1.5" transform="translate(0 -2)" />
          </svg>
        </div>
        {/* Soft vignette */}
        <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(ellipse at center, transparent 40%, rgba(0,0,0,0.18) 100%)' }} />
      </div>

      {/* Corner metadata — cinematic film-still feel */}
      <div style={{ position: 'absolute', top: 100, left: 64, fontFamily: 'var(--mono)', fontSize: 10, letterSpacing: '0.18em', textTransform: 'uppercase', color: 'rgba(12,11,9,0.55)' }}>
        <div>FW 26 · EDITION 04</div>
        <div style={{ marginTop: 6 }}>SEOUL — MILAN</div>
      </div>
      <div style={{ position: 'absolute', top: 100, right: 64, fontFamily: 'var(--mono)', fontSize: 10, letterSpacing: '0.18em', textTransform: 'uppercase', color: 'rgba(12,11,9,0.55)', textAlign: 'right' }}>
        <div>N° 037 / 240</div>
        <div style={{ marginTop: 6 }}>14K SOLID GOLD · HAND-FINISHED</div>
      </div>

      {/* Title — sits low, displaced */}
      <div style={{ position: 'absolute', bottom: 90, left: 64, right: 64, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
        <div>
          <div className="eyebrow" style={{ marginBottom: 28 }}>The new edition</div>
          <h1 className="display" style={{ fontSize: 168, lineHeight: 0.86, letterSpacing: '-0.025em' }}>
            Quiet<br/>
            <span className="display-italic" style={{ color: 'var(--pewter)' }}>objects.</span>
          </h1>
        </div>
        <div style={{ maxWidth: 320, paddingBottom: 16 }}>
          <p style={{ fontSize: 14, lineHeight: 1.65, color: 'var(--ink-2)' }}>
            A study in restraint. Twelve sculptural pieces, cast in solid gold and matte silver, finished by hand in our Seoul atelier.
          </p>
          <button className="btn dark" style={{ marginTop: 28 }}>Enter the edition <span className="arr">→</span></button>
        </div>
      </div>
    </section>

    {/* ===== Marquee strip ===== */}
    <div style={{ borderTop: '1px solid var(--line)', borderBottom: '1px solid var(--line)', padding: '22px 0', overflow: 'hidden' }}>
      <div className="marquee">
        <div className="marquee-track">
          {['Edition 04 — now released', '·', 'Complimentary engraving on solid gold', '·', 'Atelier visits by appointment', '·', 'Hand-finished in Seoul, since 2018', '·', 'Edition 04 — now released', '·', 'Complimentary engraving on solid gold', '·', 'Atelier visits by appointment', '·', 'Hand-finished in Seoul, since 2018', '·']
            .map((t,i) => <span key={i} className="eyebrow" style={{ fontSize: 12 }}>{t}</span>)}
        </div>
      </div>
    </div>

    {/* ===== Featured pieces — asymmetric editorial grid ===== */}
    <section style={{ padding: '120px 64px 0' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: 80 }}>
        <SectionIndex num="01" label="The Edition" />
        <div style={{ maxWidth: 460, textAlign: 'right' }}>
          <h2 className="display" style={{ fontSize: 56, lineHeight: 0.95 }}>
            Twelve pieces, <span className="display-italic">made slowly,</span> meant to be worn for years.
          </h2>
        </div>
      </div>

      {/* Asymmetric editorial layout */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(12, 1fr)', gap: 24, marginBottom: 24 }}>
        <div className="product-card" style={{ gridColumn: '1 / 6' }}>
          <ProductPhoto tone="bone" kind="ring" refLabel="N° 01" topR="EDITION 04" botL="14K GOLD" botR="HAND-FINISHED" ratio="4/5" />
          <div className="product-info">
            <div>
              <div className="name">Halo, narrow</div>
              <div className="ref">OBJ-R-014 · solid 14k</div>
            </div>
            <div className="price">₩ 1,240,000</div>
          </div>
        </div>

        <div style={{ gridColumn: '6 / 9', paddingTop: 80, alignSelf: 'start' }}>
          <div className="eyebrow" style={{ marginBottom: 18 }}>N° 02</div>
          <p className="display" style={{ fontSize: 28, lineHeight: 1.15, color: 'var(--ink-2)' }}>
            <span className="display-italic">"</span>The hand of the maker is visible — small irregularities are part of the object."
          </p>
          <div className="eyebrow" style={{ marginTop: 22 }}>— Atelier note</div>
        </div>

        <div className="product-card" style={{ gridColumn: '9 / 13' }}>
          <ProductPhoto tone="ink" kind="earring" refLabel="N° 02" topR="MATTE SILVER" botL="PAIR" botR="STERLING 925" ratio="3/4" />
          <div className="product-info">
            <div>
              <div className="name">Drop, oblong</div>
              <div className="ref">OBJ-E-002 · sterling</div>
            </div>
            <div className="price">₩ 480,000</div>
          </div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(12, 1fr)', gap: 24, marginTop: 60 }}>
        <div className="product-card" style={{ gridColumn: '2 / 6' }}>
          <ProductPhoto tone="stone" kind="chain" refLabel="N° 03" topR="WORN ON BODY" botL="45 CM" botR="14K GOLD" ratio="3/4" />
          <div className="product-info">
            <div>
              <div className="name">Anchor chain</div>
              <div className="ref">OBJ-N-008 · 45 cm</div>
            </div>
            <div className="price">₩ 2,180,000</div>
          </div>
        </div>
        <div className="product-card" style={{ gridColumn: '6 / 10' }}>
          <ProductPhoto tone="warm" kind="cuff" refLabel="N° 04" topR="ONE SIZE" botL="ATELIER 01" botR="BRASS / GOLD-PLATED" ratio="4/5" />
          <div className="product-info">
            <div>
              <div className="name">Vessel cuff</div>
              <div className="ref">OBJ-B-021 · brass</div>
            </div>
            <div className="price">₩ 690,000</div>
          </div>
        </div>
        <div className="product-card" style={{ gridColumn: '10 / 13', paddingTop: 120 }}>
          <ProductPhoto tone="blush" kind="pendant" refLabel="N° 05" topR="" botL="" botR="SOLID 18K" ratio="3/4" />
          <div className="product-info">
            <div>
              <div className="name">Talisman, small</div>
              <div className="ref">OBJ-P-006 · 18k</div>
            </div>
            <div className="price">₩ 1,840,000</div>
          </div>
        </div>
      </div>

      <div style={{ display: 'flex', justifyContent: 'center', marginTop: 80 }}>
        <button className="btn ghost">View all 12 pieces <span className="arr">→</span></button>
      </div>
    </section>

    {/* ===== Editorial banner — full-bleed image moment ===== */}
    <section style={{ marginTop: 160, padding: '0 40px' }}>
      <div style={{
        position: 'relative',
        height: 720,
        background: 'linear-gradient(180deg, #2a2724 0%, #14120f 100%)',
        overflow: 'hidden',
        color: 'var(--bone)'
      }}>
        <div className="grain" style={{ position: 'absolute', inset: 0, backgroundImage: 'radial-gradient(rgba(255,255,255,0.04) 1px, transparent 1px), radial-gradient(rgba(0,0,0,0.1) 1px, transparent 1px)', backgroundSize: '3px 3px, 5px 5px', mixBlendMode: 'overlay', opacity: 0.6 }} />
        {/* Two product photos floating in dark studio */}
        <div style={{ position: 'absolute', left: '12%', top: '18%', width: 320, height: 400, borderRadius: 2, background: 'linear-gradient(160deg, #4a4238 0%, #2a2520 100%)', boxShadow: '0 60px 120px rgba(0,0,0,0.5)' }}>
          <div className="obj-svg"><ObjSilhouette kind="ring" stroke="rgba(217,209,191,0.4)"/></div>
        </div>
        <div style={{ position: 'absolute', right: '14%', bottom: '12%', width: 280, height: 360, borderRadius: 2, background: 'linear-gradient(160deg, #5a4f3e 0%, #2a2218 100%)', boxShadow: '0 60px 120px rgba(0,0,0,0.5)' }}>
          <div className="obj-svg"><ObjSilhouette kind="chain" stroke="rgba(217,209,191,0.4)"/></div>
        </div>
        {/* Center text */}
        <div style={{ position: 'absolute', left: 0, right: 0, top: '50%', transform: 'translateY(-50%)', textAlign: 'center' }}>
          <div className="eyebrow" style={{ color: 'rgba(217,209,191,0.6)', marginBottom: 32 }}>02 — The atelier</div>
          <h2 className="display" style={{ fontSize: 96, lineHeight: 0.95, color: 'var(--bone)' }}>
            Made in <span className="display-italic" style={{ color: 'var(--champagne)' }}>quiet rooms,</span><br/>
            in a small studio in Seongsu.
          </h2>
          <button className="btn" style={{ marginTop: 48, borderColor: 'rgba(217,209,191,0.5)', color: 'var(--bone)' }}>Visit the atelier <span className="arr">→</span></button>
        </div>
        <div style={{ position: 'absolute', bottom: 24, left: 32, right: 32, display: 'flex', justifyContent: 'space-between', fontFamily: 'var(--mono)', fontSize: 10, letterSpacing: '0.18em', color: 'rgba(217,209,191,0.55)', textTransform: 'uppercase' }}>
          <span>37°32'47.4"N 127°03'21.6"E</span>
          <span>Seongsu-dong · Seoul</span>
          <span>Open by appointment</span>
        </div>
      </div>
    </section>

    {/* ===== Categories — gallery thumbnails ===== */}
    <section style={{ padding: '160px 64px 0' }}>
      <SectionIndex num="03" label="By Category" />
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 24, marginTop: 80 }}>
        {[
          { name: 'Rings', count: '18 pieces', kind: 'ring', tone: 'bone' },
          { name: 'Necklaces', count: '11 pieces', kind: 'chain', tone: 'stone' },
          { name: 'Earrings', count: '14 pieces', kind: 'earring', tone: 'ash' },
          { name: 'Objects', count: '7 pieces', kind: 'cuff', tone: 'warm' },
        ].map((c,i)=>(
          <div key={i} className="product-card">
            <div style={{ aspectRatio: '3/4', position: 'relative' }}>
              <ProductPhoto tone={c.tone} kind={c.kind} refLabel={`0${i+1}`} topR="CATEGORY" botR="" ratio="3/4" />
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginTop: 18 }}>
              <h3 className="display" style={{ fontSize: 32 }}>{c.name}</h3>
              <span className="eyebrow">{c.count} →</span>
            </div>
          </div>
        ))}
      </div>
    </section>

    {/* ===== Journal preview ===== */}
    <section style={{ padding: '160px 64px 0' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: 64 }}>
        <SectionIndex num="04" label="Journal" />
        <a className="eyebrow" style={{ textDecoration: 'underline', textUnderlineOffset: 6 }}>All dispatches →</a>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 32 }}>
        {[
          { num: 'N° 14', date: 'May 2026', title: 'On the patina of solid gold', kind: 'pendant', read: '6 min' },
          { num: 'N° 13', date: 'Apr 2026', title: 'A conversation with our caster', kind: 'cuff', read: '12 min' },
          { num: 'N° 12', date: 'Mar 2026', title: 'Why we cast in lost-wax, still', kind: 'ring', read: '4 min' },
        ].map((j,i)=>(
          <article key={i} style={{ cursor: 'pointer' }}>
            <div style={{ aspectRatio: '4/3', marginBottom: 24 }}>
              <ProductPhoto tone={['bone','stone','warm'][i]} kind={j.kind} refLabel={j.num} topR="JOURNAL" botL={j.read} botR="" ratio="4/3" />
            </div>
            <div className="eyebrow" style={{ marginBottom: 12 }}>{j.date} · {j.read} read</div>
            <h3 className="display" style={{ fontSize: 30, lineHeight: 1.1 }}>{j.title}</h3>
          </article>
        ))}
      </div>
    </section>

    {/* ===== Dispatch / footer ===== */}
    <section style={{ padding: '160px 64px 60px' }}>
      <div className="hr-strong" style={{ marginBottom: 60 }} />
      <div style={{ display: 'grid', gridTemplateColumns: '1.4fr 1fr 1fr 1fr', gap: 60 }}>
        <div>
          <div className="wordmark" style={{ fontFamily: 'var(--serif)', fontSize: 28, letterSpacing: '0.32em', paddingLeft: '0.32em', marginBottom: 32 }}>OBJET</div>
          <p className="display" style={{ fontSize: 30, lineHeight: 1.15, maxWidth: 380 }}>
            Letters from the atelier, four times a year. <span className="display-italic">No more.</span>
          </p>
          <div style={{ marginTop: 32, display: 'flex', borderBottom: '1px solid var(--ink)', paddingBottom: 12, maxWidth: 380 }}>
            <input placeholder="your@email" style={{ background: 'transparent', border: 'none', outline: 'none', flex: 1, fontFamily: 'var(--sans)', fontSize: 14 }} />
            <button style={{ background: 'none', border: 'none', cursor: 'pointer', fontFamily: 'var(--mono)', fontSize: 11, letterSpacing: '0.18em', textTransform: 'uppercase' }}>Subscribe →</button>
          </div>
        </div>
        {[
          { h: 'Shop', items: ['New edition', 'Rings', 'Necklaces', 'Earrings', 'Objects', 'Archive'] },
          { h: 'Atelier', items: ['The studio', 'Casting', 'Care guide', 'Engraving', 'Repairs'] },
          { h: 'House', items: ['Journal', 'Stockists', 'Press', 'Contact', '@objet.studio'] },
        ].map((col,i)=>(
          <div key={i}>
            <div className="eyebrow" style={{ marginBottom: 20 }}>{col.h}</div>
            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 10 }}>
              {col.items.map((x,j)=>(<li key={j} style={{ fontSize: 14, color: 'var(--ink-2)' }}>{x}</li>))}
            </ul>
          </div>
        ))}
      </div>
      <div className="hr-strong" style={{ marginTop: 80, marginBottom: 24 }} />
      <div style={{ display: 'flex', justifyContent: 'space-between', fontFamily: 'var(--mono)', fontSize: 10, letterSpacing: '0.16em', textTransform: 'uppercase', color: 'var(--pewter)' }}>
        <span>© OBJET STUDIO · Seoul, since 2018</span>
        <span>KO · EN · JP</span>
        <span>Terms · Privacy · Imprint</span>
      </div>
    </section>
  </div>
);

window.LandingArtboard = LandingArtboard;
