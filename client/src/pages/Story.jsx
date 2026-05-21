import { Reveal, Footer, ProductPhoto, SectionIndex, navigate } from '../components';

export default function Story() {
  return (
  <main className="page-enter">
    {/* Chapter opener */}
    <section style={{ padding: 'calc(var(--nav-h) + 100px) var(--gx) 120px', position: 'relative' }}>
      <div className="story-open">
        <Reveal>
          <div className="eyebrow" style={{ marginBottom: 56 }}>Chapter one · The house</div>
          <h1 className="display" style={{ fontSize: 'clamp(56px, 11vw, 132px)', lineHeight: 0.9, letterSpacing: '-0.03em' }}>
            A small house,<br/>
            <span className="display-italic" style={{ color: 'var(--pewter)' }}>making</span> a small<br/>
            number of objects.
          </h1>
        </Reveal>
        <Reveal delay={150}>
          <div className="story-open-aside">
            <div className="eyebrow" style={{ marginBottom: 14 }}>Est. 2018 · Seoul</div>
            <p style={{ fontSize: 13, lineHeight: 1.75, color: 'var(--ink-2)' }}>
              OBJET began as a single bench in a converted print shop, in Seongsu-dong. Today the atelier holds five — and not many more.
            </p>
          </div>
        </Reveal>
      </div>
    </section>

    {/* Dark cinematic moment */}
    <section style={{ padding: '0 var(--gx)' }}>
      <Reveal>
        <div style={{
          height: 'clamp(440px, 60vw, 720px)',
          background: 'linear-gradient(180deg, #1d1b17 0%, #0c0b09 100%)',
          position: 'relative', overflow: 'hidden'
        }}>
          <div style={{ position: 'absolute', inset: 0, backgroundImage: 'radial-gradient(rgba(255,255,255,0.03) 1px, transparent 1px), radial-gradient(rgba(0,0,0,0.1) 1px, transparent 1px)', backgroundSize: '3px 3px, 5px 5px', mixBlendMode: 'overlay', opacity: 0.7 }} />
          <div style={{ position: 'absolute', left: '50%', top: '50%', transform: 'translate(-50%,-50%)', width: 'clamp(220px, 32vw, 360px)', aspectRatio: '1/1' }}>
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
          <div style={{ position: 'absolute', top: 32, left: 40, fontFamily: 'var(--mono)', fontSize: 10, letterSpacing: '0.18em', color: 'rgba(217,209,191,0.55)', textTransform: 'uppercase' }}>
            Studio film · 04 · 2026
          </div>
          <div style={{ position: 'absolute', top: 32, right: 40, fontFamily: 'var(--mono)', fontSize: 10, letterSpacing: '0.18em', color: 'rgba(217,209,191,0.55)', textTransform: 'uppercase' }}>
            ● Rec · 00:14:32
          </div>
          <div style={{ position: 'absolute', bottom: 32, left: 40, color: 'var(--bone)' }}>
            <div className="eyebrow" style={{ color: 'rgba(217,209,191,0.6)', marginBottom: 8 }}>The casting room</div>
            <div style={{ fontFamily: 'var(--serif)', fontSize: 'clamp(18px, 2vw, 24px)', fontStyle: 'italic' }}>"Heat, then patience."</div>
          </div>
          <div style={{ position: 'absolute', bottom: 32, right: 40, fontFamily: 'var(--mono)', fontSize: 10, letterSpacing: '0.18em', color: 'rgba(217,209,191,0.55)', textTransform: 'uppercase' }}>
            ▶ Play film — 02:46
          </div>
        </div>
      </Reveal>
    </section>

    {/* Practices */}
    <section style={{ padding: 'clamp(120px, 16vw, 180px) var(--gx) 0' }}>
      <Reveal><div style={{ marginBottom: 100 }}><SectionIndex num="02" label="Three practices" /></div></Reveal>
      <div className="practices-grid">
        {[
          { num: '01', h: 'Cast slowly',     body: 'Each object is cast individually, in lost-wax, in batches of no more than twelve. We make 12 of a piece, then 12 again.' },
          { num: '02', h: 'Finish by hand',  body: 'The atelier does not use rotary polishers for surface. Every object passes a file, a brush, and a hand. The marks are part of the work.' },
          { num: '03', h: 'Return, restore', body: 'Every OBJET piece may be returned for hand-re-finishing, complimentary, for the life of the object. The piece comes back as the day it left.' },
        ].map((p, i) => (
          <Reveal key={i} delay={i * 120}>
            <div className="num" style={{ fontSize: 64, color: 'var(--pewter-2)', fontFamily: 'var(--serif)', fontWeight: 300, marginBottom: 24 }}>{p.num}</div>
            <h3 className="display" style={{ fontSize: 'clamp(24px, 3vw, 32px)', lineHeight: 1.1, marginBottom: 18 }}>{p.h}</h3>
            <p style={{ fontSize: 14, lineHeight: 1.7, color: 'var(--ink-2)' }}>{p.body}</p>
          </Reveal>
        ))}
      </div>
    </section>

    {/* Chronology */}
    <section style={{ padding: 'clamp(120px, 16vw, 160px) var(--gx) 0' }}>
      <div className="hr-strong" style={{ marginBottom: 60 }} />
      <div className="chronology">
        <Reveal><SectionIndex num="03" label="The chronology" /></Reveal>
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          {[
            { y: '2018', h: 'A single bench', body: 'OBJET begins as a single bench in a converted print shop in Seongsu-dong, by Han, formerly of Damiani.' },
            { y: '2020', h: 'Edition 01',     body: 'First numbered edition released. Sold from a typed list, by post.' },
            { y: '2022', h: 'The atelier',    body: "The atelier moves to its present rooms, a former tailor's shop on Yeonmu-jang street." },
            { y: '2024', h: 'House open',     body: 'House opens to visitors, by appointment. Eight makers, two casting weeks per month.' },
            { y: '2026', h: 'Edition 04',     body: 'The current edition — twelve pieces, two hundred and forty of each.' },
          ].map((t, i) => (
            <Reveal key={i} delay={i * 80}>
              <div className="chron-row" style={{ padding: '36px 0', borderBottom: i < 4 ? '1px solid var(--line-soft)' : 'none' }}>
                <div style={{ fontFamily: 'var(--mono)', fontSize: 14, letterSpacing: '0.16em' }}>{t.y}</div>
                <div>
                  <h3 className="display" style={{ fontSize: 'clamp(22px, 2.5vw, 32px)', lineHeight: 1.1, marginBottom: 10 }}>{t.h}</h3>
                  <p style={{ fontSize: 14, lineHeight: 1.7, color: 'var(--ink-2)', maxWidth: 560 }}>{t.body}</p>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>

    {/* Triptych */}
    <section style={{ padding: 'clamp(120px, 16vw, 160px) var(--gx) 0' }}>
      <div className="triptych">
        {[
          { n: '01 / 03', tone: 'bone',  kind: 'ring',  topR: 'THE BENCH',   cap: 'The bench, morning light',  offset: 0 },
          { n: '02 / 03', tone: 'ink',   kind: 'cuff',  topR: 'CASTING',     cap: 'Casting week, March',       offset: 64 },
          { n: '03 / 03', tone: 'stone', kind: 'chain', topR: 'HAND-FINISH', cap: "Han's hands, in detail",    offset: 32 },
        ].map((t, i) => (
          <Reveal key={i} delay={i * 120}>
            <div style={{ paddingTop: t.offset }}>
              <ProductPhoto tone={t.tone} kind={t.kind} refLabel={t.n} topR={t.topR} ratio={i === 1 ? '4/5' : '3/4'} />
              <div className="eyebrow" style={{ marginTop: 16 }}>{t.cap}</div>
            </div>
          </Reveal>
        ))}
      </div>
    </section>

    {/* Manifesto */}
    <section style={{ padding: 'clamp(140px, 18vw, 200px) var(--gx)', textAlign: 'center' }}>
      <Reveal>
        <div className="eyebrow" style={{ marginBottom: 48 }}>The manifesto</div>
        <p className="display" style={{ fontSize: 'clamp(36px, 6.5vw, 84px)', lineHeight: 1, maxWidth: 1180, margin: '0 auto', letterSpacing: '-0.02em' }}>
          <span className="display-italic">"</span>To make few objects, by hand, slowly &mdash; and to make them last <span className="display-italic">a long time.</span><span className="display-italic">"</span>
        </p>
        <div className="eyebrow" style={{ marginTop: 56 }}>— Han, atelier OBJET, 2018</div>
      </Reveal>
    </section>

    {/* CTA */}
    <section style={{ padding: '0 var(--gx) 120px' }}>
      <Reveal>
        <div className="story-cta">
          <h2 className="display" style={{ fontSize: 'clamp(40px, 6vw, 64px)', lineHeight: 0.95, color: 'var(--bone)' }}>
            Visit the <span className="display-italic" style={{ color: 'var(--champagne)' }}>atelier.</span>
          </h2>
          <div>
            <p style={{ fontSize: 14, lineHeight: 1.7, color: 'rgba(243,239,231,0.75)', marginBottom: 32 }}>
              Our rooms in Seongsu are open by appointment, Wednesday through Saturday. Tea is served. The casting bench is shown.
            </p>
            <button className="btn light" onClick={() => alert('Booking flow (demo)')}>Book your visit <span className="arr">→</span></button>
          </div>
        </div>
      </Reveal>
    </section>

    <Footer />

    <style>{`
      .story-open { position: relative; display: grid; grid-template-columns: 1fr; gap: 32px; }
      .story-open-aside { max-width: 320px; }
      .practices-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 48px; }
      .chronology { display: grid; grid-template-columns: 280px 1fr; gap: clamp(40px, 6vw, 80px); }
      .chron-row { display: grid; grid-template-columns: 160px 1fr; gap: clamp(24px, 4vw, 48px); }
      .triptych { display: grid; grid-template-columns: repeat(3, 1fr); gap: 24px; align-items: start; }
      .story-cta {
        background: var(--ink); color: var(--bone);
        padding: clamp(56px, 8vw, 100px) clamp(28px, 6vw, 80px);
        display: grid; grid-template-columns: 1fr 1fr; gap: clamp(40px, 6vw, 80px); align-items: center;
      }

      @media (min-width: 901px) {
        .story-open { grid-template-columns: 1fr; }
        .story-open-aside { position: absolute; right: 0; top: 60px; text-align: right; max-width: 320px; }
      }
      @media (max-width: 900px) {
        .practices-grid { grid-template-columns: 1fr; gap: 56px; }
        .chronology { grid-template-columns: 1fr; }
        .chron-row { grid-template-columns: 1fr; gap: 10px; }
        .triptych { grid-template-columns: 1fr; gap: 40px; }
        .triptych > * > div { padding-top: 0 !important; }
        .story-cta { grid-template-columns: 1fr; }
      }
    `}</style>
  </main>
  );
}
