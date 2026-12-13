import { lazy, Suspense, useEffect } from 'react';
import { useRoute, navigate } from './hooks/useRoute';
import { Nav } from './components';
import { TWEAK_DEFAULTS, normalizeTweaks } from './tweaks/settings';
import { trackPageView } from './lib/analytics';
import { AuthProvider, useAuth } from './context/Auth';
import { CatalogProvider, useCatalog } from './context/CatalogContext';
import { applySeo, jsonLd } from './lib/seo';
import { HomeImageEditProvider } from './context/HomeImageEdit';
import { getCollectionById } from './admin/store';
const AdminRouter = lazy(() => import('./admin/AdminRouter'));
import Home from './pages/Home';
import Listing from './pages/Listing';
import Detail from './pages/Detail';
import Story from './pages/Story';
import Silver from './pages/Silver';
import Collections from './pages/Collections';
import CollectionDetail from './pages/CollectionDetail';
import Login from './pages/Login';
import Signup from './pages/Signup';
import AgreeTerms from './pages/AgreeTerms';
import { needsConsents, isConsentExemptPath, agreePath } from './lib/consents';
import Account from './pages/Account';
import AccountProfile from './pages/account/AccountProfile';
import AccountAddresses from './pages/account/AccountAddresses';
import AccountOrders from './pages/account/AccountOrders';
import AccountCoupons from './pages/account/AccountCoupons';
import AccountConsents from './pages/account/AccountConsents';
import AccountWithdraw from './pages/account/AccountWithdraw';
import AccountClosed from './pages/account/AccountClosed';
import Cart from './pages/Cart';
import Checkout from './pages/Checkout';
import PaymentSuccess from './pages/PaymentSuccess';
import PaymentFail from './pages/PaymentFail';
import Wishlist from './pages/Wishlist';
import OrderDetail from './pages/OrderDetail';
import OrderLookup from './pages/OrderLookup';
import Recommend from './pages/Recommend';
import Inquiry from './pages/Inquiry';
import CustomRequest from './pages/CustomRequest';
import PolicyPage from './pages/PolicyPage';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';
import NotFound from './pages/NotFound';

const PAGE_PADDING_MAX = 200;
const SCALE_MIN = 50;
const SCALE_MAX = 200;
const LINE_ALPHA_MIN = 0.02;
const LINE_ALPHA_MAX = 0.4;

function RouteSeo({ path, parts }) {
  const { getCollection } = useCatalog();
  useEffect(() => {
    const root = parts[0] || '';
    const noindex = ['admin', 'account', 'checkout', 'cart', 'login', 'signup', 'test', 'orders', 'wishlist', 'inquiry', 'custom', 'auth'].includes(root);
    if (root === 'shop' && parts[1]) return;

    if (!root) {
      applySeo({ title: null, path: '/', description: 'Quiet objects, made in Seoul. Numbered editions from atelier Marcob.' });
      jsonLd({
        '@context': 'https://schema.org',
        '@type': 'Organization',
        name: 'Marcob.',
        url: new URL('/', document.querySelector('link[rel=canonical]')?.href || window.location.origin).href,
        description: 'A small Seoul atelier making sculptural accessories, by hand, in numbered editions.',
      });
      return () => jsonLd(null);
    }
    if (root === 'shop') {
      applySeo({ title: 'Shop', path: '/shop', description: 'The full Marcob. collection — rings, necklaces, earrings, and objects.' });
    } else if (root === 'collections' && parts[1]) {
      const c = getCollection(parts[1]);
      applySeo({
        title: c?.title || 'Edition',
        path,
        description: c?.sub || 'A numbered edition from atelier Marcob.',
      });
    } else if (root === 'collections') {
      applySeo({ title: 'Collections', path: '/collections', description: 'The archive of Marcob. editions.' });
    } else if (root === 'story') {
      applySeo({ title: 'Atelier', path: '/story', description: 'The house of Marcob. — Seoul atelier, numbered editions.' });
    } else if (root === 'silver') {
      applySeo({ title: '실버 소개', path: '/silver', description: 'Marcob. 실버의 소개와 연혁.' });
    } else if (root === 'recommend') {
      applySeo({ title: 'Recommend', path: '/recommend', description: 'Curated pieces from every Marcob. edition.' });
    } else if (root === 'terms') {
      applySeo({ title: '이용약관', path: '/terms', description: 'Marcob. 온라인 스토어 이용약관.' });
    } else if (root === 'privacy') {
      applySeo({ title: '개인정보처리방침', path: '/privacy', description: 'Marcob. 개인정보 수집·이용 및 처리 위탁 안내.' });
    } else if (root === 'shipping-returns') {
      applySeo({ title: '배송 · 취소 · 교환', path: '/shipping-returns', description: '국내 배송, 제작 전 취소, 사이즈 교환 및 각인 상품 안내.' });
    } else if (root === 'care') {
      applySeo({ title: '케어 · A/S', path: '/care', description: '착용, 보관, 재폴리싱, A/S 안내.' });
    } else {
      applySeo({ title: noindex ? root : 'Not found', path, noindex: true });
    }
    return () => jsonLd(null);
  }, [path, parts, getCollection]);
  useEffect(() => {
    const id = window.setTimeout(() => trackPageView(path), 0);
    return () => window.clearTimeout(id);
  }, [path]);
  return null;
}

function clamp(n, min, max) {
  return Math.min(max, Math.max(min, n));
}

function normalizeScale(v, fallback = 100) {
  if (typeof v === 'number') return clamp(v, SCALE_MIN, SCALE_MAX);
  const legacy = { small: 92, default: 100, large: 108 };
  return legacy[v] ?? fallback;
}

function normalizePagePadding(v) {
  if (typeof v === 'number') return clamp(v, 0, PAGE_PADDING_MAX);
  const legacy = { none: 0, compact: 38, editorial: 60, wide: 82 };
  return legacy[v] ?? 60;
}

function normalizeLineWeight(v) {
  if (typeof v === 'number') return clamp(v, 0, 100);
  const legacy = { light: 12, default: 30, strong: 61 };
  return legacy[v] ?? 30;
}

function gxFromSlider(v) {
  const n = normalizePagePadding(v);
  if (n <= 0) return '0px';
  const t = n / PAGE_PADDING_MAX;
  const minPx = Math.round(2 + t * 48);
  const vw = (0.8 + t * 8.4).toFixed(2);
  const maxPx = Math.round(8 + t * 160);
  return `clamp(${minPx}px, ${vw}vw, ${maxPx}px)`;
}

function gxPaddingHint(v) {
  const n = normalizePagePadding(v);
  if (n <= 0) return '0 — 좌우 여백 없음';
  const maxPx = Math.round(8 + (n / PAGE_PADDING_MAX) * 160);
  return `~${maxPx}px max · clamp ${Math.round(2 + (n / PAGE_PADDING_MAX) * 48)}px – ${maxPx}px`;
}

function lineAlphaFromSlider(v) {
  const n = normalizeLineWeight(v);
  return LINE_ALPHA_MIN + (n / 100) * (LINE_ALPHA_MAX - LINE_ALPHA_MIN);
}

function lineWeightHint(v) {
  const a = lineAlphaFromSlider(v);
  return `불투명도 ${(a * 100).toFixed(1)}%`;
}

function applyDisplayScale(scalePct) {
  const scale = normalizeScale(scalePct, 100) / 100;
  document.querySelectorAll('.display, .display-italic').forEach((el) => {
    const inline = el.style.fontSize;
    if (!inline) return;
    if (!el.dataset.tweakOrigFs) el.dataset.tweakOrigFs = inline;
    el.style.fontSize = scale === 1
      ? el.dataset.tweakOrigFs
      : `calc(${el.dataset.tweakOrigFs} * ${scale})`;
  });
}

function Storefront() {
  const route = useRoute();
  const { parts } = route;
  const { appearance } = useCatalog();
  const { user, ready } = useAuth();
  const t = normalizeTweaks(appearance);

  const base = normalizeScale(t.baseScale ?? t.fontScale, 100);
  const display = normalizeScale(t.displayScale, 100);
  const meta = normalizeScale(t.metaScale, 100);
  const padding = normalizePagePadding(t.pagePadding);
  const line = normalizeLineWeight(t.lineWeight);
  const isAdminRoute = parts[0] === 'admin' || parts[0] === 'test';
  const activeCollection = parts[0] === 'collections' && parts[1] ? getCollectionById(parts[1]) : null;
  const navTone = activeCollection?.tone === 'ink' ? 'dark' : t.navTone;
  const productCardMode = t.productCardMode === 'solid' ? 'solid' : 'tone';

  useEffect(() => {
    const root = document.documentElement;
    const bone = t.bgColor;
    root.style.setProperty('--bone', bone);
    root.style.setProperty('--ink', t.accentColor);
    root.style.setProperty('--ink-2', 'color-mix(in srgb, var(--ink) 70%, var(--bone))');
    root.style.setProperty('--bone-2', 'color-mix(in srgb, var(--bone) 93%, var(--ink))');
    root.style.setProperty('--champagne', 'color-mix(in srgb, var(--ink) 38%, var(--bone))');
    root.style.setProperty('--pewter', t.mutedColor);
    root.style.setProperty('--pewter-2', t.secondaryMutedColor);
    root.style.setProperty('--font-scale', String(base / 100));
    root.style.setProperty('--type-display-scale', String(display / 100));
    root.style.setProperty('--type-meta-scale', String(meta / 100));
    root.style.setProperty('--shop-cols', String(clamp(t.shopCols ?? 3, 1, 6)));
    root.style.setProperty('--line-alpha', String(lineAlphaFromSlider(line)));
    root.style.setProperty('--grain-opacity', String(clamp(t.grainIntensity ?? 70, 0, 150) / 100));
    root.style.setProperty('--gx', gxFromSlider(padding));
    root.style.setProperty('--hero-bg-top', t.heroBgTop);
    root.style.setProperty('--hero-bg-bottom', t.heroBgBottom);
    root.style.setProperty('--hero-title', t.heroTitleColor);
    root.style.setProperty('--hero-italic', t.heroItalicColor);
    root.style.setProperty('--hero-lead', t.heroLeadColor);
    root.classList.toggle('product-card-solid', productCardMode === 'solid');
    if (productCardMode === 'solid') {
      root.style.setProperty('--product-card-bg', t.productCardBg ?? TWEAK_DEFAULTS.productCardBg);
    } else {
      root.style.removeProperty('--product-card-bg');
    }
    root.classList.toggle('reveal-off', !t.revealMotion);
    root.classList.toggle('grid-layout-aligned', t.gridLayout === 'aligned');
    root.classList.toggle('grid-layout-editorial', t.gridLayout !== 'aligned');
    root.classList.toggle('tone-cool', t.stylePreset === 'cool');
    root.classList.toggle('tone-cool2', t.stylePreset === 'cool2');
    root.classList.toggle('home-hero-headline-hidden', t.heroHeadlineVisible === false);
    root.classList.toggle('live-images', !!t.liveImages);
    document.body.style.background = bone;
  }, [t, base, display, meta, padding, line, productCardMode]);

  useEffect(() => {
    const id = requestAnimationFrame(() => applyDisplayScale(display));
    return () => cancelAnimationFrame(id);
  }, [display, route.path]);

  useEffect(() => {
    if (parts[0] !== 'test') return;
    const rest = parts.slice(1).join('/');
    navigate(rest ? `/admin/${rest}` : '/admin', { replace: true });
  }, [parts]);

  useEffect(() => {
    if (!ready || !user || !needsConsents(user)) return;
    const here = `${window.location.pathname}${window.location.search}`;
    if (isConsentExemptPath(window.location.pathname)) return;
    navigate(agreePath(here), { replace: true });
  }, [ready, user, route.path]);

  let page;
  if (parts.length === 0 || parts[0] === '') {
    page = <Home />;
  } else if (parts[0] === 'shop' && parts.length === 1) {
    page = <Listing />;
  } else if (parts[0] === 'shop' && parts.length >= 2) {
    page = <Detail id={parts[1]} />;
  } else if (parts[0] === 'collections' && parts.length === 1) {
    page = <Collections />;
  } else if (parts[0] === 'collections' && parts.length >= 2) {
    page = <CollectionDetail id={parts[1]} />;
  } else if (parts[0] === 'story') {
    page = <Story />;
  } else if (parts[0] === 'silver') {
    page = <Silver />;
  } else if (parts[0] === 'login') {
    page = <Login />;
  } else if (parts[0] === 'signup') {
    page = <Signup />;
  } else if (parts[0] === 'terms' || parts[0] === 'privacy' || parts[0] === 'shipping-returns' || parts[0] === 'care') {
    page = <PolicyPage slug={parts[0]} />;
  } else if (parts[0] === 'auth' && parts[1] === 'forgot') {
    page = <ForgotPassword />;
  } else if (parts[0] === 'auth' && parts[1] === 'reset') {
    page = <ResetPassword />;
  } else if (parts[0] === 'auth' && parts[1] === 'agree') {
    page = <AgreeTerms />;
  } else if (parts[0] === 'account') {
    const sub = parts[1];
    if (sub === 'profile') page = <AccountProfile />;
    else if (sub === 'addresses') page = <AccountAddresses />;
    else if (sub === 'orders') page = <AccountOrders />;
    else if (sub === 'coupons') page = <AccountCoupons />;
    else if (sub === 'consents') page = <AccountConsents />;
    else if (sub === 'closed') page = <AccountClosed />;
    else if (sub === 'withdraw') page = <AccountWithdraw />;
    else page = <Account />;
  } else if (parts[0] === 'orders' && parts.length < 2) {
    page = <AccountOrders />;
  } else if (parts[0] === 'cart') {
    page = <Cart />;
  } else if (parts[0] === 'checkout' && parts[1] === 'success') {
    page = <PaymentSuccess />;
  } else if (parts[0] === 'checkout' && parts[1] === 'fail') {
    page = <PaymentFail />;
  } else if (parts[0] === 'checkout') {
    page = <Checkout />;
  } else if (parts[0] === 'wishlist') {
    page = <Wishlist />;
  } else if (parts[0] === 'orders' && parts[1] === 'lookup') {
    page = <OrderLookup />;
  } else if (parts[0] === 'orders' && parts.length >= 2) {
    page = <OrderDetail id={parts[1]} />;
  } else if (parts[0] === 'recommend') {
    page = <Recommend />;
  } else if (parts[0] === 'inquiry') {
    page = <Inquiry />;
  } else if (parts[0] === 'custom') {
    page = <CustomRequest />;
  } else if (parts[0] === 'admin' || parts[0] === 'test') {
    page = <AdminRouter parts={parts.slice(1)} />;
  } else {
    page = <NotFound />;
  }

  return (
    <HomeImageEditProvider liveImages={!!t.liveImages}>
      {!isAdminRoute ? <Nav tone={navTone} /> : null}
      <RouteSeo path={route.path} parts={parts} />
      <Suspense fallback={<main className="auth-page"><p>Loading…</p></main>}><div key={route.path}>{page}</div></Suspense>

    </HomeImageEditProvider>
  );
}

export default function App() {
  return <AuthProvider><CatalogProvider><Storefront /></CatalogProvider></AuthProvider>;
}
