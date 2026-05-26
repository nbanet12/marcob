import { useEffect } from 'react';
import { Reveal, Footer, navigate } from '../components';
import { useAuth } from '../context/Auth';

export default function Account() {
  const { user, ready, isAdmin, logout } = useAuth();

  useEffect(() => {
    if (ready && !user) navigate('/login');
  }, [ready, user]);

  if (!ready || !user) {
    return (
      <main className="page-enter auth-page">
        <section className="auth-page__inner auth-page__inner--center">
          <p className="eyebrow">Loading…</p>
        </section>
      </main>
    );
  }

  return (
    <main className="page-enter auth-page">
      <section className="auth-page__inner">
        <div className="auth-page__intro">
          <Reveal>
            <div className="eyebrow" style={{ marginBottom: 28 }}>Account</div>
            <h1 className="display auth-page__title">
              Welcome, <span className="display-italic">{user.name.split(' ')[0]}</span>
            </h1>
            <p className="auth-page__lead">{user.email}</p>
            {isAdmin ? (
              <p className="eyebrow" style={{ marginTop: 16 }}>관리자 (ADMIN)</p>
            ) : null}
          </Reveal>
        </div>

        <Reveal delay={100}>
          <div className="auth-account">
            <div className="auth-account__block">
              <div className="eyebrow" style={{ marginBottom: 12 }}>Orders</div>
              <p style={{ fontSize: 14, lineHeight: 1.7, color: 'var(--ink-2)' }}>
                아직 주문 내역이 없습니다. 컬렉션을 둘러보세요.
              </p>
              <button
                type="button"
                className="btn ghost"
                style={{ marginTop: 20 }}
                onClick={() => navigate('/shop')}
              >
                Shop the collection <span className="arr">→</span>
              </button>
            </div>
            <div className="auth-account__block">
              <div className="eyebrow" style={{ marginBottom: 12 }}>Atelier letters</div>
              <p style={{ fontSize: 14, lineHeight: 1.7, color: 'var(--ink-2)' }}>
                분기별 아틀리어 레터 구독은 준비 중입니다.
              </p>
            </div>
            <button
              type="button"
              className="btn dark auth-form__submit"
              onClick={() => {
                logout();
                navigate('/login');
              }}
            >
              Sign out <span className="arr">→</span>
            </button>
          </div>
        </Reveal>
      </section>
      <Footer />
    </main>
  );
}
