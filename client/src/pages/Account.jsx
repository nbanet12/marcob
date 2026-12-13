import { useCallback, useEffect, useState } from 'react';
import { navigate } from '../components';
import { useAuth } from '../context/Auth';
import { apiGetMyOrders, ORDER_STATUS_LABEL, PAYMENT_STATUS_LABEL } from '../api/commerceApi';
import { fmtPrice } from '../data';
import { defaultAddressLabel } from '../lib/format';
import { useCatalog } from '../context/CatalogContext';
import AccountLayout from './account/AccountLayout';

const LINKS = [
  { path: '/account/orders', label: '주문 내역', hint: '상태 · 배송 조회' },
  { path: '/account/coupons', label: '쿠폰', hint: '보유 쿠폰 · 결제 적용' },
  { path: '/account/profile', label: '프로필', hint: '이름 · 연락처' },
  { path: '/account/addresses', label: '기본 배송지', hint: '결제 시 자동 입력' },
  { path: '/wishlist', label: '위시리스트', hint: '저장한 피스' },
  { path: '/inquiry', label: '문의', hint: '주문 · 상품 문의' },
  { path: '/custom', label: '커스텀 신청', hint: '제작 요청' },
  { path: '/cart', label: '장바구니', hint: 'Bag' },
  { path: '/account/consents', label: '약관 동의', hint: '수집 · 제3자 제공' },
];

export default function Account() {
  const { user, ready } = useAuth();
  const { settings } = useCatalog();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadOrders = useCallback(async () => {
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
    if (ready && user) loadOrders();
  }, [ready, user, loadOrders]);

  const firstName = user?.name?.split(' ')[0] || '';
  const recent = orders.slice(0, 3);

  return (
    <AccountLayout
      section="home"
      eyebrow="Account"
      title="Welcome,"
      italic={`${firstName}.`}
      lead={user ? `${user.email}${user.phone ? ` · ${user.phone}` : ''}` : ''}
    >
      {user && defaultAddressLabel(user) ? (
        <p className="account-muted" style={{ marginTop: -8, marginBottom: 28 }}>
          기본 배송지 {defaultAddressLabel(user)}
        </p>
      ) : (
        <p className="account-muted" style={{ marginTop: -8, marginBottom: 28 }}>
          기본 배송지가 없습니다. 결제 전에 주소를 등록해 두면 편리합니다.
        </p>
      )}

      <div className="account-link-grid">
        {LINKS.filter((item) => item.path !== '/custom' || settings.customPageEnabled === true).map((item) => (
          <button key={item.path} type="button" className="account-link-card" onClick={() => navigate(item.path)}>
            <span className="account-link-card__label">{item.label}</span>
            <span className="account-link-card__hint">{item.hint}</span>
          </button>
        ))}
      </div>

      <section className="account-panel">
        <div className="account-panel__head">
          <span className="eyebrow">Recent orders</span>
          <button type="button" className="auth-link" onClick={() => navigate('/account/orders')}>
            전체 보기
          </button>
        </div>
        {error ? <p className="auth-form__banner" role="alert">{error}</p> : null}
        {loading ? (
          <p className="eyebrow">Loading…</p>
        ) : recent.length === 0 ? (
          <>
            <p className="account-muted">아직 주문 내역이 없습니다.</p>
            <button type="button" className="btn ghost" style={{ marginTop: 16 }} onClick={() => navigate('/shop')}>
              Shop the collection <span className="arr">→</span>
            </button>
          </>
        ) : (
          <ul className="account-order-list">
            {recent.map((o) => (
              <li key={o.id}>
                <button type="button" className="account-order-row" onClick={() => navigate(`/orders/${o.id}`)}>
                  <span className="account-order-row__ref" title={o.ref}>{o.ref}</span>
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
      </section>

    </AccountLayout>
  );
}
