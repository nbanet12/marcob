import { getValidToken } from './authApi';
import { optimizeImageUpload } from '../lib/imageUpload';

const API_BASE = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/$/, '');

export const IMAGE_ROLE_GALLERY = 'gallery';
export const IMAGE_ROLE_DETAIL = 'detail';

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
  const token = await getValidToken();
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
      additionalPrice: Number(r?.additionalPrice) || 0,
      unlimited: r?.unlimited === true,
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

export async function apiAdminUploadContentImage(slot, file) {
  const form = new FormData();
  form.append('file', await optimizeImageUpload(file, { role: IMAGE_ROLE_GALLERY }));
  const qs = new URLSearchParams({ slot: slot || 'home' });
  return request(`/api/admin/upload/content-image?${qs}`, {
    method: 'POST',
    body: form,
  });
}

export async function apiAdminUploadProductImage(idx, file, { role = IMAGE_ROLE_GALLERY, ratio = 'auto', label = '' } = {}) {
  const form = new FormData();
  form.append('file', await optimizeImageUpload(file, { role }));
  form.append('thumb', await optimizeImageUpload(file, { role: 'card' }));
  const qs = new URLSearchParams({ role, ratio, label });
  return request(`/api/admin/upload/product-image/${idx}?${qs}`, {
    method: 'POST',
    body: form,
  });
}

export async function apiAdminDeleteProductImage(idx, url) {
  const qs = new URLSearchParams({ url });
  return request(`/api/admin/upload/product-image/${idx}?${qs}`, { method: 'DELETE' });
}

export function productToApiBody(form) {
  const images = (form.images || [])
    .filter((img) => img?.url)
    .map((img) => ({
      url: img.url,
      ratio: img.ratio || 'auto',
      label: img.label || '',
      role: img.role === IMAGE_ROLE_DETAIL ? IMAGE_ROLE_DETAIL : IMAGE_ROLE_GALLERY,
      thumbUrl: img.thumbUrl || null,
    }));
  const gallery = images.filter((img) => img.role !== IMAGE_ROLE_DETAIL);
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
    imageUrl: gallery[0]?.url || form.imageUrl || null,
    images: [...gallery, ...images.filter((img) => img.role === IMAGE_ROLE_DETAIL)],
    sizes: normalizeSizeRows(form.sizeRows || form.sizes),
    materials: (form.materials || []).map((r) => ({ label: String(r.label || '').trim(), additionalPrice: Number(r.additionalPrice) || 0 })),
    gemstones: (form.gemstones || []).map((r) => ({ label: String(r.label || '').trim(), additionalPrice: Number(r.additionalPrice) || 0 })),
    publishAt: form.publishAt ? new Date(form.publishAt).toISOString() : null,
    preOrder: !!form.preOrder,
    preOrderStartAt: form.preOrder && form.preOrderStartAt
      ? new Date(form.preOrderStartAt).toISOString()
      : null,
    preOrderEndAt: form.preOrder && form.preOrderEndAt
      ? new Date(form.preOrderEndAt).toISOString()
      : null,
    showBeforeOpen: !!form.showBeforeOpen,
    engravingEnabled: form.engravingEnabled === true,
    adminOnly: form.adminOnly === true,
    sortOrder: Number(form.sortOrder) || 0,
    weightNote: (form.weightNote || '').trim(),
    originCountry: (form.originCountry || '').trim(),
    manufacturer: (form.manufacturer || '').trim(),
    wearCaution: (form.wearCaution || '').trim(),
    gemGrade: (form.gemGrade || '').trim(),
    warrantyNote: (form.warrantyNote || '').trim(),
    qualityGuarantee: (form.qualityGuarantee || '').trim(),
  };
}

function withImageRole(img, index, inferLegacy) {
  if (img?.role === IMAGE_ROLE_DETAIL || img?.role === IMAGE_ROLE_GALLERY) return img.role;
  if (inferLegacy) return index === 0 ? IMAGE_ROLE_GALLERY : IMAGE_ROLE_DETAIL;
  return IMAGE_ROLE_GALLERY;
}

export function splitProductImages(product) {
  const raw = (product?.images || []).filter((img) => img?.url);
  if (!raw.length && product?.imageUrl) {
    return {
      gallery: [{ url: product.imageUrl, ratio: 'auto', label: '', role: IMAGE_ROLE_GALLERY }],
      details: [],
    };
  }
  const inferLegacy = raw.some((img) => img.role == null || img.role === '');
  const tagged = raw.map((img, i) => ({
    ...img,
    role: withImageRole(img, i, inferLegacy),
  }));
  return {
    gallery: tagged.filter((img) => img.role !== IMAGE_ROLE_DETAIL),
    details: tagged.filter((img) => img.role === IMAGE_ROLE_DETAIL),
  };
}

/** 샵·목록 썸네일 — 스와이프(gallery) 첫 장 또는 imageUrl */
export function getProductThumbnail(product) {
  const { gallery } = splitProductImages(product);
  const hero = gallery[0];
  const url = hero?.url || product?.imageUrl || null;
  if (!url) return null;
  const thumbUrl = hero?.thumbUrl || '';
  return {
    url: thumbUrl || url,
    fullUrl: url,
    ratio: hero?.ratio && hero.ratio !== 'auto' ? hero.ratio : '4/5',
  };
}

export function normalizeProductImages(product) {
  const { gallery, details } = splitProductImages(product);
  return [...gallery, ...details];
}
