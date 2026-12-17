import {
  Reveal, Footer, ProductPhoto, Marquee, Link,
} from '../components';
import EditablePhotoSlot from '../components/EditablePhotoSlot';
import HomeStickyShowcase from '../components/HomeStickyShowcase';
import { useHomeImageEdit, HOME_IMAGE_SLOTS } from '../context/HomeImageEdit';
import HomeRecentRail, { recentProducts } from '../components/HomeRecentRail';
import HomeHero from '../components/HomeHero';
import { useMemo } from 'react';
import { fmtPrice } from '../data';
import { DEFAULT_HOME } from '../admin/store';
import { useCatalog } from '../context/CatalogContext';
import { shopProductPath } from '../lib/productRoutes';
import { heroSlides } from '../lib/homeFrame';
import { newCategoryProducts } from '../lib/homeNew';
import ProductThumbnail from '../components/ProductThumbnail';

function resolveHomeProducts(getProductsByIds, ids, fallbackIds, liveProducts) {
  const selected = getProductsByIds(ids);
  if (selected.length) return selected;
  const fallback = getProductsByIds(fallbackIds);
  if (fallback.length) return fallback;
  return liveProducts || [];
}

const FEATURED_IMAGE_SLOTS = [
  HOME_IMAGE_SLOTS.cardA,
  HOME_IMAGE_SLOTS.cardB,
  HOME_IMAGE_SLOTS.cardC,
  HOME_IMAGE_SLOTS.cardD,
  HOME_IMAGE_SLOTS.cardE,
];

export default function Home() {
  const { home, appearance, settings, products, getProductsByIds, getProductEditionLabel } = useCatalog();
  const showAtelierSection = settings.homeAtelierSectionEnabled === true;
  const showFeatured = appearance.homeFeaturedVisible === true;
  const showCategories = appearance.homeCategoriesVisible === true;
  const featured = resolveHomeProducts(getProductsByIds, home.featuredProductIds, DEFAULT_HOME.featuredProductIds, products);
  const stickyA = resolveHomeProducts(getProductsByIds, home.stickyShowcaseA, DEFAULT_HOME.stickyShowcaseA, products);
  const stickyB = resolveHomeProducts(getProductsByIds, home.stickyShowcaseB, DEFAULT_HOME.stickyShowcaseB, products);
  const stickyC = resolveHomeProducts(
    getProductsByIds,
    home.stickyShowcaseC?.length ? home.stickyShowcaseC : home.stickyShowcaseA,
    DEFAULT_HOME.stickyShowcaseA,
    products,
  );
  const stickyCWeb = String(home.stickyImageC || '').trim();
  const stickyCMobile = String(home.stickyImageCMobile || '').trim();
  const recent = useMemo(() => recentProducts(products, settings), [products, settings]);
  const newPieces = useMemo(() => newCategoryProducts(products, settings), [products, settings]);
  const { editMode, pickSlot, getImage } = useHomeImageEdit();
  const slides = heroSlides({
    ...home,
    heroImageUrl: (editMode && getImage(HOME_IMAGE_SLOTS.hero)) || home.heroImageUrl,
  });

  return (
    <main className="page-enter">
      {/* ===== HERO ===== */}
      <HomeHero
        slides={slides}
        home={home}
        editMode={editMode}
        onEdit={() => pickSlot(HOME_IMAGE_SLOTS.hero)}
      >
        <div className="home-hero-content">
          <div className="hero-copy">
            <Reveal>
              <h1 className="display home-hero-title home-hero-headline" style={{ fontSize: 'clamp(72px, 13vw, 168px)', lineHeight: 0.86, letterSpacing: '-0.025em' }}>
                {home.heroLine1}<br/>
                <span className="display-italic home-hero-italic">{home.heroLine2}</span>
              </h1>
            </Reveal>
            <Reveal delay={120}>
              <div style={{ maxWidth: 380, marginLeft: 'auto' }}>
                <p className="home-hero-lead" style={{ fontSize: 14, lineHeight: 1.65 }}>
                  {home.heroLead}
                </p>
                <Link className="btn dark" to="/shop" style={{ marginTop: 28 }}>
                  {home.heroCtaLabel || 'Enter the edition'} <span className="arr">→</span>
                </Link>
              </div>
            </Reveal>
          </div>
        </div>
      </HomeHero>

      {/* ===== Marquee ===== */}
      <div style={{ borderTop: '1px solid var(--line)', borderBottom: '1px solid var(--line)', padding: '22px 0', overflow: 'hidden' }}>
        <Marquee items={(home.marqueeItems || []).flatMap((t) => [t, '·'])} />
      </div>

      {/* ===== Featured pieces — asymmetric editorial grid ===== */}
      {showFeatured ? <section className="home-featured-section">
        <Reveal>
          <div className="home-intro">
            <h2 className="display">
              Twelve pieces, <span className="display-italic">made slowly,</span> meant to be worn for years.
            </h2>
          </div>
        </Reveal>

        <div className="featured-grid">
          {featured.slice(0, 5).map((p, i) => {
            const layouts = [
              { cls: 'card-a', ratio: '4/5', delay: 0 },
              { cls: 'card-b', ratio: '3/4', delay: 200 },
              { cls: 'card-c', ratio: '3/4', delay: 0 },
              { cls: 'card-d', ratio: '4/5', delay: 100 },
              { cls: 'card-e', ratio: '3/4', delay: 200 },
            ];
            const layout = layouts[i] || layouts[0];
            return (
              <Reveal key={p.id} delay={layout.delay} className={layout.cls}>
                <Link className="product-card" to={shopProductPath(p)} onClick={(e) => { if (editMode) e.preventDefault(); }}>
                  <EditablePhotoSlot slotId={FEATURED_IMAGE_SLOTS[i]} ratio={layout.ratio}>
                    <ProductPhoto tone={p.tone} kind={p.kind} refLabel={`N° 0${i + 1}`} topR={getProductEditionLabel(p)?.toUpperCase()} botL={p.mat?.toUpperCase()} ratio={layout.ratio} />
                  </EditablePhotoSlot>
                  <div className="product-info">
                    <div>
                      <div className="name">{p.name}</div>
                      <div className="ref">{p.ref} · {p.mat?.split(',')[0]?.toLowerCase()}</div>
                    </div>
                    <div className="price">{fmtPrice(p.price)}</div>
                  </div>
                </Link>
              </Reveal>
            );
          })}
          <Reveal delay={120} className="card-quote">
            <div className="eyebrow" style={{ marginBottom: 18 }}>N° 02</div>
            <p className="display" style={{ fontSize: 'clamp(20px, 1.9vw, 28px)', lineHeight: 1.2, color: 'var(--ink-2)' }}>
              <span className="display-italic">"</span>The hand of the maker is visible — small irregularities are part of the object.<span className="display-italic">"</span>
            </p>
            <div className="eyebrow" style={{ marginTop: 22 }}>— Atelier note</div>
          </Reveal>
        </div>

        <div className="home-featured-section__cta">
          <Link className="btn ghost" to="/shop">View all 12 pieces <span className="arr">→</span></Link>
        </div>
      </section> : null}

      {/* ===== Atelier banner ===== */}
      {showAtelierSection ? <section style={{ marginTop: 160, padding: '0 var(--gx)' }}>
        <Reveal>
          <div style={{
            position: 'relative', height: 'clamp(440px, 56vw, 720px)',
            background: 'color-mix(in srgb, var(--bone) 90%, var(--ink))',
            overflow: 'hidden', color: 'var(--ink)',
            border: '1px solid var(--line)',
          }}>
            <div style={{ position: 'absolute', inset: 0, backgroundImage: 'radial-gradient(rgba(26,26,26,0.04) 1px, transparent 1px), radial-gradient(rgba(26,26,26,0.06) 1px, transparent 1px)', backgroundSize: '3px 3px, 5px 5px', mixBlendMode: 'multiply', opacity: 0.55 }} />
            <div style={{ position: 'absolute', left: 0, right: 0, top: '50%', transform: 'translateY(-50%)', textAlign: 'center', padding: '0 24px' }}>
              <div className="eyebrow" style={{ marginBottom: 32 }}>02 — The atelier</div>
              <h2 className="display" style={{ fontSize: 'clamp(40px, 8vw, 96px)', lineHeight: 0.95, color: 'var(--ink)' }}>
                Made in <span className="display-italic">quiet rooms,</span><br/>
                in a small studio in Seongsu.
              </h2>
              <Link className="btn ghost" to="/story" style={{ marginTop: 40 }}>Visit the atelier <span className="arr">→</span></Link>
            </div>
            <div className="ate-meta">
              <span>37°32'47.4"N 127°03'21.6"E</span>
              <span className="desktop-only">Seongsu-dong · Seoul</span>
              <span>Open by appointment</span>
            </div>
          </div>
        </Reveal>
      </section> : null}

      {newPieces.length ? (
        <section className="home-new" aria-label="NEW">
          <div className="home-recent__head">
            <h2 className="display home-recent__title">NEW</h2>
            <Link className="btn ghost" to="/shop">View the shop <span className="arr">→</span></Link>
          </div>
          <div className="home-new__grid">
            {newPieces.map((p, i) => (
              <Link key={p.id || p.idx} className="product-card" to={shopProductPath(p)}>
                <ProductThumbnail product={p} ratio="4/5" priority={i < 2} />
                <div className="home-recent__meta">
                  <div className="home-recent__name">{p.name}</div>
                  <div className="home-recent__price">{fmtPrice(p.price)}</div>
                </div>
              </Link>
            ))}
          </div>
        </section>
      ) : null}

      <HomeRecentRail products={recent} />

      {/* ===== Categories ===== */}
      {showCategories ? <section className="home-categories-section" style={{ padding: '160px var(--gx) 0' }}>
        <div className="category-grid">
          {[
            { name: 'Rings',      count: '18 pieces', kind: 'ring',    tone: 'bone' },
            { name: 'Necklaces',  count: '11 pieces', kind: 'chain',   tone: 'stone' },
            { name: 'Earrings',   count: '14 pieces', kind: 'earring', tone: 'ash' },
            { name: 'Objects',    count: '7 pieces',  kind: 'cuff',    tone: 'warm' },
          ].map((c, i) => (
            <Reveal key={i} delay={i * 90}>
              <Link className="product-card" to="/shop">
                <ProductPhoto tone={c.tone} kind={c.kind} refLabel={`0${i+1}`} topR="CATEGORY" ratio="3/4" />
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginTop: 18 }}>
                  <h3 className="display" style={{ fontSize: 'clamp(22px, 2.5vw, 32px)' }}>{c.name}</h3>
                  <span className="eyebrow">{c.count} →</span>
                </div>
              </Link>
            </Reveal>
          ))}
        </div>
      </section> : null}

      {/* ===== Sticky showcase — image left ===== */}
      <HomeStickyShowcase
        products={stickyA}
        visualKey="a"
        imageUrl={home.stickyImageA}
        mobileImageUrl={home.stickyImageAMobile}
        frame={home}
      />

      {/* ===== Sticky showcase — image right (mirrored) ===== */}
      <HomeStickyShowcase
        reversed
        products={stickyB}
        visualKey="b"
        imageUrl={home.stickyImageB}
        mobileImageUrl={home.stickyImageBMobile}
        frame={home}
      />

      {/* ===== Sticky showcase — image left, below the pair ===== */}
      <HomeStickyShowcase
        continued
        products={stickyC}
        visualKey="c"
        imageUrl={stickyCWeb || home.stickyImageA}
        mobileImageUrl={stickyCMobile || (stickyCWeb ? '' : home.stickyImageAMobile)}
        frame={home}
      />

      <Footer />

      {/* Page-scoped layout */}
      <style>{`
        .home-hero {
          position: relative;
          width: 100%;
          height: min(var(--hero-max, 920px), 100dvh);
        }
        .home-hero[data-ratio="set"] {
          height: min(var(--hero-max, 920px), calc(100vw * var(--hero-rh) / var(--hero-rw)), 100dvh);
        }
        .home-hero-visual {
          position: absolute;
          inset: 0;
          overflow: hidden;
        }
        .home-hero-content {
          position: relative;
          height: 100%;
          min-height: 100%;
          display: flex;
          flex-direction: column;
          justify-content: flex-end;
          padding: calc(var(--nav-h) + 28px) var(--gx) 80px;
        }
        .home-hero-content .hero-copy {
          margin-top: auto;
          display: grid;
          grid-template-columns: 1fr;
          gap: 40px;
        }
        .category-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: clamp(20px, 3vw, 32px); }
        .journal-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: clamp(24px, 3vw, 40px); }

        .ate-meta {
          position: absolute; bottom: 24px; left: 32px; right: 32px;
          display: flex; justify-content: space-between;
          font-family: var(--mono); font-size: 10px; letter-spacing: 0.18em;
          color: var(--pewter); text-transform: uppercase;
        }

        @media (max-width: 900px) {
          .home-hero,
          .home-hero[data-ratio="set"],
          .home-hero[data-ratio-mobile="set"] {
            width: 100%;
            height: min(var(--hero-max-mobile, 100dvh), 100dvh);
          }
          .category-grid { grid-template-columns: 1fr 1fr; }
          .journal-grid { grid-template-columns: 1fr; gap: 48px; }
          .ate-meta { font-size: 9px; }
        }
        @media (max-width: 600px) {
          .category-grid { grid-template-columns: 1fr; }
        }
      `}</style>
    </main>
  );
}
