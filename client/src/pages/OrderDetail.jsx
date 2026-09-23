import { selectionSummary } from '../lib/productOptions';
import { useCallback, useEffect, useState } from 'react';
import { Footer, navigate } from '../components';
import { AuthLoading, useAuth } from '../context/Auth';
import { fmtPrice } from '../data';
import { apiGetOrder, apiLookupOrder, apiCancelOrder, ORDER_STATUS_LABEL, PAYMENT_STATUS_LABEL } from '../api/commerceApi';
import { formatDateTime } from '../lib/format';
import { CARRIERS } from '../lib/carriers';
import AccountLayout from './account/AccountLayout';

function Row({ label, children }) {
  if (children == null || children === '') return null;
  return (
    <div className="receipt-row order-detail__row">
      <span className="receipt-row__label">{label}</span>
      <span className="receipt-row__value">{children}</span>
    </div>
  );
}

function carrierLabel(code) {
  if (!code) return '';
  return CARRIERS.find((c) => c.code === code)?.label || code;
}

export default function OrderDetail({ id }) {
  const { user, ready } = useAuth();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [cancelBusy, setCancelBusy] = useState(false);
  const [canCancel, setCanCancel] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    setCanCancel(false);
    try {
      const data = await apiGetOrder(id);
      setOrder(data);
      setCanCancel(true);
    } catch (ownedErr) {
      const ref = new URLSearchParams(window.location.search).get('ref');
      if (!ref) {
        setError(ownedErr.message || '주문을 찾을 수 없습니다.');
        setOrder(null);
        return;
      }
      try {
        const data = await apiLookupOrder(ref);
        if (String(data.id) !== String(id)) {
          setError('주문을 찾을 수 없습니다.');
          setOrder(null);
          return;
        }
        setOrder(data);
      } catch (err) {
        setError(err.message || '주문을 찾을 수 없습니다.');
        setOrder(null);
      }
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    if (ready) load();
  }, [ready, load]);

  if (!ready) return <AuthLoading />;

  const status = order ? (ORDER_STATUS_LABEL[order.status] || order.status) : '';
  const pay = order ? (PAYMENT_STATUS_LABEL[order.paymentStatus] || order.paymentStatus) : '';
  const lead = order
    ? `${order.ref} · ${formatDateTime(order.paidAt || order.createdAt)}`
    : loading
      ? '불러오는 중…'
      : '주문을 찾을 수 없습니다.';

  const cancel = async () => {
    if (!window.confirm('이 주문을 취소할까요? 결제가 완료된 경우 환불이 진행됩니다.')) return;
    setCancelBusy(true);
    setError('');
    try {
      setOrder(await apiCancelOrder(order.id));
    } catch (err) {
      setError(err.message || '취소에 실패했습니다.');
    } finally {
      setCancelBusy(false);
    }
  };

  const body = (
    <>
      {error ? <p className="auth-form__banner" role="alert">{error}</p> : null}
      {loading ? <p className="eyebrow">Loading…</p> : null}

      {order ? (
        <div className="order-detail">
          <div className="order-detail__badges">
            <span>{status}</span>
            <span>{pay}</span>
            {order.trackingNumber ? <span>송장 등록</span> : null}
          </div>

          <section className="receipt-card">
            <div className="eyebrow receipt-card__head">주문 상품</div>
            <ul className="receipt-items">
              {(order.items || []).map((it) => (
                <li key={it.id} className="receipt-items__row">
                  <div>
                    {it.productIdx != null ? (
                      <button type="button" className="auth-link" onClick={() => navigate(`/shop/${it.productIdx}`)}>
                        {it.productName}
                      </button>
                    ) : (
                      <strong>{it.productName}</strong>
                    )}
                    <span>
                      {it.productRef}
                      {selectionSummary(it) ? ` · ${selectionSummary(it)}` : ''}
                      {` × ${it.quantity}`}
                      {it.engraving ? ` · 각인 “${it.engraving}”` : ''}
                    </span>
                  </div>
                  <em>{fmtPrice(it.lineTotal)}</em>
                </li>
              ))}
            </ul>
            <Row label="상품 금액">{fmtPrice(order.totalAmount)}</Row>
            <Row label="배송비">무료</Row>
            <div className="receipt-total">
              <span className="eyebrow">결제 금액</span>
              <strong>{fmtPrice(order.totalAmount)}</strong>
            </div>
          </section>

          <section className="receipt-card">
            <div className="eyebrow receipt-card__head">배송</div>
            <Row label="받는 분">{order.shippingName}</Row>
            <Row label="연락처">{order.shippingPhone}</Row>
            <Row label="주소">{order.shippingAddress}</Row>
            <Row label="배송 메모">{order.shippingMemo}</Row>
            <Row label="요청사항">{order.note}</Row>
            {order.trackingNumber ? (
              <>
                <Row label="택배">{carrierLabel(order.carrier)}</Row>
                <Row label="송장">{order.trackingNumber}</Row>
                {order.trackingUrl ? (
                  <Row label="조회">
                    <a className="auth-link" href={order.trackingUrl} target="_blank" rel="noreferrer">
                      배송 조회 →
                    </a>
                  </Row>
                ) : null}
              </>
            ) : (
              <p className="account-muted" style={{ marginTop: 8 }}>배송 정보가 아직 등록되지 않았습니다.</p>
            )}
          </section>

          <section className="receipt-card">
            <div className="eyebrow receipt-card__head">주문자</div>
            <Row label="이름">{order.customerName}</Row>
            <Row label="이메일">{order.customerEmail}</Row>
            <Row label="연락처">{order.customerPhone}</Row>
          </section>

          <section className="receipt-card">
            <div className="eyebrow receipt-card__head">결제</div>
            <Row label="주문번호">{order.ref}</Row>
            <Row label="상태">{`${pay} · ${status}`}</Row>
            <Row label="수단">{order.paymentMethod || '토스페이먼츠'}</Row>
            <Row label="승인">{formatDateTime(order.paidAt)}</Row>
          </section>

          <div className="receipt-actions">
            <button type="button" className="btn ghost" onClick={() => navigate(user ? '/account/orders' : '/orders/lookup')}>
              {user ? '← 주문 목록' : '← 주문 조회'}
            </button>
            {canCancel && ['PLACED', 'ACCEPTED'].includes(order.status) ? (
              <button type="button" className="btn ghost" disabled={cancelBusy} onClick={cancel}>
                {cancelBusy ? '취소 중…' : '주문 취소'}
              </button>
            ) : null}
            {user ? (
              <button type="button" className="btn dark" onClick={() => navigate(`/inquiry?orderId=${order.id}`)}>
                이 주문 문의하기 <span className="arr">→</span>
              </button>
            ) : null}
          </div>
        </div>
      ) : null}
    </>
  );

  if (user) {
    return (
      <AccountLayout section="orders" eyebrow="Order" title="Your" italic="order." lead={lead}>
        {body}
      </AccountLayout>
    );
  }

  return (
    <main className="page-enter checkout-page">
      <section className="checkout-layout checkout-layout--single">
        <div className="checkout-main">
          <div className="eyebrow" style={{ marginBottom: 20 }}>Order</div>
          <h1 className="display checkout-title">
            Your <span className="display-italic">order.</span>
          </h1>
          <p className="auth-page__lead">{lead}</p>
          {body}
        </div>
      </section>
      <Footer />
    </main>
  );
}
