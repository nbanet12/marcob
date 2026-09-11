import { useState } from 'react';
import { Reveal, Footer, navigate } from '../components';
import AuthField from '../components/AuthField';
import { apiResetPassword } from '../api/authApi';

function tokenFromSearch() {
  return new URLSearchParams(window.location.search).get('token') || '';
}

export default function ResetPassword() {
  const [token] = useState(tokenFromSearch);
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState(token ? '' : '재설정 링크가 올바르지 않습니다.');
  const [done, setDone] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (password !== confirm) {
      setError('비밀번호 확인이 일치하지 않습니다.');
      return;
    }
    setSubmitting(true);
    try {
      await apiResetPassword({ token, newPassword: password });
      setDone(true);
    } catch (err) {
      setError(err.message || '재설정에 실패했습니다.');
    } finally {
      setSubmitting(false);
    }
  };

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
            {done ? (
              <div className="auth-form">
                <p className="eyebrow" style={{ marginBottom: 16 }}>Password</p>
                <h1 className="display" style={{ fontSize: 'clamp(28px, 4vw, 40px)', marginBottom: 16 }}>
                  Password updated.
                </h1>
                <button type="button" className="btn dark auth-form__submit" onClick={() => navigate('/login')}>
                  Sign in <span className="arr">→</span>
                </button>
              </div>
            ) : (
              <form className="auth-form" onSubmit={handleSubmit} noValidate>
                {error ? <p className="auth-form__banner" role="alert">{error}</p> : null}
                <p className="eyebrow" style={{ marginBottom: 16 }}>Password</p>
                <h1 className="display" style={{ fontSize: 'clamp(28px, 4vw, 40px)', marginBottom: 16 }}>
                  New password
                </h1>
                <AuthField
                  label="New password"
                  id="reset-password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="new-password"
                />
                <AuthField
                  label="Confirm password"
                  id="reset-confirm"
                  type="password"
                  value={confirm}
                  onChange={(e) => setConfirm(e.target.value)}
                  autoComplete="new-password"
                />
                <button type="submit" className="btn dark auth-form__submit" disabled={submitting || !token}>
                  {submitting ? 'Saving…' : 'Save password'} <span className="arr">→</span>
                </button>
              </form>
            )}
          </Reveal>
        </div>
      </section>
      <Footer />
    </main>
  );
}
