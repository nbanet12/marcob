import { useEffect, useMemo, useState } from 'react';
import { Reveal, Footer, navigate } from '../components';
import { useAuth } from '../context/Auth';
import { getAdminState } from '../admin/store';
import { fmtPrice } from '../data';

export default function Account() {
  const { user, ready, isAdmin, logout } = useAuth();

  useEffect(() => {
    if (ready && !user) navigate('/login');
  }, [ready, user]);

  const [, setOrderTick] = useState(0);
  useEffect(() => {
    const refresh = () => setOrderTick((t) => t + 1);
    window.addEventListener('marcob-admin-update', refresh);
    return () => window.removeEventListener('marcob-admin-update', refresh);
  }, []);

  const myOrders = useMemo(() => {
    if (!user) return [];
    return getAdminState().orders.filter((o) => o.customerEmail === user.email);
  }, [user, ready]);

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
              <div style={{ marginTop: 20, display: 'flex', flexDirection: 'column', gap: 12, alignItems: 'flex-start' }}>
                <p className="eyebrow">관리자 (ADMIN)</p>
                <button type="button" className="btn dark" onClick={() => navigate('/test')}>
                  Admin console <span className="arr">→</span>
                </button>
              </div>
            ) : null}
          </Reveal>
        </div>

        <Reveal delay={100}>
          <div className="auth-account">
            <div className="auth-account__block">
              <div className="eyebrow" style={{ marginBottom: 12 }}>Orders</div>
              {myOrders.length === 0 ? (
                <>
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
                </>
              ) : (
                <ul style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                  {myOrders.map((o) => (
                    <li key={o.id} style={{ fontSize: 14, lineHeight: 1.6, borderBottom: '1px solid var(--line)', paddingBottom: 12 }}>
                      <div style={{ fontFamily: 'var(--mono)', fontSize: 11, color: 'var(--pewter)', marginBottom: 4 }}>{o.ref}</div>
                      <strong>{o.productName}</strong> · {o.size}<br />
                      {fmtPrice(o.amount)} · {o.status}
                    </li>
                  ))}
                </ul>
              )}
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
