import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { apiChangePassword, apiLogin, apiMe, apiRegister, apiUpdateMe, apiAgreeConsents, apiCompleteSocialProfile, apiRefresh, apiLogout, getToken, setToken } from '../api/authApi';
import { goLogin } from '../hooks/useRoute';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(false);
  const latestUser = useRef(null);
  const commitUser = (next) => {
    latestUser.current = next;
    setUser(next);
  };

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const me = (await apiRefresh()).user;
        if (!cancelled) {
          if (!me) {
            setToken(null);
            commitUser(null);
          } else {
            commitUser(me);
          }
        }
      } catch {
        setToken(null);
        if (!cancelled) commitUser(null);
      } finally {
        if (!cancelled) setReady(true);
      }
    })();
    return () => { cancelled = true; };
  }, []);

  const register = useCallback(async ({ name, email, password, agreedTerms, agreedPrivacy, agreedThirdParty }) => {
    try {
      const data = await apiRegister({
        name,
        email,
        password,
        agreedTerms,
        agreedPrivacy,
        agreedThirdParty,
      });
      setToken(data.token);
      commitUser(data.user);
      return { ok: true };
    } catch (e) {
      return { ok: false, error: e.message || '회원가입에 실패했습니다.' };
    }
  }, []);

  const login = useCallback(async ({ email, password, rememberMe }) => {
    try {
      const data = await apiLogin({ email, password, rememberMe });
      setToken(data.token);
      commitUser(data.user);
      return { ok: true, user: data.user };
    } catch (e) {
      return { ok: false, error: e.message || '로그인에 실패했습니다.' };
    }
  }, []);

  const logout = useCallback(async () => {
    await apiLogout();
    setToken(null);
    commitUser(null);
  }, []);

  const refreshUser = useCallback(async () => {
    if (!getToken()) {
      commitUser(null);
      return null;
    }
    const me = await apiMe();
    commitUser(me);
    return me;
  }, []);

  const updateProfile = useCallback(async (body) => {
    const me = await apiUpdateMe(body);
    commitUser(me);
    return me;
  }, []);

  const changePassword = useCallback(async ({ currentPassword, newPassword }) => {
    const data = await apiChangePassword({ currentPassword, newPassword });
    if (data.user) commitUser(data.user);
    return data;
  }, []);

  const applySession = useCallback(async (token) => {
    setToken(token);
    const me = await apiMe();
    if (!me) {
      setToken(null);
      commitUser(null);
      throw new Error('세션이 만료되었습니다.');
    }
    commitUser(me);
    return me;
  }, []);

  const agreeConsents = useCallback(async (body) => {
    const me = await apiAgreeConsents(body);
    commitUser(me);
    return me;
  }, []);

  const completeSocialProfile = useCallback(async (body) => {
    const me = await apiCompleteSocialProfile(body);
    commitUser(me);
    return me;
  }, []);

  useEffect(() => {
    if (!user) return undefined;
    const renew = async () => {
      if (document.visibilityState !== 'visible') return;
      try {
        const me = await apiMe();
        if (me) commitUser(me);
        else commitUser(null);
      } catch { /* Keep UI stable during a temporary network outage. */ }
    };
    const timer = window.setInterval(renew, 60_000);
    document.addEventListener('visibilitychange', renew);
    return () => { window.clearInterval(timer); document.removeEventListener('visibilitychange', renew); };
  }, [user?.id]);

  const isAdmin = user?.role === 'ADMIN';

  const value = useMemo(
    () => ({
      user, latestUser, ready, isAdmin, register, login, logout, refreshUser,
      updateProfile, changePassword, applySession, agreeConsents, completeSocialProfile,
    }),
    [user, latestUser, ready, isAdmin, register, login, logout, refreshUser, updateProfile, changePassword, applySession, agreeConsents, completeSocialProfile],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}

/** 비로그인이면 로그인 페이지로 보낸다. 로그인 후 next로 돌아온다. */
export function useRequireAuth() {
  const { user, ready } = useAuth();
  useEffect(() => {
    if (ready && !user) goLogin(undefined, { replace: true });
  }, [ready, user]);
  return { user, ready, allowed: Boolean(ready && user) };
}

export function AuthLoading() {
  return (
    <main className="page-enter auth-page">
      <section className="auth-page__inner auth-page__inner--center">
        <p className="eyebrow">Loading…</p>
      </section>
    </main>
  );
}
