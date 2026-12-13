import { Link } from './index';
import { fmtPrice } from '../data';
import { useCatalog } from '../context/CatalogContext';
import { resolveHomeImage } from '../assets/homeImages';
import ProductThumbnail from './ProductThumbnail';
import ResponsiveFrame from './ResponsiveFrame';
import { shopProductPath } from '../lib/productRoutes';
import { frameFlags, stickyFrameStyle } from '../lib/homeFrame';

export default function HomeStickyShowcase({
  reversed = false,
  products,
  visualKey = 'a',
  imageUrl,
  mobileImageUrl,
  frame = {},
  eyebrow,
}) {
  const { getProductEditionLabel } = useCatalog();
  const bannerSrc = resolveHomeImage(visualKey === 'b' ? 'sticky-b' : 'sticky-a', imageUrl);
  const mobileSrc = resolveHomeImage(visualKey === 'b' ? 'sticky-b' : 'sticky-a', mobileImageUrl);
  const items = Array.isArray(products) ? products : [];
  const flags = frameFlags(
    visualKey === 'b' ? frame.stickyRatioB : frame.stickyRatioA,
    visualKey === 'b' ? frame.stickyRatioBMobile : frame.stickyRatioAMobile,
  );

  return (
    <section className={`home-sticky-row${reversed ? ' home-sticky-row--flip' : ''}`}>
      <div className="home-sticky-row__inner">
        <aside
          className="home-sticky-row__visual"
          style={stickyFrameStyle(frame, visualKey)}
          data-ratio={flags['data-ratio']}
          data-ratio-mobile={flags['data-ratio-mobile']}
          aria-hidden="true"
        >
          <ResponsiveFrame
            webSrc={bannerSrc}
            mobileSrc={mobileImageUrl ? mobileSrc : ''}
            imgClassName="home-sticky-row__visual-img"
          />
          <div className="home-sticky-row__visual-grain" />
          {eyebrow && <span className="eyebrow home-sticky-row__visual-label">{eyebrow}</span>}
        </aside>

        <div className="home-sticky-row__list">
          {items.map((p, i) => (
            <article key={p.id} className="home-sticky-row__item">
              <Link
                className="home-sticky-row__card"
                to={shopProductPath(p)}
              >
                <div className="home-sticky-row__card-photo">
                  <ProductThumbnail
                    product={p}
                    ratio="4/5"
                    tone={p.tone}
                    kind={p.kind}
                    refLabel={String(i + 1).padStart(2, '0')}
                    topR={getProductEditionLabel(p)?.toUpperCase()}
                  />
                </div>
                <div className="home-sticky-row__card-copy">
                  <span className="eyebrow">{p.cat}</span>
                  <h3 className="display home-sticky-row__name">{p.name}</h3>
                  <p className="home-sticky-row__ref">{p.ref} · {p.mat}</p>
                  <p className="home-sticky-row__price">{fmtPrice(p.price)}</p>
                  <span className="eyebrow home-sticky-row__link">View piece →</span>
                </div>
              </Link>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
