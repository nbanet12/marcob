import { useEffect } from 'react';
import { useRoute, navigate } from './hooks/useRoute';
import { Nav } from './components';
import {
  useTweaks,
  TweaksPanel,
  TweakSection,
  TweakColor,
  TweakHint,
  TweakRadio,
  TweakSlider,
  TweakToggle,
  TweakCapture,
  TweakStylePresets,
} from './tweaks/TweaksPanel';
import { copyTweaksToClipboard } from './tweaks/tweakCapture';
import { STYLE_PRESETS, getPresetClearValues } from './tweaks/stylePresets';
import { AuthProvider } from './context/Auth';
import { CatalogProvider, useCatalog } from './context/CatalogContext';
import { applySeo, jsonLd } from './lib/seo';
import { HomeImageEditProvider } from './context/HomeImageEdit';
import { getCollectionById } from './admin/store';
import AdminRouter from './admin/AdminRouter';
import HomeImageEditToggle from './components/HomeImageEditToggle';
import Home from './pages/Home';
import Listing from './pages/Listing';
import Detail from './pages/Detail';
import Story from './pages/Story';
import Collections from './pages/Collections';
import CollectionDetail from './pages/CollectionDetail';
import Login from './pages/Login';
import Signup from './pages/Signup';
import Account from './pages/Account';
import AccountProfile from './pages/account/AccountProfile';
import AccountAddresses from './pages/account/AccountAddresses';
import AccountOrders from './pages/account/AccountOrders';
import AccountConsents from './pages/account/AccountConsents';
import AccountWithdraw from './pages/account/AccountWithdraw';
import AccountClosed from './pages/account/AccountClosed';
import Cart from './pages/Cart';
import Checkout from './pages/Checkout';
import PaymentSuccess from './pages/PaymentSuccess';
import PaymentFail from './pages/PaymentFail';
import Wishlist from './pages/Wishlist';
import OrderDetail from './pages/OrderDetail';
import Recommend from './pages/Recommend';
import Inquiry from './pages/Inquiry';
import CustomRequest from './pages/CustomRequest';
import PolicyPage from './pages/PolicyPage';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';
import NotFound from './pages/NotFound';

export const TWEAK_DEFAULTS = {
  bgColor: '#F5EFE0',
  accentColor: '#1A1A1A',
  mutedColor: '#928F87',
  secondaryMutedColor: '#B0ADA6',
  baseScale: 100,
  displayScale: 100,
  metaScale: 100,
  revealMotion: true,
  shopCols: 3,
  gridLayout: 'aligned',
  navTone: 'transparent',
  lineWeight: 30,
  grainIntensity: 70,
  pagePadding: 60,
  stylePreset: null,
  heroBgTop: '#F5EFE0',
  heroBgBottom: '#E8E2D4',
  heroTitleColor: '#1A1A1A',
  heroItalicColor: '#5C5A55',
  heroLeadColor: '#3A3936',
  heroHeadlineVisible: true,
  productCardMode: 'tone',
  productCardBg: '#F5EFE0',
  liveImages: false,
};

const BG_PALETTE = [
  '#ffffff',
  '#f3efe7',
  '#faf8f3',
  '#ebe6db',
  '#e8e2d5',
  '#dcd4c2',
  '#d8ccb5',
  '#f0ebe3',
  '#e5dfd0',
];

const ACCENT_PALETTE = [
  '#b89968',
  '#c4a472',
  '#9a7d52',
  '#8c8479',
  '#6b2a24',
  '#5c554a',
];

const MUTED_PALETTE = [
  '#5c554a',
  '#6b6560',
  '#4a463f',
  '#8c8479',
  '#9a9286',
  '#3d3a35',
];

const HERO_BG_TOP_PALETTE = ['#e8e2d5', '#f5f7fa', '#e2e8ef', '#ebe6db', '#ffffff', '#d4cab8'];
const HERO_BG_BOTTOM_PALETTE = ['#b8ab93', '#9aabb8', '#8c8479', '#6b8fa8', '#5c554a', '#3a342b'];
const HERO_TITLE_PALETTE = ['#0c0b09', '#141a22', '#1d1b17', '#2a2724', '#3a342b'];
const HERO_ITALIC_PALETTE = ['#5c554a', '#5c6b78', '#8c8479', '#6b8fa8', '#b89968', '#9aabb8'];
const HERO_LEAD_PALETTE = ['#1d1b17', '#24303d', '#5c554a', '#5c6b78', '#4a463f'];

const SECONDARY_MUTED_PALETTE = [
  '#8c8479',
  '#a39b8f',
  '#7a7268',
  '#b5aea3',
  '#6b6560',
  '#c4bdb2',
];

const PAGE_PADDING_MAX = 200;
const SCALE_MIN = 50;
const SCALE_MAX = 200;
const LINE_ALPHA_MIN = 0.02;
const LINE_ALPHA_MAX = 0.4;

function RouteSeo({ path, parts }) {
  const { getCollection } = useCatalog();
  useEffect(() => {
    const root = parts[0] || '';
    const noindex = ['account', 'checkout', 'cart', 'login', 'signup', 'test', 'orders', 'wishlist', 'inquiry', 'custom', 'auth'].includes(root);
    if (root === 'shop' && parts[1]) return;

    if (!root) {
      applySeo({ title: null, path: '/', description: 'Quiet objects, made in Seoul. Numbered editions from atelier Marcob.' });
      jsonLd({
        '@context': 'https://schema.org',
        '@type': 'Organization',
        name: 'Marcob.',
        url: window.location.origin,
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
    } else if (root === 'recommend') {
      applySeo({ title: '추천', path: '/recommend', description: 'Curated pieces from every Marcob. edition.' });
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

export default function App() {
  const route = useRoute();
  const { parts } = route;
  const [t, setTweak, resetTweaks] = useTweaks(window.TWEAK_DEFAULTS || TWEAK_DEFAULTS);

  const base = normalizeScale(t.baseScale ?? t.fontScale, 100);
  const display = normalizeScale(t.displayScale, 100);
  const meta = normalizeScale(t.metaScale, 100);
  const padding = normalizePagePadding(t.pagePadding);
  const line = normalizeLineWeight(t.lineWeight);
  const isAdminRoute = parts[0] === 'admin' || parts[0] === 'test';
  const activeCollection = parts[0] === 'collections' && parts[1] ? getCollectionById(parts[1]) : null;
  const navTone = activeCollection?.tone === 'ink' ? 'dark' : t.navTone;
  const productCardMode = t.productCardMode === 'solid' ? 'solid' : 'tone';
  const tweakDefaults = window.TWEAK_DEFAULTS || TWEAK_DEFAULTS;

  useEffect(() => {
    const root = document.documentElement;
    const bone = (!t.bgColor || /^#fff(fff)?$/i.test(t.bgColor) || /^#f3efe7$/i.test(t.bgColor))
      ? '#F5EFE0'
      : t.bgColor;
    root.style.setProperty('--bone', bone);
    root.style.setProperty('--ink', '#1A1A1A');
    root.style.setProperty('--ink-2', 'color-mix(in srgb, #1A1A1A 70%, var(--bone))');
    root.style.setProperty('--bone-2', 'color-mix(in srgb, var(--bone) 93%, #1A1A1A)');
    root.style.setProperty('--champagne', 'color-mix(in srgb, #1A1A1A 38%, var(--bone))');
    root.style.setProperty('--pewter', 'color-mix(in srgb, #1A1A1A 42%, var(--bone))');
    root.style.setProperty('--pewter-2', 'color-mix(in srgb, #1A1A1A 28%, var(--bone))');
    root.style.setProperty('--font-scale', String(base / 100));
    root.style.setProperty('--type-display-scale', String(display / 100));
    root.style.setProperty('--type-meta-scale', String(meta / 100));
    root.style.setProperty('--shop-cols', String(clamp(t.shopCols ?? 3, 1, 6)));
    root.style.setProperty('--line-alpha', String(lineAlphaFromSlider(line)));
    root.style.setProperty('--grain-opacity', String(clamp(t.grainIntensity ?? 70, 0, 150) / 100));
    root.style.setProperty('--gx', gxFromSlider(padding));
    root.style.setProperty('--hero-bg-top', '#F5EFE0');
    root.style.setProperty('--hero-bg-bottom', 'color-mix(in srgb, var(--bone) 88%, #1A1A1A)');
    root.style.setProperty('--hero-title', '#1A1A1A');
    root.style.setProperty('--hero-italic', 'color-mix(in srgb, #1A1A1A 55%, var(--bone))');
    root.style.setProperty('--hero-lead', 'color-mix(in srgb, #1A1A1A 72%, var(--bone))');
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
  } else if (parts[0] === 'account') {
    const sub = parts[1];
    if (sub === 'profile') page = <AccountProfile />;
    else if (sub === 'addresses') page = <AccountAddresses />;
    else if (sub === 'orders') page = <AccountOrders />;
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
    <AuthProvider>
    <CatalogProvider>
    <HomeImageEditProvider liveImages={!!t.liveImages}>
      {!isAdminRoute ? <Nav tone={navTone} /> : null}
      <RouteSeo path={route.path} parts={parts} />
      <div key={route.path}>{page}</div>

      {!isAdminRoute && import.meta.env.DEV ? <TweaksPanel title="스타일 조정">
        <TweakSection label="미리보기" />
        <HomeImageEditToggle />
        <TweakToggle
          label="운영"
          value={!!t.liveImages}
          onChange={(v) => setTweak('liveImages', v)}
        />
        <TweakHint>켜면 메인·스티키 상품에 assets 실사 이미지 적용. 배너는 항상 표시.</TweakHint>

        <TweakSection label="커스텀 스타일" />
        <TweakStylePresets
          presets={STYLE_PRESETS}
          activeId={t.stylePreset}
          onApply={(values) => setTweak(values)}
          onClear={() => setTweak(getPresetClearValues(tweakDefaults))}
          clearLabel="스타일 프리셋 해제"
        />
        <TweakHint>적용 중이면 다시 누르거나 「스타일 프리셋 해제」로 기본값 복원.</TweakHint>

        <TweakSection label="상품 카드" />
        <TweakRadio
          label="카드 배경"
          value={productCardMode}
          options={[
            { value: 'tone', label: '에디션 톤' },
            { value: 'solid', label: '흰색·단색' },
          ]}
          onChange={(v) => setTweak('productCardMode', v)}
        />
        <TweakHint>
          {productCardMode === 'solid'
            ? '모든 카드가 아래에서 고른 단색으로 표시됩니다.'
            : '기본값 — bone·stone·ink 등 에디션별 그라데이션.'}
        </TweakHint>
        {productCardMode === 'solid' && (
          <>
            <TweakColor
              label="단색 카드 색"
              value={t.productCardBg ?? TWEAK_DEFAULTS.productCardBg}
              options={['#ffffff', '#f5f7fa', '#faf8f3', '#f3efe7', '#ebe6db']}
              allowCustom
              onChange={(v) => setTweak('productCardBg', v)}
            />
            <TweakHint>흰색(#ffffff)이 기본. 홈·샵·컬렉션 카드에 공통 적용.</TweakHint>
          </>
        )}

        <TweakSection label="메인 히어로" />
        <TweakHint>Quiet objects. 영역 · 이미지 위 텍스트</TweakHint>
        <TweakToggle
          label="Quiet objects. 표시"
          value={t.heroHeadlineVisible !== false}
          onChange={(v) => setTweak('heroHeadlineVisible', v)}
        />
        <TweakColor
          label="히어로 배경 (위)"
          value={t.heroBgTop ?? TWEAK_DEFAULTS.heroBgTop}
          options={HERO_BG_TOP_PALETTE}
          allowCustom
          onChange={(v) => setTweak('heroBgTop', v)}
        />
        <TweakColor
          label="히어로 배경 (아래)"
          value={t.heroBgBottom ?? TWEAK_DEFAULTS.heroBgBottom}
          options={HERO_BG_BOTTOM_PALETTE}
          allowCustom
          onChange={(v) => setTweak('heroBgBottom', v)}
        />
        <TweakColor
          label="제목 · Quiet"
          value={t.heroTitleColor ?? TWEAK_DEFAULTS.heroTitleColor}
          options={HERO_TITLE_PALETTE}
          allowCustom
          onChange={(v) => setTweak('heroTitleColor', v)}
        />
        <TweakColor
          label="제목 · objects."
          value={t.heroItalicColor ?? TWEAK_DEFAULTS.heroItalicColor}
          options={HERO_ITALIC_PALETTE}
          allowCustom
          onChange={(v) => setTweak('heroItalicColor', v)}
        />
        <TweakColor
          label="설명 문단"
          value={t.heroLeadColor ?? TWEAK_DEFAULTS.heroLeadColor}
          options={HERO_LEAD_PALETTE}
          allowCustom
          onChange={(v) => setTweak('heroLeadColor', v)}
        />

        <TweakSection label="배경" />
        <TweakColor
          label="페이지 배경"
          value={t.bgColor}
          options={BG_PALETTE}
          allowCustom
          onChange={(v) => setTweak('bgColor', v)}
        />

        <TweakSection label="브랜드" />
        <TweakColor
          label="강조 색"
          value={t.accentColor}
          options={ACCENT_PALETTE}
          allowCustom
          onChange={(v) => setTweak('accentColor', v)}
        />

        <TweakSection label="타이포그래피" />
        <TweakColor
          label="보조 텍스트"
          value={t.mutedColor}
          options={MUTED_PALETTE}
          allowCustom
          onChange={(v) => setTweak('mutedColor', v)}
        />
        <TweakHint>작은 라벨·캡션·eyebrow</TweakHint>
        <TweakColor
          label="2차 보조 텍스트"
          value={t.secondaryMutedColor}
          options={SECONDARY_MUTED_PALETTE}
          allowCustom
          onChange={(v) => setTweak('secondaryMutedColor', v)}
        />
        <TweakHint>상품 REF·가격 등 메타 정보</TweakHint>
        <TweakSlider
          label="본문 크기"
          value={base}
          min={SCALE_MIN}
          max={SCALE_MAX}
          step={1}
          unit="%"
          onChange={(v) => setTweak('baseScale', v)}
        />
        <TweakHint>본문·내비·버튼 (50–200%)</TweakHint>
        <TweakSlider
          label="디스플레이 크기"
          value={display}
          min={SCALE_MIN}
          max={SCALE_MAX}
          step={1}
          unit="%"
          onChange={(v) => setTweak('displayScale', v)}
        />
        <TweakHint>대형 제목·워드마크·상품명 (50–200%)</TweakHint>
        <TweakSlider
          label="메타 크기"
          value={meta}
          min={SCALE_MIN}
          max={SCALE_MAX}
          step={1}
          unit="%"
          onChange={(v) => setTweak('metaScale', v)}
        />
        <TweakHint>모노 라벨·REF·푸터 (50–200%)</TweakHint>

        <TweakSection label="내비게이션" />
        <TweakRadio
          label="내비 스타일"
          value={t.navTone}
          options={[
            { value: 'transparent', label: '투명' },
            { value: 'solid', label: '솔리드' },
            { value: 'dark', label: '다크' },
            { value: 'darkHeader', label: '다크 헤더' },
          ]}
          onChange={(v) => setTweak('navTone', v)}
        />
        <TweakHint>
          투명·솔리드·다크 — 기존 동작. 다크 헤더 — 항상 어두운 바·하단 경계(화이트 테마용).
        </TweakHint>

        <TweakSection label="레이아웃" />
        <TweakSlider
          label="페이지 여백"
          value={padding}
          min={0}
          max={PAGE_PADDING_MAX}
          step={1}
          onChange={(v) => setTweak('pagePadding', v)}
        />
        <TweakHint>{gxPaddingHint(padding)}</TweakHint>
        <TweakRadio
          label="상품 그리드"
          value={t.gridLayout === 'aligned' ? 'aligned' : 'editorial'}
          options={[
            { value: 'editorial', label: '에디토리얼' },
            { value: 'aligned', label: '정렬' },
          ]}
          onChange={(v) => setTweak('gridLayout', v)}
        />
        <TweakHint>
          에디토리얼 — 비대칭. 정렬 — 카드 일자 배치·4:5 통일.
        </TweakHint>
        <TweakSlider
          label="샵 열 개수"
          value={clamp(t.shopCols ?? 3, 1, 6)}
          min={1}
          max={6}
          step={1}
          onChange={(v) => setTweak('shopCols', v)}
        />

        <TweakSection label="디테일" />
        <TweakSlider
          label="구분선 굵기"
          value={line}
          min={0}
          max={100}
          step={1}
          onChange={(v) => setTweak('lineWeight', v)}
        />
        <TweakHint>선 농도 — {lineWeightHint(line)}</TweakHint>
        <TweakSlider
          label="그레인"
          value={clamp(t.grainIntensity ?? 70, 0, 150)}
          min={0}
          max={150}
          step={1}
          unit="%"
          onChange={(v) => setTweak('grainIntensity', v)}
        />
        <TweakHint>
          제품 사진 노이즈 (0–150%). 0% 없음 · 100% 기본 · 150% 강함.
        </TweakHint>

        <TweakSection label="모션" />
        <TweakToggle
          label="스크롤 등장"
          value={t.revealMotion}
          onChange={(v) => setTweak('revealMotion', v)}
        />

        <TweakCapture
          values={t}
          onCapture={copyTweaksToClipboard}
          onReset={resetTweaks}
        />
      </TweaksPanel> : null}
    </HomeImageEditProvider>
    </CatalogProvider>
    </AuthProvider>
  );
}
