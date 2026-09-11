import { useEffect, useState } from 'react';
import { Reveal, Footer, navigate } from '../components';
import AuthField from '../components/AuthField';
import { useAuth } from '../context/Auth';

function safeNextPath() {
  const raw = new URLSearchParams(window.location.search).get('next') || '';
  if (!raw.startsWith('/') || raw.startsWith('//')) return '';
  return raw;
}

export default function Login() {
  const { user, ready, login, isAdmin } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const redirectAfterAuth = (admin) => {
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
    const result = await login({ email, password });
    setSubmitting(false);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    redirectAfterAuth(result.user?.role === 'ADMIN');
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
              <button
                type="submit"
                className="btn dark auth-form__submit"
                disabled={submitting}
              >
                {submitting ? 'Signing in…' : 'Sign in'} <span className="arr">→</span>
              </button>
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
