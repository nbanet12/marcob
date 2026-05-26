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
export async function apiRegister({ name, email, password }) {
  return request('/api/auth/register', {
    method: 'POST',
    body: JSON.stringify({ name, email, password }),
  });
}

/** @returns {{ token: string, user: { id: string, email: string, name: string, role: 'USER'|'ADMIN' } }} */
export async function apiLogin({ email, password }) {
  return request('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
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
