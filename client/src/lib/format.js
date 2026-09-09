export function formatDateTime(iso) {
  if (!iso) return '';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return String(iso);
  return date.toLocaleString('ko-KR', {
    year: 'numeric',
    month: 'numeric',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function formatShippingAddress({ zip, address, detail }) {
  return [zip ? `(${zip})` : '', address, detail].filter(Boolean).join(' ').trim();
}

export function hasDefaultAddress(user) {
  return Boolean(user?.defaultAddress);
}

export function defaultAddressLabel(user) {
  if (!hasDefaultAddress(user)) return '';
  return formatShippingAddress({
    zip: user.defaultZip,
    address: user.defaultAddress,
    detail: user.defaultAddressDetail,
  });
}
