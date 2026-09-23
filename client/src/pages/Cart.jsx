import { selectionSummary } from '../lib/productOptions';
import { useCallback, useEffect, useState } from 'react';
import { Footer, navigate } from '../components';
import { AuthLoading, useAuth } from '../context/Auth';
import { fmtPrice } from '../data';
import { apiGetCart, apiUpdateCartItem, apiRemoveCartItem, apiClearCart } from '../api/commerceApi';
import AccountLayout from './account/AccountLayout';

export default function Cart() {
  const { user, ready } = useAuth();
  const [cart, setCart] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [busyId, setBusyId] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await apiGetCart();
      setCart(data);
    } catch (err) {
      setError(err.message || '장바구니를 불러오지 못했습니다.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (ready) load();
  }, [ready, user, load]);

  const updateQty = async (itemId, quantity) => {
    if (quantity < 1) return;
    setBusyId(itemId);
    setError('');
    try {
      const data = await apiUpdateCartItem(itemId, quantity);
      setCart(data);
      window.dispatchEvent(new CustomEvent('marcob-cart-refresh'));
    } catch (err) {
      setError(err.message || '수량 변경에 실패했습니다.');
    } finally {
      setBusyId(null);
    }
  };

  const remove = async (itemId) => {
    setBusyId(itemId);
    setError('');
    try {
      const data = await apiRemoveCartItem(itemId);
      setCart(data);
      window.dispatchEvent(new CustomEvent('marcob-cart-refresh'));
    } catch (err) {
      setError(err.message || '삭제에 실패했습니다.');
    } finally {
      setBusyId(null);
    }
  };

  const clear = async () => {
    if (!window.confirm('장바구니를 비울까요?')) return;
    setBusyId('clear');
    setError('');
    try {
      await apiClearCart();
      await load();
      window.dispatchEvent(new CustomEvent('marcob-cart-refresh'));
    } catch (err) {
      setError(err.message || '비우기에 실패했습니다.');
    } finally {
      setBusyId(null);
    }
  };

  if (!ready) return <AuthLoading />;

  const items = cart?.items || [];
  const lead = loading
    ? '불러오는 중…'
    : items.length
      ? `${items.length}개 상품 · ${fmtPrice(cart?.totalAmount || 0)}`
      : '장바구니가 비어 있습니다.';

  const body = (
    <>
      {error ? <p className="auth-form__banner" role="alert">{error}</p> : null}
      {loading ? (
        <p className="eyebrow">Loading…</p>
      ) : items.length === 0 ? (
        <>
          <p className="account-muted">담은 상품이 없습니다.</p>
          <button type="button" className="btn ghost bag-empty__cta" onClick={() => navigate('/shop')}>
            Shop the collection <span className="arr">→</span>
          </button>
        </>
      ) : (
        <div className="bag">
          <ul className="bag-list">
            {items.map((it) => (
              <li key={it.id} className="bag-item">
                <button
                  type="button"
                  className="bag-item__media"
                  onClick={() => it.productIdx != null && navigate(`/shop/${it.productIdx}`)}
                >
                  {it.imageUrl ? (
                    <img src={it.imageUrl} alt={it.productName} />
                  ) : (
                    <span className="bag-item__placeholder" />
                  )}
                </button>
                <div className="bag-item__body">
                  <button
                    type="button"
                    className="bag-item__name"
                    onClick={() => it.productIdx != null && navigate(`/shop/${it.productIdx}`)}
                  >
                    {it.productName}
                  </button>
                  <p className="bag-item__meta">{it.productRef}</p>
                  {selectionSummary(it) || it.engraving ? (
                    <p className="bag-item__meta">
                      {selectionSummary(it)}
                      {selectionSummary(it) && it.engraving ? ' · ' : ''}
                      {it.engraving ? `각인 “${it.engraving}”` : ''}
                    </p>
                  ) : null}
                  <div className="bag-item__controls">
                    <div className="bag-qty">
                      <button
                        type="button"
                        aria-label="수량 줄이기"
                        disabled={busyId === it.id || it.quantity <= 1}
                        onClick={() => updateQty(it.id, it.quantity - 1)}
                      >
                        −
                      </button>
                      <span>{it.quantity}</span>
                      <button
                        type="button"
                        aria-label="수량 늘리기"
                        disabled={busyId === it.id}
                        onClick={() => updateQty(it.id, it.quantity + 1)}
                      >
                        +
                      </button>
                    </div>
                    <button
                      type="button"
                      className="auth-link bag-item__remove"
                      disabled={busyId === it.id}
                      onClick={() => remove(it.id)}
                    >
                      삭제
                    </button>
                  </div>
                </div>
                {it.available === false ? <p role="alert" style={{ color: '#9b3028' }}>{it.unavailableReason || '상품 옵션을 다시 선택해 주세요.'}</p> : null}
                <div className="bag-item__price">
                  {fmtPrice(it.lineTotal)}
                  {it.quantity > 1 ? (
                    <span className="bag-item__unit">{fmtPrice(it.unitPrice)} × {it.quantity}</span>
                  ) : null}
                </div>
              </li>
            ))}
          </ul>

          <div className="bag-summary">
            <div className="bag-summary__row">
              <span>상품 금액</span>
              <span>{fmtPrice(cart?.totalAmount || 0)}</span>
            </div>
            <div className="bag-summary__row">
              <span>배송비</span>
              <span>무료</span>
            </div>
            <div className="bag-summary__total">
              <span className="eyebrow">Total</span>
              <strong>{fmtPrice(cart?.totalAmount || 0)}</strong>
            </div>
          </div>

          <div className="bag-actions">
            <button type="button" className="btn dark" onClick={() => navigate('/checkout')}>
              Checkout <span className="arr">→</span>
            </button>
            <button
              type="button"
              className="auth-link"
              disabled={busyId != null}
              onClick={clear}
            >
              장바구니 비우기
            </button>
          </div>
        </div>
      )}
    </>
  );

  if (user) {
    return (
      <AccountLayout section="cart" eyebrow="Bag" title="Your" italic="bag." lead={lead}>
        {body}
      </AccountLayout>
    );
  }

  return (
    <main className="page-enter checkout-page">
      <section className="checkout-layout checkout-layout--single">
        <div className="checkout-main">
          <div className="eyebrow" style={{ marginBottom: 20 }}>Bag</div>
          <h1 className="display checkout-title">
            Your <span className="display-italic">bag.</span>
          </h1>
          <p className="auth-page__lead">{lead}</p>
          {body}
        </div>
      </section>
      <Footer />
    </main>
  );
}
