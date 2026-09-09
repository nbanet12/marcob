import { useEffect, useState } from 'react';
import { Reveal, Footer, navigate } from '../components';
import AuthField from '../components/AuthField';
import AuthConsent from '../components/AuthConsent';
import TermsViewer from '../components/TermsViewer';
import SocialAuthButtons from '../components/SocialAuthButtons';
import { AUTH_TERMS } from '../content/authTerms';
import { useAuth } from '../context/Auth';

export default function Signup() {
  const { user, ready, register } = useAuth();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [agreedTerms, setAgreedTerms] = useState(false);
  const [agreedPrivacy, setAgreedPrivacy] = useState(false);
  const [agreedThirdParty, setAgreedThirdParty] = useState(false);
  const [openTermId, setOpenTermId] = useState(null);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const agreedAll = agreedTerms && agreedPrivacy && agreedThirdParty;
  const openTerm = openTermId ? AUTH_TERMS[openTermId] : null;

  useEffect(() => {
    if (ready && user) navigate('/account');
  }, [ready, user]);

  const toggleAll = (checked) => {
    setAgreedTerms(checked);
    setAgreedPrivacy(checked);
    setAgreedThirdParty(checked);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!agreedAll) {
      setError('필수 약관에 모두 동의해 주세요.');
      return;
    }
    if (password !== confirm) {
      setError('비밀번호 확인이 일치하지 않습니다.');
      return;
    }
    setSubmitting(true);
    const result = await register({
      name,
      email,
      password,
      agreedTerms,
      agreedPrivacy,
      agreedThirdParty,
    });
    setSubmitting(false);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    navigate('/account');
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
                label="Name"
                id="signup-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                autoComplete="name"
                placeholder="이름"
                required
              />
              <AuthField
                label="Email"
                id="signup-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
                placeholder="your@email"
                required
              />
              <AuthField
                label="Password"
                id="signup-password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="new-password"
                placeholder="6자 이상"
                required
              />
              <AuthField
                label="Confirm password"
                id="signup-confirm"
                type="password"
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
                autoComplete="new-password"
                placeholder="비밀번호 다시 입력"
                required
              />

              <div className="auth-form__consents">
                <label className="checkout-agree-all" style={{ marginBottom: 4 }}>
                  <input
                    type="checkbox"
                    className="auth-consent__check"
                    checked={agreedAll}
                    onChange={(e) => toggleAll(e.target.checked)}
                  />
                  <span>약관 전체 동의</span>
                </label>
                <AuthConsent
                  id="signup-terms"
                  checked={agreedTerms}
                  onChange={setAgreedTerms}
                  linkLabel="이용약관"
                  label="에 동의합니다 (필수)"
                  onViewLink={() => setOpenTermId('service')}
                />
                <AuthConsent
                  id="signup-privacy"
                  checked={agreedPrivacy}
                  onChange={setAgreedPrivacy}
                  linkLabel="개인정보 수집·이용"
                  label="에 동의합니다 (필수)"
                  onViewLink={() => setOpenTermId('privacy')}
                />
                <AuthConsent
                  id="signup-third-party"
                  checked={agreedThirdParty}
                  onChange={setAgreedThirdParty}
                  linkLabel="제3자 정보 제공"
                  label="에 동의합니다 (필수)"
                  onViewLink={() => setOpenTermId('thirdParty')}
                />
              </div>

              <button
                type="submit"
                className="btn dark auth-form__submit"
                disabled={submitting || !agreedAll}
              >
                {submitting ? 'Creating…' : 'Create account'} <span className="arr">→</span>
              </button>
              <SocialAuthButtons onError={setError} />
              <p className="auth-form__foot">
                이미 계정이 있으신가요?{' '}
                <button type="button" className="auth-link" onClick={() => navigate('/login')}>
                  Sign in
                </button>
              </p>
            </form>
          </Reveal>
        </div>
      </section>

      <TermsViewer
        open={!!openTerm}
        term={openTerm}
        onClose={() => setOpenTermId(null)}
      />
      <Footer />
    </main>
  );
}
