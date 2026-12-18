import { useEffect, useState } from 'react';
import { Reveal, Footer, navigate } from '../components';
import AuthConsent from '../components/AuthConsent';
import AuthField from '../components/AuthField';
import TermsViewer from '../components/TermsViewer';
import { AUTH_TERMS } from '../content/authTerms';
import { AuthLoading, useRequireAuth, useAuth } from '../context/Auth';
import { AGREE_PATH, hasRealEmail, hasRealName, needsAccountSetup, needsProfileFields } from '../lib/consents';

function safeNextPath() {
  const raw = new URLSearchParams(window.location.search).get('next') || '';
  if (!raw.startsWith('/') || raw.startsWith('//') || raw.includes('\\')) return '/account';
  if (raw === AGREE_PATH || raw.startsWith(`${AGREE_PATH}?`)) return '/account';
  return raw;
}

export default function AgreeTerms() {
  const { user, allowed } = useRequireAuth();
  const { agreeConsents, completeSocialProfile } = useAuth();
  const already = Boolean(user?.agreedTermsAt && user?.agreedPrivacyAt && user?.agreedThirdPartyAt);
  const askProfile = needsProfileFields(user);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [agreedTerms, setAgreedTerms] = useState(already);
  const [agreedPrivacy, setAgreedPrivacy] = useState(already);
  const [agreedThirdParty, setAgreedThirdParty] = useState(already);
  useEffect(() => {
    if (!user) return;
    setName(hasRealName(user) ? user.name : '');
    setEmail(hasRealEmail(user) ? user.email : '');
  }, [user]);
  const [openTermId, setOpenTermId] = useState(null);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [leaveAfterSave, setLeaveAfterSave] = useState(false);
  const agreedAll = agreedTerms && agreedPrivacy && agreedThirdParty;
  const openTerm = openTermId ? AUTH_TERMS[openTermId] : null;

  const toggleAll = (checked) => {
    setAgreedTerms(checked);
    setAgreedPrivacy(checked);
    setAgreedThirdParty(checked);
  };

  const continueTo = () => navigate(safeNextPath());

  useEffect(() => {
    if (!leaveAfterSave || !user) return;
    if (needsAccountSetup(user)) {
      setLeaveAfterSave(false);
      setSaving(false);
      return;
    }
    setLeaveAfterSave(false);
    continueTo();
  }, [leaveAfterSave, user]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (already && !askProfile) {
      continueTo();
      return;
    }
    if (!agreedAll) {
      setError('필수 약관에 모두 동의해 주세요.');
      return;
    }
    if (askProfile && !name.trim()) {
      setError('이름을 입력해 주세요.');
      return;
    }
    if (askProfile && !email.trim()) {
      setError('이메일을 입력해 주세요.');
      return;
    }
    setSaving(true);
    try {
      if (askProfile) {
        await completeSocialProfile({
          name: name.trim(),
          email: email.trim(),
          agreedTerms: true,
          agreedPrivacy: true,
          agreedThirdParty: true,
        });
      } else {
        await agreeConsents({ agreedTerms: true, agreedPrivacy: true, agreedThirdParty: true });
      }
      setLeaveAfterSave(true);
    } catch (err) {
      setError(err.message || '동의 저장에 실패했습니다.');
      setSaving(false);
    }
  };

  if (!allowed) return <AuthLoading />;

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
              <p className="eyebrow" style={{ marginBottom: 16 }}>Welcome</p>
              <h1 className="auth-page__title auth-page__title--line">
                {askProfile ? '가입을 마쳐 주세요' : 'Before we continue.'}
              </h1>
              <p className="auth-page__lead">
                {askProfile
                  ? '소셜 계정으로 가입되었습니다. 비밀번호는 만들지 않습니다. 아래 정보와 약관만 확인하면 쇼핑을 이용할 수 있습니다.'
                  : already
                    ? '이미 동의한 계정입니다. 약관 화면을 다시 볼 수 있습니다.'
                    : '처음 오신 계정입니다. 서비스를 쓰려면 아래 약관에 동의해 주세요.'}
              </p>
              {error ? <p className="auth-form__banner" role="alert">{error}</p> : null}
              {askProfile ? (
                <>
                  <AuthField
                    label="이름"
                    id="social-name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    autoComplete="name"
                    placeholder="주문자 이름"
                    maxLength={120}
                  />
                  <AuthField
                    label="이메일"
                    id="social-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    autoComplete="email"
                    placeholder="name@email.com"
                    readOnly={hasRealEmail(user)}
                    hint={hasRealEmail(user) ? '네이버에서 받은 이메일입니다. 주문 안내에 사용합니다.' : '주문 안내에 사용합니다.'}
                  />
                </>
              ) : null}

              <div className="auth-form__consents">
                <label className="checkout-agree-all" style={{ marginBottom: 4 }}>
                  <input
                    type="checkbox"
                    className="auth-consent__check"
                    checked={agreedAll}
                    onChange={(e) => toggleAll(e.target.checked)}
                    disabled={already}
                  />
                  <span>약관 전체 동의</span>
                </label>
                <AuthConsent
                  id="agree-terms"
                  checked={agreedTerms}
                  onChange={setAgreedTerms}
                  disabled={already}
                  linkLabel="이용약관"
                  label="에 동의합니다 (필수)"
                  onViewLink={() => setOpenTermId('service')}
                />
                <AuthConsent
                  id="agree-privacy"
                  checked={agreedPrivacy}
                  onChange={setAgreedPrivacy}
                  disabled={already}
                  linkLabel="개인정보 수집·이용"
                  label="에 동의합니다 (필수)"
                  onViewLink={() => setOpenTermId('privacy')}
                />
                <AuthConsent
                  id="agree-third-party"
                  checked={agreedThirdParty}
                  onChange={setAgreedThirdParty}
                  disabled={already}
                  linkLabel="제3자 정보 제공"
                  label="에 동의합니다 (필수)"
                  onViewLink={() => setOpenTermId('thirdParty')}
                />
              </div>

              <button
                type="submit"
                className="btn dark auth-form__submit"
                disabled={saving || (!already && !agreedAll)}
              >
                {saving ? 'Saving…' : askProfile ? '가입하고 시작' : already ? '계속하기' : '동의하고 계속'} <span className="arr">→</span>
              </button>
            </form>
          </Reveal>
        </div>
      </section>
      <Footer />
      <TermsViewer open={!!openTerm} term={openTerm} onClose={() => setOpenTermId(null)} />
    </main>
  );
}
