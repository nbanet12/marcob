import { Footer, Link, Reveal } from '../components';
import { POLICY_PAGES, policyByPath } from '../content/policies';
import { parsePolicyMarkdown } from '../content/parsePolicyMarkdown';

export default function PolicyPage({ slug }) {
  const page = policyByPath(slug);
  if (!page) return null;
  const term = parsePolicyMarkdown(page.markdown);

  return (
    <main className="page-enter policy-page">
      <section className="policy-page__inner">
        <Reveal>
          <nav className="policy-page__nav" aria-label="정책">
            {POLICY_PAGES.map((item) => (
              <Link
                key={item.id}
                to={item.path}
                className={`policy-page__nav-link${item.id === page.id ? ' is-active' : ''}`}
              >
                {item.en}
              </Link>
            ))}
          </nav>
          <p className="eyebrow policy-page__meta">Policy · {term.updated}</p>
          <h1 className="display policy-page__title">{term.title}</h1>
        </Reveal>
        <div className="policy-page__body">
          {term.sections.map((section) => (
            <section key={section.heading} className="policy-page__section">
              <h2 className="policy-page__heading">{section.heading}</h2>
              <p className="policy-page__copy">{section.body}</p>
            </section>
          ))}
        </div>
      </section>
      <Footer />
    </main>
  );
}
