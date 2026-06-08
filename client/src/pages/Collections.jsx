import { Reveal, Footer, ProductPhoto, navigate } from '../components';
import { useCatalog } from '../context/CatalogContext';

export default function Collections() {
  const { collections: COLLECTIONS } = useCatalog();
  return (
    <main className="page-enter">
      {/* Header */}
      <section style={{ padding: 'calc(var(--nav-h) + 80px) var(--gx) 60px' }}>
        <div className="coll-head">
          <div>
            <div className="eyebrow" style={{ marginBottom: 28 }}>Collections / The archive</div>
            <h1 className="display" style={{ fontSize: 'clamp(56px, 11vw, 132px)', lineHeight: 0.9, letterSpacing: '-0.025em' }}>
              Ten editions,<br/>
              <span className="display-italic">since 2022.</span>
            </h1>
          </div>
          <div className="coll-head-right">
            <p style={{ fontSize: 13, lineHeight: 1.7, color: 'var(--ink-2)', maxWidth: 320 }}>
              Two editions a year, released each spring and autumn. Past editions are archived but remain available, made to order, at the atelier.
            </p>
            <div className="eyebrow" style={{ marginTop: 18 }}>10 editions · 106 pieces</div>
          </div>
        </div>
      </section>

      {/* Timeline ruler */}
      <section style={{ padding: '0 var(--gx)' }}>
        <div className="hr-strong" />
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '24px 0', borderBottom: '1px solid var(--line-soft)' }}>
          <div className="eyebrow">↓ Current first</div>
          <div className="eyebrow" style={{ display: 'flex', gap: 24 }}>
            <span>SS · spring/summer</span>
            <span>FW · autumn/winter</span>
          </div>
          <div className="eyebrow">Archive →</div>
        </div>
      </section>

      {/* Elongated cards */}
      <section style={{ padding: '40px var(--gx) 80px' }}>
        <div className="coll-list">
          {COLLECTIONS.map((c, i) => (
            <Reveal key={c.id} delay={Math.min(i * 50, 250)}>
              <a className={`coll-card ${i % 2 === 1 ? 'reverse' : ''}`} onClick={() => navigate(`/collections/${c.id}`)}>
                <div className="coll-meta">
                  <div className="coll-yr">
                    <span className="yr">{c.year}</span>
                    <span className="ss">{c.season}</span>
                  </div>
                  <div className="coll-edition">
                    <span className="num-tag">Edition {c.n}</span>
                    {c.status === 'current' && <span className="badge-current">Current</span>}
                    {c.status === 'archive' && <span className="badge-archive">Archive</span>}
                  </div>
                </div>

                <div className="coll-center">
                  <h2 className="display coll-title">
                    {c.title.includes(' ') ? (
                      <>
                        {c.title.split(' ').slice(0, -1).join(' ')}{' '}
                        <span className="display-italic">{c.title.split(' ').slice(-1)[0]}</span>
                      </>
                    ) : (
                      <span className="display-italic">{c.title}</span>
                    )}
                  </h2>
                  <p className="coll-sub">{c.sub}</p>
                  <div className="coll-foot">
                    <div className="palette">
                      {c.palette.map((p, k) => <span key={k} className="dot" style={{ background: p }} />)}
                    </div>
                    <div className="eyebrow">{c.pieces} pieces</div>
                  </div>
                </div>

                <div className="coll-img">
                  <ProductPhoto tone={c.tone} kind={c.kind} refLabel={`N° ${c.n}`} topR={`${c.season} ${c.year}`} botL={c.title.toUpperCase()} botR={`${c.pieces} PIECES`} ratio="3/2" />
                  <div className="coll-arrow"><span className="arr">→</span></div>
                </div>
              </a>
            </Reveal>
          ))}
        </div>
      </section>

      {/* Closing note */}
      <section style={{ padding: '60px var(--gx) 0', textAlign: 'center' }}>
        <Reveal>
          <div className="eyebrow" style={{ marginBottom: 24 }}>Next — Edition 11</div>
          <p className="display" style={{ fontSize: 'clamp(28px, 4vw, 48px)', lineHeight: 1.1, maxWidth: 760, margin: '0 auto' }}>
            <span className="display-italic">SS 27 —</span> in casting, released this spring.
          </p>
        </Reveal>
      </section>

      <Footer />

      <style>{`
        .coll-head { display: flex; justify-content: space-between; align-items: flex-end; gap: 32px; flex-wrap: wrap; }
        .coll-head-right { padding-bottom: 24px; text-align: right; }

        .coll-list { display: flex; flex-direction: column; gap: clamp(24px, 3vw, 40px); }
        .coll-card {
          position: relative;
          display: grid;
          grid-template-columns: 220px 1fr 1.05fr;
          gap: clamp(28px, 4vw, 60px);
          align-items: center;
          padding: clamp(28px, 4vw, 48px) clamp(20px, 2.5vw, 36px);
          border-top: 1px solid var(--line);
          cursor: pointer;
          transition: background .5s var(--ease);
        }
        .coll-card:last-child { border-bottom: 1px solid var(--line); }
        .coll-card.reverse { grid-template-columns: 1.05fr 1fr 220px; }
        .coll-card:hover { background: rgba(12,11,9,0.025); }

        /* When reverse, swap visual order */
        .coll-card.reverse .coll-meta { order: 3; text-align: right; }
        .coll-card.reverse .coll-center { order: 2; }
        .coll-card.reverse .coll-img { order: 1; }

        /* Meta column */
        .coll-meta { display: flex; flex-direction: column; gap: 18px; align-self: flex-start; padding-top: 8px; }
        .coll-yr { display: flex; align-items: baseline; gap: 10px; font-family: var(--serif); font-weight: 300; }
        .coll-yr .yr { font-size: clamp(56px, 7vw, 84px); line-height: 0.85; letter-spacing: -0.03em; }
        .coll-yr .ss {
          font-family: var(--mono); font-size: 12px; letter-spacing: 0.2em;
          padding: 4px 8px; border: 1px solid var(--ink); background: transparent;
          align-self: flex-start;
        }
        .coll-card.reverse .coll-yr { justify-content: flex-end; }
        .coll-edition { display: flex; gap: 10px; align-items: center; }
        .coll-card.reverse .coll-edition { justify-content: flex-end; }
        .badge-current {
          font-family: var(--mono); font-size: 9px; letter-spacing: 0.2em; text-transform: uppercase;
          background: var(--ink); color: var(--bone); padding: 4px 8px;
        }
        .badge-archive {
          font-family: var(--mono); font-size: 9px; letter-spacing: 0.2em; text-transform: uppercase;
          color: var(--pewter); padding: 4px 8px; border: 1px solid var(--line);
        }

        /* Center column */
        .coll-center { display: flex; flex-direction: column; gap: 18px; min-width: 0; }
        .coll-title { font-size: clamp(36px, 5vw, 56px); line-height: 0.95; letter-spacing: -0.02em; }
        .coll-card:hover .coll-title { color: var(--ink); }
        .coll-sub { font-size: 14px; line-height: 1.65; color: var(--ink-2); max-width: 460px; }
        .coll-card.reverse .coll-sub { margin-left: auto; }
        .coll-foot { display: flex; justify-content: space-between; align-items: center; padding-top: 6px; gap: 12px; }
        .coll-card.reverse .coll-foot { flex-direction: row-reverse; }
        .palette { display: flex; gap: 6px; }
        .palette .dot { width: 14px; height: 14px; border-radius: 50%; border: 1px solid var(--line-soft); display: inline-block; }

        /* Image column */
        .coll-img { position: relative; transition: transform .8s var(--ease); }
        .coll-card:hover .coll-img { transform: translateY(-3px); }
        .coll-card:hover .product-photo { transform: scale(1.015); }
        .coll-arrow {
          position: absolute; right: 16px; bottom: 16px;
          width: 48px; height: 48px; border-radius: 50%;
          background: var(--bone); display: flex; align-items: center; justify-content: center;
          font-family: var(--mono); font-size: 14px;
          box-shadow: 0 8px 24px rgba(0,0,0,0.12);
          transition: transform .35s var(--ease), background .35s var(--ease);
          z-index: 3;
        }
        .coll-card:hover .coll-arrow { background: var(--ink); color: var(--bone); transform: scale(1.08); }
        .coll-card:hover .coll-arrow .arr { transform: translateX(2px); }
        .coll-arrow .arr { transition: transform .35s var(--ease); display: inline-block; }

        @media (max-width: 900px) {
          .coll-head-right { text-align: left; padding-bottom: 0; }
          .coll-card,
          .coll-card.reverse {
            grid-template-columns: 1fr;
            gap: 20px;
            padding: 36px 0;
          }
          .coll-card.reverse .coll-meta,
          .coll-card.reverse .coll-center,
          .coll-card.reverse .coll-img { order: unset; text-align: left; }
          .coll-card.reverse .coll-yr,
          .coll-card.reverse .coll-edition,
          .coll-card.reverse .coll-foot { justify-content: flex-start; flex-direction: row; }
          .coll-card.reverse .coll-sub { margin-left: 0; }
          .coll-meta { flex-direction: row; align-items: center; gap: 14px; padding-top: 0; }
          .coll-edition { align-items: center; }
          .coll-arrow { width: 40px; height: 40px; right: 12px; bottom: 12px; }
        }
      `}</style>
    </main>
  );
}
