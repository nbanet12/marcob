export const AGREE_PATH = '/auth/agree';

const EXEMPT_PREFIXES = [
  AGREE_PATH,
  '/login',
  '/signup',
  '/auth/forgot',
  '/auth/reset',
  '/terms',
  '/privacy',
  '/shipping-returns',
  '/care',
];

export function needsConsents(user) {
  if (!user) return false;
  return !user.agreedTermsAt || !user.agreedPrivacyAt || !user.agreedThirdPartyAt;
}

export function isConsentExemptPath(path) {
  const clean = (path || '/').split('?')[0];
  return EXEMPT_PREFIXES.some((prefix) => clean === prefix || clean.startsWith(`${prefix}/`));
}

export function agreePath(next) {
  const raw = next && next.startsWith('/') && !next.startsWith('//') ? next.split('#')[0] : '';
  if (!raw || raw === AGREE_PATH || raw.startsWith(`${AGREE_PATH}?`)) return AGREE_PATH;
  return `${AGREE_PATH}?next=${encodeURIComponent(raw)}`;
}
