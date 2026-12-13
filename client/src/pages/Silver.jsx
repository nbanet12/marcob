import { Reveal, Footer } from '../components';
import { useCatalog } from '../context/CatalogContext';

function ImageSlot({ label, ratio = '16 / 9' }) {
  return (
    <div className="silver-slot" style={{ aspectRatio: ratio }} aria-hidden="true">
      <span>{label}</span>
    </div>
  );
}

export default function Silver() {
  const { silver } = useCatalog();
  const history = silver.history || [];

  return (
    <main className="page-enter">
      <article className="silver">
        <header className="silver-block">
          <Reveal>
            <div className="eyebrow">{silver.eyebrow || 'Silver'}</div>
            <h1 className="display silver-title">
              {silver.headline || '소개'}
              {silver.headlineItalic ? (
                <>
                  <br />
                  <span className="display-italic">{silver.headlineItalic}</span>
                </>
              ) : null}
            </h1>
          </Reveal>
        </header>

        <section className="silver-block" aria-label="소개">
          <Reveal>
            <div className="eyebrow">01 — 소개</div>
            <div className="silver-copy">
              {silver.lead ? <p>{silver.lead}</p> : null}
              {silver.body ? <p>{silver.body}</p> : null}
            </div>
            <ImageSlot label="이미지" ratio="16 / 9" />
          </Reveal>
        </section>

        <section className="silver-block" aria-label="이미지">
          <Reveal>
            <div className="eyebrow">02</div>
            {silver.detailTitle ? <h2 className="display silver-section-title">{silver.detailTitle}</h2> : null}
            {silver.detailBody ? <div className="silver-copy"><p>{silver.detailBody}</p></div> : null}
            <div className="silver-pair">
              <ImageSlot label="이미지" ratio="3 / 4" />
              <ImageSlot label="이미지" ratio="3 / 4" />
            </div>
          </Reveal>
        </section>

        <section className="silver-block" aria-label="연혁">
          <Reveal>
            <div className="eyebrow">03 — 연혁</div>
            <ImageSlot label="이미지" ratio="5 / 3" />
          </Reveal>
          <div className="silver-history">
            {history.filter((item) => item.year || item.title || item.body).map((item, i) => (
              <Reveal key={`${item.year || 'year'}-${i}`}>
                <div className="silver-history__item">
                  {item.year ? <div className="silver-history__year">{item.year}</div> : null}
                  {item.title ? <h2 className="display silver-history__title">{item.title}</h2> : null}
                  {item.body ? <p>{item.body}</p> : null}
                </div>
              </Reveal>
            ))}
          </div>
        </section>
      </article>

      <Footer />

      <style>{`
        .silver {
          padding: calc(var(--nav-h) + 88px) var(--gx) 96px;
        }
        .silver-block {
          width: min(880px, 100%);
          margin: 0 auto;
          text-align: center;
        }
        .silver-block + .silver-block {
          margin-top: clamp(72px, 10vw, 120px);
        }
        .silver-title {
          margin-top: 22px;
          font-size: clamp(44px, 6vw, 80px);
          line-height: 0.96;
          letter-spacing: -0.03em;
        }
        .silver-title .display-italic { color: var(--pewter); }
        .silver-section-title {
          margin-top: 16px;
          font-size: clamp(28px, 3vw, 40px);
          line-height: 1.1;
        }
        .silver-copy {
          width: min(38em, 100%);
          margin: 28px auto 0;
          display: grid;
          gap: 16px;
        }
        .silver-copy p,
        .silver-history__item p {
          font-size: 15px;
          line-height: 1.75;
          color: var(--ink-2);
        }
        .silver-slot {
          margin-top: 36px;
          border: 1px solid var(--line);
          background:
            linear-gradient(var(--line-soft), var(--line-soft)) center / 100% 1px no-repeat,
            linear-gradient(var(--line-soft), var(--line-soft)) center / 1px 100% no-repeat,
            color-mix(in srgb, var(--bone) 82%, var(--ink));
          display: grid;
          place-items: center;
        }
        .silver-slot span {
          font-family: var(--mono);
          font-size: 11px;
          letter-spacing: 0.18em;
          text-transform: uppercase;
          color: var(--pewter);
        }
        .silver-pair {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: clamp(16px, 2vw, 24px);
        }
        .silver-pair .silver-slot { margin-top: 28px; }
        .silver-history { margin-top: 8px; }
        .silver-history__item {
          padding: 32px 0;
          border-bottom: 1px solid var(--line-soft);
        }
        .silver-history__item:last-child { border-bottom: none; }
        .silver-history__year {
          font-family: var(--mono);
          font-size: 12px;
          letter-spacing: 0.16em;
        }
        .silver-history__title {
          margin: 10px 0;
          font-size: clamp(22px, 2.4vw, 32px);
          line-height: 1.15;
        }
        .silver-history__item p {
          width: min(36em, 100%);
          margin: 0 auto;
        }
        @media (max-width: 700px) {
          .silver-pair { grid-template-columns: 1fr; }
          .silver-pair .silver-slot:last-child { margin-top: 16px; }
        }
      `}</style>
    </main>
  );
}
