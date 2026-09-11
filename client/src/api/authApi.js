const TOKEN_KEY = 'marcob-token';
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
      headers: {
        'Content-Type': 'application/json',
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

export function getToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function setToken(token) {
  if (token) localStorage.setItem(TOKEN_KEY, token);
  else localStorage.removeItem(TOKEN_KEY);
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
export async function apiLogin({ email, password }) {
  return request('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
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
  const token = getToken();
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
  const token = getToken();
  if (!token) throw new Error('로그인이 필요합니다.');
  return request('/api/auth/me', {
    method: 'PATCH',
    headers: { Authorization: `Bearer ${token}` },
    body: JSON.stringify(body),
  });
}

export async function apiChangePassword({ currentPassword, newPassword }) {
  const token = getToken();
  if (!token) throw new Error('로그인이 필요합니다.');
  const data = await request('/api/auth/password', {
    method: 'PATCH',
    headers: { Authorization: `Bearer ${token}` },
    body: JSON.stringify({ currentPassword, newPassword }),
  });
  if (data.token) setToken(data.token);
  return data;
}

export async function apiAgreeConsents({ agreedTerms, agreedPrivacy, agreedThirdParty }) {
  const token = getToken();
  if (!token) throw new Error('로그인이 필요합니다.');
  return request('/api/auth/consents', {
    method: 'PATCH',
    headers: { Authorization: `Bearer ${token}` },
    body: JSON.stringify({ agreedTerms, agreedPrivacy, agreedThirdParty }),
  });
}

export async function apiDeleteAccount({ email, password }) {
  const token = getToken();
  if (!token) throw new Error('로그인이 필요합니다.');
  return request('/api/auth/me', {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${token}` },
    body: JSON.stringify({ email, password }),
  });
}
