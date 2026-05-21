import {
  Reveal, Footer, ProductPhoto, SectionIndex, Marquee, navigate,
} from '../components';
import EditablePhotoSlot from '../components/EditablePhotoSlot';
import { useHomeImageEdit, HOME_IMAGE_SLOTS } from '../context/HomeImageEdit';
import { fmtPrice } from '../data';

export default function Home() {
  const { editMode, pickSlot, getImage } = useHomeImageEdit();
  const heroSrc = editMode ? getImage(HOME_IMAGE_SLOTS.hero) : null;

  const cardLink = (path, e) => {
    if (editMode) {
      e.preventDefault();
      return;
    }
    navigate(path);
  };

  return (
    <main className="page-enter">
      {/* ===== HERO ===== */}
      <section style={{ position: 'relative', minHeight: 'min(920px, 100vh)', padding: '0 var(--gx)' }}>
        <div
          className={`home-hero-visual${editMode ? ' home-hero-visual--edit' : ''}`}
          style={{
            position: 'absolute',
            inset: '0 var(--gx)',
            background: heroSrc ? '#0c0b09' : 'linear-gradient(180deg, #e8e2d5 0%, #d4cab8 55%, #b8ab93 100%)',
          }}
          onClick={editMode ? (e) => { e.preventDefault(); pickSlot(HOME_IMAGE_SLOTS.hero); } : undefined}
          onKeyDown={editMode ? (e) => e.key === 'Enter' && pickSlot(HOME_IMAGE_SLOTS.hero) : undefined}
          role={editMode ? 'button' : undefined}
          tabIndex={editMode ? 0 : undefined}
        >
          {heroSrc ? (
            <img className="home-hero-img" src={heroSrc} alt="" />
          ) : (
            <>
              <div style={{
                position: 'absolute', inset: 0,
                backgroundImage: 'radial-gradient(rgba(255,255,255,0.06) 1px, transparent 1px), radial-gradient(rgba(0,0,0,0.05) 1px, transparent 1px)',
                backgroundSize: '3px 3px, 5px 5px', mixBlendMode: 'overlay', opacity: 0.6,
              }} />
              <div style={{
                position: 'absolute', left: '50%', top: '52%', transform: 'translate(-50%,-50%)',
                width: 'min(520px, 70vw)', aspectRatio: '1/1',
              }}>
                <svg viewBox="0 0 200 200" style={{ width: '100%', height: '100%', opacity: 0.9 }}>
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
              <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(ellipse at center, transparent 40%, rgba(0,0,0,0.18) 100%)' }} />
            </>
          )}
          {editMode && (
            <span className="editable-photo-badge" style={{ left: '50%', bottom: 24, transform: 'translateX(-50%)' }}>
              {heroSrc ? 'Tap to change hero' : 'Tap to add hero image'}
            </span>
          )}
        </div>

        {/* Top corner metadata */}
        <div style={{ position: 'relative', paddingTop: 'calc(var(--nav-h) + 28px)', display: 'flex', justifyContent: 'space-between', fontFamily: 'var(--mono)', fontSize: 10, letterSpacing: '0.18em', textTransform: 'uppercase', color: 'rgba(12,11,9,0.55)' }}>
          <div>
            <div>FW 26 · EDITION 04</div>
            <div style={{ marginTop: 6 }}>SEOUL — MILAN</div>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div>N° 037 / 240</div>
            <div style={{ marginTop: 6 }}>14K · HAND-FINISHED</div>
          </div>
        </div>

        {/* Title (sits low) */}
        <div style={{ position: 'relative', marginTop: 'clamp(40px, 12vw, 180px)', paddingBottom: 80, display: 'grid', gridTemplateColumns: '1fr', gap: 40 }}>
          <Reveal>
            <div className="eyebrow" style={{ marginBottom: 24 }}>The new edition</div>
            <h1 className="display" style={{ fontSize: 'clamp(72px, 13vw, 168px)', lineHeight: 0.86, letterSpacing: '-0.025em' }}>
              Quiet<br/>
              <span className="display-italic" style={{ color: 'var(--pewter)' }}>objects.</span>
            </h1>
          </Reveal>
          <Reveal delay={120}>
            <div style={{ maxWidth: 380, marginLeft: 'auto' }}>
              <p style={{ fontSize: 14, lineHeight: 1.65, color: 'var(--ink-2)' }}>
                A study in restraint. Twelve sculptural pieces, cast in solid gold and matte silver, finished by hand in our Seoul atelier.
              </p>
              <button className="btn dark" style={{ marginTop: 28 }} onClick={() => navigate('/shop')}>
                Enter the edition <span className="arr">→</span>
              </button>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ===== Marquee ===== */}
      <div style={{ borderTop: '1px solid var(--line)', borderBottom: '1px solid var(--line)', padding: '22px 0', overflow: 'hidden' }}>
        <Marquee items={[
          'Edition 04 — now released', '·',
          'Complimentary engraving on solid gold', '·',
          'Atelier visits by appointment', '·',
          'Hand-finished in Seoul, since 2018', '·',
          'Worldwide shipping, signed delivery', '·',
        ]} />
      </div>

      {/* ===== Featured pieces — asymmetric editorial grid ===== */}
      <section style={{ padding: '120px var(--gx) 0' }}>
        <Reveal>
          <div className="home-intro" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: 80, gap: 32, flexWrap: 'wrap' }}>
            <SectionIndex num="01" label="The Edition" />
            <h2 className="display" style={{ fontSize: 'clamp(28px, 4vw, 56px)', lineHeight: 0.95, maxWidth: 540, textAlign: 'right' }}>
              Twelve pieces, <span className="display-italic">made slowly,</span> meant to be worn for years.
            </h2>
          </div>
        </Reveal>

        <div className="featured-grid">
          <Reveal className="card-a">
            <a className="product-card" onClick={(e) => cardLink('/shop/halo-narrow', e)}>
              <EditablePhotoSlot slotId={HOME_IMAGE_SLOTS.cardA} ratio="4/5">
                <ProductPhoto tone="bone" kind="ring" refLabel="N° 01" topR="EDITION 04" botL="14K GOLD" botR="HAND-FINISHED" ratio="4/5" />
              </EditablePhotoSlot>
              <div className="product-info">
                <div>
                  <div className="name">Halo, narrow</div>
                  <div className="ref">OBJ-R-014 · solid 14k</div>
                </div>
                <div className="price">{fmtPrice(1240000)}</div>
              </div>
            </a>
          </Reveal>

          <Reveal delay={120} className="card-quote">
            <div className="eyebrow" style={{ marginBottom: 18 }}>N° 02</div>
            <p className="display" style={{ fontSize: 'clamp(20px, 1.9vw, 28px)', lineHeight: 1.2, color: 'var(--ink-2)' }}>
              <span className="display-italic">"</span>The hand of the maker is visible — small irregularities are part of the object.<span className="display-italic">"</span>
            </p>
            <div className="eyebrow" style={{ marginTop: 22 }}>— Atelier note</div>
          </Reveal>

          <Reveal delay={200} className="card-b">
            <a className="product-card" onClick={(e) => cardLink('/shop/drop-oblong', e)}>
              <EditablePhotoSlot slotId={HOME_IMAGE_SLOTS.cardB} ratio="3/4">
                <ProductPhoto tone="ink" kind="earring" refLabel="N° 02" topR="MATTE SILVER" botL="PAIR" botR="STERLING 925" ratio="3/4" />
              </EditablePhotoSlot>
              <div className="product-info">
                <div>
                  <div className="name">Drop, oblong</div>
                  <div className="ref">OBJ-E-002 · sterling</div>
                </div>
                <div className="price">{fmtPrice(480000)}</div>
              </div>
            </a>
          </Reveal>

          <Reveal className="card-c">
            <a className="product-card" onClick={(e) => cardLink('/shop/anchor-chain', e)}>
              <EditablePhotoSlot slotId={HOME_IMAGE_SLOTS.cardC} ratio="3/4">
                <ProductPhoto tone="stone" kind="chain" refLabel="N° 03" topR="WORN ON BODY" botL="45 CM" botR="14K GOLD" ratio="3/4" />
              </EditablePhotoSlot>
              <div className="product-info">
                <div>
                  <div className="name">Anchor chain</div>
                  <div className="ref">OBJ-N-008 · 45 cm</div>
                </div>
                <div className="price">{fmtPrice(2180000)}</div>
              </div>
            </a>
          </Reveal>

          <Reveal delay={100} className="card-d">
            <a className="product-card" onClick={(e) => cardLink('/shop/vessel-cuff', e)}>
              <EditablePhotoSlot slotId={HOME_IMAGE_SLOTS.cardD} ratio="4/5">
                <ProductPhoto tone="warm" kind="cuff" refLabel="N° 04" topR="ONE SIZE" botL="ATELIER 01" botR="BRASS / GOLD-PLATED" ratio="4/5" />
              </EditablePhotoSlot>
              <div className="product-info">
                <div>
                  <div className="name">Vessel cuff</div>
                  <div className="ref">OBJ-B-021 · brass</div>
                </div>
                <div className="price">{fmtPrice(690000)}</div>
              </div>
            </a>
          </Reveal>

          <Reveal delay={200} className="card-e">
            <a className="product-card" onClick={(e) => cardLink('/shop/talisman-small', e)}>
              <EditablePhotoSlot slotId={HOME_IMAGE_SLOTS.cardE} ratio="3/4">
                <ProductPhoto tone="blush" kind="pendant" refLabel="N° 05" botR="SOLID 18K" ratio="3/4" />
              </EditablePhotoSlot>
              <div className="product-info">
                <div>
                  <div className="name">Talisman, small</div>
                  <div className="ref">OBJ-P-006 · 18k</div>
                </div>
                <div className="price">{fmtPrice(1840000)}</div>
              </div>
            </a>
          </Reveal>
        </div>

        <div style={{ display: 'flex', justifyContent: 'center', marginTop: 80 }}>
          <button className="btn ghost" onClick={() => navigate('/shop')}>View all 12 pieces <span className="arr">→</span></button>
        </div>
      </section>

      {/* ===== Dark editorial banner ===== */}
      <section style={{ marginTop: 160, padding: '0 var(--gx)' }}>
        <Reveal>
          <div style={{
            position: 'relative', height: 'clamp(440px, 56vw, 720px)',
            background: 'linear-gradient(180deg, #2a2724 0%, #14120f 100%)',
            overflow: 'hidden', color: 'var(--bone)'
          }}>
            <div style={{ position: 'absolute', inset: 0, backgroundImage: 'radial-gradient(rgba(255,255,255,0.04) 1px, transparent 1px), radial-gradient(rgba(0,0,0,0.1) 1px, transparent 1px)', backgroundSize: '3px 3px, 5px 5px', mixBlendMode: 'overlay', opacity: 0.6 }} />
            <div className="ate-card ate-card-1" />
            <div className="ate-card ate-card-2" />
            <div style={{ position: 'absolute', left: 0, right: 0, top: '50%', transform: 'translateY(-50%)', textAlign: 'center', padding: '0 24px' }}>
              <div className="eyebrow" style={{ color: 'rgba(217,209,191,0.6)', marginBottom: 32 }}>02 — The atelier</div>
              <h2 className="display" style={{ fontSize: 'clamp(40px, 8vw, 96px)', lineHeight: 0.95, color: 'var(--bone)' }}>
                Made in <span className="display-italic" style={{ color: 'var(--champagne)' }}>quiet rooms,</span><br/>
                in a small studio in Seongsu.
              </h2>
              <button className="btn light" style={{ marginTop: 40 }} onClick={() => navigate('/story')}>Visit the atelier <span className="arr">→</span></button>
            </div>
            <div className="ate-meta">
              <span>37°32'47.4"N 127°03'21.6"E</span>
              <span className="desktop-only">Seongsu-dong · Seoul</span>
              <span>Open by appointment</span>
            </div>
          </div>
        </Reveal>
      </section>

      {/* ===== Categories ===== */}
      <section style={{ padding: '160px var(--gx) 0' }}>
        <Reveal><SectionIndex num="03" label="By Category" /></Reveal>
        <div className="category-grid" style={{ marginTop: 80 }}>
          {[
            { name: 'Rings',      count: '18 pieces', kind: 'ring',    tone: 'bone' },
            { name: 'Necklaces',  count: '11 pieces', kind: 'chain',   tone: 'stone' },
            { name: 'Earrings',   count: '14 pieces', kind: 'earring', tone: 'ash' },
            { name: 'Objects',    count: '7 pieces',  kind: 'cuff',    tone: 'warm' },
          ].map((c, i) => (
            <Reveal key={i} delay={i * 90}>
              <a className="product-card" onClick={() => navigate('/shop')}>
                <ProductPhoto tone={c.tone} kind={c.kind} refLabel={`0${i+1}`} topR="CATEGORY" ratio="3/4" />
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginTop: 18 }}>
                  <h3 className="display" style={{ fontSize: 'clamp(22px, 2.5vw, 32px)' }}>{c.name}</h3>
                  <span className="eyebrow">{c.count} →</span>
                </div>
              </a>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ===== Journal ===== */}
      <section style={{ padding: '160px var(--gx) 0' }}>
        <Reveal>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: 64, gap: 24, flexWrap: 'wrap' }}>
            <SectionIndex num="04" label="Journal" />
            <a className="eyebrow" style={{ textDecoration: 'underline', textUnderlineOffset: 6, cursor: 'pointer' }} onClick={() => navigate('/story')}>All dispatches →</a>
          </div>
        </Reveal>
        <div className="journal-grid">
          {[
            { num: 'N° 14', date: 'May 2026', title: 'On the patina of solid gold', kind: 'pendant', tone: 'bone',  read: '6 min' },
            { num: 'N° 13', date: 'Apr 2026', title: 'A conversation with our caster', kind: 'cuff', tone: 'stone', read: '12 min' },
            { num: 'N° 12', date: 'Mar 2026', title: 'Why we cast in lost-wax, still', kind: 'ring', tone: 'warm',  read: '4 min' },
          ].map((j, i) => (
            <Reveal key={i} delay={i * 90}>
              <article style={{ cursor: 'pointer' }} onClick={() => navigate('/story')}>
                <ProductPhoto tone={j.tone} kind={j.kind} refLabel={j.num} topR="JOURNAL" botL={j.read} ratio="4/3" />
                <div className="eyebrow" style={{ marginTop: 18, marginBottom: 12 }}>{j.date} · {j.read} read</div>
                <h3 className="display" style={{ fontSize: 'clamp(22px, 2.4vw, 30px)', lineHeight: 1.1 }}>{j.title}</h3>
              </article>
            </Reveal>
          ))}
        </div>
      </section>

      <Footer />

      {/* Page-scoped layout */}
      <style>{`
        .featured-grid {
          display: grid; grid-template-columns: repeat(12, 1fr); gap: clamp(24px, 3vw, 40px);
          align-items: start;
        }
        .featured-grid .card-a { grid-column: 1 / 6; }
        .featured-grid .card-quote { grid-column: 6 / 9; padding-top: clamp(40px, 8vw, 100px); }
        .featured-grid .card-b { grid-column: 9 / 13; }
        .featured-grid .card-c { grid-column: 2 / 6; margin-top: clamp(40px, 5vw, 70px); }
        .featured-grid .card-d { grid-column: 6 / 10; margin-top: clamp(40px, 5vw, 70px); }
        .featured-grid .card-e { grid-column: 10 / 13; margin-top: clamp(80px, 11vw, 180px); }
        .category-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: clamp(20px, 3vw, 32px); }
        .journal-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: clamp(24px, 3vw, 40px); }

        .ate-card { position: absolute; box-shadow: 0 50px 100px rgba(0,0,0,0.5); overflow: hidden;
          background: linear-gradient(160deg, #4a4238 0%, #2a2520 100%);
          background-image: radial-gradient(circle at 50% 60%, rgba(217,209,191,0.16), transparent 60%);
        }
        .ate-card-1 { left: 8%; top: 18%; width: clamp(160px, 22vw, 320px); aspect-ratio: 3/4; }
        .ate-card-2 { right: 10%; bottom: 12%; width: clamp(140px, 19vw, 280px); aspect-ratio: 3/4;
          background: linear-gradient(160deg, #5a4f3e 0%, #2a2218 100%); }
        .ate-meta {
          position: absolute; bottom: 24px; left: 32px; right: 32px;
          display: flex; justify-content: space-between;
          font-family: var(--mono); font-size: 10px; letter-spacing: 0.18em;
          color: rgba(217,209,191,0.55); text-transform: uppercase;
        }

        @media (max-width: 900px) {
          .featured-grid { grid-template-columns: 1fr; gap: 40px; }
          .featured-grid .card-a, .featured-grid .card-b, .featured-grid .card-c,
          .featured-grid .card-d, .featured-grid .card-e { grid-column: 1; margin-top: 0; }
          .featured-grid .card-quote { grid-column: 1; padding: 8px 0; }
          .featured-grid .card-e { padding: 0 18% 0 0; }
          .category-grid { grid-template-columns: 1fr 1fr; }
          .journal-grid { grid-template-columns: 1fr; gap: 48px; }
          .ate-card { display: none; }
          .ate-meta { font-size: 9px; }
        }
      `}</style>
    </main>
  );
}
