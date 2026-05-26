// 04 — Brand Story
// Emotional narrative, atelier provenance, manifesto.

const StoryArtboard = () => (
  <div className="objet-root" style={{ width: 1440, height: 5000 }}>
    <ObjetNav solid />

    {/* Editorial chapter opener */}
    <section style={{ padding: '180px 64px 120px', position: 'relative' }}>
      <div style={{ maxWidth: 920 }}>
        <div className="eyebrow" style={{ marginBottom: 60 }}>Chapter one · The house</div>
        <h1 className="display" style={{ fontSize: 132, lineHeight: 0.9, letterSpacing: '-0.03em' }}>
          A small house,<br/>
          <span className="display-italic" style={{ color: 'var(--pewter)' }}>making</span> a small<br/>
          number of objects.
        </h1>
      </div>
      <div style={{ position: 'absolute', right: 64, top: 200, width: 320, textAlign: 'right' }}>
        <div className="eyebrow" style={{ marginBottom: 14 }}>Est. 2018 · Seoul</div>
        <p style={{ fontSize: 13, lineHeight: 1.75, color: 'var(--ink-2)' }}>
          Marcob. began as a single bench in a converted print shop, in Seongsu-dong. Today the atelier holds five — and not many more.
        </p>
      </div>
    </section>

    {/* Full bleed dark cinematic moment */}
    <section style={{ padding: '0 40px' }}>
      <div style={{
        height: 720,
        background: 'linear-gradient(180deg, #1d1b17 0%, #0c0b09 100%)',
        position: 'relative',
        overflow: 'hidden'
      }}>
        <div className="grain" style={{ position: 'absolute', inset: 0, backgroundImage: 'radial-gradient(rgba(255,255,255,0.03) 1px, transparent 1px), radial-gradient(rgba(0,0,0,0.1) 1px, transparent 1px)', backgroundSize: '3px 3px, 5px 5px', mixBlendMode: 'overlay', opacity: 0.7 }} />
        {/* Sculptural object centered */}
        <div style={{ position: 'absolute', left: '50%', top: '50%', transform: 'translate(-50%,-50%)', width: 360, height: 360 }}>
          <svg viewBox="0 0 200 200" style={{ width: '100%', height: '100%' }}>
            <defs>
              <linearGradient id="goldg" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#d4b582" />
                <stop offset="60%" stopColor="#8a7048" />
                <stop offset="100%" stopColor="#3a2e1d" />
              </linearGradient>
            </defs>
            <ellipse cx="100" cy="100" rx="60" ry="30" fill="none" stroke="url(#goldg)" strokeWidth="3" />
            <ellipse cx="100" cy="100" rx="60" ry="30" fill="none" stroke="rgba(255,255,255,0.2)" strokeWidth="0.6" transform="translate(0 -1)" />
          </svg>
        </div>
        {/* Floating coord labels */}
        <div style={{ position: 'absolute', top: 32, left: 40, fontFamily: 'var(--mono)', fontSize: 10, letterSpacing: '0.18em', color: 'rgba(217,209,191,0.55)', textTransform: 'uppercase' }}>
          Studio film · 04 · 2026
        </div>
        <div style={{ position: 'absolute', top: 32, right: 40, fontFamily: 'var(--mono)', fontSize: 10, letterSpacing: '0.18em', color: 'rgba(217,209,191,0.55)', textTransform: 'uppercase' }}>
          ● Rec · 00:14:32
        </div>
        <div style={{ position: 'absolute', bottom: 32, left: 40, color: 'var(--bone)' }}>
          <div className="eyebrow" style={{ color: 'rgba(217,209,191,0.6)', marginBottom: 8 }}>The casting room</div>
          <div style={{ fontFamily: 'var(--serif)', fontSize: 24, fontStyle: 'italic' }}>"Heat, then patience."</div>
        </div>
        <div style={{ position: 'absolute', bottom: 32, right: 40, fontFamily: 'var(--mono)', fontSize: 10, letterSpacing: '0.18em', color: 'rgba(217,209,191,0.55)', textTransform: 'uppercase' }}>
          ▶ Play film — 02:46
        </div>
      </div>
    </section>

    {/* The Three Practices */}
    <section style={{ padding: '180px 64px 0' }}>
      <div style={{ marginBottom: 100 }}>
        <SectionIndex num="02" label="Three practices" />
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 48 }}>
        {[
          { num: '01', h: 'Cast slowly', body: 'Each object is cast individually, in lost-wax, in batches of no more than twelve. We make 12 of a piece, then 12 again.' },
          { num: '02', h: 'Finish by hand', body: 'The atelier does not use rotary polishers for surface. Every object passes a file, a brush, and a hand. The marks are part of the work.' },
          { num: '03', h: 'Return, restore', body: 'Every Marcob. piece may be returned for hand-re-finishing, complimentary, for the life of the object. The piece comes back as the day it left.' },
        ].map((p,i)=>(
          <div key={i}>
            <div className="num" style={{ fontSize: 64, color: 'var(--pewter-2)', fontFamily: 'var(--serif)', fontWeight: 300, marginBottom: 24 }}>{p.num}</div>
            <h3 className="display" style={{ fontSize: 32, lineHeight: 1.1, marginBottom: 18 }}>{p.h}</h3>
            <p style={{ fontSize: 14, lineHeight: 1.7, color: 'var(--ink-2)' }}>{p.body}</p>
          </div>
        ))}
      </div>
    </section>

    {/* Timeline — house chronology */}
    <section style={{ padding: '160px 64px 0' }}>
      <div className="hr-strong" style={{ marginBottom: 60 }} />
      <div style={{ display: 'grid', gridTemplateColumns: '280px 1fr', gap: 80 }}>
        <SectionIndex num="03" label="The chronology" />
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          {[
            { y: '2018', h: 'A single bench', body: 'Marcob. begins as a single bench in a converted print shop in Seongsu-dong, by Han, formerly of Damiani.' },
            { y: '2020', h: 'Edition 01', body: 'First numbered edition released. Sold from a typed list, by post.' },
            { y: '2022', h: 'The atelier', body: 'The atelier moves to its present rooms, a former tailor\'s shop on Yeonmu-jang street.' },
            { y: '2024', h: 'House open', body: 'House opens to visitors, by appointment. Eight makers, two casting weeks per month.' },
            { y: '2026', h: 'Edition 04', body: 'The current edition — twelve pieces, two hundred and forty of each.' },
          ].map((t,i)=>(
            <div key={i} style={{ display: 'grid', gridTemplateColumns: '160px 1fr', gap: 48, padding: '36px 0', borderBottom: i < 4 ? '1px solid var(--line-soft)' : 'none' }}>
              <div style={{ fontFamily: 'var(--mono)', fontSize: 14, letterSpacing: '0.16em' }}>{t.y}</div>
              <div>
                <h3 className="display" style={{ fontSize: 32, lineHeight: 1.1, marginBottom: 10 }}>{t.h}</h3>
                <p style={{ fontSize: 14, lineHeight: 1.7, color: 'var(--ink-2)', maxWidth: 560 }}>{t.body}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>

    {/* Atelier image triptych */}
    <section style={{ padding: '160px 64px 0' }}>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 24, alignItems: 'start' }}>
        <div>
          <ProductPhoto tone="bone" kind="ring" refLabel="01 / 03" topR="THE BENCH" botL="" botR="" ratio="3/4" />
          <div className="eyebrow" style={{ marginTop: 16 }}>The bench, morning light</div>
        </div>
        <div style={{ paddingTop: 64 }}>
          <ProductPhoto tone="ink" kind="cuff" refLabel="02 / 03" topR="CASTING" botL="" botR="" ratio="4/5" />
          <div className="eyebrow" style={{ marginTop: 16 }}>Casting week, March</div>
        </div>
        <div style={{ paddingTop: 32 }}>
          <ProductPhoto tone="stone" kind="chain" refLabel="03 / 03" topR="HAND-FINISH" botL="" botR="" ratio="3/4" />
          <div className="eyebrow" style={{ marginTop: 16 }}>Han's hands, in detail</div>
        </div>
      </div>
    </section>

    {/* Manifesto pull-quote */}
    <section style={{ padding: '200px 64px 200px', textAlign: 'center' }}>
      <div className="eyebrow" style={{ marginBottom: 48 }}>The manifesto</div>
      <p className="display" style={{ fontSize: 84, lineHeight: 1, maxWidth: 1180, margin: '0 auto', letterSpacing: '-0.02em' }}>
        <span className="display-italic">"</span>To make few objects, by hand, slowly &mdash; and to make them last <span className="display-italic">a long time.</span><span className="display-italic">"</span>
      </p>
      <div className="eyebrow" style={{ marginTop: 56 }}>— Han, atelier Marcob., 2018</div>
    </section>

    {/* CTA */}
    <section style={{ padding: '0 64px 120px' }}>
      <div style={{ background: 'var(--ink)', color: 'var(--bone)', padding: '100px 80px', position: 'relative', overflow: 'hidden' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 80, alignItems: 'center' }}>
          <h2 className="display" style={{ fontSize: 64, lineHeight: 0.95, color: 'var(--bone)' }}>
            Visit the <span className="display-italic" style={{ color: 'var(--champagne)' }}>atelier.</span>
          </h2>
          <div>
            <p style={{ fontSize: 14, lineHeight: 1.7, color: 'rgba(243,239,231,0.75)', marginBottom: 32 }}>
              Our rooms in Seongsu are open by appointment, Wednesday through Saturday. Tea is served. The casting bench is shown.
            </p>
            <button className="btn" style={{ borderColor: 'rgba(243,239,231,0.5)', color: 'var(--bone)' }}>Book your visit <span className="arr">→</span></button>
          </div>
        </div>
      </div>
    </section>
  </div>
);

window.StoryArtboard = StoryArtboard;
