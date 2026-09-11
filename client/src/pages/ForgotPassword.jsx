import { useState } from 'react';
import { Reveal, Footer, navigate } from '../components';
import AuthField from '../components/AuthField';
import { apiForgotPassword } from '../api/authApi';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [done, setDone] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await apiForgotPassword(email);
      setDone(true);
    } catch (err) {
      setError(err.message || '요청에 실패했습니다.');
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
                  Check your inbox.
                </h1>
                <p className="auth-page__lead">
                  가입된 이메일이면 재설정 링크를 보냅니다. 지금은 메일 발송 대신 서버 로그에 링크가 남습니다.
                </p>
                <button type="button" className="btn dark auth-form__submit" onClick={() => navigate('/login')}>
                  Back to sign in <span className="arr">→</span>
                </button>
              </div>
            ) : (
              <form className="auth-form" onSubmit={handleSubmit} noValidate>
                {error ? <p className="auth-form__banner" role="alert">{error}</p> : null}
                <p className="eyebrow" style={{ marginBottom: 16 }}>Password</p>
                <h1 className="display" style={{ fontSize: 'clamp(28px, 4vw, 40px)', marginBottom: 16 }}>
                  Forgot password
                </h1>
                <AuthField
                  label="Email"
                  id="forgot-email"
                  type="text"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  autoComplete="username"
                  placeholder="your@email"
                />
                <button type="submit" className="btn dark auth-form__submit" disabled={submitting}>
                  {submitting ? 'Sending…' : 'Send reset link'} <span className="arr">→</span>
                </button>
                <p className="auth-form__foot">
                  <button type="button" className="auth-link" onClick={() => navigate('/login')}>
                    Sign in
                  </button>
                </p>
              </form>
            )}
          </Reveal>
        </div>
      </section>
      <Footer />
    </main>
  );
}
