import { useState } from 'react';
import { navigate } from '../../hooks/useRoute';
import { getAdminState, updateAdminState, ORDER_STATUSES } from '../store';
import { ADMIN_BASE } from '../features';
import { AdminField, StatusBadge, PriceCell, FeLink } from '../components';

export default function OrdersAdmin({ viewId }) {
  const state = getAdminState();
  const order = viewId ? state.orders.find((o) => o.id === viewId) : null;
  const [filter, setFilter] = useState('all');

  const filtered = filter === 'all'
    ? state.orders
    : state.orders.filter((o) => o.status === filter);

  const updateStatus = (id, status) => {
    updateAdminState((s) => ({
      ...s,
      orders: s.orders.map((o) => (o.id === id ? { ...o, status } : o)),
    }));
  };

  if (viewId && !order) {
    return (
      <div className="admin-empty">
        <p>주문을 찾을 수 없습니다.</p>
        <button type="button" className="admin-btn" onClick={() => navigate(`${ADMIN_BASE}/orders`)}>목록</button>
      </div>
    );
  }

  if (order) {
    return (
      <div style={{ maxWidth: 560 }}>
        <button type="button" className="admin-btn" style={{ marginBottom: 20 }} onClick={() => navigate(`${ADMIN_BASE}/orders`)}>
          ← 목록
        </button>
        <div className="admin-card">
          <div className="admin-card__title">{order.ref}</div>
          <p style={{ fontSize: 14, lineHeight: 1.8 }}>
            <strong>{order.customerName}</strong> ({order.customerEmail})<br />
            {order.productName} · {order.size}<br />
            <PriceCell n={order.amount} /> · {order.type === 'reservation' ? '예약' : '주문'}<br />
            {order.note ? `메모: ${order.note}` : null}
          </p>
          <AdminField label="상태">
            <select value={order.status} onChange={(e) => updateStatus(order.id, e.target.value)}>
              {ORDER_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </AdminField>
          <FeLink
            route={(() => {
              const p = state.products.find((x) => x.id === order.productId);
              return p?.idx != null ? `/shop/${p.idx}` : '/shop';
            })()}
            label="FE 상품 보기"
          />
          <p style={{ marginTop: 16, fontSize: 12, color: 'var(--pewter)' }}>
            FE 연동: 고객은 <FeLink route="/account" label="Account" /> 에서 주문 내역 확인 (BE 구현 예정)
          </p>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="admin-actions" style={{ marginBottom: 20 }}>
        {['all', ...ORDER_STATUSES].map((s) => (
          <button
            key={s}
            type="button"
            className={`admin-btn${filter === s ? ' admin-btn--primary' : ''}`}
            onClick={() => setFilter(s)}
          >
            {s === 'all' ? '전체' : s}
          </button>
        ))}
      </div>
      <div className="admin-table-wrap">
        <table className="admin-table">
          <thead>
            <tr>
              <th>REF</th>
              <th>고객</th>
              <th>상품</th>
              <th>유형</th>
              <th>금액</th>
              <th>상태</th>
              <th>일시</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((o) => (
              <tr key={o.id}>
                <td style={{ fontFamily: 'var(--mono)', fontSize: 11 }}>{o.ref}</td>
                <td>{o.customerName}</td>
                <td>{o.productName}</td>
                <td>{o.type === 'reservation' ? '예약' : '주문'}</td>
                <td><PriceCell n={o.amount} /></td>
                <td><StatusBadge status={o.status} /></td>
                <td style={{ fontSize: 12, color: 'var(--pewter)' }}>{o.createdAt.slice(0, 10)}</td>
                <td>
                  <button type="button" className="admin-btn" onClick={() => navigate(`${ADMIN_BASE}/orders/${o.id}`)}>
                    상세
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
