import { useState } from 'react';
import { navigate } from '../../components';
import TermsViewer from '../../components/TermsViewer';
import AuthConsent from '../../components/AuthConsent';
import { AUTH_TERMS } from '../../content/authTerms';
import { useAuth } from '../../context/Auth';
import { formatDateTime } from '../../lib/format';
import AccountLayout from './AccountLayout';

const ROWS = [
  { id: 'privacy', key: 'agreedPrivacyAt', term: AUTH_TERMS.privacy },
  { id: 'service', key: 'agreedTermsAt', term: AUTH_TERMS.service },
  { id: 'thirdParty', key: 'agreedThirdPartyAt', term: AUTH_TERMS.thirdParty },
];

export default function AccountConsents() {
  const { user, agreeConsents } = useAuth();
  const [openId, setOpenId] = useState(null);
  const [agreedTerms, setAgreedTerms] = useState(!!user?.agreedTermsAt);
  const [agreedPrivacy, setAgreedPrivacy] = useState(!!user?.agreedPrivacyAt);
  const [agreedThirdParty, setAgreedThirdParty] = useState(!!user?.agreedThirdPartyAt);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const openTerm = openId ? AUTH_TERMS[openId] : null;
  const missing = ROWS.some((row) => !user?.[row.key]);
  const agreedAll = agreedTerms && agreedPrivacy && agreedThirdParty;

  const save = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');
    if (!agreedAll) {
      setError('필수 약관에 모두 동의해 주세요.');
      return;
    }
    setSaving(true);
    try {
      await agreeConsents({ agreedTerms: true, agreedPrivacy: true, agreedThirdParty: true });
      setMessage('동의를 저장했습니다.');
    } catch (err) {
      setError(err.message || '동의 저장에 실패했습니다.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <AccountLayout
      section="consents"
      eyebrow="Consents"
      title="Agreed"
      italic="terms."
      lead={missing
        ? '소셜 로그인 후 필수 약관 동의가 필요합니다.'
        : '가입 시 동의한 약관입니다. 전문은 각 항목에서 다시 볼 수 있습니다.'}
    >
      {error ? <p className="auth-form__banner" role="alert">{error}</p> : null}
      {message ? <p className="account-ok">{message}</p> : null}

      <ul className="account-consent-list">
        {ROWS.map((row) => {
          const when = user?.[row.key];
          return (
            <li key={row.id} className="account-consent-row">
              <div>
                <div className="account-consent-row__title">{row.term.title}</div>
                <div className="account-muted">
                  {when ? `동의 ${formatDateTime(when)}` : '아직 동의하지 않았습니다'}
                </div>
              </div>
              <button type="button" className="auth-link" onClick={() => setOpenId(row.id)}>
                전문 보기
              </button>
            </li>
          );
        })}
      </ul>

      {missing ? (
        <form className="auth-form" onSubmit={save} style={{ marginTop: 28 }}>
          <div className="auth-form__consents">
            <AuthConsent
              id="consent-service"
              checked={agreedTerms}
              onChange={setAgreedTerms}
              linkLabel="이용약관"
              label="에 동의합니다 (필수)"
              onViewLink={() => setOpenId('service')}
            />
            <AuthConsent
              id="consent-privacy"
              checked={agreedPrivacy}
              onChange={setAgreedPrivacy}
              linkLabel="개인정보 수집·이용"
              label="에 동의합니다 (필수)"
              onViewLink={() => setOpenId('privacy')}
            />
            <AuthConsent
              id="consent-third"
              checked={agreedThirdParty}
              onChange={setAgreedThirdParty}
              linkLabel="제3자 정보 제공"
              label="에 동의합니다 (필수)"
              onViewLink={() => setOpenId('thirdParty')}
            />
          </div>
          <button type="submit" className="btn dark auth-form__submit" disabled={saving || !agreedAll}>
            {saving ? 'Saving…' : '동의하고 계속'} <span className="arr">→</span>
          </button>
        </form>
      ) : null}

      <section className="account-close">
        <span className="eyebrow">Close</span>
        <p className="account-muted">더 이상 이 계정을 쓰지 않는다면, 아틀리에에서 닫을 수 있습니다.</p>
        <button type="button" className="auth-link" onClick={() => navigate('/account/withdraw')}>
          계정 닫기
        </button>
      </section>

      <TermsViewer open={!!openTerm} term={openTerm} onClose={() => setOpenId(null)} />
    </AccountLayout>
  );
}
