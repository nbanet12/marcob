import { Link } from './index';
import { fmtPrice } from '../data';
import { useCatalog } from '../context/CatalogContext';
import { resolveHomeImage } from '../assets/homeImages';
import HomeProductPhoto from './HomeProductPhoto';
import { shopProductPath } from '../lib/productRoutes';

export default function HomeStickyShowcase({ reversed = false, products, visualKey = 'a', imageUrl, eyebrow }) {
  const { getProductEditionLabel } = useCatalog();
  const bannerSrc = resolveHomeImage(visualKey === 'b' ? 'sticky-b' : 'sticky-a', imageUrl);
  const items = Array.isArray(products) ? products : [];

  return (
    <section className={`home-sticky-row${reversed ? ' home-sticky-row--flip' : ''}`}>
      <div className="home-sticky-row__inner">
        <aside className="home-sticky-row__visual" aria-hidden="true">
          <img className="home-sticky-row__visual-img" src={bannerSrc} alt="" loading="lazy" decoding="async" />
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
                  <HomeProductPhoto
                    productId={p.id}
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
