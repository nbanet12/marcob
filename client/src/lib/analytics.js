const ID = import.meta.env.VITE_GA_MEASUREMENT_ID || '';
const enabled = /^G-[A-Z0-9]+$/.test(ID)
  && (import.meta.env.PROD || import.meta.env.VITE_GA_DEBUG === 'true');
let initialized = false;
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
  if (!initialized) {
    window.dataLayer = window.dataLayer || [];
    window.gtag = window.gtag || function gtag() { window.dataLayer.push(arguments); };
    window.gtag('js', new Date());
    window.gtag('config', ID, {
      send_page_view: false,
      allow_google_signals: false,
      allow_ad_personalization_signals: false,
      page_location: `${window.location.origin}${safe}`,
      page_referrer: '',
    });
    const script = document.createElement('script');
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(ID)}`;
    document.head.appendChild(script);
    initialized = true;
  }
  const location = `${window.location.origin}${safe}`;
  window.gtag('event', 'page_view', {
    page_title: document.title,
    page_location: location,
    page_referrer: previousLocation,
    ...(import.meta.env.VITE_GA_DEBUG === 'true' ? { debug_mode: true } : {}),
  });
  lastPath = safe;
  previousLocation = location;
}
