import { Reveal, Footer, navigate } from '../../components';

export default function AccountClosed() {
  return (
    <main className="page-enter auth-page auth-page--split">
      <section className="auth-page__inner auth-page__inner--split">
        <div className="auth-page__split-head">
          <Reveal>
            <div
              className="wordmark auth-page__brand"
              role="button"
              tabIndex={0}
              onClick={() => navigate('/')}
              onKeyDown={(e) => e.key === 'Enter' && navigate('/')}
            >
              Marcob.
            </div>
          </Reveal>
        </div>
        <div className="auth-page__split-body">
          <Reveal delay={60}>
            <p className="eyebrow" style={{ marginBottom: 20 }}>Account</p>
            <h1 className="display auth-page__title">
              Closed, <span className="display-italic">quietly.</span>
            </h1>
            <p className="auth-page__lead">
              이용해 주셔서 감사합니다. 이미 진행 중인 주문이 있다면 출고 안내가 이어질 수 있습니다.
            </p>
            <button type="button" className="btn dark auth-form__submit" onClick={() => navigate('/')}>
              Home <span className="arr">→</span>
            </button>
          </Reveal>
        </div>
      </section>
      <Footer />
    </main>
  );
}
