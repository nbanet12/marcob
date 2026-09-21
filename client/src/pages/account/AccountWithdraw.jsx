import { useState } from 'react';
import { Reveal, Footer, navigate } from '../../components';
import AuthField from '../../components/AuthField';
import { AuthLoading, useAuth, useRequireAuth } from '../../context/Auth';
import { apiDeleteAccount } from '../../api/authApi';

const NOTES = [
  '로그인할 수 없으며, 장바구니와 위시리스트는 비워집니다.',
  '주문·배송 기록은 관련 법령에 따라 일정 기간 보관됩니다.',
  '같은 이메일로 다시 가입할 수 있습니다.',
];

export default function AccountWithdraw() {
  const { user, allowed } = useRequireAuth();
  const { logout } = useAuth();
  const [step, setStep] = useState(0);
  const [password, setPassword] = useState('');
  const [acknowledged, setAcknowledged] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    if (!acknowledged) {
      setError('안내 사항을 확인해 주세요.');
      return;
    }
    if (!password) {
      setError('비밀번호를 입력해 주세요.');
      return;
    }
    setBusy(true);
    try {
      await apiDeleteAccount({ email: user.email, password });
      await logout();
      navigate('/account/closed');
    } catch (err) {
      setError(err.message || '계정을 닫지 못했습니다.');
    } finally {
      setBusy(false);
    }
  };

  if (!allowed) return <AuthLoading />;
  if (user?.passwordEnabled === false) {
    return (
      <main className="page-enter auth-page">
        <section className="auth-page__inner">
          <h1 className="display">소셜 계정 탈퇴</h1>
          <p>소셜 계정 탈퇴는 고객센터에 문의해 주세요. 계정 확인 후 안내해 드립니다.</p>
          <button type="button" className="btn dark" onClick={() => navigate('/inquiry')}>탈퇴 문의하기</button>
        </section>
        <Footer />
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
            <p className="eyebrow" style={{ marginBottom: 20 }}>Account</p>
            <h1 className="display auth-page__title">
              Close, <span className="display-italic">quietly.</span>
            </h1>
            <p className="auth-page__lead">
              {step === 0
                ? '아틀리에 계정을 닫습니다. 진행 전에 아래를 읽어 주세요.'
                : `${user.email} 계정을 닫으려면 비밀번호를 확인해 주세요.`}
            </p>

            {step === 0 ? (
              <>
                <ul className="account-note-list">
                  {NOTES.map((line) => (
                    <li key={line}>{line}</li>
                  ))}
                </ul>
                <button type="button" className="btn dark auth-form__submit" onClick={() => setStep(1)}>
                  계속합니다 <span className="arr">→</span>
                </button>
                <p className="auth-form__foot">
                  <button type="button" className="auth-link" onClick={() => navigate('/account')}>
                    계정으로 돌아가기
                  </button>
                </p>
              </>
            ) : (
              <form className="auth-form" onSubmit={submit} noValidate>
                {error ? <p className="auth-form__banner" role="alert">{error}</p> : null}
                <AuthField
                  label="Password"
                  id="withdraw-password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="current-password"
                />
                <label className="account-check" htmlFor="withdraw-ack">
                  <input
                    id="withdraw-ack"
                    type="checkbox"
                    className="auth-consent__check"
                    checked={acknowledged}
                    onChange={(e) => setAcknowledged(e.target.checked)}
                  />
                  <span>안내를 확인했으며, 계정을 닫는 데 동의합니다.</span>
                </label>
                <button type="submit" className="btn dark auth-form__submit" disabled={busy}>
                  {busy ? 'Closing…' : '계정을 닫습니다'} <span className="arr">→</span>
                </button>
                <p className="auth-form__foot">
                  <button
                    type="button"
                    className="auth-link"
                    onClick={() => {
                      setStep(0);
                      setError('');
                      setPassword('');
                      setAcknowledged(false);
                    }}
                  >
                    뒤로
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
