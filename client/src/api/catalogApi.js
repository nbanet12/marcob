import { getToken } from './authApi';

const API_BASE = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/$/, '');

export const PRODUCT_IMAGE_SLOTS = [
  { slot: 0, ratio: '4/5', label: 'HERO', hint: '샵 썸네일 · 메인' },
  { slot: 1, ratio: '1/1', label: 'DETAIL 01', hint: '상세 1 · 1:1' },
  { slot: 2, ratio: '1/1', label: 'DETAIL 02', hint: '상세 2 · 1:1' },
  { slot: 3, ratio: '3/4', label: 'DETAIL 03', hint: '상세 3 · 3:4' },
  { slot: 4, ratio: '16/9', label: 'DETAIL 04', hint: '상세 4 · 와이드' },
  { slot: 5, ratio: '1/1', label: 'DETAIL 05', hint: '상세 5 · 1:1' },
];

function apiUrl(path) {
  return `${API_BASE}${path}`;
}

async function parseResponse(res) {
  const text = await res.text();
  let data = {};
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = {};
    }
  }
  if (!res.ok) {
    if (res.status === 403) {
      throw new Error(data.error || 'ADMIN 권한이 필요합니다. 관리자 계정으로 로그인하세요.');
    }
    if (res.status === 401) {
      throw new Error(data.error || '로그인이 필요합니다.');
    }
    throw new Error(data.message || data.error || `요청에 실패했습니다. (${res.status})`);
  }
  return data;
}

async function request(path, options = {}) {
  const headers = { ...options.headers };
  if (!(options.body instanceof FormData)) {
    headers['Content-Type'] = headers['Content-Type'] || 'application/json';
  }
  const token = getToken();
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(apiUrl(path), { ...options, headers });
  return parseResponse(res);
}

export function parseSizesInput(raw) {
  if (!raw || !String(raw).trim()) return [];
  return String(raw).split(',').map((s) => s.trim()).filter(Boolean);
}

/** @returns {{ label: string, quantity: number }[]} */
export function normalizeSizeRows(rows) {
  if (!Array.isArray(rows)) return [{ label: 'One', quantity: 1 }];
  const out = rows
    .map((r) => ({
      label: String(r?.label ?? '').trim(),
      quantity: Math.max(0, Number(r?.quantity) || 0),
    }))
    .filter((r) => r.label);
  return out.length ? out : [{ label: 'One', quantity: 1 }];
}

export function sizeRowsFromProduct(product, inventory = {}) {
  const sizes = product?.sizes;
  if (Array.isArray(sizes) && sizes.length) {
    if (typeof sizes[0] === 'object' && sizes[0]?.label != null) {
      return normalizeSizeRows(sizes);
    }
    return sizes.map((label) => ({
      label: String(label),
      quantity: Math.max(0, Number(inventory?.[product.id]?.bySize?.[label]) || 1),
    }));
  }
  return [{ label: 'One', quantity: 1 }];
}

export function toDatetimeLocal(iso) {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

/** @returns {Promise<Array>} */
export async function apiFetchProducts() {
  return request('/api/products');
}

/** @returns {Promise<Array>} */
export async function apiAdminProducts() {
  return request('/api/admin/products');
}

export async function apiAdminCreateProduct(body) {
  return request('/api/admin/products', { method: 'POST', body: JSON.stringify(body) });
}

export async function apiAdminUpdateProduct(idx, body) {
  return request(`/api/admin/products/${idx}`, { method: 'PUT', body: JSON.stringify(body) });
}

export async function apiAdminDeleteProduct(idx) {
  return request(`/api/admin/products/${idx}`, { method: 'DELETE' });
}

export async function apiAdminUploadProductImage(idx, file, { slot = 0, ratio = '4/5', label = '' } = {}) {
  const form = new FormData();
  form.append('file', file);
  const qs = new URLSearchParams({ slot: String(slot), ratio, label });
  return request(`/api/admin/upload/product-image/${idx}?${qs}`, {
    method: 'POST',
    body: form,
  });
}

export function productToApiBody(form) {
  const images = (form.images || []).filter((img) => img?.url);
  const cat = form.cat || 'Rings';
  const name = (form.name || '').trim();
  const ref = (form.ref || '').trim()
    || `OBJ-${cat[0]}-${String(Date.now()).slice(-3)}`;

  return {
    name,
    ref,
    price: Number(form.price) || 0,
    tone: form.tone || 'bone',
    kind: form.kind || 'ring',
    cat,
    mat: (form.mat || '').trim() || '14k yellow gold',
    stockNew: !!form.stockNew,
    visible: form.visible !== false,
    imageUrl: images[0]?.url || form.imageUrl || null,
    images,
    sizes: normalizeSizeRows(form.sizeRows || form.sizes),
    publishAt: form.publishAt ? new Date(form.publishAt).toISOString() : null,
    preOrder: !!form.preOrder,
    preOrderStartAt: form.preOrder && form.preOrderStartAt
      ? new Date(form.preOrderStartAt).toISOString()
      : null,
    preOrderEndAt: form.preOrder && form.preOrderEndAt
      ? new Date(form.preOrderEndAt).toISOString()
      : null,
    showBeforeOpen: !!form.showBeforeOpen,
  };
}

/** 샵·목록 썸네일 — HERO(슬롯 0) 또는 imageUrl */
export function getProductThumbnail(product) {
  const hero = product?.images?.find((img) => img?.url);
  const url = hero?.url || product?.imageUrl || null;
  if (!url) return null;
  return { url, ratio: hero?.ratio || '4/5' };
}

export function normalizeProductImages(product) {
  const slots = PRODUCT_IMAGE_SLOTS.map((s) => ({ ...s, url: '' }));
  (product?.images || []).forEach((img, i) => {
    const slotIdx = typeof img?.slot === 'number' ? img.slot : i;
    if (slots[slotIdx]) slots[slotIdx] = { ...slots[slotIdx], ...img, url: img.url };
  });
  if (!product?.images?.length && product?.imageUrl && slots[0]) {
    slots[0] = { ...slots[0], url: product.imageUrl };
  }
  return slots;
}
