import { useState } from 'react';
import { Footer, navigate } from '../components';
import AuthField from '../components/AuthField';
import { apiLookupOrder } from '../api/commerceApi';

export default function OrderLookup() {
  const [ref, setRef] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    const value = ref.trim();
    if (!value) {
      setError('주문번호를 입력해 주세요.');
      return;
    }
    setBusy(true);
    setError('');
    try {
      const order = await apiLookupOrder(value);
      navigate(`/orders/${order.id}?ref=${encodeURIComponent(order.ref)}`);
    } catch (err) {
      setError(err.message || '주문을 찾을 수 없습니다.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="page-enter checkout-page">
      <section className="checkout-layout checkout-layout--single">
        <div className="checkout-main">
          <div className="eyebrow" style={{ marginBottom: 20 }}>Orders</div>
          <h1 className="display checkout-title">
            Find your <span className="display-italic">order.</span>
          </h1>
          <p className="auth-page__lead">결제 완료 화면에 표시된 주문번호로 조회할 수 있습니다.</p>
          <form className="checkout-form" onSubmit={submit}>
            {error ? <p className="auth-form__banner" role="alert">{error}</p> : null}
            <AuthField
              label="주문번호"
              id="order-lookup-ref"
              value={ref}
              onChange={(e) => setRef(e.target.value)}
              placeholder="ORD…"
              autoComplete="off"
            />
            <button type="submit" className="btn dark auth-form__submit" disabled={busy}>
              {busy ? '조회 중…' : '주문 조회'} <span className="arr">→</span>
            </button>
          </form>
        </div>
      </section>
      <Footer />
    </main>
  );
}
