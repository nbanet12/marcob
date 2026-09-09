import { useEffect, useState } from 'react';
import { Footer, navigate } from '../components';
import { useAuth } from '../context/Auth';
import { apiFailPayment } from '../api/commerceApi';

function params() {
  return new URLSearchParams(window.location.search);
}

export default function PaymentFail() {
  const { user, ready } = useAuth();
  const q = params();
  const code = q.get('code') || '';
  const message = q.get('message') || '결제가 취소되었거나 실패했습니다.';
  const orderId = q.get('orderId') || '';
  const [noted, setNoted] = useState(false);

  useEffect(() => {
    if (!ready || !user || !orderId || noted) return;
    apiFailPayment({ orderId, code, message })
      .catch(() => {})
      .finally(() => setNoted(true));
  }, [ready, user, orderId, code, message, noted]);

  return (
    <main className="page-enter auth-page">
      <section className="auth-page__inner auth-page__inner--center">
        <div className="eyebrow" style={{ marginBottom: 20 }}>Payment</div>
        <h1 className="display" style={{ fontSize: 'clamp(32px, 5vw, 48px)', marginBottom: 16 }}>
          결제가 완료되지 않았습니다.
        </h1>
        <p className="auth-page__lead" style={{ marginLeft: 'auto', marginRight: 'auto' }}>{message}</p>
        {code ? <p className="eyebrow" style={{ marginTop: 16 }}>{code}</p> : null}
        <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap', marginTop: 36 }}>
          <button type="button" className="btn dark" onClick={() => navigate('/checkout')}>
            Try again <span className="arr">→</span>
          </button>
          <button type="button" className="btn ghost" onClick={() => navigate('/cart')}>
            Back to bag
          </button>
        </div>
      </section>
      <Footer />
    </main>
  );
}
