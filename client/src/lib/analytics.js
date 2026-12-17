const enabled = import.meta.env.PROD || import.meta.env.VITE_GA_DEBUG === 'true';
let lastPath;
let previousLocation = '';

// Only public browsing pages are measured. Never send OAuth/payment query strings or account IDs.
export function analyticsPath(path) {
  const clean = String(path || '/').split(/[?#]/)[0];
  return /^\/(?:admin|test|auth|account|login|signup|checkout|orders|inquiry|custom)(?:\/|$)/.test(clean)
    ? null : clean;
}

export function trackPageView(path) {
  const safe = analyticsPath(path);
  if (!enabled || !safe) { lastPath = undefined; return; }
  if (safe === lastPath) return;
  const location = `${window.location.origin}${safe}`;
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({
    event: 'page_view',
    page_title: document.title,
    page_location: location,
    page_referrer: previousLocation,
  });
  lastPath = safe;
  previousLocation = location;
}
