import { getValidToken } from './authApi';

const API_BASE = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/$/, '');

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
    if (res.status === 403) throw new Error(data.error || '권한이 필요합니다.');
    if (res.status === 401) throw new Error(data.error || '로그인이 필요합니다.');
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
  const res = await fetch(`${API_BASE}${path}`, { ...options, headers, credentials: 'include' });
  return parseResponse(res);
}

/* —— Cart —— */
export const apiGetCart = () => request('/api/cart');
export const apiAddToCart = (body) => request('/api/cart', { method: 'POST', body: JSON.stringify(body) });
export const apiUpdateCartItem = (itemId, quantity) =>
  request(`/api/cart/${itemId}`, { method: 'PATCH', body: JSON.stringify({ quantity }) });
export const apiRemoveCartItem = (itemId) => request(`/api/cart/${itemId}`, { method: 'DELETE' });
export const apiClearCart = () => request('/api/cart', { method: 'DELETE' });

/* —— Wishlist —— */
export const apiGetWishlist = () => request('/api/wishlist');
export const apiAddWishlist = (productIdx) =>
  request('/api/wishlist', { method: 'POST', body: JSON.stringify({ productIdx }) });
export const apiRemoveWishlist = (productIdx) => request(`/api/wishlist/${productIdx}`, { method: 'DELETE' });

/* —— Orders —— */
export const apiQuoteOrder = (items) => request('/api/orders/quote', { method: 'POST', body: JSON.stringify({ items }) });
export const apiCreateOrder = (body) => request('/api/orders', { method: 'POST', body: JSON.stringify(body) });
export const apiGetMyOrders = () => request('/api/orders');
export const apiGetOrder = (id) => request(`/api/orders/${id}`);
export const apiLookupOrder = (ref) =>
  request(`/api/orders/lookup?ref=${encodeURIComponent(String(ref || '').trim())}`);
export const apiLookupOrders = (body) =>
  request('/api/orders/lookup', { method: 'POST', body: JSON.stringify(body) });
export const apiPaymentConfig = () => request('/api/payments/config');
export const apiConfirmPayment = (body) =>
  request('/api/payments/confirm', { method: 'POST', body: JSON.stringify(body) });
export const apiFailPayment = (body) =>
  request('/api/payments/fail', { method: 'POST', body: JSON.stringify(body) });
export const apiAdminOrders = () => request('/api/admin/orders');
export const apiAdminOrder = (id) => request(`/api/admin/orders/${id}`);
export const apiAdminPatchOrder = (id, body) =>
  request(`/api/admin/orders/${id}`, { method: 'PATCH', body: JSON.stringify(body) });
export const apiAdminNotifyOrder = (id) =>
  request(`/api/admin/orders/${id}/notify`, { method: 'POST' });
export const apiAdminDeleteOrder = (id) =>
  request(`/api/admin/orders/${id}`, { method: 'DELETE' });
export const apiAdminTestMail = (kind) =>
  request(`/api/admin/mail/test/${kind}`, { method: 'POST' });
export const apiCancelOrder = (id, reason, ref) =>
  request(`/api/orders/${id}/cancel`, {
    method: 'POST',
    body: JSON.stringify({ reason: reason || '고객 환불 요청', ref: ref || undefined }),
  });

export const ORDER_STATUSES = [
  'PLACED',
  'ACCEPTED',
  'IN_PRODUCTION',
  'SHIPPING',
  'DELIVERED',
  'CANCELLED',
  'REFUNDED',
];

export const ORDER_STATUS_LABEL = {
  PLACED: '주문',
  ACCEPTED: '주문확인',
  IN_PRODUCTION: '제작',
  SHIPPING: '배송',
  DELIVERED: '배송완료',
  CANCELLED: '취소',
  REFUNDED: '환불',
};

export const PAYMENT_STATUS_LABEL = {
  PENDING: '결제대기',
  PAID: '결제완료',
  FAILED: '결제실패',
  CANCELED: '결제취소',
  REFUNDED: '환불',
};

/* —— Inventory —— */
export const apiAdminInventory = () => request('/api/admin/inventory');
export const apiAdminUpdateInventory = (idx, body) =>
  request(`/api/admin/inventory/${idx}`, { method: 'PUT', body: JSON.stringify(body) });
export const apiAdminUpdateInventoryBatch = (items) =>
  request('/api/admin/inventory', { method: 'PUT', body: JSON.stringify({ items }) });

/* —— Collections —— */
export const apiFetchCollections = () => request('/api/collections');
export const apiFetchCollection = (id) => request(`/api/collections/${id}`);
export const apiAdminCollections = () => request('/api/admin/collections');
export const apiAdminCreateCollection = (id, body) =>
  request(`/api/admin/collections/${id}`, { method: 'POST', body: JSON.stringify(body) });
export const apiAdminUpdateCollection = (id, body) =>
  request(`/api/admin/collections/${id}`, { method: 'PUT', body: JSON.stringify(body) });
export const apiAdminDeleteCollection = (id) =>
  request(`/api/admin/collections/${id}`, { method: 'DELETE' });

/* —— Placements —— */
export const apiFetchPlacements = (page) => request(`/api/placements?page=${encodeURIComponent(page)}`);
export const apiAdminPlacements = (page) => request(`/api/admin/placements?page=${encodeURIComponent(page)}`);
export const apiAdminReplacePlacements = (page, items) =>
  request(`/api/admin/placements?page=${encodeURIComponent(page)}`, {
    method: 'PUT',
    body: JSON.stringify({ items }),
  });

/* —— Inquiries —— */
export const apiCreateInquiry = (body) =>
  request('/api/inquiries', { method: 'POST', body: JSON.stringify(body) });
export const apiGetMyInquiries = () => request('/api/inquiries');
export const apiAdminInquiries = () => request('/api/admin/inquiries');
export const apiAdminPatchInquiry = (id, body) =>
  request(`/api/admin/inquiries/${id}`, { method: 'PATCH', body: JSON.stringify(body) });
export const apiAdminCreateInquiry = (body) =>
  request('/api/admin/inquiries', { method: 'POST', body: JSON.stringify(body) });
export const apiAdminDeleteInquiry = (id) =>
  request(`/api/admin/inquiries/${id}`, { method: 'DELETE' });

/* —— Custom requests —— */
export const apiCreateCustomRequest = (body) =>
  request('/api/custom-requests', { method: 'POST', body: JSON.stringify(body) });
export const apiGetMyCustomRequests = () => request('/api/custom-requests');
export const apiAdminCustomRequests = () => request('/api/admin/custom-requests');
export const apiAdminPatchCustomRequest = (id, body) =>
  request(`/api/admin/custom-requests/${id}`, { method: 'PATCH', body: JSON.stringify(body) });
export const apiAdminCreateCustomRequest = (body) =>
  request('/api/admin/custom-requests', { method: 'POST', body: JSON.stringify(body) });
export const apiAdminDeleteCustomRequest = (id) =>
  request(`/api/admin/custom-requests/${id}`, { method: 'DELETE' });

export function collectionToApiBody(form) {
  return {
    n: form.n || '',
    year: String(form.year || ''),
    season: form.season || '',
    title: form.title || '',
    pieces: Number(form.pieces) || 0,
    tone: form.tone || 'bone',
    kind: form.kind || 'ring',
    palette: form.palette || [],
    status: form.status || 'archive',
    sub: form.sub || '',
    tagline: form.tagline || '',
    note: form.note || '',
    focus: form.focus || '',
    highlights: (form.highlights || [])
      .filter((h) => h && (h.h || h.body))
      .map((h, i) => ({
        n: h.n || String(i + 1).padStart(2, '0'),
        h: h.h || '',
        body: h.body || '',
      })),
    mood: (form.mood || [])
      .filter((m) => m && (m.cap || m.tone))
      .map((m) => ({
        cap: m.cap || '',
        tone: m.tone || 'bone',
        kind: m.kind || 'ring',
        ratio: m.ratio || '3/4',
      })),
    sortOrder: Number(form.sortOrder) || 0,
    visible: form.visible !== false,
    products: (form.products || []).map((p) => String(p)),
  };
}

/* —— CMS / admin ops —— */
export const apiFetchContent = (id) => request(`/api/content/${id}`);
export const apiAdminContent = (id) => request(`/api/admin/content/${id}`);
export const apiAdminPutContent = (id, body) =>
  request(`/api/admin/content/${id}`, { method: 'PUT', body: JSON.stringify(body) });

export const apiAdminDashboard = () => request('/api/admin/dashboard');
export const apiAdminUsers = () => request('/api/admin/users');
export const apiAdminCreateUser = (body) =>
  request('/api/admin/users', { method: 'POST', body: JSON.stringify(body) });
export const apiAdminDeleteUser = (id) =>
  request(`/api/admin/users/${id}`, { method: 'DELETE' });

export const apiMyCoupons = () => request('/api/coupons');
export const apiPreviewCoupon = (body) =>
  request('/api/coupons/preview', { method: 'POST', body: JSON.stringify(body) });
export const apiAdminCoupons = () => request('/api/admin/coupons');
export const apiAdminCreateCoupon = (body) =>
  request('/api/admin/coupons', { method: 'POST', body: JSON.stringify(body) });
export const apiAdminPatchCoupon = (id, body) =>
  request(`/api/admin/coupons/${id}`, { method: 'PATCH', body: JSON.stringify(body) });
export const apiAdminDeleteCoupon = (id) =>
  request(`/api/admin/coupons/${id}`, { method: 'DELETE' });
export const apiAdminCouponMembers = (params) => {
  const query = new URLSearchParams();
  Object.entries(params || {}).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') query.set(key, String(value));
  });
  const suffix = query.toString();
  return request(`/api/admin/coupons/members${suffix ? `?${suffix}` : ''}`);
};
export const apiAdminGrantCoupon = (id, userIds) =>
  request(`/api/admin/coupons/${id}/grants`, { method: 'POST', body: JSON.stringify({ userIds }) });
export const apiAdminCouponMember = (userId) => request(`/api/admin/coupons/members/${userId}`);
export const apiAdminRevokeCoupon = (couponId, userId) =>
  request(`/api/admin/coupons/${couponId}/grants/${userId}`, { method: 'DELETE' });
export const apiAdminUpdateUserRole = (id, role) =>
  request(`/api/admin/users/${id}`, { method: 'PUT', body: JSON.stringify({ role }) });
export const apiAdminUser = (id) => request(`/api/admin/users/${id}`);
export const apiAdminPatchUser = (id, body) =>
  request(`/api/admin/users/${id}`, { method: 'PATCH', body: JSON.stringify(body) });
export const apiAdminUserOrders = (id) => request(`/api/admin/users/${id}/orders`);
export const apiAdminUserInquiries = (id) => request(`/api/admin/users/${id}/inquiries`);
export const apiAdminUserCustomRequests = (id) => request(`/api/admin/users/${id}/custom-requests`);

