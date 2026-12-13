import { useState, useEffect, useLayoutEffect, createElement } from 'react';

function normalizePath(path) {
  if (!path || path === '/') return '/';
  const withSlash = path.startsWith('/') ? path : `/${path}`;
  return withSlash.replace(/\/+$/, '') || '/';
}

function parseLocation() {
  if (typeof window === 'undefined') return { path: '/', parts: [] };
  const hash = window.location.hash || '';
  if (hash.startsWith('#/')) {
    const migrated = normalizePath(hash.slice(1).split('?')[0]);
    window.history.replaceState(null, '', migrated + window.location.search);
  }
  const pathname = normalizePath(window.location.pathname);
  const parts = pathname.split('/').filter(Boolean);
  return { path: pathname === '/' ? '/' : pathname, parts };
}

function scrollPageToTop() {
  const root = document.documentElement;
  const previous = root.style.scrollBehavior;
  root.style.scrollBehavior = 'auto';
  const scrolling = document.scrollingElement;
  if (scrolling) scrolling.scrollTop = 0;
  root.scrollTop = 0;
  document.body.scrollTop = 0;
  window.scrollTo(0, 0);
  document.querySelectorAll('.admin-drawer__body, .terms-viewer__body').forEach((el) => {
    el.scrollTop = 0;
  });
  root.style.scrollBehavior = previous;
}

if (typeof window !== 'undefined' && 'scrollRestoration' in window.history) {
  window.history.scrollRestoration = 'manual';
}

export const navigate = (path, { replace = false } = {}) => {
  const raw = path.startsWith('/') ? path : `/${path}`;
  const qIndex = raw.indexOf('?');
  const pathname = normalizePath(qIndex === -1 ? raw : raw.slice(0, qIndex));
  const search = qIndex === -1 ? '' : raw.slice(qIndex);
  const next = pathname + search;
  const current = `${window.location.pathname}${window.location.search}`;
  if (next === current && !replace) {
    scrollPageToTop();
    return;
  }
  if (replace) window.history.replaceState(null, '', next);
  else window.history.pushState(null, '', next);
  window.dispatchEvent(new PopStateEvent('popstate'));
};

/** 로그인 후 돌아올 경로를 붙인 `/login?next=…` */
export function loginPath(next) {
  const raw = next
    ?? (typeof window !== 'undefined' ? `${window.location.pathname}${window.location.search}` : '/account');
  const path = raw.startsWith('/') && !raw.startsWith('//') ? raw : '/account';
  return `/login?next=${encodeURIComponent(path)}`;
}

export function goLogin(next, { replace = false } = {}) {
  navigate(loginPath(next), { replace });
}

export function Link({ to, className, children, onClick, ...rest }) {
  const href = normalizePath(to);
  const handleClick = (e) => {
    onClick?.(e);
    if (e.defaultPrevented) return;
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    navigate(href);
  };
  return createElement('a', { href, className, onClick: handleClick, ...rest }, children);
}

export function useRoute() {
  const [route, setRoute] = useState(parseLocation);
  useEffect(() => {
    const on = () => {
      setRoute(parseLocation());
      scrollPageToTop();
    };
    window.addEventListener('popstate', on);
    return () => window.removeEventListener('popstate', on);
  }, []);
  useLayoutEffect(() => {
    scrollPageToTop();
    let second = 0;
    const first = requestAnimationFrame(() => {
      scrollPageToTop();
      second = requestAnimationFrame(() => {
        scrollPageToTop();
        document.documentElement.style.scrollBehavior = '';
      });
    });
    return () => {
      cancelAnimationFrame(first);
      cancelAnimationFrame(second);
    };
  }, [route.path]);
  return route;
}
