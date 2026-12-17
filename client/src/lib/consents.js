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

const PLACEHOLDER_NAMES = new Set(['회원', '네이버 회원', '카카오 회원', '구글 회원']);

export function hasRealEmail(user) {
  const email = String(user?.email || '').trim();
  return email.includes('@') && !email.endsWith('@social.invalid');
}

export function hasRealName(user) {
  const name = String(user?.name || '').trim();
  return name.length > 0 && !PLACEHOLDER_NAMES.has(name);
}

export function needsProfileFields(user) {
  if (!user) return false;
  return !hasRealEmail(user) || !hasRealName(user);
}

export function needsConsents(user) {
  if (!user) return false;
  return !user.agreedTermsAt || !user.agreedPrivacyAt || !user.agreedThirdPartyAt;
}

export function needsAccountSetup(user) {
  return needsConsents(user) || needsProfileFields(user);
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
