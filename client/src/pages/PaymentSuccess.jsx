import { useEffect, useRef, useState } from 'react';
import { Footer, goLogin, navigate } from '../components';
import { useAuth } from '../context/Auth';
import { fmtPrice } from '../data';
import { apiConfirmPayment, ORDER_STATUS_LABEL, PAYMENT_STATUS_LABEL } from '../api/commerceApi';
import { clearBuyNowItem } from '../lib/buyNow';
import { formatDateTime } from '../lib/format';

function params() {
  return new URLSearchParams(window.location.search);
}

function ReceiptRow({ label, children }) {
  if (!children) return null;
  return (
    <div className="receipt-row">
      <span className="receipt-row__label">{label}</span>
      <span className="receipt-row__value">{children}</span>
    </div>
  );
}

export default function PaymentSuccess() {
  const { user, ready, refreshUser } = useAuth();
  const [order, setOrder] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const confirming = useRef(false);

  useEffect(() => {
    if (!ready) return;
    if (!user) {
      setLoading(false);
      return;
    }
    if (confirming.current) return;
    confirming.current = true;
    const q = params();
    const paymentKey = q.get('paymentKey');
    const orderId = q.get('orderId');
    const amount = q.get('amount');
    if (!paymentKey || !orderId) {
      setError('결제 정보가 없습니다.');
      setLoading(false);
      return;
    }
    let cancelled = false;
    apiConfirmPayment({
      paymentKey,
      orderId,
      amount: amount ? Number(amount) : undefined,
    })
      .then(async (data) => {
        if (cancelled) return;
        clearBuyNowItem();
        window.dispatchEvent(new CustomEvent('marcob-cart-refresh'));
        try { await refreshUser(); } catch { /* ignore */ }
        if (!cancelled) setOrder(data);
      })
      .catch((err) => {
        if (!cancelled) setError(err.message || '결제 승인에 실패했습니다.');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => { cancelled = true; };
  }, [ready, user]);

  if (!ready || (ready && !user && !error)) {
    return (
      <main className="page-enter auth-page">
        <section className="auth-page__inner auth-page__inner--center">
          {!ready ? <p className="eyebrow">Loading…</p> : (
            <>
              <div className="eyebrow" style={{ marginBottom: 20 }}>Payment</div>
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
    <main className="page-enter checkout-page">
      <section className="receipt">
        {loading ? (
          <p className="eyebrow">결제를 확인하고 있습니다…</p>
        ) : error ? (
          <>
            <div className="eyebrow" style={{ marginBottom: 20 }}>Payment</div>
            <h1 className="display receipt__title">
              승인을 완료하지 못했습니다.
            </h1>
            <p className="auth-page__lead">{error}</p>
            <button type="button" className="btn ghost" style={{ marginTop: 28 }} onClick={() => navigate('/checkout')}>
              Back to checkout <span className="arr">→</span>
            </button>
          </>
        ) : (
          <>
            <div className="eyebrow" style={{ marginBottom: 16 }}>Payment complete</div>
            <h1 className="display receipt__title">
              결제가 <span className="display-italic">완료</span>되었습니다.
            </h1>
            <p className="receipt__lead">
              {order?.ref} · {formatDateTime(order?.paidAt || order?.updatedAt)}
            </p>

            <div className="receipt-card">
              <div className="eyebrow receipt-card__head">주문 상품</div>
              <ul className="receipt-items">
                {(order?.items || []).map((it) => (
                  <li key={it.id} className="receipt-items__row">
                    <div>
                      <strong>{it.productName}</strong>
                      <span>{it.productRef} · {it.sizeLabel} × {it.quantity}</span>
                    </div>
                    <em>{fmtPrice(it.lineTotal)}</em>
                  </li>
                ))}
              </ul>
              <ReceiptRow label="상품 금액">{fmtPrice(order?.totalAmount || 0)}</ReceiptRow>
              <ReceiptRow label="배송비">무료</ReceiptRow>
              <div className="receipt-total">
                <span className="eyebrow">결제 금액</span>
                <strong>{fmtPrice(order?.totalAmount || 0)}</strong>
              </div>
            </div>

            <div className="receipt-card">
              <div className="eyebrow receipt-card__head">결제 정보</div>
              <ReceiptRow label="주문번호">{order?.ref}</ReceiptRow>
              <ReceiptRow label="결제 상태">
                {PAYMENT_STATUS_LABEL[order?.paymentStatus] || order?.paymentStatus}
                {' · '}
                {ORDER_STATUS_LABEL[order?.status] || order?.status}
              </ReceiptRow>
              <ReceiptRow label="결제 수단">{order?.paymentMethod || '토스페이먼츠'}</ReceiptRow>
              <ReceiptRow label="승인 시각">{formatDateTime(order?.paidAt)}</ReceiptRow>
              <ReceiptRow label="결제 키">{order?.paymentKey}</ReceiptRow>
            </div>

            <div className="receipt-card">
              <div className="eyebrow receipt-card__head">주문자</div>
              <ReceiptRow label="이름">{order?.customerName}</ReceiptRow>
              <ReceiptRow label="이메일">{order?.customerEmail}</ReceiptRow>
              <ReceiptRow label="연락처">{order?.customerPhone}</ReceiptRow>
            </div>

            <div className="receipt-card">
              <div className="eyebrow receipt-card__head">배송지</div>
              <ReceiptRow label="받는 분">{order?.shippingName}</ReceiptRow>
              <ReceiptRow label="연락처">{order?.shippingPhone}</ReceiptRow>
              <ReceiptRow label="주소">{order?.shippingAddress}</ReceiptRow>
              <ReceiptRow label="메모">{order?.shippingMemo}</ReceiptRow>
              {order?.note ? <ReceiptRow label="요청사항">{order.note}</ReceiptRow> : null}
            </div>

            <div className="receipt-actions">
              <button type="button" className="btn dark" onClick={() => navigate(`/orders/${order.id}`)}>
                View order <span className="arr">→</span>
              </button>
              <button type="button" className="btn ghost" onClick={() => navigate('/shop')}>
                Continue shopping
              </button>
            </div>
          </>
        )}
      </section>
      <Footer />
    </main>
  );
}
