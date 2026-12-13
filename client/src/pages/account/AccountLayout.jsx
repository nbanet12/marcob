import { useState } from 'react';
import { useCatalog } from '../../context/CatalogContext';
import { Footer, navigate } from '../../components';
import { AuthLoading, useAuth, useRequireAuth } from '../../context/Auth';

export const ACCOUNT_NAV = [
  { id: 'home', path: '/account', label: 'Overview' },
  { id: 'orders', path: '/account/orders', label: 'Orders' },
  { id: 'coupons', path: '/account/coupons', label: 'Coupons' },
  { id: 'profile', path: '/account/profile', label: 'Profile' },
  { id: 'addresses', path: '/account/addresses', label: 'Address' },
  { id: 'wishlist', path: '/wishlist', label: 'Wishlist' },
  { id: 'inquiry', path: '/inquiry', label: 'Inquiry' },
  { id: 'custom', path: '/custom', label: 'Custom' },
  { id: 'cart', path: '/cart', label: 'Bag' },
  { id: 'consents', path: '/account/consents', label: 'Consents' },
];

export function AccountBack() {
  return (
    <button type="button" className="account-back" onClick={() => navigate('/account')}>
      ← Account
    </button>
  );
}

export default function AccountLayout({ section, eyebrow, title, italic, lead, children }) {
  const { allowed } = useRequireAuth();
  const { settings } = useCatalog();
  const { user, isAdmin, logout } = useAuth();
  const [logoutError, setLogoutError] = useState('');

  if (!allowed) return <AuthLoading />;

  return (
    <main className="page-enter account-page">
      <section className="account-shell">
        <aside className="account-nav">
          <p className="eyebrow account-nav__label">Account</p>
          <nav>
            {ACCOUNT_NAV.filter((item) => item.id !== 'custom' || settings.customPageEnabled === true).map((item) => (
              <button
                key={item.id}
                type="button"
                className={`account-nav__item${section === item.id ? ' is-active' : ''}`}
                onClick={() => navigate(item.path)}
              >
                {item.label}
              </button>
            ))}
          </nav>
          {isAdmin ? (
            <button type="button" className="account-nav__item" onClick={() => navigate('/admin')}>
              Admin
            </button>
          ) : null}
          <button
            type="button"
            className="account-nav__item"
            onClick={async () => {
              try { await logout(); navigate('/login'); }
              catch { setLogoutError('로그아웃하지 못했습니다. 다시 시도해 주세요.'); }
            }}
          >
            Sign out
          </button>
          {logoutError && <p role="alert">{logoutError}</p>}
        </aside>

        <div className="account-main">
          <header className="account-main__head">
            {eyebrow ? <p className="eyebrow" style={{ marginBottom: 20 }}>{eyebrow}</p> : null}
            <h1 className="display account-main__title">
              {title}
              {italic ? <> <span className="display-italic">{italic}</span></> : null}
            </h1>
            {lead ? <p className="auth-page__lead">{lead}</p> : null}
          </header>
          {children}
        </div>
      </section>
      <Footer />
    </main>
  );
}
