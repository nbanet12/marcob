import { Footer, goLogin, navigate } from '../../components';
import { useAuth } from '../../context/Auth';

export const ACCOUNT_NAV = [
  { id: 'home', path: '/account', label: 'Overview' },
  { id: 'orders', path: '/account/orders', label: 'Orders' },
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
  const { user, ready, isAdmin, logout } = useAuth();

  if (!ready || !user) {
    return (
      <main className="page-enter auth-page">
        <section className="auth-page__inner auth-page__inner--center">
          {!ready ? (
            <p className="eyebrow">Loading…</p>
          ) : (
            <>
              <div className="eyebrow" style={{ marginBottom: 20 }}>Account</div>
              <h1 className="display" style={{ fontSize: 'clamp(32px, 5vw, 48px)', marginBottom: 20 }}>
                Sign in <span className="display-italic">to continue.</span>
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
    <main className="page-enter account-page">
      <section className="account-shell">
        <aside className="account-nav">
          <p className="eyebrow account-nav__label">Account</p>
          <nav>
            {ACCOUNT_NAV.map((item) => (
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
            onClick={() => {
              logout();
              navigate('/login');
            }}
          >
            Sign out
          </button>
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
