import { useCallback, useEffect, useState } from 'react';
import { Reveal, Footer, goLogin, navigate } from '../components';
import { AccountBack } from './account/AccountLayout';
import { useAuth } from '../context/Auth';
import { fmtPrice } from '../data';
import { apiGetOrder, apiCancelOrder, ORDER_STATUS_LABEL, PAYMENT_STATUS_LABEL } from '../api/commerceApi';

export default function OrderDetail({ id }) {
  const { user, ready } = useAuth();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [cancelBusy, setCancelBusy] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await apiGetOrder(id);
      setOrder(data);
    } catch (err) {
      setError(err.message || '주문을 찾을 수 없습니다.');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    if (ready && user) load();
  }, [ready, user, load]);

  if (!ready || (ready && !user)) {
    return (
      <main className="page-enter auth-page">
        <section className="auth-page__inner auth-page__inner--center">
          {!ready ? (
            <p className="eyebrow">Loading…</p>
          ) : (
            <>
              <div className="eyebrow" style={{ marginBottom: 20 }}>Order</div>
              <h1 className="display" style={{ fontSize: 'clamp(32px, 5vw, 48px)', marginBottom: 20 }}>
                로그인이 필요합니다.
              </h1>
              <button type="button" className="btn dark" onClick={() => goLogin()}>
                Sign in <span className="arr">→</span>
              </button>
            </>
          )}
        </section>
      </main>
    );
  }

  return (
    <main className="page-enter auth-page">
      <section className="auth-page__inner">
        <div className="auth-page__intro">
          <Reveal>
            <AccountBack />
            <div className="eyebrow" style={{ marginBottom: 28 }}>Order</div>
            <h1 className="display auth-page__title">
              {order ? order.ref : (loading ? 'Loading…' : 'Not found')}
            </h1>
            {order ? (
              <p className="auth-page__lead">
                {ORDER_STATUS_LABEL[order.status] || order.status}
                {' · '}
                {PAYMENT_STATUS_LABEL[order.paymentStatus] || order.paymentStatus}
                {' · '}
                {fmtPrice(order.totalAmount)}
              </p>
            ) : null}
          </Reveal>
        </div>

        <Reveal delay={100}>
          <div className="auth-account">
            {error ? <div className="admin-alert admin-alert--error">{error}</div> : null}
            {loading ? <p className="eyebrow">Loading…</p> : null}
            {order ? (
              <>
                <div className="auth-account__block">
                  <div className="eyebrow" style={{ marginBottom: 12 }}>Items</div>
                  <ul style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                    {order.items.map((it) => (
                      <li key={it.id} style={{ fontSize: 14, lineHeight: 1.6, borderBottom: '1px solid var(--line)', paddingBottom: 12 }}>
                        {it.productIdx != null ? (
                          <button type="button" className="auth-link" onClick={() => navigate(`/shop/${it.productIdx}`)}>
                            {it.productName}
                          </button>
                        ) : (
                          <strong>{it.productName}</strong>
                        )}
                        {' '}({it.productRef}) · {it.sizeLabel} × {it.quantity}
                        {it.engraving ? ` · 각인 “${it.engraving}”` : ''}
                        <br />
                        {fmtPrice(it.lineTotal)}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="auth-account__block">
                  <div className="eyebrow" style={{ marginBottom: 12 }}>Buyer</div>
                  <p style={{ fontSize: 14, lineHeight: 1.7, color: 'var(--ink-2)' }}>
                    {order.customerName}
                    {order.customerEmail ? <> · {order.customerEmail}</> : null}
                    {order.customerPhone ? <> · {order.customerPhone}</> : null}
                  </p>
                </div>

                <div className="auth-account__block">
                  <div className="eyebrow" style={{ marginBottom: 12 }}>Shipping</div>
                  <p style={{ fontSize: 14, lineHeight: 1.7, color: 'var(--ink-2)' }}>
                    {order.shippingName} · {order.shippingPhone}<br />
                    {order.shippingAddress}
                    {order.shippingMemo ? <><br />메모: {order.shippingMemo}</> : null}
                    {order.note ? <><br />요청: {order.note}</> : null}
                  </p>
                  <p style={{ fontSize: 14, marginTop: 12 }}>
                    <span className="eyebrow">Payment</span><br />
                    {PAYMENT_STATUS_LABEL[order.paymentStatus] || order.paymentStatus}
                    {order.paymentMethod ? ` · ${order.paymentMethod}` : ''}
                    {order.paidAt ? ` · ${String(order.paidAt).slice(0, 10)}` : ''}
                    {order.paymentKey ? (
                      <>
                        <br />
                        <span style={{ fontFamily: 'var(--mono)', fontSize: 11, color: 'var(--pewter)' }}>
                          {order.paymentKey}
                        </span>
                      </>
                    ) : null}
                  </p>
                  {order.trackingNumber ? (
                    <p style={{ fontSize: 14, marginTop: 12 }}>
                      <span className="eyebrow">Tracking</span><br />
                      {order.carrier} · {order.trackingNumber}
                    </p>
                  ) : (
                    <p style={{ fontSize: 13, color: 'var(--pewter)', marginTop: 12 }}>배송 정보가 아직 등록되지 않았습니다.</p>
                  )}
                </div>

                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, marginTop: 8 }}>
                  <button type="button" className="btn ghost" onClick={() => navigate('/account/orders')}>
                    ← 주문 목록
                  </button>
                  {['PLACED', 'ACCEPTED'].includes(order.status) ? (
                    <button
                      type="button"
                      className="btn ghost"
                      disabled={cancelBusy}
                      onClick={async () => {
                        if (!window.confirm('이 주문을 취소할까요? 결제가 완료된 경우 환불이 진행됩니다.')) return;
                        setCancelBusy(true);
                        setError('');
                        try {
                          const updated = await apiCancelOrder(order.id);
                          setOrder(updated);
                        } catch (err) {
                          setError(err.message || '취소에 실패했습니다.');
                        } finally {
                          setCancelBusy(false);
                        }
                      }}
                    >
                      {cancelBusy ? '취소 중…' : '주문 취소'}
                    </button>
                  ) : null}
                  <button type="button" className="btn dark" onClick={() => navigate(`/inquiry?orderId=${order.id}`)}>
                    이 주문 문의하기 <span className="arr">→</span>
                  </button>
                </div>
              </>
            ) : null}
          </div>
        </Reveal>
      </section>
      <Footer />
    </main>
  );
}
