import { useState } from 'react';
import { Footer, navigate } from '../components';
import AuthField from '../components/AuthField';
import { apiLookupOrder, apiLookupOrders, ORDER_STATUS_LABEL, PAYMENT_STATUS_LABEL } from '../api/commerceApi';
import { fmtPrice } from '../data';
import { formatDateTime } from '../lib/format';

function openOrder(order) {
  navigate(`/orders/${order.id}?ref=${encodeURIComponent(order.ref)}`);
}

export default function OrderLookup() {
  const [mode, setMode] = useState('ref');
  const [ref, setRef] = useState('');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [matches, setMatches] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      if (mode === 'ref') {
        const value = ref.trim();
        if (!value) {
          setError('주문번호를 입력해 주세요.');
          return;
        }
        openOrder(await apiLookupOrder(value));
        return;
      }
      if (!name.trim() || !phone.trim()) {
        setError('이름과 연락처를 입력해 주세요.');
        return;
      }
      const orders = await apiLookupOrders({ name: name.trim(), phone: phone.trim() });
      if (!orders.length) {
        setError('주문을 찾을 수 없습니다.');
        return;
      }
      if (orders.length === 1) {
        openOrder(orders[0]);
        return;
      }
      setMatches(orders);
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
          <p className="auth-page__lead">
            {matches
              ? '같은 이름·연락처로 여러 주문이 있습니다. 확인할 주문을 선택해 주세요.'
              : '주문번호, 또는 주문자 이름과 연락처로 조회할 수 있습니다.'}
          </p>

          {matches ? (
            <>
              {error ? <p className="auth-form__banner" role="alert">{error}</p> : null}
              <ul className="account-order-list">
                {matches.map((o) => (
                  <li key={o.id}>
                    <button type="button" className="account-order-row" onClick={() => openOrder(o)}>
                      <span className="account-order-row__ref">{o.ref}</span>
                      <span className="account-order-row__name">
                        {(o.items || []).map((it) => it.productName).join(', ') || '주문 상품'}
                      </span>
                      <span className="account-order-row__meta">
                        {fmtPrice(o.totalAmount)}
                        {' · '}
                        {ORDER_STATUS_LABEL[o.status] || o.status}
                        {' · '}
                        {PAYMENT_STATUS_LABEL[o.paymentStatus] || o.paymentStatus}
                        {o.paidAt || o.createdAt ? ` · ${formatDateTime(o.paidAt || o.createdAt)}` : ''}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
              <button
                type="button"
                className="auth-link"
                style={{ marginTop: 24 }}
                onClick={() => { setMatches(null); setError(''); }}
              >
                ← 다시 조회
              </button>
            </>
          ) : (
            <form className="checkout-form" onSubmit={submit}>
              {error ? <p className="auth-form__banner" role="alert">{error}</p> : null}
              <div className="account-filter-row" style={{ marginBottom: 24 }}>
                <button
                  type="button"
                  className={`account-chip${mode === 'ref' ? ' is-active' : ''}`}
                  onClick={() => setMode('ref')}
                >
                  주문번호
                </button>
                <button
                  type="button"
                  className={`account-chip${mode === 'contact' ? ' is-active' : ''}`}
                  onClick={() => setMode('contact')}
                >
                  이름 · 연락처
                </button>
              </div>
              {mode === 'ref' ? (
                <AuthField
                  label="주문번호"
                  id="order-lookup-ref"
                  value={ref}
                  onChange={(e) => setRef(e.target.value)}
                  placeholder="ORD…"
                  autoComplete="off"
                />
              ) : (
                <>
                  <AuthField
                    label="이름"
                    id="order-lookup-name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    autoComplete="name"
                  />
                  <AuthField
                    label="연락처"
                    id="order-lookup-phone"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    autoComplete="tel"
                    inputMode="tel"
                    placeholder="010-0000-0000"
                  />
                </>
              )}
              <button type="submit" className="btn dark auth-form__submit" disabled={busy}>
                {busy ? '조회 중…' : '주문 조회'} <span className="arr">→</span>
              </button>
            </form>
          )}
        </div>
      </section>
      <Footer />
    </main>
  );
}
