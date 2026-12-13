import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { navigate } from '../hooks/useRoute';
import { ADMIN_BASE, ADMIN_NAV_GROUPS, featureById } from './features';

const LOG_KEY = 'marcob-admin-log';
const DENSITY_KEY = 'marcob-admin-density';

const AdminChromeContext = createContext(null);

function loadLog() {
  try {
    const raw = localStorage.getItem(LOG_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.slice(0, 40) : [];
  } catch {
    return [];
  }
}

function nowLabel() {
  return new Date().toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' });
}

export function AdminChromeProvider({ children }) {
  const [density, setDensityState] = useState(() => {
    try {
      return localStorage.getItem(DENSITY_KEY) === 'comfortable' ? 'comfortable' : 'compact';
    } catch {
      return 'compact';
    }
  });
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [paletteQuery, setPaletteQuery] = useState('');
  const [logOpen, setLogOpen] = useState(false);
  const [log, setLog] = useState(loadLog);
  const [toast, setToast] = useState(null);
  const [header, setHeader] = useState({ count: '', primary: null });
  const [badges, setBadges] = useState({});

  const setDensity = useCallback((next) => {
    const value = next === 'comfortable' ? 'comfortable' : 'compact';
    setDensityState(value);
    try { localStorage.setItem(DENSITY_KEY, value); } catch { /* ignore */ }
  }, []);

  const toggleDensity = useCallback(() => {
    setDensity(density === 'compact' ? 'comfortable' : 'compact');
  }, [density, setDensity]);

  const addLog = useCallback((what, who = '관리자') => {
    const entry = { when: nowLabel(), what, who };
    setLog((prev) => {
      const next = [entry, ...prev].slice(0, 40);
      try { localStorage.setItem(LOG_KEY, JSON.stringify(next)); } catch { /* ignore */ }
      return next;
    });
  }, []);

  const showToast = useCallback((msg, opts = {}) => {
    setToast({ msg, undo: opts.undo || null, id: Date.now() });
  }, []);

  const dismissToast = useCallback(() => setToast(null), []);

  const openPalette = useCallback(() => {
    setPaletteQuery('');
    setPaletteOpen(true);
  }, []);

  const closeOverlays = useCallback(() => {
    setPaletteOpen(false);
    setLogOpen(false);
  }, []);

  useEffect(() => {
    const onKey = (e) => {
      const tag = (e.target.tagName || '').toLowerCase();
      const typing = tag === 'input' || tag === 'textarea' || tag === 'select' || e.target.isContentEditable;
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setPaletteOpen((open) => {
          if (open) return false;
          setPaletteQuery('');
          return true;
        });
        return;
      }
      if (e.key === 'Escape') closeOverlays();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [closeOverlays]);

  useEffect(() => {
    if (!toast) return undefined;
    const id = setTimeout(() => setToast(null), toast.undo ? 6000 : 3200);
    return () => clearTimeout(id);
  }, [toast]);

  const value = useMemo(() => ({
    density,
    setDensity,
    toggleDensity,
    paletteOpen,
    setPaletteOpen,
    paletteQuery,
    setPaletteQuery,
    openPalette,
    logOpen,
    setLogOpen,
    log,
    addLog,
    toast,
    showToast,
    dismissToast,
    header,
    setHeader,
    badges,
    setBadges,
    closeOverlays,
  }), [
    density, setDensity, toggleDensity, paletteOpen, paletteQuery, openPalette,
    logOpen, log, addLog, toast, showToast, dismissToast, header, badges, closeOverlays,
  ]);

  return (
    <AdminChromeContext.Provider value={value}>
      {children}
    </AdminChromeContext.Provider>
  );
}

export function useAdminChrome() {
  const ctx = useContext(AdminChromeContext);
  if (!ctx) throw new Error('useAdminChrome must be used within AdminChromeProvider');
  return ctx;
}

export function useAdminHeader({ count = '', primaryLabel, primaryAction } = {}) {
  const { setHeader } = useAdminChrome();
  const actionRef = useRef(primaryAction);
  actionRef.current = primaryAction;
  const invokePrimary = useCallback((...args) => actionRef.current?.(...args), []);
  useEffect(() => {
    setHeader({
      count,
      primary: primaryLabel
        ? { label: primaryLabel, onClick: invokePrimary }
        : null,
    });
    return () => setHeader({ count: '', primary: null });
  }, [count, primaryLabel, invokePrimary, setHeader]);
}

export function paletteCommands() {
  const cmds = [];
  ADMIN_NAV_GROUPS.forEach((g) => {
    g.ids.forEach((id) => {
      const f = featureById(id);
      if (!f) return;
      cmds.push({ tag: '이동', label: f.label, meta: g.label, run: () => navigate(f.path) });
    });
  });
  cmds.push({ tag: '작업', label: '오늘 처리할 주문 보기', meta: '주문', run: () => navigate(`${ADMIN_BASE}/orders`) });
  cmds.push({ tag: '작업', label: '재고 부족 상품 보기', meta: '재고', run: () => navigate(`${ADMIN_BASE}/inventory`) });
  cmds.push({ tag: '생성', label: '새 상품 만들기', meta: '상품', run: () => navigate(`${ADMIN_BASE}/products/new`) });
  cmds.push({ tag: '생성', label: '새 컬렉션 만들기', meta: '컬렉션', run: () => navigate(`${ADMIN_BASE}/collections/new`) });
  cmds.push({ tag: '이동', label: '홈 콘텐츠 편집', meta: '콘텐츠', run: () => navigate(`${ADMIN_BASE}/home`) });
  cmds.push({ tag: '이동', label: '스토리 콘텐츠 편집', meta: '콘텐츠', run: () => navigate(`${ADMIN_BASE}/story`) });
  cmds.push({ tag: '이동', label: '실버 소개 편집', meta: '콘텐츠', run: () => navigate(`${ADMIN_BASE}/silver`) });
  cmds.push({ tag: '이동', label: '회원 목록', meta: '고객', run: () => navigate(`${ADMIN_BASE}/customers`) });
  cmds.push({ tag: '이동', label: '스토어프론트 열기', meta: 'FE', run: () => navigate('/') });
  return cmds;
}
