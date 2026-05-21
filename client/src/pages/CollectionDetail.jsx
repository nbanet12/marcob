import { Reveal, Footer, ProductPhoto, SectionIndex, ObjSilhouette, navigate } from '../components';
import {
  COLLECTIONS,
  getCollection,
  getCollectionProducts,
  splitCollectionTitle,
  seasonRelease,
  fmtPrice,
} from '../data';

const COLLECTIONS_LIST = COLLECTIONS;
function collectionIndex(id) {
  return COLLECTIONS_LIST.findIndex((col) => col.id === id);
}

function heroMetaColor(c, light) {
  if (c.tone === 'ink') return light ? 'rgba(243,239,231,0.72)' : 'rgba(243,239,231,0.55)';
  return light ? 'var(--pewter)' : 'rgba(12,11,9,0.55)';
}

export default function CollectionDetail({ id }) {
  const c = getCollection(id);

  if (!c) {
    return (
      <main className="page-enter">
        <section style={{ padding: 'calc(var(--nav-h) + 120px) var(--gx)', textAlign: 'center' }}>
          <div className="eyebrow" style={{ marginBottom: 24 }}>Collections</div>
          <h1 className="display" style={{ fontSize: 'clamp(40px, 8vw, 72px)', marginBottom: 20 }}>Edition not found</h1>
          <p style={{ fontSize: 14, color: 'var(--ink-2)', marginBottom: 40 }}>This archive entry does not exist.</p>
          <button type="button" className="btn ghost" onClick={() => navigate('/collections')}>
            All editions <span className="arr">→</span>
          </button>
        </section>
        <Footer />
      </main>
    );
  }

  const idx = collectionIndex(c.id);
  const prev = idx >= 0 ? COLLECTIONS_LIST[idx + 1] : null;
  const next = idx > 0 ? COLLECTIONS_LIST[idx - 1] : null;
  const productsInColl = getCollectionProducts(c);
  const { lead, italic } = splitCollectionTitle(c.title);
  const darkHero = c.tone === 'ink';
  const statusLabel = c.status === 'current' ? 'Now released' : c.status === 'archive' ? 'Archive — made to order' : 'Available';

  return (
    <main className="page-enter coll-ed">
      {/* Hero */}
      <section className="coll-ed-hero-wrap">
        <div
          className="coll-ed-hero"
          style={{
            background: `linear-gradient(165deg, ${c.palette[0]} 0%, ${c.palette[1]} 55%, ${c.palette[2]} 100%)`,
            color: darkHero ? 'var(--bone)' : 'var(--ink)',
          }}
        >
          <div className="coll-ed-grain" aria-hidden="true" />

          <div className="coll-ed-top">
            <div>
              <div className="eyebrow" style={{ color: heroMetaColor(c) }}>Edition {c.n}</div>
              <div className="eyebrow" style={{ marginTop: 6, color: heroMetaColor(c) }}>{c.season} {c.year}</div>
            </div>
            <div style={{ textAlign: 'right' }}>
              <div className="eyebrow" style={{ color: heroMetaColor(c) }}>{c.pieces} pieces</div>
              <div className="eyebrow" style={{ marginTop: 6, color: heroMetaColor(c) }}>{statusLabel}</div>
            </div>
          </div>

          <div className="coll-ed-mark">
            <ObjSilhouette
              kind={c.kind}
              stroke={darkHero ? 'rgba(217,209,191,0.55)' : 'rgba(12,11,9,0.4)'}
            />
          </div>

          <div className="coll-ed-title">
            <Reveal>
              <div className="eyebrow" style={{ marginBottom: 20, color: heroMetaColor(c, true) }}>
                <span className="coll-ed-season-label">the {c.year}{c.season.toLowerCase()} edition</span>
              </div>
              <p className="eyebrow" style={{ marginBottom: 16, color: heroMetaColor(c, true) }}>{c.tagline}</p>
              <h1 className="display coll-ed-h1">
                {lead ? (
                  <>
                    {lead}
                    <br />
                    <span className="display-italic" style={{ color: darkHero ? 'var(--champagne)' : 'var(--pewter)' }}>
                      {italic}.
                    </span>
                  </>
                ) : (
                  <span className="display-italic">{italic}.</span>
                )}
              </h1>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Manifesto */}
      <section className="coll-ed-section">
        <div className="coll-ed-manifesto">
          <Reveal>
            <SectionIndex num="01" label={`${c.season} ${c.year} · Note`} />
          </Reveal>
          <Reveal delay={100}>
            <p className="display coll-ed-quote">
              <span className="display-italic">"</span>
              {c.sub}
              <span className="display-italic">"</span>
            </p>
            <p style={{ fontSize: 14, lineHeight: 1.75, color: 'var(--ink-2)', marginTop: 28, maxWidth: 560 }}>
              {c.note}
            </p>
            <div className="eyebrow" style={{ marginTop: 28 }}>— Atelier note · {seasonRelease(c.season, c.year)}</div>
          </Reveal>
        </div>
      </section>

      {/* Edition principles */}
      <section className="coll-ed-section coll-ed-section-tight">
        <Reveal>
          <div style={{ marginBottom: 56 }}>
            <SectionIndex num="02" label="Edition principles" />
          </div>
        </Reveal>
        <div className="coll-ed-principles">
          {c.highlights.map((h, i) => (
            <Reveal key={h.n} delay={i * 90}>
              <div className="num coll-ed-principle-num">{h.n}</div>
              <h3 className="display coll-ed-principle-h">{h.h}</h3>
              <p style={{ fontSize: 14, lineHeight: 1.7, color: 'var(--ink-2)' }}>{h.body}</p>
            </Reveal>
          ))}
        </div>
      </section>

      {/* Palette + facts */}
      <section className="coll-ed-section">
        <div className="hr-strong" />
        <div className="coll-ed-facts">
          <Reveal>
            <div className="eyebrow" style={{ marginBottom: 18 }}>Palette</div>
            <div className="coll-ed-palette">
              {c.palette.map((p, i) => (
                <div key={p} className="coll-ed-swatch" style={{ background: p }}>
                  <span>{p.toUpperCase()}</span>
                </div>
              ))}
            </div>
          </Reveal>
          <Reveal delay={80}>
            <div className="eyebrow" style={{ marginBottom: 18 }}>Edition</div>
            <dl className="coll-ed-spec">
              {[
                ['Released', seasonRelease(c.season, c.year)],
                ['Pieces', `${c.pieces} individually numbered`],
                ['Focus', c.focus],
                ['Cast', 'Lost-wax, Seoul atelier'],
                ['Status', statusLabel],
              ].map(([k, v]) => (
                <div key={k} className="coll-ed-spec-row">
                  <dt className="eyebrow">{k}</dt>
                  <dd>{v}</dd>
                </div>
              ))}
            </dl>
          </Reveal>
        </div>
      </section>

      {/* Pieces */}
      <section className="coll-ed-section">
        <Reveal>
          <div style={{ marginBottom: 56 }}>
            <SectionIndex num="03" label="Pieces from this edition" />
          </div>
        </Reveal>
        <div className="coll-ed-pieces">
          {productsInColl.map((p, i) => (
            <Reveal key={p.id} delay={Math.min(i * 60, 240)}>
              <a className="product-card" onClick={() => navigate(`/shop/${p.id}`)}>
                <ProductPhoto
                  tone={p.tone}
                  kind={p.kind}
                  refLabel={p.ref.split('-').pop()}
                  topR={`E${c.n}`}
                  ratio="4/5"
                />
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
        {productsInColl.length === 0 && (
          <p className="eyebrow" style={{ marginTop: 24 }}>Pieces from this edition are being catalogued.</p>
        )}
      </section>

      {/* Dark interlude for ink editions */}
      {darkHero && (
        <section style={{ padding: '0 var(--gx)' }}>
          <Reveal>
            <div
              className="coll-ed-cinema"
              style={{
                background: `linear-gradient(180deg, ${c.palette[0]} 0%, ${c.palette[2]} 100%)`,
              }}
            >
              <div className="coll-ed-grain" aria-hidden="true" />
              <div className="coll-ed-mark" style={{ opacity: 0.35, width: 'min(280px, 40vw)' }}>
                <ObjSilhouette kind={c.kind} stroke="rgba(217,209,191,0.5)" />
              </div>
              <div className="coll-ed-cinema-cap">
                <div className="eyebrow" style={{ color: 'rgba(217,209,191,0.6)', marginBottom: 8 }}>
                  Studio film · Edition {c.n}
                </div>
                <div style={{ fontFamily: 'var(--serif)', fontSize: 'clamp(18px, 2vw, 24px)', fontStyle: 'italic', color: 'var(--bone)' }}>
                  "{c.tagline}"
                </div>
              </div>
            </div>
          </Reveal>
        </section>
      )}

      {/* Mood */}
      <section className="coll-ed-section">
        <Reveal>
          <div style={{ marginBottom: 56 }}>
            <SectionIndex num={darkHero ? '04' : '04'} label="Atelier mood" />
          </div>
        </Reveal>
        <div className="coll-ed-mood">
          {c.mood.map((m, i) => (
            <Reveal key={m.cap} delay={i * 100}>
              <div className="coll-ed-mood-cell" style={{ paddingTop: [0, 48, 24][i] }}>
                <ProductPhoto
                  tone={m.tone ?? c.tone}
                  kind={m.kind ?? c.kind}
                  refLabel={String(i + 1).padStart(2, '0')}
                  topR={c.title.toUpperCase()}
                  ratio={m.ratio ?? '3/4'}
                />
                <div className="eyebrow" style={{ marginTop: 14 }}>{m.cap}</div>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* Prev / Next */}
      <section className="coll-ed-section coll-ed-nav-section">
        <div className="hr-strong" style={{ marginBottom: 40 }} />
        <div className="coll-ed-nav">
          <a
            className="coll-ed-nav-link"
            style={{ opacity: prev ? 1 : 0.35, pointerEvents: prev ? 'auto' : 'none' }}
            onClick={() => prev && navigate(`/collections/${prev.id}`)}
          >
            <div className="eyebrow">← Previous</div>
            {prev ? (
              <>
                <h3 className="display coll-ed-nav-title">
                  {splitCollectionTitle(prev.title).lead}{' '}
                  <span className="display-italic">{splitCollectionTitle(prev.title).italic}</span>
                </h3>
                <div className="eyebrow" style={{ marginTop: 8 }}>
                  {prev.season} {prev.year} · Edition {prev.n}
                </div>
              </>
            ) : (
              <div className="eyebrow" style={{ marginTop: 14 }}>Start of archive</div>
            )}
          </a>
          <a
            className="coll-ed-nav-link coll-ed-nav-link-right"
            style={{ opacity: next ? 1 : 0.35, pointerEvents: next ? 'auto' : 'none' }}
            onClick={() => next && navigate(`/collections/${next.id}`)}
          >
            <div className="eyebrow">Next →</div>
            {next ? (
              <>
                <h3 className="display coll-ed-nav-title">
                  {splitCollectionTitle(next.title).lead}{' '}
                  <span className="display-italic">{splitCollectionTitle(next.title).italic}</span>
                </h3>
                <div className="eyebrow" style={{ marginTop: 8 }}>
                  {next.season} {next.year} · Edition {next.n}
                </div>
              </>
            ) : (
              <div className="eyebrow" style={{ marginTop: 14 }}>Latest edition</div>
            )}
          </a>
        </div>
        <div className="coll-ed-back">
          <button type="button" className="btn ghost" onClick={() => navigate('/collections')}>
            All editions <span className="arr">→</span>
          </button>
          <button type="button" className="btn dark" onClick={() => navigate('/shop')}>
            Shop the collection <span className="arr">→</span>
          </button>
        </div>
      </section>

      <Footer />

      <style>{`
        .coll-ed-hero-wrap { padding: 0 var(--gx); }
        .coll-ed-hero {
          position: relative; min-height: min(720px, 92vh); overflow: hidden;
        }
        .coll-ed-grain {
          position: absolute; inset: 0; pointer-events: none; mix-blend-mode: overlay;
          opacity: var(--grain-opacity, 0.7);
          background-image:
            radial-gradient(rgba(255,255,255,0.04) 1px, transparent 1px),
            radial-gradient(rgba(0,0,0,0.05) 1px, transparent 1px);
          background-size: 3px 3px, 5px 5px;
        }
        .coll-ed-top {
          position: relative; display: flex; justify-content: space-between;
          padding: calc(var(--nav-h) + 28px) clamp(24px, 4vw, 48px) 0;
        }
        .coll-ed-mark {
          position: absolute; left: 50%; top: 52%; transform: translate(-50%, -50%);
          width: min(360px, 50vw); aspect-ratio: 1/1; opacity: 0.5;
        }
        .coll-ed-mark svg { width: 100%; height: 100%; }
        .coll-ed-title {
          position: absolute; bottom: clamp(40px, 6vw, 80px);
          left: clamp(24px, 4vw, 48px); right: clamp(24px, 4vw, 48px);
        }
        .coll-ed-season-label {
          font-family: var(--serif); font-style: italic; font-size: 18px;
          text-transform: none; letter-spacing: 0; font-weight: 400;
        }
        .coll-ed-h1 {
          font-size: clamp(64px, 13vw, 168px); line-height: 0.86; letter-spacing: -0.025em;
        }

        .coll-ed-section {
          padding: clamp(80px, 12vw, 140px) var(--gx) 0;
        }
        .coll-ed-section-tight { padding-top: clamp(60px, 8vw, 100px); }

        .coll-ed-manifesto {
          display: grid; grid-template-columns: 280px 1fr;
          gap: clamp(40px, 6vw, 80px); align-items: start;
        }
        .coll-ed-quote {
          font-size: clamp(28px, 4vw, 48px); line-height: 1.15; letter-spacing: -0.01em;
        }

        .coll-ed-principles {
          display: grid; grid-template-columns: repeat(3, 1fr);
          gap: clamp(32px, 5vw, 64px);
        }
        .coll-ed-principle-num {
          font-size: clamp(48px, 6vw, 64px); color: var(--pewter-2);
          font-family: var(--serif); font-weight: 300; margin-bottom: 20px;
        }
        .coll-ed-principle-h {
          font-size: clamp(22px, 3vw, 30px); line-height: 1.1; margin-bottom: 16px;
        }

        .coll-ed-facts {
          display: grid; grid-template-columns: 1fr 1fr;
          gap: clamp(40px, 6vw, 80px); padding: 56px 0 0;
        }
        .coll-ed-palette { display: flex; gap: 8px; }
        .coll-ed-swatch {
          flex: 1; height: 88px; border: 1px solid var(--line-soft);
          display: flex; align-items: flex-end;
        }
        .coll-ed-swatch span {
          padding: 8px 10px; font-family: var(--mono); font-size: 9px;
          letter-spacing: 0.12em; color: rgba(12,11,9,0.5);
        }
        .coll-ed-spec { border-top: 1px solid var(--line-soft); }
        .coll-ed-spec-row {
          display: flex; justify-content: space-between; gap: 24px;
          padding: 14px 0; border-bottom: 1px solid var(--line-soft);
        }
        .coll-ed-spec-row dd {
          font-family: var(--serif); font-size: 18px; text-align: right;
        }

        .coll-ed-pieces {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(min(100%, 220px), 1fr));
          gap: clamp(24px, 3vw, 40px);
        }

        .coll-ed-cinema {
          position: relative; height: clamp(360px, 50vw, 520px);
          overflow: hidden; color: var(--bone);
        }
        .coll-ed-cinema-cap {
          position: absolute; bottom: clamp(28px, 4vw, 40px);
          left: clamp(28px, 4vw, 40px); right: clamp(28px, 4vw, 40px);
        }

        .coll-ed-mood {
          display: grid; grid-template-columns: repeat(3, 1fr);
          gap: 24px; align-items: start;
        }

        .coll-ed-nav {
          display: grid; grid-template-columns: 1fr 1fr;
          gap: clamp(40px, 6vw, 80px);
        }
        .coll-ed-nav-link {
          cursor: pointer; display: block; padding: 8px 0;
          transition: opacity .3s var(--ease);
        }
        .coll-ed-nav-link:hover { opacity: 0.65; }
        .coll-ed-nav-link-right { text-align: right; }
        .coll-ed-nav-title {
          font-size: clamp(28px, 3.5vw, 44px); margin-top: 14; line-height: 1.05;
        }
        .coll-ed-back {
          display: flex; flex-wrap: wrap; justify-content: center;
          gap: 16px; margin-top: 72px;
        }
        .coll-ed-nav-section { padding-bottom: 60px; }

        @media (max-width: 900px) {
          .coll-ed-manifesto, .coll-ed-facts, .coll-ed-nav { grid-template-columns: 1fr; }
          .coll-ed-principles { grid-template-columns: 1fr; gap: 48px; }
          .coll-ed-pieces { grid-template-columns: 1fr 1fr; }
          .coll-ed-mood { grid-template-columns: 1fr; gap: 40px; }
          .coll-ed-mood-cell { padding-top: 0 !important; }
          .coll-ed-nav-link-right { text-align: left; }
          .coll-ed-spec-row dd { text-align: left; }
        }
      `}</style>
    </main>
  );
}
