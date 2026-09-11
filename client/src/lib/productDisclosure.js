/** 서버 `ProductDisclosure.java`와 문구를 맞춘다. */

export const DISCLOSURE_DEFAULTS = {
  weightNote: '수작업 소량 제작으로 피스별 상이, 문의',
  manufacturer: 'Atelier Marcob., Seoul',
  originCountry: '대한민국',
  wearCaution: '금속 알레르기·화학물질·수분에 장시간 노출을 피하고, 취침·운동 시 착용을 권장하지 않습니다.',
  gemGrade: '해당 없음',
  warrantyNote: '별도 보증서 미동봉. 주문 내역과 케어 정책으로 보증합니다.',
  qualityGuarantee: '구매일로부터 24개월, 무상 재폴리싱 1회',
};

function filled(product, key) {
  const raw = product?.[key];
  if (raw != null && String(raw).trim()) return String(raw).trim();
  return DISCLOSURE_DEFAULTS[key];
}

export function asContactLine(settings) {
  const phone = settings?.asPhone?.trim();
  const email = settings?.contactEmail?.trim();
  if (phone && email) return `${phone} · ${email}`;
  return phone || email || '';
}

export function disclosureRows(product, { size, settings } = {}) {
  return [
    ['소재/순도', product?.mat || '—'],
    ['중량', filled(product, 'weightNote')],
    ['제조자', filled(product, 'manufacturer')],
    ['제조국', filled(product, 'originCountry')],
    ['치수', size || '주문 시 선택 사이즈'],
    ['착용 시 주의사항', filled(product, 'wearCaution')],
    ['등급', filled(product, 'gemGrade')],
    ['보증서 제공', filled(product, 'warrantyNote')],
    ['품질보증', filled(product, 'qualityGuarantee')],
    ['A/S 책임자와 연락처', asContactLine(settings) || '문의 메일로 안내'],
  ];
}
