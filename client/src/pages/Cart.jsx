import { useCallback, useEffect, useState } from 'react';
import { Reveal, Footer, goLogin, navigate } from '../components';
import { AccountBack } from './account/AccountLayout';
import { useAuth } from '../context/Auth';
import { fmtPrice } from '../data';
import { apiGetCart, apiUpdateCartItem, apiRemoveCartItem, apiClearCart } from '../api/commerceApi';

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
    if (ready && user) load();
  }, [ready, user, load]);

  const updateQty = async (itemId, quantity) => {
    if (quantity < 1) return;
    setBusyId(itemId);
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

  if (!ready || (ready && !user)) {
    return (
      <main className="page-enter auth-page">
        <section className="auth-page__inner auth-page__inner--center">
          {!ready ? (
            <p className="eyebrow">Loading…</p>
          ) : (
            <>
              <div className="eyebrow" style={{ marginBottom: 20 }}>Bag</div>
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

  const items = cart?.items || [];

  return (
    <main className="page-enter auth-page">
      <section className="auth-page__inner">
        <div className="auth-page__intro">
          <Reveal>
            <AccountBack />
            <div className="eyebrow" style={{ marginBottom: 28 }}>Bag</div>
            <h1 className="display auth-page__title">
              Your <span className="display-italic">bag.</span>
            </h1>
            {cart ? (
              <p className="auth-page__lead">{items.length}개 상품 · {fmtPrice(cart.totalAmount || 0)}</p>
            ) : null}
          </Reveal>
        </div>

        <Reveal delay={100}>
          <div className="auth-account">
            {error ? <div className="admin-alert admin-alert--error" style={{ marginBottom: 16 }}>{error}</div> : null}
            {loading ? (
              <p className="eyebrow">Loading…</p>
            ) : items.length === 0 ? (
              <>
                <p style={{ fontSize: 14, lineHeight: 1.7, color: 'var(--ink-2)' }}>
                  장바구니가 비어 있습니다.
                </p>
                <button type="button" className="btn ghost" style={{ marginTop: 20 }} onClick={() => navigate('/shop')}>
                  Shop the collection <span className="arr">→</span>
                </button>
              </>
            ) : (
              <>
                <ul style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
                  {items.map((it) => (
                    <li
                      key={it.id}
                      style={{
                        display: 'flex', gap: 16, alignItems: 'center',
                        borderBottom: '1px solid var(--line)', paddingBottom: 16,
                      }}
                    >
                      {it.imageUrl ? (
                        <img
                          src={it.imageUrl}
                          alt={it.productName}
                          style={{ width: 72, height: 90, objectFit: 'cover', flexShrink: 0 }}
                        />
                      ) : (
                        <div style={{ width: 72, height: 90, background: 'var(--bone-2)', flexShrink: 0 }} />
                      )}
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div
                          style={{ fontFamily: 'var(--serif)', fontSize: 16, cursor: 'pointer' }}
                          onClick={() => it.productIdx != null && navigate(`/shop/${it.productIdx}`)}
                        >
                          {it.productName}
                        </div>
                        <div style={{ fontSize: 12, color: 'var(--pewter)', marginTop: 2 }}>
                          {it.productRef} · {it.sizeLabel || 'One'}
                          {it.engraving ? ` · “${it.engraving}”` : ''}
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: 10 }}>
                          <button
                            type="button"
                            className="admin-btn"
                            disabled={busyId === it.id}
                            onClick={() => updateQty(it.id, it.quantity - 1)}
                          >−</button>
                          <span style={{ fontFamily: 'var(--mono)', minWidth: 24, textAlign: 'center' }}>{it.quantity}</span>
                          <button
                            type="button"
                            className="admin-btn"
                            disabled={busyId === it.id}
                            onClick={() => updateQty(it.id, it.quantity + 1)}
                          >+</button>
                          <button
                            type="button"
                            className="auth-link"
                            style={{ marginLeft: 12, fontSize: 12 }}
                            disabled={busyId === it.id}
                            onClick={() => remove(it.id)}
                          >
                            삭제
                          </button>
                        </div>
                      </div>
                      <div style={{ fontFamily: 'var(--serif)', fontSize: 15, whiteSpace: 'nowrap' }}>
                        {fmtPrice(it.lineTotal)}
                      </div>
                    </li>
                  ))}
                </ul>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginTop: 28, paddingTop: 20, borderTop: '1px solid var(--ink)' }}>
                  <div className="eyebrow">Total</div>
                  <div style={{ fontFamily: 'var(--serif)', fontSize: 24 }}>{fmtPrice(cart?.totalAmount || 0)}</div>
                </div>

                <button
                  type="button"
                  className="btn dark auth-form__submit"
                  style={{ marginTop: 24 }}
                  onClick={() => navigate('/checkout')}
                >
                  Checkout <span className="arr">→</span>
                </button>
                <button
                  type="button"
                  className="auth-link"
                  style={{ marginTop: 16 }}
                  disabled={busyId != null}
                  onClick={clear}
                >
                  장바구니 비우기
                </button>
              </>
            )}
          </div>
        </Reveal>
      </section>
      <Footer />
    </main>
  );
}
