export const ENGRAVING_MAX = 12;
export const ENGRAVING_PATTERN = /^[A-Za-z0-9 .\-]*$/;

export function sanitizeEngraving(value) {
  if (value == null) return '';
  return String(value)
    .replace(/[^A-Za-z0-9 .\-]/g, '')
    .slice(0, ENGRAVING_MAX);
}

export function normalizeEngraving(value) {
  const trimmed = sanitizeEngraving(value).trim();
  return trimmed || '';
}

export function hasEngraving(value) {
  return Boolean(normalizeEngraving(value));
}

export function isAllowedEngraving(value) {
  if (value == null || value === '') return true;
  return ENGRAVING_PATTERN.test(String(value)) && String(value).length <= ENGRAVING_MAX;
}
