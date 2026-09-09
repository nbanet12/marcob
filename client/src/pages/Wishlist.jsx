import { useCallback, useEffect, useState } from 'react';
import { Reveal, Footer, Link, goLogin } from '../components';
import { AccountBack } from './account/AccountLayout';
import ProductThumbnail from '../components/ProductThumbnail';
import { useAuth } from '../context/Auth';
import { fmtPrice } from '../data';
import { apiGetWishlist, apiRemoveWishlist } from '../api/commerceApi';
import { shopProductPath } from '../lib/productRoutes';

export default function Wishlist() {
  const { user, ready } = useAuth();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [busyIdx, setBusyIdx] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await apiGetWishlist();
      setItems(data);
    } catch (err) {
      setError(err.message || '위시리스트를 불러오지 못했습니다.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (ready && user) load();
  }, [ready, user, load]);

  const remove = async (productIdx) => {
    setBusyIdx(productIdx);
    try {
      await apiRemoveWishlist(productIdx);
      setItems((prev) => prev.filter((it) => it.product.idx !== productIdx));
    } catch (err) {
      setError(err.message || '삭제에 실패했습니다.');
    } finally {
      setBusyIdx(null);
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
              <div className="eyebrow" style={{ marginBottom: 20 }}>Wishlist</div>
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
    <main className="page-enter">
      <section style={{ padding: 'calc(var(--nav-h) + 80px) var(--gx) 60px' }}>
        <Reveal>
          <AccountBack />
          <div className="eyebrow" style={{ marginBottom: 28 }}>Wishlist</div>
          <h1 className="display" style={{ fontSize: 'clamp(48px, 9vw, 96px)', lineHeight: 0.92, letterSpacing: '-0.025em' }}>
            Saved <span className="display-italic">pieces.</span>
          </h1>
        </Reveal>
      </section>

      <section style={{ padding: '20px var(--gx) 100px' }}>
        {error ? <div className="admin-alert admin-alert--error" style={{ marginBottom: 20 }}>{error}</div> : null}
        {loading ? (
          <p className="eyebrow">Loading…</p>
        ) : items.length === 0 ? (
          <>
            <p style={{ fontSize: 14, lineHeight: 1.7, color: 'var(--ink-2)', marginBottom: 24 }}>
              아직 위시리스트가 비어 있습니다.
            </p>
            <Link className="btn ghost" to="/shop">
              Shop the collection <span className="arr">→</span>
            </Link>
          </>
        ) : (
          <div className="listing-grid" style={{ display: 'grid', gridTemplateColumns: `repeat(var(--shop-cols, 3), 1fr)`, gap: 'clamp(20px, 2.4vw, 40px)' }}>
            {items.map((it) => (
              <Reveal key={it.id}>
                <Link className="product-card" to={shopProductPath(it.product)}>
                  <ProductThumbnail product={it.product} ratio="4/5" />
                  <div className="product-info">
                    <div>
                      <div className="name">{it.product.name}</div>
                      <div className="ref">{it.product.ref}</div>
                    </div>
                    <div className="price">{fmtPrice(it.product.price)}</div>
                  </div>
                </Link>
                <button
                  type="button"
                  className="auth-link"
                  style={{ marginTop: 10, fontSize: 12 }}
                  disabled={busyIdx === it.product.idx}
                  onClick={() => remove(it.product.idx)}
                >
                  위시리스트에서 제거
                </button>
              </Reveal>
            ))}
          </div>
        )}
      </section>

      <Footer />
    </main>
  );
}
