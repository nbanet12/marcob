import { useEffect, useState } from 'react';
import { Reveal, Footer, navigate } from '../components';
import AuthField from '../components/AuthField';
import SocialLoginButtons from '../components/SocialLoginButtons';
import { useAuth } from '../context/Auth';
import { needsAccountSetup, agreePath } from '../lib/consents';

function safeNextPath() {
  const raw = new URLSearchParams(window.location.search).get('next') || '';
  if (!raw.startsWith('/') || raw.startsWith('//') || raw.includes('\\')) return '';
  return raw;
}

export default function Login() {
  const { user, ready, login, isAdmin } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [error, setError] = useState(() => {
    const reason = new URLSearchParams(window.location.search).get('oauth_error');
    return reason === 'email_exists' ? '이미 사용 중인 이메일입니다. 기존 로그인 방법을 이용해 주세요.'
      : reason ? '소셜 로그인에 실패했거나 취소되었습니다. 다시 시도해 주세요.' : '';
  });
  const [submitting, setSubmitting] = useState(false);

  const redirectAfterAuth = (admin, profile = user) => {
    if (needsAccountSetup(profile)) {
      navigate(agreePath(safeNextPath() || '/account'));
      return;
    }
    const next = safeNextPath();
    if (next.startsWith('/admin')) {
      navigate(admin ? next : '/account');
      return;
    }
    navigate(next || '/account');
  };

  useEffect(() => {
    if (ready && user) redirectAfterAuth(isAdmin);
  }, [ready, user, isAdmin]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    const result = await login({ email, password, rememberMe });
    setSubmitting(false);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    redirectAfterAuth(result.user?.role === 'ADMIN', result.user);
  };

  if (!ready) {
    return (
      <main className="page-enter auth-page auth-page--split">
        <section className="auth-page__inner auth-page__inner--split auth-page__inner--center">
          <p className="eyebrow">Loading…</p>
        </section>
      </main>
    );
  }

  return (
    <main className="page-enter auth-page auth-page--split">
      <section className="auth-page__inner auth-page__inner--split">
        <div className="auth-page__split-head">
          <Reveal>
            <div
              className="wordmark auth-page__brand"
              role="button"
              tabIndex={0}
              onClick={() => navigate('/')}
              onKeyDown={(e) => e.key === 'Enter' && navigate('/')}
            >
              Marcob.
            </div>
          </Reveal>
        </div>

        <div className="auth-page__split-body">
          <Reveal delay={60}>
            <form className="auth-form" onSubmit={handleSubmit} noValidate>
              {error ? <p className="auth-form__banner" role="alert">{error}</p> : null}
              <AuthField
                label="Email"
                id="login-email"
                type="text"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="username"
                placeholder="admin 또는 your@email"
              />
              <AuthField
                label="Password"
                id="login-password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
                placeholder="••••••••"
              />
              <label className="checkout-agree-all">
                <input type="checkbox" checked={rememberMe} onChange={(e) => setRememberMe(e.target.checked)} />
                <span>로그인 상태 유지 (공용 기기에서는 해제해 주세요)</span>
              </label>
              <button
                type="submit"
                className="btn dark auth-form__submit"
                disabled={submitting}
              >
                {submitting ? 'Signing in…' : 'Sign in'} <span className="arr">→</span>
              </button>
              <SocialLoginButtons rememberMe={rememberMe} />
              <p className="auth-form__foot">
                <button type="button" className="auth-link" onClick={() => navigate('/auth/forgot')}>
                  비밀번호를 잊으셨나요?
                </button>
              </p>
              <p className="auth-form__foot">
                계정이 없으신가요?{' '}
                <button type="button" className="auth-link" onClick={() => navigate('/signup')}>
                  Create account
                </button>
              </p>
            </form>
          </Reveal>
        </div>
      </section>
      <Footer />
    </main>
  );
}
