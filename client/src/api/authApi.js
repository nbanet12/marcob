let accessToken = null;
let refreshPromise = null;
let expiresAt = 0;
// Remove the previous persistent bearer token; refresh credentials now live only in HttpOnly cookies.
try { localStorage.removeItem('marcob-token'); } catch { /* Storage may be unavailable. */ }
const API_BASE = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/$/, '');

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
    throw new Error(data.error || `요청에 실패했습니다. (${res.status})`);
  }
  return data;
}

async function request(path, options = {}) {
  try {
    const res = await fetch(apiUrl(path), {
      ...options,
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
        'X-Auth-Request': '1',
        ...options.headers,
      },
    });
    return parseResponse(res);
  } catch (err) {
    if (err instanceof TypeError) {
      throw new Error(
        'API 서버에 연결할 수 없습니다. ./run.sh 로 서버(8080)를 실행하고, npm run dev 로 클라이언트를 띄워 주세요.',
      );
    }
    throw err;
  }
}

export function getToken() { return accessToken; }

export function setToken(token) {
  accessToken = token || null;
  try { expiresAt = token ? JSON.parse(atob(token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/'))).exp * 1000 : 0; }
  catch { expiresAt = 0; }
}

export async function apiRefresh() {
  if (!refreshPromise) {
    const renew = async () => {
      const data = await request('/api/auth/refresh', { method: 'POST' });
      setToken(data.token);
      return data;
    };
    // Serialize refresh-cookie rotation across tabs sharing a browser profile.
    refreshPromise = (navigator.locks ? navigator.locks.request('marcob-refresh', renew) : renew())
      .catch((error) => { setToken(null); throw error; })
      .finally(() => { refreshPromise = null; });
  }
  return refreshPromise;
}

export async function getValidToken() {
  if (accessToken && Date.now() >= expiresAt - 60_000) {
    try { await apiRefresh(); } catch { return null; }
  }
  return accessToken;
}

export async function apiLogout() {
  await request('/api/auth/logout', { method: 'POST' });
  setToken(null);
}

export const apiSocialProviders = () => request('/api/auth/oauth/providers');
export function socialLoginUrl(provider, { rememberMe = false, next = '/account' } = {}) {
  const params = new URLSearchParams({ rememberMe: String(rememberMe), next });
  return apiUrl(`/api/auth/oauth/${provider}/start?${params}`);
}
export const apiPhoneConfig = () => authenticated('/api/auth/phone/config');
export const apiPhoneRequest = (phone) => authenticated('/api/auth/phone/request', { method: 'POST', body: JSON.stringify({ phone }) });
export const apiPhoneVerify = (challengeId, code) => authenticated('/api/auth/phone/verify', { method: 'POST', body: JSON.stringify({ challengeId, code }) });

async function authenticated(path, options = {}) {
  const token = await getValidToken();
  if (!token) throw new Error('로그인이 필요합니다.');
  return request(path, { ...options, headers: { ...options.headers, Authorization: `Bearer ${token}` } });
}

/** @returns {{ token: string, user: { id: string, email: string, name: string, role: 'USER'|'ADMIN' } }} */
export async function apiRegister({ name, email, password, agreedTerms, agreedPrivacy, agreedThirdParty }) {
  return request('/api/auth/register', {
    method: 'POST',
    body: JSON.stringify({
      name,
      email,
      password,
      agreedTerms,
      agreedPrivacy,
      agreedThirdParty,
    }),
  });
}

/** @returns {{ token: string, user: { id: string, email: string, name: string, role: 'USER'|'ADMIN' } }} */
export async function apiLogin({ email, password, rememberMe = false }) {
  return request('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password, rememberMe }),
  });
}

export async function apiForgotPassword(email) {
  return request('/api/auth/forgot', {
    method: 'POST',
    body: JSON.stringify({ email }),
  });
}

export async function apiResetPassword({ token, newPassword }) {
  return request('/api/auth/reset', {
    method: 'POST',
    body: JSON.stringify({ token, newPassword }),
  });
}

/** @returns {Promise<{ id: string, email: string, name: string, role: 'USER'|'ADMIN' }|null>} */
export async function apiMe() {
  const token = await getValidToken();
  if (!token) return null;

  try {
    const res = await fetch(apiUrl('/api/auth/me'), {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (res.status === 401) {
      setToken(null);
      return null;
    }
    return parseResponse(res);
  } catch (err) {
    if (err instanceof TypeError) {
      throw new Error('API 서버에 연결할 수 없습니다.');
    }
    throw err;
  }
}

export async function apiUpdateMe(body) {
  const token = await getValidToken();
  if (!token) throw new Error('로그인이 필요합니다.');
  return request('/api/auth/me', {
    method: 'PATCH',
    headers: { Authorization: `Bearer ${token}` },
    body: JSON.stringify(body),
  });
}

export async function apiChangePassword({ currentPassword, newPassword }) {
  const token = await getValidToken();
  if (!token) throw new Error('로그인이 필요합니다.');
  const data = await request('/api/auth/password', {
    method: 'PATCH',
    headers: { Authorization: `Bearer ${token}` },
    body: JSON.stringify({ currentPassword, newPassword }),
  });
  if (data.token) setToken(data.token);
  return data;
}

export async function apiCompleteSocialProfile(body) {
  const token = await getValidToken();
  if (!token) throw new Error('로그인이 필요합니다.');
  return request('/api/auth/social-profile', {
    method: 'PATCH',
    headers: { Authorization: `Bearer ${token}` },
    body: JSON.stringify(body),
  });
}

export async function apiAgreeConsents({ agreedTerms, agreedPrivacy, agreedThirdParty }) {
  const token = await getValidToken();
  if (!token) throw new Error('로그인이 필요합니다.');
  return request('/api/auth/consents', {
    method: 'PATCH',
    headers: { Authorization: `Bearer ${token}` },
    body: JSON.stringify({ agreedTerms, agreedPrivacy, agreedThirdParty }),
  });
}

export async function apiDeleteAccount({ email, password }) {
  const token = await getValidToken();
  if (!token) throw new Error('로그인이 필요합니다.');
  return request('/api/auth/me', {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${token}` },
    body: JSON.stringify({ email, password }),
  });
}
