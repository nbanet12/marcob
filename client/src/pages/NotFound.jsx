import { Footer, Link, Reveal } from '../components';

export default function NotFound() {
  return (
    <main className="page-enter">
      <section style={{ padding: 'calc(var(--nav-h) + 120px) var(--gx)', textAlign: 'center' }}>
        <Reveal>
          <div className="eyebrow" style={{ marginBottom: 24 }}>404</div>
          <h1 className="display" style={{ fontSize: 'clamp(40px, 8vw, 72px)', marginBottom: 20 }}>
            Page not found
          </h1>
          <p style={{ fontSize: 14, color: 'var(--ink-2)', marginBottom: 40 }}>
            이 주소의 페이지가 없거나 옮겨졌습니다.
          </p>
          <Link className="btn ghost" to="/">Back to Marcob. <span className="arr">→</span></Link>
        </Reveal>
      </section>
      <Footer />
    </main>
  );
}
