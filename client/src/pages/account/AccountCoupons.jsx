import { useCallback, useEffect, useState } from 'react';
import { navigate } from '../../components';
import { useAuth } from '../../context/Auth';
import { apiMyCoupons } from '../../api/commerceApi';
import { fmtPrice } from '../../data';
import AccountLayout from './AccountLayout';

function discountLabel(coupon) {
  if (coupon.discountType === 'PERCENT') return `${coupon.discountValue}%`;
  return fmtPrice(coupon.discountValue);
}

function when(iso) {
  if (!iso) return '기한 없음';
  try {
    return `${new Date(iso).toLocaleDateString('ko-KR')}까지`;
  } catch {
    return iso;
  }
}

export default function AccountCoupons() {
  const { user, ready } = useAuth();
  const [coupons, setCoupons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      setCoupons(await apiMyCoupons());
    } catch (err) {
      setError(err.message || '쿠폰을 불러오지 못했습니다.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (ready && user) load();
  }, [ready, user, load]);

  const available = coupons.filter((coupon) => coupon.available);
  const used = coupons.filter((coupon) => !coupon.available);

  return (
    <AccountLayout
      section="coupons"
      eyebrow="Coupons"
      title="Your"
      italic="coupons."
      lead="발행된 쿠폰을 결제 화면에서 코드로 적용할 수 있습니다."
    >
      {error ? <p className="auth-form__banner" role="alert">{error}</p> : null}
      {loading ? (
        <p className="eyebrow">Loading…</p>
      ) : coupons.length === 0 ? (
        <p className="account-muted">보유한 쿠폰이 없습니다.</p>
      ) : (
        <>
          <ul className="account-order-list">
            {available.map((coupon) => (
              <li key={coupon.id}>
                <button
                  type="button"
                  className="account-order-row"
                  onClick={() => {
                    sessionStorage.setItem('marcob.coupon', coupon.code);
                    navigate('/checkout');
                  }}
                >
                  <span className="account-order-row__ref">{coupon.code}</span>
                  <span className="account-order-row__name">{coupon.name}</span>
                  <span className="account-order-row__meta">
                    {discountLabel(coupon)}
                    {coupon.minOrderAmount ? ` · ${fmtPrice(coupon.minOrderAmount)} 이상` : ''}
                    {` · ${when(coupon.expiresAt)}`}
                  </span>
                </button>
              </li>
            ))}
          </ul>
          {used.length ? (
            <section className="account-panel" style={{ marginTop: 28 }}>
              <div className="account-panel__head"><span className="eyebrow">사용할 수 없음</span></div>
              {used.map((coupon) => (
                <p key={coupon.id} className="account-muted">{coupon.name} · {coupon.code}</p>
              ))}
            </section>
          ) : null}
        </>
      )}
    </AccountLayout>
  );
}
