import { useState, useEffect, useRef } from 'react';
import { navigate, Link } from '../hooks/useRoute';
import { useAuth } from '../context/Auth';
import { useCatalog } from '../context/CatalogContext';
import { apiGetCart, apiSubscribeNewsletter } from '../api/commerceApi';

export { navigate, Link, loginPath, goLogin } from '../hooks/useRoute';

/* ===== Reveal on scroll ===== */
export function Reveal({ children, delay = 0, as = 'div', style, className = '' }) {
  const ref = useRef(null);
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          setShown(true);
          io.disconnect();
        }
      });
    }, { threshold: 0.08 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  const Tag = as;
  return (
    <Tag ref={ref} className={`reveal ${shown ? 'in' : ''} ${className}`} style={{ ...style, transitionDelay: `${delay}ms` }}>
      {children}
    </Tag>
  );
}

/* ===== SVG silhouettes ===== */
export function ObjSilhouette({ kind, stroke = 'rgba(12,11,9,0.32)' }) {
  const c = { fill: 'none', stroke, strokeWidth: 0.6, strokeLinecap: 'round' };
  if (kind === 'ring') return (
    <svg viewBox="0 0 100 100">
      <ellipse cx="50" cy="50" rx="28" ry="14" {...c} />
      <ellipse cx="50" cy="50" rx="28" ry="14" {...c} strokeWidth="0.3" transform="rotate(8 50 50)" />
      <ellipse cx="50" cy="50" rx="22" ry="11" {...c} strokeWidth="0.3" />
    </svg>
  );
  if (kind === 'chain') return (
    <svg viewBox="0 0 100 100">
      <path d="M20 50 Q35 30 50 50 T80 50" {...c} />
      {Array.from({ length: 7 }).map((_, i) => (
        <ellipse key={i} cx={22 + i * 8.5} cy={50 + Math.sin(i * 0.9) * 6} rx="3.2" ry="2" {...c} strokeWidth="0.5" />
      ))}
    </svg>
  );
  if (kind === 'earring') return (
    <svg viewBox="0 0 100 100">
      <circle cx="42" cy="36" r="2" {...c} strokeWidth="0.4" />
      <path d="M42 38 L42 58" {...c} />
      <ellipse cx="42" cy="66" rx="8" ry="11" {...c} />
      <circle cx="58" cy="36" r="2" {...c} strokeWidth="0.4" />
      <path d="M58 38 L58 58" {...c} />
      <ellipse cx="58" cy="66" rx="8" ry="11" {...c} />
    </svg>
  );
  if (kind === 'pendant') return (
    <svg viewBox="0 0 100 100">
      <path d="M20 30 Q50 28 80 30" {...c} />
      <path d="M20 30 L46 62" {...c} strokeWidth="0.4" />
      <path d="M80 30 L54 62" {...c} strokeWidth="0.4" />
      <path d="M46 62 L42 72 L50 80 L58 72 L54 62 Z" {...c} />
    </svg>
  );
  if (kind === 'cuff') return (
    <svg viewBox="0 0 100 100">
      <path d="M30 38 Q50 24 70 38 L70 62 Q50 78 30 62 Z" {...c} />
      <path d="M30 38 Q50 24 70 38" {...c} strokeWidth="0.3" transform="translate(0 3)" />
      <path d="M30 62 Q50 78 70 62" {...c} strokeWidth="0.3" transform="translate(0 -3)" />
    </svg>
  );
  if (kind === 'bag') return (
    <svg viewBox="0 0 100 100">
      <path d="M30 38 L70 38 L74 78 L26 78 Z" {...c} />
      <path d="M38 38 Q38 24 50 24 Q62 24 62 38" {...c} />
    </svg>
  );
  return null;
}

export function ProductPhoto({ tone = 'bone', kind = 'ring', refLabel, topR, botL, botR, ratio = '4/5', stroke }) {
  const solidCards = typeof document !== 'undefined'
    && document.documentElement.classList.contains('product-card-solid');
  const silhouetteStroke = stroke || (
    tone === 'ink' && !solidCards ? 'rgba(217,209,191,0.42)' : 'rgba(12,11,9,0.32)'
  );
  return (
    <div className={`product-photo tone-${tone}`} style={{ aspectRatio: ratio }}>
      <div className="grain" />
      {(refLabel || topR) && (
        <div className="corner-meta">
          <span>{refLabel || ''}</span>
          <span>{topR || ''}</span>
        </div>
      )}
      <div className="obj-svg">
        <ObjSilhouette kind={kind} stroke={silhouetteStroke} />
      </div>
      {(botL || botR) && (
        <div className="bottom-meta">
          <span>{botL || ''}</span>
          <span>{botR || ''}</span>
        </div>
      )}
    </div>
  );
}

export function Marquee({ items }) {
  const doubled = [...items, ...items];
  return (
    <div className="marquee">
      <div className="marquee-track">
        {doubled.map((t, i) => (
          <span key={i} className="eyebrow" style={{ fontSize: 12 }}>{t}</span>
        ))}
      </div>
    </div>
  );
}

export function Nav({ tone = 'transparent' }) {
  const { user, ready, isAdmin } = useAuth();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [cartCount, setCartCount] = useState(0);
  const accountPath = user ? '/account' : '/login';
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 30);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!user) {
      setCartCount(0);
      return undefined;
    }
    let cancelled = false;
    const refresh = () => {
      apiGetCart()
        .then((data) => {
          if (!cancelled) {
            setCartCount((data.items || []).reduce((sum, it) => sum + (it.quantity || 0), 0));
          }
        })
        .catch(() => { if (!cancelled) setCartCount(0); });
    };
    refresh();
    window.addEventListener('marcob-cart-refresh', refresh);
    return () => {
      cancelled = true;
      window.removeEventListener('marcob-cart-refresh', refresh);
    };
  }, [user]);

  const darkHeader = tone === 'darkHeader';
  const solid =
    tone === 'solid'
    || darkHeader
    || (tone === 'transparent' && scrolled)
    || (tone === 'dark' && scrolled);
  const dark = tone === 'dark' || darkHeader;

  const go = (p) => { setMenuOpen(false); navigate(p); };
  return (
    <>
      <nav
        className={`nav ${solid ? 'solid' : 'transparent'} ${dark ? 'dark' : ''}${darkHeader ? ' dark-header' : ''}`}
      >
        <div className="left">
          <a className="desktop-only" href="/shop" onClick={(e) => { e.preventDefault(); go('/shop'); }}>Shop</a>
          <a className="desktop-only" href="/collections" onClick={(e) => { e.preventDefault(); go('/collections'); }}>Collections</a>
          <a className="desktop-only" href="/story" onClick={(e) => { e.preventDefault(); go('/story'); }}>Atelier</a>
          <button type="button" className="mobile-only" onClick={() => setMenuOpen(true)} style={{ fontFamily: 'var(--mono)', fontSize: 11, letterSpacing: '0.18em', textTransform: 'uppercase' }}>Menu</button>
        </div>
        <div className="wordmark" onClick={() => go('/')} role="link" tabIndex={0}>Marcob.</div>
        <div className="right">
          <a className="desktop-only" href="/recommend" onClick={(e) => { e.preventDefault(); go('/recommend'); }}>Recommend</a>
          {user ? <a className="desktop-only" href="/wishlist" onClick={(e) => { e.preventDefault(); go('/wishlist'); }}>Wishlist</a> : null}
          <a className="desktop-only" href={accountPath} onClick={(e) => { e.preventDefault(); go(accountPath); }}>
            {ready && user ? user.name.split(' ')[0] : 'Account'}
          </a>
          {isAdmin ? (
            <a className="desktop-only" href="/admin" onClick={(e) => { e.preventDefault(); go('/admin'); }} style={{ opacity: 0.85 }}>Admin</a>
          ) : null}
          <a href="/cart" onClick={(e) => { e.preventDefault(); go('/cart'); }} style={{ fontFamily: 'var(--mono)', fontSize: 11, letterSpacing: '0.18em', textTransform: 'uppercase' }}>Bag ({cartCount})</a>
        </div>
      </nav>

      <div className={`menu-drawer ${menuOpen ? 'open' : ''}`} aria-hidden={!menuOpen}>
        <button type="button" className="close" onClick={() => setMenuOpen(false)}>Close ×</button>
        <div style={{ marginTop: 24 }}>
          <a className="item" href="/" onClick={(e) => { e.preventDefault(); go('/'); }}>Home <span className="it">— overview</span></a>
          <a className="item" href="/shop" onClick={(e) => { e.preventDefault(); go('/shop'); }}>Shop <span className="it">— the collection</span></a>
          <a className="item" href="/collections" onClick={(e) => { e.preventDefault(); go('/collections'); }}>Collections <span className="it">— the archive</span></a>
          <a className="item" href="/story" onClick={(e) => { e.preventDefault(); go('/story'); }}>Atelier <span className="it">— our house</span></a>
          <a className="item" href="/recommend" onClick={(e) => { e.preventDefault(); go('/recommend'); }}>Recommend <span className="it">— curated</span></a>
          {user ? <a className="item" href="/wishlist" onClick={(e) => { e.preventDefault(); go('/wishlist'); }}>Wishlist <span className="it">— saved</span></a> : null}
          <a className="item" href="/cart" onClick={(e) => { e.preventDefault(); go('/cart'); }}>Bag <span className="it">— {cartCount} items</span></a>
          <a className="item" href={accountPath} onClick={(e) => { e.preventDefault(); go(accountPath); }}>Account <span className="it">— {user ? 'your profile' : 'sign in'}</span></a>
        </div>
        <div style={{ marginTop: 'auto', display: 'flex', justifyContent: 'space-between', fontFamily: 'var(--mono)', fontSize: 10, letterSpacing: '0.16em', textTransform: 'uppercase', color: 'var(--pewter)' }}>
          <span>© Marcob. 2026</span>
          <span>Seoul</span>
        </div>
      </div>
    </>
  );
}

function FooterNavItem({ item }) {
  const style = { fontSize: 14, color: 'var(--ink-2)' };
  if (item.href.startsWith('mailto:') || item.href.startsWith('http')) {
    return (
      <a href={item.href} style={style}>
        {item.label}
      </a>
    );
  }
  return (
    <Link to={item.href} style={style}>
      {item.label}
    </Link>
  );
}

function legalBits(settings) {
  const bits = [];
  if (settings.legalName) bits.push(settings.legalName);
  if (settings.ceoName) bits.push(`대표 ${settings.ceoName}`);
  if (settings.businessAddress) bits.push(settings.businessAddress);
  if (settings.businessPhone) bits.push(settings.businessPhone);
  if (settings.businessNumber) bits.push(`사업자등록번호 ${settings.businessNumber}`);
  if (settings.mailOrderNumber) {
    const office = settings.mailOrderOffice ? ` (${settings.mailOrderOffice})` : '';
    bits.push(`통신판매업 ${settings.mailOrderNumber}${office}`);
  }
  return bits;
}

export function Footer() {
  const { settings } = useCatalog();
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState('');
  const contact = settings.contactEmail || 'hello@marcob.studio';
  const imprint = legalBits(settings);
  const columns = [
    {
      h: 'Shop',
      items: [
        { label: 'Shop', href: '/shop' },
        { label: 'Collections', href: '/collections' },
        { label: 'Recommend', href: '/recommend' },
      ],
    },
    {
      h: 'Atelier',
      items: [
        { label: 'Story', href: '/story' },
        { label: 'Care', href: '/care' },
        { label: 'Visit', href: '/story' },
      ],
    },
    {
      h: 'House',
      items: [
        { label: 'Shipping & returns', href: '/shipping-returns' },
        { label: 'Terms', href: '/terms' },
        { label: 'Privacy', href: '/privacy' },
        { label: 'Contact', href: `mailto:${contact}` },
      ],
    },
  ];

  const subscribe = async (e) => {
    e.preventDefault();
    const val = email.trim();
    if (!val) return;
    setStatus('');
    try {
      await apiSubscribeNewsletter(val);
      setEmail('');
      setStatus('구독해 주셔서 감사합니다.');
    } catch (err) {
      setStatus(err.message || '구독에 실패했습니다.');
    }
  };

  return (
    <section className="footer">
      <div className="hr-strong" style={{ marginBottom: 60 }} />
      <div className="cols">
        <div>
          <div className="wordmark">{settings.siteName || 'Marcob.'}</div>
          <p className="display" style={{ fontSize: 'clamp(22px, 2.5vw, 30px)', lineHeight: 1.15, maxWidth: 380 }}>
            Letters from the atelier, four times a year. <span className="display-italic">No more.</span>
          </p>
          {settings.footerNewsletterEnabled !== false ? (
            <form
              onSubmit={subscribe}
              style={{ marginTop: 32, display: 'flex', borderBottom: '1px solid var(--ink)', paddingBottom: 12, maxWidth: 380 }}
            >
              <input
                placeholder="your@email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                style={{ flex: 1, fontSize: 14 }}
              />
              <button type="submit" style={{ background: 'none', border: 'none', cursor: 'pointer', fontFamily: 'var(--mono)', fontSize: 11, letterSpacing: '0.18em', textTransform: 'uppercase' }}>Subscribe →</button>
            </form>
          ) : null}
          {status ? <p className="eyebrow" style={{ marginTop: 12 }}>{status}</p> : null}
        </div>
        {columns.map((col) => (
          <div key={col.h}>
            <div className="eyebrow" style={{ marginBottom: 20 }}>{col.h}</div>
            <ul style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {col.items.map((item) => (
                <li key={item.label}>
                  <FooterNavItem item={item} />
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      {imprint.length ? (
        <p className="footer-legal">{imprint.join(' · ')}</p>
      ) : null}
      <div className="meta">
        <span>© Marcob. · Seoul, since 2018</span>
        <span>
          <Link to="/terms">Terms</Link>
          {' · '}
          <Link to="/privacy">Privacy</Link>
          {' · '}
          <Link to="/shipping-returns">Shipping</Link>
        </span>
      </div>
    </section>
  );
}
