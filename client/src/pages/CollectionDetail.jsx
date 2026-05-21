import { Reveal, Footer, ProductPhoto, SectionIndex, navigate } from '../components';
import { COLLECTIONS, PRODUCTS, fmtPrice } from '../data';

export default function CollectionDetail({ id }) {
  const idx = COLLECTIONS.findIndex(c => c.id === id);
  const c = COLLECTIONS[idx >= 0 ? idx : 0];
  const prev = COLLECTIONS[idx + 1]; // older (list is current-first)
  const next = COLLECTIONS[idx - 1]; // newer
  const productsInColl = c.products.map(pid => PRODUCTS.find(p => p.id === pid)).filter(Boolean);

  return (
    <main className="page-enter">
      {/* Hero */}
      <section style={{ position: 'relative', padding: '0 var(--gx)' }}>
        <div style={{
          position: 'relative',
          minHeight: 'min(720px, 92vh)',
          background: `linear-gradient(165deg, ${c.palette[0]} 0%, ${c.palette[1]} 60%, ${c.palette[2]} 100%)`,
          marginTop: 0,
          overflow: 'hidden',
          color: c.tone === 'ink' ? 'var(--bone)' : 'var(--ink)',
        }}>
          <div className="grain" style={{ position: 'absolute', inset: 0, backgroundImage: 'radial-gradient(rgba(255,255,255,0.05) 1px, transparent 1px), radial-gradient(rgba(0,0,0,0.06) 1px, transparent 1px)', backgroundSize: '3px 3px, 5px 5px', mixBlendMode: 'overlay', opacity: 0.7 }} />

          {/* Top metadata */}
          <div className="coll-d-top">
            <div>
              <div className="eyebrow" style={{ color: c.tone === 'ink' ? 'rgba(243,239,231,0.6)' : 'rgba(12,11,9,0.55)' }}>Edition {c.n}</div>
              <div className="eyebrow" style={{ marginTop: 6, color: c.tone === 'ink' ? 'rgba(243,239,231,0.6)' : 'rgba(12,11,9,0.55)' }}>{c.season} {c.year}</div>
            </div>
            <div style={{ textAlign: 'right' }}>
              <div className="eyebrow" style={{ color: c.tone === 'ink' ? 'rgba(243,239,231,0.6)' : 'rgba(12,11,9,0.55)' }}>{c.pieces} pieces</div>
              <div className="eyebrow" style={{ marginTop: 6, color: c.tone === 'ink' ? 'rgba(243,239,231,0.6)' : 'rgba(12,11,9,0.55)' }}>
                {c.status === 'current' ? 'Now released' : c.status === 'archive' ? 'Archived' : 'Available'}
              </div>
            </div>
          </div>

          {/* Sculptural mark */}
          <div style={{ position: 'absolute', left: '50%', top: '52%', transform: 'translate(-50%,-50%)', width: 'min(360px, 50vw)', aspectRatio: '1/1', opacity: 0.55 }}>
            <ObjSilhouette kind={c.kind} stroke={c.tone === 'ink' ? 'rgba(217,209,191,0.6)' : 'rgba(12,11,9,0.45)'} />
          </div>

          {/* Title block */}
          <div className="coll-d-title">
            <Reveal>
              <div className="eyebrow" style={{ marginBottom: 24, color: c.tone === 'ink' ? 'rgba(243,239,231,0.7)' : 'var(--pewter)' }}>
                <span style={{ fontFamily: 'var(--serif)', fontStyle: 'italic', fontSize: 18, textTransform: 'none', letterSpacing: 0, fontWeight: 400 }}>
                  the {c.year}{c.season.toLowerCase()} edition
                </span>
              </div>
              <h1 className="display" style={{ fontSize: 'clamp(64px, 13vw, 168px)', lineHeight: 0.86, letterSpacing: '-0.025em' }}>
                {c.title.includes(' ') ? (
                  <>
                    {c.title.split(' ').slice(0, -1).join(' ')}<br/>
                    <span className="display-italic" style={{ color: c.tone === 'ink' ? 'var(--champagne)' : 'var(--pewter)' }}>{c.title.split(' ').slice(-1)[0]}.</span>
                  </>
                ) : (
                  <span className="display-italic">{c.title}.</span>
                )}
              </h1>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Manifesto */}
      <section style={{ padding: 'clamp(80px, 12vw, 140px) var(--gx) 0' }}>
        <div className="coll-d-manifesto">
          <Reveal><SectionIndex num="01" label={`${c.season} ${c.year} · Note`} /></Reveal>
          <Reveal delay={120}>
            <p className="display" style={{ fontSize: 'clamp(28px, 4vw, 48px)', lineHeight: 1.15, letterSpacing: '-0.01em' }}>
              <span className="display-italic">"</span>{c.sub}<span className="display-italic">"</span>
            </p>
            <div className="eyebrow" style={{ marginTop: 32 }}>— Atelier note, {c.season} {c.year}</div>
          </Reveal>
        </div>
      </section>

      {/* Palette + facts strip */}
      <section style={{ padding: 'clamp(80px, 10vw, 120px) var(--gx) 0' }}>
        <div className="hr-strong" />
        <div className="coll-d-facts">
          <Reveal>
            <div className="eyebrow" style={{ marginBottom: 18 }}>Palette</div>
            <div style={{ display: 'flex', gap: 8 }}>
              {c.palette.map((p, i) => (
                <div key={i} style={{ flex: 1, height: 80, background: p, border: '1px solid var(--line-soft)' }}>
                  <div style={{ padding: '8px 10px', fontFamily: 'var(--mono)', fontSize: 9, color: i === c.palette.length - 1 && c.tone === 'ink' ? 'rgba(243,239,231,0.7)' : 'rgba(12,11,9,0.5)', letterSpacing: '0.12em' }}>{p.toUpperCase()}</div>
                </div>
              ))}
            </div>
          </Reveal>
          <Reveal delay={80}>
            <div className="eyebrow" style={{ marginBottom: 18 }}>Edition</div>
            <div style={{ borderTop: '1px solid var(--line-soft)' }}>
              {[
                ['Released', `${c.season === 'SS' ? 'March' : 'September'} 20${c.year}`],
                ['Pieces',  `${c.pieces} individually numbered`],
                ['Cast',    'Lost-wax, Seoul atelier'],
                ['Status',  c.status === 'current' ? 'Now available' : c.status === 'archive' ? 'Archive — made to order' : 'Available'],
              ].map(([k, v], i) => (
                <div key={i} style={{ display: 'flex', justifyContent: 'space-between', padding: '14px 0', borderBottom: '1px solid var(--line-soft)' }}>
                  <div className="eyebrow">{k}</div>
                  <div style={{ fontFamily: 'var(--serif)', fontSize: 18 }}>{v}</div>
                </div>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      {/* Pieces from this edition */}
      <section style={{ padding: 'clamp(100px, 14vw, 160px) var(--gx) 0' }}>
        <Reveal><div style={{ marginBottom: 60 }}><SectionIndex num="02" label="Pieces from this edition" /></div></Reveal>
        <div className="coll-d-pieces">
          {productsInColl.map((p, i) => (
            <Reveal key={p.id + i} delay={Math.min(i * 60, 240)}>
              <a className="product-card" onClick={() => navigate(`/shop/${p.id}`)}>
                <ProductPhoto tone={p.tone} kind={p.kind} refLabel={p.ref.split('-').pop()} topR={`E${c.n}`} ratio="4/5" />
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
      </section>

      {/* Mood triptych */}
      <section style={{ padding: 'clamp(120px, 16vw, 160px) var(--gx) 0' }}>
        <Reveal><div style={{ marginBottom: 60 }}><SectionIndex num="03" label="Atelier mood" /></div></Reveal>
        <div className="coll-d-mood">
          {[
            { tone: c.tone, kind: c.kind, ratio: '3/4', cap: 'Bench study, morning', topR: '01' },
            { tone: c.tone === 'ink' ? 'warm' : 'ink', kind: c.kind, ratio: '4/5', cap: 'Casting week', topR: '02' },
            { tone: 'warm', kind: c.kind, ratio: '3/4', cap: 'Finished, on cloth', topR: '03' },
          ].map((m, i) => (
            <Reveal key={i} delay={i * 100}>
              <div style={{ paddingTop: [0, 64, 32][i] }}>
                <ProductPhoto tone={m.tone} kind={m.kind} refLabel={m.topR} topR={c.title.toUpperCase()} ratio={m.ratio} />
                <div className="eyebrow" style={{ marginTop: 14 }}>{m.cap}</div>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* Prev / Next */}
      <section style={{ padding: 'clamp(120px, 16vw, 160px) var(--gx) 60px' }}>
        <div className="hr-strong" style={{ marginBottom: 40 }} />
        <div className="coll-d-nav">
          <a className="nav-link" style={{ opacity: prev ? 1 : 0.35, pointerEvents: prev ? 'auto' : 'none' }} onClick={() => prev && navigate(`/collections/${prev.id}`)}>
            <div className="eyebrow">← Previous</div>
            {prev ? (
              <>
                <h3 className="display" style={{ fontSize: 'clamp(28px, 3.5vw, 44px)', marginTop: 14 }}>
                  {prev.title.split(' ').slice(0, -1).join(' ')} <span className="display-italic">{prev.title.split(' ').slice(-1)[0]}</span>
                </h3>
                <div className="eyebrow" style={{ marginTop: 8 }}>{prev.season} {prev.year} · Edition {prev.n}</div>
              </>
            ) : <div className="eyebrow" style={{ marginTop: 14 }}>Start of archive</div>}
          </a>
          <a className="nav-link" style={{ textAlign: 'right', opacity: next ? 1 : 0.35, pointerEvents: next ? 'auto' : 'none' }} onClick={() => next && navigate(`/collections/${next.id}`)}>
            <div className="eyebrow">Next →</div>
            {next ? (
              <>
                <h3 className="display" style={{ fontSize: 'clamp(28px, 3.5vw, 44px)', marginTop: 14 }}>
                  {next.title.split(' ').slice(0, -1).join(' ')} <span className="display-italic">{next.title.split(' ').slice(-1)[0]}</span>
                </h3>
                <div className="eyebrow" style={{ marginTop: 8 }}>{next.season} {next.year} · Edition {next.n}</div>
              </>
            ) : <div className="eyebrow" style={{ marginTop: 14 }}>Latest edition</div>}
          </a>
        </div>

        <div style={{ display: 'flex', justifyContent: 'center', marginTop: 80 }}>
          <button className="btn ghost" onClick={() => navigate('/collections')}>All editions <span className="arr">→</span></button>
        </div>
      </section>

      <Footer />

      <style>{`
        .coll-d-top {
          position: relative; display: flex; justify-content: space-between;
          padding: calc(var(--nav-h) + 28px) clamp(24px, 4vw, 48px) 0;
          font-family: var(--mono);
        }
        .coll-d-title {
          position: absolute; bottom: clamp(40px, 6vw, 80px); left: clamp(24px, 4vw, 48px); right: clamp(24px, 4vw, 48px);
        }
        .coll-d-manifesto { display: grid; grid-template-columns: 280px 1fr; gap: clamp(40px, 6vw, 80px); align-items: start; }
        .coll-d-facts { display: grid; grid-template-columns: 1fr 1fr; gap: clamp(40px, 6vw, 80px); padding: 60px 0; }
        .coll-d-pieces { display: grid; grid-template-columns: repeat(4, 1fr); gap: clamp(24px, 3vw, 40px); }
        .coll-d-mood { display: grid; grid-template-columns: repeat(3, 1fr); gap: 24px; align-items: start; }
        .coll-d-nav { display: grid; grid-template-columns: 1fr 1fr; gap: clamp(40px, 6vw, 80px); }
        .nav-link { cursor: pointer; display: block; padding: 8px 0; transition: opacity .3s var(--ease); }
        .nav-link:hover { opacity: 0.7; }

        @media (max-width: 900px) {
          .coll-d-manifesto, .coll-d-facts, .coll-d-nav { grid-template-columns: 1fr; }
          .coll-d-pieces { grid-template-columns: 1fr 1fr; }
          .coll-d-mood { grid-template-columns: 1fr; gap: 32px; }
          .coll-d-mood > * > div { padding-top: 0 !important; }
        }
      `}</style>
    </main>
  );
}
