import { useCallback, useEffect, useMemo, useState } from 'react';
import { navigate } from '../../components';
import { useAuth } from '../../context/Auth';
import { apiGetMyOrders, ORDER_STATUS_LABEL, PAYMENT_STATUS_LABEL } from '../../api/commerceApi';
import { fmtPrice } from '../../data';
import AccountLayout from './AccountLayout';

function inView(o, view) {
  if (view === 'all') return true;
  if (view === 'open') return !['DELIVERED', 'CANCELLED', 'REFUNDED'].includes(o.status);
  if (view === 'ship') return o.status === 'SHIPPING';
  if (view === 'done') return o.status === 'DELIVERED';
  return true;
}

export default function AccountOrders() {
  const { user, ready } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [view, setView] = useState('all');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      setOrders(await apiGetMyOrders());
    } catch (err) {
      setError(err.message || '주문 내역을 불러오지 못했습니다.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (ready && user) load();
  }, [ready, user, load]);

  const rows = useMemo(() => orders.filter((o) => inView(o, view)), [orders, view]);

  return (
    <AccountLayout
      section="orders"
      eyebrow="Orders"
      title="Your"
      italic="orders."
      lead="주문 상세에서 배송지와 운송장을 확인할 수 있습니다."
    >
      <div className="account-filter-row">
        {[
          ['all', '전체'],
          ['open', '진행 중'],
          ['ship', '배송중'],
          ['done', '완료'],
        ].map(([id, label]) => (
          <button
            key={id}
            type="button"
            className={`account-chip${view === id ? ' is-active' : ''}`}
            onClick={() => setView(id)}
          >
            {label}
          </button>
        ))}
      </div>

      {error ? <p className="auth-form__banner" role="alert">{error}</p> : null}
      {loading ? (
        <p className="eyebrow">Loading…</p>
      ) : rows.length === 0 ? (
        <>
          <p className="account-muted">해당 주문이 없습니다.</p>
          <button type="button" className="btn ghost" style={{ marginTop: 16 }} onClick={() => navigate('/shop')}>
            Shop the collection <span className="arr">→</span>
          </button>
        </>
      ) : (
        <ul className="account-order-list">
          {rows.map((o) => (
            <li key={o.id}>
              <button type="button" className="account-order-row" onClick={() => navigate(`/orders/${o.id}`)}>
                <span className="account-order-row__ref">{o.ref}</span>
                <span className="account-order-row__name">
                  {(o.items || []).map((it) => it.productName).join(', ') || '주문 상품'}
                </span>
                <span className="account-order-row__meta">
                  {fmtPrice(o.totalAmount)} · {ORDER_STATUS_LABEL[o.status] || o.status} · {PAYMENT_STATUS_LABEL[o.paymentStatus] || o.paymentStatus}
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </AccountLayout>
  );
}
