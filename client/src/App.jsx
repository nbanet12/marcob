import { useEffect } from 'react';
import { useRoute } from './hooks/useRoute';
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
} from './tweaks/TweaksPanel';
import { copyTweaksToClipboard } from './tweaks/tweakCapture';
import { HomeImageEditProvider } from './context/HomeImageEdit';
import HomeImageEditToggle from './components/HomeImageEditToggle';
import { getCollection } from './data';
import Home from './pages/Home';
import Listing from './pages/Listing';
import Detail from './pages/Detail';
import Story from './pages/Story';
import Collections from './pages/Collections';
import CollectionDetail from './pages/CollectionDetail';

export const TWEAK_DEFAULTS = {
  bgColor: '#f3efe7',
  accentColor: '#b89968',
  mutedColor: '#5c554a',
  secondaryMutedColor: '#8c8479',
  baseScale: 100,
  displayScale: 100,
  metaScale: 100,
  revealMotion: true,
  shopCols: 3,
  navTone: 'transparent',
  lineWeight: 30,
  grainIntensity: 70,
  pagePadding: 60,
};

const BG_PALETTE = [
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
  return `opacity ${(a * 100).toFixed(1)}%`;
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
  const activeCollection = parts[0] === 'collections' && parts[1] ? getCollection(parts[1]) : null;
  const navTone = activeCollection?.tone === 'ink' ? 'dark' : t.navTone;

  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty('--bone', t.bgColor);
    root.style.setProperty('--champagne', t.accentColor);
    root.style.setProperty('--pewter', t.mutedColor);
    root.style.setProperty('--pewter-2', t.secondaryMutedColor);
    root.style.setProperty('--font-scale', String(base / 100));
    root.style.setProperty('--type-display-scale', String(display / 100));
    root.style.setProperty('--type-meta-scale', String(meta / 100));
    root.style.setProperty('--shop-cols', String(clamp(t.shopCols ?? 3, 1, 6)));
    root.style.setProperty('--line-alpha', String(lineAlphaFromSlider(line)));
    root.style.setProperty('--grain-opacity', String(clamp(t.grainIntensity ?? 70, 0, 150) / 100));
    root.style.setProperty('--gx', gxFromSlider(padding));
    root.classList.toggle('reveal-off', !t.revealMotion);
    document.body.style.background = t.bgColor;
  }, [t, base, display, meta, padding, line]);

  useEffect(() => {
    const id = requestAnimationFrame(() => applyDisplayScale(display));
    return () => cancelAnimationFrame(id);
  }, [display, route.path]);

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
  } else {
    page = <Home />;
  }

  return (
    <HomeImageEditProvider>
      <Nav tone={navTone} />
      <div key={route.path}>{page}</div>

      <TweaksPanel>
        <TweakSection label="Preview" />
        <HomeImageEditToggle />

        <TweakSection label="Surface" />
        <TweakColor
          label="Background"
          value={t.bgColor}
          options={BG_PALETTE}
          allowCustom
          onChange={(v) => setTweak('bgColor', v)}
        />

        <TweakSection label="Brand" />
        <TweakColor
          label="Accent"
          value={t.accentColor}
          options={ACCENT_PALETTE}
          allowCustom
          onChange={(v) => setTweak('accentColor', v)}
        />

        <TweakSection label="Typography" />
        <TweakColor
          label="Muted text"
          value={t.mutedColor}
          options={MUTED_PALETTE}
          allowCustom
          onChange={(v) => setTweak('mutedColor', v)}
        />
        <TweakHint>Eyebrow·라벨·캡션 (--pewter)</TweakHint>
        <TweakColor
          label="Secondary muted"
          value={t.secondaryMutedColor}
          options={SECONDARY_MUTED_PALETTE}
          allowCustom
          onChange={(v) => setTweak('secondaryMutedColor', v)}
        />
        <TweakHint>REF·가격 메타 (--pewter-2)</TweakHint>
        <TweakSlider
          label="Base size"
          value={base}
          min={SCALE_MIN}
          max={SCALE_MAX}
          step={1}
          unit="%"
          onChange={(v) => setTweak('baseScale', v)}
        />
        <TweakHint>본문·내비·버튼 등 전체 기본 크기 (50–200%)</TweakHint>
        <TweakSlider
          label="Display size"
          value={display}
          min={SCALE_MIN}
          max={SCALE_MAX}
          step={1}
          unit="%"
          onChange={(v) => setTweak('displayScale', v)}
        />
        <TweakHint>대형 제목·워드마크·상품명 (50–200%)</TweakHint>
        <TweakSlider
          label="Meta size"
          value={meta}
          min={SCALE_MIN}
          max={SCALE_MAX}
          step={1}
          unit="%"
          onChange={(v) => setTweak('metaScale', v)}
        />
        <TweakHint>Mono 라벨·eyebrow·REF·푸터 (50–200%)</TweakHint>

        <TweakSection label="Navigation" />
        <TweakRadio
          label="Nav tone"
          value={t.navTone}
          options={[
            { value: 'transparent', label: 'Clear' },
            { value: 'solid', label: 'Solid' },
            { value: 'dark', label: 'Dark' },
          ]}
          onChange={(v) => setTweak('navTone', v)}
        />
        <TweakHint>
          Clear — 스크롤 시 블러 솔리드. Solid — 항상 솔리드. Dark — 밝은 글자(히어로·다크 배경용).
        </TweakHint>

        <TweakSection label="Layout" />
        <TweakSlider
          label="Page padding"
          value={padding}
          min={0}
          max={PAGE_PADDING_MAX}
          step={1}
          onChange={(v) => setTweak('pagePadding', v)}
        />
        <TweakHint>{gxPaddingHint(padding)}</TweakHint>
        <TweakSlider
          label="Shop columns"
          value={clamp(t.shopCols ?? 3, 1, 6)}
          min={1}
          max={6}
          step={1}
          onChange={(v) => setTweak('shopCols', v)}
        />

        <TweakSection label="Detail" />
        <TweakSlider
          label="Line weight"
          value={line}
          min={0}
          max={100}
          step={1}
          onChange={(v) => setTweak('lineWeight', v)}
        />
        <TweakHint>구분선 농도 — {lineWeightHint(line)}</TweakHint>
        <TweakSlider
          label="Grain"
          value={clamp(t.grainIntensity ?? 70, 0, 150)}
          min={0}
          max={150}
          step={1}
          unit="%"
          onChange={(v) => setTweak('grainIntensity', v)}
        />
        <TweakHint>
          제품 사진 필름 노이즈 (0–150%). 0% 매끈 · 100% 기본 · 150% 강함.
        </TweakHint>

        <TweakSection label="Motion" />
        <TweakToggle
          label="Scroll reveals"
          value={t.revealMotion}
          onChange={(v) => setTweak('revealMotion', v)}
        />

        <TweakCapture
          values={t}
          onCapture={copyTweaksToClipboard}
          onReset={resetTweaks}
        />
      </TweaksPanel>
    </HomeImageEditProvider>
  );
}
